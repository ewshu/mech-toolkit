import { expect, test } from 'vitest'
import { formatNumber } from '@/engine/format'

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
