// Thermal expansion of uniform parts. All inputs and outputs are in SI.
// A positive temperature change is heating; a negative stress is compression.
import { unverifiedWarnings } from './materials.js'
import { checkAtMost, createResult, item, primary, textItem } from './result.js'

export const thermalModes = {
  free: { name: 'Free expansion', fields: ['L', 'alpha', 'dT'] },
  constrained: { name: 'Fully constrained', fields: ['alpha', 'E', 'Sy', 'dT'] },
  mismatch: { name: 'Two-material mismatch', fields: ['L', 'alpha', 'alpha2', 'dT'] },
}

export function thermalFields({ mode }) {
  return thermalModes[mode].fields
}

const mustBePositive = { L: 'Length', E: 'Modulus of elasticity', Sy: 'Yield strength' }
const mustBeNumbers = { alpha: 'Expansion coefficient', alpha2: 'Expansion coefficient', dT: 'Temperature change' }

// Returns { field: message } for every input that can't be used. Sy is optional: leave it undefined.
export function validateThermal(inputs) {
  const errors = {}
  for (const key of thermalFields(inputs)) {
    if (key === 'Sy' && inputs.Sy === undefined) continue
    if (key in mustBePositive && !(inputs[key] > 0)) errors[key] = `${mustBePositive[key]} must be greater than 0`
    if (key in mustBeNumbers && !Number.isFinite(inputs[key])) errors[key] = `${mustBeNumbers[key]} must be a number`
  }
  return errors
}

const expansionReference = 'OpenStax, University Physics Volume 2, section 1.3 (thermal expansion and thermal stress)'
const meanAlphaNote = 'α is treated as constant. It changes with temperature, so use a mean value over your temperature range.'

const materialText = (material) => material?.name ?? 'Custom'

function solveFree({ L, alpha, dT, material }) {
  return {
    inputs: [
      item('Length', 'L', L, 'length'),
      textItem('Material', materialText(material)),
      item('Expansion coefficient', '\\alpha', alpha, 'expansion'),
      item('Temperature change', '\\Delta T', dT, 'temperatureDelta'),
    ],
    equations: ['\\Delta L = \\alpha L \\, \\Delta T', '\\varepsilon = \\alpha \\, \\Delta T'],
    outputs: [
      primary('Change in length', '\\Delta L', alpha * L * dT, 'length'),
      item('Thermal strain', '\\varepsilon', alpha * dT, 'number'),
    ],
    notes: ['The part is free to move and its temperature is uniform.', meanAlphaNote],
  }
}

function solveConstrained({ alpha, dT, E, Sy, material }) {
  const stress = -E * alpha * dT
  const direction = stress < 0 ? ' (compression)' : stress > 0 ? ' (tension)' : ''
  const result = {
    inputs: [
      textItem('Material', materialText(material)),
      item('Expansion coefficient', '\\alpha', alpha, 'expansion'),
      item('Modulus of elasticity', 'E', E, 'modulus'),
      item('Temperature change', '\\Delta T', dT, 'temperatureDelta'),
    ],
    equations: ['\\sigma = -E \\alpha \\, \\Delta T', '\\varepsilon = \\alpha \\, \\Delta T'],
    outputs: [
      primary(`Thermal stress${direction}`, '\\sigma', stress === 0 ? 0 : stress, 'stress'),
      item('Strain the supports prevent', '\\varepsilon', alpha * dT, 'number'),
    ],
    checks: [],
    warnings: [],
    notes: [
      'Assumes a straight part held along one axis by supports that do not move, with stress in the elastic range. Real supports give a little, which lowers the stress. Buckling is not checked.',
      meanAlphaNote,
    ],
  }
  if (Sy === undefined) {
    result.warnings.push('No yield strength is entered, so the stress is not checked against yield.')
  } else {
    const basis = material?.yieldBasis
    result.inputs.splice(3, 0, item(basis ? `Yield strength (${basis})` : 'Yield strength', 'S_y', Sy, 'stress'))
    result.checks.push(checkAtMost('Stress against yield', Math.abs(stress), Sy, 'stress'))
  }
  return result
}

function solveMismatch({ L, alpha, alpha2, dT, material, material2 }) {
  return {
    inputs: [
      item('Shared length', 'L', L, 'length'),
      textItem('Part 1 material', materialText(material)),
      item('Part 1 expansion coefficient', '\\alpha_1', alpha, 'expansion'),
      textItem('Part 2 material', materialText(material2)),
      item('Part 2 expansion coefficient', '\\alpha_2', alpha2, 'expansion'),
      item('Temperature change', '\\Delta T', dT, 'temperatureDelta'),
    ],
    equations: ['\\Delta = (\\alpha_1 - \\alpha_2) L \\, \\Delta T', '\\Delta L_i = \\alpha_i L \\, \\Delta T'],
    outputs: [
      primary('Difference in growth, part 1 minus part 2', '\\Delta', (alpha - alpha2) * L * dT, 'length'),
      item('Part 1 change in length', '\\Delta L_1', alpha * L * dT, 'length'),
      item('Part 2 change in length', '\\Delta L_2', alpha2 * L * dT, 'length'),
    ],
    notes: [
      'Both parts are free to move, start at the same length, and reach the same temperature. If they are joined, the difference turns into stress, which is not calculated here.',
      meanAlphaNote,
    ],
  }
}

const solvers = { free: solveFree, constrained: solveConstrained, mismatch: solveMismatch }

// `material` and `material2` are entries from materials.js, or null when the properties were typed in
export function solveThermal(inputs) {
  const errors = Object.values(validateThermal(inputs))
  if (errors.length) throw new Error(errors.join('. '))
  const { name } = thermalModes[inputs.mode]
  const { warnings = [], ...result } = solvers[inputs.mode](inputs)
  return createResult({
    title: `Thermal expansion: ${name.toLowerCase()}`,
    references: [expansionReference],
    ...result,
    warnings: [...warnings, ...unverifiedWarnings(inputs.material, inputs.mode === 'mismatch' ? inputs.material2 : null)],
  })
}
