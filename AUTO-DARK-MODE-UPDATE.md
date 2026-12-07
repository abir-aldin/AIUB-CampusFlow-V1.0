# AIUB CampusFlow — Automatic Dark Mode Update

## Added
- First visit follows the device/browser `prefers-color-scheme` setting.
- The selected system theme is applied before the stylesheet paints to reduce theme flash.
- The existing header theme button remains available for manual light/dark switching.
- A manual theme choice is saved separately in `localStorage` and remains selected on later visits.
- If the user has not manually chosen a theme, CampusFlow follows system theme changes while open.
- Legacy manually selected dark mode from older CampusFlow state is preserved during upgrade.
- Theme toggle has improved focus visibility and accessible pressed-state/title attributes.

## Preserved
- Existing Planner and scheduling code.
- Original weekly table presentation (no experimental weekly grid).
- Dashboard, navigation, commute, custom modal/toast/undo functionality.
- Existing local routine and draft storage.
- `app.js` is unchanged.
