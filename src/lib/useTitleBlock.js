import { useState } from 'react'
import { titleFields } from '@/lib/sheet'

const KEY = 'calc-sheet'

function read() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(KEY))
  } catch {
    // Blocked or damaged storage only means starting with empty fields
  }
  return Object.fromEntries(titleFields.map(({ key }) => [key, typeof saved?.[key] === 'string' ? saved[key] : '']))
}

// The title block's fields as typed, remembered for the next sheet
export function useTitleBlock() {
  const [titleBlock, setTitleBlock] = useState(read)
  const setField = (key, text) => {
    const next = { ...titleBlock, [key]: text }
    setTitleBlock(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // The sheet still prints what was typed
    }
  }
  return [titleBlock, setField]
}
