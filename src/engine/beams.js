// Straight beams with one span: deflection, bending moment, and bending stress.
// All inputs and outputs are in SI. Deflection is positive downward.
import { checkAtLeast, checkAtMost, createResult, item, primary, textItem } from './result.js'

const { PI } = Math

const reference = (figure) => `American Wood Council, Design Aid No. 6, Beam Design Formulas with Shear and Moment Diagrams (2005), figure ${figure}`

// `load` is P (a point load, N) or w (a uniform load, N/m).
// `deflection(x)` is the elastic curve times EI, for x from the left end; fixed ends are on the left.
export const beamCases = {
  'cantilever-end': {
    name: 'Cantilever, end point load',
    load: 'P',
    support: 'fixed',
    maxAt: 1,
    maxDeflection: (P, L) => (P * L ** 3) / 3,
    maxMoment: (P, L) => P * L,
    deflection: (P, L, x) => (P * x ** 2 * (3 * L - x)) / 6,
    reference: reference(13),
    equations: ['\\delta_{max} = \\frac{P L^3}{3 E I}', 'M_{max} = P L'],
  },
  'cantilever-uniform': {
    name: 'Cantilever, uniform load',
    load: 'w',
    support: 'fixed',
    maxAt: 1,
    maxDeflection: (w, L) => (w * L ** 4) / 8,
    maxMoment: (w, L) => (w * L ** 2) / 2,
    deflection: (w, L, x) => (w * x ** 2 * (x ** 2 + 6 * L ** 2 - 4 * L * x)) / 24,
    reference: reference(12),
    equations: ['\\delta_{max} = \\frac{w L^4}{8 E I}', 'M_{max} = \\frac{w L^2}{2}'],
  },
  'ss-center': {
    name: 'Simply supported, center point load',
    load: 'P',
    support: 'simple',
    maxAt: 0.5,
    maxDeflection: (P, L) => (P * L ** 3) / 48,
    maxMoment: (P, L) => (P * L) / 4,
    deflection: (P, L, x) => {
      const a = Math.min(x, L - x) // the curve is symmetric about midspan
      return (P * a * (3 * L ** 2 - 4 * a ** 2)) / 48
    },
    reference: reference(7),
    equations: ['\\delta_{max} = \\frac{P L^3}{48 E I}', 'M_{max} = \\frac{P L}{4}'],
  },
  'ss-uniform': {
    name: 'Simply supported, uniform load',
    load: 'w',
    support: 'simple',
    maxAt: 0.5,
    maxDeflection: (w, L) => (5 * w * L ** 4) / 384,
    maxMoment: (w, L) => (w * L ** 2) / 8,
    deflection: (w, L, x) => (w * x * (L ** 3 - 2 * L * x ** 2 + x ** 3)) / 24,
    reference: reference(1),
    equations: ['\\delta_{max} = \\frac{5 w L^4}{384 E I}', 'M_{max} = \\frac{w L^2}{8}'],
  },
}

// `depth` is the size in the direction of the load, so the outer fiber is at c = depth/2
export const beamSections = {
  rect: {
    name: 'Rectangle',
    dimensions: ['b', 'h'],
    I: ({ b, h }) => (b * h ** 3) / 12,
    depth: ({ h }) => h,
    equations: ['I = \\frac{b h^3}{12}', 'c = \\frac{h}{2}'],
  },
  round: {
    name: 'Solid round',
    dimensions: ['d'],
    I: ({ d }) => (PI * d ** 4) / 64,
    depth: ({ d }) => d,
    equations: ['I = \\frac{\\pi d^4}{64}', 'c = \\frac{d}{2}'],
  },
  'round-tube': {
    name: 'Round tube',
    dimensions: ['do', 'di'],
    I: (s) => (PI * (s.do ** 4 - s.di ** 4)) / 64,
    depth: (s) => s.do,
    equations: ['I = \\frac{\\pi \\left(d_o^4 - d_i^4\\right)}{64}', 'c = \\frac{d_o}{2}'],
  },
  'rect-tube': {
    name: 'Rectangular tube',
    dimensions: ['b', 'h', 't'],
    I: ({ b, h, t }) => (b * h ** 3 - (b - 2 * t) * (h - 2 * t) ** 3) / 12,
    depth: ({ h }) => h,
    equations: ['I = \\frac{b h^3 - (b - 2t)(h - 2t)^3}{12}', 'c = \\frac{h}{2}'],
  },
}

const dimensionNames = {
  b: ['Width', 'b'],
  h: ['Height', 'h'],
  d: ['Diameter', 'd'],
  do: ['Outer diameter', 'd_o'],
  di: ['Inner diameter', 'd_i'],
  t: ['Wall thickness', 't'],
}

// The inputs a case and section need, in the order they are shown.
// `limit` is "ratio" (span over `ratio`) or "absolute" (`dmax`).
export function beamFields({ case: caseId, section, limit }) {
  return ['L', beamCases[caseId].load, ...beamSections[section].dimensions, 'E', 'Sy', 'SF', limit === 'ratio' ? 'ratio' : 'dmax']
}

const fieldNames = {
  L: 'Span',
  P: 'Load',
  w: 'Load',
  E: 'Modulus of elasticity',
  Sy: 'Yield strength',
  SF: 'Target safety factor',
  ratio: 'Span ratio',
  dmax: 'Allowable deflection',
  ...Object.fromEntries(Object.entries(dimensionNames).map(([key, [name]]) => [key, name])),
}

// Returns { field: message } for every input that can't be used. Sy is optional: leave it undefined.
export function validateBeam(inputs) {
  const errors = {}
  for (const key of beamFields(inputs)) {
    if (key === 'Sy' && inputs.Sy === undefined) continue
    if (!(inputs[key] > 0)) errors[key] = `${fieldNames[key]} must be greater than 0`
  }
  if (inputs.section === 'round-tube' && !errors.do && !errors.di && inputs.di >= inputs.do) {
    errors.di = 'Inner diameter must be smaller than the outer diameter'
  }
  if (inputs.section === 'rect-tube' && !errors.t && inputs.t * 2 >= Math.min(inputs.b, inputs.h)) {
    errors.t = 'Wall thickness must be less than half the width and height'
  }
  return errors
}

// `material` is an entry from materials.js, or null when E and Sy were typed in
export function solveBeam(inputs) {
  const errors = Object.values(validateBeam(inputs))
  if (errors.length) throw new Error(errors.join('. '))

  const beam = beamCases[inputs.case]
  const section = beamSections[inputs.section]
  const { L, E, Sy, SF, material = null } = inputs
  const load = inputs[beam.load]

  const I = section.I(inputs)
  const depth = section.depth(inputs)
  const deflection = beam.maxDeflection(load, L) / (E * I)
  const moment = beam.maxMoment(load, L)
  const stress = (moment * (depth / 2)) / I
  const byRatio = inputs.limit === 'ratio'
  const allowable = byRatio ? L / inputs.ratio : inputs.dmax

  const result = {
    title: `Beam: ${beam.name.toLowerCase()}`,
    inputs: [
      textItem('Load case', beam.name),
      item('Span', 'L', L, 'length'),
      beam.load === 'P' ? item('Point load', 'P', load, 'force') : item('Uniform load', 'w', load, 'lineLoad'),
      textItem('Section', section.name),
      ...section.dimensions.map((key) => item(...dimensionNames[key], inputs[key], 'length')),
      textItem('Material', material?.name ?? 'Custom'),
      item('Modulus of elasticity', 'E', E, 'modulus'),
    ],
    equations: [...section.equations, ...beam.equations, '\\sigma_{max} = \\frac{M_{max} c}{I}'],
    outputs: [
      primary('Maximum deflection', '\\delta_{max}', deflection, 'length'),
      item('Maximum bending stress', '\\sigma_{max}', stress, 'stress'),
      item('Maximum bending moment', 'M_{max}', moment, 'torque'),
      item('Second moment of area', 'I', I, 'secondMoment'),
    ],
    checks: [],
    warnings: [],
    notes: ['Assumes a straight, uniform beam and small deflections. Self-weight and shear deflection are not included.'],
    references: [beam.reference],
    diagram: {
      type: 'beam',
      load: beam.load,
      support: beam.support,
      length: L,
      max: { x: beam.maxAt * L, y: deflection },
      points: Array.from({ length: 61 }, (_, i) => {
        const x = (L * i) / 60
        return { x, y: beam.deflection(load, L, x) / (E * I) }
      }),
    },
  }

  if (Sy !== undefined) {
    const safetyFactor = Sy / stress
    const basis = material?.yieldBasis
    result.inputs.push(item(basis ? `Yield strength (${basis})` : 'Yield strength', 'S_y', Sy, 'stress'))
    result.inputs.push(item('Target safety factor', 'n_{target}', SF, 'number'))
    result.equations.push('n = \\frac{S_y}{\\sigma_{max}}')
    result.outputs.splice(2, 0, item('Safety factor on yield', 'n', safetyFactor, 'number'))
    result.checks.push(checkAtLeast('Safety factor on yield', safetyFactor, SF))
    if (stress > Sy) {
      result.warnings.push('The stress is above yield, so the beam would bend permanently and deflect more than shown.')
    }
  } else {
    result.warnings.push('No yield strength is entered, so the safety factor is not checked.')
  }

  result.inputs.push(
    byRatio
      ? item('Allowable deflection, span over', 'L/\\delta', inputs.ratio, 'number')
      : item('Allowable deflection', '\\delta_{allow}', allowable, 'length'),
  )
  result.checks.push(checkAtMost('Maximum deflection', deflection, allowable, 'length'))

  if (L < 10 * depth) {
    result.warnings.push('The span is less than 10 times the depth. Shear adds deflection that is not included here.')
  }
  if (deflection > L / 10) {
    result.warnings.push('The deflection is more than a tenth of the span, so small-deflection theory is not accurate here.')
  }
  if (material) {
    if (!material.verified) {
      result.warnings.push(`The properties listed for ${material.name} have not been checked against their sources yet.`)
    }
    result.references.push(`Modulus of elasticity: ${material.sources.E}`)
    if (Sy !== undefined && material.sources.yield) {
      result.references.push(`Yield strength (${material.yieldBasis}, ${material.yieldAppliesTo}): ${material.sources.yield}`)
    }
  }
  return createResult(result)
}
