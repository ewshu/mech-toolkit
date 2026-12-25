import Page from '@/components/Page'
import Section from '@/components/Section'
import { AUTHOR, PORTFOLIO_URL } from '@/lib/site'

const linkClass = 'underline underline-offset-4 hover:text-ink'

export default function About() {
  return (
    <Page title="About">
      <Section title="About" as="h1">
        <div className="space-y-3 pt-3">
          <p>
            This site has two tools for mechanical design. The solver covers bolts, beams, bearings, fits, springs, and
            thermal expansion. The stack-up tool works out how the tolerances in a chain of dimensions add up at a gap.
          </p>
          <p>
            Each result comes with the equations behind it and the reference they came from, so you can check the work by
            hand.
          </p>
          <p>
            Everything runs in your browser. The numbers you enter are not sent to a server.
          </p>
          <p>
            Built by{' '}
            <a href={PORTFOLIO_URL} className={linkClass}>
              {AUTHOR}
            </a>
            , a mechanical engineer.
          </p>
        </div>
      </Section>
      <Section title="Before you use a result">
        <p className="pt-3">
          These tools are for preliminary design. Check material properties, table values, and results against the
          governing standard before you release a part.
        </p>
      </Section>
    </Page>
  )
}
