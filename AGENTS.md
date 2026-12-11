# Notes for AI assistants

Trip Book ("Carnet de voyage", sometimes called "Voyage book"): one trip in detail — flights, stays, transfers, pinned places, days — shared with travel companions. Live at https://marl75.github.io/trip-book/.

## Do not confuse with My Trips

[My Trips](https://github.com/Marl75/mes-voyages) (`mes-voyages`) is a **different app**: a list of past and future trips with a map, timeline and stats. Flights, hotels, places, "my trip to Thailand" → Trip Book (this repo). List of destinations, countries visited, stats → My Trips. If unclear, ask.

## Firebase

- This app uses the Firebase project **`mes-voyages-acea0`** (`trips/{tripId}` with `items` and `places`). The id keeps an old name; since December 2026 My Trips has its own project (`my-trips-u7hz6`). The README line saying both apps share a project is outdated.
- `firebase deploy` from this repo only touches `mes-voyages-acea0`.
- `firestore.rules` still contains the `users/{uid}/destinations` rule: the 15 My Trips destinations were left there as a copy (nothing deleted).

## Conventions

- Plain HTML/CSS/JS, no build step; offline service worker (`sw.js`); demo mode `?demo`; bilingual FR/EN (`i18n.js`).
- Tests: see the README (`node tests/logic.test.js`, `node tests/i18n.test.js`, security rules in the Firestore emulator).
