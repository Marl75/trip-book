# Carnet de voyage · Travel Book

Progressive web app for one trip at a time: flights, stays, transfers and notes, plus your own pins (restaurants, beaches, temples, activities) grouped by area, on a list and on a map. A trip can be shared with other people, who see and edit everything.

Companion to [My Trips](https://github.com/Marl75/mes-voyages). Since December 2026 each app has its own Firebase project, so accounts are separate: sign up in each app.

**Demo without an account:** open the app with `?demo` (sample trips, nothing is saved; photo credits in `demo/credits.html`).

## Features

- **Essentials**: flights (one way or round trip on one card, airport suggestions that work offline, route, times with +1 day, seats, baggage, booking ref with copy button), stays (dates, nights, address, map link), transfers (taxi, van, ferry…), free notes (visa, insurance…), all sorted by date
- **Places**: 8 categories, grouped by area (Bangkok, Krabi…) then by category, photo, notes, link, "done" toggle, search in names and notes, category filter
- **List / Map**: stays, transfers, places and days each switch to a map with the same filters and order; price tags on stays, numbered stops on days, routes on transfers; tap the Places map to add a place there
- **Location**: search an address, paste a Google Maps link (coordinates and place name are read from it), or tap the mini map. Short `maps.app.goo.gl` links carry no coordinates: the app says so
- **Cover photo** per trip, and a photo per place: from the phone (resized and compressed in the browser, stored in Firestore) or searched on Wikimedia Commons (credit shown)
- **Sharing** by email address; invitation sent with the phone's share sheet or by email. Only the owner manages members; a member can leave
- French / English: device language by default, or a choice in the menu (kept on the device); `?lang=fr|en` forces it, offline use (service worker + Firestore cache)

## Stack

- Plain HTML / CSS / JavaScript, no build step
- Firebase Auth (email + Google) and Firestore, project `mes-voyages-acea0`
- Leaflet with OpenStreetMap tiles (CARTO tiles now require an API key), Nominatim for search, Wikimedia Commons for images
- `logic.js`: pure functions (dates, Google Maps link parsing, sorting, grouping) shared by the app and the tests

## Data

```
trips/{tripId}            title, destination, description, startDate, endDate, cover, coverCredit, center,
                          ownerUid, ownerEmail, memberEmails[]  (lower-case emails, max 10)
trips/{tripId}/items/{id} kind: flight | stay | transfer | note, + fields of that kind
                          round trip = two flights with the same ticketId (leg: 1 | 2); status, price, ref and baggage are on both
trips/{tripId}/places/{id} name, category, area, lat, lng, notes, link, photo, photoCredit, done
```

Members are matched by **verified** email address (`email_verified` in the rules). Without that check, anyone could create an account with an invited person's address and read the trip. Email/password accounts get a verification link at sign-up; Google accounts are already verified.

## Privacy

`privacy-policy.html` (French and English): update it, and its date, when the app stores new data or uses a new outside service.

## Deploy

1. Run `./tools/bump-version.sh` (new `?v=` on `style.css` and the scripts in `index.html`, so installed apps pick up the new files at once), then host the folder on any static host (GitHub Pages like the other apps).
2. Publish `firestore.rules`: it **replaces** the rules of My Trips and keeps its `users/{uid}/destinations` rule.
3. Firebase console → Authentication → Settings → Authorized domains: add the site's domain if it isn't there yet.

## Tests

- Logic: `node tests/logic.test.js`; texts and language choice: `node tests/i18n.test.js`
- Security rules, in the Firestore emulator, nothing is published:
  `npm i -D @firebase/rules-unit-testing firebase` then
  `firebase emulators:exec --only firestore --project demo-tripbook "node tests/rules.cjs"`
