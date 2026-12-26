import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { convertStack, decodeStack, emptyStack, encodeStack, systemFor, unitFor } from '@/lib/stackState'
import { getUnitSystem, setUnitSystem, useUnitSystem } from '@/lib/unitSystem'

const KEY = 'stack-up'
const ADDRESS_DELAY = 300 // ms; browsers refuse to update the address on every keystroke

function readSaved() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function save(text) {
  try {
    localStorage.setItem(KEY, text)
  } catch {
    // Storage can be blocked; the page still works, and the link still holds the stack
  }
}

// `source` is "link" when a link's stack is shown in place of a different saved one, or "broken" for a bad link
function load(search) {
  // URLSearchParams turns + into a space
  const text = new URLSearchParams(search).get('s')?.replaceAll(' ', '+')
  const saved = readSaved()
  const linked = decodeStack(text)
  const own = decodeStack(saved)
  const hasOwn = Boolean(own?.rows.length)
  if (linked && hasOwn && saved !== text) return { stack: linked, source: 'link' }
  // `edited` from the start for the saved stack itself, so that switching its unit is saved too
  if (linked) return { stack: linked, source: null, edited: hasOwn }
  return { stack: own ?? emptyStack(unitFor[getUnitSystem()]), source: text ? 'broken' : null, edited: hasOwn }
}

// Keeps the stack, the address bar, localStorage, and the Metric / Imperial switch in step.
// Opening someone's link never overwrites the saved stack; editing it does.
export function useStack() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const system = useUnitSystem()
  const [state, setState] = useState(() => load(search))
  const lastSearch = useRef(null)
  const lastSystem = useRef(null)

  useLayoutEffect(() => {
    const show = (next) => {
      lastSystem.current = systemFor[next.stack.unit]
      setUnitSystem(lastSystem.current, { save: false })
      setState(next)
    }
    if (search !== lastSearch.current) {
      // First load, or a different link opened in the same tab
      lastSearch.current = search
      show(load(search))
    } else if (getUnitSystem() !== lastSystem.current) {
      // The switch in the header was used
      lastSystem.current = getUnitSystem()
      setState((current) => ({ ...current, undo: null, stack: convertStack(current.stack, unitFor[lastSystem.current]) }))
    }
  }, [search, system])

  const { stack, edited } = state
  const text = encodeStack(stack)

  useEffect(() => {
    if (edited) save(text)
  }, [edited, text])

  useEffect(() => {
    const next = stack.rows.length || edited ? `?s=${text}` : ''
    if (next === lastSearch.current) return undefined
    const timer = setTimeout(() => {
      if (next === lastSearch.current) return
      lastSearch.current = next
      navigate({ search: next }, { replace: true })
    }, ADDRESS_DELAY)
    return () => clearTimeout(timer)
  }, [stack.rows.length, edited, text, navigate])

  const restore = (old, rest) => {
    lastSystem.current = systemFor[old.unit]
    setUnitSystem(lastSystem.current, { save: false })
    setState((current) => ({ ...current, ...rest, stack: old, edited: true, source: null, undo: null }))
  }

  return {
    stack,
    source: state.source,
    undo: state.undo,
    // The saved stack that editing a link's stack replaced, or undefined. Typing goes on after the first change,
    // so unlike `undo` this stays until it is used or the page is left.
    replaced: state.replaced,
    // The full address, even in the moment before the address bar catches up
    link: () => `${window.location.href.split('#')[0]}#/stack-up?s=${text}`,
    // `change` takes the current stack and returns the next. With `message`, the change can be undone.
    edit: (change, message) => {
      // Read now, not when the link was opened, in case another tab has saved since
      const own = state.source === 'link' ? decodeStack(readSaved()) : null
      setState((current) => ({
        stack: { ...change(current.stack), before: undefined },
        edited: true,
        source: null,
        undo: message ? { message, stack: current.stack } : null,
        replaced: current.replaced ?? (own?.rows.length ? own : undefined),
      }))
    },
    // For a file in another unit, after `edit` has put its rows in
    showUnit: (unit) => {
      lastSystem.current = systemFor[unit]
      setUnitSystem(systemFor[unit], { save: false })
    },
    undoLast: () => restore(state.undo.stack),
    undoReplace: () => restore(state.replaced, { replaced: undefined }),
    // Brings the address bar up to date now, and returns its query string
    settleAddress: () => {
      const next = `?s=${text}`
      if (next !== lastSearch.current) {
        lastSearch.current = next
        navigate({ search: next }, { replace: true })
      }
      return next
    },
    openSaved: () => navigate({ search: '' }, { replace: true }),
  }
}
