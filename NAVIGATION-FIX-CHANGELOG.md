# Navigation rule correction

This update applies the user's latest campus-navigation clarifications:

- Annex 9 has a lift.
- All other numbered Annex buildings are stairs-only.
- Room-code prefixes `DS` and `DN` both identify Building D.
- The same rules apply when choosing the previous class as the route origin and the next class as the destination.
- Building/floor parsing remains automatic; no user-side room setup is required for these formats.

Validation: `node --check app.js`, `node --check campusflow.js`, and `node --test tests/navigation.test.cjs` pass. The navigation suite contains 16 tests.
