import { useId } from 'react'

// `options` is [{ value, label }]
export default function SelectField({ label, options, value, onChange, children }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[14px] text-text">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="field normal-nums">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {children}
    </div>
  )
}
