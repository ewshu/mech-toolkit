// Unit conversion. The engine works in SI base units; everything passes through here on the way in and out.
import { create, unitDependencies } from 'mathjs'

const { unit: mathUnit } = create({ unitDependencies })

// Each quantity lists its SI unit, the default unit for each system, and every unit a field may offer.
// The unit ids are what goes in share links. `decimals` ([fewest, most] for each unit) and `signed` change how
// values are shown; see formatQuantity in format.js.
export const quantities = {
  number: { si: '', metric: '', imperial: '', units: [''] },
  length: { si: 'm', metric: 'mm', imperial: 'in', units: ['um', 'mm', 'cm', 'm', 'mil', 'in', 'ft'] },
  // ISO 286 size ranges are in millimetres. Converting 80 mm to inches and back could move it to the next range.
  nominalSize: { si: 'm', metric: 'mm', imperial: 'mm', units: ['mm'] },
  // A limit such as 24.993 mm, where 4 significant figures would hide the tolerance
  limitOfSize: { si: 'm', metric: 'mm', imperial: 'in', units: ['mm', 'in'], decimals: { mm: [3, 4], in: [5, 5] } },
  // A dimension as it would be written on a drawing, without extra zeros
  dimension: { si: 'm', metric: 'mm', imperial: 'in', units: ['mm', 'in'], decimals: { mm: [0, 4], in: [0, 5] } },
  tolerance: { si: 'm', metric: 'mm', imperial: 'in', units: ['mm', 'in'], decimals: { mm: [0, 4], in: [0, 5] }, signed: true },
  // How far a limit is from the nominal size, written with its sign
  deviation: { si: 'm', metric: 'um', imperial: 'mil', units: ['um', 'mil'], signed: true },
  clearance: { si: 'm', metric: 'um', imperial: 'mil', units: ['um', 'mil'] },
  area: { si: 'm^2', metric: 'mm^2', imperial: 'in^2', units: ['mm^2', 'm^2', 'in^2'] },
  secondMoment: { si: 'm^4', metric: 'mm^4', imperial: 'in^4', units: ['mm^4', 'm^4', 'in^4'] },
  force: { si: 'N', metric: 'N', imperial: 'lbf', units: ['N', 'kN', 'lbf', 'kip'] },
  lineLoad: { si: 'N/m', metric: 'N/m', imperial: 'lbf/in', units: ['N/m', 'N/mm', 'kN/m', 'lbf/in', 'lbf/ft'] },
  springRate: { si: 'N/m', metric: 'N/mm', imperial: 'lbf/in', units: ['N/m', 'N/mm', 'lbf/in'] },
  torque: { si: 'N*m', metric: 'N*m', imperial: 'lbf*in', units: ['N*m', 'kN*m', 'lbf*in', 'lbf*ft'] },
  stress: { si: 'Pa', metric: 'MPa', imperial: 'ksi', units: ['Pa', 'MPa', 'GPa', 'psi', 'ksi'] },
  modulus: { si: 'Pa', metric: 'GPa', imperial: 'ksi', units: ['Pa', 'MPa', 'GPa', 'psi', 'ksi'] },
  density: { si: 'kg/m^3', metric: 'kg/m^3', imperial: 'lb/in^3', units: ['kg/m^3', 'g/cm^3', 'lb/in^3'] },
  // A reading on a thermometer: 10 °C is 50 °F
  temperature: { si: 'K', metric: 'degC', imperial: 'degF', units: ['degC', 'degF', 'K'] },
  // A change in temperature: 10 °C is 18 °F
  temperatureDelta: { si: 'K', metric: 'degC', imperial: 'degF', units: ['degC', 'degF', 'K'] },
  // Coefficient of thermal expansion, per degree of change
  expansion: { si: '1/K', metric: 'ppm/K', imperial: 'ppm/degF', units: ['1/K', 'ppm/K', '1/degF', 'ppm/degF'] },
  time: { si: 's', metric: 'hour', imperial: 'hour', units: ['s', 'minute', 'hour'] },
  speed: { si: 'rad/s', metric: 'rpm', imperial: 'rpm', units: ['rad/s', 'rpm'] },
  // Bearing life is quoted in millions of revolutions, so that is the base unit here
  revolutions: { si: 'Mrev', metric: 'Mrev', imperial: 'Mrev', units: ['Mrev'] },
}

// Units mathjs doesn't know by our name, as [mathjs expression, scale]
const aliases = {
  ksi: ['kip/in^2', 1],
  rpm: ['cycle/minute', 1],
  '1/K': ['K^-1', 1],
  'ppm/K': ['K^-1', 1e-6],
  '1/degF': ['degR^-1', 1],
  'ppm/degF': ['degR^-1', 1e-6],
}

// mathjs applies the 32 °F and 273.15 K offsets to degC and degF. For a change in temperature,
// use the units with the same degree size and no offset.
const deltaAliases = { degC: ['K', 1], degF: ['degR', 1] }

const labels = {
  um: 'µm',
  'mm^2': 'mm²',
  'm^2': 'm²',
  'in^2': 'in²',
  'mm^4': 'mm⁴',
  'm^4': 'm⁴',
  'in^4': 'in⁴',
  'N*m': 'N·m',
  'kN*m': 'kN·m',
  'lbf*in': 'lbf·in',
  'lbf*ft': 'lbf·ft',
  'kg/m^3': 'kg/m³',
  'g/cm^3': 'g/cm³',
  'lb/in^3': 'lb/in³',
  degC: '°C',
  degF: '°F',
  'ppm/K': '×10⁻⁶/K',
  '1/degF': '1/°F',
  'ppm/degF': '×10⁻⁶/°F',
  Mrev: 'million rev',
  minute: 'min',
  hour: 'h',
}

function lookUp(quantity, unit) {
  const spec = quantities[quantity]
  if (!spec) throw new Error(`Unknown quantity "${quantity}"`)
  if (!spec.units.includes(unit)) throw new Error(`"${unit}" is not a unit of ${quantity}`)
  const alias = (quantity === 'temperatureDelta' && deltaAliases[unit]) || aliases[unit] || [unit, 1]
  return { si: aliases[spec.si]?.[0] ?? spec.si, expression: alias[0], scale: alias[1] }
}

export function toSI(value, unit, quantity) {
  const { si, expression, scale } = lookUp(quantity, unit)
  if (expression === si) return value * scale
  return mathUnit(value * scale, expression).toNumber(si)
}

export function fromSI(value, unit, quantity) {
  const { si, expression, scale } = lookUp(quantity, unit)
  if (expression === si) return value / scale
  return mathUnit(value, si).toNumber(expression) / scale
}

// The unit a quantity is shown in, for system "metric" or "imperial"
export function defaultUnit(quantity, system) {
  return quantities[quantity][system]
}

export function unitLabel(unit) {
  return labels[unit] ?? unit
}

// Reads text such as "1.5kN" from a share link. Returns null if it isn't a number with a unit of this quantity.
export function parseQuantity(text, quantity) {
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i.exec(text.trim())
  if (!match || !quantities[quantity].units.includes(match[2])) return null
  const value = Number(match[1])
  return Number.isFinite(value) ? { value, unit: match[2] } : null
}
