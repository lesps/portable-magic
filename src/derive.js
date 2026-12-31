import { SIGNS, DESCENDING, ELEMENTS, SIGN_INFO, PLANETS, SEPHIROTH, LETTERS, ALPHABET, TRUMP_NAMES, TYSON_ORDER, TYSON_DOUBLES } from './patterns.js';

export const slug = s => s.toLowerCase().replace(/^the /, '').replace(/\W+/g, '-');
const mod = (n, m) => ((n % m) + m) % m;

export function letterAttribution(letter, doubles = LETTERS.double) {
  if (LETTERS.mother[letter]) return { class: 'mother', kind: 'element', value: LETTERS.mother[letter] };
  if (doubles[letter]) return { class: 'double', kind: 'planet', value: doubles[letter] };
  return { class: 'single', kind: 'sign', value: SIGNS[LETTERS.single.indexOf(letter)] };
}

// 36 decans from Aries 0: rulers repeat the descending order from Mars, so Mars also closes the circle.
export const decanRuler = i => DESCENDING[mod(i + 2, 7)];

export function dignity(planet, sign) {
  const opposite = SIGNS[mod(SIGNS.indexOf(sign) + 6, 12)], p = PLANETS[planet];
  return p.domicile.includes(sign) ? 'domicile' : p.exaltation === sign ? 'exaltation'
    : p.domicile.includes(opposite) ? 'detriment' : p.exaltation === opposite ? 'fall' : 'none';
}

// 2-3-4 take the suit's cardinal sign, 5-6-7 its fixed sign, 8-9-10 its mutable sign.
export function pip(suit, n) {
  const [element] = Object.entries(ELEMENTS).find(([, e]) => e.suit === suit);
  const mode = ['cardinal', 'fixed', 'mutable'][Math.floor((n - 2) / 3)];
  const sign = SIGNS.find(s => SIGN_INFO[s].element === element && SIGN_INFO[s].mode === mode);
  const third = (n - 2) % 3, index = SIGNS.indexOf(sign) * 3 + third, ruler = decanRuler(index);
  return { element, sephirah: SEPHIROTH[n - 1].name, decan: { index, sign, from: third * 10, to: third * 10 + 10, ruler, dignity: dignity(ruler, sign) } };
}

// A king, queen or knight takes the last decan of one sign and the first two of the next.
const COURT_MODE = { king: 'mutable', queen: 'cardinal', knight: 'fixed' };
export function court(suit, rank) {
  const [element] = Object.entries(ELEMENTS).find(([, e]) => e.suit === suit);
  const [rankElement, { letter }] = Object.entries(ELEMENTS).find(([, e]) => e.rank === rank);
  const base = { element, rankElement, pair: `${rankElement} of ${element}`, letter };
  const signOf = mode => SIGNS.find(s => SIGN_INFO[s].element === element && SIGN_INFO[s].mode === mode);
  if (rank === 'page') {
    const i = SIGNS.indexOf(signOf('fixed'));
    return { ...base, quadrant: [-1, 0, 1].map(d => SIGNS[mod(i + d, 12)]) };
  }
  const main = signOf(COURT_MODE[rank]), i = SIGNS.indexOf(main);
  return { ...base, arc: { from: { sign: SIGNS[mod(i - 1, 12)], degree: 20 }, to: { sign: main, degree: 20 } }, decans: [-1, 0, 1].map(d => mod(i * 3 + d, 36)) };
}

// The Fool's Journey: 21 numbered trumps in three rows of seven, with the Fool outside the grid.
export const journey = n => (n ? { row: Math.ceil(n / 7), column: ((n - 1) % 7) + 1 } : undefined);

export function trump(name, system = 'golden-dawn') {
  const tyson = system === 'tyson', number = (tyson ? TYSON_ORDER : TRUMP_NAMES).indexOf(name), letter = ALPHABET[number];
  return { number, ...(number && { journey: journey(number) }), letter, ...letterAttribution(letter, tyson ? TYSON_DOUBLES : undefined) };
}

export const SUITS = ['wands', 'cups', 'swords', 'pentacles'], RANKS = ['king', 'queen', 'knight', 'page'];

export function deck() {
  const pips = SUITS.flatMap(suit => Array.from({ length: 9 }, (_, i) => ({ id: `${suit}-${i + 2}`, group: 'number', suit, number: i + 2, ...pip(suit, i + 2) })));
  const byDecan = Object.fromEntries(pips.map(p => [p.decan.index, p.id]));
  return [
    ...TRUMP_NAMES.map(name => {
      const gd = trump(name), ty = trump(name, 'tyson');
      const differs = gd.letter !== ty.letter || gd.value !== ty.value;
      return { id: slug(name), name, group: 'trump', ...gd, ...(differs && { tyson: ty }) };
    }),
    ...SUITS.map(suit => {
      const [element] = Object.entries(ELEMENTS).find(([, e]) => e.suit === suit);
      return { id: `${suit}-1`, group: 'ace', suit, number: 1, element, sephirah: 'Kether' };
    }),
    ...pips,
    ...SUITS.flatMap(suit => RANKS.map(rank => {
      const { decans, ...c } = court(suit, rank);
      return { id: `${suit}-${rank}`, group: 'court', suit, rank, ...c, ...(decans && { covers: decans.map(d => byDecan[d]) }) };
    })),
  ];
}
