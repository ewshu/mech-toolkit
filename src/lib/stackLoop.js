// Where to draw each arrow of the dimension loop. Lengths in, pixels out.
//
// Arrow lengths follow the nominals, but a 0.2 mm gap beside a 50 mm part would be invisible. So the points where
// arrows start and end are spread along the line in order, each at least MIN_LENGTH from the next. The arrows then
// still join up, and still point the right way.
export const MIN_LENGTH = 36
export const LEVEL_HEIGHT = 46
// The least a drawing on paper can use, where it can't scroll
const PRINTED_LENGTH = 14
const PRINTED_HEIGHT = 24
const MARGIN = 16
const TOP = 34
const BELOW_GAP = 16
const CHARACTER = 6.8 // widest average for the 12 px label font
const GAP_PADDING = 6 // each side of the gap's label, inside its box
const NUDGE = 1e-9 // m, puts the end of a zero-length dimension just past its start
const SAME = 1e-10 // m, closer than this is one point

// Shares `total` between segments in proportion to `lengths`, but never less than `least` each
function spread(lengths, total, least) {
  let free = lengths.map((_, i) => i)
  for (;;) {
    const room = total - least * (lengths.length - free.length)
    const sum = free.reduce((added, i) => added + lengths[i], 0)
    const scale = sum > 0 ? Math.max(0, room) / sum : 0
    const next = free.filter((i) => lengths[i] * scale >= least)
    if (next.length === free.length) {
      const wide = new Set(free)
      return lengths.map((length, i) => (wide.has(i) ? length * scale : least))
    }
    free = next
  }
}

// `rows` are { direction, nominal } in metres, `labels` their texts, and `gapLabel` the gap's.
// Returns { width, height, arrows, gap, links }. Arrows run from x1 to x2 at height y with the label centered on
// labelX. Links are the vertical extension lines that join them. With `pageHeight`, a long loop is packed closer to
// fit `width` by `pageHeight`, as far as it stays readable.
export function layoutLoop({ rows, labels, gapLabel, width, pageHeight }) {
  const ends = [0]
  for (const { direction, nominal } of rows) ends.push(ends.at(-1) + direction * Math.max(nominal, NUDGE))
  const points = [...ends].sort((a, b) => a - b).filter((x, i, all) => i === 0 || x - all[i - 1] > SAME)

  const steps = points.slice(1).map((x, i) => x - points[i])
  const least = pageHeight ? Math.min(MIN_LENGTH, Math.max(PRINTED_LENGTH, (width - 2 * MARGIN) / steps.length)) : MIN_LENGTH
  const labelWidth = (text) => text.length * CHARACTER
  const fullWidth = Math.max(width, steps.length * least + 2 * MARGIN, ...labels.map((text) => labelWidth(text) + 8), labelWidth(gapLabel) + 2 * GAP_PADDING + 10)
  const widths = spread(steps, fullWidth - 2 * MARGIN, least)
  const xs = points.map((_, i) => MARGIN + widths.slice(0, i).reduce((sum, step) => sum + step, 0))
  const toX = (value) => xs[points.findIndex((x) => Math.abs(x - value) <= SAME)]

  const place = (from, to, text, padding = 0) => {
    const half = labelWidth(text) / 2 + padding
    return { x1: from, x2: to, labelX: Math.min(Math.max((from + to) / 2, half + 5), fullWidth - half - 5), half }
  }

  // Arrows that carry on in the same direction share a level, unless their labels would touch
  let level = 0
  const arrows = rows.map((row, i) => ({ ...place(toX(ends[i]), toX(ends[i + 1]), labels[i]) }))
  arrows.forEach((arrow, i) => {
    const previous = arrows[i - 1]
    if (previous) {
      const turned = rows[i].direction !== rows[i - 1].direction
      const touching = Math.abs(arrow.labelX - previous.labelX) < arrow.half + previous.half + 10
      if (turned || touching) level += 1
    }
    arrow.level = level
  })

  const levelHeight = pageHeight
    ? Math.min(LEVEL_HEIGHT, Math.max(PRINTED_HEIGHT, (pageHeight - TOP - BELOW_GAP) / (level + 1)))
    : LEVEL_HEIGHT
  for (const arrow of arrows) arrow.y = TOP + arrow.level * levelHeight
  const gapY = TOP + (level + 1) * levelHeight
  const start = toX(0)
  let end = toX(ends.at(-1))
  if (end === start) end = start + MIN_LENGTH > fullWidth - MARGIN ? start - MIN_LENGTH : start + MIN_LENGTH
  const gap = { ...place(start, end, gapLabel, GAP_PADDING), y: gapY }

  const links = [
    ...arrows.slice(1).map((arrow, i) => ({ x: arrow.x1, from: arrows[i].y, to: arrow.y })),
    { x: start, from: TOP, to: gapY },
    { x: arrows.at(-1).x2, from: arrows.at(-1).y, to: gapY },
  ]
  return { width: fullWidth, height: gapY + BELOW_GAP, arrows, gap, links }
}
