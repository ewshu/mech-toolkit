// What a calc sheet says, as plain text ready to lay out. The print view and the Markdown copy both use this, so
// they can't disagree. Everything comes from the Result object.
import { formatQuantity } from '@/engine/format'
import { defaultUnit, unitLabel } from '@/engine/units'
import { DISCLAIMER, SITE_NAME } from '@/lib/site'

// Inputs get more figures than results: a sheet has to show the numbers that were used
const INPUT_DIGITS = 6

export const titleFields = [
  { key: 'project', label: 'Project' },
  { key: 'part', label: 'Part number' },
  { key: 'revision', label: 'Revision' },
  { key: 'author', label: 'Author' },
]

export function sheetContent(result, system) {
  const unitOf = (quantity) => (quantity === 'text' ? '' : unitLabel(defaultUnit(quantity, system)))
  const show = (value, quantity, digits) =>
    quantity === 'text' ? value : formatQuantity(value, defaultUnit(quantity, system), quantity, digits)
  const row = (digits) => ({ name, symbol, value, quantity, primary = false }) => ({
    name, symbol, value: show(value, quantity, digits), unit: unitOf(quantity), primary,
  })

  return {
    title: result.title,
    inputs: result.inputs.map(row(INPUT_DIGITS)),
    tables: result.tables.map(({ title, columns, rows }) => ({
      title,
      columns: columns.map(({ name, quantity }) => ({
        name: unitOf(quantity) ? `${name} (${unitOf(quantity)})` : name,
        numeric: quantity !== 'text',
      })),
      rows: rows.map((cells) => cells.map((value, i) => (value === null ? '–' : show(value, columns[i].quantity, INPUT_DIGITS)))),
    })),
    equations: result.equations,
    outputs: result.outputs.filter(({ values }) => !values).map(row()),
    // Outputs with a value for each of the result's columns, such as two temperatures
    comparison: result.columns && {
      columns: result.columns.map(({ value, quantity }) => `At ${show(value, quantity)} ${unitOf(quantity)}`),
      rows: result.outputs
        .filter(({ values }) => values)
        .map(({ name, symbol, values, quantity }) => ({ name, symbol, values: values.map((value) => show(value, quantity)), unit: unitOf(quantity) })),
    },
    checks: result.checks.map(({ label, value, limit, quantity, comparison, pass }) => ({
      label,
      value: show(value, quantity),
      limit: `${comparison} ${show(limit, quantity)}`,
      unit: unitOf(quantity),
      verdict: pass ? 'Pass' : 'Fail',
    })),
    warnings: result.warnings,
    notes: result.notes,
    references: result.references,
  }
}

// Keeps typed text from being read as Markdown, or from ending a table cell early
const plain = (text) => text.replace(/[\\|*_`<>[\]$~]/g, '\\$&').replace(/\s*\n\s*/g, ' ')
const math = (latex) => (latex ? `$${latex}$` : '')

function table(columns, rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`
  return [line(columns.map(({ name }) => name)), line(columns.map(({ numeric }) => (numeric ? '---:' : '---'))), ...rows.map(line)].join('\n')
}

// `titleBlock` holds the titleFields as typed, `date` is text, and `link` reopens the calculation
export function sheetMarkdown(content, { titleBlock, date, link }) {
  const heads = (...names) => names.map((name) => ({ name, numeric: ['Value', 'Limit'].includes(name) }))
  const items = (rows) => rows.map(({ name, symbol, value, unit }) => [plain(name), math(symbol), plain(value), unit])
  const list = (lines) => lines.map((text) => `- ${plain(text)}`).join('\n')
  const section = (title, ...blocks) => (blocks.some(Boolean) ? [`## ${title}`, ...blocks.filter(Boolean)] : [])
  const { comparison, checks } = content

  return `${[
    `# ${plain(content.title)}`,
    SITE_NAME,
    table(
      [{ name: 'Title block' }, { name: '' }],
      [...titleFields.map(({ key, label }) => [label, plain(titleBlock[key].trim())]), ['Date', date]],
    ),
    ...section('Inputs', table(heads('Input', 'Symbol', 'Value', 'Unit'), items(content.inputs))),
    ...content.tables.flatMap(({ title, columns, rows }) => section(title, table(columns, rows.map((cells) => cells.map(plain))))),
    ...section('Equations', ...content.equations.map((latex) => `$$\n${latex}\n$$`)),
    ...section(
      'Results',
      table(heads('Result', 'Symbol', 'Value', 'Unit'), items(content.outputs)),
      comparison &&
        table(
          [{ name: 'Result' }, { name: 'Symbol' }, ...comparison.columns.map((name) => ({ name, numeric: true })), { name: 'Unit' }],
          comparison.rows.map(({ name, symbol, values, unit }) => [plain(name), math(symbol), ...values, unit]),
        ),
    ),
    ...section(
      'Checks',
      checks.length > 0 &&
        table(
          heads('Check', 'Value', 'Limit', 'Unit', 'Pass or fail'),
          checks.map(({ label, value, limit, unit, verdict }) => [plain(label), value, limit, unit, verdict]),
        ),
    ),
    ...section('Warnings', list(content.warnings)),
    ...section('Notes', list(content.notes)),
    ...section('References', list(content.references)),
    ...section('Disclaimer', DISCLAIMER),
    ...section('Live calculation', `<${link}>`),
  ].join('\n\n')}\n`
}
