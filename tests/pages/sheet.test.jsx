// @vitest-environment jsdom
import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '@/App'
import { simulateStack } from '@/engine/stackup/montecarlo'
import { emptyStack, encodeStack, newRow } from '@/lib/stackState'
import { setUnitSystem } from '@/lib/unitSystem'

const rows = [
  newRow([], { id: 'H', description: 'Housing', nominal: '50', plus: '0.1', minus: '-0.1' }),
  newRow([], { id: 'A', description: 'Part A', nominal: '49.8', plus: '0.05', minus: '-0.05', direction: '-1' }),
]
const stackLink = `#/stack-up?s=${encodeStack({ ...emptyStack('mm'), rows, lower: '0.1', upper: '0.3' })}`

let workers
class FakeWorker {
  constructor() {
    workers.push(this)
  }
  postMessage(inputs) {
    this.finish = () => this.onmessage({ data: { result: simulateStack(inputs) } })
  }
  terminate() {}
}

const button = (name) => screen.getByRole('button', { name })
const click = (name) => fireEvent.click(button(name))
const open = async (hash) => {
  window.history.replaceState(null, '', hash) // null, or the last test's open sheet would come back, as on a refresh
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return screen.findByRole('button', { name: 'Export calc sheet' }, { timeout: 5000 })
}
const openSheet = async () => {
  click('Export calc sheet')
  await waitFor(() => expect(document.querySelector('.sheet')).toBeTruthy())
}
const sheet = () => within(document.querySelector('.sheet'))
const headings = () => sheet().getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)

let consoleError
beforeEach(() => {
  workers = []
  window.scrollTo = () => {}
  window.print = vi.fn()
  localStorage.clear()
  setUnitSystem('metric', { save: false })
  vi.stubGlobal('Worker', FakeWorker)
  consoleError = vi.spyOn(console, 'error')
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  expect(consoleError).not.toHaveBeenCalled()
  consoleError.mockRestore()
})

test.each([
  ['#/solver/beam', 'Deflected shape'],
  ['#/solver/bolts', null],
  ['#/solver/bearings', null],
  ['#/solver/fits', 'Tolerance zones'],
  ['#/solver/springs', null],
  ['#/solver/thermal', null],
])('%s has a sheet with every section, and Back returns', async (hash, chart) => {
  await open(hash)
  await openSheet()
  const shown = headings()
  const expected = ['Inputs', 'Equations', 'Results', ...(chart ? [chart] : []), 'References', 'Disclaimer', 'Live calculation']
  expect(shown.filter((name) => expected.includes(name))).toEqual(expected)
  expect(screen.queryByRole('navigation')).toBeNull()
  expect(sheet().getByRole('link').textContent).toBe(window.location.href)
  click('Back to the calculation')
  await waitFor(() => expect(document.activeElement).toBe(button('Export calc sheet')))
  expect(screen.getByRole('navigation')).toBeTruthy()
})

test('the fits sheet prints the envelope guidance', async () => {
  await open('#/solver/fits')
  await openSheet()
  expect(sheet().getByText(/add Ⓔ to the drawing callout, for example Ø25 H7 Ⓔ/)).toBeTruthy()
})

test('the title block is remembered, names the PDF, and prints in full', async () => {
  await open('#/solver/beam')
  await openSheet()
  fireEvent.change(screen.getByRole('textbox', { name: 'Part number' }), { target: { value: 'PN-100' } })
  expect(document.title).toBe('PN-100 Beam: simply supported, center point load')
  expect(sheet().getByText('PN-100')).toBeTruthy()
  click('Print or save as PDF')
  expect(window.print).toHaveBeenCalledOnce()
  cleanup()
  await open('#/solver/bolts')
  expect(document.title).not.toContain('PN-100')
  await openSheet()
  expect(screen.getByRole('textbox', { name: 'Part number' }).value).toBe('PN-100')
})

test('damaged saved fields start empty', async () => {
  localStorage.setItem('calc-sheet', '{"project": 5, "part"')
  await open('#/solver/beam')
  await openSheet()
  expect(screen.getByRole('textbox', { name: 'Project' }).value).toBe('')
})

test('copies Markdown, and says so', async () => {
  const writeText = vi.fn().mockResolvedValue()
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }))
  await open('#/solver/beam')
  await openSheet()
  click('Copy as Markdown')
  expect(await screen.findByText('Markdown copied')).toBeTruthy()
  expect(writeText.mock.calls[0][0]).toMatch(/^# Beam: simply supported, center point load\n/)
})

test('a refresh keeps the sheet', async () => {
  await open('#/solver/beam?L=2000mm')
  await openSheet()
  const link = sheet().getByRole('link').textContent
  cleanup()
  render(<App />)
  await waitFor(() => expect(document.querySelector('.sheet')).toBeTruthy())
  expect(sheet().getByRole('link').textContent).toBe(link)
  expect(link).toContain('L=2000mm')
})

test('no sheet while the inputs have a problem', async () => {
  await open('#/solver/beam')
  fireEvent.change(screen.getByRole('textbox', { name: 'Span, L' }), { target: { value: 'x' } })
  expect(screen.queryByRole('button', { name: 'Export calc sheet' })).toBeNull()
  expect(button('Copy link')).toBeTruthy()
})

describe('stack-up', () => {
  test('waits for the simulation, then has the tables and charts', async () => {
    await open(stackLink)
    await openSheet()
    expect(button('Print or save as PDF').disabled).toBe(true)
    expect(screen.getByText(/^Waiting for the simulation/)).toBeTruthy()
    await waitFor(() => expect(workers.at(-1)?.finish).toBeTruthy())
    workers.at(-1).finish()
    await waitFor(() => expect(button('Print or save as PDF').disabled).toBe(false))
    expect(headings()).toEqual([
      'Inputs', 'Dimensions and contributions', 'Equations', 'Results', 'Dimension loop',
      'Contributions, as a share of the variance', 'Simulated gaps', 'Checks', 'Notes', 'References', 'Disclaimer', 'Live calculation',
    ])
    expect(sheet().queryAllByRole('button')).toEqual([])
    expect(sheet().queryByText(/Point at a bar/)).toBeNull()
  })

  test('opened straight after typing, it shows and links the new value, and Back keeps it', async () => {
    await open(stackLink)
    fireEvent.change(screen.getByRole('textbox', { name: 'Description, H' }), { target: { value: 'New name' } })
    await openSheet()
    expect(sheet().getByText('New name')).toBeTruthy()
    await new Promise((resolve) => setTimeout(resolve, 400)) // past the delay on the address bar
    expect(sheet().getByRole('link').textContent).toBe(window.location.href)
    click('Back to the calculation')
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Description, H' }).value).toBe('New name'))
    expect(screen.queryByText(/came from a link/)).toBeNull()
  })
})
