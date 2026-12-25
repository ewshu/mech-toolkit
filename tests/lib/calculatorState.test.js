import { describe, expect, test } from 'vitest'
import { convertAll, convertField, parseSearch, readNumber, toSearch } from '@/lib/calculatorState'

const spec = {
  choices: { shape: { default: 'a', options: ['a', 'b'] } },
  fields: {
    L: { quantity: 'length', default: { text: '1000', unit: 'mm' } },
    P: { quantity: 'force', default: { text: '5', unit: 'kN' } },
    T: { quantity: 'temperatureDelta', default: { text: '10', unit: 'degC' } },
  },
  visibleFields: ({ shape }) => (shape === 'a' ? ['L', 'P'] : ['L', 'T']),
}

test('readNumber accepts plain numbers only', () => {
  expect(['10', ' 2.5 ', '-.5', '1e3', '3.'].map(readNumber)).toEqual([10, 2.5, -0.5, 1000, 3])
  expect(['', 'abc', '1,000', '5mm', '0x10', '1e999', 'Infinity'].map(readNumber)).toEqual(Array(7).fill(null))
})

describe('unit changes keep the physical value', () => {
  test('one field', () => {
    // 1000 / 25.4
    expect(convertField({ text: '1000', unit: 'mm' }, 'length', 'in')).toEqual({ text: '39.3701', unit: 'in' })
    expect(convertField({ text: '39.3701', unit: 'in' }, 'length', 'mm')).toEqual({ text: '1000', unit: 'mm' })
  })

  test('text that is not a number is left alone', () => {
    expect(convertField({ text: 'abc', unit: 'mm' }, 'length', 'in')).toEqual({ text: 'abc', unit: 'in' })
  })

  test('every field, when the system changes', () => {
    const { fields } = convertAll(spec, parseSearch(spec, '', 'metric'), 'imperial')
    expect(fields.L).toEqual({ text: '39.3701', unit: 'in' })
    expect(fields.T).toEqual({ text: '18', unit: 'degF' })
  })
})

describe('share links', () => {
  test('come back exactly as they were sent', () => {
    const link = '?shape=b&L=2.5ft&T=12degF&units=metric'
    const state = parseSearch(spec, link, 'imperial')
    expect(state).toMatchObject({ system: 'metric', choices: { shape: 'b' }, unknown: [] })
    expect(state.fields.L).toEqual({ text: '2.5', unit: 'ft' })
    expect(toSearch(spec, state)).toBe(link)
  })

  test('leave out fields that are not in use', () => {
    expect(toSearch(spec, parseSearch(spec, '', 'metric'))).toBe('?shape=a&L=1000mm&P=5000N&units=metric')
  })

  test('take the defaults for anything missing', () => {
    expect(parseSearch(spec, '?P=3kN', 'metric').fields).toMatchObject({
      L: { text: '1000', unit: 'mm' },
      P: { text: '3', unit: 'kN' },
    })
  })

  test('show damage instead of hiding it', () => {
    const state = parseSearch(spec, '?shape=zzz&L=1x0mm&P=N', 'metric')
    expect(state.unknown).toEqual(['shape=zzz'])
    expect(readNumber(state.fields.L.text)).toBeNull()
    expect(state.fields.P.text).toBe('')
  })
})
