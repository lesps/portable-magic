// The small tables everything else is derived from. Glosses are original wording.
export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const DESCENDING = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon']; // slowest to fastest, seen from Earth

export const ELEMENTS = {
  Fire: { suit: 'wands', letter: 'Yod', rank: 'king', qualities: 'hot and dry', gloss: 'will, rule, initiative', direction: 'south' },
  Water: { suit: 'cups', letter: 'Heh', rank: 'queen', qualities: 'cold and wet', gloss: 'love, feeling, reflection', direction: 'west' },
  Air: { suit: 'swords', letter: 'Vav', rank: 'knight', qualities: 'hot and wet', gloss: 'thought, analysis, conflict', direction: 'east', tyson: { direction: 'north' } },
  Earth: { suit: 'pentacles', letter: 'Heh (final)', rank: 'page', qualities: 'cold and dry', gloss: 'body, labor, material gain', direction: 'north', tyson: { direction: 'east' } },
};

export const SIGN_INFO = {
  Aries: { element: 'Fire', mode: 'cardinal', gloss: 'starting, asserting' },
  Taurus: { element: 'Earth', mode: 'fixed', gloss: 'holding, building, enjoying' },
  Gemini: { element: 'Air', mode: 'mutable', gloss: 'splitting, comparing, talking' },
  Cancer: { element: 'Water', mode: 'cardinal', gloss: 'sheltering, belonging' },
  Leo: { element: 'Fire', mode: 'fixed', gloss: 'shining, leading, pride' },
  Virgo: { element: 'Earth', mode: 'mutable', gloss: 'sorting, refining, serving' },
  Libra: { element: 'Air', mode: 'cardinal', gloss: 'weighing, relating' },
  Scorpio: { element: 'Water', mode: 'fixed', gloss: 'intensity, letting go, power' },
  Sagittarius: { element: 'Fire', mode: 'mutable', gloss: 'aiming, ranging, believing' },
  Capricorn: { element: 'Earth', mode: 'cardinal', gloss: 'climbing, structure, ambition' },
  Aquarius: { element: 'Air', mode: 'fixed', gloss: 'principle, detachment, the group' },
  Pisces: { element: 'Water', mode: 'mutable', gloss: 'dissolving, longing, compassion' },
};

// Traditional essential dignities; Mercury rules and is exalted in Virgo, so domicile is listed first.
export const PLANETS = {
  Saturn: { gloss: 'restriction, discipline, duty', domicile: ['Capricorn', 'Aquarius'], exaltation: 'Libra' },
  Jupiter: { gloss: 'expansion, fortune, fairness', domicile: ['Sagittarius', 'Pisces'], exaltation: 'Cancer' },
  Mars: { gloss: 'assertion, contest, force', domicile: ['Aries', 'Scorpio'], exaltation: 'Capricorn' },
  Sun: { gloss: 'wholeness, vitality, the center', domicile: ['Leo'], exaltation: 'Aries' },
  Venus: { gloss: 'affection, harmony, nurture', domicile: ['Taurus', 'Libra'], exaltation: 'Pisces' },
  Mercury: { gloss: 'communication, trade, travel', domicile: ['Gemini', 'Virgo'], exaltation: 'Virgo' },
  Moon: { gloss: 'cycles, dreams, hidden growth', domicile: ['Cancer'], exaltation: 'Taurus' },
};

export const SEPHIROTH = [
  { name: 'Kether', english: 'Crown', sphere: 'First swirlings', gloss: 'the source, undivided' },
  { name: 'Chokmah', english: 'Wisdom', sphere: 'Zodiac', gloss: 'first impulse, pure force' },
  { name: 'Binah', english: 'Understanding', sphere: 'Saturn', gloss: 'force given form' },
  { name: 'Chesed', english: 'Mercy', sphere: 'Jupiter', gloss: 'the idea made solid' },
  { name: 'Geburah', english: 'Severity', sphere: 'Mars', gloss: 'limits, cutting back' },
  { name: 'Tiphareth', english: 'Beauty', sphere: 'Sun', gloss: 'balance at the center' },
  { name: 'Netzach', english: 'Victory', sphere: 'Venus', gloss: 'desire outrunning judgment' },
  { name: 'Hod', english: 'Glory', sphere: 'Mercury', gloss: 'intellect, detail, narrowing' },
  { name: 'Yesod', english: 'Foundation', sphere: 'Moon', gloss: 'force gathered, nearly solid' },
  { name: 'Malkuth', english: 'Kingdom', sphere: 'Four elements', gloss: 'complete, fixed, nowhere further to go' },
];

export const LETTERS = {
  mother: { Aleph: 'Air', Mem: 'Water', Shin: 'Fire' },
  double: { Beth: 'Mercury', Gimel: 'Moon', Daleth: 'Venus', Kaph: 'Jupiter', Peh: 'Mars', Resh: 'Sun', Tav: 'Saturn' },
  single: ['Heh', 'Vav', 'Zayin', 'Cheth', 'Teth', 'Yod', 'Lamed', 'Nun', 'Samekh', 'Ayin', 'Tzaddi', 'Qoph'],
};
export const ALPHABET = ['Aleph', 'Beth', 'Gimel', 'Daleth', 'Heh', 'Vav', 'Zayin', 'Cheth', 'Teth', 'Yod', 'Kaph', 'Lamed', 'Mem', 'Nun', 'Samekh', 'Ayin', 'Peh', 'Tzaddi', 'Qoph', 'Resh', 'Shin', 'Tav'];

// Trump order used by the Golden Dawn and Rider-Waite: Strength 8, Justice 11.
export const TRUMP_NAMES = ['The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World'];

// Tyson's appendix: he keeps the letters in order, puts the planets on the Doubles in ascending order, and swaps two pairs of trumps.
export const TYSON_ORDER = TRUMP_NAMES.map(n => ({ 'The Magician': 'The High Priestess', 'The High Priestess': 'The Magician', 'The Chariot': 'Temperance', Temperance: 'The Chariot' }[n] ?? n));
export const TYSON_DOUBLES = Object.fromEntries(Object.keys(LETTERS.double).map((l, i) => [l, DESCENDING.toReversed()[i]]));
