import { describe, expect, test } from 'vitest'
import data from '@/engine/data/springs.json'
import { solveSpring, springEnds, validateSpring, wireModuli, wireStrength } from '@/engine/springs'
import { fromSI, toSI } from '@/engine/units'
import { springLines } from '../verifyLines'
import { verifySection } from '../verifySection'

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected, tolerance = 0.001) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * tolerance)
const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)?.value
const mm = (value) => value * 1e-3

// BUILD_SPEC section 5.5 test case, with G typed in. L0 is chosen here, as the spec case doesn't need it.
const spec = {
  size: 'mean', end: 'squared-ground', coils: 'active', shear: 'manual', support: 'flat', drive: 'force',
  d: mm(2), D: mm(20), Na: 10, L0: mm(45), G: 81.7e9, fraction: 0.45, F: 20,
}

describe('BUILD_SPEC case: d 2 mm, D 20 mm, 10 active coils', () => {
  const result = solveSpring(spec)

  test('rate, index, and stress', () => {
    close(output(result, 'k'), 2042.5) // 81.7e9 × 0.002⁴ / (8 × 0.02³ × 10) = 2.04 N/mm
    close(output(result, 'C'), 10)
    close(output(result, 'K_B'), 42 / 37) // 1.135
    close(output(result, '\\tau'), 144.5e6) // 1.135 × 8 × 20 × 20 / (π × 8)
    close(output(result, 'y'), 20 / 2042.5)
  })

  test('the solid condition', () => {
    close(output(result, 'L_s'), mm(24)) // 2 × 12
    close(output(result, 'p'), mm(4.1)) // (45 − 2 × 2) / 10
    close(output(result, 'F_s'), 42.89) // 2.0425 × (45 − 24)
    close(output(result, '\\tau_s'), 309.9e6) // 144.5 × 42.89 / 20
    expect(result.checks.map(({ pass }) => pass)).toEqual([true, true])
    close(result.checks[1].limit, mm(105.2)) // 2.63 × 20 / 0.5
  })

  test('a deflection gives the same answer as the load it needs', () => {
    const same = solveSpring({ ...spec, drive: 'deflection', y: 20 / 2042.5 })
    close(output(same, 'F'), 20)
    close(output(same, '\\tau'), output(result, '\\tau'))
  })

  test('says it is for static loading only', () => {
    expect(result.notes[0]).toBe('For static loading only. Fatigue and surge are not checked.')
  })
})

// Given by the owner with the wire data
test('music wire, d 2.5 mm, OD 31 mm, plain and ground, 14 total coils', () => {
  const result = solveSpring({ ...spec, size: 'outer', coils: 'total', shear: 'table', end: 'plain-ground', d: mm(2.5), OD: mm(31), Nt: 14, L0: mm(60) })
  expect(output(result, 'N_a')).toBe(13)
  close(output(result, 'D'), mm(28.5))
  close(output(result, 'C'), 11.4)
  expect(result.inputs.find(({ symbol }) => symbol === 'G').value).toBe(81.0e9)
  close(output(result, 'k'), 1314)
  close(output(result, 'L_s'), mm(35))
  close(output(result, 'S_{ut}'), 1936e6)
  close(output(result, 'S_{sy}'), 871e6)
})

test('critical free length for stability, Eq. (10-13): D 28.5 mm, α 0.5', () => {
  const result = solveSpring({ ...spec, d: mm(2.5), D: mm(28.5), L0: mm(149), support: 'flat' })
  close(result.checks[1].limit, mm(149.91)) // 2.63 × 28.5 / 0.5
  expect(result.checks[1].pass).toBe(true)
  expect(solveSpring({ ...spec, d: mm(2.5), D: mm(28.5), L0: mm(151), support: 'flat' }).checks[1].pass).toBe(false)
  expect(result.references.join('\n')).toContain('Eq. (10-13) (absolute stability)')
})

describe('wire data', () => {
  test('sizes outside the table are refused, and its ends are not', () => {
    const error = (d) => validateSpring({ ...spec, d, D: d * 8, L0: 1 }).d
    expect(error(mm(7))).toBe('The music wire data covers 0.1 to 6.5 mm (0.004 to 0.256 in)')
    expect(() => solveSpring({ ...spec, d: mm(7), D: mm(56), L0: 1 })).toThrow('music wire data covers')
    expect(error(mm(0.09))).toBeTruthy()
    for (const d of [mm(0.1), mm(6.5), toSI(0.004, 'in', 'length'), toSI(0.256, 'in', 'length')]) expect(error(d)).toBeUndefined()
    expect(wireModuli(mm(7))).toBeNull()
  })

  test('the moduli change just above 0.032, 0.063, and 0.125 in', () => {
    const G = (inches) => wireModuli(toSI(inches, 'in', 'length')).G / 1e9
    expect([0.032, 0.033, 0.063, 0.064, 0.125, 0.126].map(G)).toEqual([82.7, 81.7, 81.7, 81.0, 81.0, 80.0])
  })

  test('the two unit systems in the table agree', () => {
    for (const { E, G } of data.moduli.rows) {
      for (const { Mpsi, GPa } of [E, G]) close(toSI(Mpsi * 1000, 'ksi', 'modulus') / 1e9, GPa, 0.002)
    }
    // 201 kpsi·in^m at 0.1 in, against 2211 MPa·mm^m at 2.54 mm. Both constants are rounded.
    close(fromSI(wireStrength(toSI(0.1, 'in', 'length')), 'ksi', 'stress'), 201 / 0.1 ** 0.145, 0.003)
  })
})

test.each([
  // [end, Nt, Ls / d, pitch] for d 2, Na 10, L0 45, from Table 10-1
  ['plain', 10, 11, (45 - 2) / 10],
  ['plain-ground', 11, 11, 45 / 11],
  ['squared', 12, 13, (45 - 6) / 10],
  ['squared-ground', 12, 12, (45 - 4) / 10],
])('%s ends', (end, Nt, solidCoils, pitch) => {
  const result = solveSpring({ ...spec, end })
  expect(output(result, 'N_t')).toBe(Nt)
  close(output(result, 'L_s'), mm(2 * solidCoils))
  close(output(result, 'p'), mm(pitch))
  expect(springEnds[end].name).toBeTruthy()
})

describe('checks and warnings', () => {
  const failed = (changes) => solveSpring({ ...spec, ...changes }).checks.map(({ pass }) => pass)
  const warnings = (changes) => solveSpring({ ...spec, ...changes }).warnings.join(' ')

  test('too long to close safely, or to be stable', () => {
    expect(failed({ L0: mm(100) })).toEqual([false, true]) // 144.5 × 2.0425 × 76 / 20 = 1122 MPa, over 900
    expect(failed({ support: 'free' })).toEqual([true, false]) // 2.63 × 20 / 2 = 26.3 mm
    expect(warnings({ support: 'free' })).toContain('not absolutely stable')
    expect(warnings({ L0: mm(100) })).toContain('permanent set')
  })

  test('an index outside 4 to 12 is a warning, not a check', () => {
    expect(warnings({})).not.toContain('spring index')
    expect(warnings({ D: mm(7) })).toContain('below 4')
    expect(warnings({ D: mm(26) })).toContain('above 12')
    expect(solveSpring({ ...spec, D: mm(26) }).checks).toHaveLength(2)
  })

  test('a load past solid is pointed out', () => {
    expect(warnings({ F: 42 })).not.toContain('close up')
    expect(warnings({ F: 44 })).toContain('close up')
  })
})

test('explains inputs it cannot use', () => {
  const errors = (changes) => validateSpring({ ...spec, ...changes })
  expect(errors({})).toEqual({})
  expect(errors({ L0: mm(24) }).L0).toMatch(/more than the solid height/)
  expect(errors({ size: 'outer', OD: mm(4) }).OD).toMatch(/more than twice/)
  expect(errors({ D: mm(2) }).D).toMatch(/larger than the wire/)
  expect(errors({ coils: 'total', Nt: 2 }).Nt).toMatch(/use up 2/)
  expect(errors({ fraction: 0 }).fraction).toBeTruthy()
  expect(errors({ G: 0 }).G).toBeTruthy()
  expect(errors({ shear: 'table', G: undefined })).toEqual({})
  expect(errors({ F: NaN }).F).toBeTruthy()
})

test('matches VERIFY.md, and is verified only when every box is ticked', () => {
  const sections = Object.entries(springLines(data)).map(([heading, expected]) => {
    const { lines, ticked } = verifySection(heading)
    expect(lines).toEqual(expected)
    return ticked
  })
  expect(data.verified).toBe(sections.every(Boolean))
})
