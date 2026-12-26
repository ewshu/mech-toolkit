import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { formatStackCsv, parseStackCsv } from '@/engine/stackup/csv'
import { solveStack } from '@/engine/stackup/solve'
import { convertStack, decodeStack, emptyStack, encodeStack, newRow, nextId, readStack, withCsvRows, withRows } from '@/lib/stackState'

const example = readFileSync('examples/simple-gap.csv', 'utf8')
const load = (stack = emptyStack('mm')) => {
  const { rows, unit } = parseStackCsv(example)
  return withCsvRows(stack, rows, unit)
}
const withoutKeys = (stack) => ({ ...stack, before: undefined, rows: stack.rows.map((row) => ({ ...row, key: undefined })) })

test('the example file goes in, solves, and comes out the same', () => {
  const { inputs, typed, canSolve } = readStack(load())
  expect(canSolve).toBe(true)
  const { worstCase } = solveStack(inputs).diagram
  expect([worstCase.min, worstCase.max]).toEqual([0, 0.0004])
  expect(parseStackCsv(formatStackCsv(typed, 'mm'))).toEqual(parseStackCsv(example))
})

test('a link holds the whole stack, exactly as typed', () => {
  const stack = { ...load(), lower: '0.05', upper: 'abc', count: 10_000, seed: '42' }
  stack.rows[0].description = 'Gehäuse, "left" ⌀'
  stack.rows[1].nominal = '20.'
  expect(withoutKeys(decodeStack(encodeStack(stack)))).toEqual(withoutKeys(stack))
  expect(encodeStack(stack)).toMatch(/^[\w+$-]+$/)
})

test('text that is not a stack is refused', () => {
  const change = (edit) => {
    const stack = load()
    edit(stack)
    return decodeStack(encodeStack(stack))
  }
  for (const text of ['', null, undefined, 'nonsense', encodeStack(load()).slice(0, 40)]) expect(decodeStack(text)).toBeNull()
  expect(change((stack) => { stack.unit = 'toString' })).toBeNull()
  expect(change((stack) => { stack.count = 1e9 })).toBeNull()
  expect(change((stack) => { stack.rows[0].id = 5 })).toBeNull()
  expect(change((stack) => { stack.rows[0].direction = '2' })).toBeNull()
  expect(change((stack) => { stack.rows = Array(501).fill(stack.rows[0]) })).toBeNull()
})

test('switching units keeps the answer, and switching back restores the text', () => {
  const metric = { ...load(), lower: '0', upper: '0.40' }
  const imperial = convertStack(metric, 'in')
  expect(imperial.rows[0].nominal).toBe('1.9685039') // 50 / 25.4
  const gap = solveStack(readStack(imperial).inputs).diagram.nominal
  expect(Math.abs(gap - 0.0002)).toBeLessThan(5e-9)
  expect(convertStack(imperial, 'mm')).toBe(metric)
})

test('a file in inches moves the limits to inches too', () => {
  const stack = withCsvRows({ ...emptyStack('mm'), upper: '25.4' }, parseStackCsv(example).rows, 'in')
  expect(stack).toMatchObject({ unit: 'in', upper: '1' })
  expect(stack.rows[0].nominal).toBe('50')
})

test('errors sit with their row', () => {
  const stack = load()
  stack.rows[1].nominal = 'x'
  stack.rows[2].k = ''
  const { rowErrors, canSolve } = readStack(stack)
  expect(rowErrors.map(Object.keys)).toEqual([[], ['nominal'], ['k']])
  expect(canSolve).toBe(false)
  stack.rows[1].nominal = '20'
  stack.rows[2].distribution = 'uniform' // k isn't used
  expect(readStack(stack).canSolve).toBe(true)
  expect(readStack({ ...stack, lower: 'x' }).limitErrors.lower).toBe('Enter a number')
  expect(readStack({ ...stack, seed: '1.5' })).toMatchObject({ canSolve: true, canRun: false })
  expect(readStack(emptyStack('mm')).canSolve).toBe(false)
})

test('accepts a true minus sign', () => {
  const stack = load()
  stack.rows[0].minus = '−0.10'
  expect(readStack(stack).inputs.rows[0].minus).toBeCloseTo(-0.0001, 12)
})

test('new rows get the first letter not in use', () => {
  expect(nextId([])).toBe('A')
  expect(newRow(load().rows).id).toBe('C') // the example uses H, A, and B
  expect(nextId(Array.from({ length: 26 }, (_, i) => ({ id: String.fromCharCode(65 + i) })))).toBe('D27')
})

test('the file name goes with the stack, and is optional in links', () => {
  const stack = withCsvRows(emptyStack('mm'), parseStackCsv(example).rows, 'mm', 'gäp "v2".csv')
  expect(decodeStack(encodeStack(stack)).file).toEqual({ name: 'gäp "v2".csv', edited: false })
  const changed = withRows(stack, stack.rows.slice(1))
  expect(decodeStack(encodeStack(changed)).file).toEqual({ name: 'gäp "v2".csv', edited: true })
  expect(convertStack(stack, 'in').file).toEqual(stack.file)
  expect(withRows(stack, []).file).toBeNull()
  // A link from before files were named has no eighth part
  expect(encodeStack({ ...stack, file: null }).length).toBeLessThan(encodeStack(stack).length)
  expect(decodeStack(encodeStack({ ...stack, file: null }))).toMatchObject({ file: null, unit: 'mm' })
})
