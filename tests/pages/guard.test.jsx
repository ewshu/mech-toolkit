// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '@/App'

vi.mock('@/pages/Beam', () => {
  throw new Error('Failed to fetch dynamically imported module')
})

let consoleError
beforeEach(() => {
  window.scrollTo = () => {}
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {}) // React reports the failure there
})
afterEach(() => {
  cleanup()
  consoleError.mockRestore()
})

test('a page that fails to load says so, and the other pages still open', async () => {
  window.location.hash = '#/solver/beam'
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toMatch(/could not be opened/)
  expect(screen.getByRole('button', { name: 'Reload' })).toBeTruthy()
  fireEvent.click(screen.getByRole('link', { name: 'About' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'About' })).toBeTruthy()
  window.location.hash = '#/solver/thermal'
  expect(await screen.findByRole('button', { name: 'Copy link' }, { timeout: 5000 })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
})
