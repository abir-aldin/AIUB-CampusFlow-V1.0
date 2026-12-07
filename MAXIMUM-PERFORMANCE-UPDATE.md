# Maximum Battery & Performance Update

## Changes
- Removed the permanent 60-second `setInterval`.
- Dashboard and navigation refresh now use a single one-shot timer only while the PWA is visible and the active page needs a live countdown/progress update.
- The foreground timer is cancelled when the page becomes hidden and restarted when the user returns.
- Commute input writes are debounced (350 ms), so rapid typing does not cause a LocalStorage write and full dashboard render for every keystroke.
- Commute values are flushed on blur, pagehide and when the document becomes hidden, without rendering hidden UI.
- Returning from background refreshes only the currently visible view instead of re-rendering all app pages.
- Service worker cache version incremented to v1.1.0.
- Same-origin static files and versioned CDN libraries use cache-first; the app HTML remains network-first.
- Removed the explicit service-worker update check on every app launch; browser-managed service-worker update checks remain available.

## Preserved
- Planner and schedule generation.
- Routine editing and weekly timetable.
- Navigation and its current room/direction logic.
- Manual commute time/cost, LocalStorage and 10-minute safety buffer.
- Dashboard countdown, progress and departure-time calculations.
- PWA install flow, icons and offline app shell.
- Existing visual design.

## Validation
- JavaScript syntax checks passed.
- Existing navigation test suite passed.
- Static check confirms no recurring `setInterval` remains in app JavaScript.
- Static check confirms the only recurring UI refresh is a foreground-only one-shot `setTimeout`.
- Actual battery/temperature impact must be verified on the physical Samsung Galaxy S24 Ultra; code checks cannot measure device temperature.
