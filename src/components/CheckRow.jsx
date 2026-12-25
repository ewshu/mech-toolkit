import { formatNumber } from '@/engine/format'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'

export default function CheckRow({ check, system }) {
  const unit = defaultUnit(check.quantity, system)
  const show = (value) => formatNumber(fromSI(value, unit, check.quantity))
  const color = check.pass ? 'text-beli' : 'text-warn'

  return (
    <li className="flex items-baseline gap-2 py-2 text-[14px]">
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 self-center rounded-full bg-current ${color}`} />
      <span className="min-w-0 flex-1 text-text">{check.label}</span>
      <span className="text-right text-text">
        {show(check.value)}{' '}
        <span className="text-sub">
          {unitLabel(unit)} ({check.comparison === '≥' ? 'min' : 'max'} {show(check.limit)})
        </span>
      </span>
      <span className={`w-8 text-right font-medium ${color}`}>{check.pass ? 'Pass' : 'Fail'}</span>
    </li>
  )
}
