// One-dimensional tolerance stack-up: worst case and statistical (RSS). Lengths are in metres.
//
// A row is { id, description, nominal, plus, minus, direction, distribution, k }.
//   plus, minus: signed distances from nominal to the two limits, such as +0.10 and -0.05
//   direction: +1 or -1, which way the dimension points around the loop
//   distribution: "normal", where the tolerance band is ±k standard deviations, or "uniform"
//
// This file imports nothing, so the Monte Carlo worker stays small.
export const distributions = ['normal', 'uniform']
export const defaultK = 3

const sum = (values) => values.reduce((total, value) => total + value, 0)

// Rounds to a millionth of a micrometre. Without it 50 − 20 − 29.8 − 0.2 is just below 0 and fails a limit of 0.
export const clean = (value) => Number(value.toFixed(12))

// Returns { column: message } for every value in the row that can't be used
export function validateRow(row) {
  const errors = {}
  if (!row.id) errors.id = 'Enter an id'
  if (!(row.nominal >= 0 && Number.isFinite(row.nominal))) {
    errors.nominal = Number.isFinite(row.nominal) ? 'Must be 0 or more. Use direction −1 to subtract it.' : 'Enter a number'
  }
  for (const key of ['plus', 'minus']) {
    if (!Number.isFinite(row[key])) errors[key] = 'Enter a number'
  }
  if (!errors.plus && !errors.minus && row.plus < row.minus) {
    errors.plus = 'Must not be below minus. Minus is signed, such as -0.05.'
  }
  if (row.direction !== 1 && row.direction !== -1) errors.direction = 'Must be 1 or -1'
  if (!distributions.includes(row.distribution)) errors.distribution = 'Must be normal or uniform'
  if (!(row.k > 0 && Number.isFinite(row.k))) errors.k = 'Must be greater than 0'
  return errors
}

// One entry of errors per row, including ids used twice
export function validateRows(rows) {
  const seen = new Set()
  return rows.map((row) => {
    const errors = validateRow(row)
    if (row.id && seen.has(row.id)) errors.id = `"${row.id}" is already used`
    seen.add(row.id)
    return errors
  })
}

// The limits on the gap are optional: leave either one undefined
export function validateLimits({ lower, upper }) {
  const errors = {}
  if (lower !== undefined && !Number.isFinite(lower)) errors.lower = 'Enter a number'
  if (upper !== undefined && !Number.isFinite(upper)) errors.upper = 'Enter a number'
  if (!errors.lower && !errors.upper && lower >= upper) errors.upper = 'Must be above the lower limit'
  return errors
}

// Not an error, but probably a sign typed wrong, such as 0.05 for a minus of -0.05. Undefined when all is well.
export function rowWarning({ plus, minus }) {
  return plus * minus > 0 ? `Both limits are ${plus > 0 ? 'above' : 'below'} nominal. Check the signs of plus and minus.` : undefined
}

export function assertStack({ rows, lower, upper }) {
  if (!rows.length) throw new Error('Add at least one dimension')
  const problems = validateRows(rows).flatMap((errors, i) =>
    Object.entries(errors).map(([column, message]) => `Row ${i + 1}, ${column}: ${message}`),
  )
  problems.push(...Object.entries(validateLimits({ lower, upper })).map(([key, message]) => `${key} limit: ${message}`))
  if (problems.length) throw new Error(problems.join('. '))
}

// Moves an off-centre tolerance to a mean and an equal band each side of it
export function centreRow({ nominal, plus, minus, distribution, k }) {
  const half = (plus - minus) / 2
  return {
    mean: nominal + (plus + minus) / 2,
    half,
    sigma: distribution === 'uniform' ? half / Math.sqrt(3) : half / k,
  }
}

export const meanGap = (rows) => clean(sum(rows.map((row) => row.direction * centreRow(row).mean)))

export const meetsLimits = (min, max, { lower = -Infinity, upper = Infinity }) => min >= lower && max <= upper

// Shares of a total, largest first. Rows that tie stay in stack order.
function shares(rows, weights) {
  const total = sum(weights)
  return rows
    .map(({ id }, index) => ({ id, index, share: total > 0 ? weights[index] / total : 0 }))
    .sort((a, b) => b.share - a.share)
}

// The limits rounded like the gap, so that a gap exactly on its limit passes
export const cleanLimits = ({ lower, upper }) => ({
  lower: lower === undefined ? undefined : clean(lower),
  upper: upper === undefined ? undefined : clean(upper),
})

// `pass` is null when there are no limits to check against
export function analyzeStack({ rows, ...typed }) {
  assertStack({ rows, ...typed })
  const limits = cleanLimits(typed)
  const { lower, upper } = limits
  const hasLimits = lower !== undefined || upper !== undefined
  const centred = rows.map(centreRow)
  const mean = meanGap(rows)

  const range = (half) => {
    const min = clean(mean - half)
    const max = clean(mean + half)
    return { half: clean(half), min, max, pass: hasLimits ? meetsLimits(min, max, limits) : null }
  }
  const sigma = Math.sqrt(sum(centred.map((row) => row.sigma ** 2)))

  return {
    limits,
    nominal: clean(sum(rows.map((row) => row.direction * row.nominal))),
    mean,
    worstCase: range(sum(centred.map((row) => row.half))),
    statistical: {
      ...range(3 * sigma),
      sigma,
      // Then 3σ of the gap is the classic root sum square of the half-bands
      isClassicRss: rows.every((row) => row.distribution === 'normal' && row.k === 3),
    },
    contributions: {
      worstCase: shares(rows, centred.map((row) => row.half)),
      statistical: shares(rows, centred.map((row) => row.sigma ** 2)),
    },
  }
}
