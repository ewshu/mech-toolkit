import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import SelectField from '@/components/SelectField'
import { formatNumber } from '@/engine/format'
import {
  allowableFraction, solveSpring, springEnds, springFields, springSupports, validateSpring, wireModuli, wireName,
} from '@/engine/springs'
import { defaultUnit, fromSI, unitLabel } from '@/engine/units'
import { readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/springs')

const spec = {
  choices: {
    size: { default: 'mean', options: ['mean', 'outer'] },
    end: { default: 'squared-ground', options: Object.keys(springEnds) },
    coils: { default: 'active', options: ['active', 'total'] },
    shear: { default: 'table', options: ['table', 'manual'] },
    support: { default: 'flat', options: Object.keys(springSupports) },
    drive: { default: 'force', options: ['force', 'deflection'] },
  },
  fields: {
    d: { label: 'Wire diameter, d', quantity: 'length', default: { text: '2', unit: 'mm' } },
    D: { label: 'Mean diameter, D', quantity: 'length', default: { text: '20', unit: 'mm' } },
    OD: { label: 'Outer diameter, OD', quantity: 'length', default: { text: '22', unit: 'mm' } },
    Na: { label: 'Active coils, Na', quantity: 'number', default: { text: '10', unit: '' } },
    Nt: { label: 'Total coils, Nt', quantity: 'number', default: { text: '12', unit: '' } },
    L0: { label: 'Free length, L0', quantity: 'length', default: { text: '45', unit: 'mm' } },
    G: { label: 'Shear modulus, G', quantity: 'modulus', default: { text: '81', unit: 'GPa' } },
    fraction: {
      label: 'Allowable stress, Ssy/Sut',
      quantity: 'number',
      default: { text: String(allowableFraction), unit: '' },
      hint: `${allowableFraction} is for static load, with the set not removed.`,
    },
    F: { label: 'Load, F', quantity: 'force', default: { text: '20', unit: 'N' } },
    y: { label: 'Deflection, y', quantity: 'length', default: { text: '10', unit: 'mm' } },
  },
  visibleFields: springFields,
}

const options = (entries) => Object.values(entries).map(({ id, name }) => ({ value: id, label: name }))

export default function Springs() {
  const state = useCalculatorState(spec)
  const { choices, system, setChoice } = state
  const { inputs, errors } = readInputs(spec, state, validateSpring)
  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />
  const choice = (key, label, names) => (
    <ChoiceRow
      label={label}
      options={Object.entries(names).map(([value, name]) => ({ value, label: name }))}
      value={choices[key]}
      onChange={(value) => setChoice(key, value)}
    />
  )

  const moduli = inputs.d > 0 ? wireModuli(inputs.d) : null
  const unit = defaultUnit('modulus', system)
  const show = (value) => `${formatNumber(fromSI(value, unit, 'modulus'))} ${unitLabel(unit)}`

  return (
    <Calculator title={title} state={state} errors={errors} solve={() => solveSpring(inputs)}>
      <p className="font-sans text-[14px] text-text">Wire: {wireName}</p>
      {field('d')}
      {choice('size', 'Coil diameter', { mean: 'Mean', outer: 'Outer' })}
      {field(choices.size === 'outer' ? 'OD' : 'D')}
      <SelectField label="End type" options={options(springEnds)} value={choices.end} onChange={(value) => setChoice('end', value)} />
      {choice('coils', 'Coils', { active: 'Active', total: 'Total' })}
      {field(choices.coils === 'total' ? 'Nt' : 'Na')}
      {field('L0')}
      {choice('shear', 'Shear modulus', { table: 'From wire size', manual: 'Enter' })}
      {choices.shear === 'manual' && field('G')}
      {moduli && (
        <p className="font-sans text-[13px] text-sub">
          Listed for this wire: G {show(moduli.G)}, E {show(moduli.E)}.
        </p>
      )}
      {field('fraction')}
      <SelectField
        label="End supports, for buckling"
        options={Object.values(springSupports).map(({ id, name, alpha }) => ({ value: id, label: `${name} (α = ${alpha})` }))}
        value={choices.support}
        onChange={(value) => setChoice('support', value)}
      />
      {choice('drive', 'Find the stress at a', { force: 'Load', deflection: 'Deflection' })}
      {field(choices.drive === 'force' ? 'F' : 'y')}
    </Calculator>
  )
}
