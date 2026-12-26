import { describe, expect, test } from 'vitest'
import { simulateStack } from '@/engine/stackup/montecarlo'
import { solveStack } from '@/engine/stackup/solve'
import { analyzeStack, centreRow, validateLimits, validateRow, validateRows } from '@/engine/stackup/stack'

// Lengths are written in mm here and given to the engine in metres
const mm = (value) => value / 1000
const row = (id, nominal, plus, minus, direction, extra) => ({
  id, description: '', nominal: mm(nominal), plus: mm(plus), minus: mm(minus), direction, distribution: 'normal', k: 3, ...extra,
})
// BUILD_SPEC section 5.7 simple gap
const gap = [row('H', 50, 0.1, -0.1, 1), row('A', 20, 0.05, -0.05, -1), row('B', 29.8, 0.05, -0.05, -1)]
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)

describe('BUILD_SPEC simple gap', () => {
  const { nominal, mean, worstCase, statistical, contributions } = analyzeStack({ rows: gap, lower: 0, upper: mm(0.4) })

  test('nominal gap is 0.20 mm', () => {
    expect(nominal).toBe(mm(0.2)) // 50 − 20 − 29.8
    expect(mean).toBe(mm(0.2))
  })

  test('worst case is 0.00 to 0.40 mm, and just meets those limits', () => {
    expect(worstCase).toEqual({ half: mm(0.2), min: 0, max: mm(0.4), pass: true }) // 0.10 + 0.05 + 0.05
  })

  test('RSS is ±0.1225 mm, so 0.0775 to 0.3225', () => {
    close(statistical.half, mm(0.122474)) // √(0.10² + 0.05² + 0.05²) = √0.015
    close(statistical.min, mm(0.077526))
    close(statistical.max, mm(0.322474))
    close(statistical.sigma, mm(0.040825)) // 0.122474 / 3
    expect(statistical.isClassicRss).toBe(true)
  })

  test('contributions are 66.7%, 16.7%, 16.7%, and 50%, 25%, 25% in the worst case', () => {
    expect(contributions.statistical.map(({ id }) => id)).toEqual(['H', 'A', 'B'])
    close(contributions.statistical[0].share, 0.666667) // 0.010 / 0.015
    close(contributions.statistical[1].share, 0.166667) // 0.0025 / 0.015
    close(contributions.statistical[2].share, 0.166667)
    expect(contributions.worstCase.map(({ share }) => Number(share.toFixed(9)))).toEqual([0.5, 0.25, 0.25])
  })
})

test('asymmetric: 10.00 +0.10/−0.00 has mean 10.05 and half-band 0.05', () => {
  const { mean, half } = centreRow(row('A', 10, 0.1, 0, 1))
  close(mean, mm(10.05))
  close(half, mm(0.05))
  const { nominal, mean: gapMean } = analyzeStack({ rows: [row('A', 10, 0.1, 0, 1)] })
  expect(nominal).toBe(mm(10))
  expect(gapMean).toBe(mm(10.05))
})

test('uniform: one row of ±0.30 has σ of 0.1732', () => {
  const { statistical } = analyzeStack({ rows: [row('A', 5, 0.3, -0.3, 1, { distribution: 'uniform' })] })
  close(statistical.sigma, mm(0.173205)) // 0.30 / √3
  expect(statistical.isClassicRss).toBe(false)
})

test('k changes σ and the name of the method', () => {
  const { statistical } = analyzeStack({ rows: [row('A', 5, 0.3, -0.3, 1, { k: 4 })] })
  close(statistical.sigma, mm(0.075)) // 0.30 / 4
  expect(statistical.isClassicRss).toBe(false)
})

test('a geometric tolerance enters as 0 ± t', () => {
  const position = row('P', 0, 0.1, -0.1, 1)
  expect(validateRow(position)).toEqual({})
  expect(validateRow({ ...position, nominal: -0.001 }).nominal).toMatch(/0 or more/)
  const { nominal, worstCase, statistical } = analyzeStack({ rows: [...gap, position] })
  expect(nominal).toBe(mm(0.2)) // unchanged
  expect([worstCase.min, worstCase.max]).toEqual([mm(-0.1), mm(0.5)]) // 0.2 ± 0.3
  close(statistical.half, mm(0.158114)) // √(0.015 + 0.1²)
})

test('a gap exactly on its limits passes, even when a limit carries floating-point noise', () => {
  const { worstCase, limits } = analyzeStack({ rows: gap, lower: 1e-18, upper: 0.00039999999999999996 })
  expect(worstCase.pass).toBe(true)
  expect(limits).toEqual({ lower: 0, upper: mm(0.4) })
})

test('contributions are sorted, whatever the order of the rows', () => {
  const { contributions } = analyzeStack({ rows: [gap[1], gap[2], gap[0]] })
  expect(contributions.worstCase.map(({ id, index }) => [id, index])).toEqual([['H', 2], ['A', 0], ['B', 1]])
})

test('limits are optional, together or one at a time', () => {
  expect(analyzeStack({ rows: gap }).worstCase.pass).toBeNull()
  expect(analyzeStack({ rows: gap, lower: 0 }).worstCase.pass).toBe(true)
  expect(analyzeStack({ rows: gap, lower: mm(0.05) }).worstCase.pass).toBe(false)
  expect(analyzeStack({ rows: gap, lower: mm(0.05) }).statistical.pass).toBe(true)
  expect(analyzeStack({ rows: gap, upper: mm(0.3) }).statistical.pass).toBe(false)
})

test('a stack with no tolerance has no contributions to share out', () => {
  const { worstCase, statistical, contributions } = analyzeStack({ rows: [row('A', 5, 0, 0, 1)] })
  expect(worstCase.half).toBe(0)
  expect(statistical.sigma).toBe(0)
  expect(contributions.statistical[0].share).toBe(0)
})

test('names the values it cannot use', () => {
  expect(validateRow(gap[0])).toEqual({})
  expect(Object.keys(validateRow({}))).toEqual(['id', 'nominal', 'plus', 'minus', 'direction', 'distribution', 'k'])
  expect(validateRow({ ...gap[0], nominal: -1 }).nominal).toMatch(/direction −1/)
  expect(validateRow({ ...gap[0], minus: 1 }).plus).toMatch(/signed/)
  expect(validateRow({ ...gap[0], direction: 0 }).direction).toBe('Must be 1 or -1')
  expect(validateRow({ ...gap[0], k: 0 }).k).toMatch(/greater than 0/)
  expect(validateRows([gap[0], gap[0]])[1].id).toBe('"H" is already used')
  expect(validateLimits({ lower: 1, upper: 1 }).upper).toMatch(/above the lower/)
  expect(validateLimits({})).toEqual({})
  expect(() => analyzeStack({ rows: [] })).toThrow('at least one')
  expect(() => analyzeStack({ rows: [gap[0], { ...gap[1], k: NaN }] })).toThrow('Row 2, k')
  expect(() => analyzeStack({ rows: gap, lower: 1, upper: 0 })).toThrow('upper limit')
})

describe('as a Result', () => {
  const inputs = { rows: gap, lower: mm(0.05), upper: mm(0.4) }

  test('checks each method against the limits', () => {
    const result = solveStack(inputs)
    expect(result.outputs.find((output) => output.primary)).toMatchObject({ name: 'Mean gap', value: mm(0.2) })
    expect(result.checks.map(({ label, pass }) => [label, pass])).toEqual([
      ['Worst case, smallest gap', false],
      ['Worst case, largest gap', true],
      ['RSS, ±3σ, smallest gap', true],
      ['RSS, ±3σ, largest gap', true],
    ])
    expect(result.warnings).toEqual([])
  })

  test('adds the simulation when there is one', () => {
    const simulation = simulateStack({ ...inputs, count: 10_000, seed: 123456 })
    const result = solveStack(inputs, simulation)
    expect(result.checks).toHaveLength(6)
    expect(result.inputs.find(({ name }) => name === 'Monte Carlo seed').value).toBe('123456')
    expect(result.outputs.find(({ name }) => name === 'Cpk').value).toBe(simulation.cpk)
    expect(result.diagram.simulation).toBe(simulation)
    expect(result.warnings).toEqual([expect.stringMatching(/only about 13 of them\. Use 100,000 or more/)])
    expect(result.notes.join()).toMatch(/same ±3σ basis/)
    expect(solveStack(inputs, simulateStack({ ...inputs, count: 100_000 })).warnings).toEqual([])
  })

  test('only calls it RSS when it is, and points out limits on one side of nominal', () => {
    const result = solveStack({ rows: [row('A', 5, 0.3, 0.1, 1, { distribution: 'uniform' })] })
    expect(result.outputs.some(({ name }) => name.startsWith('Statistical, ±3σ'))).toBe(true)
    expect(result.checks).toEqual([])
    expect(result.warnings).toEqual(['A: Both limits are above nominal. Check the signs of plus and minus.'])
  })
})
