import { describe, expect, test } from 'vitest'
import { checkAtLeast, checkAtMost, createResult, item, primary, textItem } from '@/engine/result'

const valid = {
  title: 'Free expansion',
  inputs: [item('Length', 'L', 0.5, 'length')],
  equations: ['\\Delta L = \\alpha L \\Delta T'],
  outputs: [primary('Growth', '\\Delta L', 0.00069, 'length')],
  references: ["OpenStax, University Physics Volume 2, section 1.3"],
}

test('has every field in BUILD_SPEC section 4.2', () => {
  expect(createResult(valid)).toEqual({
    ...valid,
    inputs: [{ name: 'Length', symbol: 'L', value: 0.5, quantity: 'length', unit: 'm' }],
    outputs: [{ name: 'Growth', symbol: '\\Delta L', value: 0.00069, quantity: 'length', unit: 'm', primary: true }],
    checks: [],
    warnings: [],
    notes: [],
    diagram: null,
    columns: null, tables: [],
  })
})

test('a choice is stored as text', () => {
  expect(textItem('Section', 'Rectangle')).toMatchObject({ value: 'Rectangle', quantity: 'text', unit: '' })
})

test('needs exactly one primary output', () => {
  expect(() => createResult({ ...valid, outputs: [] })).toThrow('exactly one primary output')
  expect(() => createResult({ ...valid, outputs: [...valid.outputs, ...valid.outputs] })).toThrow('exactly one')
})

test('refuses numbers that are not finite', () => {
  expect(() => item('Stress', '\\sigma', 1 / 0, 'stress')).toThrow('Stress is not a finite number')
  expect(() => checkAtLeast('Safety factor', NaN, 2)).toThrow('Safety factor is not a finite number')
  expect(() => checkAtMost('Deflection', 1, NaN, 'length')).toThrow('limit')
})

describe('checks', () => {
  test('pass on the limit itself', () => {
    expect(checkAtLeast('Safety factor', 2, 2).pass).toBe(true)
    expect(checkAtMost('Deflection', 0.001, 0.001, 'length').pass).toBe(true)
  })

  test('fail past the limit', () => {
    expect(checkAtLeast('Safety factor', 1.99, 2)).toMatchObject({ comparison: '≥', pass: false, unit: '' })
    expect(checkAtMost('Deflection', 0.002, 0.001, 'length')).toMatchObject({ comparison: '≤', pass: false, unit: 'm' })
  })
})
