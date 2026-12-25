import { useLayoutEffect, useRef, useState } from 'react'
import { formatNumber } from '@/engine/format'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'

const HEIGHT = 200
const BASE = 84 // y of the unloaded beam
const SAG = 60 // drawn size of the largest deflection
const SIDE = 28

// The width of the container, so text in the drawing stays 12 px on every screen
function useWidth(initial) {
  const ref = useRef(null)
  const [width, setWidth] = useState(initial)
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

function Arrow({ x, from, to }) {
  return (
    <g stroke="var(--ink)" fill="var(--ink)">
      <line x1={x} y1={from} x2={x} y2={to - 6} strokeWidth="1.25" />
      <path d={`M${x} ${to} l-3.5 -8 h7 z`} stroke="none" />
    </g>
  )
}

function FixedSupport({ x }) {
  return (
    <g stroke="var(--ink)" strokeWidth="1">
      <line x1={x} y1={BASE - 22} x2={x} y2={BASE + 22} strokeWidth="1.5" />
      {[-14, -4, 6, 16].map((offset) => (
        <line key={offset} x1={x} y1={BASE + offset} x2={x - 8} y2={BASE + offset + 8} />
      ))}
    </g>
  )
}

function SimpleSupport({ x, roller }) {
  return (
    <g stroke="var(--ink)" strokeWidth="1.25" fill="var(--paper)">
      {roller ? <circle cx={x} cy={BASE + 8} r="6.5" /> : <path d={`M${x} ${BASE + 1} l-8 13 h16 z`} />}
      <line x1={x - 12} y1={BASE + 15} x2={x + 12} y2={BASE + 15} />
    </g>
  )
}

// The loaded beam and its elastic curve. `diagram` comes from the beam Result.
export default function BeamCurve({ diagram, system }) {
  const [ref, width] = useWidth(640)
  const { length, max, points, load, support } = diagram
  const unit = defaultUnit('length', system)
  const show = (value) => `${formatNumber(fromSI(value, unit, 'length'))} ${unitLabel(unit)}`

  const right = width - SIDE
  const px = (x) => SIDE + (x / length) * (right - SIDE)
  const py = (y) => BASE + (y / max.y) * SAG
  const curve = points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join(' ')
  const atEnd = max.x === length
  const loads = load === 'P' ? [max.x] : Array.from({ length: 9 }, (_, i) => (length * i) / 8)

  return (
    <div ref={ref} className="pt-3">
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={`Deflected shape of the beam. The largest deflection is ${show(max.y)}, ${show(max.x)} from the left end.`}
        className="block max-w-full font-sans text-[12px] tabular-nums"
      >
        {load === 'w' && <line x1={px(0)} y1={40} x2={px(length)} y2={40} stroke="var(--ink)" strokeWidth="1.25" />}
        {loads.map((x) => (
          <Arrow key={x} x={px(x)} from={load === 'w' ? 40 : 26} to={BASE - 3} />
        ))}
        <text x={px(max.x)} y={load === 'w' ? 32 : 18} textAnchor={atEnd ? 'end' : 'middle'} fill="var(--sub)">
          {load === 'w' ? 'Uniform load, w' : 'Load, P'}
        </text>

        <line x1={px(0)} y1={BASE} x2={px(length)} y2={BASE} stroke="var(--rule)" strokeDasharray="4 4" />
        {support === 'fixed' ? (
          <FixedSupport x={px(0)} />
        ) : (
          <>
            <SimpleSupport x={px(0)} />
            <SimpleSupport x={px(length)} roller />
          </>
        )}
        <path d={curve} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />

        <line x1={px(max.x)} y1={BASE} x2={px(max.x)} y2={BASE + SAG} stroke="var(--rule)" />
        <text x={px(max.x) - (atEnd ? 8 : 0)} y={BASE + SAG + 18} textAnchor={atEnd ? 'end' : 'middle'} fill="var(--ink)">
          {show(max.y)}
        </text>

        <text x={px(0)} y={HEIGHT - 6} textAnchor="middle" fill="var(--sub)">
          0
        </text>
        <text x={px(length)} y={HEIGHT - 6} textAnchor="end" fill="var(--sub)">
          {show(length)}
        </text>
      </svg>
      <p className="font-sans text-[13px] text-sub">The deflection is drawn larger than life so the shape is visible.</p>
    </div>
  )
}
