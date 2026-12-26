import { expect, test } from 'vitest'
import { layoutLoop, MIN_LENGTH } from '@/lib/stackLoop'
import { niceTicks } from '@/lib/ticks'

const row = (nominal, direction) => ({ nominal: nominal / 1000, direction })
const layout = (rows, width = 800) =>
  layoutLoop({ rows, labels: rows.map((_, i) => `D${i} 10 +0.1/−0.1`), gapLabel: 'Gap 0.2', width })
const lengthOf = ({ x1, x2 }) => x2 - x1

test('the simple gap: arrows join up, point the right way, and close on the gap', () => {
  const { arrows, gap, width } = layout([row(50, 1), row(20, -1), row(29.8, -1)])
  expect(width).toBe(800)
  expect(arrows.map((arrow) => Math.sign(lengthOf(arrow)))).toEqual([1, -1, -1])
  expect(arrows[1].x1).toBe(arrows[0].x2)
  expect(arrows[2].x1).toBe(arrows[1].x2)
  expect([gap.x1, gap.x2]).toEqual([arrows[0].x1, arrows[2].x2])
  expect(lengthOf(gap)).toBe(MIN_LENGTH) // 0.2 mm to scale would be 3 px
  // The rest stays in proportion: 20 to 29.8
  expect(lengthOf(arrows[1]) / lengthOf(arrows[2])).toBeCloseTo(20 / 29.8, 6)
  expect(arrows[1].y).toBeGreaterThan(arrows[0].y)
  expect(arrows[2].y).toBe(arrows[1].y)
})

test('zero-nominal rows get the minimum length, in their own direction', () => {
  const { arrows } = layout([row(50, 1), row(0, 1), row(0, -1), row(49, -1)])
  expect(lengthOf(arrows[1])).toBeCloseTo(MIN_LENGTH, 9)
  expect(lengthOf(arrows[2])).toBeCloseTo(-MIN_LENGTH, 9)
  expect(layout([row(0, 1)]).arrows[0].x2).toBeGreaterThan(layout([row(0, 1)]).arrows[0].x1)
})

test('a gap of zero is still drawn', () => {
  const { gap } = layout([row(50, 1), row(50, -1)])
  expect(Math.abs(lengthOf(gap))).toBe(MIN_LENGTH)
})

test('a long chain grows wider than its container instead of squeezing', () => {
  const rows = Array.from({ length: 30 }, (_, i) => row(5 + i * 0.1, 1))
  const { arrows, gap, width, height } = layout(rows, 320)
  expect(width).toBeGreaterThan(320)
  for (const arrow of arrows) expect(lengthOf(arrow)).toBeGreaterThanOrEqual(MIN_LENGTH - 1e-9)
  for (const { labelX, half } of [...arrows, gap]) {
    expect(labelX - half).toBeGreaterThanOrEqual(0)
    expect(labelX + half).toBeLessThanOrEqual(width)
  }
  expect(height).toBeGreaterThan(gap.y)
})

test('labels on one level never touch', () => {
  const { arrows } = layout([row(50, 1), row(1, 1), row(1, 1), row(30, 1)], 500)
  arrows.slice(1).forEach((arrow, i) => {
    if (arrow.y === arrows[i].y) expect(arrow.labelX - arrows[i].labelX).toBeGreaterThan(arrow.half + arrows[i].half)
  })
})

test('ticks are round numbers inside the range', () => {
  expect(niceTicks(0.013, 0.39, 4)).toEqual([0.1, 0.2, 0.3])
  expect(niceTicks(0, 5400, 3)).toEqual([0, 2000, 4000])
  expect(niceTicks(-0.1, 0.1, 4)).toEqual([-0.1, -0.05, 0, 0.05, 0.1])
  expect(niceTicks(3, 3, 4)).toEqual([3])
})
