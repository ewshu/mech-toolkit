# Values to verify

Tick a box once you have checked that value against its source. If a value is wrong, correct it in `src/engine/data/` and here. When every box for a material is ticked, set `"verified": true` for it in `materials.json`. The bolt and bearing files each have one `"verified"` for the whole file. A test fails if this list and the data files disagree.

I opened and read every source below on 2026-12-25, except MakeItFrom and Online Metals. Both refused automated access, so the values cited to them are the ones you gave me.

## Check these first

- **1018 and music wire expansion, 12 × 10⁻⁶/K.** I could not open MakeItFrom, so please confirm both. It rounds to two significant figures, so the true value could be anywhere from 11.5 to 12.5.
- **1018 yield, 370 MPa.** AZoM doesn't say whether this is a minimum, or for what size, so it is marked typical. I could not open the Online Metals page.
- **42CrMo4 / 4140 round bar.** Ovako lists AISI 4140 as a similar grade, but the 750 MPa row is for its 42CrMo4 variants 6082 and 327A. Its SAE 4140 variant (6115) has a separate row: 940 MPa for 25 mm to under 60 mm. The 750 MPa is marked as lower yield strength (ReL), and the size range stops just short of 40 mm.
- **304 G, 76 GPa.** Calculated from the A240 page's E and ν = 0.27. That ν comes from a table for sheet and strip up to 0.187 in, not plate.
- **304 yield, 205 MPa.** This is AZoM's listing of the ASTM A240 minimum. I did not have A240 itself.
- **C360 yield, 25 ksi.** From the 1985 edition of ASTM B16, the only one I could open. Check it against the current edition.
- **Delrin ν, 0.35.** Published for Delrin 500, not for 500P. G is calculated from it.
- **Bolt proof strengths.** From the 1999 edition of ISO 898-1. Check them against the current edition.
- **SAE J429 proof strengths.** From Portland Bolt's summary, not the standard.
- **Reliability factors.** These are the ISO 281:2007 values, read from JTEKT Koyo's site. ISO 281:1990 lists lower ones.
- **α for 6061, 7075, and Ti-6Al-4V.** Read from graphs, so good to about ± 0.1 × 10⁻⁶/°F.
- **Preload fractions of 0.75 and 0.90.** The bolt page mentions these as common choices. They come from BUILD_SPEC.md, and I have no source for them.

## Materials

### 1018 cold-drawn steel (spec and size not stated)

- [ ] E: 200 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] G: 78 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] ν: 0.29. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] α: 12 × 10⁻⁶/K. [MakeItFrom, SAE-AISI 1018 (G10180) Carbon Steel](https://www.makeitfrom.com/material-properties/SAE-AISI-1018-G10180-Carbon-Steel). MakeItFrom rounds to two significant figures. Cross-check: [AmesWeb](https://amesweb.info/Materials/Linear_Thermal_Expansion_Coefficient_of_Steel.aspx) lists 11.7 × 10⁻⁶/K for annealed 1020, 0 to 100 °C.
- [ ] Density: 7.87 g/cm³. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] Yield: 370 MPa (typical: cold-drawn stock, size not stated). [AZoM, AISI 1018 Carbon Steel (UNS G10180)](https://www.azom.com/article.aspx?ArticleID=9138). Cross-check: [Online Metals](https://www.onlinemetals.com/en/buy/carbon-steel/0-125-x-0-5-carbon-steel-rectangle-bar-1018-cold-finish/pid/4802) lists 54 ksi (372 MPa) for cold-finished bar.

### 4140 Q&T bolting steel (ASTM A193 B7, up to 2.5 in)

- [ ] E: 29000 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] G: 11000 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] ν: 0.32. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] α: 12.2 × 10⁻⁶/K (mean, 0 to 100 °C). [AZoM, AISI 4140 Alloy Steel (UNS G41400)](https://www.azom.com/article.aspx?ArticleID=6769)
- [ ] Density: 0.283 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] Yield: 105 ksi (minimum: Grade B7 up to 2.5 in diameter). [Portland Bolt, ASTM A193](https://www.portlandbolt.com/technical/specifications/astm-a193/), mechanical properties table, Grade B7

### 42CrMo4 / 4140 Q&T round bar, 25–40 mm

- [ ] E: 210 GPa. [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), other properties
- [ ] G: 80 GPa. [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), other properties
- [ ] ν: 0.3. [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), other properties
- [ ] α: 12 × 10⁻⁶/K (mean, 20 to 300 °C). [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), other properties
- [ ] Density: 7800 kg/m³. [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), other properties
- [ ] Yield: 750 MPa (minimum: +QT round bar, 25 mm to under 40 mm). [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), mechanical properties, variants 6082 and 327A, +QT
- [ ] Tensile: 1000 to 1200 MPa. [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), mechanical properties, variants 6082 and 327A, +QT

### 304 annealed sheet and plate (ASTM A240)

- [ ] E: 193 GPa. [AZoM, Stainless Steel Grade 304 (UNS S30400)](https://www.azom.com/article.aspx?ArticleID=965), physical properties table
- [ ] G: 76 GPa. Calculated from the other two elastic constants with E = 2G(1 + ν)
- [ ] ν: 0.27. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223
- [ ] α: 17.2 × 10⁻⁶/K (mean, 0 to 100 °C). [AZoM, Stainless Steel Grade 304 (UNS S30400)](https://www.azom.com/article.aspx?ArticleID=965), physical properties table
- [ ] Density: 8000 kg/m³. [AZoM, Stainless Steel Grade 304 (UNS S30400)](https://www.azom.com/article.aspx?ArticleID=965), physical properties table
- [ ] Yield: 205 MPa (minimum: annealed sheet, plate, and coil to ASTM A240). [AZoM, Stainless Steel Grade 304 (UNS S30400)](https://www.azom.com/article.aspx?ArticleID=965), Table 2, mechanical properties

### 6061-T6 bar (AMS-QQ-A-225/8, up to 8 in)

- [ ] E: 9900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] G: 3800 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] ν: 0.33. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] α: 13 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 3.6.2.0, p. 3-273, read from the graph
- [ ] Density: 0.098 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] Yield: 35 ksi (minimum: bar and rod up to 8 in thick, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269

### 7075-T6 bar (up to 4 in)

- [ ] E: 10300 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] G: 3900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] ν: 0.33. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] α: 12.7 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 3.7.6.0, p. 3-388, read from the graph
- [ ] Density: 0.101 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] Yield: 66 ksi (minimum: bar and rod up to 4 in thick, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380

### Ti-6Al-4V annealed bar (AMS 4928, up to 4 in)

- [ ] E: 16900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] G: 6200 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] ν: 0.31. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] α: 5 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 5.4.1.0, p. 5-60, read from the graph
- [ ] Density: 0.16 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] Yield: 120 ksi (minimum: bar up to 4 in, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54

### C360 half-hard (H02) rod (ASTM B16, up to 1 in)

- [ ] E: 14000 ksi. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] G: 5300 ksi. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] ν: 0.321. Calculated from the other two elastic constants with E = 2G(1 + ν)
- [ ] α: 11.4 × 10⁻⁶/°F (mean, 68 to 572 °F). [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] Density: 0.307 lb/in³. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] Yield: 25 ksi (minimum: half-hard rod up to 1 in). [ASTM B16-85, Free-Cutting Brass Rod, Bar and Shapes for Use in Screw Machines](https://archive.org/details/gov.law.astm.b16.1985), Table 2, Rod, H02

### Delrin 500P NC010 acetal (POM-H), molded

- [ ] E: 3100 MPa. [Delrin Product Reference Guide, North America (2024)](https://www.delrin.com/wp-content/uploads/2024/06/Delrin-Product-Reference-Guide-NA-FNL.pdf), grade table, 500P NC010, ISO 527
- [ ] G: 1.15 GPa. Calculated from the other two elastic constants with E = 2G(1 + ν)
- [ ] ν: 0.35. [DuPont, Delrin acetal resin Design Guide, Module III, 230323C (95.1) (archived 2006-05-16)](https://web.archive.org/web/20060516093643/http://plastics.dupont.com/plastics/pdflit/americas/delrin/230323c.pdf), section on Poisson’s ratio, Delrin 500 at 23 °C
- [ ] α: 110 × 10⁻⁶/K (mean, 23 to 55 °C). [DuPont, Delrin Product and Property Guide (2006) (archived 2011-05-10)](https://web.archive.org/web/20110510215324/http://plastics.dupont.com/plastics/pdflit/americas/delrin/DELRIN_Prod_Prop_11_06.pdf), p. 3, 500P NC010, CLTE parallel and normal
- [ ] Density: 1.42 g/cm³. [DuPont, Delrin Product and Property Guide (2006) (archived 2011-05-10)](https://web.archive.org/web/20110510215324/http://plastics.dupont.com/plastics/pdflit/americas/delrin/DELRIN_Prod_Prop_11_06.pdf), p. 4, 500P NC010
- [ ] Yield: 71 MPa (typical: molded test bar at 23 °C). [Delrin Product Reference Guide, North America (2024)](https://www.delrin.com/wp-content/uploads/2024/06/Delrin-Product-Reference-Guide-NA-FNL.pdf), grade table, 500P NC010, ISO 527

### Music wire, cold drawn (ASTM A228)

- [ ] E: 210 GPa. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] G: 80 GPa. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] ν: 0.313. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] α: 12 × 10⁻⁶/K. [MakeItFrom, ASTM A228 (SWP-A, K08500) Music Wire](https://makeitfrom.com/material-properties/ASTM-A228-SWP-A-K08500-Music-Wire). MakeItFrom rounds to two significant figures.
- [ ] Density: 7.8 g/cm³. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)

## Bolts

### Proof strengths

- [ ] Class 8.8, 1.6 to 16 mm: 580 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load
- [ ] Class 8.8, over 16 to 39 mm: 600 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load
- [ ] Class 10.9, 1.6 to 39 mm: 830 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load
- [ ] Class 12.9, 1.6 to 39 mm: 970 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load
- [ ] SAE grade 5, 0.25 to 1 in: 85 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load
- [ ] SAE grade 5, over 1 to 1.5 in: 74 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load
- [ ] SAE grade 8, 0.25 to 1.5 in: 120 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load

### Coarse pitches

- [ ] M1.6: 0.35 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M1.8: 0.35 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M2: 0.4 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M2.5: 0.45 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M3: 0.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M3.5: 0.6 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M4: 0.7 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M5: 0.8 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M6: 1 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M7: 1 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M8: 1.25 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M10: 1.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M12: 1.75 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M14: 2 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M16: 2 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M18: 2.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M20: 2.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M22: 2.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M24: 3 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M27: 3 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M30: 3.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M33: 3.5 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M36: 4 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch
- [ ] M39: 4 mm. [IS 4218-4:2001, identical to ISO 262:1998](https://law.resource.org/pub/in/bis/S01/is.4218.4.2001.pdf), Table 1, coarse pitch

### Nut factors

- [ ] K = 0.2: As-received steel bolts in steel holes. [Unbrako Engineering Guide](https://unbrako.com/images/downloads/engguide.pdf), p. 62
- [ ] K = 0.15: Cadmium-plated steel bolts. [Unbrako Engineering Guide](https://unbrako.com/images/downloads/engguide.pdf), p. 62
- [ ] K = 0.28: Zinc-plated steel bolts. [Unbrako Engineering Guide](https://unbrako.com/images/downloads/engguide.pdf), p. 62
- [ ] K = 0.133: Friction coefficient of 0.10 at the threads and head. [NASA RP-1228, Fastener Design Manual (1990)](https://ntrs.nasa.gov/citations/19900009424), Table VI, p. 18

## Bearings

### Reliability factors, a₁

- [ ] 90%: 1. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 95%: 0.64. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 96%: 0.55. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 97%: 0.47. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 98%: 0.37. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99%: 0.25. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.2%: 0.22. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.4%: 0.19. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.6%: 0.16. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.8%: 0.12. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.9%: 0.093. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.92%: 0.087. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.94%: 0.08. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
- [ ] 99.95%: 0.077. [JTEKT Koyo, Bearing Knowledge, section 5-2, Table 5-3 (ISO 281:2007 values, as given in JIS B 1518:2013)](https://koyo.jtekt.co.jp/en/support/bearing-knowledge/5-2000.html)
