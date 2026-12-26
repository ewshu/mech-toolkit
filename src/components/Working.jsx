import Equation from '@/components/Equation'
import Section from '@/components/Section'

// A result's equations, notes, and references
export default function Working({ result }) {
  return (
    <>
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
  )
}
