import BeamCurve from '@/components/BeamCurve'
import CopyLinkButton from '@/components/CopyLinkButton'
import Equation from '@/components/Equation'
import InputField from '@/components/InputField'
import MaterialPicker from '@/components/MaterialPicker'
import Page from '@/components/Page'
import ResultPanel from '@/components/ResultPanel'
import Section from '@/components/Section'
import SegmentedControl from '@/components/SegmentedControl'
import SelectField from '@/components/SelectField'
import { beamCases, beamFields, beamSections, solveBeam, validateBeam } from '@/engine/beams'
import { matchesMaterial, materials } from '@/engine/materials'
import { toSI } from '@/engine/units'
import { fieldFromSI, readNumber } from '@/lib/calculatorState'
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
    L: { quantity: 'length', default: { text: '1000', unit: 'mm' } },
    P: { quantity: 'force', default: { text: '1000', unit: 'N' } },
    w: { quantity: 'lineLoad', default: { text: '1000', unit: 'N/m' } },
    b: { quantity: 'length', default: { text: '20', unit: 'mm' } },
    h: { quantity: 'length', default: { text: '40', unit: 'mm' } },
    d: { quantity: 'length', default: { text: '30', unit: 'mm' } },
    do: { quantity: 'length', default: { text: '40', unit: 'mm' } },
    di: { quantity: 'length', default: { text: '30', unit: 'mm' } },
    t: { quantity: 'length', default: { text: '2', unit: 'mm' } },
    E: { quantity: 'modulus', default: fieldFromSI(startMaterial.E, 'GPa', 'modulus') },
    Sy: { quantity: 'stress', default: fieldFromSI(startMaterial.yield, 'MPa', 'stress') },
    SF: { quantity: 'number', default: { text: '2', unit: '' } },
    ratio: { quantity: 'number', default: { text: '360', unit: '' } },
    dmax: { quantity: 'length', default: { text: '3', unit: 'mm' } },
  },
  visibleFields: beamFields,
}

const labels = {
  L: 'Span, L',
  P: 'Point load, P',
  w: 'Uniform load, w',
  b: 'Width, b',
  h: 'Height, h (load direction)',
  d: 'Diameter, d',
  do: 'Outer diameter',
  di: 'Inner diameter',
  t: 'Wall thickness, t',
  E: 'Modulus of elasticity, E',
  Sy: 'Yield strength (optional)',
  SF: 'Target safety factor',
  ratio: 'Span divided by',
  dmax: 'Allowable deflection',
}

const options = (entries) => Object.entries(entries).map(([value, { name }]) => ({ value, label: name }))

// The inputs in SI for the engine, and a message for each field that can't be used
function readInputs(choices, fields) {
  const inputs = { ...choices }
  const errors = {}
  for (const key of beamFields(choices)) {
    const { text, unit } = fields[key]
    if (key === 'Sy' && text.trim() === '') continue
    const value = readNumber(text)
    if (value === null) errors[key] = text.trim() === '' ? 'Enter a value' : 'Enter a number, such as 10 or 2.5'
    else inputs[key] = toSI(value, unit, spec.fields[key].quantity)
  }
  // The engine would also flag the fields that couldn't be read, so its messages go underneath
  return { inputs, errors: { ...validateBeam(inputs), ...errors } }
}

// Null when the numbers are so extreme that the answer overflows
function solve(inputs) {
  try {
    return solveBeam(inputs)
  } catch {
    return null
  }
}

export default function Beam() {
  const { choices, fields, system, unknown, update, setChoice, setText, setUnit } = useCalculatorState(spec)
  const { inputs, errors } = readInputs(choices, fields)

  // Once E or yield is edited, the numbers are no longer that material's
  const picked = materials.find(({ id }) => id === choices.mat)
  const material = picked && matchesMaterial(picked, inputs) ? picked : null
  const hasErrors = Object.keys(errors).length > 0
  const result = hasErrors ? null : solve({ ...inputs, material })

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

  const field = (key) => (
    <InputField
      key={key}
      label={labels[key]}
      field={fields[key]}
      quantity={spec.fields[key].quantity}
      error={errors[key]}
      onText={(text) => setText(key, text)}
      onUnit={(unit) => setUnit(key, unit)}
    />
  )

  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        {unknown.length > 0 && (
          <p className="pt-3 font-sans text-[14px] text-warn">
            Part of this link could not be read ({unknown.join(', ')}). The default was used instead, so check the inputs.
          </p>
        )}
        <div className="grid gap-8 pt-5 md:grid-cols-2">
          <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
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
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
              <span className="font-sans text-[14px] text-text">Deflection limit</span>
              <SegmentedControl
                label="Deflection limit"
                options={[
                  { value: 'ratio', label: 'Fraction of span' },
                  { value: 'absolute', label: 'Fixed value' },
                ]}
                value={choices.limit}
                onChange={(value) => setChoice('limit', value)}
              />
            </div>
            {field(choices.limit === 'ratio' ? 'ratio' : 'dmax')}
          </form>
          <div className="space-y-3">
            {result ? (
              <ResultPanel result={result} system={system} />
            ) : (
              <p className="rounded-lg border border-line bg-panel p-4 font-sans text-[14px] text-sub">
                {hasErrors
                  ? 'Fix the marked inputs to see the results.'
                  : 'These inputs give a number too large or too small to show. Check the values and units.'}
              </p>
            )}
            <CopyLinkButton />
          </div>
        </div>
      </Section>
      {result && (
        <>
          <Section title="Deflected shape">
            <BeamCurve diagram={result.diagram} system={system} />
          </Section>
          <Section title="Equations">
            <div className="grid gap-x-8 pt-3 sm:grid-cols-2">
              {result.equations.map((latex) => (
                <Equation key={latex} latex={latex} />
              ))}
            </div>
            {result.notes.map((note) => (
              <p key={note} className="pt-2">
                {note}
              </p>
            ))}
          </Section>
          <Section title="References">
            <ul className="space-y-1 pt-3">
              {result.references.map((reference) => (
                <li key={reference}>{reference}</li>
              ))}
            </ul>
          </Section>
        </>
      )}
    </Page>
  )
}
