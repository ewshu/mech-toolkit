// The text after each checkbox in VERIFY.md, built from the data files. Tests compare the two, so a value
// can't change in one place only.
const materialNames = { E: 'E', G: 'G', nu: 'ν', alpha: 'α', density: 'Density', yield: 'Yield', tensile: 'Tensile' }
const unitText = {
  'ppm/K': '× 10⁻⁶/K',
  'ppm/degF': '× 10⁻⁶/°F',
  'g/cm^3': 'g/cm³',
  'kg/m^3': 'kg/m³',
  'lb/in^3': 'lb/in³',
}

const link = ({ title, url }) => (url ? `[${title}](${url})` : title)
const cite = (sources, { source, where }) => `${link(sources[source])}${where ? `, ${where}` : ''}`

export function materialLines(entry, sources) {
  return Object.keys(materialNames)
    .filter((key) => entry[key])
    .map((key) => {
      const property = entry[key]
      const unit = property.unit && ` ${unitText[property.unit] ?? property.unit}`
      const detail = key === 'yield' ? `${property.basis}: ${property.appliesTo}` : property.range
      const value = key === 'tensile' ? `${property.min} to ${property.max}` : property.value
      const check = property.check ? `. ${property.check}` : ''
      return `${materialNames[key]}: ${value}${unit}${detail ? ` (${detail})` : ''}. ${cite(sources, property)}${check}`
    })
}

export function boltLines({ sources, classes, coarsePitches, preloadFractions, preloadSources, nutFactors }) {
  const crossCheck = ({ check }) => (check ? `. Cross-check: ${link(sources[check.source])}, ${check.note}` : '')
  return {
    'Proof strengths': classes.flatMap((entry) => {
      const unit = entry.thread === 'metric' ? 'mm' : 'in'
      return entry.proof.map(({ upTo, value }, i) => {
        const from = i === 0 ? entry.smallest : `over ${entry.proof[i - 1].upTo}`
        return `${entry.name}, ${from} to ${upTo} ${unit}: ${value} ${entry.unit}. ${cite(sources, entry)}${crossCheck(entry)}`
      })
    }),
    'Coarse pitches': coarsePitches.sizes.map(({ d, p }) => `M${d}: ${p} mm. ${cite(sources, coarsePitches)}`),
    // The owner supplied these two sources
    'Preload fractions': preloadFractions.map(
      ({ value, use }) => `Fi = ${value}·At·Sp for ${use}. ${preloadSources.map((entry) => cite(sources, entry)).join('; and ')}. From you.`,
    ),
    'Nut factors': nutFactors.map((entry) => `K = ${entry.K}: ${entry.condition}. ${cite(sources, entry)}`),
  }
}

export function bearingLines({ source, reliability }) {
  return { 'Reliability factors, a₁': reliability.map(({ percent, a1 }) => `${percent}%: ${a1}. ${link(source)}`) }
}

export function fitLines({ source, corrigendum, tolerances, hole, shafts }) {
  const from = (where) => `${link(source)}, ${where}`
  const range = (rows, i) => `${i === 0 ? 'Up' : `Over ${rows[i - 1].upTo}`} to ${rows[i].upTo} mm`
  const signed = (value) => `${value > 0 ? '+' : ''}${value}`.replace('-', '−')
  const correction = ({ letter, grade, over, upTo, limit, printed, corrected, where }) =>
    `${where}, ${letter}${grade}, over ${over} to ${upTo} mm: ${limit} deviation corrected ${printed === null ? '' : `from ${signed(printed)} `}to ${signed(corrected)} µm. ${corrigendum.name}.`
  const names = { es: 'upper deviation, es', ei: 'lower deviation, ei' }

  return {
    'Corrigendum items': [
      ...corrigendum.applied.map((entry) => `${correction(entry)} Applied.`),
      ...corrigendum.outsideRange.map((entry) => `${correction(entry)} Outside this calculator's range, so not applied.`),
    ],
    'Standard tolerances': tolerances.rows.map(({ values }, i, rows) => {
      const list = values.map((value, n) => `IT${tolerances.grades[n]} ${value}`).join(', ')
      return `${range(rows, i)}: ${list} µm. ${from(tolerances.where)}`
    }),
    'Fundamental deviations': [
      `Hole H: lower deviation, EI, is 0 at every size. ${from(hole.where)}`,
      ...shafts.map(({ letter, deviation, values, zeroFromGrade, where }) => {
        if (deviation === 'both') return `Shaft ${letter}: half of IT each side of zero. ${from(where)}`
        if (values.length === 1) return `Shaft ${letter}: ${names[deviation]}, is ${values[0].value} at every size. ${from(where)}`
        const list = values.map(({ upTo, value }) => `to ${upTo} mm ${signed(value)}`).join(', ')
        const zero = zeroFromGrade ? ` For grade ${zeroFromGrade} and up it is 0.` : ''
        return `Shaft ${letter}: ${names[deviation]}, in µm: ${list}.${zero} ${from(where)}`
      }),
    ],
    'Shaft grades in the tables': shafts.map(({ letter, tabulated, where }) => {
      const list = tabulated.map((row, i) => `${tabulated.length > 1 ? `${range(tabulated, i).toLowerCase()}, ` : ''}${row.from} to ${row.to}`)
      return `Shaft ${letter}: ${list.join('; ')}. ${from(where)}`
    }),
  }
}

export function springLines({ source, sources, formulas, diameter, strength, moduli, allowable, ends, buckling }) {
  // The owner supplied these values, and nobody else has opened the book
  const from = (where) => `${source.title}, ${where}. From you.`
  const times = (count, unit) => (count === 1 ? unit : `${count}${unit}`)
  return {
    'Music wire': [
      `Diameter range: ${diameter.mm.join(' to ')} mm (${diameter.in.join(' to ')} in). ${from(diameter.where)}`,
      `Tensile strength, Sut = A/d^m: m = ${strength.m}. ${from(strength.where)}`,
      ...Object.entries(strength.A).map(([unit, value]) => `Tensile strength, Sut = A/d^m: A = ${value} ${unit}. ${from(strength.where)}`),
      ...moduli.rows.flatMap(({ upTo, E, G }, i, rows) => {
        const range = upTo === null ? `over ${rows[i - 1].upTo} in` : `${i === 0 ? 'up' : `over ${rows[i - 1].upTo}`} to ${upTo} in`
        return [['E', E], ['G', G]].map(([name, value]) => `${name}, ${range}: ${value.Mpsi} Mpsi (${value.GPa} GPa). ${from(moduli.where)}`)
      }),
      `Allowable shear, Ssy: ${allowable.fraction} × Sut (${allowable.condition}). ${from(allowable.where)}`,
    ],
    'Spring formulas': formulas.map((entry) => `${entry.name}: ${entry.text}. ${cite(sources, entry)}${entry.check ? `. ${entry.check}` : ''}`),
    'Spring ends': ends.types.map(({ name, endCoils, pitchCoils, freeWires, solidCoils }) => {
      const Nt = endCoils ? `Na + ${endCoils}` : 'Na'
      const L0 = `${pitchCoils ? `p(Na + ${pitchCoils})` : 'p·Na'}${freeWires ? ` + ${times(freeWires, 'd')}` : ''}`
      const Ls = solidCoils ? `d(Nt + ${solidCoils})` : 'd·Nt'
      return `${name}: Nt = ${Nt}, L0 = ${L0}, Ls = ${Ls}. ${from(ends.where)}`
    }),
    'Spring buckling': [
      ...buckling.supports.map(({ name, alpha }) => `${name}: α = ${alpha}. ${from(buckling.where)}`),
      `Absolutely stable if L0 < ${buckling.steel.value}·D/α, for steel. ${from(buckling.steel.where)}`,
    ],
  }
}
