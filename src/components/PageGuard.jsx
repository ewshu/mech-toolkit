import { Component } from 'react'
import { RotateCw } from 'lucide-react'
import Button from '@/components/Button'
import Page from '@/components/Page'
import Section from '@/components/Section'

// Shows a message in place of a page that can't load or stops working. Without it the whole screen goes blank.
// A page can fail to load when the site has been updated since the tab was opened; reloading gets the new version.
export default class PageGuard extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    const { title, children } = this.props
    if (!this.state.failed) return children
    return (
      <Page title={title} wide>
        <Section title={title} as="h1">
          <p role="alert" className="py-3">
            This page could not be opened. Reload it to try again.
          </p>
          <Button icon={RotateCw} onClick={() => window.location.reload()}>
            Reload
          </Button>
        </Section>
      </Page>
    )
  }
}
