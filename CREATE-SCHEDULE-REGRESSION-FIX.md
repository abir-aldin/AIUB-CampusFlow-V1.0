# Create Schedule Regression Fix

## Root cause
The Live Smart Commute update removed the old `#travelMinutes` input from the Commute page. However, `app.js` still read `$('travelMinutes').value` while building the schedule-generation key. Since the element no longer existed, clicking Create Schedule raised a JavaScript TypeError before results could be generated.

## Fix
- Removed the stale DOM dependency from the generation key.
- Added a safe getter shared by `app.js` and `campusflow.js`.
- Balanced ranking now uses the latest available Live Smart Commute duration.
- If no live route has been fetched yet, commute weighting is neutral (0) rather than reading a missing input or assuming an arbitrary travel time.

## Preserved
- Scheduler search and section-selection algorithm.
- Live Smart Commute UI, GPS detection, manual refresh and 10-minute buffer.
- Existing Planner stepper, Routine sections fix and original Weekly Table.
- Dashboard, navigation, dark mode, modal/toast/undo and LocalStorage behavior.
- Secure Google Routes backend setup.

## Validation
- JavaScript syntax checks passed for app.js, campusflow.js, planner-ui.js, commute-config.js and server/index.js.
- Static regression assertions confirm the removed `#travelMinutes` input is no longer referenced by `app.js`.
- Real Excel/browser regression testing is still required.
