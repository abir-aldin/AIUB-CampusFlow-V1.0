# CampusFlow automatic navigation logic

## Room-code parsing (user-specified convention)

1. If the first character of a room code is a digit, that digit is the numeric Annex identifier. Example: `3201` → Annex 3.
2. **Annex 9 is the only numbered Annex with a lift.** Annex 1–8 (and any other numbered Annex except 9) are treated as stairs-only.
3. If the leading room-code word is `DS` or `DN`, both are normalized to `Building D`. Examples: `DS3201` → Building D, `DN4102` → Building D.
4. Other leading words identify their named building. Example: `D3201` → Building D, `B4102` → Building B.
5. Remove non-digits from the room code. If at least three digits remain, take the first digit of the final three digits as the floor. Example: `3201` → final three digits `201` → Floor 2.
6. If fewer than three digits remain, the floor is unknown and is not guessed.

## Journey origin and destination

- If a class is currently in progress, its room is the journey origin.
- Otherwise, the most recent completed class is the origin. If no class has finished today, search backward through the weekly timetable, including the previous week.
- The next upcoming class is the destination.

## Lift and stairs rules

- Same building: use the lift if that building has one (all named buildings and Annex 9); otherwise use stairs (numbered Annexes other than 9). If already on the destination floor, proceed directly.
- Leaving Annex 9 for another building: use its lift to reach ground level before walking out.
- Leaving any other Annex for another building: use stairs to reach ground level before walking out.
- Destination Annex 9: use its lift to reach the destination floor.
- Destination Annex other than 9: use stairs to reach the destination floor.
- `DS` and `DN` room-code prefixes are both treated as Building D, so transitions between them count as same-building journeys.
- Exact building-to-building pathways are not mapped; directions tell users to follow on-campus signs.

## Accuracy boundary

The building/floor parser and lift/stairs logic are derived from the user's stated rules. Inter-building route text is generic and asks users to follow campus signs. It is not a verified AIUB indoor map, GPS route, or surveyed path.
