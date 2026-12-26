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
  ['#/solver/fits', 'Limits and fits'],
  ['#/nowhere', 'Page not found'],
])('%s renders', async (hash, heading) => {
  open(hash)
  expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy()
})

const field = (name) => screen.getByRole('textbox', { name })
const type = (name, value) => fireEvent.change(field(name), { target: { value } })
const output = (name) => screen.getByText(name, { selector: 'dt' }).nextSibling.textContent
const headline = () => document.querySelector('[aria-live]').textContent
const choose = (name) => fireEvent.click(screen.getByRole('radio', { name }))

describe('beam calculator', () => {
  const openBeam = async (search = '') => {
    open(`#/solver/beam${search}`)
    await screen.findByRole('heading', { name: 'Checks' }, { timeout: 5000 }).catch(() => {})
  }

  test('opens on the BUILD_SPEC test case', async () => {
    await openBeam()
    // 1000 N, 1 m, 20 × 40 mm, 200 GPa: 0.9766 mm and 46.88 MPa
    expect(headline()).toBe('0.9766 mm')
    expect(output('Maximum bending stress')).toBe('46.88 MPa')
    expect(output('Maximum bending moment')).toBe('250 N·m')
    expect(screen.getAllByText('Pass')).toHaveLength(2)
  })

  test('keeps the address in step with the inputs', async () => {
    await openBeam()
    type('Point load, P', '2000')
    await waitFor(() => expect(window.location.hash).toContain('P=2000N'))
    expect(headline()).toBe('1.953 mm')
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

  test('shows the tensile range where the source gives one', async () => {
    await openBeam()
    fireEvent.change(screen.getByRole('combobox', { name: 'Material' }), { target: { value: '4140-qt-round' } })
    expect(field('Yield strength (optional)').value).toBe('750')
    expect(screen.getByText(/Yield: 750 MPa minimum, for \+QT round bar.*Tensile: 1,000 MPa to 1,200 MPa/)).toBeTruthy()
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

describe('thermal expansion calculator', () => {
  const openThermal = async (search = '') => {
    open(`#/solver/thermal${search}`)
    await screen.findByText('Use a negative number for cooling.', undefined, { timeout: 5000 })
  }

  test('free expansion from a link', async () => {
    await openThermal('?mode=free&L=500mm&alpha=23ppm/K&dT=60degC')
    expect(headline()).toBe('0.69 mm')
    expect(screen.queryByRole('heading', { name: 'Checks' })).toBeNull()
  })

  test('the picker shows expansion, with its temperature range where one is given', async () => {
    await openThermal()
    const picker = screen.getByRole('combobox', { name: 'Material' })
    expect(within(picker).getByRole('option', { name: /6061-T6 bar.*expansion 23.4/ })).toBeTruthy()
    fireEvent.change(picker, { target: { value: '1018-cd' } })
    expect(field('Expansion coefficient, α').value).toBe('12')
    expect(screen.getByText(/^Expansion: 12 ×10⁻⁶\/K\. /)).toBeTruthy()
    fireEvent.change(picker, { target: { value: '4140-qt-round' } })
    expect(screen.getByText(/^Expansion: 12 ×10⁻⁶\/K, mean, 20 to 300 °C\. /)).toBeTruthy()
  })

  test('constrained mode shows compression and checks yield', async () => {
    await openThermal('?mat=&alpha=12ppm/K&E=200GPa&Sy=100MPa&dT=50degC')
    choose('Constrained')
    expect(headline()).toBe('−120 MPa')
    expect(screen.getByText('Thermal stress (compression)')).toBeTruthy()
    expect(screen.getByText('Fail').parentElement.textContent).toBe('Stress against yield120 MPa (max 100)Fail')
  })

  test('two materials', async () => {
    await openThermal('?mode=mismatch')
    // (23.4 − 12) × 10⁻⁶ × 500 × 60 = 0.342 mm
    expect(headline()).toBe('0.342 mm')
    fireEvent.change(screen.getByRole('combobox', { name: 'Part 2 material' }), { target: { value: '6061-t6' } })
    expect(headline()).toBe('0 mm')
  })

  test('a change of 60 °C becomes 108 °F, not 140', async () => {
    await openThermal()
    choose('Imperial')
    await waitFor(() => expect(field('Temperature change, ΔT').value).toBe('108'))
  })
})

describe('bearing calculator', () => {
  const openBearings = async (search = '') => {
    open(`#/solver/bearings${search}`)
    await screen.findByRole('combobox', { name: 'Reliability' }, { timeout: 5000 })
  }

  test('opens on the BUILD_SPEC test case', async () => {
    await openBearings()
    expect(headline()).toBe('11,110 h')
    expect(output('Basic rating life, L10')).toBe('1,000 million rev')
    expect(screen.getByText('Pass')).toBeTruthy()
  })

  test('reliability changes the life and the link', async () => {
    await openBearings()
    fireEvent.change(screen.getByRole('combobox', { name: 'Reliability' }), { target: { value: '95' } })
    expect(headline()).toBe('7,111 h')
    expect(screen.getByText('Fail')).toBeTruthy()
    await waitFor(() => expect(window.location.hash).toContain('reliability=95'))
  })

  test('radial and axial loads need X and Y from the catalog', async () => {
    await openBearings()
    choose('Radial and axial')
    expect(screen.getAllByText('Enter a value')).toHaveLength(2)
    type('Radial factor, X', '1')
    type('Axial factor, Y', '0')
    expect(output('Equivalent load, P')).toBe('3,000 N')
    expect(headline()).toBe('11,110 h')
  })
})

describe('bolt calculator', () => {
  const openBolts = async (search = '') => {
    open(`#/solver/bolts${search}`)
    await screen.findByRole('combobox', { name: 'Bolt surface' }, { timeout: 5000 })
  }

  test('opens on the BUILD_SPEC test case', async () => {
    await openBolts()
    expect(headline()).toBe('72.2 N·m')
    expect(output('Tensile stress area')).toBe('57.99 mm²')
    expect(output('Preload')).toBe('36,100 N')
    expect(screen.queryByRole('heading', { name: 'Checks' })).toBeNull()
  })

  test('class 8.8 picks its proof strength by size', async () => {
    await openBolts('?metricClass=8.8&size=M16')
    expect(output('Proof strength')).toBe('580 MPa')
    fireEvent.change(screen.getByRole('combobox', { name: 'Size' }), { target: { value: 'M20' } })
    expect(output('Proof strength')).toBe('600 MPa')
  })

  test('unified threads in imperial units', async () => {
    await openBolts('?thread=unified&du=0.5in&tpi=13&unifiedGrade=sae5&units=imperial')
    expect(output('Tensile stress area')).toBe('0.1419 in²')
    expect(output('Proof strength')).toBe('85 ksi')
    type('Diameter, d', '2')
    expect(screen.getByText(/SAE grade 5 covers 0.25 to 1.5 in/)).toBeTruthy()
  })

  test('the bolt surface list fills K, and typing K clears it', async () => {
    await openBolts()
    const surface = screen.getByRole('combobox', { name: 'Bolt surface' })
    fireEvent.change(surface, { target: { value: '0.15' } })
    expect(field('Nut factor, K').value).toBe('0.15')
    type('Nut factor, K', '0.17')
    expect(surface.value).toBe('')
    expect(within(surface).getByRole('option', { name: 'Custom nut factor' })).toBeTruthy()
  })

  test('an external load needs a joint constant, then adds the checks', async () => {
    await openBolts()
    choose('Tension')
    expect(screen.getByText('Enter a value')).toBeTruthy()
    type('Joint constant, C', '0.25')
    expect(screen.getAllByText('Pass')).toHaveLength(2)
    expect(output('Bolt load')).toBe('38,600 N') // 36,099 + 0.25 × 10,000, to four figures
  })
})

describe('limits and fits calculator', () => {
  const openFits = async (search = '') => {
    open(`#/solver/fits${search}`)
    await screen.findByRole('combobox', { name: 'Shaft letter' }, { timeout: 5000 })
  }
  const pick = (name, value) => fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } })
  const row = (name) => within(screen.getByRole('rowheader', { name }).closest('tr')).getAllByRole('cell').map((cell) => cell.textContent)

  test('opens on the BUILD_SPEC test case', async () => {
    await openFits()
    expect(headline()).toBe('Clearance')
    expect(output('Maximum clearance')).toBe('41 µm')
    expect(output('Minimum clearance')).toBe('7 µm')
    expect(output('Largest hole')).toBe('25.021 mm')
    expect(output('Smallest hole')).toBe('25.000 mm')
    expect(output('Hole upper deviation, ES')).toBe('+21 µm')
    expect(output('Hole lower deviation, EI')).toBe('0 µm')
    expect(output('Shaft lower deviation, ei')).toBe('−20 µm')
    expect(screen.getByRole('img', { name: /hole 0 to \+21, shaft −20 to −7/ })).toBeTruthy()
  })

  test('an interference fit has negative clearances', async () => {
    await openFits('?letter=p')
    expect(headline()).toBe('Interference')
    expect(output('Maximum clearance')).toBe('−1 µm')
    expect(output('Minimum clearance')).toBe('−35 µm')
  })

  test('changing the letter moves to a grade the table has', async () => {
    await openFits()
    pick('Shaft letter', 'c')
    expect(screen.getByRole('combobox', { name: 'Shaft grade' }).value).toBe('8')
    expect(screen.getByRole('option', { name: '7' }).disabled).toBe(true)
    expect(output('Shaft lower deviation, ei')).toBe('−143 µm')
  })

  test('a size the shaft class does not cover is explained', async () => {
    await openFits('?letter=g&grade=10&d=50mm')
    expect(headline()).toBe('Clearance')
    type('Nominal size', '60')
    expect(screen.getByText('ISO 286-2 has no g10 at this size. Use grade 5 to 8.')).toBeTruthy()
    expect(screen.getByRole('combobox', { name: 'Shaft grade' }).getAttribute('aria-invalid')).toBe('true')
    type('Nominal size', '501')
    expect(screen.getByText(/covers sizes up to 500 mm/)).toBeTruthy()
  })

  test('the fit at temperature sits next to the fit at 20 °C', async () => {
    await openFits('?temp=on&T=-40degC')
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['At 20 °C', 'At −40 °C'])
    expect(row('Fit type')).toEqual(['Clearance', 'Transition'])
    expect(row('Smallest hole (mm)')[0]).toBe('25.000')
    expect(screen.getByText(/becomes a transition fit/)).toBeTruthy()
    type('Expansion coefficient, α hole', '12')
    expect(screen.getByRole('combobox', { name: 'Hole material' }).value).toBe('')
    expect(row('Fit type')).toEqual(['Clearance', 'Clearance'])
    pick('Hole material', '7075-t6')
    expect(Number(field('Expansion coefficient, α hole').value)).toBeCloseTo(22.86, 2) // 12.7 per °F × 1.8
  })

  test('imperial units show the results in inches and keep the size in mm', async () => {
    await openFits('?d=80mm&temp=on')
    fireEvent.click(screen.getByRole('radio', { name: 'Imperial' }))
    await waitFor(() => expect(field('Operating temperature, T').value).toBe('176'))
    expect(field('Nominal size').value).toBe('80')
    expect(screen.getByText('= 3.14961 in')).toBeTruthy()
    expect(screen.getAllByRole('columnheader')[0].textContent).toBe('At 68 °F')
    expect(row('Smallest hole (in)')[0]).toBe('3.14961')
    expect(output('Hole upper deviation, ES')).toBe('+1.181 mil') // 30 µm
  })
})

describe('spring calculator', () => {
  const openSprings = async (search = '') => {
    open(`#/solver/springs${search}`)
    await screen.findByRole('combobox', { name: 'End type' }, { timeout: 5000 })
  }

  test('opens on the BUILD_SPEC spring, with G from the wire size', async () => {
    await openSprings()
    expect(headline()).toBe('2.025 N/mm') // 2.0425 × 81.0 / 81.7
    expect(screen.getByText('Listed for this wire: G 81 GPa, E 196.5 GPa.')).toBeTruthy()
    choose('Enter')
    type('Shear modulus, G', '81.7')
    expect(headline()).toBe('2.043 N/mm') // 2.0425
    expect(output('Shear stress at the load')).toBe('144.5 MPa')
    expect(screen.getByText('For static loading only. Fatigue and surge are not checked.')).toBeTruthy()
  })

  test('outer diameter and total coils, from a link', async () => {
    await openSprings('?size=outer&end=plain-ground&coils=total&d=2.5mm&OD=31mm&Nt=14&L0=60mm')
    expect(headline()).toBe('1.314 N/mm')
    expect(output('Active coils')).toBe('13 ')
    expect(output('Solid height')).toBe('35 mm')
  })

  test('wire outside the table gets an error, not a result', async () => {
    await openSprings('?d=7mm&D=60mm&L0=200mm')
    expect(screen.getByText('The music wire data covers 0.1 to 6.5 mm (0.004 to 0.256 in)')).toBeTruthy()
    expect(screen.queryByText('Spring rate')).toBeNull()
  })
})
