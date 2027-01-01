// Worked rituals from Portable Magic (Tyson, 2006), transcribed by hand from the text and diagrams. Page numbers are the book's.
// Never generated from the rules. `lay` is the order the cards go down, `place` where they go, `touch` the order of touches.
const ALTAR = 'swords-1@east wands-1@south cups-1@west pentacles-1@north';                                                    // 117-118
const CIRCLE = 'emperor@Aries hierophant@Taurus lovers@Gemini chariot@Cancer strength@Leo hermit@Virgo justice@Libra death@Scorpio temperance@Sagittarius devil@Capricorn star@Aquarius moon@Pisces'; // 100-101
const CIRCLE_CARDS = CIRCLE.replace(/@\w+/g, '');
const wakeAltar = s => `${s} swords-1 cups-1 pentacles-1 wands-1 ${s}`;                                                         // 124
const wakeCircle = s => `${s} ${CIRCLE_CARDS} emperor ${s}`;                                                                    // 125
const DOOR = 'fool hanged-man judgement fool';                                                                                  // 128
const door = q => `fool@${q} hanged-man@${q} judgement@${q}`;

export const WORKED = [
  { name: 'Ritual of union with Mathers', pages: '158-165',
    spec: { kind: 'reach', you: 'wands-queen', people: ['swords-king'], sky: { Moon: 'Aries', Saturn: 'Taurus', Mars: 'Leo', Mercury: 'Sagittarius', Jupiter: 'Sagittarius', Sun: 'Capricorn', Venus: 'Aquarius' }, onTop: ['Mercury'] },
    lay: `${ALTAR} wands-queen@center ${CIRCLE} high-priestess@Aries world@Taurus tower@Leo wheel-of-fortune@Sagittarius magician@Sagittarius sun@Capricorn empress@Aquarius ${door('west')} swords-king@west`,
    touch: `${wakeAltar('wands-queen')} ${wakeCircle('wands-queen')} high-priestess world tower magician wheel-of-fortune sun empress ${DOOR} wands-queen swords-king wands-queen` },
  { name: 'Banishing ritual', pages: '167-171',
    spec: { kind: 'clear', you: 'cups-knight' },
    lay: `${ALTAR} cups-knight@center ${CIRCLE} swords-10@east wands-10@south cups-10@west pentacles-10@north`,
    touch: `${wakeAltar('cups-knight')} ${wakeCircle('cups-knight')} swords-10 wands-10 cups-10 pentacles-10` },
  { name: 'Business ritual', pages: '173-183',
    spec: { kind: 'happen', you: 'wands-queen', people: ['cups-king'], steps: ['pentacles-3', 'wands-4', 'cups-6'], about: 'wands' },
    lay: `${ALTAR} wands-queen@center ${CIRCLE} tower@Aries sun@Leo empress@Libra ${door('south')} cups-6@south wands-4@south pentacles-3@south cups-king@south`,
    touch: `${wakeAltar('wands-queen')} ${wakeCircle('wands-queen')} tower sun empress ${DOOR} wands-queen cups-king`,
    gather: 'cups-king pentacles-3 wands-4 cups-6 judgement hanged-man fool empress sun tower' },                               // 182, then circle, significator, Aces
  { name: 'Good luck charm', pages: '189-194',
    spec: { kind: 'charm', you: 'pentacles-queen', steps: ['swords-6', 'pentacles-8', 'cups-9'], about: 'pentacles' },
    lay: `${ALTAR} pentacles-queen@center ${CIRCLE} magician@Gemini sun@Leo wheel-of-fortune@Sagittarius ${door('north')} cups-9@north pentacles-8@north swords-6@north`,
    touch: `${wakeAltar('pentacles-queen')} ${wakeCircle('pentacles-queen')} magician sun wheel-of-fortune ${DOOR} pentacles-queen swords-6`,
    keep: 'swords-6 pentacles-8 cups-9' },
  { name: 'Evoking the elemental of the Two of Swords', pages: '200-206',
    spec: { kind: 'spirit', you: 'cups-queen', steps: ['swords-2'] },
    lay: `${ALTAR} cups-queen@east ${CIRCLE} empress@Libra world@Aquarius magician@Gemini ${door('east')} swords-2@east`,
    touch: `${wakeAltar('cups-queen')} ${wakeCircle('cups-queen')} empress world magician ${DOOR} cups-queen swords-2 cups-queen` },
  { name: 'General method, one number card', pages: '123-129',
    spec: { kind: 'happen', you: 'wands-king', steps: ['cups-2'], planets: 'off' },
    lay: `${ALTAR} wands-king@center ${CIRCLE} ${door('west')} cups-2@west`,
    touch: `${wakeAltar('wands-king')} ${wakeCircle('wands-king')} ${DOOR} wands-king cups-2` },
  { name: 'Money from a particular person', pages: '148-149',
    spec: { kind: 'happen', you: 'wands-king', people: ['pentacles-king'], steps: ['pentacles-4'] },
    lay: `${ALTAR} wands-king@center ${CIRCLE} sun@Leo ${door('north')} pentacles-4@north pentacles-king@north`,
    touch: `${wakeAltar('wands-king')} ${wakeCircle('wands-king')} sun ${DOOR} wands-king pentacles-king` },
  { name: 'Bringing two people together, Venus placed by hand', pages: '150-151',
    spec: { kind: 'happen', you: 'swords-queen', people: ['cups-king', 'wands-page'], steps: ['cups-2'], planets: { Venus: 'Aries' } },
    lay: `${ALTAR} swords-queen@center ${CIRCLE} empress@Aries ${door('west')} cups-2@west wands-page@west cups-king@west`,
    touch: `${wakeAltar('swords-queen')} ${wakeCircle('swords-queen')} empress ${DOOR} swords-queen cups-king` },
];

// Partial layouts taught as exercises: cards laid, then touches.
export const EXERCISES = [
  { name: 'ray', pages: '96-98', lay: 'cups-queen@table wands-king@table', touch: 'cups-queen wands-king cups-queen', spec: { you: 'cups-queen', people: ['wands-king'] } },
  { name: 'circle', pages: '102-104', lay: `cups-queen@table ${CIRCLE}`, touch: wakeCircle('cups-queen'), spec: { you: 'cups-queen' } },
  { name: 'triangle', pages: '112-114', lay: `cups-queen@table ${door('south')} wands-6@south`, touch: `${DOOR} cups-queen wands-6`, spec: { you: 'cups-queen', steps: ['wands-6'] } },
  { name: 'cross', pages: '119-120', lay: `${ALTAR} cups-queen@center`, touch: wakeAltar('cups-queen'), spec: { you: 'cups-queen' } },
];

// Facts stated in the text. Aspects by number of signs apart: 136-138, 149-150.
export const ASPECTS = { 0: 'conjunction', 1: 'semi-sextile', 2: 'sextile', 3: 'square', 4: 'trine', 5: 'none', 6: 'opposition' };
export const RULES = { Sun: ['Leo'], Moon: ['Cancer'], Mercury: ['Gemini', 'Virgo'], Venus: ['Taurus', 'Libra'], Mars: ['Aries', 'Scorpio'], Jupiter: ['Sagittarius', 'Pisces'], Saturn: ['Capricorn', 'Aquarius'] }; // 132
export const SOLAR = ['Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn'];                                                    // 133, diagram
export const TRINES = {                                                                                                                      // 197-198
  wands: { Aries: 'tower', Leo: 'sun', Sagittarius: 'wheel-of-fortune' }, cups: { Cancer: 'high-priestess', Scorpio: 'tower', Pisces: 'wheel-of-fortune' },
  swords: { Libra: 'empress', Aquarius: 'world', Gemini: 'magician' }, pentacles: { Capricorn: 'world', Taurus: 'empress', Virgo: 'magician' },
};

// The same two rituals under Tyson's appendix (207-215). The book never works one, so these are written out by hand from its tables:
// Chariot and Temperance trade signs (211-212), the Sun and Jupiter trade trumps (209-210), Swords go north and Pentacles east (213-214),
// he starts in the south, facing south, and calls it the starting point of the circle (214), and the ring turns so that Taurus is east, Leo south, Scorpio west and Aquarius north (215).
// So the ring is laid from Leo. The order of the cards is my reading of 214 and 215.
const TY_CIRCLE = 'strength@Leo hermit@Virgo justice@Libra death@Scorpio chariot@Sagittarius devil@Capricorn star@Aquarius moon@Pisces emperor@Aries hierophant@Taurus lovers@Gemini temperance@Cancer';
const TY_ALTAR = 'wands-1@south cups-1@west swords-1@north pentacles-1@east';
const tyTouch = s => `${s} wands-1 swords-1 pentacles-1 cups-1 ${s} ${s} ${TY_CIRCLE.replace(/@\w+/g, '')} strength ${s}`;
export const TY_QUARTERS = { hierophant: 'east', strength: 'south', death: 'west', star: 'north' }; // 215
export const APPENDIX = [
  { name: 'Business ritual', spec: WORKED[2].spec,
    lay: `${TY_ALTAR} wands-queen@center ${TY_CIRCLE} wheel-of-fortune@Leo empress@Libra tower@Aries ${door('south')} cups-6@south wands-4@south pentacles-3@south cups-king@south`,
    touch: `${tyTouch('wands-queen')} wheel-of-fortune empress tower ${DOOR} wands-queen cups-king` },
  { name: 'Good luck charm', spec: WORKED[3].spec,
    lay: `${TY_ALTAR} pentacles-queen@center ${TY_CIRCLE} wheel-of-fortune@Leo sun@Sagittarius magician@Gemini ${door('east')} cups-9@east pentacles-8@east swords-6@east`,
    touch: `${tyTouch('pentacles-queen')} wheel-of-fortune sun magician ${DOOR} pentacles-queen swords-6` },
];

// The old lines behind what is said at each touch, copied by hand from transcriptions of editions published before 1929.
export const OLD_LINES = {
  // Agrippa, Three Books of Occult Philosophy, translated by J.F., London 1651 (esotericarchives.com)
  'altar.open': 'There are four Elements, and originall grounds of all corporeall things',                     // I.3
  'altar.wands': 'it is in all things bright, and at the same time occult, and unknown',                        // I.5
  'altar.cups': 'without it no living thing can live',                                                          // I.6
  'altar.swords': 'This is a vitall spirit, passing through all Beings, giving life, and subsistence to all things', // I.6
  'altar.pentacles': 'it is the Center, foundation, and mother of all things',                                  // I.5
  'altar.close': 'contain and maintain in himself all numbers, measures, weights, motions, Elements',           // II.27
  'reach.from': 'signifie his mind unto another man, abiding at a very long and unknown distance from him',     // I.6
  // Westcott (as Sapere Aude), The Chaldaean Oracles of Zoroaster, London 1895, page 42 to 43 (sacred-texts.com)
  'ring.open': 'The Centre from which all (lines) which way soever are equal',                                  // 124
  'ring.close': 'the Swift Sun doth pass as ever around a Centre',                                              // 125
  'ring.self': 'Eagerly urging itself towards that Centre of resounding Light',                                 // 126
  // Mathers, The Key of Solomon the King, London 1889 (sacred-texts.com)
  'triangle.close': 'Lift up your heads, O ye gates, and be ye lift up ye everlasting doors',                   // fifth pentacle of Mercury, from Psalm 24:7
  'reach.to': 'Place me as a signet upon thine heart, as a signet upon thine arm, for love is strong as death', // second pentacle of Venus, from Song of Songs 8:6
  'spirit.from': 'we conjure ye to come unto us promptly and without any delay',                                // I.7, page 37
  'spirit.to': 'come unto us in an agreeable and gracious manner like the breeze',                              // I.7, page 37
  'spirit.stay': 'talk with thee, as a friend speaketh unto a friend',                                          // I.7, page 36
  ...Object.fromEntries(['wands', 'cups', 'swords', 'pentacles'].map(s => [`clear.${s}`, 'let each of you return unto his place; be there peace between us and you'])), // I.7, page 41
  // King James Bible, 1611
  'send.to': 'So shall my word be that goeth forth out of my mouth: it shall not return unto me void',          // Isaiah 55:11
  'send.stay': 'a threefold cord is not quickly broken',                                                        // Ecclesiastes 4:12
  'reach.stay': 'The LORD watch between me and thee, when we are absent one from another',                      // Genesis 31:49
};
