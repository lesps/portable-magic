// The cards on the table, as tappable pictures. Measured in card widths, as in the diagrams of Portable Magic (170, 178, 193). The quarter you face is at the top.
import { esc, cap } from './html.js';

const H = 823 / 480, RING = 2.66, OUT = 4.42, DOOR = 5.1, EDGE = 3.95;
const COMPASS = { north: 0, east: 90, south: 180, west: 270 };
const rad = a => (a * Math.PI) / 180;
const step = ([x, y], angle, far) => [x + Math.sin(rad(angle)) * far, y - Math.cos(rad(angle)) * far];

// Where each card's middle goes, and how far it is turned. A card's foot points to the center, except yours, which is upright to you.
export function positions(t, lay) {
  const turn = a => a - COMPASS[t.facing], sign = z => turn(90 + 30 * (t.signs.indexOf(z) - t.signs.indexOf(t.east))); // from the east, with the sun
  const pile = lay.filter(l => l.role === 'step' || l.role === 'person'), stacked = {};
  return lay.map(l => {
    const a = turn(COMPASS[l.place]), at = (angle, far, extra = 0) => ({ xy: step([0, 0], angle, far), angle: angle + extra });
    if (l.role === 'altar') return at(a, H / 2);
    if (l.role === 'ten') return at(a, OUT);
    if (l.role === 'moved') return { xy: step([0, 0], a, .45), angle: 0 };
    if (l.role === 'you') return { xy: [0, 0], angle: 0 };
    if (l.role === 'under') { const n = lay.filter(x => x.role === 'under').indexOf(l); return { xy: [.3 * (n + 1), -.2 * (n + 1)], angle: 0 }; }
    if (l.role === 'ring') return at(sign(l.place), RING);
    if (l.role === 'planet') { const n = (stacked[l.place] = (stacked[l.place] ?? 0) + 1), z = sign(l.place); return { xy: step(step([0, 0], z, RING + .14 * n), z + 90, .2 * n), angle: z }; }
    if (l.role === 'door') { const spoke = { fool: 0, judgement: 120, 'hanged-man': 240 }[l.card]; return { xy: step(step([0, 0], a, DOOR), a + spoke, H / 2 + .12), angle: a + spoke }; }
    return { xy: step(step([0, 0], a, DOOR), a + 90, .34 * (pile.indexOf(l) - (pile.length - 1) / 2)), angle: a };
  });
}

// `r.all` keeps the frame still while a layout is unfinished, and `fresh` marks the cards of the current step.
export function spread(m, t, r, { chosen = '', to, label, fresh = r.lay, numbered = false } = {}) {
  const at = positions(t, r.lay), quarters = Object.keys(COMPASS), turned = d => (COMPASS[d] - COMPASS[t.facing] + 360) % 360;
  const all = r.all ?? r.lay;
  const far = d => (all.some(l => l.role === 'ten') ? OUT + H / 2 + .4 : d === r.quarter && all.some(l => l.role === 'door') ? DOOR + H + .5 : EDGE);
  const reach = Object.fromEntries(quarters.map(d => [turned(d), far(d) + .3]));
  const wide = reach[90] + reach[270], tall = reach[0] + reach[180], pct = (v, whole) => ((100 * v) / whole).toFixed(2);
  const place = ([x, y]) => `left:${pct(x + reach[270], wide)}%;top:${pct(y + reach[0], tall)}%`;
  return `<div class="spread" role="group" aria-label="${esc(label)}" style="aspect-ratio:${wide.toFixed(2)}/${tall.toFixed(2)};--card:${pct(1, wide)}%">
    ${quarters.map(d => `<span class="quarter" aria-hidden="true" style="${place(step([0, 0], turned(d), far(d)))};--turn:${{ 0: 0, 90: 90, 180: 0, 270: -90 }[turned(d)]}deg">${cap(d)}</span>`).join('')}
    ${r.lay.map((l, i) => `<a class="laid${fresh.includes(l) ? '' : ' before'}" href="${to(l.card)}" data-replace data-key="${l.card}"${l.card === chosen ? ' aria-current="true"' : ''} style="${place(at[i].xy)};--turn:${at[i].angle}deg" aria-label="${esc(m.byId[l.card].name)}"><img src="cards/small/${l.card}.webp" width="160" height="274" alt="">${numbered && l.role === 'ring' ? `<b>${1 + r.lay.filter(x => x.role === 'ring').indexOf(l)}</b>` : ''}</a>`).join('')}
  </div>`;
}
