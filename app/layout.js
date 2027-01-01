// The cards on the table, as tappable pictures. Measured in card widths, as in the diagrams of Portable Magic (170, 178, 193). The quarter you face is at the top.
import { esc, cap, symbol } from './html.js';

const H = 823 / 480, RING = 2.66, OUT = 4.42, DOOR = 5.1, EDGE = 3.95, TIP = 2.42;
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

const quarters = Object.keys(COMPASS), turned = (t, d) => (COMPASS[d] - COMPASS[t.facing] + 360) % 360;
const points = xs => xs.map(p => p.map(n => n.toFixed(2)).join(' ')).join(' ');

// The drawing under the cards: the altar's circle, the wheel of twelve, and the triangle where the wish goes out.
function ground(t, quarter, [x, y, w, h]) {
  const spokes = Array.from({ length: 12 }, (_, i) => [1.74, 3.66].map(r => step([0, 0], 15 + 30 * i, r)));
  const door = quarter && [0, 120, 240].map(a => step(step([0, 0], turned(t, quarter), DOOR), turned(t, quarter) + a, TIP));
  return `<svg class="ground" viewBox="${[x, y, w, h].map(n => n.toFixed(2)).join(' ')}" aria-hidden="true">${door ? `<path class="door" d="M${points(door)}Z"/>` : ''}<circle class="wheel" r="3.66"/><path d="${spokes.map(([a, b]) => `M${points([a])}L${points([b])}`).join('')}"/><circle class="hub" r="1.74"/></svg>`;
}

// The frame fits the cards laid so far, and `fresh` marks the cards of the current step.
// In a draft, a card that isn't `up` is an empty place with its sign in it, and the picture as a whole is described by `label`.
export function spread(m, t, r, { chosen = '', to, label, fresh = r.lay, numbered = false, draft = false, near = '' } = {}) {
  const at = positions(t, r.lay), door = r.lay.some(l => l.role === 'door');
  const far = d => (r.lay.some(l => l.role === 'ten') ? OUT + H / 2 + .4 : d === r.quarter && door ? DOOR + TIP + .3 : EDGE);
  const reach = Object.fromEntries(quarters.map(d => [turned(t, d), far(d) + .3]));
  const wide = reach[90] + reach[270], tall = reach[0] + reach[180], pct = (v, whole) => ((100 * v) / whole).toFixed(2);
  const place = ([x, y]) => `left:${pct(x + reach[270], wide)}%;top:${pct(y + reach[0], tall)}%`, element = d => Object.keys(m.elements).find(e => m.elements[e].direction === d);
  const sign = l => (l.role === 'ten' ? '10' : l.role === 'ring' ? symbol('sign', l.place) : l.role === 'altar' || l.role === 'door' ? symbol('element', l.role === 'altar' ? m.byId[l.card].element : m.byId[l.card].value) : l.role === 'person' ? 'Them' : 'You');
  const card = (l, i) => {
    const where = `style="${place(at[i].xy)};--turn:${at[i].angle}deg"`, img = `<img src="cards/small/${l.card}.webp" width="160" height="274" alt="">`, go = to(l.card, l);
    if (draft && !l.up) return `<span class="slot${l.open ? ' open' : ''}" ${where}><span>${sign(l)}</span></span>`;
    if (draft) return go ? `<a class="laid" href="${go}" tabindex="-1" data-key="${l.card}" ${where}>${img}</a>` : `<span class="laid" data-key="${l.card}" ${where}>${img}</span>`;
    return `<a class="laid${fresh.includes(l) ? '' : ' before'}" href="${go}" data-replace data-key="${l.card}"${l.card === chosen ? ' aria-current="true"' : ''} ${where} aria-label="${esc(m.byId[l.card].name)}">${img}${numbered && l.role === 'ring' ? `<b>${1 + r.lay.filter(x => x.role === 'ring').indexOf(l)}</b>` : ''}</a>`;
  };
  return `<div class="spread${draft ? ' draft" role="img' : '" role="group'}" aria-label="${esc(label)}" style="aspect-ratio:${wide.toFixed(2)}/${tall.toFixed(2)};--card:${pct(1, wide)}%;--wide:${wide.toFixed(2)};--tall:${tall.toFixed(2)}">${ground(t, door && r.quarter, [-reach[270], -reach[0], wide, tall])}
    ${quarters.map(d => `<span class="quarter${near === d || near === 'all' ? ' near' : ''}" aria-hidden="true" data-element="${element(d)}" style="${place(step([0, 0], turned(t, d), far(d)))};--turn:${{ 0: 0, 90: 90, 180: 0, 270: -90 }[turned(t, d)]}deg">${symbol('element', element(d))}${cap(d)}</span>`).join('')}
    ${r.lay.map(card).join('')}
  </div>`;
}

// The shape of a ritual as a small sign: one mark for each card.
export function mini(t, r) {
  const at = positions(t, r.lay), xs = at.map(p => p.xy[0]), ys = at.map(p => p.xy[1]), low = [Math.min(...xs) - 1, Math.min(...ys) - 1], size = Math.max(Math.max(...xs) + 1 - low[0], Math.max(...ys) + 1 - low[1]), mid = (a, b) => (Math.max(...a) + Math.min(...a) - size) / 2;
  return `<svg class="mini" viewBox="${[mid(xs), mid(ys), size, size].map(n => n.toFixed(2)).join(' ')}" aria-hidden="true">${r.lay.map((l, i) => `<rect class="${{ step: 'yours', person: 'yours', you: 'yours', moved: 'yours', ten: 'ten', planet: 'planet' }[l.role] ?? ''}" x="-.5" y="${(-H / 2).toFixed(2)}" width="1" height="${H.toFixed(2)}" transform="translate(${points([at[i].xy])}) rotate(${at[i].angle})"/>`).join('')}</svg>`;
}
