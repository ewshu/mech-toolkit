// Runs the Monte Carlo simulation off the main thread. Started by src/lib/monteCarlo.js.
// Takes the inputs of simulateStack and answers with { progress }, then { result } or { error }.
import { simulateStack } from './montecarlo.js'

self.onmessage = ({ data }) => {
  try {
    const result = simulateStack(data, (progress) => self.postMessage({ progress }))
    self.postMessage({ result })
  } catch (error) {
    self.postMessage({ error: error.message })
  }
}
