// Basic rating life of rolling bearings per ISO 281, with the reliability factor a1.
// All inputs are in SI, so speed is in rad/s and life in seconds.
import data from './data/bearings.json'
import { checkAtLeast, createResult, item, primary, textItem } from './result.js'

export const bearingTypes = {
  ball: { name: 'Ball', exponent: 3, latex: '3' },
  roller: { name: 'Roller', exponent: 10 / 3, latex: '10/3' },
}

// [{ percent, a1 }], from 90% up
export const reliabilities = data.reliability

export function bearingFields({ load }) {
  return ['C', ...(load === 'combined' ? ['Fr', 'Fa', 'X', 'Y'] : ['P']), 'n', 'h']
}

const fieldNames = {
  C: 'Dynamic load rating',
  P: 'Equivalent load',
  Fr: 'Radial load',
  Fa: 'Axial load',
  X: 'X',
  Y: 'Y',
  n: 'Speed',
  h: 'Required life',
}
const mayBeZero = ['Fr', 'Fa', 'X', 'Y']

const equivalentLoad = (inputs) => (inputs.load === 'combined' ? inputs.X * inputs.Fr + inputs.Y * inputs.Fa : inputs.P)

// Returns { field: message } for every input that can't be used
export function validateBearing(inputs) {
  const errors = {}
  for (const key of bearingFields(inputs)) {
    if (mayBeZero.includes(key)) {
      if (!(inputs[key] >= 0)) errors[key] = `${fieldNames[key]} must be 0 or more`
    } else if (!(inputs[key] > 0)) {
      errors[key] = `${fieldNames[key]} must be greater than 0`
    }
  }
  if (inputs.load === 'combined' && !Object.keys(errors).length && equivalentLoad(inputs) === 0) {
    errors.Fr = 'The loads and factors give an equivalent load of 0'
  }
  return errors
}

// `reliability` is a percent from `reliabilities`
export function solveBearing(inputs) {
  const errors = Object.values(validateBearing(inputs))
  if (errors.length) throw new Error(errors.join('. '))
  const row = reliabilities.find(({ percent }) => percent === inputs.reliability)
  if (!row) throw new Error(`No reliability factor for ${inputs.reliability}%`)

  const { type, C, n, h } = inputs
  const { percent, a1 } = row
  const { name, exponent, latex } = bearingTypes[type]
  const combined = inputs.load === 'combined'
  const P = equivalentLoad(inputs)

  const basicLife = (C / P) ** exponent // million revolutions
  const secondsPerMillion = (1e6 * 2 * Math.PI) / n
  const basicHours = basicLife * secondsPerMillion
  const adjusted = percent !== 90
  const lifeLabel = `Life at ${percent}% reliability`
  const symbol = `L_{${Number((100 - percent).toFixed(2))}m}`

  const result = {
    title: `Rolling bearing life: ${name.toLowerCase()} bearing`,
    inputs: [
      textItem('Bearing type', name),
      item('Dynamic load rating', 'C', C, 'force'),
      ...(combined
        ? [
            item('Radial load', 'F_r', inputs.Fr, 'force'),
            item('Axial load', 'F_a', inputs.Fa, 'force'),
            item('Radial factor', 'X', inputs.X, 'number'),
            item('Axial factor', 'Y', inputs.Y, 'number'),
          ]
        : [item('Equivalent load', 'P', P, 'force')]),
      item('Speed', 'n', n, 'speed'),
      item('Required life', 'L_{req}', h, 'time'),
      textItem('Reliability', `${percent}%`),
    ],
    equations: [
      ...(combined ? ['P = X F_r + Y F_a'] : []),
      `L_{10} = \\left(\\frac{C}{P}\\right)^{${latex}}`,
      'L_{10h} = \\frac{10^6 L_{10}}{60 n}',
      ...(adjusted ? [`${symbol} = a_1 L_{10}`] : []),
    ],
    outputs: [
      primary(lifeLabel, adjusted ? symbol : 'L_{10h}', a1 * basicHours, 'time'),
      ...(adjusted
        ? [
            item('Life at that reliability, in revolutions', `${symbol},rev`, a1 * basicLife, 'revolutions'),
            item('Reliability factor, a₁', 'a_1', a1, 'number'),
            item('Basic rating life, L10h', 'L_{10h}', basicHours, 'time'),
          ]
        : []),
      item('Basic rating life, L10', 'L_{10}', basicLife, 'revolutions'),
      ...(combined ? [item('Equivalent load, P', 'P', P, 'force')] : []),
    ],
    checks: [checkAtLeast(lifeLabel, a1 * basicHours, h, 'time')],
    warnings: [],
    notes: [
      'The aISO life modification factor, which covers lubrication, contamination, and the fatigue load limit, is not included. Dirty or poorly lubricated bearings can fail much sooner than this result.',
      'C, X, and Y come from the bearing catalog. The load and speed are taken as constant.',
      ...(adjusted ? ['The reliability factors are the ISO 281:2007 values. The 1990 edition listed lower ones, such as 0.62 at 95%.'] : []),
    ],
    references: ['IS 3824:2002, identical to ISO 281:1990 (basic rating life and equivalent load)', data.source.title],
  }

  if (adjusted && !data.verified) result.warnings.push('The reliability factors have not been checked against their source yet.')
  if (P > 0.5 * C) {
    result.warnings.push('The equivalent load is more than half of C. ISO 281 says to ask the manufacturer whether the life formula still applies.')
  }
  if (combined && P < inputs.Fr) {
    result.warnings.push('The equivalent load is lower than the radial load. Check that X and Y match your ratio of axial to radial load.')
  }
  return createResult(result)
}
