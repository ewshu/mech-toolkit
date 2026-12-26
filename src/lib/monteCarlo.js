// Runs a simulation in a Web Worker, so a million samples don't freeze the page.
// Returns a promise for the result of simulateStack. Abort `signal` to stop a run that is out of date.
export function runMonteCarlo(inputs, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted()
    const worker = new Worker(new URL('../engine/stackup/worker.js', import.meta.url), { type: 'module' })
    const stop = () => finish(reject, signal.reason)
    const finish = (settle, value) => {
      worker.terminate()
      signal?.removeEventListener('abort', stop)
      settle(value)
    }
    signal?.addEventListener('abort', stop)
    worker.onmessage = ({ data }) => {
      if (data.result) finish(resolve, data.result)
      else if (data.error) finish(reject, new Error(data.error))
      else onProgress?.(data.progress)
    }
    worker.onerror = (event) => finish(reject, new Error(event.message || 'The simulation could not start'))
    worker.postMessage(inputs)
  })
}
