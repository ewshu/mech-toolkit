// The stack-up as a Result object, for the calc sheet and Markdown export
import { checkAtLeast, checkAtMost, createResult, item, primary, textItem } from '../result.js'
import { sampleWarning } from './montecarlo.js'
import { analyzeStack, rowWarning } from './stack.js'

const handbook = 'NIST/SEMATECH e-Handbook of Statistical Methods'

// `simulation` is the result of simulateStack for the same rows and limits, or null before one has run.
// `diagram` holds the full analysis for the charts.
export function solveStack(inputs, simulation = null) {
  const { rows } = inputs
  const analysis = analyzeStack(inputs)
  const { lower, upper } = analysis.limits
  const { nominal, mean, worstCase, statistical } = analysis
  const statisticalName = statistical.isClassicRss ? 'RSS' : 'Statistical'

  const share = (basis, row) => `${(analysis.contributions[basis].find(({ index }) => index === row).share * 100).toFixed(1)}%`
  const range = (name, min, max) => [
    item(`${name}, smallest gap`, '', min, 'limitOfSize'),
    item(`${name}, largest gap`, '', max, 'limitOfSize'),
  ]
  const check = (name, min, max) => [
    ...(lower === undefined ? [] : [checkAtLeast(`${name}, smallest gap`, min, lower, 'limitOfSize')]),
    ...(upper === undefined ? [] : [checkAtMost(`${name}, largest gap`, max, upper, 'limitOfSize')]),
  ]

  return createResult({
    title: 'Tolerance stack-up',
    inputs: [
      item('Dimensions in the stack', '', rows.length, 'number'),
      ...(lower === undefined ? [] : [item('Lower limit on the gap', 'LSL', lower, 'limitOfSize')]),
      ...(upper === undefined ? [] : [item('Upper limit on the gap', 'USL', upper, 'limitOfSize')]),
      ...(simulation
        ? [
            item('Monte Carlo samples', 'N', simulation.count, 'number'),
            // As text, because rounding a seed to 4 figures would make the run impossible to repeat
            textItem('Monte Carlo seed', String(simulation.seed)),
          ]
        : []),
    ],
    tables: [
      {
        title: 'Dimensions and contributions',
        columns: [
          { name: 'Id', quantity: 'text' },
          { name: 'Description', quantity: 'text' },
          { name: 'Nominal', quantity: 'dimension' },
          { name: 'Plus', quantity: 'tolerance' },
          { name: 'Minus', quantity: 'tolerance' },
          { name: 'Direction', quantity: 'text' },
          { name: 'Distribution', quantity: 'text' },
          { name: 'k', quantity: 'number' },
          { name: 'Share of variance', quantity: 'text' },
          { name: 'Share of worst case', quantity: 'text' },
        ],
        rows: rows.map((row, index) => [
          row.id,
          row.description,
          row.nominal,
          row.plus,
          row.minus,
          row.direction === 1 ? '+' : '−',
          row.distribution === 'uniform' ? 'Uniform' : 'Normal',
          row.distribution === 'uniform' ? null : row.k,
          share('statistical', index),
          share('worstCase', index),
        ]),
      },
    ],
    equations: [
      '\\mu_{gap} = \\sum d_i \\left(x_i + \\tfrac{t_i^+ + t_i^-}{2}\\right)',
      'h_i = \\tfrac{t_i^+ - t_i^-}{2}',
      'WC = \\mu_{gap} \\pm \\sum h_i',
      ...(rows.some((row) => row.distribution === 'normal') ? ['\\sigma_i = \\frac{h_i}{k_i} \\text{ (normal)}'] : []),
      ...(rows.some((row) => row.distribution === 'uniform') ? ['\\sigma_i = \\frac{h_i}{\\sqrt{3}} \\text{ (uniform)}'] : []),
      '\\sigma_{gap} = \\sqrt{\\sum \\sigma_i^2}',
      ...(simulation?.cpk != null ? ['C_{pk} = \\frac{\\min(USL - \\mu,\\; \\mu - LSL)}{3\\sigma}'] : []),
    ],
    outputs: [
      primary('Mean gap', '\\mu_{gap}', mean, 'limitOfSize'),
      item('Nominal gap', '', nominal, 'limitOfSize'),
      ...range('Worst case', worstCase.min, worstCase.max),
      ...range(`${statisticalName}, ±3σ`, statistical.min, statistical.max),
      item('Standard deviation of the gap', '\\sigma_{gap}', statistical.sigma, 'limitOfSize'),
      ...(simulation
        ? [
            ...range('Monte Carlo, middle 99.73%', simulation.lowPercentile, simulation.highPercentile),
            ...range('Monte Carlo, all samples', simulation.min, simulation.max),
            item('Monte Carlo mean', '', simulation.mean, 'limitOfSize'),
            item('Monte Carlo standard deviation', '', simulation.sigma, 'limitOfSize'),
            ...(simulation.outOfSpec ? [item('Out of spec, parts per million', '', simulation.outOfSpec.ppm, 'number')] : []),
            ...(simulation.cpk === null ? [] : [item('Cpk', 'C_{pk}', simulation.cpk, 'number')]),
          ]
        : []),
    ],
    checks: [
      ...check('Worst case', worstCase.min, worstCase.max),
      ...check(`${statisticalName}, ±3σ`, statistical.min, statistical.max),
      ...(simulation ? check('Monte Carlo, middle 99.73%', simulation.lowPercentile, simulation.highPercentile) : []),
    ],
    warnings: [
      ...rows.filter(rowWarning).map((row) => `${row.id}: ${rowWarning(row)}`),
      ...(simulation && sampleWarning(simulation.count) ? [sampleWarning(simulation.count)] : []),
    ],
    notes: [
      'The stack is one-dimensional. The dimensions are taken as independent of each other, and each process as centered between its limits.',
      ...(simulation
        ? [
            'Monte Carlo passes or fails on the middle 99.73% of samples, the same ±3σ basis as the statistical result.',
            'Normal dimensions are not cut off at their limits, so a few samples fall outside them.',
          ]
        : []),
    ],
    references: [
      `${handbook}, 2.5.4.1 (standard deviation from limits)`,
      `${handbook}, 2.5.5.2 (standard deviation of a sum)`,
      ...(simulation?.cpk != null ? [`${handbook}, 6.1.6 (Cpk)`] : []),
    ],
    diagram: { ...analysis, simulation },
  })
}
