import { expect, test } from 'vitest'
import { solveBearing } from '@/engine/bearings'
import { solveBeam } from '@/engine/beams'
import { solveBolt } from '@/engine/bolts'
import bearings from '@/engine/data/bearings.json'
import bolts from '@/engine/data/bolts.json'
import iso286 from '@/engine/data/iso286.json'
import springs from '@/engine/data/springs.json'
import { solveFit } from '@/engine/fits'
import { unverifiedWarnings } from '@/engine/materials'
import { solveSpring } from '@/engine/springs'
import { solveThermal } from '@/engine/thermal'

const material = { name: 'Test steel', verified: false, sources: { E: 'x' } }
const flagged = (result) => result.warnings.filter((text) => text.includes('been checked against')).length

test('every calculator says when it used data nobody has checked', () => {
  const bolt = { thread: 'metric', size: 'M10', metricClass: '10.9', unifiedGrade: 'sae5', load: 'none', fraction: 0.75, K: 0.2, dK: 0.05 }
  expect(flagged(solveBolt(bolt))).toBe(bolts.verified ? 0 : 1)
  const bearing = { type: 'ball', load: 'direct', C: 30e3, P: 3e3, n: 157, h: 3.6e7 }
  expect(flagged(solveBearing({ ...bearing, reliability: 95 }))).toBe(bearings.verified ? 0 : 1)
  expect(flagged(solveBearing({ ...bearing, reliability: 90 }))).toBe(0) // a1 is 1 by definition
  const fit = { d: 0.025, hole: 7, letter: 'g', grade: 6 }
  const own = iso286.verified ? 0 : 1
  expect(flagged(solveFit({ ...fit, temp: 'off' }))).toBe(own)
  expect(flagged(solveFit({ ...fit, temp: 'on', T: 353, alphaHole: 2e-5, alphaShaft: 1e-5, holeMaterial: material, shaftMaterial: null }))).toBe(own + 1)
  const spring = { size: 'mean', end: 'plain', coils: 'active', shear: 'table', support: 'flat', drive: 'force', d: 0.002, D: 0.02, Na: 10, L0: 0.045, fraction: 0.45, F: 20 }
  expect(flagged(solveSpring(spring))).toBe(springs.verified ? 0 : 1)
  const beam = { case: 'ss-center', section: 'rect', limit: 'ratio', L: 1, P: 1000, b: 0.02, h: 0.04, E: 200e9, SF: 2, ratio: 360 }
  expect(flagged(solveBeam({ ...beam, material }))).toBe(1)
  expect(flagged(solveBeam({ ...beam, material: null }))).toBe(0)
  const thermal = { L: 1, alpha: 1e-5, alpha2: 2e-5, dT: 10, E: 2e11 }
  expect(flagged(solveThermal({ ...thermal, mode: 'free', material }))).toBe(1)
  expect(flagged(solveThermal({ ...thermal, mode: 'constrained', material }))).toBe(1)
})

test('one notice for each material, and none once it is checked', () => {
  expect(unverifiedWarnings(material, material, null, undefined)).toHaveLength(1)
  expect(unverifiedWarnings({ ...material, verified: true })).toEqual([])
})
