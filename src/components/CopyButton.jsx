import { useEffect, useState } from 'react'
import Button from '@/components/Button'

// Copies `getText()` and says whether it worked
export default function CopyButton({ icon, getText, copied, blocked, children, ...props }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => setMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [message])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText())
      setMessage(copied)
    } catch {
      setMessage(blocked)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button icon={icon} onClick={copy} {...props}>
        {children}
      </Button>
      <span role="status" className="font-sans text-[13px] text-sub">
        {message}
      </span>
    </div>
  )
}
