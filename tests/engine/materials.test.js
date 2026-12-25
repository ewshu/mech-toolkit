import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import data from '@/engine/data/materials.json'
import { materialProperties, materials } from '@/engine/materials'

const verifyList = readFileSync('VERIFY.md', 'utf8').replaceAll('\r\n', '\n')
const find = (id) => materials.find((material) => material.id === id)

const names = { E: 'E', G: 'G', nu: 'ν', alpha: 'α', density: 'Density', yield: 'Yield' }
const unitText = {
  'ppm/K': '× 10⁻⁶/K',
  'ppm/degF': '× 10⁻⁶/°F',
  'g/cm^3': 'g/cm³',
  'lb/in^3': 'lb/in³',
}

// The text after the checkbox in VERIFY.md
function verifyLine(key, property) {
  const { title, url } = data.sources[property.source]
  const unit = property.unit && ` ${unitText[property.unit] ?? property.unit}`
  const detail = key === 'yield' ? `${property.basis}: ${property.appliesTo}` : property.range
  const where = property.where ? `, ${property.where}` : ''
  return `${names[key]}: ${property.value}${unit}${detail ? ` (${detail})` : ''}. ${url ? `[${title}](${url})` : title}${where}`
}

test('ids are unique', () => {
  expect(new Set(materials.map(({ id }) => id)).size).toBe(materials.length)
})

test('values are converted to SI', () => {
  expect(find('1018-cd').E).toBeCloseTo(200e9, 0)
  // 14,000 ksi × 6.894757 MPa = 96.53 GPa; 11.4 per °F × 1.8 = 20.52 per K
  expect(find('c360-h02').E / 1e9).toBeCloseTo(96.53, 2)
  expect(find('c360-h02').alpha * 1e6).toBeCloseTo(20.52, 6)
  // 66 ksi × 6.894757 = 455.05 MPa
  expect(find('7075-t6').yield / 1e6).toBeCloseTo(455.05, 2)
  expect(find('7075-t6').yieldBasis).toBe('minimum')
})

test('music wire has no single yield', () => {
  expect(find('music-wire')).toMatchObject({ yield: null, yieldBasis: null, yieldAppliesTo: null })
})

describe.each(data.materials.map((entry) => [entry.id, entry]))('%s', (id, entry) => {
  const listed = Object.keys(materialProperties).filter((key) => entry[key])

  test('names a source for every value', () => {
    for (const key of Object.keys(materialProperties)) expect(entry).toHaveProperty(key)
    for (const key of listed) expect(data.sources).toHaveProperty(entry[key].source)
  })

  test('says whether the yield is a minimum or typical, and for what', () => {
    if (!entry.yield) return
    expect(['minimum', 'typical']).toContain(entry.yield.basis)
    expect(entry.yield.appliesTo).toBeTruthy()
  })

  // Catches typing and unit slips: E = 2G(1 + ν) for an isotropic material. Published values are
  // rounded, so allow 5%.
  test('elastic constants agree with each other', () => {
    const { E, G, nu } = find(id)
    expect(Math.abs(E / (2 * G * (1 + nu)) - 1)).toBeLessThan(0.05)
  })

  test('matches VERIFY.md, and is verified only when every box is ticked', () => {
    const section = verifyList.split(`### ${entry.name}\n`)[1]?.split('\n### ')[0] ?? ''
    const lines = section.split('\n').filter((line) => line.startsWith('- ['))
    expect(lines.map((line) => line.slice(6))).toEqual(listed.map((key) => verifyLine(key, entry[key])))
    expect(entry.verified).toBe(lines.every((line) => line.startsWith('- [x]')))
  })
})
