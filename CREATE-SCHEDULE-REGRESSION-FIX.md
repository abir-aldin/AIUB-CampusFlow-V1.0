# Create Schedule Regression Fix — Historical Change Note

> **Status:** This note records an earlier Live Smart Commute regression. The current release no longer uses Google Routes, GPS, or a backend; manual commute settings have been restored. See `MANUAL-COMMUTE-RESTORE.md` and `README.md` for current behavior.

## Earlier root cause
An earlier Live Smart Commute update removed the old `#travelMinutes` input while the scheduler still referenced it in the schedule-generation key. That stale DOM reference could throw a JavaScript error when Create Schedule was clicked.

## Earlier fix
- Removed the stale DOM dependency from the generation key.
- Added a safe commute-duration getter shared by `app.js` and `campusflow.js`.
- Balanced ranking used the available commute duration and treated a missing value as neutral.

## Current state
- The Commute page now uses user-entered single-trip travel time and single-trip cost.
- `app.js` reads the manual commute time through the shared getter for balanced ranking.
- No Google Routes API key, GPS detection, live refresh, or backend server is required.

## Validation history
This historical regression fix was syntax-checked when created. For the current release, see `MAXIMUM-PERFORMANCE-UPDATE.md` and `TESTING.md` for the latest validation record.
