import { fromSI, quantities } from './units.js'

const superscripts = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }

// A number for display, to 4 significant figures: 0.9766, 46.88, 106,700, 1.737 × 10⁶
export function formatNumber(number, digits = 4) {
  // Drop floating-point noise first, or 46.875 held as 46.87499999999999 would round down
  const value = Number(number.toPrecision(12))
  const size = Math.abs(value)
  if (size !== 0 && (size >= 1e6 || size < 1e-3)) {
    const [mantissa, exponent] = value.toExponential(digits - 1).split('e')
    const power = [...String(Number(exponent))].map((character) => superscripts[character]).join('')
    return `${Number(mantissa)} × 10${power}`.replace('-', '−')
  }
  return value.toLocaleString('en-US', { maximumSignificantDigits: digits }).replace('-', '−')
}

function withDecimals(number, [minimumFractionDigits, maximumFractionDigits]) {
  const text = number.toLocaleString('en-US', { minimumFractionDigits, maximumFractionDigits })
  return text.replace(/^-(?=[0.]+$)/, '').replace('-', '−') // no sign on a value that rounds to 0
}

// An SI value in the given unit, as text without the unit. `digits` is for quantities without fixed decimals.
export function formatQuantity(value, unit, quantity, digits) {
  const { decimals, signed } = quantities[quantity]
  const number = fromSI(value, unit, quantity)
  const text = decimals ? withDecimals(number, decimals[unit]) : formatNumber(number, digits)
  return signed && number > 0 ? `+${text}` : text
}
