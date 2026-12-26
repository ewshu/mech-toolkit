import { FileText } from 'lucide-react'
import Button from '@/components/Button'
import CopyLinkButton from '@/components/CopyLinkButton'

// What can be done with a result. `sheet` comes from useSheet; leave it out while there is nothing to export.
export default function ResultActions({ sheet, getLink }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {sheet && (
        <Button ref={sheet.button} icon={FileText} onClick={sheet.show}>
          Export calc sheet
        </Button>
      )}
      <CopyLinkButton getLink={getLink} />
    </div>
  )
}
