import { useEffect, useRef } from 'react'
import { ArrowLeft, Copy, Printer } from 'lucide-react'
import Button from '@/components/Button'
import CopyButton from '@/components/CopyButton'
import Equation from '@/components/Equation'
import { sheetContent, sheetMarkdown, titleFields } from '@/lib/sheet'
import { DISCLAIMER, SITE_NAME } from '@/lib/site'
import { useTitleBlock } from '@/lib/useTitleBlock'
import { FixedWidth } from '@/lib/useWidth'

const CHART_WIDTH = 660 // px, fits between the margins of both Letter and A4

function Block({ title, children }) {
  return (
    <section className="mt-4">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto print:overflow-visible">
      <table>
        <thead>
          <tr>
            {columns.map(({ name, numeric }) => (
              <th key={name} scope="col" className={numeric ? 'text-right' : ''}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

const heads = (...names) => names.map((name) => ({ name, numeric: ['Value', 'Limit'].includes(name) }))
const symbolIn = (symbol) => symbol && <Equation latex={symbol} inline />

// Names and values, such as the inputs. The main result is in bold.
function Items({ label, rows }) {
  return (
    <Table columns={heads(label, 'Symbol', 'Value', 'Unit')}>
      {rows.map(({ name, symbol, value, unit, primary }) => (
        <tr key={name} className={primary ? 'font-semibold' : ''}>
          <td>{name}</td>
          <td>{symbolIn(symbol)}</td>
          <td className="text-right">{value}</td>
          <td>{unit}</td>
        </tr>
      ))}
    </Table>
  )
}

function List({ title, lines }) {
  if (!lines.length) return null
  return (
    <Block title={title}>
      <ul className="list-disc space-y-1 pl-4 pt-1.5">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </Block>
  )
}

// The printable view of a Result, black on white in both themes. `charts` are { title, drawing }, `link` reopens the
// calculation, and `waiting` says why the sheet isn't finished yet, if it isn't.
export default function CalcSheet({ result, system, charts, link, waiting, onClose }) {
  const [titleBlock, setField] = useTitleBlock()
  const heading = useRef(null)
  const content = sheetContent(result, system)
  const { title, comparison, checks } = content
  const part = titleBlock.part.trim()
  const date = new Date().toLocaleDateString('en-US', { dateStyle: 'long' })

  // Browsers suggest the page's title as the name of the PDF
  useEffect(() => {
    document.title = part ? `${part} ${title}` : title
  }, [part, title])

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }, [])

  return (
    <div className="mx-auto max-w-[740px] px-4 py-6 print:max-w-none print:p-0">
      <div className="mb-4 space-y-2 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Button icon={ArrowLeft} onClick={onClose}>
            Back to the calculation
          </Button>
          <Button icon={Printer} onClick={() => window.print()} disabled={Boolean(waiting)} className="disabled:opacity-50">
            Print or save as PDF
          </Button>
          <CopyButton
            icon={Copy}
            getText={() => sheetMarkdown(content, { titleBlock, date, link })}
            copied="Markdown copied"
            blocked="The browser blocked copying. Allow this site to use the clipboard, then try again."
            disabled={Boolean(waiting)}
            className="disabled:opacity-50"
          >
            Copy as Markdown
          </CopyButton>
        </div>
        <p role="status" className="font-sans text-[13px] text-sub">
          {waiting ?? 'Fill in the title block, then print. Choose Save as PDF in the print dialog.'}
        </p>
      </div>

      <main className="sheet">
        <div className="flex items-baseline justify-between gap-4">
          <h1 ref={heading} tabIndex={-1} className="text-[20px] font-semibold leading-tight outline-none">
            {title}
          </h1>
          <span className="shrink-0">{SITE_NAME}</span>
        </div>
        <div className="sheet-title mt-3 grid grid-cols-2 sm:grid-cols-6 print:grid-cols-6">
          {titleFields.map(({ key, label }, i) => (
            <label key={key} className={i < 2 ? 'sm:col-span-3 print:col-span-3' : 'sm:col-span-2 print:col-span-2'}>
              <span className="block text-[11px] text-sub">{label}</span>
              <input
                type="text"
                autoComplete="off"
                value={titleBlock[key]}
                onChange={(event) => setField(key, event.target.value)}
                className="w-full bg-transparent print:hidden"
              />
              {/* A text box cuts off long text, so print the text itself */}
              <span aria-hidden="true" className="hidden min-h-[20px] break-words print:block">
                {titleBlock[key]}
              </span>
            </label>
          ))}
          <div className="col-span-2 sm:col-span-2 print:col-span-2">
            <span className="block text-[11px] text-sub">Date</span>
            {date}
          </div>
        </div>

        <Block title="Inputs">
          <Items label="Input" rows={content.inputs} />
        </Block>
        {content.tables.map(({ title: name, columns, rows }) => (
          <Block key={name} title={name}>
            <Table columns={columns}>
              {rows.map((cells, i) => (
                <tr key={i}>
                  {cells.map((cell, column) => (
                    <td key={column} className={columns[column].numeric ? 'text-right' : 'break-words'}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </Table>
          </Block>
        ))}
        <Block title="Equations">
          <div className="grid gap-x-6 sm:grid-cols-2 print:grid-cols-2">
            {content.equations.map((latex) => (
              <Equation key={latex} latex={latex} />
            ))}
          </div>
        </Block>
        <Block title="Results">
          <Items label="Result" rows={content.outputs} />
          {comparison && (
            <div className="pt-3">
              <Table
                columns={[{ name: 'Result' }, { name: 'Symbol' }, ...comparison.columns.map((name) => ({ name, numeric: true })), { name: 'Unit' }]}
              >
                {comparison.rows.map(({ name, symbol, values, unit }) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{symbolIn(symbol)}</td>
                    {values.map((value, i) => (
                      <td key={i} className="text-right">
                        {value}
                      </td>
                    ))}
                    <td>{unit}</td>
                  </tr>
                ))}
              </Table>
            </div>
          )}
        </Block>
        <FixedWidth.Provider value={CHART_WIDTH}>
          {charts.map(({ title: name, drawing }) => (
            <figure key={name} className="sheet-chart mt-4">
              <h2>{name}</h2>
              {drawing}
            </figure>
          ))}
        </FixedWidth.Provider>
        {checks.length > 0 && (
          <Block title="Checks">
            <Table columns={heads('Check', 'Value', 'Limit', 'Unit', 'Pass or fail')}>
              {checks.map(({ label, value, limit, unit, verdict }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="text-right">{value}</td>
                  <td className="whitespace-nowrap text-right">{limit}</td>
                  <td>{unit}</td>
                  <td className="font-semibold">{verdict}</td>
                </tr>
              ))}
            </Table>
          </Block>
        )}
        <List title="Warnings" lines={content.warnings} />
        <List title="Notes" lines={content.notes} />
        <List title="References" lines={content.references} />
        <Block title="Disclaimer">
          <p className="pt-1.5">{DISCLAIMER}</p>
        </Block>
        <Block title="Live calculation">
          <p className="break-all pt-1.5">
            <a href={link}>{link}</a>
          </p>
        </Block>
      </main>
    </div>
  )
}
