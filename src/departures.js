// Portable Magic leads wherever sources differ. This is the complete list of places where the app departs from it on purpose.
// test/book.test.js fails if a departure appears in the data without being listed here, or is listed and no longer true.
export const DEPARTURES = [
  { cards: ['cups-page', 'pentacles-page'], field: 'quadrant', why: 'The book trades the zodiac quarters of these two Pages. Book T puts each Page above the fixed sign of its own element.' },
  { cards: ['wands-page', 'cups-page', 'swords-page', 'pentacles-page'], field: 'offset', why: 'The book starts each quarter 5° into its first sign. The app gives whole signs.' },
  { cards: [], field: 'journey', why: 'The book considers three groups of seven trumps and says their symbolism does not support it. The grid is in the app by choice, with a note beside it.' },
  { cards: [], field: 'history', why: 'The book says Lévi placed the Fool first, that Mathers received the letter links by psychic means, and that Sefer Yetzirah leaves the planets unassigned. Other sources disagree on all three.' },
];
