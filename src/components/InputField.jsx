import { useId } from 'react'
import UnitSelect from '@/components/UnitSelect'
import { quantities } from '@/engine/units'

// One number with its unit. `field` is { text, unit }, and `error` shows under it. `equivalent` is the same value in
// another unit, as read-only text, for a quantity with only one unit to choose.
export default function InputField({ label, field, quantity, error, hint, equivalent, onText, onUnit }) {
  const id = useId()
  const hasUnits = quantities[quantity].units.length > 1
  const message = error || hint

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_80px_88px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_104px_88px]">
        <label htmlFor={id} className="text-[14px] leading-tight text-text">
          {label}
        </label>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={field.text}
          onChange={(event) => onText(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={[message && `${id}-message`, equivalent && `${id}-equivalent`].filter(Boolean).join(' ') || undefined}
          className="field text-right"
        />
        {hasUnits && <UnitSelect quantity={quantity} value={field.unit} onChange={onUnit} label={`Unit for ${label}`} />}
        {equivalent && (
          <span id={`${id}-equivalent`} className="font-sans text-[13px] tabular-nums text-sub">
            {equivalent}
          </span>
        )}
      </div>
      {message && (
        <p id={`${id}-message`} className={`mt-1 font-sans text-[13px] ${error ? 'text-warn' : 'text-sub'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
