import SelectField from '@/components/SelectField'
import { formatNumber } from '@/engine/format'
import { materials } from '@/engine/materials'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'

function yieldText(material, system) {
  if (material.yield === null) return 'not listed'
  const unit = defaultUnit('stress', system)
  return `${formatNumber(fromSI(material.yield, unit, 'stress'))} ${unitLabel(unit)} ${material.yieldBasis}`
}

// `material` is null when the properties have been typed in. Picking "Custom" keeps the current numbers.
export default function MaterialPicker({ material, system, onPick }) {
  const options = [
    { value: '', label: 'Custom' },
    ...materials.map((entry) => ({ value: entry.id, label: `${entry.name} (yield ${yieldText(entry, system)})` })),
  ]

  return (
    <SelectField
      label="Material"
      options={options}
      value={material?.id ?? ''}
      onChange={(id) => onPick(materials.find((entry) => entry.id === id) ?? null)}
    >
      {material && (
        <p className="mt-1 font-sans text-[13px] text-sub">
          {/* Repeated here because the box above cuts off long names */}
          {material.yieldBasis && `Yield: ${yieldText(material, system)}, for ${material.yieldAppliesTo}. `}
          {material.note}
        </p>
      )}
    </SelectField>
  )
}
