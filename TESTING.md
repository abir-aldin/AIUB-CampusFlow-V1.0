# CampusFlow — Testing & Verification

## Current ZIP: Maximum Battery & Performance + PWA

The following source-level checks were run for this ZIP:

- `node --check app.js` — passed.
- `node --check campusflow.js` — passed.
- `node --check planner-ui.js` — passed.
- `node --check pwa.js` — passed.
- `node --check service-worker.js` — passed.
- `node --test tests/navigation.test.cjs` — passed.
- Static checks confirmed there is no `setInterval` in `campusflow.js`.
- Static checks confirmed the Home/Navigate refresh uses a one-shot timer only while the PWA is visible and one of those pages is active.
- Static checks confirmed commute inputs are debounced and pending changes are flushed when the page is hidden or closed.
- Static checks confirmed the service-worker cache version is `v1.1.0` and static resources use cache-first handling.

## Current behavior that still needs real-device testing

- Install and update the PWA from the actual GitHub Pages HTTPS URL.
- Verify offline app-shell loading after one successful online visit.
- Verify LocalStorage persistence after normal reload and app relaunch on Android and iOS.
- Verify Excel import with a real official course-offering file; the SheetJS CDN library must have loaded successfully.
- Verify PNG export; the html2canvas CDN library must have loaded successfully.
- Check actual battery use, heat, and responsiveness on physical devices, including Samsung Galaxy S24 Ultra.
- Verify dashboard countdown, progress, and manual leave-time estimate against the user's actual active routine and commute input.
- Verify campus navigation against real room information and on-site directions. The route guidance is rule-based and is not a surveyed indoor map.

## Historical test notes

Earlier versions were tested with fictional sample courses, simulated LocalStorage, and browser automation. Those checks included schedule generation, section editing, conflict prevention, weekly timetable rendering, theme switching, and room-code navigation. Earlier Commute tests used round-trip values and baseline/term savings; those Commute fields were later removed and are not part of the current UI. Historical test results should not be interpreted as a complete test of the current PWA on a physical phone.

**Important:** Demo course data, instructors, room numbers, and test directory entries are fictional. They are not official AIUB course or room data.
