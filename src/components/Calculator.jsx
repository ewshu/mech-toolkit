import CopyLinkButton from '@/components/CopyLinkButton'
import Equation from '@/components/Equation'
import Page from '@/components/Page'
import ResultPanel from '@/components/ResultPanel'
import Section from '@/components/Section'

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
// `drawing(result)` is an optional section between the results and the equations.
export default function Calculator({ title, state, errors, solve, drawing, children }) {
  const { system, unknown } = state
  const hasErrors = Object.keys(errors).length > 0
  const result = hasErrors ? null : attempt(solve)

  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        {unknown.length > 0 && (
          <p className="pt-3 font-sans text-[14px] text-warn">
            Part of this link could not be read ({unknown.join(', ')}). The default was used instead, so check the inputs.
          </p>
        )}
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
            <CopyLinkButton />
          </div>
        </div>
      </Section>
      {result && (
        <>
          {drawing?.(result)}
          <Section title="Equations">
            <div className="grid gap-x-8 pt-3 sm:grid-cols-2">
              {result.equations.map((latex) => (
                <Equation key={latex} latex={latex} />
              ))}
            </div>
            {result.notes.map((note) => (
              <p key={note} className="pt-2">
                {note}
              </p>
            ))}
          </Section>
          <Section title="References">
            <ul className="space-y-1 pt-3">
              {result.references.map((reference) => (
                <li key={reference}>{reference}</li>
              ))}
            </ul>
          </Section>
        </>
      )}
    </Page>
  )
}
