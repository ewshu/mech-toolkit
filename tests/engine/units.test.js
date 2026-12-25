import { describe, expect, test } from 'vitest'
import { defaultUnit, fromSI, parseQuantity, quantities, toSI, unitLabel } from '@/engine/units'

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)

describe('toSI', () => {
  test.each([
    // Exact by definition: 1 in = 25.4 mm, 1 lbf = 4.4482216 N
    [1, 'in', 'length', 0.0254],
    [1, 'ft', 'length', 0.3048],
    [1, 'mil', 'length', 25.4e-6],
    [21, 'um', 'length', 21e-6],
    [1, 'lbf', 'force', 4.44822],
    [1, 'kip', 'force', 4448.22],
    // 4.44822 × 0.0254 and 4.44822 × 0.3048
    [1, 'lbf*in', 'torque', 0.112985],
    [1, 'lbf*ft', 'torque', 1.355818],
    // 4.44822 / 0.0254², and 1000 times that
    [1, 'psi', 'stress', 6894.76],
    [1, 'ksi', 'stress', 6.89476e6],
    [830, 'MPa', 'stress', 830e6],
    [200, 'GPa', 'modulus', 200e9],
    // 4.44822 / 0.0254
    [1, 'lbf/in', 'springRate', 175.127],
    [2.04, 'N/mm', 'springRate', 2040],
    // 0.0254⁴
    [1, 'in^4', 'secondMoment', 4.16231e-7],
    [106670, 'mm^4', 'secondMoment', 1.0667e-7],
    // 0.45359237 / 0.0254³
    [0.284, 'lb/in^3', 'density', 7861.09],
    // 1500 × 2π / 60
    [1500, 'rpm', 'speed', 157.0796],
    [2, 'hour', 'time', 7200],
    // A coefficient per °F is 1.8 times larger per K
    [10, 'ppm/degF', 'expansion', 18e-6],
    [12, 'ppm/K', 'expansion', 12e-6],
    [0.75, '', 'number', 0.75],
  ])('%s %s (%s) is %s', (value, unit, quantity, expected) => close(toSI(value, unit, quantity), expected))

  test('rejects a unit that belongs to another quantity', () => {
    expect(() => toSI(1, 'kN', 'length')).toThrow('"kN" is not a unit of length')
    expect(() => toSI(1, 'mm', 'nonsense')).toThrow('Unknown quantity')
  })
})

describe('temperature and change in temperature', () => {
  test('a temperature of 10 °C is 50 °F', () => {
    expect(toSI(10, 'degC', 'temperature')).toBeCloseTo(283.15, 9)
    expect(fromSI(283.15, 'degF', 'temperature')).toBeCloseTo(50, 9)
  })

  test('a change of 10 °C is a change of 18 °F', () => {
    expect(toSI(10, 'degC', 'temperatureDelta')).toBeCloseTo(10, 9)
    expect(fromSI(10, 'degF', 'temperatureDelta')).toBeCloseTo(18, 9)
  })

  // °C and °F read the same at −40
  test('−40 °F is −40 °C', () => {
    expect(fromSI(toSI(-40, 'degF', 'temperature'), 'degC', 'temperature')).toBeCloseTo(-40, 9)
  })

  test('no change is zero in every unit', () => {
    for (const unit of quantities.temperatureDelta.units) expect(fromSI(0, unit, 'temperatureDelta')).toBe(0)
  })
})

describe('every unit', () => {
  const all = Object.entries(quantities).flatMap(([quantity, { units }]) => units.map((unit) => [quantity, unit]))

  test.each(all)('%s in "%s" converts to SI and back', (quantity, unit) => {
    close(fromSI(toSI(123.4, unit, quantity), unit, quantity), 123.4)
    close(fromSI(toSI(-0.05, unit, quantity), unit, quantity), -0.05)
  })

  test('each default unit is one the field offers', () => {
    for (const { units, metric, imperial, si } of Object.values(quantities)) {
      expect(units).toEqual(expect.arrayContaining([metric, imperial, si]))
    }
  })
})

test('defaults and labels follow the unit system', () => {
  expect(unitLabel(defaultUnit('torque', 'metric'))).toBe('N·m')
  expect(unitLabel(defaultUnit('torque', 'imperial'))).toBe('lbf·in')
  expect(unitLabel('mm')).toBe('mm')
})

describe('parseQuantity', () => {
  test.each([
    ['1m', 'length', { value: 1, unit: 'm' }],
    ['1.5 kN', 'force', { value: 1.5, unit: 'kN' }],
    ['-.05in', 'length', { value: -0.05, unit: 'in' }],
    ['2e3N*m', 'torque', { value: 2000, unit: 'N*m' }],
    ['0.2', 'number', { value: 0.2, unit: '' }],
  ])('reads "%s"', (text, quantity, expected) => expect(parseQuantity(text, quantity)).toEqual(expected))

  test.each([
    ['', 'length'],
    ['mm', 'length'],
    ['5', 'length'],
    ['5kN', 'length'],
    ['1,5mm', 'length'],
    ['1e999m', 'length'],
  ])('refuses "%s"', (text, quantity) => expect(parseQuantity(text, quantity)).toBeNull())
})
