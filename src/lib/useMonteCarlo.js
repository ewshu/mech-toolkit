import { useEffect, useState } from 'react'
import { runMonteCarlo } from '@/lib/monteCarlo'

const PAUSE = 250 // ms without typing before a run starts

// Runs the simulation again whenever the inputs change. Pass null while they can't be used.
// `simulation` belongs to the current inputs, or is null while running. `last` is the most recent finished run,
// so the chart can stay up, dimmed, until the next one is ready.
export function useMonteCarlo(inputs) {
  const [run, setRun] = useState({ key: null, progress: 0 })
  const [last, setLast] = useState(null)
  const key = inputs && JSON.stringify(inputs)

  useEffect(() => {
    if (!key) return undefined
    const controller = new AbortController()
    const { signal } = controller
    const update = (values) => !signal.aborted && setRun({ key, progress: 0, ...values })
    const timer = setTimeout(() => {
      const parsed = JSON.parse(key)
      runMonteCarlo(parsed, { signal, onProgress: (progress) => update({ progress }) }).then(
        (simulation) => {
          update({ simulation })
          if (!signal.aborted) setLast(simulation)
        },
        (error) => update({ error: error.message }),
      )
    }, PAUSE)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key])

  const current = key && run.key === key ? run : { progress: 0 }
  return {
    simulation: current.simulation ?? null,
    progress: current.progress,
    error: current.error ?? null,
    last: key ? last : null,
  }
}
