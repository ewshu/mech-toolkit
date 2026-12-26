# Mechanical Toolkit

Mechanical Toolkit is a set of mechanical design calculators and a tolerance stack-up tool that run in the browser. Every result shows its equations and references, so you can check it by hand.

**Live site: https://ewshu.github.io/mech-toolkit/**

> For preliminary design. Verify against the governing standard before release.

## What it does

| Tool | Covers |
|---|---|
| Bolt preload and torque | Preload, tightening torque, the preload range from nut factor scatter, bolt load, and separation under a tensile load |
| Beam deflection and stress | Deflection, bending stress, and safety factor for single-span beams |
| Rolling bearing life | L10 life in revolutions and hours, with reliability above 90% |
| Limits and fits | Hole-basis ISO 286 limits, clearance, type of fit, and the fit at temperature |
| Helical compression springs | Rate, shear stress, solid height, and buckling for music wire |
| Thermal expansion | Free growth, stress in a constrained part, and mismatch between two materials |
| Tolerance stack-up | Worst case, statistical (RSS), and Monte Carlo for a 1-D stack, with CSV import and export |

- Work in metric or imperial units.
- Copy a link that reopens a calculation with the same inputs.
- Export a calc sheet to print or save as PDF, or copy it as Markdown.
- Nothing you enter is sent to a server.

Each tool page has a "How to use" panel with its inputs, assumptions, and limits. There is a sample stack-up file in [examples/simple-gap.csv](examples/simple-gap.csv).

<!--
Screenshot placeholders. Save the images in docs/screenshots/, then move these lines out of this comment.

## Screenshots

![Beam calculator with its result and diagram](docs/screenshots/beam.png)
![Stack-up table, loop diagram, and Monte Carlo histogram](docs/screenshots/stack-up.png)
![Printed calc sheet](docs/screenshots/calc-sheet.png)
-->

## Data and verification

Material properties and table values are in [src/engine/data](src/engine/data), each with its source. [VERIFY.md](VERIFY.md) lists every value with a checkbox, and a box is ticked only after someone has checked that value against its source.

Until every value in a material or table is ticked, it counts as unverified, and results that use it show a warning on the page and on the calc sheet. **Most of the data is still unverified.** VERIFY.md also says where a source is an older edition or a secondary one.

### Main references

- **Bolts:** ISO 898-1:1999 (read as IS 1367-3:2002), ISO 262:1998 (read as IS 4218-4:2001), SAE J429 as summarized by Portland Bolt and Fastenal, *Machinery's Handbook*, 31st ed., NASA RP-1228, and the Unbrako Engineering Guide
- **Beams:** American Wood Council, Design Aid No. 6 (2005)
- **Bearings:** ISO 281:1990 (read as IS 3824:2002), and the ISO 281:2007 reliability factors as published by JTEKT Koyo
- **Fits:** ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied
- **Springs:** *Shigley's Mechanical Engineering Design*, 11th ed., with the rate formula checked against NPTEL's *Machine Design II*
- **Thermal expansion:** OpenStax, *University Physics Volume 2*
- **Materials:** MIL-HDBK-5J, ASTM specifications, Shigley, and manufacturer and materials databases, listed for each material in VERIFY.md

## Run it locally

You need Node.js 22.22.2 or later in the 22 series, 24.15 or later in the 24 series, or 26 or later.

```sh
npm ci
npm run dev      # development server
npm test         # unit and page tests
npm run lint
npm run build    # production build in dist/
npm run preview  # serve the production build
```

The site is built with React, Vite, and Tailwind CSS. The calculations are plain JavaScript in [src/engine](src/engine). They work in SI units and don't depend on React.

Each push to `main` runs lint and tests, then builds and deploys to GitHub Pages. If lint or a test fails, nothing is deployed.

ESLint stays on version 9 because the latest release of `eslint-plugin-react` (7.37.5) does not support version 10.

## Disclaimer

These tools are for preliminary design. They do not replace the governing standards or the judgment of a qualified engineer. Check material properties, table values, and results before you release a part. The software comes with no warranty; see the license.

## License

[MIT](LICENSE)
