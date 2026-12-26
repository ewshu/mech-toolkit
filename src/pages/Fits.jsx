import Calculator from '@/components/Calculator'
import ChoiceRow from '@/components/ChoiceRow'
import Field from '@/components/Field'
import MaterialPicker from '@/components/MaterialPicker'
import Section from '@/components/Section'
import SelectField from '@/components/SelectField'
import ToleranceZones from '@/components/ToleranceZones'
import { fitFields, holeGrades, shaftGrades, shaftLetters, solveFit, tabulatedGrades, validateFit } from '@/engine/fits'
import { formatQuantity } from '@/engine/format'
import { matchesMaterial, materials } from '@/engine/materials'
import { fieldFromSI, readInputs } from '@/lib/calculatorState'
import { calculators } from '@/lib/tools'
import { useCalculatorState } from '@/lib/useCalculatorState'

const { title } = calculators.find(({ path }) => path === '/solver/fits')
const startHole = materials.find(({ id }) => id === '6061-t6')
const startShaft = materials.find(({ id }) => id === '1018-cd')
const materialIds = ['', ...materials.map(({ id }) => id)]
const holeClasses = holeGrades.map((grade) => `H${grade}`)

const spec = {
  choices: {
    hole: { default: 'H7', options: holeClasses },
    letter: { default: 'g', options: shaftLetters },
    grade: { default: '6', options: shaftGrades.map(String) },
    temp: { default: 'off', options: ['off', 'on'] },
    holeMat: { default: startHole.id, options: materialIds },
    shaftMat: { default: startShaft.id, options: materialIds },
  },
  fields: {
    d: { label: 'Nominal size', quantity: 'nominalSize', default: { text: '25', unit: 'mm' }, hint: 'In mm, up to 500.' },
    T: { label: 'Operating temperature, T', quantity: 'temperature', default: { text: '80', unit: 'degC' } },
    alphaHole: { label: 'Expansion coefficient, α hole', quantity: 'expansion', default: fieldFromSI(startHole.alpha, 'ppm/K', 'expansion') },
    alphaShaft: { label: 'Expansion coefficient, α shaft', quantity: 'expansion', default: fieldFromSI(startShaft.alpha, 'ppm/K', 'expansion') },
  },
  visibleFields: fitFields,
}

// The grades are numbers in the engine and text in the link
const forEngine = (inputs) => ({ ...inputs, hole: Number(inputs.hole.slice(1)), grade: Number(inputs.grade) })
const validate = (inputs) => validateFit(forEngine(inputs))

export default function Fits() {
  const state = useCalculatorState(spec)
  const { choices, fields, system, update, setChoice } = state
  const { inputs, errors } = readInputs(spec, state, validate)
  const heated = choices.temp === 'on'
  const grades = tabulatedGrades(choices.letter, inputs.d)

  // Once a coefficient is edited, it is no longer that material's
  const pickedIn = (choice, alpha) => {
    const picked = heated && materials.find(({ id }) => id === choices[choice])
    return picked && matchesMaterial(picked, { alpha }) ? picked : null
  }
  const holeMaterial = pickedIn('holeMat', inputs.alphaHole)
  const shaftMaterial = pickedIn('shaftMat', inputs.alphaShaft)

  const pickMaterial = (choice, key) => (next) =>
    next
      ? update({ choices: { [choice]: next.id }, fields: { [key]: fieldFromSI(next.alpha, fields[key].unit, 'expansion') } })
      : setChoice(choice, '')

  // Not every letter has every grade, so move to the closest one it has
  const pickLetter = (letter) => {
    const grade = Number(choices.grade)
    const available = tabulatedGrades(letter, inputs.d)
    const closest = Math.min(Math.max(grade, available[0]), available.at(-1))
    update({ choices: { letter, grade: String(closest) } })
  }

  const field = (key) => <Field key={key} name={key} spec={spec} state={state} error={errors[key]} />

  return (
    <Calculator
      title={title}
      state={state}
      errors={errors}
      solve={() => solveFit({ ...forEngine(inputs), holeMaterial, shaftMaterial })}
      drawing={(result) => (
        <Section title="Tolerance zones">
          <ToleranceZones diagram={result.diagram} system={system} />
        </Section>
      )}
    >
      <Field
        name="d"
        spec={spec}
        state={state}
        error={errors.d}
        equivalent={system === 'imperial' && !errors.d ? `= ${formatQuantity(inputs.d, 'in', 'limitOfSize')} in` : undefined}
      />
      <SelectField
        label="Hole"
        options={holeClasses.map((value) => ({ value, label: value }))}
        value={choices.hole}
        onChange={(value) => setChoice('hole', value)}
      />
      <div className="grid grid-cols-2 items-start gap-2">
        <SelectField
          label="Shaft letter"
          options={shaftLetters.map((value) => ({ value, label: value }))}
          value={choices.letter}
          onChange={pickLetter}
        />
        <SelectField
          label="Shaft grade"
          options={shaftGrades.map((grade) => ({ value: String(grade), label: String(grade), disabled: !grades.includes(grade) }))}
          value={choices.grade}
          onChange={(value) => setChoice('grade', value)}
          error={errors.grade}
        />
      </div>
      <ChoiceRow
        label="Fit at temperature"
        options={[
          { value: 'off', label: 'Off' },
          { value: 'on', label: 'On' },
        ]}
        value={choices.temp}
        onChange={(value) => setChoice('temp', value)}
      />
      {heated && (
        <>
          {field('T')}
          <div className="pt-3">
            <MaterialPicker
              label="Hole material"
              material={holeMaterial}
              system={system}
              shows={['alpha']}
              onPick={pickMaterial('holeMat', 'alphaHole')}
            />
          </div>
          {field('alphaHole')}
          <div className="pt-3">
            <MaterialPicker
              label="Shaft material"
              material={shaftMaterial}
              system={system}
              shows={['alpha']}
              onPick={pickMaterial('shaftMat', 'alphaShaft')}
            />
          </div>
          {field('alphaShaft')}
        </>
      )}
    </Calculator>
  )
}
