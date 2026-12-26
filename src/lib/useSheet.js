import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const addressSearch = () => {
  const [, query] = window.location.hash.split('?')
  return query ? `?${query}` : ''
}

// Whether the calc sheet is showing in place of the page. It has its own entry in the browser's history, so Back
// closes it and a refresh keeps it. `currentSearch` returns the query string if the address bar may be behind.
// The address is read when needed, because the router can hand over a new one slightly late.
export function useSheet(currentSearch) {
  const { state } = useLocation()
  const navigate = useNavigate()
  const button = useRef(null) // goes on the button that opens the sheet, to get the focus back
  const open = Boolean(state?.sheet)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus()
    wasOpen.current = open
  }, [open])

  return {
    open,
    button,
    show: () => navigate({ search: currentSearch?.() ?? addressSearch() }, { state: { sheet: true } }),
    close: () => {
      // The router numbers its history entries. The first has no page of ours behind it.
      if (window.history.state?.idx > 0) navigate(-1)
      else navigate({ search: addressSearch() }, { replace: true })
    },
  }
}
