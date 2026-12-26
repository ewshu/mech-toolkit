import { Link2 } from 'lucide-react'
import CopyButton from '@/components/CopyButton'

// The address bar holds the current inputs, so the link is the page's own address unless `getLink` says otherwise
export default function CopyLinkButton({ getLink = () => window.location.href }) {
  return (
    <CopyButton
      icon={Link2}
      getText={getLink}
      copied="Link copied"
      blocked="The browser blocked copying. Copy the address from the address bar instead."
    >
      Copy link
    </CopyButton>
  )
}
