# Tarot by Pattern

Static web app: plain HTML, CSS and ES modules. No dependencies, no bundler. Node 22 for the build and tests only.

## Commands

- `npm test`: all tests
- `npm run build`: regenerates `data/tarot.json` and `sw.js`. Commit both. CI fails if they are stale.

Run the build after changing anything in `src/`, `app/`, `cards/`, `fonts/`, `icons/`, `index.html`, `style.css` or the manifest, because `sw.js` carries a hash of the cached files.

## Publishing

Every push to `main` runs the tests and then publishes to https://lesps.github.io/portable-magic/. The workflow copies only the files the site serves.

## Layout

- `src/patterns.js`: small tables of elements, signs, planets, Sephiroth and letters
- `src/derive.js`: rules that turn the tables into correspondences
- `src/meanings.txt`: `id|keywords|meaning|shadow`, one card per line
- `src/together.txt`: how each card's parts make its meaning. `id@tyson` replaces a line in Tyson's set
- `src/intents.txt`: situations and their cards, used by Browse, search and rituals. A trouble also names two cards that answer it
- `src/topics.txt`: everyday search words and the cards they lead to
- `src/pictures.txt`: how readers of the Rider-Waite pictures differ
- `src/scenes.txt`: what each picture shows, used as its alt text
- `src/skies.txt`: the sky of each drawing, one of six colors
- `src/symbols.txt`: what each symbol shows, in words, for the card's page
- `src/scans.txt`: the source title of each scan
- `cards/`: one WebP per card id, 480 by 823, and `cards/small/`, 160 by 274, for the few places with room for a drawing beside words (choosing a person, the reason on a ritual table). Both are cached as viewed and not in the first offline download
- `src/groups.js`: the eight patterns, their history and sources
- `src/tone.js`: favorable, mixed or difficult
- `src/departures.js`: where the app departs from *Portable Magic* on purpose
- `src/build.js`, `src/sw.template.js`: generate the data and the service worker
- `app/model.js`: search, part lookup and the choice of set (pure functions)
- `app/views.js`: pages as HTML strings (pure functions)
- `app/buttons.js`: card picker, sign grid and other button groups. They take their own addresses and limits, so the ritual pages reuse them
- `app/grammar.js`: the grammar of a ritual, shown on the rules page and compiled for the tests
- `app/rules.js`: the conditions on a ritual, `build`, which turns choices into a layout, and `draft`, the layout so far while choices are missing (pure functions)
- `app/ritual.js`: the ritual pages and their addresses. `app/layout.js`: where each card lies, and the drawing of the table, finished (`spread`) or in draft. `app/words.js`: what to say, each line with the old one it comes from. `app/chart.js`: the signs of the planets on a date
- `app/symbols.js`: the 78 symbols, drawn in code, and their inks
- `app/html.js`: small shared pieces of HTML, such as `head` (a heading on its sky, with the horizon), `stamp` (a card's symbol), `token` (a symbol as a small card for the ritual table) and the pattern emblems
- `app/phones.html`: pages side by side at phone size, for checking the look. Not part of the app or its offline copy
- `fonts/`: Goudy Bookletter 1911 with its license (OFL). Digits use the next face in the stack
- `app/main.js`: the only file that touches the page
- `test/fixtures.js`, `test/ritual.fixtures.js`: tables and worked rituals copied by hand from sources. `test/ephemeris.txt`: planet positions from PyEphem

## Rules

- Only add pictures with a recorded source. Later recolored editions of the deck may still be in copyright.
- Tests first. Fixtures come from a published source, never from the code's own output.
- Derive correspondences. Don't type them into card entries.
- *Portable Magic*'s main text leads. The appendix changes are Tyson's set, off unless chosen. A new departure goes in `src/departures.js`, with a note on the card.
- The book is in copyright. Never copy its text or commit the PDF.
- Meanings and marks are this app's wording. Say so where they appear.
- A line to say in a ritual rests on a text published before 1929, never on *Portable Magic*. Keep the old line and its source beside it in `app/words.js`, copy it into `OLD_LINES` in the fixtures, and fill in `loose` where the new line strays. Modern English, 14 words at most, no names of God.
- The standard Golden Dawn set is the default. Settings holds the toggle for Tyson's. A shared ritual carries `set=` and opens in that set.
- Tapping comes first: no page may need typing to reach a card, part or pattern.
- Every state is an address (`#/pick/cups`, `#/search/love`), so Back works.
- Say "stage" and "theme" for the trump grid, never row and column, because it turns on a phone.
- A ritual the *must* rules allow is never blocked. A difficult card gets a warning and a gentler offer, not a refusal.
- The app stores the choice of set, the reader's own card and the cards marked as out in a charm, on the device. Nothing else, and a birth date never reaches an address.
- Every question page of a ritual shows the table so far. Its cards and places come from `draft` and `positions`, never from the page.
- Every layout the grammar allows can be reached by links alone.
- Below about 60 pixels wide, show the symbol (`stamp`), not the drawing. Its name stands beside it or labels the link, and the symbol itself is hidden from screen readers.
- A symbol shows its suit as many times as its number, and holds no number or letter. Look at a new one at 30 pixels, without its name, beside its neighbors.
- Never rely on color alone.
- Colors are named inks in `style.css`, for day and night. `test/look.test.js` checks that words can be read on each. Text on a flat ink uses `--line`, not `--ink`, because the flats stay light at night.
- Every page starts with `head(...)`, which holds its `h1`.
- No requests to other sites at run time.
- Cache names keep the `tarot-by-pattern-` prefix, because other apps share the same origin.
- Keep README, CHANGELOG and this file true to the code.
