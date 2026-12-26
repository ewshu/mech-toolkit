import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'

// Set around drawings that must not follow the screen, such as those on a calc sheet
export const FixedWidth = createContext(null)

// The width of the container, so text in a drawing stays 12 px on every screen
export function useWidth(initial) {
  const ref = useRef(null)
  const fixed = useContext(FixedWidth)
  const [width, setWidth] = useState(initial)
  useLayoutEffect(() => {
    if (fixed || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [fixed])
  return [ref, fixed ?? width]
}
