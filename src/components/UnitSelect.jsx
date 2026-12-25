import { quantities, unitLabel } from '@/engine/units'

export default function UnitSelect({ quantity, value, onChange, label }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="field text-sub">
      {quantities[quantity].units.map((unit) => (
        <option key={unit} value={unit}>
          {unitLabel(unit)}
        </option>
      ))}
    </select>
  )
}
