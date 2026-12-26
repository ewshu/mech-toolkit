import { expect, test } from 'vitest'
import { formatNumber, formatQuantity } from '@/engine/format'

test.each([
  [0, '0'],
  [0.97656, '0.9766'],
  [250, '250'],
  [46.87499999999999, '46.88'],
  [106666.7, '106,700'],
  [999999, '1,000,000'],
  [1736667, '1.737 × 10⁶'],
  [0.000691, '6.91 × 10⁻⁴'],
  [-12.5, '−12.5'],
])('%s is shown as %s', (value, text) => expect(formatNumber(value)).toBe(text))

test('limits of size keep their decimals and deviations keep their sign', () => {
  expect(formatQuantity(0.025, 'mm', 'limitOfSize')).toBe('25.000')
  expect(formatQuantity(0.0250105, 'mm', 'limitOfSize')).toBe('25.0105')
  expect(formatQuantity(0.025, 'in', 'limitOfSize')).toBe('0.98425')
  expect(formatQuantity(21e-6, 'um', 'deviation')).toBe('+21')
  expect(formatQuantity(-7e-6, 'um', 'deviation')).toBe('−7')
  expect(formatQuantity(0, 'um', 'deviation')).toBe('0')
  expect(formatQuantity(7e-6, 'um', 'clearance')).toBe('7')
})
