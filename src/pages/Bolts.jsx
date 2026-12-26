import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import SelectField from '@/components/SelectField'
import { boltClasses, boltFields, metricSizes, nutFactors, preloadFractions, solveBolt, validateBolt } from '@/engine/bolts'
import { readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/bolts')

const classesFor = (thread) => boltClasses.filter((entry) => entry.thread === thread)
const ids = (entries) => [...entries.map(({ id }) => id), 'other']
const options = (entries, other) => [
  ...entries.map(({ id, name }) => ({ value: id, label: name })),
  { value: 'other', label: other },
]

const spec = {
  choices: {
    thread: { default: 'metric', options: ['metric', 'unified'] },
    size: { default: 'M10', options: ids(metricSizes) },
    metricClass: { default: '10.9', options: ids(classesFor('metric')) },
    unifiedGrade: { default: 'sae5', options: ids(classesFor('unified')) },
    load: { default: 'none', options: ['none', 'external'] },
  },
  fields: {
    d: { label: 'Diameter, d', quantity: 'length', default: { text: '10', unit: 'mm' } },
    p: { label: 'Pitch, p', quantity: 'length', default: { text: '1.25', unit: 'mm' } },
    du: { label: 'Diameter, d', quantity: 'length', default: { text: '0.5', unit: 'in' } },
    tpi: { label: 'Threads per inch, n', quantity: 'number', default: { text: '13', unit: '' } },
    Sp: { label: 'Proof strength, Sp', quantity: 'stress', default: { text: '600', unit: 'MPa' } },
    fraction: {
      label: 'Preload fraction of proof load',
      quantity: 'number',
      default: { text: '0.75', unit: '' },
      hint: `${preloadFractions.map(({ value, use }) => `${value} for ${use}`).join(', ')}.`,
    },
    K: { label: 'Nut factor, K', quantity: 'number', default: { text: '0.2', unit: '' } },
    dK: { label: 'Nut factor variation, ±', quantity: 'number', default: { text: '0.05', unit: '' } },
    P: { label: 'External tensile load, P', quantity: 'force', default: { text: '10', unit: 'kN' } },
    C: {
      label: 'Joint constant, C',
      quantity: 'number',
      default: { text: '', unit: '' },
      hint: 'Bolt stiffness divided by bolt plus joint stiffness, between 0 and 1.',
    },
  },
  visibleFields: boltFields,
}

export default function Bolts() {
  const state = useCalculatorState(spec)
  const { choices, setChoice, setText } = state
  const { inputs, errors } = readInputs(spec, state, validateBolt)
  const metric = choices.thread === 'metric'
  const classChoice = metric ? 'metricClass' : 'unifiedGrade'
  const surface = nutFactors.find(({ K }) => K === inputs.K)
  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />

  return (
    <Calculator title={title} state={state} errors={errors} solve={() => solveBolt(inputs)}>
      <ChoiceRow
        label="Thread"
        options={[
          { value: 'metric', label: 'Metric' },
          { value: 'unified', label: 'Unified' },
        ]}
        value={choices.thread}
        onChange={(value) => setChoice('thread', value)}
      />
      {metric && (
        <SelectField
          label="Size"
          options={options(metricSizes, 'Other size or fine pitch')}
          value={choices.size}
          onChange={(value) => setChoice('size', value)}
        />
      )}
      {(metric ? (choices.size === 'other' ? ['d', 'p'] : []) : ['du', 'tpi']).map(field)}
      <SelectField
        label={metric ? 'Property class' : 'Grade'}
        options={options(classesFor(choices.thread), 'Other')}
        value={choices[classChoice]}
        onChange={(value) => setChoice(classChoice, value)}
      />
      {choices[classChoice] === 'other' && field('Sp')}
      <div className="space-y-3 pt-3">
        {field('fraction')}
        <SelectField
          label="Bolt surface"
          options={[
            ...(surface ? [] : [{ value: '', label: 'Custom nut factor' }]),
            ...nutFactors.map(({ K, condition }) => ({ value: String(K), label: `${condition} (K = ${K})` })),
          ]}
          value={surface ? String(surface.K) : ''}
          onChange={(value) => setText('K', value)}
        >
          {surface && <p className="mt-1 font-sans text-[13px] text-sub">Source: {surface.source}</p>}
        </SelectField>
        {field('K')}
        {field('dK')}
      </div>
      <ChoiceRow
        label="External load"
        options={[
          { value: 'none', label: 'None' },
          { value: 'external', label: 'Tension' },
        ]}
        value={choices.load}
        onChange={(value) => setChoice('load', value)}
      />
      {choices.load === 'external' && ['P', 'C'].map(field)}
    </Calculator>
  )
}
