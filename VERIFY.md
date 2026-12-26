# Values to verify

Tick a box once you have checked that value against its source. If a value is wrong, correct it in `src/engine/data/` and here. When every box for a material is ticked, set `"verified": true` for it in `materials.json`. The bolt, bearing, ISO 286, and spring files each have one `"verified"` for the whole file. A test fails if this list and the data files disagree.

I opened and read every source below on 2026-12-25, with these exceptions, which come from you:

- MakeItFrom and Online Metals refused automated access. You checked both pages.
- EN 10083-3, ISO 1:2022, ISO 14405-1, and the facts about the 2010 edition of ISO 286-2.
- The list of items in ISO 286-2:1988/Cor 1:2006.
- Every spring value, the 1018 yield, and the preload fractions, from Shigley's Mechanical Engineering Design, 11th ed., and Machinery's Handbook, 31st ed. I have not opened either book.
- Four pages you sent that did not open for me: the University of Idaho springs poster, Engineers Edge, Bossard's hardness white paper, and the Copper Development Association's free-cutting brass page. What this file says about the first three comes from you.

## Check these first

- **ISO 286-2 corrigendum.** ISO 286-2:1988/Cor 1:2006 has four items. The list came from you; I have not seen the corrigendum. Only f9 is within the calculator's range (holes H6 to H11; shafts c to s, grades 5 to 11), and it is applied. All four are listed under "Limits and fits" below. If the calculator ever adds A, E, or R holes, apply the other three first.
- **1018 and music wire expansion, 12 × 10⁻⁶/K.** You checked both. MakeItFrom rounds to two significant figures, so the true value could be anywhere from 11.5 to 12.5.
- **1018 yield, 370 MPa.** Now an estimated ASTM minimum for 18 to 32 mm (3/4 to 1 1/4 in) bar, from Shigley Table A-20 (“Deterministic ASTM Minimum Tensile and Yield Strengths for Some Hot-Rolled and Cold-Drawn Steels”), which takes it from the 1986 SAE Handbook. The number did not change, but the source did, so its box is unticked again. AZoM and Online Metals are cross-checks. The other 1018 values are for cold-drawn 1018 with no size stated.
- **42CrMo4 / 4140 round bar.** The 750 MPa is Ovako's lower yield strength (ReL) for its 42CrMo4 variants 6082 and 327A, and the size range stops just short of 40 mm. You confirmed that it matches the EN 10083-3 minimum. Ovako's 940 MPa row is for a separate special product (SB 4288 bar) and is not used.
- **304 G, 76 GPa.** Calculated from the A240 page's E and ν = 0.27. That ν comes from a table for sheet and strip up to 0.187 in, not plate.
- **304 yield, 205 MPa.** This is AZoM's listing of the ASTM A240 minimum. I did not have A240 itself.
- **C360 yield, 25 ksi.** From the 1985 edition of ASTM B16, the only one I could open. The current edition is ASTM B16/B16M-24. Ferrobend's summary of B16/B16M lists the same 25 ksi for H02 rod up to 1/2 in and over 1/2 to 1 in, so the entry still covers up to 1 in. The Copper Development Association's [free-cutting brass page](https://copper.org/applications/rodbar/alloy360/free_cutting.php) returned “page not found”, so its minimum specs table is still to be checked.
- **Delrin ν, 0.35.** Published for Delrin 500, not for 500P. G is calculated from it.
- **Bolt proof strengths.** From the 1999 edition of ISO 898-1. The current edition is ISO 898-1:2013. I have not seen it, but AmesWeb's chart cites it and lists the same proof stresses (580, 600, 830, and 970 MPa). It also lists 650 MPa for class 9.8, which the calculator does not offer. You report that Table 3 of [Bossard's hardness white paper](https://www.bossard.com/-/media/bossard-group/website/documents/white-paper/7-metallic-hardness-measurement-en-whitepaper.pdf?la=en-cn) lists the same values; that link returned “page not found” for me.
- **SAE J429 proof strengths.** From Portland Bolt's summary. Fastenal's chart lists the same values for grades 5 and 8. Neither is the standard itself.
- **ISO 286 edition.** The tables are from ISO 286-2:1988. The current edition is ISO 286-2:2010, which replaced it, incorporated Cor 1:2006, and has its own Cor 1:2013. These values have not been checked against the 2010 tables.
- **ISO 286 consistency check.** Every printed limit the calculator covers (1,051 classes and size ranges) is in `tests/data/iso286Printed.js`. A test checks that upper minus lower equals IT, and that each letter has the same fundamental deviation in every grade. There is one mismatch: f9 over 250 to 315 mm, printed as −185 where −56 less IT9 (130) is −186. k changes at grade 8, as the standard intends. js has no mismatches, because this edition prints exact halves such as ±10.5; rounding them down is an option it leaves to national standards. A misprint that shifted both limits in every grade alike would not show up in this check.
- **ISO 286 shaft grades.** The lists cover grades 5 to 11 only. The tables go further for some letters.
- **Reliability factors.** These are the ISO 281:2007 values, read from JTEKT Koyo's site. ISO 281:1990 lists lower ones.
- **α for 6061, 7075, and Ti-6Al-4V.** Read from graphs, so good to about ± 0.1 × 10⁻⁶/°F.
- **Spring formulas.** The rate, shear stress, and Bergsträsser factor now have open sources, listed under "Springs" below. The engrXiv report is about extension springs, but the body stress and the factor are the same. NPTEL gives the Ks and Wahl factors, not Bergsträsser's. You also sent [Engineers Edge](https://www.engineersedge.com/calculators/helical_spring_fatigue_loading_15645.htm) for the Bergsträsser factor; it refused automated access.
- **Spring stability.** The α values are from Table 10-2, but the limit L0 < 2.63·D/α is Eq. (10-13). You sent the [University of Idaho springs poster](https://www.webpages.uidaho.edu/mindworks/machine_design/posters/pdf/springs.pdf) as a cross-check for the rate, critical deflection, and α. It did not open for me, so compare it by hand.
- **Spring tensile strength.** The calculator uses A = 2211 MPa·mm^m in both unit systems. The 201 kpsi·in^m figure gives a strength about 0.2% higher, from rounding.
- **Preload fractions of 0.75 and 0.90.** Both sources came from you, and I have not opened either book. Machinery's Handbook has them on p. 1653. The page in Shigley ch. 8 is yours to confirm: a secondary source puts it at p. 442 of the 9th edition.

## Materials

### 1018 cold-drawn bar, 18–32 mm

- [ ] E: 200 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421). Cross-check: [AZoM](https://www.azom.com/article.aspx?ArticleID=9138) lists 205 GPa for cold-drawn 1018.
- [ ] G: 78 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421). Cross-check: [AZoM](https://www.azom.com/article.aspx?ArticleID=9138) lists 80 GPa, as typical for steel.
- [ ] ν: 0.29. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421). Cross-check: [AZoM](https://www.azom.com/article.aspx?ArticleID=9138) lists 0.29 for cold-drawn 1018.
- [x] α: 12 × 10⁻⁶/K. [MakeItFrom, SAE-AISI 1018 (G10180) Carbon Steel](https://www.makeitfrom.com/material-properties/SAE-AISI-1018-G10180-Carbon-Steel). MakeItFrom rounds to two significant figures. Cross-check: [AmesWeb](https://amesweb.info/Materials/Linear_Thermal_Expansion_Coefficient_of_Steel.aspx) lists 11.7 × 10⁻⁶/K for annealed 1020, 0 to 100 °C.
- [ ] Density: 7.87 g/cm³. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421). Cross-check: [AZoM](https://www.azom.com/article.aspx?ArticleID=9138) lists 7.87 g/cm³.
- [ ] Yield: 370 MPa (estimated minimum: 18 to 32 mm (3/4 to 1 1/4 in) bar). Shigley's Mechanical Engineering Design, 11th ed., Table A-20. From you. Shigley takes this ASTM minimum from the 1986 SAE Handbook, and lists Sut as 440 MPa. Cross-checks: [AZoM](https://www.azom.com/article.aspx?ArticleID=9138) lists 370 MPa for cold-drawn 1018, and [Online Metals](https://www.onlinemetals.com/en/buy/carbon-steel/0-125-x-0-5-carbon-steel-rectangle-bar-1018-cold-finish/pid/4802) lists 54 ksi (372 MPa) for cold-finished bar.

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
- [ ] Yield: 750 MPa (minimum: +QT round bar, 25 mm to under 40 mm). [Ovako, 42CrMo4 material data sheet (3 February 2026)](https://www.ovako.com/media/165/42crmo4.pdf), mechanical properties, variants 6082 and 327A, +QT. Cross-check: matches the EN 10083-3 minimum for 42CrMo4 +QT over 16 to 40 mm.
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
- [ ] Yield: 25 ksi (minimum: half-hard rod up to 1 in). [ASTM B16-85, Free-Cutting Brass Rod, Bar and Shapes for Use in Screw Machines](https://archive.org/details/gov.law.astm.b16.1985), Table 2, Rod, H02. Cross-checks: [Ferrobend](https://ferrobend.com/specifications/astm/bars-rods/b16-b16m)'s summary of B16/B16M (edition not stated) lists 25 ksi up to 1/2 in and over 1/2 to 1 in. The [Copper Development Association](https://alloys.copper.org/alloy/C36000) lists 25 ksi as typical below 1/2 in, and no yield at 3/4 in.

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
- [x] α: 12 × 10⁻⁶/K. [MakeItFrom, ASTM A228 (SWP-A, K08500) Music Wire](https://makeitfrom.com/material-properties/ASTM-A228-SWP-A-K08500-Music-Wire). MakeItFrom rounds to two significant figures.
- [ ] Density: 7.8 g/cm³. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)

## Bolts

### Proof strengths

- [ ] Class 8.8, 1.6 to 16 mm: 580 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load. Cross-check: [AmesWeb, Metric Bolt Grades Chart](https://amesweb.info/Screws/metric-bolt-grades.aspx), which cites ISO 898-1:2013 and lists the same proof stress
- [ ] Class 8.8, over 16 to 39 mm: 600 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load. Cross-check: [AmesWeb, Metric Bolt Grades Chart](https://amesweb.info/Screws/metric-bolt-grades.aspx), which cites ISO 898-1:2013 and lists the same proof stress
- [ ] Class 10.9, 1.6 to 39 mm: 830 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load. Cross-check: [AmesWeb, Metric Bolt Grades Chart](https://amesweb.info/Screws/metric-bolt-grades.aspx), which cites ISO 898-1:2013 and lists the same proof stress
- [ ] Class 12.9, 1.6 to 39 mm: 970 MPa. [IS 1367-3:2002, identical to ISO 898-1:1999](https://law.resource.org/pub/in/bis/S01/is.1367.3.2002.pdf), Table 3, stress under proof load. Cross-check: [AmesWeb, Metric Bolt Grades Chart](https://amesweb.info/Screws/metric-bolt-grades.aspx), which cites ISO 898-1:2013 and lists the same proof stress
- [ ] SAE grade 5, 0.25 to 1 in: 85 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load. Cross-check: [Fastenal, Mechanical Properties of Inch Fasteners](https://crafter.fastenal.com/static-assets/pdfs/Mechanical_Properties_of_Inch_Fasteners.pdf), which lists the same proof load
- [ ] SAE grade 5, over 1 to 1.5 in: 74 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load. Cross-check: [Fastenal, Mechanical Properties of Inch Fasteners](https://crafter.fastenal.com/static-assets/pdfs/Mechanical_Properties_of_Inch_Fasteners.pdf), which lists the same proof load
- [ ] SAE grade 8, 0.25 to 1.5 in: 120 ksi. [Portland Bolt, SAE J429](https://www.portlandbolt.com/technical/specifications/sae-j429/), mechanical requirements table, proof load. Cross-check: [Fastenal, Mechanical Properties of Inch Fasteners](https://crafter.fastenal.com/static-assets/pdfs/Mechanical_Properties_of_Inch_Fasteners.pdf), which lists the same proof load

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

### Preload fractions

- [ ] Fi = 0.75·At·Sp for reusable connections. Machinery's Handbook, 31st ed., p. 1653, Fasteners section, “Torque and Tension in Fasteners — Tightening Bolts”; and Shigley's Mechanical Engineering Design, 11th ed., ch. 8. From you.
- [ ] Fi = 0.9·At·Sp for permanent connections. Machinery's Handbook, 31st ed., p. 1653, Fasteners section, “Torque and Tension in Fasteners — Tightening Bolts”; and Shigley's Mechanical Engineering Design, 11th ed., ch. 8. From you.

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

## Limits and fits

### Corrigendum items

- [x] Table 20, f9, over 250 to 315 mm: lower deviation corrected from −185 to −186 µm. ISO 286-2:1988/Cor 1:2006. Applied.
- [x] Table 2, A13, over 315 to 355 mm: upper deviation corrected from +2000 to +2090 µm. ISO 286-2:1988/Cor 1:2006. Outside this calculator's range, so not applied.
- [x] Table 3, E8, over 80 to 120 mm: upper deviation corrected from +125 to +126 µm. ISO 286-2:1988/Cor 1:2006. Outside this calculator's range, so not applied.
- [x] Table 11, R10, over 18 to 30 mm: upper deviation corrected to −28 µm. ISO 286-2:1988/Cor 1:2006. Outside this calculator's range, so not applied.

### Standard tolerances

- [ ] Up to 3 mm: IT5 4, IT6 6, IT7 10, IT8 14, IT9 25, IT10 40, IT11 60 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 3 to 6 mm: IT5 5, IT6 8, IT7 12, IT8 18, IT9 30, IT10 48, IT11 75 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 6 to 10 mm: IT5 6, IT6 9, IT7 15, IT8 22, IT9 36, IT10 58, IT11 90 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 10 to 18 mm: IT5 8, IT6 11, IT7 18, IT8 27, IT9 43, IT10 70, IT11 110 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 18 to 30 mm: IT5 9, IT6 13, IT7 21, IT8 33, IT9 52, IT10 84, IT11 130 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 30 to 50 mm: IT5 11, IT6 16, IT7 25, IT8 39, IT9 62, IT10 100, IT11 160 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 50 to 80 mm: IT5 13, IT6 19, IT7 30, IT8 46, IT9 74, IT10 120, IT11 190 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 80 to 120 mm: IT5 15, IT6 22, IT7 35, IT8 54, IT9 87, IT10 140, IT11 220 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 120 to 180 mm: IT5 18, IT6 25, IT7 40, IT8 63, IT9 100, IT10 160, IT11 250 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 180 to 250 mm: IT5 20, IT6 29, IT7 46, IT8 72, IT9 115, IT10 185, IT11 290 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 250 to 315 mm: IT5 23, IT6 32, IT7 52, IT8 81, IT9 130, IT10 210, IT11 320 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 315 to 400 mm: IT5 25, IT6 36, IT7 57, IT8 89, IT9 140, IT10 230, IT11 360 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4
- [ ] Over 400 to 500 mm: IT5 27, IT6 40, IT7 63, IT8 97, IT9 155, IT10 250, IT11 400 µm. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 1, p. 4

### Fundamental deviations

- [ ] Hole H: lower deviation, EI, is 0 at every size. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 6, p. 12
- [ ] Shaft c: upper deviation, es, in µm: to 3 mm −60, to 6 mm −70, to 10 mm −80, to 18 mm −95, to 30 mm −110, to 40 mm −120, to 50 mm −130, to 65 mm −140, to 80 mm −150, to 100 mm −170, to 120 mm −180, to 140 mm −200, to 160 mm −210, to 180 mm −230, to 200 mm −240, to 225 mm −260, to 250 mm −280, to 280 mm −300, to 315 mm −330, to 355 mm −360, to 400 mm −400, to 450 mm −440, to 500 mm −480. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 17, p. 23
- [ ] Shaft d: upper deviation, es, in µm: to 3 mm −20, to 6 mm −30, to 10 mm −40, to 18 mm −50, to 30 mm −65, to 50 mm −80, to 80 mm −100, to 120 mm −120, to 180 mm −145, to 250 mm −170, to 315 mm −190, to 400 mm −210, to 500 mm −230. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 18, p. 24
- [ ] Shaft f: upper deviation, es, in µm: to 3 mm −6, to 6 mm −10, to 10 mm −13, to 18 mm −16, to 30 mm −20, to 50 mm −25, to 80 mm −30, to 120 mm −36, to 180 mm −43, to 250 mm −50, to 315 mm −56, to 400 mm −62, to 500 mm −68. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 20, p. 26
- [ ] Shaft g: upper deviation, es, in µm: to 3 mm −2, to 6 mm −4, to 10 mm −5, to 18 mm −6, to 30 mm −7, to 50 mm −9, to 80 mm −10, to 120 mm −12, to 180 mm −14, to 250 mm −15, to 315 mm −17, to 400 mm −18, to 500 mm −20. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 21, p. 27
- [ ] Shaft h: upper deviation, es, is 0 at every size. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 22, p. 28
- [ ] Shaft js: half of IT each side of zero. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 23, p. 29
- [ ] Shaft k: lower deviation, ei, in µm: to 3 mm 0, to 6 mm +1, to 10 mm +1, to 18 mm +1, to 30 mm +2, to 50 mm +2, to 80 mm +2, to 120 mm +3, to 180 mm +3, to 250 mm +4, to 315 mm +4, to 400 mm +4, to 500 mm +5. For grade 8 and up it is 0. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 24, p. 30
- [ ] Shaft m: lower deviation, ei, in µm: to 3 mm +2, to 6 mm +4, to 10 mm +6, to 18 mm +7, to 30 mm +8, to 50 mm +9, to 80 mm +11, to 120 mm +13, to 180 mm +15, to 250 mm +17, to 315 mm +20, to 400 mm +21, to 500 mm +23. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 25, p. 31
- [ ] Shaft n: lower deviation, ei, in µm: to 3 mm +4, to 6 mm +8, to 10 mm +10, to 18 mm +12, to 30 mm +15, to 50 mm +17, to 80 mm +20, to 120 mm +23, to 180 mm +27, to 250 mm +31, to 315 mm +34, to 400 mm +37, to 500 mm +40. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 25, p. 31
- [ ] Shaft p: lower deviation, ei, in µm: to 3 mm +6, to 6 mm +12, to 10 mm +15, to 18 mm +18, to 30 mm +22, to 50 mm +26, to 80 mm +32, to 120 mm +37, to 180 mm +43, to 250 mm +50, to 315 mm +56, to 400 mm +62, to 500 mm +68. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 26, p. 32
- [ ] Shaft r: lower deviation, ei, in µm: to 3 mm +10, to 6 mm +15, to 10 mm +19, to 18 mm +23, to 30 mm +28, to 50 mm +34, to 65 mm +41, to 80 mm +43, to 100 mm +51, to 120 mm +54, to 140 mm +63, to 160 mm +65, to 180 mm +68, to 200 mm +77, to 225 mm +80, to 250 mm +84, to 280 mm +94, to 315 mm +98, to 355 mm +108, to 400 mm +114, to 450 mm +126, to 500 mm +132. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 27, p. 33
- [ ] Shaft s: lower deviation, ei, in µm: to 3 mm +14, to 6 mm +19, to 10 mm +23, to 18 mm +28, to 30 mm +35, to 50 mm +43, to 65 mm +53, to 80 mm +59, to 100 mm +71, to 120 mm +79, to 140 mm +92, to 160 mm +100, to 180 mm +108, to 200 mm +122, to 225 mm +130, to 250 mm +140, to 280 mm +158, to 315 mm +170, to 355 mm +190, to 400 mm +208, to 450 mm +232, to 500 mm +252. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 28, p. 34

### Shaft grades in the tables

- [ ] Shaft c: 8 to 11. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 17, p. 23
- [ ] Shaft d: 5 to 11. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 18, p. 24
- [ ] Shaft f: up to 50 mm, 5 to 10; over 50 to 500 mm, 5 to 9. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 20, p. 26
- [ ] Shaft g: up to 50 mm, 5 to 10; over 50 to 500 mm, 5 to 8. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 21, p. 27
- [ ] Shaft h: 5 to 11. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 22, p. 28
- [ ] Shaft js: 5 to 11. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 23, p. 29
- [ ] Shaft k: 5 to 11. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 24, p. 30
- [ ] Shaft m: up to 50 mm, 5 to 9; over 50 to 500 mm, 5 to 7. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 25, p. 31
- [ ] Shaft n: up to 50 mm, 5 to 9; over 50 to 500 mm, 5 to 7. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 25, p. 31
- [ ] Shaft p: up to 50 mm, 5 to 10; over 50 to 500 mm, 5 to 8. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 26, p. 32
- [ ] Shaft r: up to 50 mm, 5 to 10; over 50 to 500 mm, 5 to 8. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 27, p. 33
- [ ] Shaft s: up to 50 mm, 5 to 10; over 50 to 500 mm, 5 to 9. [ISO 286-2:1988 (read as IS 919-2:1993) with Technical Corrigendum 1:2006 applied](https://law.resource.org/pub/in/bis/S01/is.919.2.1993.pdf), Table 28, p. 34

## Springs

### Music wire

- [ ] Diameter range: 0.1 to 6.5 mm (0.004 to 0.256 in). Shigley's Mechanical Engineering Design, 11th ed., Table 10-4. From you.
- [ ] Tensile strength, Sut = A/d^m: m = 0.145. Shigley's Mechanical Engineering Design, 11th ed., Table 10-4. From you.
- [ ] Tensile strength, Sut = A/d^m: A = 2211 MPa·mm^m. Shigley's Mechanical Engineering Design, 11th ed., Table 10-4. From you.
- [ ] Tensile strength, Sut = A/d^m: A = 201 kpsi·in^m. Shigley's Mechanical Engineering Design, 11th ed., Table 10-4. From you.
- [ ] E, up to 0.032 in: 29.5 Mpsi (203.4 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] G, up to 0.032 in: 12 Mpsi (82.7 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] E, over 0.032 to 0.063 in: 29 Mpsi (200 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] G, over 0.032 to 0.063 in: 11.85 Mpsi (81.7 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] E, over 0.063 to 0.125 in: 28.5 Mpsi (196.5 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] G, over 0.063 to 0.125 in: 11.75 Mpsi (81 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] E, over 0.125 in: 28 Mpsi (193 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] G, over 0.125 in: 11.6 Mpsi (80 GPa). Shigley's Mechanical Engineering Design, 11th ed., Table 10-5. From you.
- [ ] Allowable shear, Ssy: 0.45 × Sut (static torsion, set not removed). Shigley's Mechanical Engineering Design, 11th ed., Table 10-6. From you.

### Spring formulas

- [ ] Spring rate: k = G·d⁴/(8·D³·Na). [NPTEL, Machine Design II (IIT Madras), module 4.2, Design of Coil Springs](https://archive.nptel.ac.in/content/storage2/courses/112106137/pdf/4_2.pdf), deflection and stiffness of the spring
- [ ] Shear stress: τ = KB·8·F·D/(π·d³). [John, Mohan, and Wenger, Technical report on the design of extension springs for the 2-RRS-1-RRRR mechanism (engrXiv)](https://engrxiv.org/preprint/download/6183/10193/8603), eq. 2, p. 4. NPTEL has the same form, with the factor Ks or Kw in place of KB.
- [ ] Bergsträsser factor: KB = (4C + 2)/(4C − 3), with C preferred from 4 to 12. [John, Mohan, and Wenger, Technical report on the design of extension springs for the 2-RRS-1-RRRR mechanism (engrXiv)](https://engrxiv.org/preprint/download/6183/10193/8603), eq. 2, p. 4

### Spring ends

- [ ] Plain: Nt = Na, L0 = p·Na + d, Ls = d(Nt + 1). Shigley's Mechanical Engineering Design, 11th ed., Table 10-1. From you.
- [ ] Plain and ground: Nt = Na + 1, L0 = p(Na + 1), Ls = d·Nt. Shigley's Mechanical Engineering Design, 11th ed., Table 10-1. From you.
- [ ] Squared (closed): Nt = Na + 2, L0 = p·Na + 3d, Ls = d(Nt + 1). Shigley's Mechanical Engineering Design, 11th ed., Table 10-1. From you.
- [ ] Squared and ground: Nt = Na + 2, L0 = p·Na + 2d, Ls = d·Nt. Shigley's Mechanical Engineering Design, 11th ed., Table 10-1. From you.

### Spring buckling

- [ ] Both ends on flat parallel surfaces: α = 0.5. Shigley's Mechanical Engineering Design, 11th ed., Table 10-2. From you.
- [ ] One end flat, the other pivoted: α = 0.707. Shigley's Mechanical Engineering Design, 11th ed., Table 10-2. From you.
- [ ] Both ends pivoted: α = 1. Shigley's Mechanical Engineering Design, 11th ed., Table 10-2. From you.
- [ ] One end clamped, the other free: α = 2. Shigley's Mechanical Engineering Design, 11th ed., Table 10-2. From you.
- [ ] Absolutely stable if L0 < 2.63·D/α, for steel. Shigley's Mechanical Engineering Design, 11th ed., Eq. (10-13). From you.
