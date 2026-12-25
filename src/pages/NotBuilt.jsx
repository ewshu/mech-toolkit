import { Link } from 'react-router-dom'
import Page from '@/components/Page'
import Section from '@/components/Section'

// Stands in for each tool's page until its phase is built
export default function NotBuilt({ title }) {
  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        <p className="pt-3">
          This tool isn’t built yet.{' '}
          <Link to="/" className="underline underline-offset-4 hover:text-ink">
            See all tools
          </Link>
        </p>
      </Section>
    </Page>
  )
}
