import { useId, useState } from 'react'
import { FileText, Plus, TriangleAlert, Undo2 } from 'lucide-react'
import Button from '@/components/Button'
import CalcSheet from '@/components/CalcSheet'
import HowTo from '@/components/HowTo'
import Histogram from '@/components/Histogram'
import Page from '@/components/Page'
import ParetoBars from '@/components/ParetoBars'
import ResultActions from '@/components/ResultActions'
import Section from '@/components/Section'
import SegmentedControl from '@/components/SegmentedControl'
import StackFile from '@/components/StackFile'
import StackLoop from '@/components/StackLoop'
import StackTable from '@/components/StackTable'
import Working from '@/components/Working'
import { formatNumber, formatQuantity } from '@/engine/format'
import { sampleCounts, sampleWarning } from '@/engine/stackup/montecarlo'
import { solveStack } from '@/engine/stackup/solve'
import { emptyStack, newRow, nextId, readStack, systemFor, withCsvRows, withRows } from '@/lib/stackState'
import { stackUp } from '@/lib/tools'
import { useMonteCarlo } from '@/lib/useMonteCarlo'
import { useSheet } from '@/lib/useSheet'
import { useStack } from '@/lib/useStack'

const { title } = stackUp
const countLabels = { 10000: '10k', 100000: '100k', 1000000: '1M' }
const PAGE_HEIGHT = 780 // px, a chart this tall still fits on Letter with its heading
const bases = [
  { value: 'statistical', label: 'Statistical' },
  { value: 'worstCase', label: 'Worst case' },
]

function LabelledField({ label, value, onChange, unit, error, hint }) {
  const id = `stack-${label.toLowerCase().replaceAll(/[^a-z]+/g, '-')}`
  const message = error || hint
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[14px] text-text">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-message` : undefined}
          className="field text-right"
        />
        {unit && <span className="font-sans text-[14px] text-sub">{unit}</span>}
      </div>
      {message && (
        <p id={`${id}-message`} className={`mt-1 font-sans text-[13px] ${error ? 'text-warn' : 'text-sub'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

// One method's range against the limits. `range` is { min, max, pass }, or null while there is nothing to show.
function MethodPanel({ name, basis, range, unit, waiting, children }) {
  return (
    <section aria-label={name} className="rounded-lg border border-line bg-panel p-4 font-sans tabular-nums">
      <h3 className="text-[14px] font-medium text-ink">{name}</h3>
      <p className="mt-0.5 text-[13px] leading-snug text-sub">{basis}</p>
      {range ? (
        <dl className="mt-3 divide-y divide-dashed divide-dash border-t border-dashed border-dash text-[14px]">
          {[
            ['Smallest gap', range.min],
            ['Largest gap', range.max],
          ].map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-2 py-2">
              <dt className="text-text">{label}</dt>
              <dd className="whitespace-nowrap text-[17px] font-medium text-ink">
                {formatQuantity(value, unit, 'limitOfSize')} <span className="text-[14px] font-normal text-sub">{unit}</span>
              </dd>
            </div>
          ))}
          {range.pass !== null && (
            <div className="flex items-center justify-between gap-2 py-2">
              <dt className="text-text">Against the limits</dt>
              <dd className={`flex items-center gap-2 font-medium ${range.pass ? 'text-beli' : 'text-warn'}`}>
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
                {range.pass ? 'Pass' : 'Fail'}
              </dd>
            </div>
          )}
          {children}
        </dl>
      ) : (
        <p role="status" className="mt-3 border-t border-dashed border-dash pt-3 text-[14px] text-sub">
          {waiting}
        </p>
      )}
    </section>
  )
}

function Detail({ label, children }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-2 py-2">
      <dt className="text-text">{label}</dt>
      <dd className="ml-auto whitespace-nowrap text-right font-medium text-ink">{children}</dd>
    </div>
  )
}

function UndoNotice({ message, onUndo }) {
  const id = useId()
  return (
    <p className="flex flex-wrap items-center gap-2 pt-3">
      <span id={id}>{message}</span>
      <Button icon={Undo2} onClick={onUndo} aria-describedby={id}>
        Undo
      </Button>
    </p>
  )
}

export default function StackUp() {
  const { stack, source, undo, replaced, link, edit, showUnit, undoLast, undoReplace, openSaved, settleAddress } = useStack()
  const sheet = useSheet(settleAddress)
  const { unit, rows, file } = stack
  const read = readStack(stack)
  const { inputs, canSolve, canRun } = read

  const { simulation, progress, error, last } = useMonteCarlo(canSolve && canRun ? inputs : null)
  const result = canSolve ? solveStack(inputs, simulation) : null
  const analysis = result?.diagram

  const [active, setActive] = useState(null)
  const [basis, setBasis] = useState('statistical')
  const [focus, setFocus] = useState(null)
  const focusOn = (key, column) => setFocus({ cell: `${key}:${column}` })

  const set = (values) => edit((current) => ({ ...current, ...values }))
  const setRows = (next, message) => edit((current) => withRows(current, next), message)

  const addRow = () => {
    const row = newRow(rows)
    setRows([...rows, row])
    focusOn(row.key, 'description')
  }

  const act = (action, index) => {
    const row = rows[index]
    const rest = rows.filter((_, i) => i !== index)
    if (action === 'delete') {
      setRows(rest, `Deleted ${row.id.trim() || `row ${index + 1}`}.`)
      setActive(null)
      const next = rest[index] ?? rest.at(-1)
      if (next) focusOn(next.key, 'delete')
    } else if (action === 'duplicate') {
      const copy = newRow(rows, { ...row, id: nextId(rows) })
      setRows(rows.toSpliced(index + 1, 0, copy))
      focusOn(copy.key, 'id')
    } else {
      setRows(rest.toSpliced(index + (action === 'up' ? -1 : 1), 0, row))
      focusOn(row.key, action)
    }
  }

  const reset = () => {
    edit((current) => emptyStack(current.unit), 'The stack-up was reset.')
    setActive(null)
  }

  const loadFile = (fileRows, fileUnit, name) => {
    edit((current) => withCsvRows(current, fileRows, fileUnit, name), `Loaded ${fileRows.length} dimensions from ${name}, in ${fileUnit}.`)
    showUnit(fileUnit)
  }

  const length = (value) => (
    <>
      {formatQuantity(value, unit, 'limitOfSize')} <span className="font-normal text-sub">{unit}</span>
    </>
  )
  const monteCarloRange = simulation && { min: simulation.lowPercentile, max: simulation.highPercentile, pass: simulation.pass }
  const waiting = !canRun ? 'Fix the seed to run the simulation.' : (error ?? `Running, ${Math.round(progress * 100)}% done`)
  const drawnRows = inputs.rows.map((row, i) => ({ ...row, key: rows[i].key }))
  const sharesOn = (chosen) => (analysis?.contributions[chosen] ?? []).map(({ index, share }) => ({ ...drawnRows[index], index, share }))
  const weightsOf = (items) => {
    const weights = []
    for (const { index, share } of items) weights[index] = share
    return weights
  }
  const shares = sharesOn(basis)
  const loopNote = 'Heavier arrows contribute more. Short lengths are drawn longer than scale so they can be seen.'

  if (sheet.open && result) {
    // The sheet always uses the statistical basis, whichever one the page is showing
    const printed = sharesOn('statistical')
    return (
      <CalcSheet
        result={result}
        system={systemFor[unit]}
        charts={[
          {
            title: 'Dimension loop',
            drawing: (
              <>
                <StackLoop rows={drawnRows} gap={analysis.nominal} unit={unit} weights={weightsOf(printed)} pageHeight={PAGE_HEIGHT} />
                <p>{loopNote}</p>
              </>
            ),
          },
          { title: 'Contributions, as a share of the variance', drawing: <ParetoBars items={printed} label="Share of the variance" pageHeight={PAGE_HEIGHT} /> },
          ...(simulation
            ? [{ title: 'Simulated gaps', drawing: <Histogram simulation={simulation} limits={simulation.limits} unit={unit} printed /> }]
            : []),
        ]}
        link={link()}
        waiting={canRun && !simulation && !error ? `Waiting for the simulation, ${Math.round(progress * 100)}% done.` : null}
        onClose={sheet.close}
      />
    )
  }

  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        {source === 'link' && (
          <p className="pt-3 font-sans text-[14px] text-text">
            This stack came from a link. Your own saved stack stays as it is until you edit this one.{' '}
            <button type="button" onClick={openSaved} className="underline underline-offset-4 hover:text-ink">
              Open my saved stack
            </button>
          </p>
        )}
        {source === 'broken' && (
          <p className="pt-3 font-sans text-[14px] text-warn">
            The stack in this link could not be read. The link may have been cut short, so ask for it again.
          </p>
        )}
        <HowTo />
        {file && (
          <p className="flex items-start gap-1.5 pt-3 font-sans text-[14px] text-text">
            <FileText size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-sub" />
            <span className="min-w-0 break-words">
              CSV file: <span className="font-medium text-ink">{file.name}</span>
              {file.edited && <span className="text-sub"> (rows edited since import)</span>}
            </span>
          </p>
        )}
        {rows.length === 0 ? (
          <p className="pt-3">Add the first dimension in your loop, or import a CSV.</p>
        ) : (
          <StackTable
            rows={rows}
            errors={read.rowErrors}
            values={inputs.rows}
            unit={unit}
            active={active}
            focus={focus}
            onActive={setActive}
            onChange={(key, values) => setRows(rows.map((row) => (row.key === key ? { ...row, ...values } : row)))}
            onAction={act}
            onEnterLast={addRow}
          />
        )}
        <StackFile rows={read.typed} canExport={read.rowsValid} unit={unit} onLoad={loadFile} onReset={reset}>
          <Button icon={Plus} onClick={addRow}>
            Add dimension
          </Button>
        </StackFile>
        <div role="status" className="font-sans text-[13px] text-sub">
          {replaced && <UndoNotice message="Your previous stack was replaced." onUndo={undoReplace} />}
          {undo && <UndoNotice message={undo.message} onUndo={undoLast} />}
        </div>
      </Section>

      {rows.length > 0 && (
        <>
          <Section title="Limits and simulation">
            <div className="grid grid-cols-2 gap-4 pt-4 md:grid-cols-4">
              <LabelledField
                label="Lower limit (LSL)"
                value={stack.lower}
                onChange={(lower) => set({ lower })}
                unit={unit}
                error={read.limitErrors.lower}
                hint="Optional"
              />
              <LabelledField
                label="Upper limit (USL)"
                value={stack.upper}
                onChange={(upper) => set({ upper })}
                unit={unit}
                error={read.limitErrors.upper}
                hint="Optional"
              />
              <div>
                <span className="mb-1 block font-sans text-[14px] text-text">Samples</span>
                <SegmentedControl
                  label="Samples"
                  options={sampleCounts.map((count) => ({ value: String(count), label: countLabels[count] }))}
                  value={String(stack.count)}
                  onChange={(count) => set({ count: Number(count) })}
                />
              </div>
              <LabelledField
                label="Seed"
                value={stack.seed}
                onChange={(seed) => set({ seed })}
                error={read.runErrors.seed}
                hint="The same seed gives the same samples."
              />
            </div>
          </Section>

          <Section title="Results">
            {result ? (
              <>
                <p className="pt-3 font-sans text-[14px] text-text">
                  Nominal gap {length(analysis.nominal)}
                  {analysis.mean !== analysis.nominal && <>, mean gap {length(analysis.mean)} once the tolerances are centered</>}
                </p>
                <div className="grid items-start gap-4 pt-3 lg:grid-cols-3">
                  <MethodPanel
                    name="Worst case"
                    basis="Every dimension at its worst limit."
                    range={analysis.worstCase}
                    unit={unit}
                  />
                  <MethodPanel
                    name="Statistical"
                    basis={analysis.statistical.isClassicRss ? 'Mean ±3σ, by root sum square (RSS).' : 'Mean ±3σ.'}
                    range={analysis.statistical}
                    unit={unit}
                  >
                    <Detail label="Standard deviation">{length(analysis.statistical.sigma)}</Detail>
                  </MethodPanel>
                  <MethodPanel
                    name="Monte Carlo"
                    basis="Middle 99.73% of samples, the same ±3σ basis as Statistical."
                    range={monteCarloRange}
                    unit={unit}
                    waiting={waiting}
                  >
                    {simulation && (
                      <>
                        {simulation.outOfSpec && (
                          <>
                            <Detail label="Out of spec">
                              {formatNumber(simulation.outOfSpec.ppm)} <span className="font-normal text-sub">ppm</span>
                            </Detail>
                            <Detail label="Below LSL, above USL">
                              {formatNumber(simulation.outOfSpec.below * 100)}%, {formatNumber(simulation.outOfSpec.above * 100)}%
                            </Detail>
                          </>
                        )}
                        {simulation.cpk !== null && <Detail label="Cpk">{formatNumber(simulation.cpk, 3)}</Detail>}
                        <Detail label="Mean">{length(simulation.mean)}</Detail>
                        <Detail label="Standard deviation">{length(simulation.sigma)}</Detail>
                        <Detail label="All samples">
                          {formatQuantity(simulation.min, unit, 'limitOfSize')} to {length(simulation.max)}
                        </Detail>
                        {sampleWarning(simulation.count) && (
                          <div className="flex gap-2 py-2 text-[13px] leading-snug text-sub">
                            <TriangleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                            {sampleWarning(simulation.count)}
                          </div>
                        )}
                      </>
                    )}
                  </MethodPanel>
                </div>
              </>
            ) : (
              <p className="pt-3 font-sans text-[14px] text-sub">
                {read.rowsValid ? 'Fix the marked limits to see the results.' : 'Fill in every row to see the results.'}
              </p>
            )}
            <div className="pt-3">
              <ResultActions sheet={result && sheet} getLink={link} />
            </div>
          </Section>
        </>
      )}

      {result && (
        <>
          <Section title="Dimension loop">
            <StackLoop
              rows={drawnRows}
              gap={analysis.nominal}
              unit={unit}
              weights={weightsOf(shares)}
              active={active}
              onActive={setActive}
              onPick={(key) => focusOn(key, 'nominal')}
            />
            <p className="pt-1 font-sans text-[13px] text-sub">{loopNote}</p>
          </Section>
          <Section title="Contributions">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
              <p className="font-sans text-[14px] text-text">Tighten the tolerances at the top first.</p>
              <SegmentedControl label="Basis" options={bases} value={basis} onChange={setBasis} />
            </div>
            <ParetoBars
              items={shares}
              label={basis === 'statistical' ? 'Share of the variance' : 'Share of the worst-case tolerance'}
              active={active}
              onActive={setActive}
            />
          </Section>
          {(simulation || last) && (
            <Section title="Simulated gaps">
              <div className={simulation ? '' : 'opacity-50'}>
                <Histogram simulation={simulation ?? last} limits={(simulation ?? last).limits} unit={unit} />
              </div>
            </Section>
          )}
          <Working result={result} />
        </>
      )}
    </Page>
  )
}
