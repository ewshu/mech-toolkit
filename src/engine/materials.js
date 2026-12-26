import data from './data/materials.json'
import { toSI } from './units.js'

// Property keys in materials.json and the quantity each one measures
export const materialProperties = {
  E: 'modulus',
  G: 'modulus',
  nu: 'number',
  alpha: 'expansion',
  density: 'density',
  yield: 'stress',
}

// Materials with every property in SI. `yield` is null where one number would mislead; otherwise
// `yieldBasis` ("minimum", "estimated minimum", or "typical") and `yieldAppliesTo` must be shown beside it.
// `tensile` is { min, max } where the source gives a range, otherwise null.
// `alphaRange` says which temperatures the expansion coefficient is a mean over, or null if not stated.
// `verified` stays false until the owner has checked the values; see VERIFY.md.
export const materials = data.materials.map((entry) => {
  const material = {
    id: entry.id,
    name: entry.name,
    note: entry.note,
    verified: entry.verified,
    yieldBasis: entry.yield?.basis ?? null,
    yieldAppliesTo: entry.yield?.appliesTo ?? null,
    alphaRange: entry.alpha?.range ?? null,
    tensile: entry.tensile
      ? { min: toSI(entry.tensile.min, entry.tensile.unit, 'stress'), max: toSI(entry.tensile.max, entry.tensile.unit, 'stress') }
      : null,
    sources: {},
  }
  for (const [key, quantity] of Object.entries(materialProperties)) {
    const property = entry[key]
    material[key] = property && toSI(property.value, property.unit, quantity)
    if (property) {
      const { title } = data.sources[property.source]
      material.sources[key] = property.where ? `${title}, ${property.where}` : title
    }
  }
  return material
})

// One warning for each different material whose values are still to be checked. Null stands for typed-in values.
export function unverifiedWarnings(...used) {
  const names = used.filter((material) => material && !material.verified).map(({ name }) => name)
  return [...new Set(names)].map((name) => `The properties listed for ${name} have not been checked against their sources yet.`)
}

// True while every value in `inputs` ({ E, Sy, alpha }, or some of them) is still this material's own,
// allowing for rounding in the fields
export function matchesMaterial(material, inputs) {
  const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * 1e-4
  return Object.entries(inputs).every(([key, value]) => {
    const listed = material[key === 'Sy' ? 'yield' : key]
    return listed === null ? value === undefined : close(value, listed)
  })
}
