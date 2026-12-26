// The one object every calculation returns. Pages, calc sheets, and Markdown export render only from this.
import { quantities } from './units.js'

// An input or output. `value` is in SI; `quantity` is a key of `quantities` in units.js.
export function item(name, symbol, value, quantity) {
  if (!quantities[quantity]) throw new Error(`Unknown quantity "${quantity}"`)
  if (!Number.isFinite(value)) throw new Error(`${name} is not a finite number`)
  return { name, symbol, value, quantity, unit: quantities[quantity].si }
}

// A choice rather than a number, such as the load case
export function textItem(name, value) {
  return { name, symbol: '', value, quantity: 'text', unit: '' }
}

// The headline output. A result has exactly one. It can be text, such as the type of fit.
export function primary(name, symbol, value, quantity) {
  if (quantity === 'text') return { ...textItem(name, value), primary: true }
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

// `notes` are assumptions that always apply; `warnings` are about these particular inputs.
// `diagram` is optional data for a drawing.
// `columns` ([{ value, quantity }]) heads a comparison, such as two temperatures. Outputs with `values`, one for
// each column, belong to it, and their `value` is the first column's.
// `tables` ({ title, columns: [{ name, quantity }], rows }) are for inputs or results that come in rows, such as the
// dimensions of a stack. Cells are SI values, text, or null for a cell that doesn't apply.
export function createResult({ title, inputs, equations, outputs, checks = [], warnings = [], notes = [], references, diagram = null, columns = null, tables = [] }) {
  if (outputs.filter((output) => output.primary).length !== 1) {
    throw new Error(`"${title}" needs exactly one primary output`)
  }
  return { title, inputs, equations, outputs, checks, warnings, notes, references, diagram, columns, tables }
}
