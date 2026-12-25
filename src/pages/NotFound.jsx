import { Link } from 'react-router-dom'
import Page from '@/components/Page'
import Section from '@/components/Section'

export default function NotFound() {
  return (
    <Page title="Page not found">
      <Section title="Page not found" as="h1">
        <p className="pt-3">
          Nothing lives at this address. Check the link, or{' '}
          <Link to="/" className="underline underline-offset-4 hover:text-ink">
            see all tools
          </Link>
          .
        </p>
      </Section>
    </Page>
  )
}
