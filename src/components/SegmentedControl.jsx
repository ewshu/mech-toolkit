import { useId } from 'react'
import { cn } from '@/lib/utils'

// Radio buttons drawn as one pill, so arrow keys and screen readers work as they do for any radio group.
// `options` is [{ value, label }].
export default function SegmentedControl({ label, options, value, onChange, className }) {
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex rounded-full border border-btnb p-px', className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'relative cursor-pointer rounded-full px-[10px] py-[3px] text-[12px] leading-[18px] text-sub transition-colors',
            'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
            option.value === value ? 'bg-pillbg text-pillfg' : 'hover:text-ink',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
