# Commute Settings Update

## Changes
- Replaced Round-trip travel (minutes) with Single-trip travel (minutes).
- Replaced Round-trip cost (BDT) with Single-trip cost (BDT).
- Removed Weekly time saved, Weekly cost saved, Term time saved, and Term cost saved.
- Removed Baseline campus days/week and Teaching weeks.
- Commute summary now shows routine campus days, weekly total travel time, and weekly total travel cost.
- Weekly totals account for two one-way journeys per campus day (to campus and back home).

## Existing saved data
- Existing saved round-trip time and cost values are divided by two once during migration, preserving the same estimated return-journey total.
- The migration is marked in saved commute settings to avoid dividing values again on future page loads.

## Preserved
- Planner and scheduler behavior apart from using the full return-journey time in the existing balanced-commute ranking weight.
- Original Weekly Table and Routine section visibility fix.
- Dashboard, navigation, dark mode, and modal/toast/undo features.
- Schedule Comparison remains excluded.
