// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import App from '@/App'
import { howTo } from '@/lib/howTo'
import { calculators, stackUp } from '@/lib/tools'

const paths = [...calculators, stackUp].map(({ path }) => path)
const open = async (path) => {
  window.history.replaceState(null, '', `#${path}`)
  render(<App />)
  return screen.findByRole('button', { name: 'How to use' }, { timeout: 5000 })
}
const shown = () => screen.queryByRole('heading', { name: 'Assumptions and limits' }) !== null

beforeEach(() => {
  window.scrollTo = () => {}
  localStorage.clear()
})
afterEach(cleanup)

test.each(paths)('%s has its panel above the inputs, open on the first visit', async (path) => {
  const button = await open(path)
  expect(button.getAttribute('aria-expanded')).toBe('true')
  expect(shown()).toBe(true)
  const { what, inputs, limits } = howTo[path]
  expect(screen.getByText((_, element) => element.tagName === 'P' && element.textContent.startsWith(what))).toBeTruthy()
  expect(screen.getAllByRole('definition').length).toBeGreaterThanOrEqual(inputs.length)
  for (const limit of limits) expect(screen.getByText(limit, { selector: 'li' })).toBeTruthy()
  expect(document.querySelector('.katex-error')).toBeNull()
  // The first control of the tool itself comes after the panel
  const control = document.querySelector('main form input, main form select, main form button') ?? screen.getByRole('button', { name: 'Import CSV' })
  expect(button.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('closing it is remembered for that tool only', async () => {
  fireEvent.click(await open('/solver/beam'))
  expect(shown()).toBe(false)
  cleanup()
  expect((await open('/solver/beam')).getAttribute('aria-expanded')).toBe('false')
  cleanup()
  expect((await open('/solver/bolts')).getAttribute('aria-expanded')).toBe('true')
  cleanup()
  fireEvent.click(await open('/solver/beam'))
  cleanup()
  expect((await open('/solver/beam')).getAttribute('aria-expanded')).toBe('true')
})
