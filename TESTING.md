# V1.0 verification

## Executed checks

- `node --check app.js` and `node --check campusflow.js`: passed.
- Chromium UI exercised at 375 × 812 CSS pixels using Playwright, with project HTML/CSS/JS injected into a test page. Browser policy prevented ordinary URL/file navigation, so localStorage was simulated and external CDN scripts were not loaded.
- Built-in fictional data: generated 10 schedules under the minimum campus-days mode.
- Saved draft editor: Programming section A → B changed room 3201 → 4102; Networks A → B changed separate lab room Lab 1 → Lab 2.
- Conflict case: Programming C versus Mathematics A prevented finalization. Resolving the clash re-enabled finalization.
- Final routine displayed exact rooms; Navigate listed the new rooms and excluded the old Programming room. User-supplied test building/floor/directions saved and displayed.
- Commute: three days, 120 minutes / BDT 150 round trip, five baseline days, 16 weeks: 4 hours / BDT 300 weekly savings; 64 hours / BDT 4,800 term savings.
- State re-initialization using serialized simulated storage restored the active routine and section editing options.
- Weekly popup: rendered without horizontal overflow (331px content width and 331px scroll width). Overall viewport overflow 0px in tested routine view.
- Dark theme switch, CSV file upload, fixed section selection, and schedule generation passed. No uncaught JS errors in tested flow.

## Not verified here

- Real AIUB Excel offering, XLSX CDN execution, PNG download and real browser persistence after normal URL reload.
- Verified indoor locations and route accuracy, deployment, actual student usage, all mobile devices and huge/irregular datasets.

Use the README demonstration to repeat the checks on a normal browser with real localStorage and CDN access. Do not present the sample data or room directions as official campus information.

## Hover / animation update checks

- CSS parsed with tinycss2: no syntax errors.
- `node --check app.js` and `node --check campusflow.js`: passed.
- Chromium inline-page test at 390px and 1280px: page loaded, all five navigation tabs remained available, sample offering loaded, one course was selected, and schedule generation returned results.
- Desktop hover check: dashboard card and course tile transforms moved upward by 3px; reduced-motion emulation reduced animation duration to 0.01ms.
- No uncaught JavaScript page errors in the inline test. External CDN scripts were omitted in this test; XLSX and PNG export were not tested.
- Normal browser URL navigation was blocked by the test environment, so persistent localStorage and real-device hover/touch behavior still require local Live Server testing.


## Automatic room parsing and walking directory update

- `3201` → Annex 3, Floor 2 (stairs only); `4102` → Annex 4, Floor 1 (stairs only); `5301` → Annex 5, Floor 3 (stairs only).
- `9201` → Annex 9, Floor 2 (the only Annex with a lift).
- `D3201` → Building D, Floor 2; `DS3201` and `DN4102` both normalize to Building D; `B4102` → Building B.
- Named-building and Annex 9 same-building transitions use the lift; other Annex same-building transitions use stairs.
- Annex-to-Annex transition descends the source Annex stairs (except Annex 9, which uses its lift), walks to the destination Annex, then uses stairs (except Annex 9, which uses its lift).
- Annex-to-named-building transition descends source stairs (except Annex 9, which uses its lift), walks to the named building, then uses its lift.
- `DS` and `DN` room prefixes are treated as the same Building D.
- Named-building-to-Annex transition walks to the Annex, then uses stairs.
- Previous class fallback checks the most recent class on an earlier teaching day, including the previous week, when no earlier class exists today.
- `Lab 1` / `Lab 2` do not contain three digits, so the stated rule cannot infer their floor; the interface explicitly flags this instead of guessing.
- Exact building-to-building pathways are not mapped; directions tell users to follow campus building signs.
- Updated automated test command `node --test tests/navigation.test.cjs`: tests cover room parsing, Annex 9 lift exceptions, DS/DN-to-Building-D normalization, floor parsing, same/different building rules, missing origin and previous/current class origin selection.
- `node --check app.js`, `node --check campusflow.js`: passed.
- CSS parsed with tinycss2: passed.


## Routine same-time section visibility regression checks
- Generate a draft where one course has two or more eligible sections with identical day/time patterns.
- Save the draft and open Routine → Weekly. Confirm every matching section appears with its section number, count, room, and faculty.
- Open Edit & finalize. Confirm the same-time alternatives are listed before selecting the actually registered section.
- Finalize one section. Confirm the active final routine and its Weekly view show only that registered section.
- Reload the page and reopen the saved draft. Confirm its saved eligibility snapshot still shows the same alternatives without re-uploading the offering.
- Confirm the Schedule Comparison panel is absent.
