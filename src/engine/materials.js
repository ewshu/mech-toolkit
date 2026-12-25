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
// `yieldBasis` ("minimum" or "typical") and `yieldAppliesTo` must be shown beside it.
// `verified` stays false until the owner has checked the values; see VERIFY.md.
export const materials = data.materials.map((entry) => {
  const material = {
    id: entry.id,
    name: entry.name,
    note: entry.note,
    verified: entry.verified,
    yieldBasis: entry.yield?.basis ?? null,
    yieldAppliesTo: entry.yield?.appliesTo ?? null,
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

// True while E and yield still hold this material's values, allowing for rounding in the fields
export function matchesMaterial(material, { E, Sy }) {
  const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * 1e-4
  return close(E, material.E) && (material.yield === null ? Sy === undefined : close(Sy, material.yield))
}
