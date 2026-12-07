# AIUB CampusFlow — Dashboard Update

## Included
- Next-class countdown based on the active final routine and Asia/Dhaka campus time.
- Current-class progress bar with elapsed percentage and remaining time.
- Prominent estimated departure time based on configured round-trip travel duration (half used as one-way estimate).
- Responsive dashboard styling for desktop and mobile.

## Preserved
- The previously tested Planner UI update.
- Existing routine saving, editing, LocalStorage, navigation, commute, and scheduler logic.
- The original weekly timetable/list presentation from the Planner UI package. The experimental weekly grid update is not included.
- `app.js` and `planner-ui.js` are unchanged.

## Notes
- Dashboard countdown and progress use the existing one-minute Home-page refresh cycle.
- Departure time is an estimate based on configured travel duration, not live traffic data.
- JavaScript syntax validation is performed before delivery; test with the user's actual active final routine on desktop and mobile.
