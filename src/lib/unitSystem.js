import { useSyncExternalStore } from 'react'

// The Metric / Imperial choice, shared by the header and every calculator
const KEY = 'units'
const listeners = new Set()

function read() {
  try {
    return localStorage.getItem(KEY) === 'imperial' ? 'imperial' : 'metric'
  } catch {
    return 'metric'
  }
}

let current = read()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setUnitSystem(system) {
  current = system
  try {
    localStorage.setItem(KEY, system)
  } catch {
    // Storage can be blocked; the choice still works until the page is closed
  }
  listeners.forEach((listener) => listener())
}

export function useUnitSystem() {
  return useSyncExternalStore(subscribe, () => current)
}
