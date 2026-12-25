// The one object every calculation returns. Pages, calc sheets, and Markdown export render only from this.
import { quantities } from './units.js'

// An input or output. `value` is in SI; `quantity` is a key of `quantities` in units.js.
export function item(name, symbol, value, quantity) {
  if (!quantities[quantity]) throw new Error(`Unknown quantity "${quantity}"`)
  if (!Number.isFinite(value)) throw new Error(`${name} is not a finite number`)
  return { name, symbol, value, quantity, unit: quantities[quantity].si }
}

// The headline output. A result has exactly one.
export function primary(name, symbol, value, quantity) {
  return { ...item(name, symbol, value, quantity), primary: true }
}

function check(label, value, limit, quantity, comparison, pass) {
  if (!Number.isFinite(limit)) throw new Error(`The limit for "${label}" is not a finite number`)
  const { unit } = item(label, '', value, quantity)
  return { label, value, limit, quantity, unit, comparison, pass }
}

export function checkAtLeast(label, value, limit, quantity = 'number') {
  return check(label, value, limit, quantity, '≥', value >= limit)
}

export function checkAtMost(label, value, limit, quantity = 'number') {
  return check(label, value, limit, quantity, '≤', value <= limit)
}

export function createResult({ title, inputs, equations, outputs, checks = [], warnings = [], references }) {
  if (outputs.filter((output) => output.primary).length !== 1) {
    throw new Error(`"${title}" needs exactly one primary output`)
  }
  return { title, inputs, equations, outputs, checks, warnings, references }
}
