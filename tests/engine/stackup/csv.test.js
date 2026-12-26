import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { csvColumns, formatStackCsv, parseStackCsv } from '@/engine/stackup/csv'
import { analyzeStack } from '@/engine/stackup/stack'

const example = readFileSync('examples/simple-gap.csv', 'utf8')
const header = csvColumns.join(',')
const oldHeader = 'id,description,nominal,plus,minus,direction,distribution,k' // before the unit column
const parse = (...lines) => parseStackCsv([oldHeader, ...lines].join('\n'))

test('the example file is the BUILD_SPEC simple gap', () => {
  const { rows, unit, errors } = parseStackCsv(example)
  expect(errors).toEqual([])
  expect(unit).toBe('mm')
  expect(rows[1]).toEqual({
    id: 'A', description: 'Part A', nominal: 20, plus: 0.05, minus: -0.05, direction: -1, distribution: 'normal', k: 3,
  })
  const { nominal, worstCase } = analyzeStack({ rows })
  expect([nominal, worstCase.min, worstCase.max]).toEqual([0.2, 0, 0.4])
})

test('what is written reads back the same, including awkward text', () => {
  const { rows } = parseStackCsv(example)
  const awkward = { ...rows[0], id: 'X, 1', description: 'He said "10 mm"\non two lines ', nominal: 0.1 + 0.2, distribution: 'uniform' }
  const text = formatStackCsv([...rows, awkward], 'in')
  expect(text.split('\n')[0]).toBe(header)
  expect(parseStackCsv(text)).toEqual({
    rows: [...rows, awkward].map((row) => ({ ...row, description: row.description.trim() })),
    unit: 'in',
    errors: [],
  })
  expect(() => formatStackCsv(rows)).toThrow('not a unit')
})

test('accepts what a spreadsheet might write', () => {
  const { rows, errors } = parseStackCsv(
    '\uFEFFK,ID,Description,Nominal,Plus,Minus,Direction,Distribution\r\n,H,,"50",+0.10,−0.10,+1,Normal\r\n,,,,,,,\r\n',
  )
  expect(errors).toEqual([])
  expect(rows).toEqual([{ id: 'H', description: '', nominal: 50, plus: 0.1, minus: -0.1, direction: 1, distribution: 'normal', k: 3 }])
})

describe('unit column', () => {
  const row = 'H,,50,0.1,-0.1,1,normal,3'
  const second = 'A,,20,0.1,-0.1,-1,normal,3'
  const parseUnits = (...units) => parseStackCsv([header, `${row},${units[0]}`, `${second},${units[1]}`].join('\n'))

  test('is read whatever its case', () => expect(parseUnits('IN', 'in')).toMatchObject({ unit: 'in', errors: [] }))

  test('missing or empty gives no unit, so the page can ask', () => {
    expect(parse(row)).toMatchObject({ unit: null, errors: [] })
    expect(parse(row).rows).toHaveLength(1)
    expect(parseUnits('', '')).toMatchObject({ unit: null, errors: [] })
  })

  test('must be the same in every row', () => {
    expect(parseUnits('mm', 'in')).toEqual({
      rows: [],
      unit: null,
      errors: [{ row: 3, column: 'unit', message: 'Is in, but row 2 is mm. Every row must use the same unit.' }],
    })
    expect(parseUnits('mm', '').errors[0].message).toMatch(/Is empty, but row 2 is mm/)
  })

  test('must be mm or in', () => {
    expect(parseUnits('cm', 'cm').errors.map(({ row: line, message }) => [line, message])).toEqual([[2, 'Must be mm or in'], [3, 'Must be mm or in']])
  })
})

describe('errors name the row and column', () => {
  test('for each bad value, with every row checked', () => {
    const { rows, errors } = parse('H,,50,0.1,-0.1,1,normal,3', 'A,,abc,0.05,-0.05,2,triangle,0', ',,1,0.1,0.2,1,normal,3')
    expect(rows).toEqual([])
    expect(errors.map(({ row, column }) => [row, column])).toEqual([
      [3, 'nominal'],
      [3, 'direction'],
      [3, 'distribution'],
      [3, 'k'],
      [4, 'id'],
      [4, 'plus'],
    ])
  })

  test('for an empty number, which is not read as 0', () => {
    expect(parse('H,,,0.1,-0.1,1,normal,3').errors).toEqual([{ row: 2, column: 'nominal', message: 'Enter a number' }])
  })

  test('for an id used twice', () => {
    expect(parse('H,,5,0,0,1,normal,3', 'H,,5,0,0,1,normal,3').errors).toEqual([
      { row: 3, column: 'id', message: '"H" is already used in row 2' },
    ])
  })

  test('for the wrong number of values, such as a decimal comma', () => {
    const [error] = parse('H,,50,00,0.1,-0.1,1,normal,3').errors
    expect(error).toMatchObject({ row: 2, column: null })
    expect(error.message).toMatch(/9 values instead of 8/)
  })

  test('for the header', () => {
    const { errors } = parseStackCsv('id,description,nominal,plus,minus,direction,distribution,sigma,id\n')
    expect(errors).toEqual([
      { row: 1, column: 'k', message: 'This column is missing' },
      { row: 1, column: 'sigma', message: 'This column is not expected' },
      { row: 1, column: 'id', message: 'This column appears twice' },
    ])
  })

  test('for a file with nothing to read', () => {
    expect(parseStackCsv('').errors).toEqual([{ row: 1, column: null, message: 'The file is empty' }])
    expect(parse().errors[0].message).toMatch(/no dimensions/)
    expect(parse('H,"open').errors[0].message).toMatch(/never closed/)
  })
})
