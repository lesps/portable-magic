# Tarot by Pattern

A small web app for looking up tarot cards and seeing where each meaning comes from. Every card is explained through the patterns behind it: elements, numbers, planets, signs, Hebrew letters and the Fool's Journey.

It is a static site with no framework, no dependencies and no build server. It installs to a phone and works offline.

## What it does

- **Search** by card (`3 swords`, `XVI`, `queen cups`), keyword (`grief`) or part (`Saturn`).
- **Trumps**: the Fool, then 21 cards in three rows of seven, with a second sort by Hebrew letter.
- **Numbers**: four elements across, one to ten down, each card marked favorable, mixed or difficult.
- **Courts**: sixteen people, each made from two elements.
- **Pattern pages** give the older tradition, when it was joined to the tarot, the rule and the sources.
- **Tyson's changes**: a switch that applies the changes from the appendix of *Portable Magic*.

## Which source leads

Correspondences are the Golden Dawn set. Where writers differ, the app leads with the main text of Donald Tyson's *Portable Magic* (Llewellyn, 2006) and shows other readings as notes. Every deliberate departure from the book is listed in `src/departures.js` and checked by `test/book.test.js`.

The book is in copyright. All card meanings here are newly written, and no text from it is included.

## Publishing

A push to `main` runs the tests and then publishes to GitHub Pages at https://lesps.github.io/portable-magic/.

## Run it

Needs Node 22 for the build and tests. There is nothing to install.

```sh
npm test                  # run the tests
npm run build             # regenerate data/tarot.json and sw.js
python3 -m http.server    # then open http://localhost:8000
```

## Not included

- **Card pictures.** The 1909 Rider-Waite drawings are planned, once scans with a confirmed source are available.
- **Automated layout tests.** The tests cover data, search, links and page content. Layout was checked by eye in WebKit at phone and desktop widths, light and dark.
