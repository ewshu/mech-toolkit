import { TriangleAlert } from 'lucide-react'
import CheckRow from '@/components/CheckRow'
import { formatQuantity } from '@/engine/format'
import { defaultUnit, unitLabel } from '@/engine/units'

function Value({ value, quantity, system }) {
  if (quantity === 'text') return value
  const unit = defaultUnit(quantity, system)
  return (
    <>
      {formatQuantity(value, unit, quantity)} <span className="font-normal text-sub">{unitLabel(unit)}</span>
    </>
  )
}

// Outputs with a value in each of the result's columns, side by side. The unit goes beside the name, once, to
// leave room for both values on a phone.
function Comparison({ columns, outputs, system }) {
  return (
    <table className="mt-3 w-full border-t border-dashed border-dash text-[13px] sm:text-[14px]">
      <thead>
        <tr className="text-right text-sub">
          <td />
          {columns.map(({ value, quantity }, i) => (
            <th key={i} scope="col" className="whitespace-nowrap py-2 pl-2 sm:pl-3 font-normal">
              At <Value value={value} quantity={quantity} system={system} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-dashed divide-dash border-y border-dashed border-dash">
        {outputs.map(({ name, values, quantity }) => (
          <tr key={name} className="align-baseline">
            <th scope="row" className="py-2 text-left font-normal text-text">
              {name}{' '}
              {quantity !== 'text' && <span className="text-sub">({unitLabel(defaultUnit(quantity, system))})</span>}
            </th>
            {values.map((value, i) => (
              <td key={i} className="whitespace-nowrap py-2 pl-2 sm:pl-3 text-right font-medium text-ink">
                {quantity === 'text' ? value : formatQuantity(value, defaultUnit(quantity, system), quantity)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Everything a calculation found, drawn from its Result object alone
export default function ResultPanel({ result, system }) {
  const primary = result.outputs.find((output) => output.primary)
  const secondary = result.outputs.filter((output) => !output.primary && !output.values)
  const compared = result.outputs.filter((output) => output.values)

  return (
    <div className="rounded-lg border border-line bg-panel p-4 font-sans tabular-nums">
      <p className="text-[14px] text-sub">{primary.name}</p>
      <p aria-live="polite" className="text-[28px] font-medium leading-tight text-ink">
        <Value value={primary.value} quantity={primary.quantity} system={system} />
      </p>
      {result.columns && <Comparison columns={result.columns} outputs={compared} system={system} />}
      <dl
        className={`divide-y divide-dashed divide-dash ${result.columns ? '' : 'mt-3 border-t border-dashed border-dash'}`}
      >
        {secondary.map((output) => (
          <div key={output.name} className="flex items-baseline justify-between gap-4 py-2 text-[14px]">
            <dt className="text-text">{output.name}</dt>
            <dd className="whitespace-nowrap text-right font-medium text-ink">
              <Value value={output.value} quantity={output.quantity} system={system} />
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
