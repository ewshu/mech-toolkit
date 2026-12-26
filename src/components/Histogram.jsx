import { useState } from 'react'
import { formatNumber, formatQuantity } from '@/engine/format'
import { fromSI, toSI } from '@/engine/units'
import { niceTicks } from '@/lib/ticks'
import { useWidth } from '@/lib/useWidth'

const HEIGHT = 250
const TOP = 46 // two lines of labels: the limits, then ±3σ
const BOTTOM = 214
const LEFT = 48
const RIGHT = 12

// The simulated gaps in 60 bins, with the parts beyond a limit in the warning color.
// `simulation` is the result of simulateStack, and `limits` are the ones it was run with. `printed` leaves out what
// needs a pointer or keyboard.
export default function Histogram({ simulation, limits, unit, printed = false }) {
  const [ref, width] = useWidth(800)
  const [hovered, setHovered] = useState(null)
  const { histogram, count, lowSigma, highSigma, outOfSpec } = simulation
  const { start, counts } = histogram
  // With no variation there is one bin, drawn with a width so it can be seen
  const binWidth = histogram.width || Math.max(Math.abs(start) * 1e-4, 1e-7)
  const end = start + counts.length * binWidth
  const show = (value) => formatQuantity(value, unit, 'limitOfSize')

  // A limit far from every sample would squash the bars, so it is only named at the edge
  const reach = end - start
  const near = (limit) => limit !== undefined && limit > start - reach && limit < end + reach
  const shown = [limits.lower, limits.upper].filter(near)
  const low = Math.min(start, ...shown) - reach * 0.04
  const high = Math.max(end, ...shown) + reach * 0.04
  const plot = width - LEFT - RIGHT
  const x = (value) => LEFT + ((value - low) / (high - low)) * plot
  const most = Math.max(...counts)
  const y = (value) => BOTTOM - (value / most) * (BOTTOM - TOP)
  const slot = (binWidth / (high - low)) * plot
  const space = slot > 6 ? 2 : slot > 2 ? 1 : 0

  // Each bar is cut at the limits, so a bin that straddles one is only partly marked
  const pieces = (from) => {
    const to = from + binWidth
    const cuts = [from, ...[limits.lower, limits.upper].filter((limit) => limit > from && limit < to), to]
    return cuts.slice(1).map((cut, i) => {
      const middle = (cuts[i] + cut) / 2
      return { from: cuts[i], to: cut, out: middle < limits.lower || middle > limits.upper }
    })
  }

  const bin = hovered === null ? null : { from: start + hovered * binWidth, samples: counts[hovered] }
  const step = (event) => {
    const change = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!change) return
    event.preventDefault()
    setHovered((current) => Math.min(counts.length - 1, Math.max(0, (current ?? (change > 0 ? -1 : counts.length)) + change)))
  }
  const point = (event) => {
    const left = event.currentTarget.getBoundingClientRect().left
    const index = Math.floor((low + ((event.clientX - left - LEFT) / plot) * (high - low) - start) / binWidth)
    setHovered(index >= 0 && index < counts.length ? index : null)
  }

  const limitLabel = (name, limit) => {
    if (limit === undefined) return null
    const text = `${name} ${show(limit)}`
    const room = text.length * 7
    if (!near(limit)) {
      const before = limit < start
      return (
        <text key={name} x={before ? LEFT : width - RIGHT} y={14} textAnchor={before ? 'start' : 'end'} fill="var(--sub)">
          {before ? `← ${text}` : `${text} →`}
        </text>
      )
    }
    // The lower limit's label sits to the left of its line and the upper one's to the right, where there is room
    const right = name === 'LSL' ? x(limit) - LEFT < room : width - x(limit) > room
    return (
      <g key={name}>
        <line x1={x(limit)} y1={4} x2={x(limit)} y2={BOTTOM} stroke="var(--rule)" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={x(limit) + (right ? 5 : -5)} y={14} textAnchor={right ? 'start' : 'end'} fill="var(--text)">
          {text}
        </text>
      </g>
    )
  }

  const spec = outOfSpec ? ` ${formatNumber(outOfSpec.ppm)} parts per million are out of spec.` : ''
  return (
    <div ref={ref} className="pt-3">
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        tabIndex={printed ? undefined : 0}
        aria-label={`Histogram of ${count.toLocaleString('en-US')} simulated gaps, from ${show(simulation.min)} to ${show(simulation.max)} ${unit}, with ±3σ at ${show(lowSigma)} and ${show(highSigma)} ${unit}.${spec}${printed ? '' : ' Use the left and right arrow keys to read the bars.'}`}
        onPointerMove={point}
        onPointerLeave={() => setHovered(null)}
        onKeyDown={step}
        onBlur={() => setHovered(null)}
        className="block max-w-full font-sans text-[12px] tabular-nums"
      >
        {niceTicks(0, most, 3).map((tick) => (
          <g key={tick}>
            <line x1={LEFT} y1={y(tick)} x2={width - RIGHT} y2={y(tick)} stroke="var(--rule)" strokeOpacity={tick === 0 ? 1 : 0.4} />
            <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" fill="var(--sub)">
              {tick.toLocaleString('en-US')}
            </text>
          </g>
        ))}
        {counts.map((samples, i) =>
          pieces(start + i * binWidth).map(({ from, to, out }) => (
            <rect
              key={from}
              x={x(from) + space / 2}
              y={y(samples)}
              width={Math.max(0.5, x(to) - x(from) - space)}
              height={BOTTOM - y(samples)}
              fill={out ? 'var(--warn)' : 'var(--bar, var(--ink))'}
              fillOpacity={hovered === i ? 1 : out ? 0.9 : 0.7}
              data-out={out || undefined}
            />
          )),
        )}
        {limitLabel('LSL', limits.lower)}
        {limitLabel('USL', limits.upper)}
        {highSigma > lowSigma &&
          [
            ['−3σ', lowSigma],
            ['+3σ', highSigma],
          ].map(([name, value]) => (
            <g key={name}>
              <line x1={x(value)} y1={TOP - 8} x2={x(value)} y2={BOTTOM} stroke="var(--ink)" />
              <text x={x(value)} y={TOP - 13} textAnchor="middle" fill="var(--ink)">
                {name}
              </text>
            </g>
          ))}
        {niceTicks(fromSI(low, unit, 'length'), fromSI(high, unit, 'length'), Math.max(2, Math.floor(plot / 110))).map((tick) => (
          <text key={tick} x={x(toSI(tick, unit, 'length'))} y={BOTTOM + 18} textAnchor="middle" fill="var(--sub)">
            {formatNumber(tick, 6)}
          </text>
        ))}
        <text x={LEFT + plot / 2} y={HEIGHT - 2} textAnchor="middle" fill="var(--sub)">
          Gap ({unit})
        </text>
      </svg>
      {printed ? (
        outOfSpec?.total > 0 && <p>The black bars are out of spec.</p>
      ) : (
        <p aria-live="polite" className="pt-1 font-sans text-[13px] text-sub">
          {bin
            ? `${bin.samples.toLocaleString('en-US')} samples from ${show(bin.from)} to ${show(bin.from + binWidth)} ${unit}`
            : 'Point at a bar to read its count.'}
        </p>
      )}
    </div>
  )
}
