import { formatQuantity } from '@/engine/format'
import { layoutLoop } from '@/lib/stackLoop'
import { useWidth } from '@/lib/useWidth'

const shorten = (text) => (text.length > 18 ? `${text.slice(0, 17)}…` : text)

function Arrow({ x1, x2, y, weight }) {
  const way = Math.sign(x2 - x1)
  const half = 3 + weight / 2
  const head = 7 + weight
  return (
    <>
      <line x1={x1} y1={y} x2={x2 - way * (head - 1)} y2={y} stroke="var(--ink)" strokeWidth={weight} />
      <path d={`M${x2} ${y} L${x2 - way * head} ${y - half} L${x2 - way * head} ${y + half} Z`} fill="var(--ink)" />
    </>
  )
}

// The stack drawn as a chain of arrows that closes on the gap. `rows` are the engine's rows, each with a `key`.
// `weights` are contributions from 0 to 1, by row. Choosing an arrow calls `onPick` with its row's key; without
// `onPick` it is only a picture. `pageHeight` is for a drawing that has to fit on paper.
export default function StackLoop({ rows, gap, unit, weights, active, onActive, onPick, pageHeight }) {
  const [ref, width] = useWidth(800)
  const show = (value, quantity) => formatQuantity(value, unit, quantity)
  const names = rows.map((row) => shorten(row.id))
  const sizes = rows.map((row) => `${show(row.nominal, 'dimension')} ${show(row.plus, 'tolerance')}/${show(row.minus, 'tolerance')}`)
  const labels = names.map((name, i) => `${name} ${sizes[i]}`)
  const gapLabel = `Gap ${show(gap, 'dimension')} ${unit}`
  const loop = layoutLoop({ rows, labels, gapLabel, width, pageHeight })
  const halo = { paintOrder: 'stroke', stroke: 'var(--paper)', strokeWidth: 4, strokeLinejoin: 'round' }

  return (
    <div ref={ref} className="overflow-x-auto pt-3">
      <svg
        width={loop.width}
        height={loop.height}
        viewBox={`0 0 ${loop.width} ${loop.height}`}
        role={onPick ? 'group' : 'img'}
        aria-label={`Dimension loop with ${rows.length} dimensions, closing on a nominal gap of ${show(gap, 'dimension')} ${unit}`}
        className="block font-sans text-[12px] tabular-nums"
      >
        {loop.links.map(({ x, from, to }, i) => (
          <line key={i} x1={x} y1={from - 7} x2={x} y2={to + 7} stroke="var(--rule)" />
        ))}
        {loop.arrows.map((arrow, i) => {
          const { key } = rows[i]
          const left = Math.min(arrow.x1, arrow.x2, arrow.labelX - arrow.half)
          const right = Math.max(arrow.x1, arrow.x2, arrow.labelX + arrow.half)
          return (
            <g
              key={key}
              {...(onPick && {
                role: 'button',
                tabIndex: 0,
                'aria-label': `${labels[i]}, ${rows[i].direction === 1 ? 'plus' : 'minus'} direction. Go to its row.`,
                'data-active': active === key || undefined,
                onMouseEnter: () => onActive(key),
                onMouseLeave: () => onActive(null),
                onFocus: () => onActive(key),
                onBlur: () => onActive(null),
                onClick: () => onPick(key),
                onKeyDown: (event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onPick(key)
                },
                className: 'cursor-pointer',
              })}
            >
              <rect
                x={left - 4}
                y={arrow.y - 24}
                width={right - left + 8}
                height={34}
                rx="4"
                fill={active === key ? 'var(--hover)' : 'transparent'}
              />
              <Arrow x1={arrow.x1} x2={arrow.x2} y={arrow.y} weight={1 + 3.5 * weights[i]} />
              <text
                x={arrow.labelX}
                y={arrow.y - 9}
                textAnchor="middle"
                fill="var(--ink)"
                {...halo}
                stroke={active === key ? 'var(--hover)' : 'var(--paper)'}
              >
                <tspan fontWeight="600">{names[i]}</tspan> {sizes[i]}
              </text>
            </g>
          )
        })}
        <rect
          x={Math.min(loop.gap.x1, loop.gap.x2, loop.gap.labelX - loop.gap.half) - 4}
          y={loop.gap.y - 24}
          width={Math.max(Math.abs(loop.gap.x2 - loop.gap.x1), 2 * loop.gap.half) + 8}
          height={34}
          rx="4"
          fill="var(--panel)"
          stroke="var(--ink)"
        />
        <Arrow {...loop.gap} weight={2.5} />
        <text x={loop.gap.labelX} y={loop.gap.y - 9} textAnchor="middle" fill="var(--ink)" fontWeight="600">
          {gapLabel}
        </text>
      </svg>
    </div>
  )
}
