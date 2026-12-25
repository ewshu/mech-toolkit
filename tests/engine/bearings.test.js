import { describe, expect, test } from 'vitest'
import data from '@/engine/data/bearings.json'
import { reliabilities, solveBearing, validateBearing } from '@/engine/bearings'
import { bearingLines } from '../verifyLines'
import { verifySection } from '../verifySection'

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)
const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)?.value
const rpm = (n) => (n * 2 * Math.PI) / 60
const hours = (h) => h * 3600

// BUILD_SPEC section 5.3 test case
const spec = { type: 'ball', load: 'direct', reliability: 90, C: 30e3, P: 3e3, n: rpm(1500), h: hours(10000) }

test('BUILD_SPEC case: 1000 million revolutions and 11,111 h', () => {
  const result = solveBearing(spec)
  close(output(result, 'L_{10}'), 1000) // (30 / 3)³
  close(output(result, 'L_{10h}') / 3600, 11111) // 1000e6 / (60 × 1500)
  expect(result.outputs.find((entry) => entry.primary).name).toBe('Life at 90% reliability')
  expect(result.checks).toHaveLength(1)
  expect(result.checks[0].pass).toBe(true)
  expect(solveBearing({ ...spec, h: hours(12000) }).checks[0].pass).toBe(false)
})

test('roller bearing: the exponent is 10/3', () => {
  const result = solveBearing({ ...spec, type: 'roller' })
  close(output(result, 'L_{10}'), 2154.43) // 10^(10/3)
})

test('radial and axial loads combine with X and Y', () => {
  const result = solveBearing({ ...spec, load: 'combined', Fr: 3000, Fa: 1500, X: 0.56, Y: 1.45 })
  close(output(result, 'P'), 3855) // 0.56 × 3000 + 1.45 × 1500
  close(output(result, 'L_{10}'), 471.3) // (30000 / 3855)³
  expect(result.warnings).toEqual([])
})

test('higher reliability shortens the life the check uses', () => {
  const result = solveBearing({ ...spec, reliability: 95 })
  close(output(result, 'L_{5m}') / 3600, 7111.1) // 0.64 × 11111
  close(output(result, 'L_{5m},rev'), 640)
  close(output(result, 'L_{10h}') / 3600, 11111)
  expect(result.checks[0].pass).toBe(false)
  expect(output(solveBearing({ ...spec, reliability: 99.95 }), 'L_{0.05m}')).toBeDefined()
})

describe('warnings', () => {
  test('a load above half of C', () => {
    expect(solveBearing({ ...spec, P: 15e3 }).warnings).toEqual([])
    expect(solveBearing({ ...spec, P: 15.1e3 }).warnings[0]).toMatch(/more than half of C/)
  })

  test('an equivalent load below the radial load', () => {
    const result = solveBearing({ ...spec, load: 'combined', Fr: 3000, Fa: 100, X: 0.56, Y: 1.45 })
    expect(result.warnings[0]).toMatch(/lower than the radial load/)
  })
})

test('names the inputs it cannot use', () => {
  expect(validateBearing({ ...spec, C: 0, n: -1 })).toEqual({
    C: 'Dynamic load rating must be greater than 0',
    n: 'Speed must be greater than 0',
  })
  const combined = { ...spec, load: 'combined', Fr: 3000, Fa: 0, X: 1, Y: 0 }
  expect(validateBearing(combined)).toEqual({})
  expect(Object.keys(validateBearing({ ...combined, Fa: -1, X: undefined }))).toEqual(['Fa', 'X'])
  expect(validateBearing({ ...combined, X: 0 }).Fr).toMatch(/equivalent load of 0/)
  expect(() => solveBearing({ ...spec, reliability: 91 })).toThrow('91%')
})

test('a₁ starts at 1 and falls as reliability rises', () => {
  expect(reliabilities[0]).toEqual({ percent: 90, a1: 1 })
  for (let i = 1; i < reliabilities.length; i += 1) {
    expect(reliabilities[i].percent).toBeGreaterThan(reliabilities[i - 1].percent)
    expect(reliabilities[i].a1).toBeLessThan(reliabilities[i - 1].a1)
  }
})

test('matches VERIFY.md, and is verified only when every box is ticked', () => {
  for (const [heading, expected] of Object.entries(bearingLines(data))) {
    const { lines, ticked } = verifySection(heading)
    expect(lines).toEqual(expected)
    expect(data.verified).toBe(ticked)
  }
})
