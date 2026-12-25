# Values to verify

Tick a box once you have checked that value against its source. If a value is wrong, correct it in `src/engine/data/materials.json` and here. When every box for a material is ticked, set `"verified": true` for it in the same file. A test fails if this list and the data file disagree.

I opened every source below on 2026-12-25 except Shigley.

## Check these first

- **Shigley was not opened.** I had no licensed copy. The two α values of 10.8 cite its chapter 3 expansion table because you confirmed them. Please add the edition and table number.
- **1018 yield, 370 MPa.** MatWeb doesn't say whether this is a minimum, so it is marked typical. If Shigley Table A-20 lists it as an ASTM minimum, change the basis and the source.
- **4140 yield, 105 ksi (724 MPa).** This is the minimum for Grade B7, which is 4140 quenched and tempered. It replaces 834 MPa for a 540 °C temper, which was from memory. The source page doesn't list the B7 tempering temperature. If you want the 540 °C condition, take it from Shigley Table A-21.
- **304 yield, 30 ksi.** This is the minimum across the rolling direction. The same table gives 26 ksi along it.
- **C360 yield, 17 ksi.** The only published minimum on the page is for bar. The typical value for 1 in rod is 45 ksi.
- **α for 6061, 7075, and Ti-6Al-4V.** Read from graphs, so good to about ± 0.1 × 10⁻⁶/°F.

## Materials

### 1018 steel, cold drawn

- [ ] E: 200 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] G: 78 GPa. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] ν: 0.29. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] α: 10.8 × 10⁻⁶/K (mean, 0 to 100 °C). Shigley's Mechanical Engineering Design, ch. 3, table of coefficients of thermal expansion, carbon steel
- [ ] Density: 7.87 g/cm³. [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)
- [ ] Yield: 370 MPa (typical: cold-drawn stock, size not stated). [MatWeb, AISI 1018 Steel, cold drawn (archived 2015-05-29)](https://web.archive.org/web/20150529142948/http://www.matweb.com:80/search/DataSheet.aspx?MatGUID=3a9cc570fbb24d119f08db22a53e2421)

### 4140 steel, quenched and tempered to ASTM A193 Grade B7

- [ ] E: 29000 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] G: 11000 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] ν: 0.32. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] α: 12.2 × 10⁻⁶/K (mean, 0 to 100 °C). [AZoM, AISI 4140 Alloy Steel (UNS G41400)](https://www.azom.com/article.aspx?ArticleID=6769)
- [ ] Density: 0.283 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.3.1.0(g2), p. 2-25
- [ ] Yield: 105 ksi (minimum: bar up to 2.5 in diameter). [Portland Bolt, ASTM A193](https://www.portlandbolt.com/technical/specifications/astm-a193/), mechanical properties table, Grade B7

### 304 stainless steel, annealed

- [ ] E: 29000 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223
- [ ] G: 11200 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223
- [ ] ν: 0.27. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223
- [ ] α: 17.2 × 10⁻⁶/K (mean, 0 to 100 °C). [AZoM, Stainless Steel Grade 304 (UNS S30400)](https://www.azom.com/article.aspx?ArticleID=965), physical properties table
- [ ] Density: 0.286 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223
- [ ] Yield: 30 ksi (minimum: sheet and strip up to 0.187 in, across the rolling direction). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 2.7.1.0(b), p. 2-223

### 6061-T6 and T651 aluminum, rolled or cold-finished bar

- [ ] E: 9900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] G: 3800 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] ν: 0.33. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] α: 13 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 3.6.2.0, p. 3-273, read from the graph
- [ ] Density: 0.098 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269
- [ ] Yield: 35 ksi (minimum: bar and rod up to 8 in thick, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.6.2.0(d), p. 3-269

### 7075-T6 and T651 aluminum, rolled or cold-finished bar

- [ ] E: 10300 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] G: 3900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] ν: 0.33. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] α: 12.7 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 3.7.6.0, p. 3-388, read from the graph
- [ ] Density: 0.101 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380
- [ ] Yield: 66 ksi (minimum: bar and rod up to 4 in thick, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 3.7.6.0(d), p. 3-380

### Ti-6Al-4V titanium, annealed bar (AMS 4928)

- [ ] E: 16900 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] G: 6200 ksi. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] ν: 0.31. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] α: 5 × 10⁻⁶/°F (mean, 70 to 200 °F). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Figure 5.4.1.0, p. 5-60, read from the graph
- [ ] Density: 0.16 lb/in³. [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54
- [ ] Yield: 120 ksi (minimum: bar up to 4 in, along the grain). [MIL-HDBK-5J (31 January 2003)](https://archive.org/details/milhdbk-5-j), Table 5.4.1.0(c1), p. 5-54

### C360 brass, half-hard (H02) bar

- [ ] E: 14000 ksi. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] G: 5300 ksi. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] ν: 0.321. Calculated from the other two elastic constants with E = 2G(1 + ν)
- [ ] α: 11.4 × 10⁻⁶/°F (mean, 68 to 572 °F). [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] Density: 0.307 lb/in³. [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000)
- [ ] Yield: 17 ksi (minimum: bar, 1.5 in section). [Copper Development Association, C36000 alloy data](https://alloys.copper.org/alloy/C36000), mechanical properties table, Bar H02

### Acetal homopolymer (POM-H), Delrin 500P NC010

- [ ] E: 3100 MPa. [Delrin Product Reference Guide, North America (2024)](https://www.delrin.com/wp-content/uploads/2024/06/Delrin-Product-Reference-Guide-NA-FNL.pdf), grade table, 500P NC010, ISO 527
- [ ] G: 1.15 GPa. Calculated from the other two elastic constants with E = 2G(1 + ν)
- [ ] ν: 0.35. [DuPont, Delrin acetal resin Design Guide, Module III, 230323C (95.1) (archived 2006-05-16)](https://web.archive.org/web/20060516093643/http://plastics.dupont.com/plastics/pdflit/americas/delrin/230323c.pdf), section on Poisson’s ratio, Delrin 500 at 23 °C
- [ ] α: 122 × 10⁻⁶/K (mean, 29 to 60 °C). [DuPont, Delrin acetal resin Design Guide, Module III, 230323C (95.1) (archived 2006-05-16)](https://web.archive.org/web/20060516093643/http://plastics.dupont.com/plastics/pdflit/americas/delrin/230323c.pdf), Table 2, standard Delrin 500
- [ ] Density: 1.42 g/cm³. [DuPont, Delrin acetal resin Design Guide, Module III, 230323C (95.1) (archived 2006-05-16)](https://web.archive.org/web/20060516093643/http://plastics.dupont.com/plastics/pdflit/americas/delrin/230323c.pdf), Table 2, standard Delrin 500
- [ ] Yield: 71 MPa (typical: molded test bar at 23 °C). [Delrin Product Reference Guide, North America (2024)](https://www.delrin.com/wp-content/uploads/2024/06/Delrin-Product-Reference-Guide-NA-FNL.pdf), grade table, 500P NC010, ISO 527

### Music wire (ASTM A228), cold drawn

- [ ] E: 210 GPa. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] G: 80 GPa. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] ν: 0.313. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
- [ ] α: 10.8 × 10⁻⁶/K (mean, 0 to 100 °C). Shigley's Mechanical Engineering Design, ch. 3, table of coefficients of thermal expansion, carbon steel
- [ ] Density: 7.8 g/cm³. [MatWeb, ASTM A228 Steel (UNS K08500) (archived 2021-04-16)](https://web.archive.org/web/20210416165525/http://www.matweb.com/search/DataSheet.aspx?MatGUID=4bcaab41d4eb43b3824d9de31c2c6849)
