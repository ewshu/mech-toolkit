import { useWidth } from '@/lib/useWidth'

const ROW = 28
const PRINTED_ROW = 16 // the least that keeps the names apart

const percent = (share) => `${(share * 100).toFixed(1)}%`
const fit = (text, room) => (text.length * 6.8 > room ? `${text.slice(0, Math.max(1, Math.floor(room / 6.8) - 1))}…` : text)

// Each dimension's share of the total variation, largest first. `items` are { key, id, description, share }.
// `pageHeight` is for a chart that has to fit on paper.
export default function ParetoBars({ items, label, active, onActive, pageHeight }) {
  const [ref, width] = useWidth(800)
  const names = Math.min(220, width * 0.36)
  const plot = width - names - 56 // room for the percentage
  const step = pageHeight ? Math.min(ROW, Math.max(PRINTED_ROW, pageHeight / items.length)) : ROW
  const bar = step / 2
  const longest = Math.max(...items.map(({ share }) => share)) || 1

  return (
    <div ref={ref} className="pt-3">
      <svg
        width={width}
        height={items.length * step}
        viewBox={`0 0 ${width} ${items.length * step}`}
        role="img"
        aria-label={`${label}: ${items.map(({ id, share }) => `${id} ${percent(share)}`).join(', ')}`}
        className="block max-w-full font-sans text-[12px] tabular-nums"
      >
        {items.map(({ key, id, description, share }, i) => {
          const length = (share / longest) * plot
          return (
            <g key={key} onMouseEnter={() => onActive?.(key)} onMouseLeave={() => onActive?.(null)}>
              <title>{`${id}${description ? `, ${description}` : ''}: ${percent(share)}`}</title>
              <rect y={i * step} width={width} height={step} fill={active === key ? 'var(--hover)' : 'transparent'} />
              <text x={0} y={i * step + step / 2 + 4} fill="var(--text)">
                {fit(description ? `${id} ${description}` : id, names - 10)}
              </text>
              <rect x={names} y={i * step + (step - bar) / 2} width={Math.max(1, length)} height={bar} fill="var(--ink)" fillOpacity="0.7" />
              <text x={names + length + 6} y={i * step + step / 2 + 4} fill="var(--ink)">
                {percent(share)}
              </text>
            </g>
          )
        })}
        <line x1={names} y1={0} x2={names} y2={items.length * step} stroke="var(--rule)" />
      </svg>
    </div>
  )
}
