// ISO 286 limits and fits, and what happens to a fit away from 20 °C.
// Inputs and outputs are in SI. The tables are in micrometres, so the arithmetic is too, which keeps it exact.
import data from './data/iso286.json'
import { unverifiedWarnings } from './materials.js'
import { createResult, item, primary, textItem } from './result.js'

export const largestSize = 0.5 // m
export const referenceTemperature = 293.15 // K, 20 °C

export const holeGrades = data.hole.grades
export const shaftLetters = data.shafts.map(({ letter }) => letter)
export const shaftGrades = data.tolerances.grades

// Rounding off floating-point noise keeps 80 mm in the "up to 80" row, and a zero clearance at zero
const clean = (value) => Number(value.toFixed(6))
const inMillimetres = (d) => clean(d * 1000)
const rowFor = (rows, d) => rows.find(({ upTo }) => inMillimetres(d) <= upTo)
const shaftFor = (letter) => data.shafts.find((shaft) => shaft.letter === letter)

const standardTolerance = (grade, d) => rowFor(data.tolerances.rows, d).values[shaftGrades.indexOf(grade)]

// The grades ISO 286-2 gives for a letter at this size. With no usable size, the grades it gives at any size.
export function tabulatedGrades(letter, d) {
  const { tabulated } = shaftFor(letter)
  const { from, to } = (d > 0 && rowFor(tabulated, d)) || tabulated[0]
  return shaftGrades.filter((grade) => grade >= from && grade <= to)
}

// Hole and shaft deviations from the nominal size, in µm
export function holeDeviations(grade, d) {
  return { upper: standardTolerance(grade, d), lower: 0 }
}

export function shaftDeviations(letter, grade, d) {
  const { deviation, values, zeroFromGrade } = shaftFor(letter)
  const tolerance = standardTolerance(grade, d)
  if (deviation === 'both') return { upper: tolerance / 2, lower: -tolerance / 2 }
  const fundamental = grade >= zeroFromGrade ? 0 : rowFor(values, d).value
  return deviation === 'es'
    ? { upper: fundamental, lower: fundamental - tolerance }
    : { upper: fundamental + tolerance, lower: fundamental }
}

export function fitFields({ temp }) {
  return ['d', ...(temp === 'on' ? ['T', 'alphaHole', 'alphaShaft'] : [])]
}

// Returns { field: message } for every input that can't be used
export function validateFit(inputs) {
  const { d, letter, grade, temp } = inputs
  const errors = {}
  if (!(d > 0)) errors.d = 'Nominal size must be greater than 0'
  else if (inMillimetres(d) > largestSize * 1000) errors.d = 'This calculator covers sizes up to 500 mm'
  else {
    const grades = tabulatedGrades(letter, d)
    if (!grades.includes(grade)) {
      errors.grade = `ISO 286-2 has no ${letter}${grade} at this size. Use grade ${grades[0]} to ${grades.at(-1)}.`
    }
  }
  if (temp === 'on') {
    if (!(inputs.T > 0)) errors.T = 'Temperature must be above absolute zero'
    for (const key of ['alphaHole', 'alphaShaft']) {
      if (!Number.isFinite(inputs[key])) errors[key] = 'Expansion coefficient must be a number'
    }
  }
  return errors
}

// ISO 286-1, 4.10: the edge cases, where the limits just meet, are not transition fits
function fitType({ max, min }) {
  if (min >= 0) return 'Clearance'
  return max <= 0 ? 'Interference' : 'Transition'
}

const clearances = (hole, shaft) => ({ max: clean(hole.upper - shaft.lower), min: clean(hole.lower - shaft.upper) })

// Where a zone ends up, still measured from the nominal size, once each limit has grown by α·d·ΔT
function grow({ upper, lower }, d, alpha, dT) {
  const moved = (deviation) => clean(deviation + alpha * dT * (d * 1e6 + deviation))
  return { upper: moved(upper), lower: moved(lower) }
}

const micrometres = (value) => clean(value) * 1e-6

// `hole` and `grade` are IT grade numbers. `holeMaterial` and `shaftMaterial` are entries from materials.js,
// or null when the coefficients were typed in.
export function solveFit(inputs) {
  const errors = Object.values(validateFit(inputs))
  if (errors.length) throw new Error(errors.join('. '))

  const { d, hole: holeGrade, letter, grade } = inputs
  const heated = inputs.temp === 'on'
  const holeClass = `H${holeGrade}`
  const shaftClass = `${letter}${grade}`
  const hole = holeDeviations(holeGrade, d)
  const shaft = shaftDeviations(letter, grade, d)
  const clearance = clearances(hole, shaft)
  const type = fitType(clearance)
  const { deviation, where } = shaftFor(letter)

  const states = [{ temperature: referenceTemperature, hole, shaft, clearance, type }]
  if (heated) {
    const dT = inputs.T - referenceTemperature
    const hotHole = grow(hole, d, inputs.alphaHole, dT)
    const hotShaft = grow(shaft, d, inputs.alphaShaft, dT)
    const hotClearance = clearances(hotHole, hotShaft)
    states.push({
      temperature: inputs.T,
      hole: hotHole,
      shaft: hotShaft,
      clearance: hotClearance,
      type: fitType(hotClearance),
    })
  }

  // An output with its value in each state, when there are two
  const compare = (output, valueIn) => (heated ? { ...output, values: states.map(valueIn) } : output)
  const gap = (name, symbol, end) => {
    const valueIn = (state) => micrometres(state.clearance[end])
    return compare(item(name, symbol, valueIn(states[0]), 'clearance'), valueIn)
  }
  const size = (name, symbol, part, end) => {
    const valueIn = (state) => d + micrometres(state[part][end])
    return compare(item(name, symbol, valueIn(states[0]), 'limitOfSize'), valueIn)
  }

  const warnings = []
  if (heated && states[1].type !== type) {
    const article = states[1].type === 'Interference' ? 'an' : 'a'
    warnings.push(`At the operating temperature this becomes ${article} ${states[1].type.toLowerCase()} fit.`)
  }
  if (!data.verified) warnings.push('The ISO 286 table values have not been checked against their source yet.')
  if (heated) warnings.push(...unverifiedWarnings(inputs.holeMaterial, inputs.shaftMaterial))

  return createResult({
    title: `Limits and fits: ${holeClass}/${shaftClass}`,
    inputs: [
      item('Nominal size', 'd', d, 'nominalSize'),
      textItem('Hole', holeClass),
      textItem('Shaft', shaftClass),
      ...(heated
        ? [
            item('Operating temperature', 'T', inputs.T, 'temperature'),
            textItem('Hole material', inputs.holeMaterial?.name ?? 'Custom'),
            item('Hole expansion coefficient', '\\alpha_{hole}', inputs.alphaHole, 'expansion'),
            textItem('Shaft material', inputs.shaftMaterial?.name ?? 'Custom'),
            item('Shaft expansion coefficient', '\\alpha_{shaft}', inputs.alphaShaft, 'expansion'),
          ]
        : []),
    ],
    equations: [
      'EI = 0, \\quad ES = EI + IT',
      { es: 'ei = es - IT', ei: 'es = ei + IT', both: 'es = +\\tfrac{IT}{2}, \\quad ei = -\\tfrac{IT}{2}' }[deviation],
      'C_{max} = ES - ei',
      'C_{min} = EI - es',
      ...(heated ? ['D_T = D \\left[1 + \\alpha (T - 20\\,^\\circ\\mathrm{C})\\right]'] : []),
    ],
    outputs: [
      primary(`Fit type for ${holeClass}/${shaftClass}${heated ? ' at 20 °C' : ''}`, '', type, 'text'),
      ...(heated ? [compare(textItem('Fit type', type), (state) => state.type)] : []),
      gap('Maximum clearance', 'C_{max}', 'max'),
      gap('Minimum clearance', 'C_{min}', 'min'),
      size('Largest hole', 'D_{max}', 'hole', 'upper'),
      size('Smallest hole', 'D_{min}', 'hole', 'lower'),
      size('Largest shaft', 'd_{max}', 'shaft', 'upper'),
      size('Smallest shaft', 'd_{min}', 'shaft', 'lower'),
      item('Hole upper deviation, ES', 'ES', micrometres(hole.upper), 'deviation'),
      item('Hole lower deviation, EI', 'EI', micrometres(hole.lower), 'deviation'),
      item('Shaft upper deviation, es', 'es', micrometres(shaft.upper), 'deviation'),
      item('Shaft lower deviation, ei', 'ei', micrometres(shaft.lower), 'deviation'),
    ],
    warnings,
    notes: [
      'A negative clearance is an interference: the shaft is larger than the hole. IT is the standard tolerance for the grade and size.',
      `Since the 2010 edition of ISO 286, the default size criterion is two-point size (ISO 14405-1), not the envelope requirement. If the fit depends on the envelope, add Ⓔ to the drawing callout, for example Ø${inMillimetres(d)} ${holeClass} Ⓔ.`,
      ...(letter === 'js' && !Number.isInteger(shaft.upper)
        ? ['js limits are exactly half of IT. Some national standards round the half micrometre down for grades 7 to 11.']
        : []),
      ...(heated
        ? [
            'Deviations are quoted at 20 °C, the temperature the tolerances apply at. The fit at temperature assumes both parts reach the same uniform temperature and grow freely.',
            'α is treated as constant. It changes with temperature, so use a mean value over your temperature range.',
          ]
        : []),
    ],
    references: [
      `${data.source.title}. ${data.source.note} Tables used: ${data.tolerances.where}; ${data.hole.where}; ${where}.`,
      'IS 919-1:1993, identical to ISO 286-1:1988 (definitions of clearance, transition, and interference fits)',
      ...(heated ? ['ISO 1:2022 (20 °C reference temperature)'] : []),
    ],
    columns: heated ? states.map(({ temperature }) => ({ value: temperature, quantity: 'temperature' })) : null,
    diagram: {
      nominal: d,
      holeClass,
      shaftClass,
      states: states.map(({ temperature, hole: h, shaft: s }) => ({
        temperature,
        hole: { upper: micrometres(h.upper), lower: micrometres(h.lower) },
        shaft: { upper: micrometres(s.upper), lower: micrometres(s.lower) },
      })),
    },
  })
}
