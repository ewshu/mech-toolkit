import { describe, expect, test } from 'vitest'
import data from '@/engine/data/bolts.json'
import { boltClasses, metricSizes, nutFactors, proofStrength, solveBolt, validateBolt } from '@/engine/bolts'
import { boltLines } from '../verifyLines'
import { verifySection } from '../verifySection'

// Leaves out the notice that the data is still to be checked, which goes away once VERIFY.md is ticked
const engineering = (warnings) => warnings.filter((text) => !text.includes('been checked against'))

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)
const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)?.value
const inch = (value) => value * 0.0254
const proof = (id, d) => proofStrength(boltClasses.find((entry) => entry.id === id), d)

// BUILD_SPEC section 5.1 test case
const spec = {
  thread: 'metric', size: 'M10', metricClass: '10.9', unifiedGrade: 'sae5', load: 'none', fraction: 0.75, K: 0.2, dK: 0.05,
}
const unified = { ...spec, thread: 'unified', du: inch(0.5), tpi: 13 }

describe('BUILD_SPEC case: M10 × 1.5, class 10.9', () => {
  const result = solveBolt(spec)

  test('matches the published values', () => {
    close(output(result, 'A_t'), 57.99e-6) // π/4 × (10 − 0.9382 × 1.5)²
    close(output(result, 'F_i'), 36.1e3) // 0.75 × 57.99 × 830
    close(output(result, 'T'), 72.2) // 0.20 × 36.1 kN × 10 mm
    expect(result.outputs.find((entry) => entry.primary).name).toBe('Tightening torque')
  })

  test('gives the preload range for K ± 0.05', () => {
    close(output(result, 'F_{i,min}'), 28.88e3) // 36.1 × 0.20 / 0.25
    close(output(result, 'F_{i,max}'), 48.13e3) // 36.1 × 0.20 / 0.15, which is exactly the proof load
    expect(engineering(result.warnings)).toEqual([])
    expect(solveBolt({ ...spec, fraction: 0.9 }).warnings[0]).toMatch(/past its proof load/)
  })

  test('has nothing to check without an external load', () => expect(result.checks).toEqual([]))
})

test('external load: bolt load, load factor, and separation factor', () => {
  const result = solveBolt({ ...spec, load: 'external', P: 20e3, C: 0.25 })
  close(output(result, 'F_b'), 41.1e3) // 36.1 + 0.25 × 20
  close(output(result, 'n_L'), 2.4066) // (48.132 − 36.099) / 5
  close(output(result, 'n_0'), 2.4066) // 36.099 / (20 × 0.75), equal here because 0.75 = 1 − C
  expect(result.checks.map(({ pass }) => pass)).toEqual([true, true])

  const overloaded = solveBolt({ ...spec, load: 'external', P: 60e3, C: 0.1 })
  close(output(overloaded, 'n_0'), 0.6685) // 36.099 / 54
  expect(overloaded.checks.map(({ label, pass }) => [label, pass])).toEqual([['Load factor', true], ['Separation factor', false]])
})

test('unified: 1/2-13 grade 5', () => {
  const result = solveBolt(unified)
  close(output(result, 'A_t'), 0.1419 * 0.0254 ** 2) // π/4 × (0.5 − 0.9743 / 13)²
  close(output(result, 'F_i'), 9046 * 4.448222) // 0.75 × 0.1419 × 85,000 lbf
  close(output(result, 'T'), 904.6 * 0.1129848) // 0.20 × 9046 × 0.5 lbf·in
})

describe('stress areas against published tables', () => {
  // ISO 898-1:1999 Table 7, in mm²
  test.each([
    [3, 5.03], [3.5, 6.78], [4, 8.78], [5, 14.2], [6, 20.1], [7, 28.9], [8, 36.6], [10, 58], [12, 84.3], [14, 115], [16, 157],
    [18, 192], [20, 245], [22, 303], [24, 353], [27, 459], [30, 561], [33, 694], [36, 817], [39, 976],
  ])('M%s is %s mm²', (d, area) => {
    const result = solveBolt({ ...spec, size: `M${d}` })
    expect(Number((output(result, 'A_t') * 1e6).toPrecision(3))).toBeCloseTo(area, 6)
  })

  // Unbrako Engineering Guide, p. 85, per H-28, in in²
  test.each([
    [0.25, 20, 0.0318], [0.375, 16, 0.0775], [0.5, 13, 0.1419], [0.5, 20, 0.1599], [0.75, 10, 0.334], [1, 8, 0.606], [1.5, 6, 1.405],
  ])('%s in, %s TPI is %s in²', (d, tpi, area) => {
    const result = solveBolt({ ...unified, du: inch(d), tpi })
    expect(Math.abs(output(result, 'A_t') / 0.0254 ** 2 / area - 1)).toBeLessThan(0.002)
  })
})

describe('proof strength', () => {
  test('class 8.8 changes above 16 mm', () => {
    close(proof('8.8', 0.016), 580e6)
    close(proof('8.8', 0.018), 600e6)
  })

  test('grade 5 changes above 1 in', () => {
    close(proof('sae5', inch(1)), 85 * 6.894757e6)
    close(proof('sae5', inch(1.125)), 74 * 6.894757e6)
  })

  test('is undefined outside the sizes a class covers', () => {
    expect(proof('12.9', 0.042)).toBeUndefined()
    expect(proof('sae8', inch(0.19))).toBeUndefined()
    expect(proof('sae8', inch(1.75))).toBeUndefined()
  })

  test('can be typed in for any size', () => {
    const result = solveBolt({ ...spec, size: 'other', d: 0.042, p: 0.0045, metricClass: 'other', Sp: 600e6 })
    close(output(result, 'A_t'), 1120.9e-6) // π/4 × (42 − 0.9382 × 4.5)²
    close(output(result, 'S_p'), 600e6)
  })
})

test('names the inputs it cannot use', () => {
  const other = { ...spec, size: 'other', d: 0.01, p: 0.00125 }
  expect(validateBolt(other)).toEqual({})
  expect(validateBolt({ ...other, d: 0.042, p: 0.0045 }).d).toMatch(/Class 10.9 covers 1.6 to 39 mm/)
  expect(validateBolt({ ...other, p: 0.011 }).p).toMatch(/too coarse/)
  expect(validateBolt({ ...unified, tpi: 0 }).tpi).toMatch(/greater than 0/)
  expect(validateBolt({ ...spec, fraction: 1.1 }).fraction).toBeTruthy()
  expect(validateBolt({ ...spec, dK: 0.2 }).dK).toMatch(/smaller than the nut factor/)
  expect(validateBolt({ ...spec, load: 'external', P: 0, C: 1 })).toEqual({
    P: 'External load must be greater than 0',
    C: 'Joint constant must be between 0 and 1',
  })
  expect(() => solveBolt({ ...spec, K: 0 })).toThrow('Nut factor')
})

test('sizes and nut factors are unique', () => {
  expect(new Set(metricSizes.map(({ id }) => id)).size).toBe(metricSizes.length)
  expect(new Set(nutFactors.map(({ K }) => K)).size).toBe(nutFactors.length)
})

test('matches VERIFY.md, and is verified only when every box is ticked', () => {
  const sections = Object.entries(boltLines(data)).map(([heading, expected]) => {
    const { lines, ticked } = verifySection(heading)
    expect(lines).toEqual(expected)
    return ticked
  })
  expect(data.verified).toBe(sections.every(Boolean))
})
