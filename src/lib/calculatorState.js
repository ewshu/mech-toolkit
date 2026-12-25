// A calculator's inputs as typed, and their round trip through the share link.
//
// A calculator is described by:
//   choices: { key: { default, options: [ids] } }
//   fields:  { key: { quantity, default: { text, unit } } }
//   visibleFields(choices): keys of the fields those choices use
import { defaultUnit, fromSI, parseQuantity, quantities, toSI } from '@/engine/units'

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i

// The number in a field, or null if it isn't one
export function readNumber(text) {
  const trimmed = text.trim()
  return NUMBER.test(trimmed) && Number.isFinite(Number(trimmed)) ? Number(trimmed) : null
}

// Enough digits that converting there and back returns what was typed
const toText = (value) => String(Number(value.toPrecision(6)))

export function convertField(field, quantity, unit) {
  const value = readNumber(field.text)
  if (value === null || unit === field.unit) return { ...field, unit }
  return { text: toText(fromSI(toSI(value, field.unit, quantity), unit, quantity)), unit }
}

export function fieldFromSI(value, unit, quantity) {
  return { text: toText(fromSI(value, unit, quantity)), unit }
}

export function convertAll(spec, state, system) {
  const fields = Object.fromEntries(
    Object.entries(state.fields).map(([key, field]) => {
      const { quantity } = spec.fields[key]
      return [key, convertField(field, quantity, defaultUnit(quantity, system))]
    }),
  )
  return { ...state, fields, system }
}

// Reads a link's query string. Anything missing takes its default. Text that can't be read as a number stays
// in its field, where it shows as an error, so a damaged link never quietly gives a different answer.
export function parseSearch(spec, search, currentSystem) {
  const params = new URLSearchParams(search)
  const linkSystem = params.get('units')
  const system = ['metric', 'imperial'].includes(linkSystem) ? linkSystem : currentSystem
  const unknown = []

  const choices = {}
  for (const [key, { default: fallback, options }] of Object.entries(spec.choices)) {
    const value = params.get(key)
    choices[key] = value !== null && options.includes(value) ? value : fallback
    if (value !== null && !options.includes(value)) unknown.push(`${key}=${value}`)
  }

  const fields = {}
  for (const [key, { quantity, default: fallback }] of Object.entries(spec.fields)) {
    const text = params.get(key)
    const unit = defaultUnit(quantity, system)
    if (text === null) {
      fields[key] = convertField(fallback, quantity, unit)
    } else {
      const parsed = parseQuantity(text, quantity)
      fields[key] = parsed ? { text: String(parsed.value), unit: parsed.unit } : { text: withoutUnit(text, quantity), unit }
    }
  }
  return { choices, fields, system, unknown }
}

// "mm" on its own is an empty field; other text is left for the reader to see
function withoutUnit(text, quantity) {
  return quantities[quantity].units.includes(text) ? '' : text
}

export function toSearch(spec, { choices, fields, system }) {
  const params = new URLSearchParams(choices)
  for (const key of spec.visibleFields(choices)) params.set(key, `${fields[key].text.trim()}${fields[key].unit}`)
  params.set('units', system)
  return `?${params}`
}
