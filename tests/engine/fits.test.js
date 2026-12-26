import { describe, expect, test } from 'vitest'
import data from '@/engine/data/iso286.json'
import { holeDeviations, holeGrades, shaftDeviations, shaftGrades, shaftLetters, solveFit, tabulatedGrades, validateFit } from '@/engine/fits'
import { printedLimits } from '../data/iso286Printed'
import { fitLines } from '../verifyLines'
import { verifySection } from '../verifySection'

// Leaves out the notice that the data is still to be checked, which goes away once VERIFY.md is ticked
const engineering = (warnings) => warnings.filter((text) => !text.includes('been checked against'))

const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)
const um = (result, symbol) => output(result, symbol).value * 1e6
const type = (result) => result.outputs.find((entry) => entry.primary).value
const fitTypes = (result) => result.outputs.find(({ name }) => name === 'Fit type').values
const mm = (size) => size / 1000

// BUILD_SPEC section 5.4 size and first fit
const spec = { d: mm(25), hole: 7, letter: 'g', grade: 6, temp: 'off' }

describe('BUILD_SPEC cases at 25 mm', () => {
  test('H7/g6: clearance of 7 to 41 µm', () => {
    const result = solveFit(spec)
    expect(um(result, 'ES')).toBeCloseTo(21, 9)
    expect(um(result, 'EI')).toBe(0)
    expect(um(result, 'es')).toBeCloseTo(-7, 9)
    expect(um(result, 'ei')).toBeCloseTo(-20, 9)
    expect(um(result, 'C_{min}')).toBeCloseTo(7, 9)
    expect(um(result, 'C_{max}')).toBeCloseTo(41, 9)
    expect(type(result)).toBe('Clearance')
    expect(output(result, 'D_{max}').value).toBeCloseTo(0.025021, 12)
    expect(output(result, 'D_{min}').value).toBeCloseTo(0.025, 12)
    expect(output(result, 'd_{max}').value).toBeCloseTo(0.024993, 12)
    expect(output(result, 'd_{min}').value).toBeCloseTo(0.02498, 12)
    expect(engineering(result.warnings)).toEqual([])
    expect(result.columns).toBeNull()
  })

  test('H7/p6: interference of 1 to 35 µm', () => {
    const result = solveFit({ ...spec, letter: 'p' })
    expect(um(result, 'es')).toBeCloseTo(35, 9)
    expect(um(result, 'ei')).toBeCloseTo(22, 9)
    expect(um(result, 'C_{max}')).toBeCloseTo(-1, 9)
    expect(um(result, 'C_{min}')).toBeCloseTo(-35, 9)
    expect(type(result)).toBe('Interference')
  })

  test('h6 is 0/−13 and k6 is +15/+2', () => {
    expect(shaftDeviations('h', 6, mm(25))).toEqual({ upper: 0, lower: -13 })
    expect(shaftDeviations('k', 6, mm(25))).toEqual({ upper: 15, lower: 2 })
  })
})

test('limits that just meet are a clearance or an interference fit, not a transition', () => {
  expect(type(solveFit({ ...spec, letter: 'h' }))).toBe('Clearance') // smallest hole = largest shaft
  expect(type(solveFit({ ...spec, letter: 'k' }))).toBe('Transition')
  // n6 at 3 mm is +10/+4 and H7 is +10/0; r6 is +16/+10, so its smallest shaft equals the largest hole
  expect(type(solveFit({ ...spec, d: mm(3), letter: 'n' }))).toBe('Transition')
  expect(type(solveFit({ ...spec, d: mm(3), letter: 'r' }))).toBe('Interference')
})

// The limit printed in ISO 286-2 that isn't the fundamental deviation, so these don't come from the data file
test.each([
  ['c', 11, 120, 'lower', -400],
  ['c', 8, 3, 'lower', -74],
  ['c', 9, 450, 'lower', -595],
  ['d', 9, 30, 'lower', -117],
  ['d', 5, 315, 'lower', -213],
  ['f', 7, 50, 'lower', -50],
  ['f', 8, 180, 'lower', -106],
  ['g', 8, 250, 'lower', -87],
  ['g', 10, 18, 'lower', -76],
  ['k', 7, 400, 'upper', 61],
  ['k', 8, 80, 'upper', 46],
  ['m', 6, 250, 'upper', 46],
  ['m', 9, 30, 'upper', 60],
  ['n', 6, 80, 'upper', 39],
  ['n', 7, 500, 'upper', 103],
  ['p', 7, 500, 'upper', 131],
  ['p', 5, 6, 'upper', 17],
  ['r', 6, 500, 'upper', 172],
  ['r', 8, 160, 'upper', 128],
  ['s', 7, 65, 'upper', 83],
  ['s', 9, 280, 'upper', 288],
])('%s%i at %i mm has a printed %s limit of %i µm', (letter, grade, size, end, expected) => {
  expect(shaftDeviations(letter, grade, mm(size))[end]).toBe(expected)
})

test('js is exactly half of IT each side, and says so when that is a half micrometre', () => {
  expect(shaftDeviations('js', 7, mm(25))).toEqual({ upper: 10.5, lower: -10.5 })
  expect(solveFit({ ...spec, letter: 'js', grade: 7 }).notes.join()).toMatch(/half micrometre/)
  expect(solveFit({ ...spec, letter: 'js', grade: 8, d: mm(50) }).notes.join()).toMatch(/half micrometre/) // 39 / 2
  expect(solveFit({ ...spec, letter: 'js', grade: 9 }).notes.join()).not.toMatch(/half micrometre/) // 52 / 2
})

test('a size on a boundary belongs to the smaller range', () => {
  for (const [i, { upTo, values }] of data.tolerances.rows.entries()) {
    expect(holeDeviations(7, mm(upTo)).upper).toBe(values[2])
    const next = data.tolerances.rows[i + 1]
    if (next) expect(holeDeviations(7, mm(upTo + 0.001)).upper).toBe(next.values[2])
  }
  expect(shaftDeviations('s', 6, mm(65)).lower).toBe(53)
  expect(shaftDeviations('s', 6, mm(65.01)).lower).toBe(59)
})

describe('fit at temperature', () => {
  // Aluminum housing on a steel shaft, H7/g6 at 25 mm, 60 K above 20 °C
  const hot = { ...spec, temp: 'on', T: 353.15, alphaHole: 23.4e-6, alphaShaft: 12e-6 }

  test('each diameter grows by α·d·ΔT', () => {
    const result = solveFit(hot)
    expect(result.columns.map(({ value }) => value)).toEqual([293.15, 353.15])
    const [cold, warm] = output(result, 'D_{min}').values
    expect(cold).toBeCloseTo(0.025, 12)
    expect(warm).toBeCloseTo(0.0250351, 9) // 25 × (1 + 23.4e-6 × 60)
    expect(output(result, 'd_{max}').values[1]).toBeCloseTo(0.025010995, 9) // 24.993 × (1 + 12e-6 × 60)
    expect(output(result, 'C_{min}').values[1] * 1e6).toBeCloseTo(24.1, 1) // 35.1 − 10.995
    expect(output(result, 'C_{max}').values[1] * 1e6).toBeCloseTo(58.14, 1) // 25.056129 − 24.997986
    expect(engineering(result.warnings)).toEqual([])
  })

  test('says when the type of fit changes', () => {
    const result = solveFit({ ...hot, T: 233.15 }) // −40 °C: the hole shrinks 35.1 µm, the shaft 18.0 µm
    expect(type(result)).toBe('Clearance')
    expect(fitTypes(result)).toEqual(['Clearance', 'Transition'])
    expect(result.warnings[0]).toMatch(/becomes a transition fit/)
    expect(solveFit({ ...hot, T: 73.15 }).warnings[0]).toMatch(/becomes an interference fit/)
  })

  test('at 20 °C, or with one material and touching limits, nothing changes', () => {
    const same = solveFit({ ...hot, T: 293.15 })
    for (const { values } of same.outputs.filter((entry) => entry.values)) expect(values[1]).toBe(values[0])
    const touching = solveFit({ ...hot, letter: 'h', alphaShaft: hot.alphaHole })
    expect(fitTypes(touching)).toEqual(['Clearance', 'Clearance'])
  })

  test('says how much of the corrigendum applies', () => {
    expect(solveFit(spec).references[0]).toContain(
      "ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied. Of its four items, only f9 over 250 to 315 mm is within this calculator's range.",
    )
  })

  test('cites ISO 1 only when a temperature is used', () => {
    expect(solveFit(hot).references).toContain('ISO 1:2022 (20 °C reference temperature)')
    expect(solveFit(spec).references.join()).not.toMatch(/ISO 1:/)
  })
})

// The printed tables, checked against themselves and against the calculator. This is how the f9 misprint shows up.
describe('consistency of ISO 286-2 as printed', () => {
  const name = ({ letter, grade, upTo }) => `${letter}${grade} up to ${upTo}`
  const itFor = ({ grade, upTo }) => data.tolerances.rows.find((row) => row.upTo >= upTo).values[shaftGrades.indexOf(grade)]
  const corrected = printedLimits.map((entry) => {
    const correction = data.corrigendum.applied.find((item) => name(item) === name(entry))
    return correction ? { ...entry, [correction.limit]: correction.corrected } : entry
  })
  const wrongWidth = (entries) => entries.filter((entry) => entry.upper - entry.lower !== itFor(entry)).map(name)

  test('upper minus lower is IT for every class, once the corrigendum is applied', () => {
    expect(wrongWidth(printedLimits)).toEqual(['f9 up to 315'])
    expect(wrongWidth(corrected)).toEqual([])
  })

  test('corrigendum items marked outside the range are not offered', () => {
    for (const { letter } of data.corrigendum.outsideRange) expect([data.hole.letter, ...shaftLetters]).not.toContain(letter)
  })

  test('each correction replaces the value that was printed', () => {
    for (const item of data.corrigendum.applied) {
      expect(printedLimits.find((entry) => name(entry) === name(item))[item.limit]).toBe(item.printed)
    }
  })

  test('each letter has one fundamental deviation per size, except k, and js is symmetrical', () => {
    const nearest = ({ letter, upper, lower }) => ('cdfgh'.includes(letter) ? upper : lower)
    for (const { letter, upTo } of printedLimits.filter(({ grade }) => grade === 8)) {
      const row = printedLimits.filter((entry) => entry.letter === letter && entry.upTo === upTo)
      if (letter === 'js') {
        for (const { upper, lower } of row) expect(upper).toBe(-lower)
        continue
      }
      const groups = letter === 'k' ? [row.filter(({ grade }) => grade <= 7), row.filter(({ grade }) => grade > 7)] : [row]
      for (const group of groups) expect(new Set(group.map(nearest)).size, `${letter} up to ${upTo}`).toBe(1)
    }
  })

  test('the calculator gives every printed limit, and offers no class that is not printed', () => {
    for (const { letter, grade, upTo, upper, lower } of corrected) {
      const actual = letter === 'H' ? holeDeviations(grade, mm(upTo)) : shaftDeviations(letter, grade, mm(upTo))
      expect(actual, `${letter}${grade} up to ${upTo}`).toEqual({ upper, lower: lower === 0 ? 0 : lower })
    }
    const sizes = [...new Set(printedLimits.map(({ upTo }) => upTo))]
    for (const letter of shaftLetters) {
      for (const size of sizes) {
        const upTo = Math.min(...printedLimits.filter((entry) => entry.letter === letter && entry.upTo >= size).map((entry) => entry.upTo))
        const printed = printedLimits.filter((entry) => entry.letter === letter && entry.upTo === upTo).map(({ grade }) => grade)
        expect(tabulatedGrades(letter, mm(size)), `${letter} at ${size}`).toEqual(printed)
      }
    }
  })
})

test('says when the callout needs the envelope symbol', () => {
  expect(solveFit(spec).notes.join()).toMatch(/two-point size \(ISO 14405-1\).*Ø25 H7 Ⓔ/)
})

test('names the inputs it cannot use', () => {
  expect(validateFit({ ...spec, d: 0 }).d).toMatch(/greater than 0/)
  expect(validateFit({ ...spec, d: undefined }).d).toMatch(/greater than 0/)
  expect(validateFit({ ...spec, d: mm(500) })).toEqual({})
  expect(validateFit({ ...spec, d: mm(500.1) }).d).toMatch(/up to 500 mm/)
  expect(validateFit({ ...spec, letter: 'c' }).grade).toBe('ISO 286-2 has no c6 at this size. Use grade 8 to 11.')
  expect(validateFit({ ...spec, grade: 10 })).toEqual({})
  expect(validateFit({ ...spec, d: mm(60), grade: 10 }).grade).toMatch(/Use grade 5 to 8/)
  expect(Object.keys(validateFit({ ...spec, temp: 'on', T: 0 }))).toEqual(['T', 'alphaHole', 'alphaShaft'])
  expect(() => solveFit({ ...spec, letter: 'c' })).toThrow('c6')
})

test('every class in the tables solves at every size, and the limits are in order', () => {
  let count = 0
  for (const { upTo } of data.shafts[0].values) {
    for (const letter of shaftLetters) {
      for (const grade of tabulatedGrades(letter, mm(upTo))) {
        for (const hole of holeGrades) {
          const result = solveFit({ ...spec, d: mm(upTo), hole, letter, grade })
          expect(output(result, 'C_{max}').value).toBeGreaterThan(output(result, 'C_{min}').value)
          count += 1
        }
      }
    }
  }
  expect(count).toBeGreaterThan(5000)
})

test('the tables cover every size up to 500 mm, in order, with every grade', () => {
  const { grades, rows } = data.tolerances
  expect(grades).toEqual(shaftGrades)
  for (const list of [rows, ...data.shafts.flatMap(({ values, tabulated }) => [values, tabulated])]) {
    if (!list) continue
    expect(list.at(-1).upTo).toBe(500)
    expect(list.map(({ upTo }) => upTo)).toEqual(list.map(({ upTo }) => upTo).toSorted((a, b) => a - b))
  }
  for (const { values } of rows) expect(values).toHaveLength(grades.length)
})

test('matches VERIFY.md, and is verified only when every box is ticked', () => {
  const sections = Object.entries(fitLines(data)).map(([heading, expected]) => {
    const { lines, ticked } = verifySection(heading)
    expect(lines).toEqual(expected)
    return ticked
  })
  expect(data.verified).toBe(sections.every(Boolean))
})
