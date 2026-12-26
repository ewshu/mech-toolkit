import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-react'
import SegmentedControl from '@/components/SegmentedControl'
import { rowWarning } from '@/engine/stackup/stack'
import { cn } from '@/lib/utils'

const columns = {
  id: 'Id',
  description: 'Description',
  nominal: 'Nominal',
  plus: 'Plus',
  minus: 'Minus',
  direction: 'Direction',
  distribution: 'Distribution',
  k: 'k',
}
const lengths = ['nominal', 'plus', 'minus']
const directions = [
  { value: '1', label: '+' },
  { value: '-1', label: '−' },
]
const actions = [
  { id: 'up', label: 'Move up', icon: ArrowUp },
  { id: 'down', label: 'Move down', icon: ArrowDown },
  { id: 'duplicate', label: 'Duplicate', icon: Copy },
  { id: 'delete', label: 'Delete', icon: Trash2 },
]
// One line per row on a wide screen, two on a tablet, a small form on a phone
const grid = 'lg:grid-cols-[52px_minmax(0,1fr)_88px_76px_76px_64px_92px_44px_auto] lg:gap-x-1.5'

// One stop for Tab, with the arrow keys moving between the buttons, so tabbing through the table stays quick
function RowActions({ name, rowKey, first, last, onAction }) {
  const [current, setCurrent] = useState(0)
  const off = { up: first, down: last }

  const move = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (current + step + actions.length) % actions.length
    setCurrent(next)
    event.currentTarget.children[next].focus()
  }

  return (
    <div role="toolbar" aria-label={`Actions for ${name}`} onKeyDown={move} className="flex justify-end">
      {actions.map(({ id, label, icon: Icon }, i) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={`${label}, ${name}`}
          // Not `disabled`, which would drop the focus when a row reaches the end of the table
          aria-disabled={off[id] || undefined}
          tabIndex={i === current ? 0 : -1}
          data-cell={`${rowKey}:${id}`}
          onFocus={() => setCurrent(i)}
          onClick={() => !off[id] && onAction(id)}
          className={cn('rounded-md p-[7px] text-sub transition-colors hover:bg-line hover:text-ink', off[id] && 'opacity-30')}
        >
          <Icon size={14} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

function Cell({ label, className, children }) {
  return (
    <div className={cn('min-w-0', className)}>
      <span aria-hidden="true" className="mb-0.5 block truncate font-sans text-[12px] text-sub lg:hidden">
        {label}
      </span>
      {children}
    </div>
  )
}

// What to tell the reader about a row, or null. A row with no numbers yet gets a prompt instead of three errors.
function messageFor(row, errors, values, labels) {
  const blank = lengths.every((column) => row[column].trim() === '')
  const problems = Object.entries(errors).filter(([column]) => !(blank && lengths.includes(column)))
  if (problems.length) return { bad: true, text: problems.map(([column, message]) => `${labels[column]}: ${message}`).join(' ') }
  if (blank) return { bad: false, text: 'Enter the nominal, plus, and minus values. Minus is signed, such as -0.05.' }
  const warning = rowWarning(values)
  return warning ? { bad: true, text: warning } : null
}

// The dimensions, one row each. `rows` and `errors` match by index, as do `values`, the rows as numbers.
// `focus` is { cell, id } and moves the keyboard focus to that cell whenever it changes.
export default function StackTable({ rows, errors, values, unit, active, focus, onActive, onChange, onAction, onEnterLast }) {
  const list = useRef(null)
  const labels = { ...columns, ...Object.fromEntries(lengths.map((column) => [column, `${columns[column]} (${unit})`])) }

  useEffect(() => {
    if (focus) list.current?.querySelector(`[data-cell="${focus.cell}"]`)?.focus()
  }, [focus])

  return (
    <div className="pt-4 font-sans">
      <div aria-hidden="true" className={cn('hidden gap-y-1 px-1 pb-1 text-[12px] text-sub lg:grid', grid)}>
        {Object.keys(columns).map((column) => (
          <span key={column} className={cn('truncate', lengths.includes(column) && 'text-right')}>
            {labels[column]}
          </span>
        ))}
        <span className="w-[112px]" />
      </div>
      <ol ref={list} aria-label="Dimensions" className="divide-y divide-dashed divide-dash border-y border-dashed border-dash">
        {rows.map((row, index) => {
          const name = row.id.trim() || `row ${index + 1}`
          const message = messageFor(row, errors[index], values[index], columns)
          const messageId = `${row.key}-message`

          const input = (column, className) => (
            <input
              type="text"
              inputMode={column === 'id' || column === 'description' ? undefined : 'text'}
              autoComplete="off"
              aria-label={`${labels[column]}, ${name}`}
              aria-invalid={Boolean(errors[index][column] && row[column].trim() !== '')}
              aria-describedby={message ? messageId : undefined}
              data-cell={`${row.key}:${column}`}
              value={row[column]}
              disabled={column === 'k' && row.distribution === 'uniform'}
              onChange={(event) => onChange(row.key, { [column]: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && index === rows.length - 1) {
                  event.preventDefault()
                  onEnterLast()
                }
              }}
              className={cn('field disabled:opacity-40', className)}
            />
          )

          return (
            <li
              key={row.key}
              data-row={row.key}
              onMouseEnter={() => onActive(row.key)}
              onMouseLeave={() => onActive(null)}
              onFocus={() => onActive(row.key)}
              onBlur={() => onActive(null)}
              className={cn('grid grid-cols-12 items-end gap-2 px-1 py-2 lg:items-center lg:py-1.5', grid, active === row.key && 'bg-hover')}
            >
              <Cell label={labels.id} className="col-span-4 md:col-span-2 lg:col-span-1">
                {input('id')}
              </Cell>
              <Cell label={labels.description} className="col-span-8 md:col-span-4 lg:col-span-1">
                {input('description')}
              </Cell>
              {lengths.map((column) => (
                <Cell key={column} label={labels[column]} className="col-span-4 md:col-span-2 lg:col-span-1">
                  {input(column, 'text-right')}
                </Cell>
              ))}
              <Cell label={labels.direction} className="col-span-4 md:col-span-2 lg:col-span-1">
                <SegmentedControl
                  label={`Direction, ${name}`}
                  options={directions}
                  value={row.direction}
                  onChange={(direction) => onChange(row.key, { direction })}
                />
              </Cell>
              <Cell label={labels.distribution} className="col-span-5 md:col-span-3 lg:col-span-1">
                <select
                  aria-label={`Distribution, ${name}`}
                  value={row.distribution}
                  onChange={(event) => onChange(row.key, { distribution: event.target.value })}
                  className="field"
                >
                  <option value="normal">Normal</option>
                  <option value="uniform">Uniform</option>
                </select>
              </Cell>
              <Cell label={labels.k} className="col-span-3 md:col-span-2 lg:col-span-1">
                {input('k', 'text-right')}
              </Cell>
              <div className="col-span-12 md:col-span-5 lg:col-span-1">
                <RowActions
                  name={name}
                  rowKey={row.key}
                  first={index === 0}
                  last={index === rows.length - 1}
                  onAction={(action) => onAction(action, index)}
                />
              </div>
              {message && (
                <p id={messageId} className={cn('col-span-full text-[13px]', message.bad ? 'text-warn' : 'text-sub')}>
                  {message.text}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
