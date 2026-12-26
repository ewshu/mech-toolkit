import { describe, expect, test } from 'vitest'
import { beamCases, beamFields, beamSections, solveBeam, validateBeam } from '@/engine/beams'
import { materials } from '@/engine/materials'

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)
const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)?.value
const check = (result, label) => result.checks.find((entry) => entry.label === label)

// BUILD_SPEC section 5.2 test case
const spec = { case: 'ss-center', section: 'rect', L: 1, P: 1000, b: 0.02, h: 0.04, E: 200e9, Sy: 370e6, SF: 2, limit: 'ratio', ratio: 360 }

describe('BUILD_SPEC test case', () => {
  const result = solveBeam(spec)

  test('matches the published values', () => {
    close(output(result, 'I'), 1.0667e-7) // 20 × 40³ / 12 = 1.0667×10⁵ mm⁴
    close(output(result, '\\delta_{max}'), 0.9766e-3) // 1000 × 1³ / (48 × 200e9 × 1.0667e-7)
    close(output(result, 'M_{max}'), 250) // 1000 × 1 / 4
    close(output(result, '\\sigma_{max}'), 46.875e6) // 250 × 0.02 / 1.0667e-7
  })

  test('checks yield and deflection', () => {
    close(output(result, 'n'), 7.8933) // 370 / 46.875
    expect(check(result, 'Safety factor on yield')).toMatchObject({ limit: 2, pass: true })
    close(check(result, 'Maximum deflection').limit, 2.7778e-3) // 1 / 360
    expect(check(result, 'Maximum deflection').pass).toBe(true)
  })

  test('leads with deflection', () => {
    expect(result.outputs.find((entry) => entry.primary).name).toBe('Maximum deflection')
  })
})

describe('other load cases, worked by hand', () => {
  test('cantilever with an end load, solid round', () => {
    const result = solveBeam({ ...spec, case: 'cantilever-end', section: 'round', L: 0.5, P: 100, d: 0.025, E: 70e9 })
    close(output(result, 'I'), 1.91748e-8) // π × 0.025⁴ / 64
    close(output(result, '\\delta_{max}'), 3.1043e-3) // 100 × 0.5³ / (3 × 70e9 × 1.91748e-8)
    close(output(result, 'M_{max}'), 50) // 100 × 0.5
    close(output(result, '\\sigma_{max}'), 32.595e6) // 50 × 0.0125 / 1.91748e-8
  })

  test('cantilever with a uniform load, round tube', () => {
    const result = solveBeam({ ...spec, case: 'cantilever-uniform', section: 'round-tube', w: 1000, do: 0.05, di: 0.04 })
    close(output(result, 'I'), 1.81132e-7) // π × (0.05⁴ − 0.04⁴) / 64
    close(output(result, '\\delta_{max}'), 3.4505e-3) // 1000 × 1⁴ / (8 × 200e9 × 1.81132e-7)
    close(output(result, 'M_{max}'), 500) // 1000 × 1² / 2
    close(output(result, '\\sigma_{max}'), 69.01e6) // 500 × 0.025 / 1.81132e-7
  })

  test('simply supported with a uniform load, rectangular tube', () => {
    const result = solveBeam({ ...spec, case: 'ss-uniform', section: 'rect-tube', L: 2, w: 2000, b: 0.05, h: 0.1, t: 0.005 })
    close(output(result, 'I'), 1.73667e-6) // (0.05 × 0.1³ − 0.04 × 0.09³) / 12
    close(output(result, '\\delta_{max}'), 1.19962e-3) // 5 × 2000 × 2⁴ / (384 × 200e9 × 1.73667e-6)
    close(output(result, 'M_{max}'), 1000) // 2000 × 2² / 8
    close(output(result, '\\sigma_{max}'), 28.791e6) // 1000 × 0.05 / 1.73667e-6
  })
})

// Bending moment along the beam from statics, positive when it bends the beam into a smile
const moments = {
  'cantilever-end': (P, L, x) => -P * (L - x),
  'cantilever-uniform': (w, L, x) => (-w * (L - x) ** 2) / 2,
  'ss-center': (P, L, x) => (P * Math.min(x, L - x)) / 2,
  'ss-uniform': (w, L, x) => (w * x * (L - x)) / 2,
}

describe.each(Object.keys(beamCases))('elastic curve for %s', (id) => {
  const beam = beamCases[id]
  const result = solveBeam({ ...spec, case: id, w: 1000, L: 2 })
  const { points, max } = result.diagram

  test('is zero at the supports and largest where the maximum is marked', () => {
    expect(points[0].y).toBe(0)
    if (beam.support === 'simple') expect(points.at(-1).y).toBeCloseTo(0, 12)
    const largest = points.reduce((a, b) => (b.y > a.y ? b : a))
    close(largest.x, max.x)
    close(largest.y, max.y)
  })

  // Independent check on the formulas: the curvature of the curve must equal −M/EI
  test('has the curvature that statics requires', () => {
    const [load, L, step] = [1000, 2, 1e-3]
    for (const x of [0.3, 0.7, 1.3, 1.9]) {
      const y = (at) => beam.deflection(load, L, at)
      close((y(x + step) - 2 * y(x) + y(x - step)) / step ** 2, -moments[id](load, L, x))
    }
  })

  test('has a maximum moment that matches statics', () => {
    const at = beam.support === 'fixed' ? 0 : 1
    close(beam.maxMoment(1000, 2), Math.abs(moments[id](1000, 2, at)))
  })
})

describe('checks and warnings', () => {
  test('an absolute deflection limit is used as entered', () => {
    const result = solveBeam({ ...spec, limit: 'absolute', dmax: 0.5e-3 })
    expect(check(result, 'Maximum deflection')).toMatchObject({ limit: 0.5e-3, pass: false })
  })

  test('without a yield strength, the safety factor is left out and the page says so', () => {
    const result = solveBeam({ ...spec, Sy: undefined })
    expect(output(result, 'n')).toBeUndefined()
    expect(result.checks).toHaveLength(1)
    expect(result.warnings.join()).toContain('No yield strength')
  })

  test('warns above yield, for short beams, and for large deflections', () => {
    expect(solveBeam(spec).warnings).toEqual([])
    expect(solveBeam({ ...spec, P: 10000 }).warnings.join()).toContain('above yield')
    expect(solveBeam({ ...spec, L: 0.39 }).warnings.join()).toContain('10 times the depth')
    expect(solveBeam({ ...spec, P: 200000 }).warnings.join()).toContain('tenth of the span')
  })

  test('names the material, its yield basis, and its sources', () => {
    const material = materials.find(({ id }) => id === '1018-cd')
    const result = solveBeam({ ...spec, material })
    expect(result.inputs.map(({ name }) => name)).toContain('Yield strength (estimated minimum)')
    expect(result.references.join()).toContain('MatWeb, AISI 1018 Steel, cold drawn')
    expect(result.warnings.join()).toContain('have not been checked')
  })
})

describe('validation', () => {
  test('lists only the inputs the case and section use', () => {
    expect(beamFields(spec)).toEqual(['L', 'P', 'b', 'h', 'E', 'Sy', 'SF', 'ratio'])
    expect(beamFields({ case: 'ss-uniform', section: 'round', limit: 'absolute' })).toEqual(['L', 'w', 'd', 'E', 'Sy', 'SF', 'dmax'])
  })

  test('accepts the test case', () => expect(validateBeam(spec)).toEqual({}))

  test.each([
    [{ L: 0 }, { L: 'Span must be greater than 0' }],
    [{ section: 'round', d: -1 }, { d: 'Diameter must be greater than 0' }],
    [{ section: 'round-tube', do: 0.04, di: 0.04 }, { di: 'Inner diameter must be smaller than the outer diameter' }],
    [{ section: 'rect-tube', t: 0.01 }, { t: 'Wall thickness must be less than half the width and height' }],
  ])('%o', (change, errors) => {
    expect(validateBeam({ ...spec, ...change })).toEqual(errors)
    expect(() => solveBeam({ ...spec, ...change })).toThrow(Object.values(errors)[0])
  })

  test('every section gives a positive second moment of area', () => {
    const sizes = { b: 0.05, h: 0.1, t: 0.005, d: 0.05, do: 0.05, di: 0.04 }
    for (const section of Object.values(beamSections)) expect(section.I(sizes)).toBeGreaterThan(0)
  })
})
