import { useId } from 'react'

// `options` is [{ value, label, disabled? }], and `error` shows under the list
export default function SelectField({ label, options, value, onChange, error, children }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[14px] text-text">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-message` : undefined}
        className="field normal-nums"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-message`} className="mt-1 font-sans text-[13px] text-warn">
          {error}
        </p>
      )}
      {children}
    </div>
  )
}
