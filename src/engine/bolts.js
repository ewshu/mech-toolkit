// Preload, tightening torque, and joint load factors for one bolt in tension. All inputs and outputs are in SI.
import data from './data/bolts.json'
import { checkAtLeast, createResult, item, primary, textItem } from './result.js'
import { toSI } from './units.js'

const lengthUnits = { metric: 'mm', unified: 'in' }
const cite = ({ source, where }) => `${data.sources[source].title}, ${where}`

// Coarse-pitch metric sizes, with d and p in m
export const metricSizes = data.coarsePitches.sizes.map(({ d, p }) => ({
  id: `M${d}`,
  name: `M${d} × ${p}`,
  d: toSI(d, 'mm', 'length'),
  p: toSI(p, 'mm', 'length'),
}))

// Property classes and grades. `proof` lists proof strength by the largest diameter it covers, in SI.
export const boltClasses = data.classes.map((entry) => ({
  id: entry.id,
  name: entry.name,
  thread: entry.thread,
  smallest: toSI(entry.smallest, lengthUnits[entry.thread], 'length'),
  proof: entry.proof.map(({ upTo, value }) => ({
    upTo: toSI(upTo, lengthUnits[entry.thread], 'length'),
    value: toSI(value, entry.unit, 'stress'),
  })),
  sizeRange: `${entry.smallest} to ${entry.proof.at(-1).upTo} ${lengthUnits[entry.thread]}`,
  source: cite(entry),
}))

// [{ value, use }]
export const preloadFractions = data.preloadFractions

// [{ K, condition, source }]
export const nutFactors = data.nutFactors.map(({ K, condition, ...from }) => ({ K, condition, source: cite(from) }))

// Undefined when the class doesn't cover that diameter
export function proofStrength(boltClass, d) {
  const slack = 1 + 1e-9 // so that 1 in typed as 25.4 mm still counts as 1 in
  if (d * slack < boltClass.smallest) return undefined
  return boltClass.proof.find(({ upTo }) => d <= upTo * slack)?.value
}

const classId = ({ thread, metricClass, unifiedGrade }) => (thread === 'metric' ? metricClass : unifiedGrade)

// The inputs these choices need, in the order they are shown. `size` is a metricSizes id or "other", and
// a class of "other" means the proof strength is typed in.
export function boltFields(choices) {
  const { thread, size, load } = choices
  return [
    ...(thread === 'unified' ? ['du', 'tpi'] : size === 'other' ? ['d', 'p'] : []),
    ...(classId(choices) === 'other' ? ['Sp'] : []),
    'fraction',
    'K',
    'dK',
    ...(load === 'external' ? ['P', 'C'] : []),
  ]
}

// The thread as { d, p } in m, plus the constant in its stress-area formula
function threadOf(inputs) {
  if (inputs.thread === 'unified') return { d: inputs.du, p: toSI(1, 'in', 'length') / inputs.tpi, depth: 0.9743 }
  const listed = metricSizes.find(({ id }) => id === inputs.size)
  return { d: listed?.d ?? inputs.d, p: listed?.p ?? inputs.p, depth: 0.9382 }
}

const mustBePositive = {
  d: 'Diameter',
  du: 'Diameter',
  p: 'Pitch',
  tpi: 'Threads per inch',
  Sp: 'Proof strength',
  K: 'Nut factor',
  P: 'External load',
}

// Returns { field: message } for every input that can't be used
export function validateBolt(inputs) {
  const errors = {}
  const fields = boltFields(inputs)
  for (const key of fields) {
    if (key in mustBePositive && !(inputs[key] > 0)) errors[key] = `${mustBePositive[key]} must be greater than 0`
  }
  if (!(inputs.fraction > 0 && inputs.fraction <= 1)) errors.fraction = 'Preload fraction must be above 0 and no more than 1'
  if (!(inputs.dK >= 0)) errors.dK = 'Nut factor variation must be 0 or more'
  else if (!errors.K && inputs.dK >= inputs.K) errors.dK = 'Nut factor variation must be smaller than the nut factor'
  if (fields.includes('C') && !(inputs.C > 0 && inputs.C < 1)) errors.C = 'Joint constant must be between 0 and 1'

  const [diameterKey, pitchKey] = inputs.thread === 'unified' ? ['du', 'tpi'] : ['d', 'p']
  if (!errors[diameterKey] && !errors[pitchKey]) {
    const { d, p, depth } = threadOf(inputs)
    const boltClass = boltClasses.find(({ id }) => id === classId(inputs))
    if (depth * p >= d) {
      errors[pitchKey] = 'This thread is too coarse for the diameter'
    } else if (boltClass && proofStrength(boltClass, d) === undefined) {
      errors[diameterKey] = `${boltClass.name} covers ${boltClass.sizeRange}. For other sizes, choose "Other" and enter the proof strength.`
    }
  }
  return errors
}

export function solveBolt(inputs) {
  const errors = Object.values(validateBolt(inputs))
  if (errors.length) throw new Error(errors.join('. '))

  const { fraction, K, dK, P, C } = inputs
  const metric = inputs.thread === 'metric'
  const { d, p, depth } = threadOf(inputs)
  const boltClass = boltClasses.find(({ id }) => id === classId(inputs))
  const Sp = boltClass ? proofStrength(boltClass, d) : inputs.Sp

  const area = (Math.PI / 4) * (d - depth * p) ** 2
  const proofLoad = area * Sp
  const preload = fraction * proofLoad
  const torque = K * preload * d
  const lowPreload = torque / ((K + dK) * d)
  const highPreload = torque / ((K - dK) * d)

  const result = {
    title: 'Bolt preload and torque',
    inputs: [
      textItem('Thread', metric ? 'Metric' : 'Unified'),
      item('Diameter', 'd', d, 'length'),
      metric ? item('Pitch', 'p', p, 'length') : item('Threads per inch', 'n', inputs.tpi, 'number'),
      textItem('Property class', boltClass?.name ?? 'Other'),
      item('Proof strength', 'S_p', Sp, 'stress'),
      item('Preload fraction', 'f', fraction, 'number'),
      item('Nut factor', 'K', K, 'number'),
      item('Nut factor variation', '\\Delta K', dK, 'number'),
    ],
    equations: [
      metric ? 'A_t = \\frac{\\pi}{4} (d - 0.9382 p)^2' : 'A_t = \\frac{\\pi}{4} \\left(d - \\frac{0.9743}{n}\\right)^2',
      'F_i = f A_t S_p',
      'T = K F_i d',
      'F_{i,min} = \\frac{T}{(K + \\Delta K) d}',
      'F_{i,max} = \\frac{T}{(K - \\Delta K) d}',
    ],
    outputs: [
      primary('Tightening torque', 'T', torque, 'torque'),
      item('Preload', 'F_i', preload, 'force'),
      item('Lowest preload at this torque', 'F_{i,min}', lowPreload, 'force'),
      item('Highest preload at this torque', 'F_{i,max}', highPreload, 'force'),
      item('Proof strength', 'S_p', Sp, 'stress'),
      item('Proof load', 'F_p', proofLoad, 'force'),
      item('Tensile stress area', 'A_t', area, 'area'),
    ],
    checks: [],
    warnings: [],
    notes: [
      'The nut factor depends on finish, lubrication, and washers, and it is the largest unknown in torque tightening. The preload range shows what the same torque gives if K is off by the variation you entered. Test your own joint if preload matters.',
    ],
    references: [
      ...(boltClass ? [boltClass.source] : []),
      metric
        ? `${data.sources.iso898.title}, clause 8.2 (stress area, with the ISO thread depths filled in)`
        : `${data.sources.unbrako.title}, p. 85 (tensile stress areas per H-28, which this formula reproduces)`,
      `${data.sources.rp1228.title}, p. 17 (torque) and p. 13 (joint load)`,
      ...(preloadFractions.some(({ value }) => value === fraction)
        ? data.preloadSources.map((entry) => `${cite(entry)} (preload fraction)`)
        : []),
    ],
  }

  if (highPreload > proofLoad * (1 + 1e-9)) {
    result.warnings.push('At the low end of the nut factor range, this torque takes the bolt past its proof load.')
  }
  if (!data.verified) result.warnings.push('The bolt data has not been checked against its sources yet.')

  if (inputs.load === 'external') {
    const boltLoad = preload + C * P
    const loadFactor = (proofLoad - preload) / (C * P)
    const separationFactor = preload / (P * (1 - C))
    result.inputs.push(item('External load', 'P', P, 'force'), item('Joint constant', 'C', C, 'number'))
    result.equations.push(
      'F_b = F_i + C P',
      'n_L = \\frac{S_p A_t - F_i}{C P}',
      'n_0 = \\frac{F_i}{P (1 - C)}',
    )
    result.outputs.push(
      item('Bolt load', 'F_b', boltLoad, 'force'),
      item('Load factor', 'n_L', loadFactor, 'number'),
      item('Separation factor', 'n_0', separationFactor, 'number'),
    )
    result.checks.push(checkAtLeast('Load factor', loadFactor, 1), checkAtLeast('Separation factor', separationFactor, 1))
    result.notes.push(
      'The checks use the target preload. P is the tensile load on one bolt, and C is the share of it that the bolt carries. Once the joint separates, the bolt carries all of P.',
    )
  }
  return createResult(result)
}
