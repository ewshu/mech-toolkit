import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { convertAll, convertField, parseSearch, toSearch } from '@/lib/calculatorState'
import { getUnitSystem, setUnitSystem, useUnitSystem } from '@/lib/unitSystem'

// Keeps a calculator's inputs, the address bar, and the Metric / Imperial switch in step.
// `spec` is described in calculatorState.js and must not change between renders.
export function useCalculatorState(spec) {
  const { search } = useLocation()
  const navigate = useNavigate()
  const system = useUnitSystem()
  const [state, setState] = useState(() => parseSearch(spec, search, system))
  const lastSearch = useRef(null) // the query string this page last read or wrote
  const lastSystem = useRef(system)

  useLayoutEffect(() => {
    if (search !== lastSearch.current) {
      // First load, or a different link opened in the same tab
      lastSearch.current = search
      const next = parseSearch(spec, search, getUnitSystem())
      lastSystem.current = next.system
      setUnitSystem(next.system, { save: false })
      setState(next)
    } else if (getUnitSystem() !== lastSystem.current) {
      // The switch in the header was used
      lastSystem.current = getUnitSystem()
      setState((current) => convertAll(spec, current, lastSystem.current))
    }
  }, [spec, search, system])

  useEffect(() => {
    const next = toSearch(spec, state)
    if (next === lastSearch.current) return
    lastSearch.current = next
    navigate({ search: next }, { replace: true })
  }, [spec, state, navigate])

  const update = (changes) =>
    setState((current) => ({
      ...current,
      choices: { ...current.choices, ...changes.choices },
      fields: { ...current.fields, ...changes.fields },
    }))

  return {
    ...state,
    update,
    setChoice: (key, value) => update({ choices: { [key]: value } }),
    setText: (key, text) => update({ fields: { [key]: { ...state.fields[key], text } } }),
    setUnit: (key, unit) => update({ fields: { [key]: convertField(state.fields[key], spec.fields[key].quantity, unit) } }),
  }
}
