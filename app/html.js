// Small pieces of HTML shared by the pages and the buttons.
import { svg, face, GROUND } from './symbols.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const enc = encodeURIComponent;
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const NUMBER = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const PLURAL = ['', 'Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens'];
export const RANKS = ['page', 'knight', 'queen', 'king'];
const V = '\uFE0E'; // text style, so phones don't turn the symbols into emoji
const SYMBOL = { Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋', Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏', Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓', Saturn: '♄', Jupiter: '♃', Mars: '♂', Sun: '☉', Venus: '♀', Mercury: '☿', Moon: '☽' };
const TRIANGLE = { Fire: 'M8 2 14 13H2Z', Air: 'M8 2 14 13H2ZM4 9.5H12', Water: 'M8 14 2 3H14Z', Earth: 'M8 14 2 3H14ZM4 6.5H12' };

// The line where the sky of a page meets its ground, drawn for each element.
const LAND = {
  Fire: 'M-4 34 34 15 62 27 118 5 168 26 214 12 262 30 318 9 366 27 404 17V60H-4Z', // the pyramids behind the court of Wands
  Water: `M-4 24${'q9-13 18 0t18 0'.repeat(12)}V60H-4Z`,
  Air: 'M-4 30C6 18 22 18 30 26 36 10 62 8 72 23 82 13 98 16 103 27 120 20 130 24 138 31 158 24 176 31 190 29 196 15 218 11 230 23 240 7 268 7 278 23 292 15 306 20 311 29 330 22 340 28 352 31 372 24 390 28 404 26V60H-4Z',
  Earth: 'M-4 27C36 8 76 7 126 22S206 34 258 18 352 6 404 19V60H-4Z',
};
export const land = (el = 'Earth') => `<svg class="land" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${LAND[el] ?? LAND.Earth}"/></svg>`;
export const head = (html, { cls = '', el } = {}) => `<div class="head${cls && ` ${cls}`}">${html}${land(el)}</div>`;
const LETTERS = { Aleph: 'א', Beth: 'ב', Gimel: 'ג', Daleth: 'ד', Heh: 'ה', Vav: 'ו', Zayin: 'ז', Cheth: 'ח', Teth: 'ט', Yod: 'י', Kaph: 'כ', Lamed: 'ל', Mem: 'מ', Nun: 'נ', Samekh: 'ס', Ayin: 'ע', Peh: 'פ', Tzaddi: 'צ', Qoph: 'ק', Resh: 'ר', Shin: 'ש', Tav: 'ת' };
export const glyph = letter => `<span class="sym hebrew" lang="he" aria-hidden="true">${LETTERS[letter]}</span>`;
// A place in a row of so many, as dots with one filled.
export const dots = (at, of) => `<span class="dots" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i + 1 === at ? ' class="on"' : ''}></i>`).join('')}</span>`;
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(...[Math.sin, a => -Math.cos(a)].map(g => +(16 + r * g((2 * Math.PI * i) / n)).toFixed(1)))).join('');
const dot = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}"/>`, EMBLEM = {
  journey: dot(16, 5, 2.6) + [13, 20, 27].map(y => [4, 8, 12, 16, 20, 24, 28].map(x => dot(x, y, 1.3)).join('')).join(''),
  suits: '<path d="M9 4l5 9H4zM23 13l5-9H18zM9 18l5 9H4zM6.3 23.5h5.5M23 27l5-9H18zM20.2 21.5h5.5"/>',
  sephiroth: [[16, 4], [24, 8], [8, 8], [24, 15], [8, 15], [16, 18], [24, 22], [8, 22], [16, 24], [16, 29]].map(p => dot(...p)).join(''),
  decans: `<circle cx="16" cy="16" r="12.5"/>${ring(36, 12.5, (x, y) => `<path d="M${x} ${y}L${(16 + (x - 16) * .8).toFixed(1)} ${(16 + (y - 16) * .8).toFixed(1)}"/>`)}<path class="fill" d="M16 16V3.5a12.5 12.5 0 0 1 2.2.2z"/>`,
  courts: '<path d="M5 25V10l6 6 5-10 5 10 6-6v15zM5 21h22"/>',
};
export const emblem = id => (EMBLEM[id] ? `<svg class="emblem" viewBox="0 0 32 32" aria-hidden="true">${EMBLEM[id]}</svg>` : `<span class="emblem hebrew" lang="he" aria-hidden="true">${{ mothers: 'א', doubles: 'ב', singles: 'ה' }[id]}</span>`);
// A card's symbol, for anywhere the drawing would be too small to read. The card's name always stands beside it or on its link.
const lies = c => `data-card="${c.id}" style="background:${GROUND[c.sky]}"`;
export const stamp = (c, cls = '') => `<i class="stamp${cls && ` ${cls}`}" ${lies(c)}>${svg(c.id)}</i>`;
// The symbol as a small card, with a sign at the top: the number, the suit of an Ace, or what a trump stands for in the set being shown.
export function token(c) {
  const el = c.group === 'ace' ? c.element : c.kind === 'element' && c.value;
  const index = el ? `<path class="index" d="${TRIANGLE[el]}" transform="translate(11.2 -31) scale(1.6)" fill="none" stroke-width="1.5"/>` : c.group === 'court' ? '' : `<text class="index sym" x="24" y="-11" text-anchor="middle" font-size="22" stroke="none">${c.group === 'trump' ? SYMBOL[c.value] + V : c.number}</text>`;
  return `<i class="token" ${lies(c)}>${face(c, index)}</i>`;
}
// The drawing itself, where there is room for it beside the words.
export const picture = c => `<img src="cards/small/${c.id}.webp" width="160" height="274" alt="" loading="lazy">`;

export const symbol = (kind, value) => kind === 'element' ? `<svg class="sym" viewBox="0 0 16 16" aria-hidden="true"><path d="${TRIANGLE[value]}"/></svg>`
  : SYMBOL[value] ? `<span class="sym" aria-hidden="true">${SYMBOL[value]}${V}</span>` : '';
export const partHref = (kind, value) => `#/part/${kind}/${enc(value)}`;
export const cardHref = id => `#/card/${id}`;
