// A judgment call: how each traditional title, and Portable Magic's use of the card, reads. + favorable, ~ mixed, - difficult. Order: two to ten.
export const TONE = { wands: '+++-++~+-', cups: '+++-+--++', swords: '+-+-+----', pentacles: '+++-+-+++' };
export const toneOf = c => ({ '+': 'favorable', '~': 'mixed', '-': 'difficult' }[TONE[c.suit][c.number - 2]]);
