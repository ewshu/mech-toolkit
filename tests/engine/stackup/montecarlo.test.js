import { afterEach, describe, expect, test, vi } from 'vitest'
import { createRng } from '@/engine/rng'
import { binCount, createNormal, percentile, simulateStack, validateRun } from '@/engine/stackup/montecarlo'

const mm = (value) => value / 1000
const row = (id, nominal, plus, minus, direction, extra) => ({
  id, description: '', nominal: mm(nominal), plus: mm(plus), minus: mm(minus), direction, distribution: 'normal', k: 3, ...extra,
})
const gap = [row('H', 50, 0.1, -0.1, 1), row('A', 20, 0.05, -0.05, -1), row('B', 29.8, 0.05, -0.05, -1)]
const within = (actual, expected, distance) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(distance)

describe('BUILD_SPEC simple gap, 100,000 samples', () => {
  const result = simulateStack({ rows: gap, lower: mm(0.1), upper: mm(0.3), count: 100_000, seed: 1 })

  test('mean is within 0.002 of 0.20, and standard deviation within 2% of 0.0408', () => {
    within(result.mean, mm(0.2), mm(0.002))
    within(result.sigma, mm(0.0408), mm(0.0408) * 0.02)
  })

  test('percentiles are close to ±3σ', () => {
    // 0.2 ± 3 × 0.040825. The standard error of a 0.135% quantile is √(p(1−p)/N)/f = 0.0011 mm, so allow 5 of them.
    within(result.lowPercentile, mm(0.077526), mm(0.0055))
    within(result.highPercentile, mm(0.322474), mm(0.0055))
    expect(result.min).toBeLessThan(result.lowPercentile)
    expect(result.max).toBeGreaterThan(result.highPercentile)
  })

  test('out of spec and Cpk match the normal distribution', () => {
    // Limits are 0.1 / 0.040825 = 2.4495σ from the mean. The normal tail beyond that is 0.00715 each side.
    const { below, above, total, ppm } = result.outOfSpec
    within(below, 0.00715, 0.0014) // 5 standard errors, √(0.00715 / 100000) = 0.00027
    within(above, 0.00715, 0.0014)
    expect(total).toBeCloseTo(below + above, 12)
    expect(ppm).toBeCloseTo(total * 1e6, 6)
    within(result.cpk, 0.8165, 0.8165 * 0.03) // 0.1 / (3 × 0.040825)
    expect(result.pass).toBe(false)
  })

  test('the histogram holds every sample in 60 bins', () => {
    const { start, width, counts } = result.histogram
    expect(counts).toHaveLength(binCount)
    expect(counts.reduce((a, b) => a + b)).toBe(100_000)
    expect(start).toBe(result.min)
    expect(start + binCount * width).toBeCloseTo(result.max, 12)
    expect(counts.indexOf(Math.max(...counts))).toBeGreaterThan(20)
  })
})

test('the same seed and inputs give identical results, and another seed does not', () => {
  const run = (seed) => simulateStack({ rows: gap, lower: 0, upper: mm(0.4), count: 10_000, seed })
  expect(run(7)).toEqual(run(7))
  expect(run(7).mean).not.toBe(run(8).mean)
})

test('uniform rows stay inside their band and have σ of half/√3', () => {
  const rows = [row('A', 10, 0.3, -0.3, 1, { distribution: 'uniform' })]
  const result = simulateStack({ rows, count: 100_000, seed: 1 })
  within(result.sigma, mm(0.173205), mm(0.173205) * 0.02)
  expect(result.min).toBeGreaterThanOrEqual(mm(9.7))
  expect(result.max).toBeLessThanOrEqual(mm(10.3))
  // Flat, so each bin holds about 1/60 of the samples. 5 standard errors of 1667 is 203.
  for (const count of result.histogram.counts) within(count, 1667, 203)
})

test('direction reverses a skewed mean, not just the nominal', () => {
  const rows = [row('A', 10, 0, 0, 1), row('B', 4, 0.2, 0, -1)]
  within(simulateStack({ rows, count: 10_000, seed: 1 }).mean, mm(5.9), mm(0.002)) // 10 − 4.1
})

test('limits are optional, and one alone gives a one-sided Cpk', () => {
  const free = simulateStack({ rows: gap, count: 10_000 })
  expect([free.outOfSpec, free.cpk, free.pass]).toEqual([null, null, null])
  const oneSided = simulateStack({ rows: gap, upper: mm(0.4), count: 10_000 })
  within(oneSided.cpk, 1.633, 0.06) // 0.2 / (3 × 0.040825)
  expect(oneSided.outOfSpec.below).toBe(0)
})

test('a stack with no tolerance sits exactly on its limits', () => {
  const rows = [row('A', 50, 0, 0, 1), row('B', 20, 0, 0, -1), row('C', 29.8, 0, 0, -1)]
  const result = simulateStack({ rows, lower: mm(0.2), upper: mm(0.3), count: 10_000 })
  expect(result).toMatchObject({ min: mm(0.2), max: mm(0.2), sigma: 0, cpk: null, pass: true })
  expect(result.outOfSpec.total).toBe(0)
  expect(result.histogram.counts[0]).toBe(10_000)
})

test('Box-Muller gives a standard normal, with the pair uncorrelated', () => {
  const normal = createNormal(createRng(1))
  const values = Array.from({ length: 100_000 }, normal)
  const moment = (power) => values.reduce((total, x) => total + x ** power, 0) / values.length
  within(moment(1), 0, 0.016) // 5 / √100000
  within(moment(2), 1, 0.023) // 5 × √(2 / 100000)
  within(moment(3), 0, 0.062) // 5 × √(15 / 100000)
  within(moment(4), 3, 0.16) // 5 × √(96 / 100000)
  let product = 0
  for (let i = 0; i < values.length; i += 2) product += values[i] * values[i + 1]
  within(product / 50_000, 0, 0.023) // 5 / √50000
})

test('percentile interpolates between samples', () => {
  expect(percentile([10, 20, 30, 40, 50], 0.5)).toBe(30)
  expect(percentile([10, 20, 30, 40, 50], 0.1)).toBe(14) // position 0.4
  expect(percentile([10, 20], 1)).toBe(20)
})

test('reports progress up to 1', () => {
  const seen = []
  simulateStack({ rows: gap, count: 100_000 }, (fraction) => seen.push(fraction))
  expect(seen).toEqual([0.2, 0.4, 0.6, 0.8, 1])
})

test('names the settings it cannot use', () => {
  expect(validateRun({ count: 100_000, seed: 0 })).toEqual({})
  expect(Object.keys(validateRun({ count: 5, seed: -1 }))).toEqual(['count', 'seed'])
  expect(validateRun({ count: 10_000, seed: 1.5 }).seed).toMatch(/whole number/)
  expect(() => simulateStack({ rows: gap, count: 5 })).toThrow('10000')
  expect(() => simulateStack({ rows: [], count: 10_000 })).toThrow('at least one')
})

describe('worker', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('answers with progress, then the same result as a direct call, and passes on errors', async () => {
    const postMessage = vi.fn()
    const self = { postMessage }
    vi.stubGlobal('self', self)
    await import('@/engine/stackup/worker')
    const inputs = { rows: gap, lower: 0, upper: mm(0.4), count: 10_000, seed: 3 }

    self.onmessage({ data: inputs })
    expect(postMessage.mock.lastCall[0].result).toEqual(simulateStack(inputs))
    self.onmessage({ data: { ...inputs, count: 100_000 } })
    expect(postMessage.mock.calls.filter(([message]) => message.progress)).toHaveLength(5)
    self.onmessage({ data: { ...inputs, rows: [] } })
    expect(postMessage.mock.lastCall[0].error).toMatch(/at least one/)
  })
})
