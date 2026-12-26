import { Fragment, useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import Equation from '@/components/Equation'
import { howTo } from '@/lib/howTo'
import { cn } from '@/lib/utils'

const keyFor = (tool) => `how-to-closed:${tool}`

function readClosed(tool) {
  try {
    return localStorage.getItem(keyFor(tool)) === 'yes'
  } catch {
    return false
  }
}

function saveClosed(tool, closed) {
  try {
    if (closed) localStorage.setItem(keyFor(tool), 'yes')
    else localStorage.removeItem(keyFor(tool))
  } catch {
    // Storage can be blocked; the panel still opens and closes
  }
}

function Symbols({ symbols }) {
  return symbols.map((symbol, i) => (
    <Fragment key={i}>
      {i > 0 && ', '}
      {symbol.text ?? <Equation latex={symbol} inline />}
    </Fragment>
  ))
}

// What the tool does, what goes in, and what it leaves out. Open until the reader closes it, then stays closed.
export default function HowTo() {
  const tool = useLocation().pathname.replace(/\/$/, '')
  const [open, setOpen] = useState(() => !readClosed(tool))
  const id = useId()
  const { what, inputs, limits, formula } = howTo[tool]
  const formulaAt = (place) => formula?.after === place && <Equation latex={formula.latex} inline />

  const toggle = () => {
    saveClosed(tool, open)
    setOpen(!open)
  }

  return (
    <div className="mt-5 rounded-lg border border-line font-sans text-[13px] leading-snug text-text">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
          className="flex w-full items-center justify-between rounded-lg px-4 py-2.5 text-left text-[14px] font-medium text-ink hover:bg-hover"
        >
          How to use
          <ChevronDown size={16} aria-hidden="true" className={cn('text-sub transition-transform', open && 'rotate-180')} />
        </button>
      </h2>
      <div id={id} hidden={!open} className="space-y-3 px-4 pb-4 pt-1">
        <p>
          {what} {formulaAt('what')}
        </p>
        <div>
          <h3 className="font-medium text-ink">Inputs</h3>
          <dl className="mt-1 grid gap-x-8 gap-y-1 md:grid-cols-2">
            {inputs.map(([symbols, meaning, details]) => (
              <div key={meaning}>
                <dt className="inline text-ink">
                  <Symbols symbols={symbols} />
                </dt>
                <dd className="inline">
                  {' '}
                  — {meaning} — <span className="text-sub">{details}</span> {formulaAt(symbols[0])}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="font-medium text-ink">Assumptions and limits</h3>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {limits.map((limit) => (
              <li key={limit}>{limit}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
