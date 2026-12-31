# Tarot by Pattern

A small web app for looking up tarot cards and seeing where each meaning comes from. Every card is explained through the patterns behind it: elements, numbers, planets, signs, Hebrew letters and the Fool's Journey.

It is a static site with no framework, no dependencies and no build server. It installs to a phone and works offline. Pictures are kept for offline use once you have opened their card.

## What it does

- **Search** by card (`3 swords`, `XVI`, `queen cups`), keyword (`grief`) or part (`Saturn`).
- **Trumps**: the Fool, then 21 cards in three rows of seven, with a second sort by Hebrew letter.
- **Numbers**: four elements across, one to ten down, each card marked favorable, mixed or difficult.
- **Courts**: sixteen people, each made from two elements.
- **Pattern pages** give the older tradition, when it was joined to the tarot, the rule and the sources.
- **Pictures**: Pamela Colman Smith's drawing on every card page, with a description in words for screen readers.
- **Tyson's changes**: a switch that applies the changes from the appendix of *Portable Magic*.

## Which source leads

Correspondences are the Golden Dawn set. Where writers differ, the app leads with the main text of Donald Tyson's *Portable Magic* (Llewellyn, 2006) and shows other readings as notes. Every deliberate departure from the book is listed in `src/departures.js` and checked by `test/book.test.js`.

The book is in copyright. All card meanings here are newly written, and no text from it is included.

## Where the pictures come from

The 78 files in `cards/` are reduced copies (480 by 823, WebP, 6.9 MB together) of the scans in [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards), commit `1017b5b`. `src/scans.txt` lists the source title of each.

- **What that repository states:** they are cleaned scans of the 1909 or 1910 printing, from the "Geldard" category on Wikimedia Commons, each marked public domain there.
- **What was checked here:** all 78 are present and match their cards by source title, number and picture. Five cards were also enlarged, and they show the ruled skin tint, the hand-drawn hatching on the Lovers' mountain and the wavy line beside the Sun's numeral that the [World of Playing Cards](https://wopc.co.uk/tarot/rider-waite/rider-waite-early-editions) describes for the early printings.
- **What was not checked:** the Wikimedia pages themselves, and which early printing it is. Two of them share the same line drawings.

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

- **Automated layout tests.** The tests cover data, search, links and page content. Layout was checked by eye in WebKit at phone and desktop widths, light and dark.
