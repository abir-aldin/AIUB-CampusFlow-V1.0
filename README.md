## Live Application

**Project Name:** AIUB CampusFlow

**Live Website:** [Open AIUB CampusFlow]https://abir-aldin.github.io/AIUB-CampusFlow-V1.0/

**Source Code:** Available in this GitHub Repository.

**Tagline:** Plan Smart. Move Smart.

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

1. Planner and Schedule Generation

- Upload course offerings using Excel (.xlsx, .xls) or CSV files.
- Search and select courses easily.
- Filter sections based on minimum and maximum student counts.
- Choose preferred section combinations, including lower count, higher count, or varied combinations.
- Select fixed courses and lock specific sections.
- Generate multiple class schedules automatically.
- Detect class-time conflicts and avoid overlapping schedules.
- Rank schedules based on minimum class gaps, minimum campus days, or balanced preferences.
- Set preferred class start times, finish times, and weekdays.
- Generate additional schedules using the Create More option.
- View weekly class timetables and download them as PNG images.

2. Routine Management

- Save multiple generated schedules as separate drafts.
- View saved routines in weekly timetable format.
- See multiple available sections that have the same class time before finalizing a routine.
- View section numbers, student counts, classrooms, and faculty information when available.
- Edit and select the actual registered sections before finalizing.
- Check class-time conflicts before activating a routine.
- Activate one final routine while keeping other saved drafts separate.
- Manage active routines and saved drafts independently.

3. Home Dashboard

- View all classes scheduled for the current day.
- See upcoming and ongoing classes based on the active routine.
- Display a countdown for the next class.
- Track current-class progress.
- Calculate the estimated departure time from home.
- Use manually entered commute time with an additional 10-minute safety buffer.
- Display relevant class and departure information directly on the Home Page.

4. Campus Navigation

- Automatically identify building and floor information from supported room numbers.
- Provide room lookup for classrooms included in the active routine.
- Show guidance between previous and next class locations.
- Provide stairs or lift instructions based on configured room-code rules.
- Help students identify their next classroom more easily.

5. Manual Commute Calculator

- Allow users to enter their single-trip travel time in minutes.
- Allow users to enter their single-trip travel cost in BDT.
- Calculate weekly travel time based on the selected routine.
- Calculate weekly commute costs based on the number of campus days.
- Automatically calculate return-journey estimates using two one-way trips per campus day.
- Add a fixed 10-minute safety buffer when calculating the suggested departure time.
- Save commute settings locally in the user's browser.

6. Progressive Web App (PWA)

- Install AIUB CampusFlow directly on supported smartphones and computers.
- Add the application to the device's Home Screen.
- Use a standalone app interface without the normal browser address bar.
- Support Android installation through Chrome.
- Support iPhone installation through Safari's Add to Home Screen option.
- Provide custom application icons for different devices.
- Cache essential application files using a Service Worker.
- Support limited offline functionality after the first successful online visit.

7. Battery and Performance Optimization

- Reduce unnecessary background activities.
- Stop dashboard refresh timers when the application is in the background.
- Refresh dashboard information when users return to the application.
- Use foreground-only refresh for the Home and Navigation pages.
- Optimize LocalStorage operations using debounced saving.
- Reduce unnecessary network requests through service-worker caching.
- Maintain the application's existing features while minimizing unnecessary resource usage.

8. Data Storage and Privacy

- Store routines, schedules, and commute settings in browser LocalStorage.
- Keep user data on the current device and browser.
- No account registration is required.
- No Google Maps API or GPS tracking is required.
- No backend server is required.
- User data is not automatically synchronized between different devices.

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
