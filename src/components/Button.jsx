import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

// The site's small button. `icon` is a lucide icon.
const Button = forwardRef(function Button({ icon: Icon, className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        'inline-flex shrink-0 items-center rounded-lg border border-line bg-panel px-2 py-1 text-xs text-text transition-colors hover:bg-hover',
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={12} aria-hidden="true" className="mr-1" />}
      {children}
    </button>
  )
})

export default Button
