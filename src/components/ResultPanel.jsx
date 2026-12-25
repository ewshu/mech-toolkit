import { TriangleAlert } from 'lucide-react'
import CheckRow from '@/components/CheckRow'
import { formatNumber } from '@/engine/format'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'

function Value({ output, system }) {
  const unit = defaultUnit(output.quantity, system)
  return (
    <>
      {formatNumber(fromSI(output.value, unit, output.quantity))}{' '}
      <span className="font-normal text-sub">{unitLabel(unit)}</span>
    </>
  )
}

// Everything a calculation found, drawn from its Result object alone
export default function ResultPanel({ result, system }) {
  const primary = result.outputs.find((output) => output.primary)
  const secondary = result.outputs.filter((output) => !output.primary)

  return (
    <div className="rounded-lg border border-line bg-panel p-4 font-sans tabular-nums">
      <p className="text-[14px] text-sub">{primary.name}</p>
      <p aria-live="polite" className="text-[28px] font-medium leading-tight text-ink">
        <Value output={primary} system={system} />
      </p>
      <dl className="mt-3 divide-y divide-dashed divide-dash border-t border-dashed border-dash">
        {secondary.map((output) => (
          <div key={output.name} className="flex items-baseline justify-between gap-4 py-2 text-[14px]">
            <dt className="text-text">{output.name}</dt>
            <dd className="text-right font-medium text-ink">
              <Value output={output} system={system} />
            </dd>
          </div>
        ))}
      </dl>
      {result.checks.length > 0 && (
        <>
          <h2 className="mt-4 text-[14px] font-medium text-ink">Checks</h2>
          <ul className="divide-y divide-dashed divide-dash">
            {result.checks.map((check) => (
              <CheckRow key={check.label} check={check} system={system} />
            ))}
          </ul>
        </>
      )}
      {result.warnings.length > 0 && (
        <ul className="mt-3 space-y-2 normal-nums">
          {result.warnings.map((warning) => (
            <li key={warning} className="flex gap-2 text-[13px] leading-snug text-sub">
              <TriangleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
              {warning}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
