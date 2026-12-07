# Manual Commute Restored

- Removed Google Routes API, GPS detection, live route refresh and backend dependencies.
- Restored user-entered Single-trip travel (minutes) and Single-trip cost (BDT).
- Commute values are persisted in LocalStorage.
- Weekly estimates use two one-way journeys per campus day in the selected routine.
- Home dashboard uses one-way travel time plus a fixed 10-minute safety buffer to calculate leave time.
- Planner, schedule generation, routines, navigation and weekly timetable files were not edited.
