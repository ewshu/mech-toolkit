import { describe, expect, test } from 'vitest'
import { solveBeam } from '@/engine/beams'
import { solveFit } from '@/engine/fits'
import { simulateStack } from '@/engine/stackup/montecarlo'
import { solveStack } from '@/engine/stackup/solve'
import { sheetContent, sheetMarkdown } from '@/lib/sheet'

const titleBlock = { project: 'Gearbox | rev', part: '', revision: 'B', author: 'A. Person' }
const extras = { titleBlock, date: 'December 25, 2026', link: 'https://example.com/#/x?a=1' }
const find = (rows, name) => rows.find((row) => row.name === name || row.label === name)

// 1000 N at midspan of 1 m, 20 × 40 mm: the BUILD_SPEC beam
const beam = { case: 'ss-center', section: 'rect', limit: 'ratio', L: 1, P: 1000, b: 0.02, h: 0.04, E: 200e9, Sy: 370e6, SF: 1.5, ratio: 360 }
const fit = { d: 0.025, hole: 7, letter: 'g', grade: 6, temp: 'off' }
const row = (id, nominal, tolerance, direction, more) => ({
  id, description: `Part ${id}`, nominal, plus: tolerance, minus: -tolerance, direction, distribution: 'normal', k: 3, ...more,
})
const stack = {
  rows: [row('H', 0.05, 1e-4, 1), row('A', 0.02, 5e-5, -1), row('B', 0.0298, 5e-5, -1, { distribution: 'uniform' })],
  lower: 1e-4, upper: 3e-4, count: 10_000, seed: 1,
}

describe('content', () => {
  test('values, units, and the word Pass or Fail', () => {
    const content = sheetContent(solveBeam(beam), 'metric')
    expect(find(content.inputs, 'Point load')).toMatchObject({ symbol: 'P', value: '1,000', unit: 'N' })
    expect(content.outputs[0]).toMatchObject({ name: 'Maximum deflection', value: '0.9766', unit: 'mm', primary: true })
    // 1000 mm / 360 = 2.778 mm
    expect(find(content.checks, 'Maximum deflection')).toEqual({ label: 'Maximum deflection', value: '0.9766', limit: '≤ 2.778', unit: 'mm', verdict: 'Pass' })
    const imperial = sheetContent(solveBeam({ ...beam, P: 1e5 }), 'imperial')
    expect(find(imperial.inputs, 'Span')).toMatchObject({ value: '39.3701', unit: 'in' })
    expect(imperial.checks.map(({ verdict }) => verdict)).toEqual(['Fail', 'Fail'])
  })

  test('inputs are not rounded to the 4 figures results are', () => {
    const content = sheetContent(solveBeam({ ...beam, L: 1.2345 }), 'metric')
    expect(find(content.inputs, 'Span').value).toBe('1,234.5')
  })

  test('a fit at two temperatures keeps both columns', () => {
    const hot = { ...fit, temp: 'on', T: 353.15, alphaHole: 23.6e-6, alphaShaft: 11.7e-6 }
    const { comparison, outputs } = sheetContent(solveFit(hot), 'metric')
    expect(comparison.columns).toEqual(['At 20 °C', 'At 80 °C'])
    expect(find(comparison.rows, 'Maximum clearance').values).toHaveLength(2)
    expect(find(outputs, 'Maximum clearance')).toBeUndefined()
  })

  test('the stack lists every dimension, and k only where it is used', () => {
    const { tables } = sheetContent(solveStack(stack), 'metric')
    expect(tables[0].columns.map(({ name }) => name)).toEqual([
      'Id', 'Description', 'Nominal (mm)', 'Plus (mm)', 'Minus (mm)', 'Direction', 'Distribution', 'k', 'Share of variance', 'Share of worst case',
    ])
    // Variances in (0.05 mm)²: H (2/3)² = 4/9, A (1/3)² = 1/9, B uniform 1²/3 = 3/9, so 4/8, 1/8, and 3/8
    expect(tables[0].rows[0]).toEqual(['H', 'Part H', '50', '+0.1', '−0.1', '+', 'Normal', '3', '50.0%', '50.0%'])
    expect(tables[0].rows[2]).toEqual(['B', 'Part B', '29.8', '+0.05', '−0.05', '−', 'Uniform', '–', '37.5%', '25.0%'])
  })
})

describe('Markdown', () => {
  const written = (result) => sheetMarkdown(sheetContent(result, 'metric'), extras)

  test('has the sections of BUILD_SPEC 5.9, in order', () => {
    const text = written(solveBeam(beam))
    expect(text.match(/^#+ .*$/gm)).toEqual([
      '# Beam: simply supported, center point load',
      '## Inputs', '## Equations', '## Results', '## Checks', '## Notes', '## References', '## Disclaimer', '## Live calculation',
    ])
    expect(text.startsWith('# Beam: simply supported, center point load\n\nMechanical Toolkit\n\n')).toBe(true)
    expect(text).toContain('| Maximum deflection | $\\delta_{max}$ | 0.9766 | mm |')
    expect(text).toContain('$$\nI = \\frac{b h^3}{12}\n$$')
    expect(text).toContain('| Maximum deflection | 0.9766 | ≤ 2.778 | mm | Pass |')
    expect(text).toContain('| Revision | B |\n| Author | A. Person |\n| Date | December 25, 2026 |')
    expect(text).toContain('<https://example.com/#/x?a=1>')
  })

  test('typed text cannot break a table', () => {
    const text = written(solveStack({ ...stack, rows: [row('H', 0.05, 1e-4, 1, { description: 'a|b\n*c* $d$' })] }))
    expect(text).toContain('| Project | Gearbox \\| rev |')
    expect(text).toContain('| H | a\\|b \\*c\\* \\$d\\$ | 50 |')
    // Every row of every table has as many cells as its heading
    for (const block of text.split('\n\n').filter((part) => part.startsWith('|'))) {
      const cells = block.split('\n').map((line) => line.replaceAll('\\|', '').split('|').length)
      expect(new Set(cells).size).toBe(1)
    }
  })

  test('the fits sheet carries the envelope guidance', () => {
    expect(written(solveFit(fit))).toContain('If the fit depends on the envelope, add Ⓔ to the drawing callout, for example Ø25 H7 Ⓔ.')
  })

  test('the stack carries its dimensions, simulation, and warnings', () => {
    const text = written(solveStack(stack, simulateStack(stack)))
    expect(text).toContain('## Dimensions and contributions\n\n| Id | Description | Nominal (mm) |')
    expect(text).toContain('| Monte Carlo seed |  | 1 |')
    expect(text).toMatch(/## Warnings\n\n- With 10,000 samples/)
  })
})
