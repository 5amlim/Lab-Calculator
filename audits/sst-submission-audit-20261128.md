# Quest and Labcorp original SST submission audit

The audit screened **9,330 active test codes** from `main` at `3c69bb9bcb4c14bb7ebb57caaeed9ad6b6014a4e`. The draft changes **12 submission routes**, seven Quest and five Labcorp, to **SST / Gold (spun)**. Sources were checked on **November 28, 2026 Pacific time**.

## Catalog coverage

| Measure | Quest | Labcorp |
| --- | ---: | ---: |
| Active codes screened | 3,315 | 6,015 |
| Active codes with a potential transfer | 829 | 668 |
| Candidate routes including additional specimens | 833 | 739 |
| Candidate codes assessed and logged | 829 (100%) | 668 (100%) |
| Candidate codes with exact-code directory evidence | 822 of 829 (99.2%) | 646 of 668 (96.7%) |
| Confirmed eligible and corrected | 7 | 5 |
| Separate vessel supported by source evidence | 774 | 564 |
| Retained under existing protected configuration | 26 | 90 |
| Unresolved route instructions or source conflicts | 22 | 9 |
| Remaining unverified for possible conversion, including protected routes | 48 | 99 |

The first pass used each calculator's live HTML script order, including catalog additions, regional overlays, asynchronous Quest entries, exclusions, and normalization. The screen expanded additional draw requirements and included named plastic vessels, Transpak, screw-cap vials and amber containers. Individual routes are listed in the ledgers. The summary counts each code once, using the most conservative disposition when a code contains multiple routes.

- [Quest candidate ledger](sst-quest-route-audit.csv)
- [Labcorp candidate ledger](sst-labcorp-route-audit.csv)
- [Volume discrepancies for separate review](sst-volume-discrepancies.csv)

## Corrected codes

Every correction retains its existing specimen, draw container, temperature, centrifugation, primary and additional specimen quantities, and volume inputs. The observed order-level planning differences come from the destination groups that the records enter after the correction. Quest's overlay runs after the built-in catalog loads and before browser-specific user overrides are applied. Labcorp fixes the original data rows selected by its live catalog.

| Lab | Code | Test | Previous submission | Draft submission | Evidence and retained handling |
| --- | --- | --- | --- | --- | --- |
| Quest | `265` | Anti-Streptolysin O Antibody (ASO) | Transport Tube | SST / Gold (spun) | The exact-code transport field lists SST for room-temperature serum in MASTER, MET, PHP and TMP. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/265/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/265/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/265/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/265/?cc=TMP) |
| Quest | `285` | Bilirubin, direct | Amber transport tube / protect from light | SST / Gold (spun) | The exact-code transport field permits foil-wrapped spun SST at room temperature in MASTER, MET, PHP and TMP. Foil wrap and retain light protection. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/285/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/285/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/285/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/285/?cc=TMP) |
| Quest | `287` | Bilirubin, Total | Amber transport tube / protect from light | SST / Gold (spun) | The exact-code transport field permits foil-wrapped spun SST at room temperature in MASTER, MET, PHP and TMP. Foil wrap and retain light protection. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/287/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/287/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/287/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/287/?cc=TMP) |
| Quest | `822` | Aspartate Aminotransferase (AST) | Transport Tube | SST / Gold (spun) | The exact-code transport field lists SST for room-temperature serum in MASTER, MET, PHP and TMP. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/822/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/822/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/822/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/822/?cc=TMP) |
| Quest | `7286` | Bilirubin, Fractionated | Amber transport tube / protect from light | SST / Gold (spun) | The exact-code transport field permits foil-wrapped spun SST at room temperature in MASTER, MET, PHP and TMP. Foil wrap and retain light protection. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/7286/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/7286/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/7286/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/7286/?cc=TMP) |
| Quest | `30740` | Sex Hormone Binding Globulin | Transport Tube | SST / Gold (spun) | The exact-code transport field lists SST for room-temperature serum in MASTER, MET, PHP and TMP. Retain assay interference and specimen rejection guidance. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/30740/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/30740/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/30740/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/30740/?cc=TMP) |
| Quest | `34391` | Hepatic Function Panel without Total Protein | Amber transport tube / protect from light | SST / Gold (spun) | The exact-code transport field lists SST for room-temperature serum in MASTER, MET, PHP and TMP. Foil wrap and retain light protection. [Official entry](https://testdirectory.questdiagnostics.com/test/test-detail/34391/?cc=MASTER) · [MET](https://testdirectory.questdiagnostics.com/test/test-detail/34391/?cc=MET) · [PHP](https://testdirectory.questdiagnostics.com/test/test-detail/34391/?cc=PHP) · [TMP](https://testdirectory.questdiagnostics.com/test/test-detail/34391/?cc=TMP) |
| Labcorp | `081786` | Testosterone, Free by Equilibrium Ultrafiltration With Total | Transport Tube | SST / Gold (spun) | Exact-code collection instructions require plastic transfer only for red-top serum. Retain conditional alternative transfer and existing frozen handling where applicable. [Official entry](https://www.labcorp.com/tests/081786/testosterone-free-equilibrium-ultrafiltration-with-total-testosterone) |
| Labcorp | `235036` | Lipoprotein Phenotyping Profile | Transport Tube | SST / Gold (spun) | The exact-code entry accepts gel barrier and requires separation within 45 minutes and refrigeration. Labcorp permits centrifuged gel-barrier serum with an intact barrier. Retain refrigeration, fasting and 45-minute serum separation. [Official entry](https://www.labcorp.com/tests/235036/lipoprotein-phenotyping-profile) |
| Labcorp | `409500` | Familial Hypercholesterolemia Lipid Profile with Interpretation | Transport Tube | SST / Gold (spun) | The exact-code entry accepts gel barrier and requires separation within 45 minutes and room-temperature storage. Labcorp permits centrifuged gel-barrier serum with an intact barrier. Retain 45-minute separation and alternative specimen instructions. [Official entry](https://www.labcorp.com/tests/409500/familial-hypercholesterolemia-lipid-profile-with-interpretation) |
| Labcorp | `503658` | Progesterone, Free, With Total Progesterone, LC/MS-MS (Endocrine Sciences) | Transport Tube | SST / Gold (spun) | Labcorp Test Menu and Specialty Testing accept SST for refrigerated serum. The frozen exception remains a separate aliquot. Retain conditional alternative transfer and existing frozen handling where applicable. [Official entry](https://www.labcorp.com/tests/503658/progesterone-free-with-total-progesterone-lc-ms-ms-endocrine-sciences) |
| Labcorp | `520385` | Anti-HMGCR Ab | Transport Tube | SST / Gold (spun) | Exact-code collection instructions require plastic transfer for red-top serum. Refrigerated gel-barrier serum uses the original SST; the existing frozen option remains a separate aliquot. Retain conditional alternative transfer and existing frozen handling where applicable. [Official entry](https://www.labcorp.com/tests/520385/anti-hmgcr-ab) |

Quest used exact transport-container entries. The seven corrections agree across the national and three applicable public service-area compendia. Quest's general guidance directs serum transfer, so its national standard alone did not qualify a candidate for a route change. [Quest general specimen collection](https://www.questdiagnostics.com/healthcare-professionals/test-directory/specimen-handling/specimen-collection)

Labcorp used its exact-code test entries alongside its published intact gel-barrier instructions. Existing red-top and frozen alternative handling is included in corrected instructions where applicable. [Labcorp blood specimen guidance](https://www.labcorp.com/test-menu/resources/blood-specimens-chemistry-and-hematology)

## Remaining source review

- Quest requested `MASTER`, `MET` (California/Nevada), `PHP` (East), and `TMP` (Florida) for each candidate code. Exact entries were retrieved for 818 of 829 MET, 816 of 829 PHP, 814 of 829 TMP. The ledger names each source gap and each route or collection-instruction disagreement. Sixteen codes lacked at least one exact service-area entry and twelve had different published route or handling fields. Quest 683 stays on its existing refrigerated transfer route because the older performing-lab instruction conflicts with current room-temperature SST listings.
- Labcorp used its Test Menu, Specialty Testing, CDOS and relevant published performing-lab instructions. The public sources did not provide account-specific confirmation for all receiving sites or some timed and referred orders. Labcorp 002030 remains under review because its instructions leave ambiguity about removal from the clot for refrigerated samples. The ledger also flags baseline collection-source conflicts for Labcorp 790890 and 808159. Those collection routes require separate review.
- The volume file records 16 numeric differences across 11 codes for review. Quest 30740 keeps its calculator preferred volume of 1 mL. Its directory now lists 0.7 mL and the same 0.5 mL minimum.

## Before-and-after order validation

The same orders ran on both versions and included every corrected test individually, routine wellness, sizes 5 through 80 (5, 10, 15, 20, 40, 60, 80), 20 seeded randomized orders per lab in each tube mode, unchanged controls, mixed temperatures, STAT and routine, and dedicated specimens. The comparisons checked the expanded specimen requirements, bag membership, physical submission totals, source labels and compatible-pool serum estimates.

| Lab and tube mode | Identical orders | Collection containers | Submission containers | Separate-submission containers |
| --- | ---: | ---: | ---: | ---: |
| Quest Gold | 38 | 790 → 781 | 782 → 770 | 361 → 330 |
| Quest Tiger | 38 | 742 → 732 | 762 → 747 | 361 → 330 |
| Labcorp Gold | 36 | 977 → 966 | 970 → 962 | 297 → 265 |
| Labcorp Tiger | 36 | 922 → 911 | 929 → 915 | 297 → 265 |
| **Total** | **148** | **3,431 → 3,390** | **3,443 → 3,394** | **1,316 → 1,190** |

Totals are sums of calculator fixtures. They represent **41 fewer collection containers**, **49 fewer submission containers**, and **126 fewer separate-submission containers** in those fixtures.

For single-test orders in both SST modes, each corrected route changed from one separate submission vial to one original SST, with one draw and one shipment container. The Quest Gold wellness order went from five draws and five submissions to four of each. The Labcorp Gold wellness order kept four draws and four submissions while replacing its one transfer container with an original SST. In the mixed-handling Labcorp Tiger order, draws rose from five to six, submissions stayed at six, and separate submissions fell from four to three. The planner allocated distinct source tubes to the original-submit and transfer groups.

[Before-and-after orders with volumes, bag contents, instructions and source counts](sst-before-after-orders.csv)

## Regression and browser results

- **Node 22.16.0 baseline** passed 462 of 464 existing tests. The audit branch passed **466 of 468**, including all four route regressions. The same failures reproduced on both versions in `labcorp-specialty-coag-porphyria.test.cjs` and the eight-test refrigerated-serum pooling case in `verified-blood-expansion-batch13-20261115.test.cjs`.
- **Crosswalk preflight** passed **49 of 49**. GitHub's full crosswalk workflow also passed on the initial source change commit.
- **Browser and PDF** checks rendered 40 printouts across the baseline and draft, both SST sizes and all five market settings. Checks covered exact-code search, transport filters, Edit Test, Add Missing Test round trips, foil handling on Quest bag cards, printed handling instructions and numbered transfer-source counts. STAT assignments used available receiving-area menus.
- Existing user overrides, volume policy inputs, collection and transport policies, region settings, test availability and crosswalk data were covered by the before-and-after comparison and regression checks. Browser settings and fixture data were isolated from production.

[Browser and PDF checks](sst-browser-pdf-checks.csv)

## Codes for the calculator

**Quest**

```text
265
285
287
822
7286
30740
34391
```

**Labcorp**

```text
081786
235036
409500
503658
520385
```
