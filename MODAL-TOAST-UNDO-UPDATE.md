# Modal, Toast & Undo Update

## Changes
- Replaced native confirmation prompts for deleting a saved draft and deactivating the active routine with accessible in-app confirmation dialogs.
- Added custom in-app alerts for course upload and schedule validation errors.
- Added Undo action for deleting a saved draft and deactivating the active routine. Undo restores the item to its previous list position/state and persists it to LocalStorage.
- Kept the existing weekly table presentation; no experimental weekly grid is included.
- Kept the Dashboard update, Planner UI update, scheduling algorithm, and navigation logic.

## Validation
- JavaScript syntax checks are run for app.js and campusflow.js.
- Manual browser testing with the user's saved routines is still required.
