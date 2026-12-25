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

export function boltLines({ sources, classes, coarsePitches, nutFactors }) {
  return {
    'Proof strengths': classes.flatMap((entry) => {
      const unit = entry.thread === 'metric' ? 'mm' : 'in'
      return entry.proof.map(({ upTo, value }, i) => {
        const from = i === 0 ? entry.smallest : `over ${entry.proof[i - 1].upTo}`
        return `${entry.name}, ${from} to ${upTo} ${unit}: ${value} ${entry.unit}. ${cite(sources, entry)}`
      })
    }),
    'Coarse pitches': coarsePitches.sizes.map(({ d, p }) => `M${d}: ${p} mm. ${cite(sources, coarsePitches)}`),
    'Nut factors': nutFactors.map((entry) => `K = ${entry.K}: ${entry.condition}. ${cite(sources, entry)}`),
  }
}

export function bearingLines({ source, reliability }) {
  return { 'Reliability factors, a₁': reliability.map(({ percent, a1 }) => `${percent}%: ${a1}. ${link(source)}`) }
}
