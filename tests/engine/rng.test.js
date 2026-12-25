import { expect, test } from 'vitest'
import { createRng } from '@/engine/rng'

const draw = (seed, count) => {
  const next = createRng(seed)
  return Array.from({ length: count }, next)
}

// Expected values come from a separate BigInt implementation of mulberry32, written only to check this one
test('matches the reference sequence', () => {
  expect(draw(1, 3)).toEqual([0.6270739405881613, 0.002735721180215478, 0.5274470399599522])
  expect(draw(42, 3)).toEqual([0.6011037519201636, 0.44829055899754167, 0.8524657934904099])
})

test('the same seed repeats and a different seed does not', () => {
  expect(draw(7, 1000)).toEqual(draw(7, 1000))
  expect(draw(7, 10)).not.toEqual(draw(8, 10))
})

test('two generators do not affect each other', () => {
  const a = createRng(1)
  const b = createRng(1)
  a()
  a()
  expect(b()).toBe(draw(1, 1)[0])
})

// A uniform distribution on 0 to 1 has mean 1/2 and variance 1/12. With 100,000 draws the standard
// error of the mean is √(1/12/100000) ≈ 0.0009, so 0.005 is more than 5 standard errors.
test('is uniform from 0 to 1', () => {
  const values = draw(1, 100_000)
  const mean = values.reduce((sum, x) => sum + x, 0) / values.length
  const variance = values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / values.length
  expect(Math.abs(mean - 0.5)).toBeLessThan(0.005)
  expect(Math.abs(variance - 1 / 12)).toBeLessThan(0.002)
  expect(values.every((x) => x >= 0 && x < 1)).toBe(true)
})
