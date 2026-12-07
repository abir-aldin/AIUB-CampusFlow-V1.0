# AIUB CampusFlow V1.0 — Planner UI Update

## What changed
- Reorganized the Planner into a five-step flow: Upload → Settings → Fixed Courses → Courses → Results.
- Added clickable progress navigation and automatic step progression after upload and schedule generation.
- Moved ranking priority, preferred start/end times, and preferred days into a collapsed Advanced settings panel.
- Added Back/Continue controls between steps.
- Made the Create Schedule action sticky near the bottom of the course-selection panel, with mobile spacing that accounts for the bottom navigation.
- Refined the Planner panel layout for desktop and mobile.

## What did not change
- `app.js` is unchanged. The scheduling algorithm, course parsing, section selection, and generation logic are preserved.
- `campusflow.js` is unchanged. Routine saving, local storage, navigation, commute, and theme logic are preserved.
- Existing IDs used by the application scripts have been retained.
- Existing sample data, tests, assets, and other pages are retained.

## Files changed
- `index.html`: Planner markup and `planner-ui.js` include.
- `style.css`: Planner-specific responsive styles.
- `planner-ui.js`: New presentation-only stepper controller. It does not generate schedules or modify scheduler data.

## Validation
- JavaScript syntax checked with Node.js for `app.js`, `campusflow.js`, and `planner-ui.js`.
- Checked HTML for duplicate element IDs.
- This is a source-level validation; please run the project with Live Server and test with your official course Excel file on desktop and mobile before publishing.
