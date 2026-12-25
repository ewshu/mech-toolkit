import SelectField from '@/components/SelectField'
import { formatNumber } from '@/engine/format'
import { materials } from '@/engine/materials'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'

function valueText(value, quantity, system) {
  const unit = defaultUnit(quantity, system)
  return `${formatNumber(fromSI(value, unit, quantity))} ${unitLabel(unit)}`
}

function yieldText(material, system) {
  if (material.yield === null) return 'not listed'
  return `${valueText(material.yield, 'stress', system)} ${material.yieldBasis}`
}

const alphaText = (material, system) => valueText(material.alpha, 'expansion', system)

// `material` is null when the properties have been typed in. Picking "Custom" keeps the current numbers.
// `shows` lists what the calculator uses, "yield" and "alpha". The list itself shows the first one.
export default function MaterialPicker({ label = 'Material', material, system, shows = ['yield'], onPick }) {
  const inList = (entry) =>
    shows[0] === 'alpha' ? `expansion ${alphaText(entry, system)}` : `yield ${yieldText(entry, system)}`
  const options = [
    { value: '', label: 'Custom' },
    ...materials.map((entry) => ({ value: entry.id, label: `${entry.name} (${inList(entry)})` })),
  ]

  return (
    <SelectField
      label={label}
      options={options}
      value={material?.id ?? ''}
      onChange={(id) => onPick(materials.find((entry) => entry.id === id) ?? null)}
    >
      {material && (
        <p className="mt-1 font-sans text-[13px] text-sub">
          {/* Repeated here because the box above cuts off long names */}
          {shows.includes('alpha') && `Expansion: ${alphaText(material, system)}${material.alphaRange ? `, ${material.alphaRange}` : ''}. `}
          {shows.includes('yield') &&
            material.yieldBasis &&
            `Yield: ${yieldText(material, system)}, for ${material.yieldAppliesTo}. `}
          {shows.includes('yield') &&
            material.tensile &&
            `Tensile: ${valueText(material.tensile.min, 'stress', system)} to ${valueText(material.tensile.max, 'stress', system)}. `}
          {material.note}
        </p>
      )}
    </SelectField>
  )
}
