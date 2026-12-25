import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import MaterialPicker from '@/components/MaterialPicker'
import { matchesMaterial, materials } from '@/engine/materials'
import { solveThermal, thermalFields, validateThermal } from '@/engine/thermal'
import { fieldFromSI, readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/thermal')
const start = materials.find(({ id }) => id === '6061-t6')
const start2 = materials.find(({ id }) => id === '1018-cd')
const materialIds = ['', ...materials.map(({ id }) => id)]

const spec = {
  choices: {
    mode: { default: 'free', options: ['free', 'constrained', 'mismatch'] },
    mat: { default: start.id, options: materialIds },
    mat2: { default: start2.id, options: materialIds },
  },
  fields: {
    L: { label: 'Length, L', quantity: 'length', default: { text: '500', unit: 'mm' } },
    alpha: { label: 'Expansion coefficient, α', quantity: 'expansion', default: fieldFromSI(start.alpha, 'ppm/K', 'expansion') },
    alpha2: { label: 'Expansion coefficient, α₂', quantity: 'expansion', default: fieldFromSI(start2.alpha, 'ppm/K', 'expansion') },
    E: { label: 'Modulus of elasticity, E', quantity: 'modulus', default: fieldFromSI(start.E, 'GPa', 'modulus') },
    Sy: { label: 'Yield strength (optional)', quantity: 'stress', default: fieldFromSI(start.yield, 'MPa', 'stress') },
    dT: {
      label: 'Temperature change, ΔT',
      quantity: 'temperatureDelta',
      default: { text: '60', unit: 'degC' },
      hint: 'Use a negative number for cooling.',
    },
  },
  visibleFields: thermalFields,
  optional: ['Sy'],
}

export default function Thermal() {
  const state = useCalculatorState(spec)
  const { choices, fields, system, update, setChoice } = state
  const { inputs, errors } = readInputs(spec, state, validateThermal)
  const constrained = choices.mode === 'constrained'
  const mismatch = choices.mode === 'mismatch'

  // Once a property is edited, the numbers are no longer that material's
  const pickedIn = (choice, values) => {
    const picked = materials.find(({ id }) => id === choices[choice])
    return picked && matchesMaterial(picked, values) ? picked : null
  }
  const { alpha, alpha2, E, Sy } = inputs
  const material = pickedIn('mat', constrained ? { alpha, E, Sy } : { alpha })
  const material2 = mismatch ? pickedIn('mat2', { alpha: alpha2 }) : null

  const pickMaterial = (next) => {
    if (!next) return setChoice('mat', '')
    return update({
      choices: { mat: next.id },
      fields: {
        alpha: fieldFromSI(next.alpha, fields.alpha.unit, 'expansion'),
        E: fieldFromSI(next.E, fields.E.unit, 'modulus'),
        Sy: next.yield === null ? { ...fields.Sy, text: '' } : fieldFromSI(next.yield, fields.Sy.unit, 'stress'),
      },
    })
  }

  const pickMaterial2 = (next) => {
    if (!next) return setChoice('mat2', '')
    return update({
      choices: { mat2: next.id },
      fields: { alpha2: fieldFromSI(next.alpha, fields.alpha2.unit, 'expansion') },
    })
  }

  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />

  return (
    <Calculator title={title} state={state} errors={errors} solve={() => solveThermal({ ...inputs, material, material2 })}>
      <ChoiceRow
        label="Mode"
        options={[
          { value: 'free', label: 'Free' },
          { value: 'constrained', label: 'Constrained' },
          { value: 'mismatch', label: 'Two materials' },
        ]}
        value={choices.mode}
        onChange={(value) => setChoice('mode', value)}
      />
      {!constrained && field('L')}
      {field('dT')}
      <div className="pt-3">
        <MaterialPicker
          label={mismatch ? 'Part 1 material' : 'Material'}
          material={material}
          system={system}
          shows={constrained ? ['alpha', 'yield'] : ['alpha']}
          onPick={pickMaterial}
        />
      </div>
      {field('alpha')}
      {constrained && [field('E'), field('Sy')]}
      {mismatch && (
        <>
          <div className="pt-3">
            <MaterialPicker
              label="Part 2 material"
              material={material2}
              system={system}
              shows={['alpha']}
              onPick={pickMaterial2}
            />
          </div>
          {field('alpha2')}
        </>
      )}
    </Calculator>
  )
}
