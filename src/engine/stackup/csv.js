// Reads and writes a stack as CSV. Lengths are returned exactly as written, along with the unit they are in.
// The unit column is optional in a file, so the page has to ask when it is missing: guessing wrong between mm and
// inches would be off by 25.4 times.
import { defaultK, validateRow } from './stack.js'

export const csvColumns = ['id', 'description', 'nominal', 'plus', 'minus', 'direction', 'distribution', 'k', 'unit']
export const csvUnits = ['mm', 'in']
const required = csvColumns.filter((column) => column !== 'unit')
const numeric = ['nominal', 'plus', 'minus', 'direction', 'k']
const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i

// Splits CSV text into rows of cells. Cells may be quoted, with "" for a quote mark. Null if a quote is never closed.
function splitCsv(text) {
  const rows = [[]]
  let cell = ''
  let quoted = false
  const endCell = () => {
    rows.at(-1).push(cell)
    cell = ''
  }
  for (let i = 0; i < text.length; i += 1) {
    const character = text[i]
    if (quoted) {
      if (character !== '"') cell += character
      else if (text[i + 1] === '"') {
        cell += '"'
        i += 1
      } else quoted = false
    } else if (character === '"' && cell.trim() === '') {
      cell = ''
      quoted = true
    } else if (character === ',') endCell()
    else if (character === '\n') {
      endCell()
      rows.push([])
    } else cell += character
  }
  endCell()
  return quoted ? null : rows
}

// NaN for text that isn't a number, which validateRow then reports. Accepts a true minus sign.
const readNumber = (text) => (NUMBER.test(text.replace('−', '-')) ? Number(text.replace('−', '-')) : NaN)

// Returns { rows, unit, errors }. `unit` is "mm", "in", or null if the file doesn't say. An error is { row, column, message }, where `row` counts from 1 at the header, as a
// spreadsheet does, and `column` is null for a problem with the whole row. `rows` is empty if there are any errors.
export function parseStackCsv(text) {
  const fail = (...errors) => ({ rows: [], unit: null, errors })
  if (text.trim() === '') return fail({ row: 1, column: null, message: 'The file is empty' })
  const lines = splitCsv(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'))
  if (!lines) return fail({ row: 1, column: null, message: 'A quote mark is opened but never closed' })

  const header = lines[0].map((cell) => cell.trim().toLowerCase())
  const headerErrors = [
    ...required.filter((column) => !header.includes(column)).map((column) => ({ row: 1, column, message: 'This column is missing' })),
    ...header
      .filter((column, i) => !csvColumns.includes(column) || header.indexOf(column) !== i)
      .map((column) => ({ row: 1, column, message: csvColumns.includes(column) ? 'This column appears twice' : 'This column is not expected' })),
  ]
  if (headerErrors.length) return fail(...headerErrors)

  const rows = []
  const errors = []
  const seen = new Map()
  let first = null // the first row and its unit, which every other row must share
  for (const [i, line] of lines.entries()) {
    if (i === 0 || line.every((cell) => cell.trim() === '')) continue
    const row = i + 1
    if (line.length !== header.length) {
      errors.push({ row, column: null, message: `Has ${line.length} values instead of ${header.length}. Put quotes around text that contains a comma.` })
      continue
    }
    const cells = Object.fromEntries(header.map((column, n) => [column, line[n].trim()]))
    const { unit = '', ...values } = cells
    const entry = { ...values, distribution: cells.distribution.toLowerCase() }
    for (const column of numeric) entry[column] = readNumber(cells[column])
    if (cells.k === '') entry.k = defaultK

    const problems = validateRow(entry)
    if (entry.id && seen.has(entry.id)) problems.id = `"${entry.id}" is already used in row ${seen.get(entry.id)}`
    else seen.set(entry.id, row)

    const rowUnit = unit.toLowerCase()
    first ??= { row, unit: rowUnit }
    if (rowUnit && !csvUnits.includes(rowUnit)) problems.unit = 'Must be mm or in'
    else if (rowUnit !== first.unit) {
      problems.unit = `Is ${rowUnit || 'empty'}, but row ${first.row} is ${first.unit || 'empty'}. Every row must use the same unit.`
    }
    for (const column of csvColumns.filter((name) => problems[name])) errors.push({ row, column, message: problems[column] })
    rows.push(entry)
  }
  if (!rows.length && !errors.length) errors.push({ row: 1, column: null, message: 'There are no dimensions under the header' })
  return errors.length ? fail(...errors) : { rows, unit: first.unit || null, errors }
}

const writeCell = (value) => {
  const text = String(value)
  return /[",\r\n]|^\s|\s$/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

// `unit` is the unit the rows are in, and is always written
export function formatStackCsv(rows, unit) {
  if (!csvUnits.includes(unit)) throw new Error(`"${unit}" is not a unit for a stack CSV`)
  const lines = [csvColumns, ...rows.map((row) => csvColumns.map((column) => (column === 'unit' ? unit : row[column] ?? '')))]
  return `${lines.map((line) => line.map(writeCell).join(',')).join('\n')}\n`
}
