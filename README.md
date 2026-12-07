# AIUB CampusFlow

**Plan smart. Move smart.**

AIUB CampusFlow is a mobile-first campus planning website and installable Progressive Web App (PWA). It combines course schedule generation, routine management, campus room guidance, and a manual commute calculator.

> **Current release:** PWA + Maximum Battery & Performance update (`service-worker.js` cache version `v1.1.0`). This README describes the files in this ZIP, not older versions of the project.

## Run the project

1. Extract the ZIP.
2. Open the project folder in VS Code.
3. Run it using VS Code Live Server, or run `python -m http.server 8000` from this folder and open `http://localhost:8000`.
4. For real schedules, upload the semester's official course-offering `.xlsx`, `.xls`, or `.csv` file in Planner.
5. A fictional `demo-data.csv` is included for testing. Upload it with the normal file picker; the old **Try sample course data** button is not part of the current Planner.
6. No account, API key, Google Maps connection, or backend server is required. The app uses browser LocalStorage for this-device data. Internet is needed the first time to load the SheetJS and html2canvas CDN libraries; those libraries can be cached by the service worker after they have loaded successfully.

### Publish with GitHub Pages

1. Copy the contents of this project folder into the root of your cloned repository. Keep the repository's `.git` and GitHub configuration files.
2. Commit and push the files to the branch used by GitHub Pages.
3. In GitHub, open **Settings → Pages** and select the correct branch and root folder if Pages is not already configured.
4. Open the published **HTTPS** URL. Service workers and PWA installation require HTTPS (or localhost during development).
5. Visit once while online so the service worker can install and cache the app shell.

No deployment is performed by this ZIP itself.

## Features

### Planner and schedule generation

- Import course offerings from Excel (`.xlsx`, `.xls`) or CSV, with drag-and-drop support.
- Search and select courses; filter eligible sections by minimum and maximum student count and open status.
- Choose lower-count, higher-count, or varied section combinations.
- Lock fixed courses and sections before generation.
- Generate multiple schedules with section selection, class-conflict checks, bounded search/backtracking, and a **Create more** action.
- Rank schedules by minimum class gap, minimum campus days, or balanced gap + commute. Optional preferred days and start/finish times influence ranking as soft preferences, not hard constraints. The search is bounded, so the result is not guaranteed to be the global optimum.
- The balanced ranking uses the user's manually entered single-trip commute time as a return-journey estimate (two one-way trips per campus day).
- View the original weekly timetable and export it as PNG when html2canvas is available.

### Routine management

- Save multiple generated schedules as separate drafts.
- Draft weekly views and the pre-finalization editor show all eligible same-time section alternatives, including section, count, room, and faculty details when available.
- Edit the section actually registered for each course before activating a routine.
- Conflict checks prevent finalizing overlapping or invalid meeting times.
- Activate one final routine independently of saved drafts. The active routine reflects the exact selected sections; draft views retain their available alternatives.
- Routine drafts, active routine, and related settings are saved in browser LocalStorage on the same browser and device. There is no cloud synchronization.

### Home dashboard

- Shows today's classes and the next/current class based on the active final routine and Asia/Dhaka campus time.
- Shows a next-class countdown and current-class progress when applicable.
- Calculates an estimated leave time from the manually entered one-way travel time plus a fixed 10-minute safety buffer.
- If commute time has not been entered, the dashboard asks the user to enter it on the Commute page.
- The dashboard does not use GPS, live traffic, or Google Maps ETA.

### Campus navigation

- Infers a building and floor from supported room-code formats.
- Shows previous-class-to-next-class walking guidance, including stairs/lift instructions based on the project's configured room-code rules.
- Provides room lookup for rooms in the active routine.
- This is rule-based guidance, not a verified indoor map, GPS navigation, or surveyed campus route. Follow campus signs where exact paths are not mapped.

### Manual commute calculator

- Each user enters **Single-trip travel (minutes)** and **Single-trip cost (BDT)**.
- The selected routine is used to calculate campus days, weekly travel time, and weekly travel cost (two one-way trips per campus day).
- A fixed 10-minute safety buffer is added when calculating the Home dashboard's suggested departure time.
- The old baseline-days, teaching-weeks, and weekly/term savings fields are not part of the current Commute page.
- Commute inputs are stored locally in the current browser/device.

### PWA installation and offline support

- Installable from a supported browser as **AIUB CampusFlow**, with a standalone app display and custom icons.
- Android: open the HTTPS site in Chrome and use **Install app** / **Add to Home screen**.
- iPhone/iPad: open the HTTPS site in Safari, tap **Share → Add to Home Screen → Add**.
- A service worker caches the app shell and static files. CDN libraries are cached after first successful load.
- First visit and initial installation require an internet connection. Some functions, such as Excel import and PNG export, may need their CDN libraries to have been loaded online before offline use.
- LocalStorage data is not synchronized between devices. Clearing browser/site data can remove saved routines and commute settings.

### Battery and performance behavior

- No GPS tracking, live route polling, push notifications, or background sync is used.
- The Home and Navigate views use a one-shot refresh timer only while the PWA is visible and one of those views is active. The timer is cancelled when the page is hidden.
- Commute input persistence is debounced to avoid writing to LocalStorage on every keystroke; pending changes are flushed when leaving or hiding the page.
- Static resources use cache-first service-worker handling; the HTML navigation remains network-first with an offline fallback.
- These code-level optimizations reduce unnecessary work, but actual battery and temperature behavior must be checked on real devices.

## Suggested test flow

1. Open Planner and upload `demo-data.csv` or an official course-offering file.
2. Select courses, configure count filters and ranking preferences, and generate schedules.
3. Save a schedule as a draft and open Routine to inspect the draft's weekly view and same-time alternatives.
4. Edit the registered sections, resolve any clashes, and activate the final routine.
5. Open Home to check today's classes, next/current class, countdown, progress, and leave-time estimate.
6. Open Navigate to inspect room lookup and previous-to-next-class guidance.
7. Open Commute and enter a single-trip travel time and cost. Confirm the selected routine's weekly totals and Home departure estimate.
8. Test PWA installation from the HTTPS GitHub Pages URL. After the first online visit, test the cached app shell offline.

**Demo courses, instructors, room numbers, and test directory entries are fictional.** They are not AIUB's official course offering or room directory.

## Data format

The importer recognizes common headers such as Course Code, Course Name, Section, Class ID, Type, Day, Time (or Start Time and End Time), Faculty, Room, Status, and Count. Repeated meeting rows with the same Class ID within a course are combined. Where IDs are absent, rows with the same explicit section within a course are combined. Use separate class IDs for genuinely different alternatives. Day abbreviations SU/M/T/W/R/F/S and full English weekday names are supported. Use explicit 24-hour times or AM/PM at both ends. The first Excel worksheet is used. Review imported rows and meeting formats before finalizing a routine.

## Main files

- `index.html` — app structure, page markup, PWA manifest and install UI.
- `style.css` — responsive layout, themes, and visual styling.
- `app.js` — course import, section filtering, schedule generation, ranking, and weekly timetable.
- `campusflow.js` — dashboard, routine editor, navigation, manual commute, LocalStorage, and performance-aware refresh.
- `planner-ui.js` — Planner stepper and presentation controls.
- `pwa.js` — install prompt/instructions and service-worker registration.
- `manifest.webmanifest` — PWA name, icons, scope, and standalone display settings.
- `service-worker.js` — app-shell caching, offline fallback, and static-resource caching (`v1.1.0`).
- `icons/` — app icons for Android, maskable PWA display, and Apple Home Screen.
- `demo-data.csv` — fictional course data for testing.
- `tests/navigation.test.cjs` — automated navigation-rule tests.

## Documentation

- `PWA-INSTALL-GUIDE.md` — install and offline instructions.
- `MAXIMUM-PERFORMANCE-UPDATE.md` — current performance changes.
- `MANUAL-COMMUTE-RESTORE.md` — current manual commute behavior.
- `NAVIGATION-LOGIC.md` — room parsing and walking-guidance rules.
- `TESTING.md` — executed checks and remaining real-device verification.
- Other `*-UPDATE.md` and `*-FIX.md` files are historical change notes. Where an older note describes a superseded feature, this README and the latest update note describe the current behavior.
