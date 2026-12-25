import { describe, expect, test } from 'vitest'
import { materials } from '@/engine/materials'
import { solveThermal, validateThermal } from '@/engine/thermal'

// 0.1% relative, per BUILD_SPEC section 6
const close = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * 0.001)
const output = (result, symbol) => result.outputs.find((entry) => entry.symbol === symbol)?.value

describe('free expansion', () => {
  test('BUILD_SPEC case: aluminum, 500 mm, 60 K gives 0.69 mm', () => {
    const result = solveThermal({ mode: 'free', L: 0.5, alpha: 23e-6, dT: 60 })
    close(output(result, '\\Delta L'), 0.69e-3) // 23e-6 × 0.5 × 60
    close(output(result, '\\varepsilon'), 1.38e-3) // 23e-6 × 60
    expect(result.checks).toEqual([])
  })

  test('cooling shortens the part', () => {
    close(output(solveThermal({ mode: 'free', L: 0.5, alpha: 23e-6, dT: -60 }), '\\Delta L'), -0.69e-3)
  })
})

describe('fully constrained', () => {
  const steel = { mode: 'constrained', E: 200e9, alpha: 12e-6, dT: 50 }

  test('BUILD_SPEC case: steel, 50 K gives 120 MPa of compression', () => {
    const result = solveThermal({ ...steel, Sy: 250e6 })
    close(output(result, '\\sigma'), -120e6) // −200e9 × 12e-6 × 50
    expect(result.outputs[0].name).toBe('Thermal stress (compression)')
    expect(result.checks[0]).toMatchObject({ value: 120e6, limit: 250e6, pass: true })
  })

  test('cooling gives tension, and yield is checked on its size', () => {
    const result = solveThermal({ ...steel, dT: -50, Sy: 100e6 })
    close(output(result, '\\sigma'), 120e6)
    expect(result.outputs[0].name).toBe('Thermal stress (tension)')
    expect(result.checks[0].pass).toBe(false)
  })

  test('yield is optional', () => {
    const result = solveThermal(steel)
    expect(result.checks).toEqual([])
    expect(result.warnings).toHaveLength(1)
  })

  test('no temperature change gives plain zero stress', () => {
    const result = solveThermal({ ...steel, dT: 0 })
    expect(Object.is(output(result, '\\sigma'), 0)).toBe(true)
    expect(result.outputs[0].name).toBe('Thermal stress')
  })

  test('says whether the yield is a minimum', () => {
    const material = materials.find(({ id }) => id === '7075-t6')
    const result = solveThermal({ ...steel, Sy: material.yield, material })
    expect(result.inputs.map(({ name }) => name)).toContain('Yield strength (minimum)')
  })
})

test('two materials: 23 against 12 × 10⁻⁶/K over 500 mm and 60 K', () => {
  const inputs = { mode: 'mismatch', L: 0.5, alpha: 23e-6, alpha2: 12e-6, dT: 60 }
  const result = solveThermal(inputs)
  close(output(result, '\\Delta'), 0.33e-3) // 11e-6 × 0.5 × 60
  close(output(result, '\\Delta L_1'), 0.69e-3)
  close(output(result, '\\Delta L_2'), 0.36e-3)
  close(output(solveThermal({ ...inputs, alpha: 12e-6, alpha2: 23e-6 }), '\\Delta'), -0.33e-3)
})

test('names the inputs it cannot use', () => {
  expect(validateThermal({ mode: 'free', L: 0, alpha: 23e-6, dT: 60 })).toEqual({ L: 'Length must be greater than 0' })
  expect(Object.keys(validateThermal({ mode: 'constrained', alpha: 1e-5, dT: 1, E: -1, Sy: 0 }))).toEqual(['E', 'Sy'])
  expect(Object.keys(validateThermal({ mode: 'mismatch', L: 1, alpha: 1e-5 }))).toEqual(['alpha2', 'dT'])
  expect(() => solveThermal({ mode: 'free', L: 0, alpha: 23e-6, dT: 60 })).toThrow('Length')
})
