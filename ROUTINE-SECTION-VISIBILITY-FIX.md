# Routine Same-Time Section Visibility Fix

## Fixed
- Saved draft Weekly view now displays every eligible section with the same weekly day/time pattern.
- Each alternative displays its section number, student count, room, and faculty.
- The pre-finalization editor also lists same-time eligible alternatives for each course.
- The saved draft stores an eligibility snapshot so the alternatives remain available after reload, without re-uploading the Excel offering.
- The active final routine continues to show only the exact section selected as registered.

## Removed
- Removed the optional side-by-side Schedule Comparison panel and its supporting JavaScript/CSS.

## Preserved
- Planner schedule generation and ranking logic.
- Original weekly table/list layout; no experimental weekly grid.
- Dashboard, navigation, commute, automatic dark mode, modal/toast/undo.
- Saved drafts and active routine storage.
