import { Link } from 'react-router-dom'
import Page from '@/components/Page'
import Section from '@/components/Section'
import { calculators, stackUp } from '@/lib/tools'

function ToolList({ tools }) {
  return (
    <ul className="divide-y divide-dashed divide-dash font-sans">
      {tools.map(({ path, title, subtitle, reference }) => (
        <li key={path}>
          <Link to={path} className="group flex items-baseline justify-between gap-4 py-2">
            <span className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-3">
              <span className="text-[14px] sm:text-[15px] font-medium text-ink group-hover:underline underline-offset-4">
                {title}
              </span>
              <span className="text-[13px] text-sub">{subtitle}</span>
            </span>
            {reference && <span className="whitespace-nowrap text-[13px] text-sub">{reference}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Home() {
  return (
    <Page>
      <h1 className="mb-6 sm:mb-8 text-[21px] max-[760px]:text-[19px] font-medium leading-snug text-ink">
        Calculators and tolerance stack-ups for mechanical design.
      </h1>
      <Section title="Mechanical Solvers">
        <ToolList tools={calculators} />
      </Section>
      <Section title="Stack-up">
        <ToolList tools={[stackUp]} />
      </Section>
    </Page>
  )
}
