# AIUB CampusFlow — Dashboard Update

## Current behavior
- Shows today's classes, next/current class, and campus-day information from the active final routine using Asia/Dhaka campus time.
- Shows a next-class countdown and current-class progress when a class is in progress.
- Calculates the suggested departure time using the user's manually entered **single-trip travel time + 10-minute safety buffer**.
- If no single-trip travel time has been entered, the dashboard prompts the user to enter it on the Commute page instead of inventing an ETA.
- No GPS, Google Maps, live traffic, or background location service is used.
- Dashboard information is refreshed when the app first loads, when it returns to the foreground, and by a one-shot timer while the Home page is visible.

## Preserved
- Planner and schedule-generation behavior.
- Routine saving, editing, LocalStorage, navigation, and manual Commute settings.
- The original weekly timetable/list presentation.

## Verification notes
- Departure time is an estimate based on a user-entered travel duration, not live traffic.
- Real-device behavior and the user's actual active routine should be checked on desktop and mobile.
