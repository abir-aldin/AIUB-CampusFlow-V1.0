# Commute Settings — Single-Trip Update

## Current Commute page
- Users enter **Single-trip travel (minutes)**.
- Users enter **Single-trip cost (BDT)**.
- Users choose the active routine or a saved draft to calculate campus days, weekly travel time, and weekly travel cost.
- Weekly totals use two one-way journeys per campus day (to campus and back home).
- The Home dashboard uses the one-way travel time plus a fixed 10-minute safety buffer to estimate when to leave.

## Removed from the current UI
- Weekly time saved.
- Weekly cost saved.
- Term time saved.
- Term cost saved.
- Baseline campus days/week.
- Teaching weeks.
- Google Routes, GPS detection, and live traffic refresh.

## Existing saved data migration
- Legacy round-trip values are divided by two once when migrating to the single-trip format.
- The current commute state stores `singleTrip: true` and `manualEntryVersion: 1` to avoid repeating the migration.

## Preserved
- Planner and schedule generation, including balanced ranking based on a two-way commute estimate derived from the single-trip time.
- Original weekly table and same-time section visibility behavior.
- Dashboard, navigation, dark mode, and modal/toast/undo features.
- Schedule Comparison remains excluded.
