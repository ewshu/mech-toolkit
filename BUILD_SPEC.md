# BUILD_SPEC.md — Mechanical design calc toolkit

**How to use this file:** put it in the root of an empty repo, open the folder in VS Code, and give your AI coding agent this prompt:

> Read BUILD_SPEC.md completely. Then build Phase 1 only. When it's done, run the tests and the build, tell me what you changed and anything you were unsure about, and wait for my OK before starting the next phase.

After each phase, review and reply "OK, next phase."

---

## 0. Rules for the agent (read first)

1. Build in the phases in Section 8, in order. Stop after each phase and report: files changed, commands run, test results, open questions.
2. **No backend.** The site is static and deploys to GitHub Pages. The only runtime network requests allowed are for Google Fonts.
3. **All engineering math lives in `src/engine/`** as plain JavaScript with no React imports. UI components never do math; they call the engine and render its result.
4. **Every engine function has unit tests** with hand-checkable expected values (see each module in Section 5). A calculator is not done until its tests pass.
5. **Never invent engineering data.** Every material property and every table value (ISO 286 deviations, bolt proof strengths, bearing reliability factors, spring wire constants) goes in a JSON file under `src/engine/data/`, with a `source` field naming the reference and edition. If you are not certain a value is correct, add it to `VERIFY.md` with where it came from. The owner will check it. Never present an unverified value as authoritative.
6. **Compute internally in SI base units.** Convert only at the input and display boundaries.
7. **Pin exact dependency versions.** Match the portfolio's major versions (Section 2). Pick versions at least two weeks old. Ask before adding any dependency not listed in Section 2.
8. **Copy:** plain language, sentence case, units shown next to every number.

---

## 1. What we're building

A static website with two tools.

**Mechanical Solvers.** Design calculators for:
- bolt preload and tightening torque
- beam deflection and bending stress
- rolling bearing L10 life
- ISO 286 limits and fits, with fit at temperature
- helical compression springs
- thermal expansion

**Tolerance stack-up.** A 1-D stack analyzer. It takes a table of dimensions and reports worst-case, RSS/statistical, and Monte Carlo results, plus a contribution (Pareto) chart and a drawn dimension loop.

Every calculator and the stack-up produce:
- a **printable calc sheet** (browser "Save as PDF") suitable for attaching to a design review
- a **shareable link** that reproduces the exact inputs
- a **Copy as Markdown** export

Working title: **Mechanical Toolkit**. The site must look like the owner's portfolio (Section 3) so the two feel like one body of work. Portfolio source: https://github.com/ewshu/updated-portfolio

---

## 2. Tech stack

Match the portfolio's stack and major versions so components can move between the two repos:

- Vite 6, React 18 (JavaScript/JSX, no TypeScript)
- Tailwind CSS 3.4 with PostCSS + autoprefixer, `tailwindcss-animate`
- shadcn/ui conventions: style "new-york", `@/` alias pointing to `src/`, `components.json`
- `lucide-react` icons
- `react-router-dom` 7, using **`HashRouter`** (not BrowserRouter) so deep links survive a refresh on GitHub Pages
- ESLint 9 flat config
- Vite `base` set to `/<repo-name>/`

Additional dependencies allowed:

- `mathjs`: unit parsing and conversion only. Import selectively.
- `katex`: render equations on calc pages and calc sheets.
- `lz-string`: compress stack-up tables into shareable URLs.
- `vitest`, plus optionally `@testing-library/react` and `jsdom` for page smoke tests.

Charts are hand-built SVG components (no chart library) so they match the design exactly.

Random numbers come from a small seeded PRNG (e.g., mulberry32) written in `src/engine/rng.js`, so Monte Carlo results are reproducible from a seed.

---

## 3. Design system (taken from the portfolio)

### 3.1 Themes

- Two themes: **cream** (default) and **night**, set as `data-theme="night"` on `<html>`.
- The choice is stored in localStorage under the key `theme`.
- An inline script in `index.html` applies the stored theme before first paint, exactly as the portfolio's `index.html` does, so night mode never flashes cream.
- The header has the same sun/moon pill switch as the portfolio:
  - 60×30 px track; 24 px white knob that slides 30 px
  - Cream: track `#E9DCB8`, border `#D8C99E`, sun icon `#9A6410`, moon icon `#6E6658`
  - Night: track `#000000`, border `#3B3934`, knob `#F3EFE7`
  - 0.7 s color transition, 0.5 s knob transition, both disabled under reduced motion
- If this site and the portfolio are served from the same domain, they share the stored theme automatically.

### 3.2 Color tokens

Define these as CSS variables (cream in `:root`, night in `html[data-theme="night"]`). Register them as Tailwind colors the same way the portfolio's `tailwind.config.js` does.

| Token | Cream | Night | Use |
|---|---|---|---|
| paper | #F4F2EC | #141311 | page background |
| ink | #111111 | #F3EFE7 | headings, site name, key result numbers |
| text | #333333 | #DAD5CB | body text |
| sub | #5F646D | #A29D93 | secondary text, units, nav links |
| body2 | #4E5562 | #BDB8AE | tertiary body text |
| rule | #9EA3AE | #5A5750 | dotted rule under section headings, axes, spec-limit lines |
| line | #E2DED2 | #2F2D29 | borders, header bottom border |
| dash | #D3D0C7 | #3B3934 | dashed dividers between list rows |
| panel | #FBFAF6 | #1C1B18 | buttons, result panels, input fields |
| hover | #ECE9E1 | #262420 | hover background |
| btnb | #C9C5BA | #4D4A44 | button borders |
| strong | #1F1F1F | #F3EFE7 | strong text |
| pillbg / pillfg | #333333 / #F4F2EC | #ECE7DD / #141311 | active segment of segmented controls |
| beli | #1F6B4F | #7CC7A4 | **pass** state |
| warn *(new)* | #9C3D2E | #E39A86 | **fail** state, out-of-spec bins |

Notes on tokens:
- Do not use the portfolio's `cell` token for inputs. It is light in night mode.
- Copy the portfolio's shadcn HSL variables (`--background`, `--border`, `--radius: 0.5rem`, etc.) unchanged.

### 3.3 Typography

- **Site name and section headings:** Instrument Serif 400, color `ink`.
  - Site name: 30 px desktop, 26 px below 760 px.
  - Section headings: `clamp(24px, 6.7vw, 28px)`, line-height 1.25 (the portfolio's `.section-heading`).
- **Body prose:** EB Garamond, 16 px.
- **Labels, inputs, tables, and every number:** Inter 400/500 with `font-variant-numeric: tabular-nums`. This is a deliberate departure from the portfolio: Garamond's old-style numerals don't align in columns, and in a calc tool the numbers are the product.
- **Equations:** KaTeX default fonts.
- **Font loading:** load Inter (400, 500, 600), EB Garamond, and Instrument Serif from Google Fonts.
- **Akkurat:** the portfolio loads a local Akkurat font file. Do not copy it unless its license allows redistribution in a public repo. Fall back to Inter.

### 3.4 Layout and components

**Columns**
- Home and About pages: `container mx-auto max-w-3xl px-4`, with `px-7` below 760 px.
- Calculator and stack-up pages: the portfolio's wider project column, `max-w-4xl`.

**Header** (same structure as the portfolio's `Header.jsx`)
- Row 1: site name in Instrument Serif, linking home (left); theme switch (right).
- Row 2, 15 px, `sub` color: "by Eshwar Pamula" linking to the portfolio (left); a Metric / Imperial segmented toggle (right).
- Nav row with links "Mechanical Solvers", "Stack-up", "About", and "Portfolio" (external, with lucide `ArrowUpRight`).
  - Each link: 15 px, `sub` color, `px-[10px] py-1.5 rounded-md hover:bg-hover`.
  - The row is pulled left by 10 px so the first link aligns with the name.
  - The nav has `border-b border-line`.

**Section pattern**
- `section-heading`, then `border-t border-dotted border-rule`, then a list with `divide-y divide-dashed divide-dash`.
- The Mechanical Solvers list on the home page uses this pattern. Each calculator is a row with:
  - title (Inter 500, `ink`)
  - a subtitle saying what it solves (`sub`)
  - the governing reference in the right column (e.g., "ISO 898-1", "ISO 281"), styled like the portfolio's year column

**Buttons**
- Same as the portfolio's Resume pill: `inline-flex items-center rounded-lg text-xs px-2 py-1 bg-panel border border-line hover:bg-hover`, with a 12 px lucide icon on the left.

**Inputs**
- Label in Inter 14 px.
- Numeric field: `bg-panel border-line rounded-md`, right-aligned, tabular figures.
- Unit select beside the field, in `sub`.
- Focus style (the portfolio's): `outline: 2px solid var(--ink); outline-offset: 2px`.
- Invalid input shows an inline message under the field, e.g. "Diameter must be greater than 0".

**Results panel**
- `bg-panel border border-line rounded-lg`.
- Primary result: Inter 500, about 28 px, `ink`, with its unit in `sub`.
- Secondary results: a two-column list with dashed dividers.

**Checks**
- Each check is one row: small dot, label, value vs. limit, and the word "Pass" or "Fail".
- Pass uses `beli`, fail uses `warn`. Always show the word; never rely on color alone.

**Warnings**
- One `sub`-colored line each, with a lucide `AlertTriangle` icon.

**Footer**
- Same as the portfolio: © year and name on the left; GitHub and LinkedIn icons on the right, using the same links as the portfolio footer.
- Add one line: "For preliminary design. Verify against the governing standard before release."

**Charts**
- Monochrome: bars and histogram in `ink` at about 70% opacity; axes and gridlines in `rule`.
- Spec limits are dashed `rule` lines with labels. Out-of-spec histogram bins are filled with `warn`.
- Tick labels: Inter 12 px, tabular figures.
- No gradients, no shadows.

**Motion**
- Only the theme transition and feedback that answers a user action (row added, results updated).
- No entrance animations. Respect `prefers-reduced-motion`.

**Signature element**
- The stack-up loop diagram (Section 5.8) is the one bold visual. Keep everything else quiet.

### 3.5 Copy

- Buttons name the action: "Add dimension", "Import CSV", "Export CSV", "Export calc sheet", "Copy link", "Copy as Markdown".
- Errors say what is wrong and how to fix it.
- Every tool page starts with a collapsible "How to use" panel: what it does, inputs, and assumptions and limits, in 80 to 150 words. It is open on the first visit and remembers per tool if it was closed.
- Empty stack-up state: "Add the first dimension in your loop, or import a CSV."
- No all-caps labels, no marketing language.

---

## 4. Architecture

### 4.1 File layout

```
/
├── BUILD_SPEC.md          (this file)
├── README.md              (public README, written in Phase 9)
├── VERIFY.md              (values the owner must check)
├── index.html
├── vite.config.js
├── tailwind.config.js, postcss.config.js, components.json, jsconfig.json
├── examples/              (sample stack-up CSVs)
├── src/
│   ├── engine/            (pure JS, no React)
│   │   ├── units.js
│   │   ├── result.js      (Result shape helpers)
│   │   ├── rng.js
│   │   ├── data/          (materials.json, iso286.json, bolt-grades.json, ... each with sources)
│   │   ├── bolts.js, beams.js, bearings.js, fits.js, springs.js, thermal.js
│   │   └── stackup/       (stack.js, montecarlo.js, csv.js, worker.js)
│   ├── components/        (Header, ThemeSwitch, Footer, InputField, UnitSelect,
│   │                       ResultPanel, CheckRow, Equation, Histogram, ParetoBars,
│   │                       StackLoop, ToleranceZoneDiagram, BeamCurve, CalcSheet)
│   ├── pages/             (Home, About, one page per calculator, StackUp, Sheet)
│   ├── index.css
│   └── main.jsx
├── tests/engine/
└── .github/workflows/deploy.yml
```

### 4.2 The Result shape

Every engine calculation returns one object with these fields:

- `title`
- `inputs`: name, symbol, SI value, unit
- `equations`: LaTeX strings, in order of use
- `outputs`: name, symbol, SI value, unit, plus a flag marking the primary output
- `checks`: label, value, limit, pass
- `warnings`: strings
- `references`: strings
- `tables`: optional, for inputs or results that come in rows, such as the dimensions of a stack

Calculator pages, calc sheets, and Markdown export all render from this object only. That way every calculator gets the same layout and exports for free.

### 4.3 Units

- **Input:** value plus unit string, converted to SI via mathjs.
- **Display:** SI converted to the selected system.
  - Metric: mm, N, N·m, MPa, °C
  - Imperial: in, lbf, lbf·in, psi or ksi, °F
- Keep absolute temperatures and temperature differences separate. A ΔT of 10 °C is 18 °F-delta, not 50 °F.
- Each input field can override the global system with its own unit select.

### 4.4 URL state and persistence

- Each calculator mirrors its inputs into the hash query string, e.g. `#/solver/beam?case=ss-center&L=1m&P=1kN`. "Copy link" copies it.
- The stack-up table is compressed with lz-string into the hash.
- The current stack-up and the calc-sheet title block fields are autosaved to localStorage. Wrap every storage call in try/catch.

### 4.5 Materials

`src/engine/data/materials.json` holds 8–10 common materials, for example:
- 1018 steel, 4140 Q&T steel, 304 stainless
- 6061-T6 aluminum, 7075-T6 aluminum
- Ti-6Al-4V
- C360 brass
- acetal (POM)
- music wire

Each material has E, G, ν, α, density, and yield, plus a `source`. A material picker fills the relevant fields, but the fields stay editable.

---

## 5. Modules

### 5.1 Bolt preload and tightening torque

**Inputs**
- Thread: metric (nominal diameter d, pitch p from a coarse-thread table or manual entry) or unified (d, threads per inch n).
- Proof strength Sp from a property class picker:
  - metric 8.8, 10.9, 12.9
  - SAE grade 5, grade 8
  - Data from ISO 898-1 and SAE J429, with sources. Note that class 8.8 proof strength differs above and below 16 mm.
- Preload fraction: 0.75 reusable, 0.90 permanent (editable).
- Nut factor K: default 0.20 for unstated condition, editable, with a short list of common values from a cited source.
- Optional external tensile load P and joint constant C (0–1, user-supplied).

**Equations**
- Metric: `At = (π/4)·(d − 0.9382·p)²`
- Unified: `At = (π/4)·(d − 0.9743/n)²`
- `Fi = preload_fraction · At · Sp`
- `T = K · Fi · d`
- With external load:
  - bolt load `Fb = Fi + C·P`
  - load factor `nL = (Sp·At − Fi)/(C·P)`
  - separation factor `n0 = Fi/(P·(1 − C))`

**Checks**
- `nL ≥ 1` and `n0 ≥ 1` when P is given.

**Also show**
- The preload range produced by K ± 0.05 (editable), since nut-factor scatter dominates torque-controlled preload.

**Reference:** ISO 898-1 (proof strength and stress area), SAE J429, and NASA RP-1228 (torque and joint load).

**Test**
- M10×1.5, class 10.9 (Sp = 830 MPa), fraction 0.75, K = 0.20.
- Expected: At ≈ 57.99 mm² (published 58.0), Fi ≈ 36.1 kN, T ≈ 72.2 N·m.

### 5.2 Beam deflection and bending stress

**Load cases (v1)**
- cantilever, end point load
- cantilever, uniform load
- simply supported, center point load
- simply supported, uniform load

**Sections**
- rectangle (b, h)
- solid round (d)
- round tube (do, di)
- rectangular tube

**Equations**
- Cantilever end load: `δ = PL³/(3EI)`, `M = PL`
- Cantilever uniform: `δ = wL⁴/(8EI)`, `M = wL²/2`
- Simply supported center load: `δ = PL³/(48EI)`, `M = PL/4`
- Simply supported uniform: `δ = 5wL⁴/(384EI)`, `M = wL²/8`
- Bending stress: `σ = M·c/I`
- Section properties:
  - rectangle: `I = bh³/12`
  - solid round: `I = πd⁴/64`
  - round tube: `I = π(do⁴ − di⁴)/64`

**Checks**
- Safety factor on yield ≥ target (default 2, editable).
- Deflection ≤ allowable, entered as L/x (default L/360) or as an absolute value.

**Visual**
- Elastic curve along the beam as SVG, using standard elastic-curve equations (American Wood Council, Design Aid No. 6).

**Test**
- Simply supported, center load P = 1 kN, L = 1 m, E = 200 GPa, rectangle b = 20 mm, h = 40 mm.
- Expected: I = 1.0667×10⁵ mm⁴, δ ≈ 0.977 mm, M = 250 N·m, σ ≈ 46.9 MPa.

### 5.3 Rolling bearing L10 life

**Inputs**
- Bearing type: ball (p = 3) or roller (p = 10/3).
- Dynamic load rating C.
- Equivalent load P, entered directly or computed as `P = X·Fr + Y·Fa` from catalog X and Y.
- Speed n (rpm).
- Required life (hours).
- Reliability: default 90%. Other levels apply a1 from an ISO 281 data file with its edition cited (add the values to VERIFY.md).

**Equations**
- `L10 = (C/P)^p` (millions of revolutions)
- `L10h = 10⁶·L10/(60·n)`
- `Lnm = a1·L10`
- Show a note that the aISO life-modification factor is not included in v1.

**Check**
- `L10h ≥` required life.

**Test**
- Ball bearing, C = 30 kN, P = 3 kN, n = 1500 rpm.
- Expected: L10 = 1000 million rev, L10h ≈ 11,111 h.

### 5.4 ISO 286 limits and fits (+ fit at temperature)

**Inputs**
- Nominal size in mm, up to 500 mm in v1.
- Hole: H6 to H11.
- Shaft: letters c, d, f, g, h, js, k, m, n, p, r, s; grades 5 to 11.

**Data**
- `iso286.json` holds standard tolerance values IT5–IT11 by size range and fundamental deviations for the listed letters.
- Transcribe from ISO 286-2 (or Machinery's Handbook), with the source cited.
- Do not compute these from the i-factor formula; the published tables are rounded.
- List every transcribed value in VERIFY.md until the owner confirms it.

**Outputs**
- Hole upper and lower deviations and limits.
- Shaft upper and lower deviations and limits.
- Maximum and minimum clearance (negative means interference).
- Fit type: clearance, transition, or interference.

**Visual**
- The classic zero-line tolerance zone diagram: hole and shaft zones drawn as bars relative to the zero line, in SVG.

**Fit at temperature**
- Optional hole and shaft materials plus an operating temperature.
- Grow each diameter by `α·d·(T − 20 °C)` and show the fit at temperature next to the fit at 20 °C.

**References:** ISO 286. Fit at temperature also cites ISO 1, which sets 20 °C as the reference temperature the tolerances apply at.

**Tests** (25 mm)
- H7 = +21/0 µm; g6 = −7/−20 µm → clearance 7 to 41 µm, clearance fit.
- p6 = +35/+22 µm → with H7, interference 1 to 35 µm, interference fit.
- Also h6 = 0/−13 µm and k6 = +15/+2 µm.

### 5.5 Helical compression spring

**Inputs**
- Wire diameter d.
- Mean coil diameter D (or OD, with `D = OD − d`).
- Active coils Na.
- Shear modulus G, from the wire size or entered. The wire table is used, not the music wire entry in `materials.json`.
- End type: plain, plain-ground, squared, squared-ground. Total coils and solid height come from a cited source.
- Free length L0.
- Applied force F or deflection y.
- Allowable shear, `Ssy = fraction · Sut`, with the fraction editable (0.45 by default) and `Sut = A/d^m`.
- Material: music wire (ASTM A228) only, 0.10 to 6.5 mm. Other diameters are refused.
- End-condition constant α for the buckling check.

**Equations**
- Spring index: `C = D/d`
- Rate: `k = G·d⁴/(8·D³·Na)`
- Bergsträsser factor: `KB = (4C + 2)/(4C − 3)`
- Shear stress: `τ = KB·8·F·D/(π·d³)`
- Solid height and force at solid, from the end-type formulas.

**Checks**
- τ at solid ≤ Ssy (solid-safe).
- Buckling: absolute stability for steel when `L0 < 2.63·D/α`; show a warning otherwise.

**Warnings**
- Spring index outside 4–12.

**Test**
- d = 2 mm, D = 20 mm, Na = 10, G = 81.7 GPa, entered.
- Expected: k ≈ 2.04 N/mm.
- At F = 20 N: C = 10, KB ≈ 1.135, τ ≈ 144.5 MPa.
- Music wire, d = 2.5 mm, OD = 31 mm, plain and ground, Nt = 14: k ≈ 1.314 N/mm, Ls = 35 mm, Sut ≈ 1936 MPa, Ssy ≈ 871 MPa.
- d = 7 mm is refused.

**Reference:** Shigley's Mechanical Engineering Design, 11th ed., Tables 10-1, 10-2, and 10-4 to 10-6, and Eq. (10-13) for the stability limit. Values from the owner.

### 5.6 Thermal expansion

**Modes**
- **Free:** `ΔL = α·L·ΔT`, strain `ε = α·ΔT`.
- **Fully constrained:** stress `σ = −E·α·ΔT` (compressive on heating).
- **Two-material mismatch:** two parts sharing a span; `Δ = (α1 − α2)·L·ΔT`.

**Reference:** OpenStax, University Physics Volume 2, section 1.3.

**Tests**
- Aluminum, α = 23×10⁻⁶/K, L = 500 mm, ΔT = 60 K → ΔL = 0.69 mm.
- Steel, E = 200 GPa, α = 12×10⁻⁶/K, ΔT = 50 K, constrained → |σ| = 120 MPa.

### 5.7 Tolerance stack-up: engine

**Row fields**
- `id`, `description`, `nominal`
- `plus` and `minus` as signed numbers (e.g., +0.10 / −0.05)
- `direction` (+1 or −1 around the loop)
- `distribution` (normal or uniform)
- `k`: sigma level, where the tolerance band equals ±kσ for normal rows; default 3

**Spec**
- Optional lower and upper limits on the gap (LSL, USL).

**Preprocessing**
- Each row's mean is `nominal + (plus + minus)/2`.
- Each row's half-band is `(plus − minus)/2`.
- This handles asymmetric tolerances.

**Worst case**
- Gap mean = `Σ direction·mean`.
- WC half-band = `Σ half-band`.
- Report the gap min and max.

**Statistical (RSS)**
- Per-row σ: `half/k` for normal rows, `half/√3` for uniform rows.
- `σ_gap = √(Σσ²)`.
- Report the gap as mean ± 3σ_gap.
- When every row is normal with k = 3, this equals classic RSS `√(Σ half²)`. Label it that way in the UI.

**Monte Carlo**
- N: default 100,000; options 10k, 100k, 1M.
- Seed: default 1, editable.
- Sampling: normal via Box-Muller; uniform across the band.
- Run in a Web Worker and report progress. 1M samples must not freeze the UI.
- Outputs:
  - mean, standard deviation
  - sampled min and max
  - 0.135th and 99.865th percentiles
  - % below LSL, % above USL, total out of spec (also as ppm)
  - `Cpk = min(USL − μ, μ − LSL)/(3σ)`
  - 60-bin histogram data

**Contributions**
- Worst case: `half_i / Σ half`.
- Statistical: `σ_i² / Σ σ²`.
- Sorted descending.

**CSV**
- Columns: `id,description,nominal,plus,minus,direction,distribution,k,unit`.
- `unit` is `mm` or `in`. Export always writes it. On import every row must use the same unit; if the column is missing, ask before loading, with the current setting preselected.
- Import validates every row and reports errors by row and column.
- Export writes the same format.
- Ship `examples/simple-gap.csv` containing the test case below.

**Tests**
- **Simple gap:** housing 50.00 ±0.10 (+1), part A 20.00 ±0.05 (−1), part B 29.80 ±0.05 (−1).
  - Nominal gap 0.20.
  - Worst case 0.00 to 0.40.
  - RSS ±0.1225, so 0.0775 to 0.3225.
  - Statistical contributions 66.7%, 16.7%, 16.7%.
- **Monte Carlo on the same stack** (N = 100k, normal, k = 3): mean within ±0.002 of 0.20; standard deviation within 2% of 0.0408.
- **Asymmetric:** 10.00 +0.10/−0.00 → mean 10.05, half-band 0.05.
- **Uniform:** a single row ±0.30 uniform → σ ≈ 0.1732.
- **Reproducibility:** the same seed and inputs give identical results.

### 5.8 Tolerance stack-up: page

**Table editor**
- Keyboard-friendly: Tab moves between cells; Enter on the last row adds a row.
- Reorder, duplicate, and delete rows.
- Direction as a +/− segmented control.
- Row-level validation messages.
- "Reset stack-up" clears the rows, limits, and simulation settings, with undo.
- The name of the imported CSV shows above the table, and says if the rows were edited since. It is saved with the stack and its link.

**Spec inputs**
- LSL and USL for the gap.

**Results**
- Three panels side by side: Worst case, Statistical, Monte Carlo.
- Each shows min, max, and Pass/Fail against spec.
- The panels stack into one column on mobile.

**Charts**
- **Histogram:** LSL and USL lines, ±3σ markers, out-of-spec bins in `warn`.
- **Contribution Pareto:** horizontal bars, sorted, with a toggle between worst-case and statistical basis. This is where the user sees which tolerance to tighten.

**Loop diagram (signature element)**
- Draw the stack as a dimension chain along a horizontal baseline.
- Each dimension is an arrow pointing right for +1 and left for −1.
- Arrow length is proportional to the nominal, with a minimum visible length.
- Each arrow is labeled with its id and "nominal +plus/−minus" in Inter 12 px tabular.
- The resulting gap is drawn last as a highlighted arrow.
- Style it like a hand-drawn stack sheet: thin `ink` strokes, proper arrowheads, extension lines in `rule`.
- Arrow stroke weight scales with each row's contribution %.
- Focusing or hovering a table row highlights its arrow, and the reverse.
- A long chain scrolls horizontally inside its own container; the page body never scrolls sideways.

**Persistence**
- Autosave to localStorage.
- "Copy link" encodes the whole stack in the URL.

### 5.9 Calc sheet export

"Export calc sheet" opens a print-optimized view rendered from the Result object(s). It contains, in order:

- **Title block:** project, part number, revision, author (editable, remembered in localStorage) and today's date.
- **Inputs table** with units.
- **Equations** in KaTeX, in order of use.
- **Results.**
- **Checks**, each with the word Pass or Fail.
- **Warnings and references.**
- **Disclaimer.**
- **The share link printed as text**, so a PDF can be traced back to the live calculation.

Print CSS:
- Works on both Letter and A4.
- Always black on white, whatever the theme.
- No nav or footer.
- Tables and charts never split across pages.
- Charts included as SVG.

Behavior:
- The button opens the browser print dialog. Show a one-line hint: "Choose Save as PDF in the print dialog."
- "Copy as Markdown" copies the same content, with equations as LaTeX in `$$` blocks, for Confluence, Notion, or GitHub.

---

## 6. Testing

- Vitest, with tests in `tests/engine/*.test.js`.
- Each expected value has a comment citing where it came from (hand calc, textbook example, or table).
- Tolerances: 0.1% relative for closed-form results; the stated statistical bounds for Monte Carlo.
- Optional: a smoke test per page confirming it renders without errors.
- npm scripts: `dev`, `build`, `preview`, `lint`, `test`.

---

## 7. Deployment (GitHub Pages)

- Add `.github/workflows/deploy.yml`, triggered on push to `main`. Steps:
  1. `npm ci`
  2. lint
  3. test
  4. build
  5. upload `dist` and deploy
- Use the official Pages actions (`actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`), pinned to the current major versions shown in Vite's "Deploying a Static Site" guide.
- The deploy job runs only if lint and tests pass.
- Vite `base` = `/<repo-name>/`, with HashRouter.
- **Owner action, which the agent cannot do:** in the repo, go to Settings → Pages → Source and select "GitHub Actions".
- The live URL will be `https://<username>.github.io/<repo-name>/`.

---

## 8. Phases and acceptance criteria

**Phase 1: Scaffold.**
- Vite + React + Tailwind project with the Section 2 dependencies.
- `npm run dev` shows a blank page with fonts loaded.
- Lint passes; one placeholder Vitest test passes; `npm run build` succeeds.

**Phase 2: Design shell.**
- Tokens, fonts, theme switch, header, nav, footer, a Home page with the Mechanical Solvers list, and an About page.
- Matches the portfolio in both themes.
- No theme flash on reload in night mode.
- Visible keyboard focus everywhere.
- Clean at 375 px width.

**Phase 3: Engine core.**
- `units.js`, `result.js`, `rng.js`, `materials.json` with sources, and `VERIFY.md` created.
- Tests pass for unit conversion (including temperature vs. ΔT) and for RNG reproducibility.

**Phase 4: Mechanical Solvers.**
- Build the beam calculator completely first: engine, tests, page, curve visual, checks, unit toggle, share link.
- Stop for review.
- Then build bolts, bearings, fits, springs, and thermal the same way.
- All Section 5 tests pass.

**Phase 5: Stack-up engine.**
- All Section 5.7 tests pass.
- Monte Carlo runs in a worker; 1M samples complete without freezing the page.

**Phase 6: Stack-up page.**
- Everything in Section 5.8, including CSV round-trip with the example file.

**Phase 7: Calc sheets.**
- Print view and Markdown copy for every calculator and the stack-up.
- Print preview looks correct on Letter and A4.

**Phase 8: Deploy.**
- Workflow passes; site is live.
- A deep link such as `#/solver/beam?...` reproduces the calculation after a refresh.

**Phase 9: Polish and public README.**
- Lighthouse accessibility ≥ 95; reduced motion respected.
- Write `README.md` for visitors:
  - what the site does and the live link
  - screenshot placeholders
  - how to run and test
  - data sources and the VERIFY policy
  - the disclaimer
  - MIT license

---

## 9. Out of scope for v1

Fatigue (Goodman / Marin factors), shaft sizing, weld calculations, gears, 2-D/3-D stacks, CAD import, a Node CLI for batch runs, aISO bearing life. Keep the engine structure ready for these.
