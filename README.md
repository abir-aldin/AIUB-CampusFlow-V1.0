# AIUB CampusFlow V1.0

**Plan smart. Move smart.**

A mobile-first, browser-based campus companion built on the original AIUB Course Scheduler by **Abir Aldin**, CSE student at American International University-Bangladesh. Designed for the JARVIS 5.0 Campus Flow & Commute track. Track acceptance is subject to organizer approval.

## Run the project

1. Extract this ZIP and open the `AIUB-CampusFlow-V1.0` folder.
2. Recommended: serve the folder locally using VS Code Live Server, or run `python -m http.server 8000` and open `http://localhost:8000` in a browser.
3. Click **Planner → Try sample course data** to test without an official Excel file. You can also import `demo-data.csv`.
4. For real schedules, upload your semester's official course offering `.xlsx`, `.xls` or `.csv`.
5. No account, installation, build step, API key or backend is required. Internet is required to load SheetJS for Excel and html2canvas for PNG export; CSV and built-in demo data work without those libraries.

GitHub Pages: put these files in the root of a repository, choose Settings → Pages → Deploy from a branch → main / root. Open the deployed URL after GitHub completes the deployment. No deployment was performed as part of this ZIP.

## Features

### Preserved original scheduler
- Excel/CSV import, drag and drop, course search/selection, open-section and student-count filtering.
- Automatic section selection, fixed courses/sections, bounded backtracking, conflict detection, gap ranking, create more schedules, weekly table and PNG export.
- Original lower/higher count ordering and varied combinations preferences.

### New CampusFlow features
- Mobile layout with Home, Planner, Routine, Navigate and Commute tabs; light/dark theme.
- Ranking modes: original minimum gap, minimum campus days, balanced gap + round-trip commute time; optional preferred days/start/end. These are soft ranking preferences rather than hard constraints. Search limits remain, so global optimality is not guaranteed.
- Save multiple generated drafts with snapshots of their available section alternatives. The course offering need not be re-uploaded to edit a saved draft.
- Edit registered sections before activation or afterwards. The complete chosen section's meeting records replace the previous selection: days, time, faculty, room and separate lab locations. Closed sections are selectable in the registration editor (not in the generator).
- Conflict checks prevent finalization when sections overlap or meeting information is invalid. Manual room overrides remain possible, including individual lab meetings.
- Activate one final routine independently of saved drafts. All dashboard and navigation destinations follow that routine. Weekly timetable shows exact registered sections instead of equivalent alternatives.
- Dhaka-time dashboard shows today’s classes, next/current class, campus days, gaps, commute and an estimated departure time. Smart Gap Assistant suggests time-appropriate activities without claiming live occupancy.
- Automatic room-location detection from the room code: a leading digit maps to a numbered Annex (e.g. `3201` → Annex 3); Annex 9 is the only Annex with a lift, while all other numbered Annexes are stairs-only. `DS` and `DN` prefixes both map to Building D (e.g. `DS3201` / `DN4102`); other leading words map to their named building. The first digit of the final three digits maps to the floor (e.g. `3201` → Floor 2). No student-side building/floor setup is required.
- Previous-class-based walking directory: the current class is used as the starting point when a class is in progress; otherwise the most recent previous class in the weekly routine is used, including the previous teaching day/week. The next scheduled class is the destination. Same-building routes use lifts in named buildings and Annex 9, and stairs in other Annexes. Inter-building routes use the available lift/stairs to reach ground level at the origin, walk to the destination building, then use the destination building's lift or stairs according to the same rule.
- Room lookup automatically displays inferred building/floor for rooms in the active routine. Legacy manually saved room notes remain as a fallback only when the room code cannot be parsed.
- Commute calculator compares selected routine campus days to a baseline; round-trip time and BDT cost are user inputs. Weekly and term savings can be negative if a routine requires more campus trips.
- Routine drafts, active final routine, theme, directory entries and commute inputs persist using browser localStorage on the same origin/device. There is no cloud sync. Clearing browser data removes saved information. A storage failure displays a warning.

## Demonstration flow

1. Open Planner and load fictional sample data. Select all four demo courses and set ranking to Minimum campus days.
2. Generate schedules and save one as a draft.
3. In the editor, choose Programming section A then B: room changes from 3201 to 4102, and the time/day/faculty details change accordingly. Networks section A/B also changes its separate lab room from Lab 1 to Lab 2.
4. For a clash demonstration, choose Programming C and Mathematics A (both Sunday/Tuesday 10:45–12:15). Finalize is disabled. Resolve by choosing Programming B and Mathematics B; use Networks B and Communication A for a valid three-day routine.
5. Save as active final routine. Open Home and Navigate to view the automatic building/floor detection and previous-class-based walking steps. For example, room `3201` is interpreted as Annex 3, Floor 2 (stairs); `9201` as Annex 9, Floor 2 (lift); and both `DS3201` and `DN4102` as Building D.
6. In Commute, compare 5 baseline days to this 3-day routine, using 120 minutes and BDT 150 per round trip. The example yields 4 hours and BDT 300 saved per week, or 64 hours and BDT 4,800 over 16 teaching weeks.
7. Open Routine → Weekly table / PNG to export the final routine when html2canvas is available.

**Demo courses, instructors, room numbers and test directory entries are fictional.** They are not AIUB's official course offering or room directory.

## Data format

The original importer recognizes common headers, including Course Code, Course Name, Section, Class ID, Type, Day, Time (or Start Time and End Time), Faculty, Room, Status, Count. Repeated meeting rows with the same Class ID within a course are combined. Where IDs are absent, rows with the same explicit section within a course are combined. Use separate class IDs for genuinely different alternatives. Day abbreviations SU/M/T/W/R/F/S and full English weekday names are supported. Use explicit 24-hour times or AM/PM at both ends. The first Excel worksheet is used. Review imported rows and meeting formats before finalizing a routine.

## Files

- `index.html`: original planner and new page structure
- `app.js`: original scheduler with validation, import and ranking improvements
- `campusflow.js`: dashboard, persistence, final routine editor, directory, commute and sample data
- `style.css`: original styling plus responsive CampusFlow theme
- `demo-data.csv`: fictional data for testing
- `assets/banner.png`: retained original project asset
- `TESTING.md`: checks performed and remaining verification
- `NAVIGATION-LOGIC.md`: room-code parsing and walking-direction rules
- `tests/navigation.test.cjs`: automated room parsing, route and previous-class tests (run with `node --test tests/navigation.test.cjs`)

## Limitations / competition preparation

Real AIUB course offering and official campus floor plans were not supplied. The room-code and lift/stairs logic follows the user's stated convention and should be checked against the official room-number format before competition use. Building-to-building walking directions are general sign-following instructions, not a surveyed indoor map. Rooms with fewer than three digits cannot have a floor inferred by this rule. Before submission, test with official semester data and check Excel/PNG on a normal internet-connected browser. The app is a responsive website, not a native APK. The schedule solver is bounded and runs on the main thread, so large offerings may take time. No live GPS indoor routing, live study-space availability, registration portal integration or transport feeds are provided. The original project's authorship is retained; CampusFlow adds features on top of that codebase.
