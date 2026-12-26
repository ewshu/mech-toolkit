// Monte Carlo tolerance stack-up. Rows and limits are the same as in stack.js, in metres.
import { createRng } from '../rng.js'
import { assertStack, centreRow, cleanLimits, meanGap, meetsLimits } from './stack.js'

export const sampleCounts = [10_000, 100_000, 1_000_000]
export const defaultSampleCount = 100_000
export const defaultSeed = 1
export const largestSeed = 2 ** 32 - 1
export const binCount = 60

// The pass check reads the 0.135th and 99.865th percentiles, so each rests on this share of the samples
export const tailFraction = 0.00135

const CHUNK = 20_000 // samples between progress reports

export function validateRun({ count, seed }) {
  const errors = {}
  if (!sampleCounts.includes(count)) errors.count = `Must be one of ${sampleCounts.join(', ')}`
  if (!(Number.isInteger(seed) && seed >= 0 && seed <= largestSeed)) {
    errors.seed = `Must be a whole number from 0 to ${largestSeed}`
  }
  return errors
}

// Box-Muller: two uniform numbers make two independent normal ones, so every second call is free.
export function createNormal(random) {
  let spare = null
  return () => {
    if (spare !== null) {
      const value = spare
      spare = null
      return value
    }
    const radius = Math.sqrt(-2 * Math.log(1 - random())) // random() can be 0 but never 1
    const angle = 2 * Math.PI * random()
    spare = radius * Math.sin(angle)
    return radius * Math.cos(angle)
  }
}

// `sorted` ascending, `fraction` from 0 to 1, interpolating between samples
export function percentile(sorted, fraction) {
  const position = fraction * (sorted.length - 1)
  const below = Math.floor(position)
  const above = Math.min(below + 1, sorted.length - 1)
  return sorted[below] + (position - below) * (sorted[above] - sorted[below])
}

// How many of the sorted samples are below `limit`, or at or below it when `inclusive`
function countBelow(sorted, limit, inclusive) {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const middle = (low + high) >>> 1
    if (sorted[middle] < limit || (inclusive && sorted[middle] === limit)) low = middle + 1
    else high = middle
  }
  return low
}

// Too few samples in the tails for the percentiles to settle. Undefined when there are enough.
export function sampleWarning(count) {
  if (count >= defaultSampleCount) return undefined
  return `With ${count.toLocaleString('en-US')} samples, each end of the 99.73% range rests on only about ${Math.floor(count * tailFraction)} of them. Use 100,000 or more for a steadier result.`
}

function histogram(sorted) {
  const min = sorted[0]
  const max = sorted[sorted.length - 1]
  const counts = Array(binCount).fill(0)
  if (max === min) {
    // Nothing varies, so there is no range to divide
    counts[0] = sorted.length
    return { start: min, width: 0, counts }
  }
  const width = (max - min) / binCount
  for (const value of sorted) counts[Math.min(binCount - 1, Math.floor((value - min) / width))] += 1
  return { start: min, width, counts }
}

function capability(mean, sigma, lower, upper) {
  if (!(sigma > 0)) return null
  const room = []
  if (upper !== undefined) room.push(upper - mean)
  if (lower !== undefined) room.push(mean - lower)
  return room.length ? Math.min(...room) / (3 * sigma) : null
}

// `onProgress` gets the fraction of samples drawn. `cpk` is null without limits or without variation; with one
// limit it uses that side alone. `outOfSpec` and `pass` are null without limits. `pass` compares the limits with the
// two percentiles, because the smallest and largest samples depend on how many are drawn.
export function simulateStack({ rows, count = defaultSampleCount, seed = defaultSeed, ...typed }, onProgress) {
  assertStack({ rows, ...typed })
  const { lower, upper } = cleanLimits(typed)
  const problems = Object.values(validateRun({ count, seed }))
  if (problems.length) throw new Error(problems.join('. '))

  const random = createRng(seed)
  const normal = createNormal(random)
  const mean = meanGap(rows)
  // Each row's spread: standard deviation for normal rows, half-band for uniform ones. The direction can't be
  // dropped just because these are symmetrical: it keeps each sample a real assembly.
  const parts = rows.map((row) => {
    const { half, sigma } = centreRow(row)
    const uniform = row.distribution === 'uniform'
    return { uniform, spread: row.direction * (uniform ? half : sigma) }
  })

  const samples = new Float64Array(count)
  let total = 0 // of the distances from the mean, which loses less precision than adding whole gaps
  let squares = 0
  for (let i = 0; i < count; i += 1) {
    let offset = 0
    for (const { uniform, spread } of parts) offset += spread * (uniform ? 2 * random() - 1 : normal())
    samples[i] = mean + offset
    total += offset
    squares += offset * offset
    if ((i + 1) % CHUNK === 0) onProgress?.((i + 1) / count)
  }
  samples.sort()

  const sampleMean = mean + total / count
  const sigma = Math.sqrt(Math.max(0, squares - (total * total) / count) / (count - 1))
  const below = lower === undefined ? 0 : countBelow(samples, lower, false)
  const above = upper === undefined ? 0 : count - countBelow(samples, upper, true)
  const hasLimits = lower !== undefined || upper !== undefined
  // The middle 99.73%, which is ±3σ for a normal distribution
  const lowPercentile = percentile(samples, tailFraction)
  const highPercentile = percentile(samples, 1 - tailFraction)

  return {
    count,
    seed,
    limits: { lower, upper },
    mean: sampleMean,
    sigma,
    min: samples[0],
    max: samples[count - 1],
    // ±3 standard deviations of the samples, for the histogram
    lowSigma: sampleMean - 3 * sigma,
    highSigma: sampleMean + 3 * sigma,
    lowPercentile,
    highPercentile,
    pass: hasLimits ? meetsLimits(lowPercentile, highPercentile, { lower, upper }) : null,
    outOfSpec: hasLimits
      ? { below: below / count, above: above / count, total: (below + above) / count, ppm: ((below + above) / count) * 1e6 }
      : null,
    cpk: capability(sampleMean, sigma, lower, upper),
    histogram: histogram(samples),
  }
}
