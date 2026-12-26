import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Upload } from 'lucide-react'
import Button from '@/components/Button'
import SegmentedControl from '@/components/SegmentedControl'
import { csvUnits, formatStackCsv, parseStackCsv } from '@/engine/stackup/csv'

const LARGEST = 1_000_000 // bytes
const MOST_ERRORS = 8
const unitOptions = csvUnits.map((unit) => ({ value: unit, label: unit }))

const describe = ({ row, column, message }) => `Row ${row}${column ? `, ${column}` : ''}: ${message}`

function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}

// Import and export buttons, with the unit question and any errors below them. `rows` are numbers in `unit`.
// `onLoad(rows, unit, name)` gets a file's rows once its unit is known. `onReset` starts again with an empty stack.
export default function StackFile({ rows, canExport, unit, onLoad, onReset, children }) {
  const picker = useRef(null)
  const question = useRef(null)
  const importButton = useRef(null)
  const [errors, setErrors] = useState([])
  const [waiting, setWaiting] = useState(null) // a file that doesn't give its unit: { rows, name, unit }

  const asking = waiting !== null
  useEffect(() => {
    if (asking) question.current?.focus()
  }, [asking])

  const read = async (event) => {
    const [file] = event.target.files
    event.target.value = '' // so choosing the same file again still counts as a change
    if (!file) return
    setErrors([])
    setWaiting(null)
    if (file.size > LARGEST) {
      setErrors([`${file.name} is too large to be a stack. The limit is 1 MB.`])
      return
    }
    const parsed = parseStackCsv(await file.text())
    if (parsed.errors.length) {
      const more = parsed.errors.length - MOST_ERRORS
      setErrors([
        `${file.name} was not loaded. Fix these and import it again:`,
        ...parsed.errors.slice(0, MOST_ERRORS).map(describe),
        ...(more > 0 ? [`And ${more} more.`] : []),
      ])
    } else if (parsed.unit) onLoad(parsed.rows, parsed.unit, file.name)
    else setWaiting({ rows: parsed.rows, name: file.name, unit })
  }

  const close = () => {
    setWaiting(null)
    importButton.current?.focus()
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 pt-3">
        {children}
        <Button ref={importButton} icon={Upload} onClick={() => picker.current.click()}>
          Import CSV
        </Button>
        <input ref={picker} type="file" accept=".csv,text/csv" onChange={read} aria-label="CSV file" tabIndex={-1} className="hidden" />
        {rows.length > 0 && (
          <Button
            icon={Download}
            onClick={() => {
              if (canExport) download(formatStackCsv(rows, unit), 'stack-up.csv')
              setErrors(canExport ? [] : ['Fix the marked rows, then export.'])
            }}
          >
            Export CSV
          </Button>
        )}
        {rows.length > 0 && (
          <Button
            icon={RotateCcw}
            onClick={() => {
              setErrors([])
              close() // this button is about to go, so the focus moves to Import CSV
              onReset()
            }}
          >
            Reset stack-up
          </Button>
        )}
      </div>
      {waiting && (
        <div
          ref={question}
          role="group"
          aria-label="Unit of the file"
          tabIndex={-1}
          className="mt-3 rounded-lg border border-line bg-panel p-4 font-sans text-[14px] text-text"
        >
          <p>{waiting.name} has no unit column. Which unit are its lengths in?</p>
          <div className="flex flex-wrap items-center gap-2 pt-3">
            <SegmentedControl
              label="Unit"
              options={unitOptions}
              value={waiting.unit}
              onChange={(value) => setWaiting({ ...waiting, unit: value })}
            />
            <Button
              onClick={() => {
                onLoad(waiting.rows, waiting.unit, waiting.name)
                setWaiting(null)
              }}
            >
              Load file
            </Button>
            <Button onClick={close}>Cancel</Button>
          </div>
        </div>
      )}
      <div role="alert" className="font-sans text-[13px] text-warn">
        {errors.map((error) => (
          <p key={error} className="pt-1 first:pt-3">
            {error}
          </p>
        ))}
      </div>
    </>
  )
}
