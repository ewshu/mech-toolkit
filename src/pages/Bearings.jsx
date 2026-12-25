import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import SelectField from '@/components/SelectField'
import { bearingFields, bearingTypes, reliabilities, solveBearing, validateBearing } from '@/engine/bearings'
import { readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/bearings')

const fromCatalog = 'From the bearing catalog, for your ratio of axial to radial load.'

const spec = {
  choices: {
    type: { default: 'ball', options: Object.keys(bearingTypes) },
    load: { default: 'direct', options: ['direct', 'combined'] },
    reliability: { default: '90', options: reliabilities.map(({ percent }) => String(percent)) },
  },
  fields: {
    C: { label: 'Dynamic load rating, C', quantity: 'force', default: { text: '30', unit: 'kN' } },
    P: { label: 'Equivalent load, P', quantity: 'force', default: { text: '3', unit: 'kN' } },
    Fr: { label: 'Radial load, Fr', quantity: 'force', default: { text: '3', unit: 'kN' } },
    Fa: { label: 'Axial load, Fa', quantity: 'force', default: { text: '1', unit: 'kN' } },
    // Left empty because a made-up factor would look like a real one
    X: { label: 'Radial factor, X', quantity: 'number', default: { text: '', unit: '' } },
    Y: { label: 'Axial factor, Y', quantity: 'number', default: { text: '', unit: '' }, hint: fromCatalog },
    n: { label: 'Speed, n', quantity: 'speed', default: { text: '1500', unit: 'rpm' } },
    h: { label: 'Required life', quantity: 'time', default: { text: '10000', unit: 'hour' } },
  },
  visibleFields: bearingFields,
}

export default function Bearings() {
  const state = useCalculatorState(spec)
  const { choices, setChoice } = state
  const { inputs, errors } = readInputs(spec, state, validateBearing)
  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />

  return (
    <Calculator
      title={title}
      state={state}
      errors={errors}
      solve={() => solveBearing({ ...inputs, reliability: Number(choices.reliability) })}
    >
      <ChoiceRow
        label="Bearing type"
        options={Object.entries(bearingTypes).map(([value, { name }]) => ({ value, label: name }))}
        value={choices.type}
        onChange={(value) => setChoice('type', value)}
      />
      {field('C')}
      <ChoiceRow
        label="Load"
        options={[
          { value: 'direct', label: 'Equivalent load' },
          { value: 'combined', label: 'Radial and axial' },
        ]}
        value={choices.load}
        onChange={(value) => setChoice('load', value)}
      />
      {(choices.load === 'combined' ? ['Fr', 'Fa', 'X', 'Y'] : ['P']).map(field)}
      <div className="space-y-3 pt-3">
        {field('n')}
        {field('h')}
        <SelectField
          label="Reliability"
          options={reliabilities.map(({ percent, a1 }) => ({ value: String(percent), label: `${percent}% (a₁ = ${a1})` }))}
          value={choices.reliability}
          onChange={(value) => setChoice('reliability', value)}
        />
      </div>
    </Calculator>
  )
}
