import { describe, expect, test } from 'vitest'
import data from '@/engine/data/materials.json'
import { matchesMaterial, materialProperties, materials } from '@/engine/materials'
import { verifySection } from '../verifySection'
import { materialLines } from '../verifyLines'

const find = (id) => materials.find((material) => material.id === id)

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

test('C360 is rod up to 1 in, per ASTM B16', () => {
  expect(find('c360-h02').yield / 1e6).toBeCloseTo(172.37, 2) // 25 × 6.894757
  expect(find('c360-h02').yieldBasis).toBe('minimum')
})

test('every source is used, and Shigley only for the 1018 yield', () => {
  const used = new Set(data.materials.flatMap((entry) => Object.keys(materialProperties).map((key) => entry[key]?.source)))
  expect(Object.keys(data.sources).filter((id) => !used.has(id))).toEqual([])
  const fromShigley = data.materials.flatMap((entry) => Object.keys(materialProperties).filter((key) => entry[key]?.source === 'shigley').map((key) => `${entry.id} ${key}`))
  expect(fromShigley).toEqual(['1018-cd yield'])
})

test('a material is matched on the values given, within field rounding', () => {
  const steel = find('1018-cd')
  expect(matchesMaterial(steel, { E: 200e9, Sy: 370e6 })).toBe(true)
  expect(matchesMaterial(steel, { alpha: steel.alpha * 1.00001 })).toBe(true)
  expect(matchesMaterial(steel, { E: 200e9, Sy: 380e6 })).toBe(false)
  expect(matchesMaterial(steel, { E: 200e9, Sy: undefined })).toBe(false)
  expect(matchesMaterial(find('music-wire'), { E: 210e9, Sy: undefined })).toBe(true)
})

describe.each(data.materials.map((entry) => [entry.id, entry]))('%s', (id, entry) => {
  const listed = Object.keys(materialProperties).filter((key) => entry[key])

  test('names a source for every value', () => {
    for (const key of Object.keys(materialProperties)) expect(entry).toHaveProperty(key)
    for (const key of listed) expect(data.sources).toHaveProperty(entry[key].source)
  })

  test('says whether the yield is a minimum or typical, and for what', () => {
    if (!entry.yield) return
    expect(['minimum', 'estimated minimum', 'typical']).toContain(entry.yield.basis)
    expect(entry.yield.appliesTo).toBeTruthy()
  })

  // Catches typing and unit slips: E = 2G(1 + ν) for an isotropic material. Published values are
  // rounded, so allow 5%.
  test('elastic constants agree with each other', () => {
    const { E, G, nu } = find(id)
    expect(Math.abs(E / (2 * G * (1 + nu)) - 1)).toBeLessThan(0.05)
  })

  test('matches VERIFY.md, and is verified only when every box is ticked', () => {
    const { lines, ticked } = verifySection(entry.name)
    expect(lines).toEqual(materialLines(entry, data.sources))
    expect(entry.verified).toBe(ticked)
  })
})
