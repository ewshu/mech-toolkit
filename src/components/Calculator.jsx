import CalcSheet from '@/components/CalcSheet'
import HowTo from '@/components/HowTo'
import Page from '@/components/Page'
import ResultActions from '@/components/ResultActions'
import ResultPanel from '@/components/ResultPanel'
import Section from '@/components/Section'
import Working from '@/components/Working'
import { useSheet } from '@/lib/useSheet'

// Null when the numbers are so extreme that the answer overflows
function attempt(solve) {
  try {
    return solve()
  } catch {
    return null
  }
}

// The layout every calculator shares: inputs (the children) beside the results, then the working.
// `state` comes from useCalculatorState, `errors` from readInputs, and `solve` returns a Result.
// `chart` is an optional { title, draw(result) }, shown between the results and the equations and on the calc sheet.
export default function Calculator({ title, state, errors, solve, chart, children }) {
  const { system, unknown } = state
  const hasErrors = Object.keys(errors).length > 0
  const result = hasErrors ? null : attempt(solve)
  const sheet = useSheet()

  if (sheet.open && result) {
    return (
      <CalcSheet
        result={result}
        system={system}
        charts={chart ? [{ title: chart.title, drawing: chart.draw(result) }] : []}
        link={window.location.href}
        onClose={sheet.close}
      />
    )
  }

  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        {unknown.length > 0 && (
          <p className="pt-3 font-sans text-[14px] text-warn">
            Part of this link could not be read ({unknown.join(', ')}). The default was used instead, so check the inputs.
          </p>
        )}
        <HowTo />
        <div className="grid gap-8 pt-5 md:grid-cols-2">
          <form className="min-w-0 space-y-3" onSubmit={(event) => event.preventDefault()}>
            {children}
          </form>
          <div className="min-w-0 space-y-3">
            {result ? (
              <ResultPanel result={result} system={system} />
            ) : (
              <p className="rounded-lg border border-line bg-panel p-4 font-sans text-[14px] text-sub">
                {hasErrors
                  ? 'Fix the marked inputs to see the results.'
                  : 'These inputs give a number too large or too small to show. Check the values and units.'}
              </p>
            )}
            <ResultActions sheet={result && sheet} />
          </div>
        </div>
      </Section>
      {result && (
        <>
          {chart && <Section title={chart.title}>{chart.draw(result)}</Section>}
          <Working result={result} />
        </>
      )}
    </Page>
  )
}
