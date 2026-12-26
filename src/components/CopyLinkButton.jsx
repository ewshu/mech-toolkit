import { useEffect, useState } from 'react'
import { Link2 } from 'lucide-react'

// The address bar holds the current inputs, so the link is the page's own address unless `getLink` says otherwise
export default function CopyLinkButton({ getLink = () => window.location.href }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => setMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [message])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getLink())
      setMessage('Link copied')
    } catch {
      setMessage('The browser blocked copying. Copy the address from the address bar instead.')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center rounded-lg border border-line bg-panel px-2 py-1 text-xs text-text transition-colors hover:bg-hover"
      >
        <Link2 size={12} aria-hidden="true" className="mr-1" />
        Copy link
      </button>
      <span role="status" className="font-sans text-[13px] text-sub">
        {message}
      </span>
    </div>
  )
}
