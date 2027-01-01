# Tarot by Pattern

A small web app for looking up tarot cards and seeing where each meaning comes from. Every card is explained through the patterns behind it: elements, numbers, planets, signs, Hebrew letters and the Fool's Journey.

It is a static site with no framework, no dependencies and no build server. It installs to a phone and works offline. Pictures are kept for offline use once you have opened their card.

## What it does

- **Cards**: tap a suit and a number, in either order, to open any of the 56 suit cards. Trumps are one tap further along.
- **Trumps**: the Fool, then 21 cards in three stages of seven that share seven themes, with a second sort by Hebrew letter.
- **Numbers**: four elements across, one to ten down, each card marked favorable, mixed or difficult.
- **Browse**: every planet, sign, element and number as a button, the court cards, and situations such as "Mend a quarrel" that lead to a card.
- **Rituals**: pick a kind of ritual, who is in it and what you want, all by tapping. A drawing of the table fills in with each choice. The app then lays out the cards with a reason for each and gives the steps in order, with old ritual lines in modern English to say at each touch. It covers making something happen, making a charm, clearing a space, calling a card's spirit and reaching out to someone.
- **Card pages** give the meaning, the harder side, the parts, a "Together" line on how the parts make the meaning, and the same card in the other suits.
- **Pattern pages** open in plain words, then give the rule, the older tradition, when it was joined to the tarot, and the sources.
- **Pictures**: Pamela Colman Smith's drawing on every card page, with a description in words for screen readers. Tap to enlarge.
- **Symbols**: a small drawing for each card, made for this app, used wherever Smith's drawing would be too small to read. Each card page shows both and says what the symbol is.
- **Search** is the second way in. It takes a card (`3 swords`, `VII`), a word (`grief`, `career`), a part (`Saturn in Libra`) or a term (`decan`), and copes with a slip or two in a long word.

## How it looks

The colors are the printing inks of Pamela Colman Smith's drawings. Her skies come in six colors, and each card's page is set under its own (`src/skies.txt`). The line where the page's sky meets its ground is drawn for the card's element. In the number grid, favorable cards are in daylight and difficult ones at night, and each also has a mark. Headings are set in Goudy Bookletter 1911, by Barry Schwartz after Frederic Goudy's Kennerley, under the SIL Open Font License (`fonts/OFL.txt`).

## The symbols

`app/symbols.js` draws all 78 in code, in a 48 by 48 box, and `src/symbols.txt` says in words what each one shows. Each keeps the one or two things its 1909 drawing is known by, on the color of that drawing's sky. They are this app's own drawings. Number cards hold exactly as many of their suit as their number, which `test/symbols.test.js` counts. No symbol holds a number or a letter, so each is right in both sets. On the ritual table a small sign is added above the symbol from the set being shown.

They keep the same colors at night, as the drawings do. They were checked by eye without labels at 30 pixels wide, and compared pair by pair for likeness at that size. Nobody new to the cards has tried them yet.

To look at pages at phone size, run the site and open `app/phones.html?f=/trumps&f=/card/fool`. Add `&dark=1` for the night colors.

## Which set it shows

The correspondences are the standard Golden Dawn set. **Settings** has a toggle for the changes Donald Tyson proposes in the appendix of *Portable Magic* (Llewellyn, 2006). Those changes touch six trumps and two directions, and every card that differs says what the other set does. A shared ritual opens in the set it was made in.

Where writers differ otherwise, the main text of the book leads and other readings appear as notes. Every deliberate departure from it is listed in `src/departures.js` and checked by `test/book.test.js`.

The book is in copyright. All card meanings here are newly written, and no text from it is included.

## How rituals are worked out

`app/grammar.js` holds the grammar of a well-formed ritual, and `app/rules.js` the conditions a grammar can't express, each with its page in the book. Rules marked *must* stop a ritual. Rules marked *should* are advice: the app follows them, and says so when a reader chooses otherwise.

`test/ritual.fixtures.js` has the book's eight worked rituals, copied by hand from its text and diagrams. The rules rebuild each one card by card and touch by touch. In Tyson's set the layout faces south (page 214) and the ring turns so that Taurus is east, Leo south, Scorpio west and Aquarius north (page 215). The book works no ritual in that set, so the order the cards go down is this app's inference: from the quarter you face, with the sun, as in the standard set. The order in which the app ranks places for the planets is its own.

`app/words.js` holds the lines to say. Each is an old line put into modern English, kept beside the original with its source: Agrippa in the English of 1651, the King James Bible of 1611, Mathers' *Key of Solomon* (1889) and Westcott's *Chaldæan Oracles* (1895). None is from *Portable Magic*. The names of God and the threats to spirits are left out, and lines that stray from their source say how. The page `#/rituals/words` shows them all. The old lines were copied from online transcriptions, not from the printed books.

Reaching out needs the signs of seven planets on a birth date. `app/chart.js` works them out with Paul Schlyter's published method, and agrees with PyEphem to a tenth of a degree on 200 moments from 1850 to 2050. The chart printed in the book for its worked example doesn't match the sky on that person's birth date, which `test/chart.test.js` records.

Every choice lives in the address. Your own card and the cards you say are in a charm are stored, on your device only. The spoken lines and the situations are newly written.

## Where the pictures come from

The 78 files in `cards/` are reduced copies (480 by 823, WebP, 6.9 MB together, with small ones in `cards/small/`) of the scans in [mixvlad/TarotCards](https://github.com/mixvlad/TarotCards), commit `1017b5b`. `src/scans.txt` lists the source title of each.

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

- **Automated layout tests.** The tests cover data, search, links and page content. Layout is checked by eye, with `app/phones.html`.
