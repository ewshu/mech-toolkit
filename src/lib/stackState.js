// The stack-up page's inputs as typed, and their round trip through the share link, autosave, and CSV.
//
// A stack is { unit, rows, lower, upper, count, seed, file }. `unit` is "mm" or "in" and applies to every length.
// `file` is the CSV the rows came from, as { name, edited }, or null. `edited` means the rows no longer match it.
// Row numbers are kept as text so nothing typed is lost. Each row also has a `key` that lasts while it is moved.
import LZString from 'lz-string'
import { fromSI, toSI } from '@/engine/units'
import { defaultSampleCount, defaultSeed, sampleCounts, validateRun } from '@/engine/stackup/montecarlo'
import { defaultK, distributions, validateLimits, validateRows } from '@/engine/stackup/stack'
import { readNumber } from '@/lib/calculatorState'

export const unitFor = { metric: 'mm', imperial: 'in' }
export const systemFor = { mm: 'metric', in: 'imperial' }

const lengths = ['nominal', 'plus', 'minus']
const saved = ['id', 'description', ...lengths, 'direction', 'distribution', 'k'] // the order used in links
const VERSION = 1
const MOST_ROWS = 500
const LONGEST_LINK = 200_000
const LONGEST_NAME = 255

let lastKey = 0
const newKey = () => {
  lastKey += 1
  return `row${lastKey}`
}

export const emptyStack = (unit) => ({
  unit, rows: [], lower: '', upper: '', count: defaultSampleCount, seed: String(defaultSeed), file: null,
})

// A, B, … Z, then D27, D28, …
export function nextId(rows) {
  const used = new Set(rows.map(({ id }) => id.trim()))
  for (let n = 1; ; n += 1) {
    const id = n <= 26 ? String.fromCharCode(64 + n) : `D${n}`
    if (!used.has(id)) return id
  }
}

export const newRow = (rows, values) => ({
  id: nextId(rows),
  description: '',
  nominal: '',
  plus: '',
  minus: '',
  direction: '1',
  distribution: distributions[0],
  k: String(defaultK),
  ...values,
  key: newKey(),
})

const number = (text) => readNumber(text.replace('−', '-'))

// The stack in SI for the engine, with a message for each value that can't be used.
// `typed` has the same rows in the stack's own unit, for CSV export.
export function readStack({ unit, rows, lower, upper, count, seed }) {
  const typed = rows.map((row) => ({
    id: row.id.trim(),
    description: row.description.trim(),
    ...Object.fromEntries(lengths.map((column) => [column, number(row[column]) ?? NaN])),
    direction: Number(row.direction),
    distribution: row.distribution,
    // Uniform rows don't use k
    k: row.distribution === 'uniform' && !(number(row.k) > 0) ? defaultK : (number(row.k) ?? NaN),
  }))
  const inMetres = (value) => (Number.isFinite(value) ? toSI(value, unit, 'length') : NaN)
  const limit = (text) => (text.trim() === '' ? undefined : inMetres(number(text) ?? NaN))

  const inputs = {
    rows: typed.map((row) => ({ ...row, ...Object.fromEntries(lengths.map((column) => [column, inMetres(row[column])])) })),
    lower: limit(lower),
    upper: limit(upper),
    count,
    seed: number(seed) ?? NaN,
  }
  const rowErrors = validateRows(inputs.rows)
  const limitErrors = validateLimits(inputs)
  const runErrors = validateRun(inputs)
  const rowsValid = rowErrors.every((errors) => !Object.keys(errors).length)
  return {
    inputs,
    typed,
    rowErrors,
    limitErrors,
    runErrors,
    rowsValid,
    canSolve: rows.length > 0 && rowsValid && !Object.keys(limitErrors).length,
    canRun: !Object.keys(runErrors).length,
  }
}

// Switches every length to the other unit. Switching straight back returns exactly what was typed.
export function convertStack(stack, unit) {
  if (stack.unit === unit) return stack
  if (stack.before?.unit === unit) return stack.before
  const convert = (text) => {
    const value = number(text)
    // 8 figures, because a gap is a small difference between large numbers
    return value === null ? text : String(Number(fromSI(toSI(value, stack.unit, 'length'), unit, 'length').toPrecision(8)))
  }
  return {
    ...stack,
    unit,
    rows: stack.rows.map((row) => ({ ...row, ...Object.fromEntries(lengths.map((column) => [column, convert(row[column])])) })),
    lower: convert(stack.lower),
    upper: convert(stack.upper),
    before: stack,
  }
}

// Replaces the rows with those from a CSV file. The limits, which the file doesn't have, move to its unit.
export function withCsvRows(stack, rows, unit, name) {
  const texts = rows.map((row) => Object.fromEntries(saved.map((column) => [column, String(row[column])])))
  return { ...convertStack(stack, unit), rows: texts.map((row) => newRow([], row)), file: name ? { name, edited: false } : null, before: undefined }
}

// Replaces the rows with ones changed by hand
export function withRows(stack, rows) {
  return { ...stack, rows, file: stack.file && rows.length ? { ...stack.file, edited: true } : null }
}

export function encodeStack({ unit, rows, lower, upper, count, seed, file }) {
  const data = [VERSION, unit, lower, upper, count, seed, rows.map((row) => saved.map((column) => row[column]))]
  if (file) data.push([file.name.slice(0, LONGEST_NAME), file.edited])
  return LZString.compressToEncodedURIComponent(JSON.stringify(data))
}

// Null if the text isn't a stack this page wrote. Values that are only wrong, such as letters for a number, are
// kept, so they show up in the table as errors.
export function decodeStack(text) {
  if (!text || text.length > LONGEST_LINK) return null
  try {
    const [version, unit, lower, upper, count, seed, rows, file] = JSON.parse(LZString.decompressFromEncodedURIComponent(text))
    const isText = (value) => typeof value === 'string'
    const isRow = (row) => Array.isArray(row) && row.length === saved.length && row.every(isText)
    if (version !== VERSION || !Object.hasOwn(systemFor, unit) || ![lower, upper, seed].every(isText)) return null
    if (!sampleCounts.includes(count) || !Array.isArray(rows) || rows.length > MOST_ROWS || !rows.every(isRow)) return null
    // Links made before files were named don't have one
    const isFile = Array.isArray(file) && isText(file[0]) && file[0].length <= LONGEST_NAME
    const read = rows.map((row) => newRow([], Object.fromEntries(saved.map((column, i) => [column, row[i]]))))
    if (!read.every((row) => ['1', '-1'].includes(row.direction) && distributions.includes(row.distribution))) return null
    return { unit, rows: read, lower, upper, count, seed, file: isFile ? { name: file[0], edited: file[1] === true } : null }
  } catch {
    return null
  }
}
