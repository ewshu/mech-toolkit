import Page from '@/components/Page'
import Section from '@/components/Section'

// Shown while a calculator's code downloads
export default function Loading({ title }) {
  return (
    <Page title={title} wide>
      <Section title={title} as="h1">
        <p className="pt-3 text-sub">Loading…</p>
      </Section>
    </Page>
  )
}
