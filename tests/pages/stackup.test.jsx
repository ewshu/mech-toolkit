// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import App from '@/App'
import { parseStackCsv } from '@/engine/stackup/csv'
import { simulateStack } from '@/engine/stackup/montecarlo'
import { emptyStack, encodeStack, withCsvRows } from '@/lib/stackState'
import { setUnitSystem } from '@/lib/unitSystem'

const example = readFileSync('examples/simple-gap.csv', 'utf8')
const withoutUnits = example.replace(',unit', '').replaceAll(',mm', '')
const parsed = parseStackCsv(example)
const linkFor = (changes) => `#/stack-up?s=${encodeStack({ ...withCsvRows(emptyStack('mm'), parsed.rows, 'mm'), ...changes })}`

// jsdom has no workers, so this one answers from the same function the real one calls
class FakeWorker {
  postMessage(inputs) {
    setTimeout(() => !this.stopped && this.onmessage({ data: { result: simulateStack(inputs) } }))
  }
  terminate() {
    this.stopped = true
  }
}

const open = async (hash = '#/stack-up') => {
  window.location.hash = hash
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  await screen.findByRole('button', { name: 'Import CSV' }, { timeout: 5000 })
}
const cell = (name) => screen.getByRole('textbox', { name })
const type = (name, value) => fireEvent.change(cell(name), { target: { value } })
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const panel = (name) => within(screen.getByRole('region', { name }))
const shown = (name, label) => panel(name).getByText(label, { selector: 'dt' }).nextSibling.textContent
const ids = () => screen.getAllByRole('textbox', { name: /^Id,/ }).map(({ value }) => value)
const importFile = async (text, name = 'gap.csv') => {
  await act(async () => {
    fireEvent.change(document.querySelector('input[type=file]'), { target: { files: [new File([text], name)] } })
  })
}

let consoleError
beforeEach(() => {
  window.scrollTo = () => {}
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

describe('results', () => {
  test('the BUILD_SPEC simple gap', async () => {
    await open(linkFor({ lower: '0', upper: '0.3' }))
    expect(shown('Worst case', 'Smallest gap')).toBe('0.000 mm')
    expect(shown('Worst case', 'Largest gap')).toBe('0.400 mm')
    expect(shown('Worst case', 'Against the limits')).toBe('Fail')
    expect(shown('Statistical', 'Smallest gap')).toBe('0.0775 mm')
    expect(shown('Statistical', 'Largest gap')).toBe('0.3225 mm')
    expect(panel('Statistical').getByText(/root sum square/)).toBeTruthy()
    await waitFor(() => expect(shown('Monte Carlo', 'Against the limits')).toBe('Fail'))
    expect(panel('Monte Carlo').getByText(/Middle 99.73% of samples, the same ±3σ basis/)).toBeTruthy()
    expect(shown('Monte Carlo', 'Out of spec')).toMatch(/^[\d,]+ ppm$/)
    expect(screen.getByRole('img', { name: /Histogram of 100,000/ })).toBeTruthy()
    expect(document.querySelectorAll('[data-out]').length).toBeGreaterThan(0)
  })

  test('10,000 samples come with a warning', async () => {
    await open(linkFor({ count: 10_000 }))
    expect(await screen.findByText(/only about 13 of them. Use 100,000 or more/)).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: '100k' }))
    await waitFor(() => expect(screen.queryByText(/only about 13/)).toBeNull())
  })

  test('contributions switch between the two bases', async () => {
    await open(linkFor())
    expect(screen.getByRole('img', { name: 'Share of the variance: H 66.7%, A 16.7%, B 16.7%' })).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: 'Worst case' }))
    expect(screen.getByRole('img', { name: 'Share of the worst-case tolerance: H 50.0%, A 25.0%, B 25.0%' })).toBeTruthy()
  })

  test('a problem in a row is named there, and hides the results', async () => {
    await open(linkFor())
    type('Nominal (mm), A', 'x')
    expect(screen.getByText('Nominal: Enter a number')).toBeTruthy()
    expect(cell('Nominal (mm), A').getAttribute('aria-invalid')).toBe('true')
    expect(screen.queryByRole('region', { name: 'Worst case' })).toBeNull()
    type('Nominal (mm), A', '0')
    expect(shown('Worst case', 'Smallest gap')).toBe('20.000 mm')
    type('Minus (mm), A', '0.05')
    expect(screen.getByText(/Both limits are above nominal/)).toBeTruthy()
  })
})

describe('editing', () => {
  test('starts empty, and Enter on the last row adds another', async () => {
    await open()
    expect(screen.getByText('Add the first dimension in your loop, or import a CSV.')).toBeTruthy()
    click('Add dimension')
    expect(document.activeElement).toBe(cell('Description, A'))
    expect(screen.getByText(/^Enter the nominal, plus, and minus/)).toBeTruthy()
    fireEvent.keyDown(cell('Nominal (mm), A'), { key: 'Enter' })
    expect(ids()).toEqual(['A', 'B'])
    expect(document.activeElement).toBe(cell('Description, B'))
    fireEvent.keyDown(cell('Nominal (mm), A'), { key: 'Enter' })
    expect(ids()).toEqual(['A', 'B'])
  })

  test('rows move, duplicate, and delete, with undo', async () => {
    await open(linkFor())
    click('Move down, H')
    expect(ids()).toEqual(['A', 'H', 'B'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move down, H' }))
    click('Move down, H')
    click('Move down, H') // already last
    expect(ids()).toEqual(['A', 'B', 'H'])
    click('Duplicate, A')
    expect(ids()).toEqual(['A', 'C', 'B', 'H'])
    expect(cell('Nominal (mm), C').value).toBe('20')
    click('Delete, B')
    expect(ids()).toEqual(['A', 'C', 'H'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Delete, H' }))
    click('Undo')
    expect(ids()).toEqual(['A', 'C', 'B', 'H'])
  })

  test('the row buttons are one Tab stop, with arrow keys between them', async () => {
    await open(linkFor())
    const bar = screen.getByRole('toolbar', { name: 'Actions for A' })
    const buttons = within(bar).getAllByRole('button')
    expect(buttons.map(({ tabIndex }) => tabIndex)).toEqual([0, -1, -1, -1])
    buttons[0].focus()
    fireEvent.keyDown(buttons[0], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(buttons[3])
    expect(buttons.map(({ tabIndex }) => tabIndex)).toEqual([-1, -1, -1, 0])
  })

  test('a row and its arrow highlight each other, and picking the arrow goes to the row', async () => {
    await open(linkFor())
    const arrow = screen.getByRole('button', { name: /^A 20 \+0.05\/−0.05, minus direction/ })
    fireEvent.focus(cell('Nominal (mm), A'))
    expect(arrow.dataset.active).toBe('true')
    fireEvent.blur(cell('Nominal (mm), A'))
    expect(arrow.dataset.active).toBeUndefined()
    fireEvent.mouseEnter(arrow)
    expect(cell('Id, A').closest('li').className).toMatch(/bg-hover/)
    fireEvent.keyDown(arrow, { key: 'Enter' })
    expect(document.activeElement).toBe(cell('Nominal (mm), A'))
  })
})

describe('CSV', () => {
  test('a file with units loads, and exports the same', async () => {
    let written
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (blob) => (written = blob) && 'blob:x', revokeObjectURL: () => {} }))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await open()
    await importFile(example)
    expect(await screen.findByText('Loaded 3 dimensions from gap.csv, in mm.')).toBeTruthy()
    click('Export CSV')
    const text = await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.readAsText(written)
    })
    expect(parseStackCsv(text)).toEqual(parsed)
    type('Nominal (mm), A', '')
    click('Export CSV')
    expect(screen.getByText('Fix the marked rows, then export.')).toBeTruthy()
  })

  test('a file without units asks first, with the current setting chosen', async () => {
    await open()
    await importFile(withoutUnits)
    const question = await screen.findByRole('group', { name: 'Unit of the file' })
    expect(document.activeElement).toBe(question)
    expect(screen.queryByRole('textbox', { name: /^Id,/ })).toBeNull()
    expect(screen.getByRole('radio', { name: 'mm' }).checked).toBe(true)
    fireEvent.click(screen.getByRole('radio', { name: 'in' }))
    click('Load file')
    // The numbers stay as written, and the page switches to inches
    expect(cell('Nominal (in), H').value).toBe('50')
    expect(screen.getByRole('radio', { name: 'Imperial' }).checked).toBe(true)
    expect(shown('Worst case', 'Largest gap')).toBe('0.40000 in')
    expect(localStorage.getItem('units')).toBeNull()
  })

  test('cancelling leaves the table alone, and undo brings the old one back', async () => {
    await open(linkFor())
    type('Description, H', 'Mine')
    await importFile(withoutUnits)
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }))
    expect(cell('Description, H').value).toBe('Mine')
    await importFile(example.replaceAll(',mm', ',in'))
    await waitFor(() => expect(cell('Description, H').value).toBe('Housing'))
    click('Undo')
    expect(cell('Description, H').value).toBe('Mine')
    expect(screen.getByRole('radio', { name: 'Metric' }).checked).toBe(true)
  })

  test('the file is named above the table, says when its rows were edited, and survives a refresh', async () => {
    await open()
    expect(screen.queryByText(/^CSV file:/)).toBeNull()
    await importFile(example, 'bearing-gap.csv')
    const label = () => screen.queryByText(/^CSV file:/)?.textContent
    await waitFor(() => expect(label()).toBe('CSV file: bearing-gap.csv'))
    type('Upper limit (USL)', '0.3') // the limits aren't in the file
    expect(label()).toBe('CSV file: bearing-gap.csv')
    type('Nominal (mm), A', '21')
    expect(label()).toBe('CSV file: bearing-gap.csv (rows edited since import)')
    cleanup()
    await open('#/stack-up')
    expect(label()).toBe('CSV file: bearing-gap.csv (rows edited since import)')
    await importFile(example, 'other.csv')
    await waitFor(() => expect(label()).toBe('CSV file: other.csv'))
  })

  test('reset empties everything, keeps the unit, and can be undone', async () => {
    await open()
    expect(screen.queryByRole('button', { name: 'Reset stack-up' })).toBeNull()
    await importFile(example.replaceAll(',mm', ',in'))
    await waitFor(() => expect(ids()).toEqual(['H', 'A', 'B']))
    type('Lower limit (LSL)', '0.1')
    click('Reset stack-up')
    expect(screen.getByText('Add the first dimension in your loop, or import a CSV.')).toBeTruthy()
    expect(screen.queryByText(/^CSV file:/)).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Import CSV' }))
    expect(screen.getByRole('radio', { name: 'Imperial' }).checked).toBe(true)
    click('Undo')
    expect(ids()).toEqual(['H', 'A', 'B'])
    expect(cell('Lower limit (LSL)').value).toBe('0.1')
    expect(screen.getByText(/^CSV file:/).textContent).toBe('CSV file: gap.csv')
    click('Reset stack-up')
    click('Add dimension')
    expect(cell('Lower limit (LSL)').value).toBe('')
    expect(ids()).toEqual(['A'])
  })

  test('mixed units and bad values are refused, by row and column', async () => {
    await open(linkFor())
    await importFile(example.replace('3,mm\nB', '3,in\nB').replace('29.80', 'abc'))
    expect(await screen.findByText('Row 3, unit: Is in, but row 2 is mm. Every row must use the same unit.')).toBeTruthy()
    expect(screen.getByText('Row 4, nominal: Enter a number')).toBeTruthy()
    expect(ids()).toEqual(['H', 'A', 'B'])
  })
})

describe('link and autosave', () => {
  test('edits reach the address and storage, and come back', async () => {
    await open(linkFor())
    type('Description, H', 'Changed')
    await waitFor(() => expect(window.location.hash).toBe(`#/stack-up?s=${localStorage.getItem('stack-up')}`))
    cleanup()
    await open('#/stack-up')
    expect(cell('Description, H').value).toBe('Changed')
  })

  test("someone else's link does not replace the saved stack until it is edited", async () => {
    const mine = encodeStack(withCsvRows(emptyStack('mm'), parsed.rows.slice(0, 1), 'mm'))
    localStorage.setItem('stack-up', mine)
    await open(linkFor())
    expect(screen.getByText(/This stack came from a link/)).toBeTruthy()
    expect(localStorage.getItem('stack-up')).toBe(mine)
    click('Open my saved stack')
    await waitFor(() => expect(ids()).toEqual(['H']))
  })

  describe("editing someone else's link", () => {
    const mine = encodeStack(withCsvRows(emptyStack('in'), parsed.rows.slice(0, 1), 'in'))
    const notice = 'Your previous stack was replaced.'
    const undoFor = (message) => fireEvent.click(within(screen.getByText(message).closest('p')).getByRole('button', { name: 'Undo' }))
    beforeEach(() => localStorage.setItem('stack-up', mine))

    test('says the saved stack was replaced, and undo brings it back, unit and all', async () => {
      await open(linkFor())
      expect(screen.queryByText(notice)).toBeNull()
      type('Description, H', 'C')
      type('Description, H', 'Ch') // the notice outlasts the first keystroke
      expect(screen.getByText(notice)).toBeTruthy()
      expect(localStorage.getItem('stack-up')).not.toBe(mine)
      undoFor(notice)
      expect(ids()).toEqual(['H'])
      expect(cell('Nominal (in), H').value).toBe('50')
      expect(screen.getByRole('radio', { name: 'Imperial' }).checked).toBe(true)
      expect(screen.queryByText(notice)).toBeNull()
      expect(localStorage.getItem('stack-up')).toBe(mine)
      await waitFor(() => expect(window.location.hash).toBe(`#/stack-up?s=${mine}`))
      type('Description, H', 'Still mine')
      expect(screen.queryByText(notice)).toBeNull()
    })

    test('a deleted row and the replaced stack each have their own undo', async () => {
      await open(linkFor())
      click('Delete, A')
      undoFor('Deleted A.')
      expect(ids()).toEqual(['H', 'A', 'B'])
      undoFor(notice)
      expect(ids()).toEqual(['H'])
    })

    test('no notice when there was nothing of your own to replace', async () => {
      localStorage.clear()
      await open(linkFor())
      type('Description, H', 'Changed')
      expect(screen.queryByText(notice)).toBeNull()
    })

    test('your own stack is never taken for a link, even after only its unit is switched', async () => {
      await open()
      fireEvent.click(screen.getByRole('radio', { name: 'Metric' }))
      await waitFor(() => expect(window.location.hash).toBe(`#/stack-up?s=${localStorage.getItem('stack-up')}`))
      expect(localStorage.getItem('stack-up')).not.toBe(mine)
      const hash = window.location.hash
      cleanup()
      await open(hash)
      expect(screen.queryByText(/This stack came from a link/)).toBeNull()
      type('Description, H', 'Changed')
      expect(screen.queryByText(notice)).toBeNull()
    })
  })

  test('a damaged link says so', async () => {
    await open('#/stack-up?s=abc')
    expect(screen.getByText(/could not be read/)).toBeTruthy()
  })

  test('the unit switch converts, and switching back restores what was typed', async () => {
    await open(linkFor({ upper: '0.40' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Imperial' }))
    await waitFor(() => expect(cell('Nominal (in), H').value).toBe('1.9685039'))
    fireEvent.click(screen.getByRole('radio', { name: 'Metric' }))
    await waitFor(() => expect(cell('Nominal (mm), H').value).toBe('50'))
    expect(cell('Upper limit (USL)').value).toBe('0.40')
  })
})
