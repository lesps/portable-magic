# Tarot by Pattern

Static web app: plain HTML, CSS and ES modules. No dependencies, no bundler. Node 22 for the build and tests only.

## Commands

- `npm test`: all tests
- `npm run build`: regenerates `data/tarot.json` and `sw.js`. Commit both. CI fails if they are stale.

Run the build after changing anything in `src/`, `app/`, `cards/`, `icons/`, `index.html`, `style.css` or the manifest, because `sw.js` carries a hash of the cached files.

## Publishing

Every push to `main` runs the tests and then publishes to https://lesps.github.io/portable-magic/. The workflow copies only the files the site serves.

## Layout

- `src/patterns.js`: small tables of elements, signs, planets, Sephiroth and letters
- `src/derive.js`: rules that turn the tables into correspondences
- `src/meanings.txt`: `id|keywords|meaning|shadow`, one card per line
- `src/together.txt`: how each card's parts make its meaning. `id@tyson` replaces a line in Tyson's set
- `src/intents.txt`: situations and their cards. It is a copy of the ritual generator's file, so change both together
- `src/topics.txt`: everyday search words and the cards they lead to
- `src/pictures.txt`: how readers of the Rider-Waite pictures differ
- `src/scenes.txt`: what each picture shows, used as its alt text
- `src/scans.txt`: the source title of each scan
- `cards/`: one WebP per card id, 480 by 823, and `cards/small/`, 160 by 274, for lists. Both are cached as viewed and not in the first offline download
- `src/groups.js`: the eight patterns, their history and sources
- `src/tone.js`: favorable, mixed or difficult
- `src/departures.js`: where the app departs from *Portable Magic* on purpose
- `src/build.js`, `src/sw.template.js`: generate the data and the service worker
- `app/model.js`: search, part lookup and the choice of set (pure functions)
- `app/views.js`: pages as HTML strings (pure functions)
- `app/buttons.js`: card picker, sign grid and other button groups. They take their own addresses and limits, so the planned ritual generator can reuse them
- `app/html.js`: small shared pieces of HTML
- `app/main.js`: the only file that touches the page
- `test/fixtures.js`: tables copied by hand from sources

## Rules

- Only add pictures with a recorded source. Later recolored editions of the deck may still be in copyright.
- Tests first. Fixtures come from a published source, never from the code's own output.
- Derive correspondences. Don't type them into card entries.
- *Portable Magic*'s main text leads, with the appendix changes on top. A new departure goes in `src/departures.js`, with a note on the card.
- The book is in copyright. Never copy its text or commit the PDF.
- Meanings and marks are this app's wording. Say so where they appear.
- Tyson's set is the default. Settings holds the toggle.
- Tapping comes first: no page may need typing to reach a card, part or pattern.
- Every state is an address (`#/pick/cups`, `#/search/love`), so Back works.
- Say "stage" and "theme" for the trump grid, never row and column, because it turns on a phone.
- Never rely on color alone.
- No requests to other sites at run time.
- Cache names keep the `tarot-by-pattern-` prefix, because other apps share the same origin.
- Keep README, CHANGELOG and this file true to the code.
