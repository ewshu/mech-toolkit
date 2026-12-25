// @vitest-environment jsdom
import { StrictMode } from 'react'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '@/App'
import { setUnitSystem } from '@/lib/unitSystem'

function open(hash) {
  window.location.hash = hash
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

let consoleError
beforeEach(() => {
  window.scrollTo = () => {}
  localStorage.clear()
  setUnitSystem('metric', { save: false })
  consoleError = vi.spyOn(console, 'error')
})
afterEach(() => {
  cleanup()
  expect(consoleError).not.toHaveBeenCalled()
  consoleError.mockRestore()
})

test.each([
  ['#/', 'Calculators and tolerance stack-ups for mechanical design.'],
  ['#/about', 'About'],
  ['#/solver/bolts', 'Bolt preload and torque'],
  ['#/nowhere', 'Page not found'],
])('%s renders', async (hash, heading) => {
  open(hash)
  expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy()
})

describe('beam calculator', () => {
  const openBeam = async (search = '') => {
    open(`#/solver/beam${search}`)
    await screen.findByRole('heading', { name: 'Checks' }, { timeout: 5000 }).catch(() => {})
  }
  const field = (name) => screen.getByRole('textbox', { name })
  const type = (name, value) => fireEvent.change(field(name), { target: { value } })
  const output = (name) => screen.getByText(name, { selector: 'dt' }).nextSibling.textContent

  test('opens on the BUILD_SPEC test case', async () => {
    await openBeam()
    // 1000 N, 1 m, 20 × 40 mm, 200 GPa: 0.9766 mm and 46.88 MPa
    expect(document.querySelector('[aria-live]').textContent).toBe('0.9766 mm')
    expect(output('Maximum bending stress')).toBe('46.88 MPa')
    expect(output('Maximum bending moment')).toBe('250 N·m')
    expect(screen.getAllByText('Pass')).toHaveLength(2)
  })

  test('keeps the address in step with the inputs', async () => {
    await openBeam()
    type('Point load, P', '2000')
    await waitFor(() => expect(window.location.hash).toContain('P=2000N'))
    expect(document.querySelector('[aria-live]').textContent).toBe('1.953 mm')
  })

  test('opens a link with its own units, without changing the saved preference', async () => {
    await openBeam('?case=cantilever-end&section=round&L=20in&P=50lbf&d=1in&units=imperial')
    expect(field('Span, L').value).toBe('20')
    expect(field('Diameter, d').value).toBe('1')
    expect(screen.getByRole('radio', { name: 'Imperial' }).checked).toBe(true)
    expect(output('Maximum bending moment')).toBe('1,000 lbf·in') // 50 × 20
    expect(output('Maximum bending stress')).toBe('10.19 ksi') // 1000 × 0.5 / (π/64)
    expect(localStorage.getItem('units')).toBeNull()
  })

  test('the Metric / Imperial switch converts the inputs and leaves the design alone', async () => {
    await openBeam()
    fireEvent.click(screen.getByRole('radio', { name: 'Imperial' }))
    await waitFor(() => expect(field('Span, L').value).toBe('39.3701'))
    expect(output('Safety factor on yield')).toBe('7.893 ')
    fireEvent.click(screen.getByRole('radio', { name: 'Metric' }))
    await waitFor(() => expect(field('Span, L').value).toBe('1000'))
  })

  test('picking a material fills E and yield, and editing them makes it custom', async () => {
    await openBeam()
    const picker = screen.getByRole('combobox', { name: 'Material' })
    expect(within(picker).getByRole('option', { name: /7075-T6.*yield 455.1 MPa minimum/ })).toBeTruthy()
    fireEvent.change(picker, { target: { value: '7075-t6' } })
    expect(field('Yield strength (optional)').value).toBe('455.054')
    expect(picker.value).toBe('7075-t6')
    expect(screen.getByText(/^Yield: 455.1 MPa minimum, for bar and rod up to 4 in thick/)).toBeTruthy()
    type('Modulus of elasticity, E', '70')
    expect(picker.value).toBe('')
  })

  test('a material without a yield strength skips the safety factor', async () => {
    await openBeam()
    fireEvent.change(screen.getByRole('combobox', { name: 'Material' }), { target: { value: 'music-wire' } })
    expect(screen.getByRole('combobox', { name: 'Material' }).value).toBe('music-wire')
    expect(screen.queryByText('Safety factor on yield')).toBeNull()
    expect(screen.getByText(/No yield strength is entered/)).toBeTruthy()
  })

  test('explains an input it cannot use and hides the old results', async () => {
    await openBeam()
    type('Span, L', '0')
    expect(screen.getByText('Span must be greater than 0')).toBeTruthy()
    expect(field('Span, L').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Fix the marked inputs to see the results.')).toBeTruthy()
    type('Span, L', '1,000')
    expect(screen.getByText('Enter a number, such as 10 or 2.5')).toBeTruthy()
    type('Span, L', '1e200')
    expect(screen.getByText(/too large or too small/)).toBeTruthy()
  })

  test('a failed check shows the value and its limit', async () => {
    await openBeam('?P=10kN')
    // 10 times the test case: 370 / 468.75 = 0.7893, and 9.766 mm against 1000 / 360
    const rows = screen.getAllByText('Fail').map((word) => word.parentElement.textContent)
    expect(rows).toEqual(['Safety factor on yield0.7893  (min 2)Fail', 'Maximum deflection9.766 mm (max 2.778)Fail'])
  })

  test('says so when part of a link cannot be read', async () => {
    await openBeam('?case=bridge&L=1m')
    expect(screen.getByText(/could not be read \(case=bridge\)/)).toBeTruthy()
  })
})
