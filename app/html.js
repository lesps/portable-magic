// Small pieces of HTML shared by the pages and the buttons.
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const enc = encodeURIComponent;
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const NUMBER = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const PLURAL = ['', 'Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens'];
export const RANKS = ['page', 'knight', 'queen', 'king'];
const V = '\uFE0E'; // text style, so phones don't turn the symbols into emoji
const SYMBOL = { Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋', Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏', Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓', Saturn: '♄', Jupiter: '♃', Mars: '♂', Sun: '☉', Venus: '♀', Mercury: '☿', Moon: '☽' };
const TRIANGLE = { Fire: 'M8 2 14 13H2Z', Air: 'M8 2 14 13H2ZM4 9.5H12', Water: 'M8 14 2 3H14Z', Earth: 'M8 14 2 3H14ZM4 6.5H12' };

export const symbol = (kind, value) => kind === 'element' ? `<svg class="sym" viewBox="0 0 16 16" aria-hidden="true"><path d="${TRIANGLE[value]}"/></svg>`
  : SYMBOL[value] ? `<span class="sym" aria-hidden="true">${SYMBOL[value]}${V}</span>` : '';
export const partHref = (kind, value) => `#/part/${kind}/${enc(value)}`;
export const cardHref = id => `#/card/${id}`;
