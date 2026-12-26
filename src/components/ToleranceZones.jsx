import { useId } from 'react'
import { formatQuantity } from '@/engine/format'
import { defaultUnit, unitLabel } from '@/engine/units'
import { useWidth } from '@/lib/useWidth'

const HEIGHT = 280
const TOP = 48 // highest a zone can reach, leaving room for the headings and its label
const BOTTOM = 226
const LEFT = 20 // room for the 0 on the zero line

// Hole and shaft tolerance zones either side of the nominal size. `diagram` comes from the fits Result, with one
// state per temperature. Every bar shares one scale.
export default function ToleranceZones({ diagram, system }) {
  const [ref, width] = useWidth(640)
  const hatch = useId()
  const { nominal, holeClass, shaftClass, states } = diagram
  const unit = defaultUnit('deviation', system)
  const show = (value) => formatQuantity(value, unit, 'deviation')
  const temperatureUnit = defaultUnit('temperature', system)
  const heading = ({ temperature }) =>
    `${formatQuantity(temperature, temperatureUnit, 'temperature')} ${unitLabel(temperatureUnit)}`

  const limits = states.flatMap(({ hole, shaft }) => [hole.upper, hole.lower, shaft.upper, shaft.lower])
  const highest = Math.max(0, ...limits)
  const lowest = Math.min(0, ...limits)
  const y = (value) => TOP + ((highest - value) / (highest - lowest)) * (BOTTOM - TOP)

  const group = (width - LEFT) / states.length
  const column = Math.min(group / 2, 130)
  const bar = Math.min(column - 12, 72)
  const zones = states.flatMap((state, i) => {
    const middle = LEFT + group * (i + 0.5)
    return [
      { key: `hole ${i}`, name: `Hole ${holeClass}`, x: middle - column / 2, ...state.hole, fill: `url(#${hatch})` },
      { key: `shaft ${i}`, name: `Shaft ${shaftClass}`, x: middle + column / 2, ...state.shaft, fill: 'var(--sub)' },
    ]
  })
  const summary = states
    .map((state) => `At ${heading(state)}: hole ${show(state.hole.lower)} to ${show(state.hole.upper)}, shaft ${show(state.shaft.lower)} to ${show(state.shaft.upper)}.`)
    .join(' ')
  const halo = { paintOrder: 'stroke', stroke: 'var(--paper)', strokeWidth: 4, strokeLinejoin: 'round' }

  return (
    <div ref={ref} className="pt-3">
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={`Tolerance zones, as deviations from the nominal size in ${unitLabel(unit)}. ${summary}`}
        className="block max-w-full font-sans text-[12px] tabular-nums"
      >
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--panel)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--ink)" strokeWidth="1.25" />
          </pattern>
        </defs>
        {states.length > 1 &&
          states.map((state, i) => (
            <text key={i} x={LEFT + group * (i + 0.5)} y={14} textAnchor="middle" fill="var(--ink)">
              At {heading(state)}
            </text>
          ))}
        {zones.map(({ key, x, upper, lower, fill }) => (
          <rect
            key={key}
            x={x - bar / 2}
            y={y(upper)}
            width={bar}
            height={Math.max(2, y(lower) - y(upper))}
            fill={fill}
            stroke="var(--ink)"
            strokeWidth="1"
          />
        ))}
        <line x1={LEFT} y1={y(0)} x2={width} y2={y(0)} stroke="var(--ink)" strokeWidth="1.5" />
        <text x={LEFT - 6} y={y(0) + 4} textAnchor="end" fill="var(--sub)">
          0
        </text>
        {zones.map(({ key, name, x, upper, lower }) => (
          <g key={key} textAnchor="middle">
            <text x={x} y={y(upper) - 6} fill="var(--ink)" {...halo}>
              {show(upper)}
            </text>
            <text x={x} y={y(lower) + 16} fill="var(--ink)" {...halo}>
              {show(lower)}
            </text>
            <text x={x} y={HEIGHT - 8} fill="var(--sub)">
              {name}
            </text>
          </g>
        ))}
      </svg>
      <p className="font-sans text-[13px] text-sub">
        The zero line is the nominal size, {formatQuantity(nominal, 'mm', 'nominalSize')} mm. Deviations are in {unitLabel(unit)}.
      </p>
    </div>
  )
}
