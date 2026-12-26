// Helical compression springs of round music wire, under static load. All inputs and outputs are in SI.
import data from './data/springs.json'
import { checkAtMost, createResult, item, primary, textItem } from './result.js'
import { fromSI, toSI } from './units.js'

const { PI } = Math
const slack = 1 + 1e-9 // so that a size typed in the other unit still counts as being on a limit
const cite = (where, what) => `${data.source.title}, ${where} (${what})`

export const wireName = data.material
export const allowableFraction = data.allowable.fraction
// Keyed by id. `endCoils` is total minus active coils.
export const springEnds = Object.fromEntries(data.ends.types.map((type) => [type.id, type]))
export const springSupports = Object.fromEntries(data.buckling.supports.map((support) => [support.id, support]))

// The table gives both units, rounded, so the wider of the two is allowed at each end
const smallest = Math.min(toSI(data.diameter.mm[0], 'mm', 'length'), toSI(data.diameter.in[0], 'in', 'length'))
const largest = Math.max(toSI(data.diameter.mm[1], 'mm', 'length'), toSI(data.diameter.in[1], 'in', 'length'))
const inRange = (d) => d * slack >= smallest && d <= largest * slack

// E and G for this wire diameter in Pa, or null outside the range of the wire
export function wireModuli(d) {
  if (!inRange(d)) return null
  const inches = fromSI(d, 'in', 'length')
  const { E, G } = data.moduli.rows.find(({ upTo }) => upTo === null || inches <= upTo * slack)
  return { E: toSI(E.GPa, 'GPa', 'modulus'), G: toSI(G.GPa, 'GPa', 'modulus') }
}

// Minimum tensile strength for this wire diameter in Pa
export function wireStrength(d) {
  return toSI(data.strength.A['MPa·mm^m'] / fromSI(d, 'mm', 'length') ** data.strength.m, 'MPa', 'stress')
}

// The inputs these choices need, in the order they are shown
export function springFields({ size, coils, shear, drive }) {
  return ['d', size === 'outer' ? 'OD' : 'D', coils === 'total' ? 'Nt' : 'Na', 'L0', ...(shear === 'manual' ? ['G'] : []), 'fraction', drive === 'force' ? 'F' : 'y']
}

const fieldNames = {
  d: 'Wire diameter',
  D: 'Mean diameter',
  OD: 'Outer diameter',
  Na: 'Active coils',
  Nt: 'Total coils',
  L0: 'Free length',
  G: 'Shear modulus',
  F: 'Load',
  y: 'Deflection',
}

function shapeOf(inputs) {
  const { d } = inputs
  const end = springEnds[inputs.end]
  const D = inputs.size === 'outer' ? inputs.OD - d : inputs.D
  const Na = inputs.coils === 'total' ? inputs.Nt - end.endCoils : inputs.Na
  const Nt = Na + end.endCoils
  return { d, end, D, Na, Nt, solid: d * (Nt + end.solidCoils) }
}

// Returns { field: message } for every input that can't be used
export function validateSpring(inputs) {
  const errors = {}
  const fields = springFields(inputs)
  for (const key of fields) {
    if (key in fieldNames && !(inputs[key] > 0)) errors[key] = `${fieldNames[key]} must be greater than 0`
  }
  if (!(inputs.fraction > 0 && inputs.fraction <= 1)) errors.fraction = 'The fraction must be above 0 and no more than 1'
  if (!errors.d && !inRange(inputs.d)) {
    errors.d = `The music wire data covers ${data.diameter.mm.join(' to ')} mm (${data.diameter.in.join(' to ')} in)`
  }

  const [sizeKey, coilKey] = [inputs.size === 'outer' ? 'OD' : 'D', inputs.coils === 'total' ? 'Nt' : 'Na']
  const { d, D, Na, solid, end } = shapeOf(inputs)
  if (!errors.d && !errors[sizeKey] && !(D > d)) {
    errors[sizeKey] = sizeKey === 'OD' ? 'Outer diameter must be more than twice the wire diameter' : 'Mean diameter must be larger than the wire diameter'
  }
  if (!errors[coilKey] && !(Na > 0)) errors[coilKey] = `These ends use up ${end.endCoils} of the total coils, so enter more than ${end.endCoils}`
  if (!errors.d && !errors[coilKey] && !errors.L0 && !(inputs.L0 > solid * slack)) {
    errors.L0 = 'Free length must be more than the solid height. Use a longer spring or fewer coils.'
  }
  return errors
}

export function solveSpring(inputs) {
  const errors = Object.values(validateSpring(inputs))
  if (errors.length) throw new Error(errors.join('. '))

  const { L0, fraction } = inputs
  const { d, end, D, Na, Nt, solid } = shapeOf(inputs)
  const support = springSupports[inputs.support]
  const manual = inputs.shear === 'manual'
  const outer = inputs.size === 'outer'
  const byForce = inputs.drive === 'force'
  const G = manual ? inputs.G : wireModuli(d).G

  const C = D / d
  const KB = (4 * C + 2) / (4 * C - 3)
  const rate = (G * d ** 4) / (8 * D ** 3 * Na)
  const stressAt = (force) => (KB * 8 * force * D) / (PI * d ** 3)
  const F = byForce ? inputs.F : rate * inputs.y
  const y = byForce ? F / rate : inputs.y

  const pitch = (L0 - end.freeWires * d) / (Na + end.pitchCoils)
  const travel = L0 - solid
  const solidForce = rate * travel
  const tensile = wireStrength(d)
  const allowable = fraction * tensile
  const stableLength = (data.buckling.steel.value * D) / support.alpha

  const warnings = []
  if (C < 4 || C > 12) {
    warnings.push(
      `The spring index is ${C < 4 ? 'below 4, so the wire is hard to coil and may crack' : 'above 12, so the spring may tangle and is hard to hold to size'}. Aim for 4 to 12.`,
    )
  }
  if (y > travel * slack) warnings.push('The coils close up before this load is reached, so the spring cannot carry it by deflecting.')
  if (stressAt(solidForce) > allowable) warnings.push('Closing this spring fully would stress it past the allowable value, so it could take a permanent set.')
  if (L0 > stableLength) warnings.push('This spring is not absolutely stable. It may buckle, so guide it on a rod or in a tube, or make it shorter.')
  if (!data.verified) warnings.push('The wire and end-type data has not been checked against its source yet.')

  // L0 and Ls in terms of the pitch, as the table writes them
  const freeLength = `L_0 = ${end.pitchCoils ? `p (N_a + ${end.pitchCoils})` : 'p N_a'}${end.freeWires ? ` + ${end.freeWires === 1 ? '' : end.freeWires}d` : ''}`
  const solidHeight = end.solidCoils ? `L_s = d (N_t + ${end.solidCoils})` : 'L_s = d N_t'

  return createResult({
    title: 'Helical compression spring',
    inputs: [
      textItem('Wire', wireName),
      item('Wire diameter', 'd', d, 'length'),
      outer ? item('Outer diameter', 'OD', inputs.OD, 'length') : item('Mean coil diameter', 'D', D, 'length'),
      textItem('End type', end.name),
      inputs.coils === 'total' ? item('Total coils', 'N_t', Nt, 'number') : item('Active coils', 'N_a', Na, 'number'),
      item('Free length', 'L_0', L0, 'length'),
      item(manual ? 'Shear modulus (entered)' : 'Shear modulus (from the wire size)', 'G', G, 'modulus'),
      item('Allowable stress, as a fraction of tensile strength', 'f', fraction, 'number'),
      textItem('End supports', support.name),
      item('End-condition constant', '\\alpha', support.alpha, 'number'),
      byForce ? item('Load', 'F', F, 'force') : item('Deflection', 'y', y, 'length'),
    ],
    equations: [
      ...(outer ? ['D = OD - d'] : []),
      'C = \\frac{D}{d}',
      end.endCoils ? `N_t = N_a + ${end.endCoils}` : 'N_t = N_a',
      'k = \\frac{G d^4}{8 D^3 N_a}',
      byForce ? 'y = \\frac{F}{k}' : 'F = k y',
      'K_B = \\frac{4C + 2}{4C - 3}',
      '\\tau = K_B \\frac{8 F D}{\\pi d^3}',
      freeLength,
      solidHeight,
      'F_s = k (L_0 - L_s)',
      'S_{ut} = \\frac{A}{d^m}',
      `A = ${data.strength.A['MPa·mm^m']}\\ \\mathrm{MPa \\cdot mm}^m, \\quad m = ${data.strength.m}`,
      'S_{sy} = f S_{ut}',
      `L_0 < \\frac{${data.buckling.steel.value} D}{\\alpha}`,
    ],
    outputs: [
      primary('Spring rate', 'k', rate, 'springRate'),
      byForce ? item('Deflection at the load', 'y', y, 'length') : item('Load at the deflection', 'F', F, 'force'),
      item('Shear stress at the load', '\\tau', stressAt(F), 'stress'),
      item('Spring index', 'C', C, 'number'),
      item('Bergsträsser factor', 'K_B', KB, 'number'),
      ...(outer ? [item('Mean coil diameter', 'D', D, 'length')] : []),
      inputs.coils === 'total' ? item('Active coils', 'N_a', Na, 'number') : item('Total coils', 'N_t', Nt, 'number'),
      item('Pitch', 'p', pitch, 'length'),
      item('Solid height', 'L_s', solid, 'length'),
      item('Force at solid', 'F_s', solidForce, 'force'),
      item('Shear stress at solid', '\\tau_s', stressAt(solidForce), 'stress'),
      item('Minimum tensile strength', 'S_{ut}', tensile, 'stress'),
      item('Allowable shear stress', 'S_{sy}', allowable, 'stress'),
    ],
    checks: [
      checkAtMost('Shear stress at solid', stressAt(solidForce), allowable, 'stress'),
      checkAtMost('Free length, for stability', L0, stableLength, 'length'),
    ],
    warnings,
    notes: [
      'For static loading only. Fatigue and surge are not checked.',
      'The allowable stress is for wire that has not had the set removed. The stability limit is for steel.',
    ],
    references: [
      ...data.formulas.map(({ name, source, where }) => `${data.sources[source].title}, ${where} (${name[0].toLowerCase()}${name.slice(1)})`),
      cite(data.ends.where, 'end types: coils, free length, and solid height'),
      cite(data.buckling.where, 'end-condition constants'),
      cite(data.buckling.steel.where, 'absolute stability'),
      cite(data.strength.where, 'tensile strength of music wire'),
      ...(manual ? [] : [cite(data.moduli.where, 'shear modulus by wire size')]),
      ...(fraction === allowableFraction ? [cite(data.allowable.where, 'allowable static torsional stress')] : []),
    ],
  })
}
