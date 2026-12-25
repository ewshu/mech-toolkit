import BeamCurve from '@/components/BeamCurve'
import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import MaterialPicker from '@/components/MaterialPicker'
import Section from '@/components/Section'
import SelectField from '@/components/SelectField'
import { beamCases, beamFields, beamSections, solveBeam, validateBeam } from '@/engine/beams'
import { matchesMaterial, materials } from '@/engine/materials'
import { fieldFromSI, readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/beam')
const startMaterial = materials.find(({ id }) => id === '1018-cd')

const spec = {
  choices: {
    case: { default: 'ss-center', options: Object.keys(beamCases) },
    section: { default: 'rect', options: Object.keys(beamSections) },
    mat: { default: startMaterial.id, options: ['', ...materials.map(({ id }) => id)] },
    limit: { default: 'ratio', options: ['ratio', 'absolute'] },
  },
  fields: {
    L: { label: 'Span, L', quantity: 'length', default: { text: '1000', unit: 'mm' } },
    P: { label: 'Point load, P', quantity: 'force', default: { text: '1000', unit: 'N' } },
    w: { label: 'Uniform load, w', quantity: 'lineLoad', default: { text: '1000', unit: 'N/m' } },
    b: { label: 'Width, b', quantity: 'length', default: { text: '20', unit: 'mm' } },
    h: { label: 'Height, h (load direction)', quantity: 'length', default: { text: '40', unit: 'mm' } },
    d: { label: 'Diameter, d', quantity: 'length', default: { text: '30', unit: 'mm' } },
    do: { label: 'Outer diameter', quantity: 'length', default: { text: '40', unit: 'mm' } },
    di: { label: 'Inner diameter', quantity: 'length', default: { text: '30', unit: 'mm' } },
    t: { label: 'Wall thickness, t', quantity: 'length', default: { text: '2', unit: 'mm' } },
    E: { label: 'Modulus of elasticity, E', quantity: 'modulus', default: fieldFromSI(startMaterial.E, 'GPa', 'modulus') },
    Sy: { label: 'Yield strength (optional)', quantity: 'stress', default: fieldFromSI(startMaterial.yield, 'MPa', 'stress') },
    SF: { label: 'Target safety factor', quantity: 'number', default: { text: '2', unit: '' } },
    ratio: { label: 'Span divided by', quantity: 'number', default: { text: '360', unit: '' } },
    dmax: { label: 'Allowable deflection', quantity: 'length', default: { text: '3', unit: 'mm' } },
  },
  visibleFields: beamFields,
  optional: ['Sy'],
}

const options = (entries) => Object.entries(entries).map(([value, { name }]) => ({ value, label: name }))

export default function Beam() {
  const state = useCalculatorState(spec)
  const { choices, fields, system, update, setChoice } = state
  const { inputs, errors } = readInputs(spec, state, validateBeam)

  // Once E or yield is edited, the numbers are no longer that material's
  const picked = materials.find(({ id }) => id === choices.mat)
  const material = picked && matchesMaterial(picked, { E: inputs.E, Sy: inputs.Sy }) ? picked : null

  const pickMaterial = (next) => {
    if (!next) return setChoice('mat', '')
    return update({
      choices: { mat: next.id },
      fields: {
        E: fieldFromSI(next.E, fields.E.unit, 'modulus'),
        Sy: next.yield === null ? { ...fields.Sy, text: '' } : fieldFromSI(next.yield, fields.Sy.unit, 'stress'),
      },
    })
  }

  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />

  return (
    <Calculator
      title={title}
      state={state}
      errors={errors}
      solve={() => solveBeam({ ...inputs, material })}
      drawing={(result) => (
        <Section title="Deflected shape">
          <BeamCurve diagram={result.diagram} system={system} />
        </Section>
      )}
    >
      <SelectField
        label="Load case"
        options={options(beamCases)}
        value={choices.case}
        onChange={(value) => setChoice('case', value)}
      />
      {field('L')}
      {field(beamCases[choices.case].load)}
      <div className="pt-3">
        <SelectField
          label="Cross section"
          options={options(beamSections)}
          value={choices.section}
          onChange={(value) => setChoice('section', value)}
        />
      </div>
      {beamSections[choices.section].dimensions.map(field)}
      <div className="pt-3">
        <MaterialPicker material={material} system={system} onPick={pickMaterial} />
      </div>
      {field('E')}
      {field('Sy')}
      {field('SF')}
      <ChoiceRow
        label="Deflection limit"
        options={[
          { value: 'ratio', label: 'Fraction of span' },
          { value: 'absolute', label: 'Fixed value' },
        ]}
        value={choices.limit}
        onChange={(value) => setChoice('limit', value)}
      />
      {field(choices.limit === 'ratio' ? 'ratio' : 'dmax')}
    </Calculator>
  )
}
