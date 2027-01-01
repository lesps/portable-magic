import { search, withPart, partInfo, reason, roman } from './model.js';
import { esc, enc, cap, NUMBER, PLURAL, RANKS, symbol, partHref, cardHref, head, land, emblem, glyph, dots, stamp } from './html.js';
import { cardPicker, signGrid, planetButtons, elementButtons, numberButtons, areaButtons, siblings, AREAS } from './buttons.js';
import { rituals, ritual } from './ritual.js';

export { esc };
const SCANS = 'https://github.com/mixvlad/TarotCards';
// Soft hyphens for the long words that would otherwise break badly in a narrow grid cell.
const BREAKS = ['Domin-ion', 'Estab-lished', 'Abun-dance', 'Harmo-nious', 'Per-fected', 'Illu-sionary', 'Unful-filled', 'Oppres-sion', 'Swift-ness', 'Short-ened', 'Aban-doned', 'Pru-dence', 'Happi-ness', 'Re-stored', 'Un-stable', 'Hiero-phant', 'Judge-ment', 'Temper-ance', 'oppor-tunity', 'enthusi-astic', 'affec-tionate', 'ideal-istic', 'obser-vant', 'prac-tical', 'gener-ous', 'reli-able', 'grace-ful', 'tran-quil'];
const shy = s => BREAKS.reduce((t, b) => t.replace(b.replace('-', ''), b.replace('-', '\u00AD')), s);
const TONE = { favorable: ['+', 'Favorable'], mixed: ['±', 'Mixed'], difficult: ['−', 'Difficult'] };
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const LETTERS = { mother: 'three Mother letters, the ones that carry elements', double: 'seven Double letters, the ones that carry planets', single: 'twelve Single letters, the ones that carry signs' };

const cardLink = (c, cls = '') => `<a class="${cls}" href="${cardHref(c.id)}">${esc(c.name)}</a>`;
const partLink = (kind, value, label = value, sign = true) => `<a href="${partHref(kind, value)}">${sign ? symbol(kind, value) : ''}${esc(label)}</a>`;
const patternLink = (m, id, label = m.patterns.find(p => p.id === id).name) => `<a href="#/pattern/${id}">${esc(label)}</a>`;
const turn = (c, cls) => `<a class="${cls}" href="${cardHref(c.id)}">${stamp(c)}<span>${esc(c.name)}</span></a>`;
const partName = (m, kind, value) => (kind === 'sephirah' ? `${NUMBER[m.tables.sephirah[value].number]}, ${value}` : value);
const mark = c => (c.tone ? `<span class="tone ${c.tone}"><span aria-hidden="true">${TONE[c.tone][0]}</span> ${TONE[c.tone][1]}</span>` : '');
const elementOf = c => c.element ?? (c.kind === 'element' ? c.value : '');
const dates = p => `<span class="dates">Tradition: ${esc(p.layers.base)}. Joined to tarot: ${esc(p.layers.link)}.</span>`;

const row = (c, why = '') => `<li><a class="row" data-element="${elementOf(c)}" href="${cardHref(c.id)}">${stamp(c)}<span class="row-name">${esc(c.name)}${why ? ` <span class="why">${esc(why)}</span>` : ''}</span><span class="row-words">${esc(c.keywords.join(', '))}</span></a></li>`;
const list = (cards, why = () => '') => `<ul class="rows">${cards.map(c => row(c, why(c))).join('')}</ul>`;

// The other set, for the six trumps and two directions that differ.
const others = m => (m.system === 'tyson' ? 'Most decks' : 'Tyson');
const same = (a, b) => a.value === b.value;
const called = v => (v === 'Sun' || v === 'Moon' ? `the ${v}` : v);
function difference(m, c) {
  if (!c.other) return '';
  const o = c.other;
  // Where only the planet differs, name both, because one of these cards is itself called The Sun.
  if (o.number === c.number) { const [ty, usual] = m.system === 'tyson' ? [c, o] : [o, c]; return `Tyson links this card to ${called(ty.value)}. Most decks link it to ${called(usual.value)}.`; }
  const linked = [o.letter !== c.letter && o.letter, !same(o, c) && called(o.value)].filter(Boolean).join(' and ');
  return `${others(m)}: ${o.number !== c.number ? `trump ${roman(o.number)}, ` : ''}linked to ${linked}.${c.printed !== c.number ? ` The picture is printed as ${roman(c.printed)}.` : ''}`;
}

const browseParts = m => `
  <h2>What is it about?</h2>
  <p>Pick an area, then a situation, and see the number card that stands for it.</p>
  ${areaButtons(m)}
  <h2>Elements</h2>${elementButtons(m)}
  <h2>Planets</h2>${planetButtons(m)}
  <h2>Signs</h2>
  <p>The numbers beside each row are the cards that carry those signs.</p>
  ${signGrid(m)}
  <h2>Numbers</h2>${numberButtons(m)}`;

const browse = m => ({ title: 'Browse', section: 'browse', html: `
  ${head('<h1>Browse</h1><p>Every planet, sign, element and number, and the situations the cards stand for.</p>')}
  ${browseParts(m)}
  <h2>People</h2>
  <div class="areas"><a class="btn wide" href="#/courts">The sixteen court cards, in a grid</a></div>
  <h2>The eight patterns</h2>
  ${patternList(m)}` });

const patternList = m => `<ul class="patterns">${m.patterns.map(p => `<li>${emblem(p.id)}<div><a href="#/pattern/${p.id}">${esc(p.name)}</a><span>${esc(p.tradition)}</span>${dates(p)}</div></li>`).join('')}</ul>`;

function pick(m, choice) {
  const suit = Object.values(m.elements).some(e => e.suit === choice) ? choice : undefined;
  const rank = !suit && (RANKS.includes(choice) || /^([1-9]|10)$/.test(choice ?? '')) ? choice : undefined;
  if (choice && !suit && !rank) return missing();
  const say = suit ? `${cap(suit)}. Now tap a number or a person.` : rank ? `${PLURAL[rank] ?? `${cap(rank)}s`}. Now tap a suit.` : 'Tap a suit and a number, in either order.';
  return { title: choice ? `Which card? ${suit ? cap(suit) : PLURAL[rank] ?? `${cap(rank)}s`}` : 'Tarot by Pattern', section: 'cards', focus: choice && '.picker [aria-current]', say: choice && say, html: `
    ${head(`<h1>Which card?</h1>
    <a class="btn trumps" href="#/trumps"><span><b>Trumps</b><small>the major arcana</small></span><span class="fan">${['star', 'strength', 'sun', 'fool'].map(id => stamp(m.byId[id])).join('')}</span></a>
    <p class="hint">${say}</p>
    ${cardPicker(m, { suit, rank })}`, { cls: 'table' })}
    <h2>The eight patterns</h2>
    <p>Each group of cards follows a pattern borrowed from an older tradition. Learn the pattern and you can work out the cards.</p>
    ${patternList(m)}` };
}

function topic(m, suit) {
  const el = Object.keys(m.elements).find(e => m.elements[e].suit === suit);
  if (!el) return missing();
  const own = m.situations.filter(s => m.byId[s.card].suit === suit);
  const block = (h, xs) => `<h2>${h}</h2><ul class="situations">${xs.map(s => `<li><a class="btn wide" data-element="${el}" href="${cardHref(s.card)}">${stamp(m.byId[s.card])}<span>${esc(s.text)}<small>${esc(m.byId[s.card].name)}</small></span></a></li>`).join('')}</ul>`;
  return { title: AREAS[suit], section: 'browse', html: `
    ${head(`<p class="over"><a href="#/browse">Browse</a></p>
    <h1>${esc(AREAS[suit])}</h1>
    <p>This area belongs to ${partLink('element', el)} and the suit of ${cap(suit)}. Pick what comes closest.</p>`, { el })}
    ${block('Something you want', own.filter(s => !s.trouble))}${block('Something that’s wrong', own.filter(s => s.trouble))}
    <p class="note">These use the number cards from Two to Ten. The wording of each situation is this app’s own.</p>` };
}

function searchPage(m, text = '') {
  const top = '<h1>Search</h1>';
  if (!text.trim()) return { title: 'Search', section: 'search', html: `${head(`${top}<p>Type a card, a word from its meaning, a planet or a sign. Or tap instead.</p>`)}${browseParts(m)}` };
  const r = search(m, text), chips = [...r.parts.map(p => `<a class="chip" href="${partHref(p.kind, p.value)}">${symbol(p.kind, p.value)}Every card with ${esc(p.value)}</a>`), ...r.pages.map(p => `<a class="chip" href="${p.href}">${esc(p.label)}</a>`)];
  const none = !r.cards.length && !chips.length, n = r.cards.length;
  return { title: `Search: ${text}`, section: 'search', say: none ? 'Nothing found' : `${n} ${n === 1 ? 'card' : 'cards'}`, html: `
    ${head(`<h1 class="sr">Results for “${esc(text)}”</h1><p class="found">${none ? 'Nothing found' : n ? `${n} ${n === 1 ? 'card' : 'cards'}` : ''}</p>`)}
    ${r.corrected ? `<p class="hint">Showing results for ${esc(cap(r.corrected))}.</p>` : ''}
    ${r.reversed ? '<p class="hint">This app has no separate reversed meanings. Start with the harder side.</p>' : ''}
    ${r.prince ? '<p class="hint">Decks that use Princes match them differently: some to the King, some to the Knight. Here are both.</p>' : ''}
    ${r.apart ? `<p class="hint">No single card joins ${esc(r.parts.map(p => p.value).join(' and '))}. Here is each one.</p>` : ''}
    ${none ? `<p class="hint">Nothing matches “${esc(text)}”. Tap your way there instead.</p><p class="chips"><a class="chip" href="#/">Pick a suit and a number</a><a class="chip" href="#/trumps">Trumps</a><a class="chip" href="#/numbers">Numbers</a><a class="chip" href="#/courts">Courts</a><a class="chip" href="#/browse">Browse</a></p>` : ''}
    ${chips.length ? `<p class="chips">${chips.join('')}</p>` : ''}${n ? list(r.cards) : ''}` };
}

// Where the Go key leads: the card when the words name one, otherwise the first thing on offer.
export function go(m, text) {
  const { exact, cards, parts, pages } = search(m, text);
  if (exact) return cardHref(cards[0].id);
  if (parts[0]) return partHref(parts[0].kind, parts[0].value);
  return pages[0]?.href ?? (cards[0] ? cardHref(cards[0].id) : null);
}

function trumps(m) {
  const j = m.patterns.find(p => p.id === 'journey');
  const cell = c => {
    const note = c.printed !== c.number ? `printed as ${roman(c.printed)}` : c.other && m.system === 'tyson' ? `${called(c.value)} here, ${called(c.other.value)} in most decks` : '';
    return `<a class="cell" style="--r:${c.journey.row};--c:${c.journey.column}" href="${cardHref(c.id)}">${stamp(c)}<span class="num">${roman(c.number)}</span><span class="cell-name">${shy(esc(c.name.replace(/^The /, '')))}</span>${note ? `<span class="cell-note">${note}</span>` : ''}</a>`;
  };
  const all = m.cards.filter(c => c.group === 'trump');
  return { title: 'The trumps', section: 'trumps', html: `
    ${head(`<h1>The trumps</h1>
    <p>These are the major arcana. The Fool walks through the other 21 cards in three stages of seven. Cards that share a theme answer one another.</p>
    <a class="fool" href="#/card/fool">${stamp(m.byId.fool)}<span><span class="num">0</span> <span class="cell-name">The Fool</span><span class="fool-note">outside the grid, passing through all of it</span></span></a>`, { cls: 'walk' })}
    <div class="journey">
      ${j.rows.map((r, i) => `<p class="stage" style="--r:${i + 1}"><b>${esc(r.name)}</b><span>${esc(r.gloss)}</span></p>`).join('')}
      ${j.columns.map((c, i) => `<p class="theme" style="--c:${i + 1}"><b>${esc(c.name)}</b><span>${esc(c.gloss)}</span></p>`).join('')}
      ${all.filter(c => c.journey).map(cell).join('')}
    </div>
    <p class="note">This is ${m.system === 'tyson' ? 'Donald Tyson’s order' : 'the standard order'}. <a href="#/settings">Settings</a> has ${m.system === 'tyson' ? 'the standard one' : 'Donald Tyson’s'}. ${esc(j.columnNote)} Only the last stage matches a group from the early card game, and Tyson himself doubts the three sevens. <a href="#/pattern/journey">Where this comes from</a></p>
    <h2>The same cards, sorted by the sky</h2>
    <p>The second pattern gives every trump a Hebrew letter, and through it an element, a planet or a sign.</p>
    ${['mother', 'double', 'single'].map(k => `<h3>${patternLink(m, `${k}s`)}</h3><ul class="pairs">${all.filter(c => c.class === k).map(c => `<li>${cardLink(c)}<span>${partLink(c.kind, c.value)}</span></li>`).join('')}</ul>`).join('')}` };
}

const elementHeads = m => `<thead><tr>${Object.entries(m.elements).map(([el, e]) => `<th scope="col" data-element="${el}"><a href="${partHref('element', el)}">${symbol('element', el)}${el}</a><span>${cap(e.suit)}</span></th>`).join('')}</tr></thead>`;

function numbers(m) {
  const els = Object.keys(m.elements), find = (el, n) => m.cards.find(c => c.element === el && c.number === n && c.suit);
  const cell = c => `<td class="cell ${c.tone ?? 'seed'}"><a href="${cardHref(c.id)}" aria-label="${esc(c.name)}, ${c.tone ? `${esc(c.title)}, ${TONE[c.tone][1].toLowerCase()}` : 'the seed of the suit'}">
    <span class="cell-mark" aria-hidden="true">${c.tone ? TONE[c.tone][0] : '●'}</span>${stamp(c)}<span class="cell-name">${shy(esc(c.title ?? c.keywords[0]))}</span></a></td>`;
  return { title: 'The number cards', section: 'numbers', html: `
    ${head('<h1>The number cards</h1><p>Each row is a number and each column is an element. Tap a card to see its third part, a planet in a sign.</p>', { el: 'Water' })}
    <ul class="key">
      ${Object.values(TONE).map(([s, w]) => `<li class="tone ${w.toLowerCase()}"><span class="cell-mark" aria-hidden="true">${s}</span> ${w}</li>`).join('')}<li class="tone seed"><span class="cell-mark" aria-hidden="true">●</span> Ace, the seed of its suit</li>
    </ul>
    <table class="numbers">
      ${elementHeads(m)}
      ${m.sephiroth.map((s, i) => `<tbody><tr><th scope="rowgroup" colspan="4"><a href="${partHref('sephirah', s.name)}"><b>${i + 1}</b> ${esc(s.gloss)}</a></th></tr><tr>${els.map(el => cell(find(el, i + 1))).join('')}</tr></tbody>`).join('')}
    </table>
    <p class="note">The marks are our reading of the traditional titles, printed in 1912, and of how Portable Magic uses each card. They are not part of the tradition. The Aces have no such title, so they carry no mark.</p>
    <h2>What the grid shows</h2>
    <ul>
      <li><b>The number decides</b> at Two, Four, Five and Six: every Two, Four and Six is favorable, and every Five is difficult.</li>
      <li><b>The element decides</b> at Three: only Swords turns sour.</li>
      <li><b>The decan</b>, a planet in a third of a sign, adds the last part. All five cards ruled by ${partLink('planet', 'Saturn')} are difficult.</li>
    </ul>` };
}

function courts(m) {
  const ranks = RANKS.toReversed();
  return { title: 'The court cards', section: 'browse', html: `
    ${head('<h1>The court cards</h1><p>Each court card is one element acting through another. The rank gives the first and the suit gives the second. In the symbols a king sits before a tall throne, a queen wears a veil, a knight is his horse, and a page has no crown.</p>', { el: 'Fire' })}
    <table class="courts">
      ${elementHeads(m)}
      ${ranks.map(r => `<tbody><tr><th scope="rowgroup" colspan="4"><b>${cap(r)}</b> ${Object.entries(m.elements).find(([, e]) => e.rank === r)[0].toLowerCase()}, acting through each suit</th></tr><tr>${Object.values(m.elements).map(e => {
        const c = m.byId[`${e.suit}-${r}`];
        return `<td class="cell"><a href="${cardHref(c.id)}" aria-label="${esc(c.name)}, ${esc(c.keywords[0])}, ${esc(c.pair)}">${stamp(c)}<span class="cell-name">${shy(esc(c.keywords[0]))}</span><span class="cell-sub">${esc(c.pair)}</span></a></td>`;
      }).join('')}</tr></tbody>`).join('')}
    </table>
    <p class="note">${esc(m.byId['wands-king'].variants[0])}</p>
    <p>${patternLink(m, 'courts')}: where this comes from.</p>` };
}

// The parts of a card as tiles, each with its sign, so the whole reads as a recipe.
const tile = (label, sign, value, gloss, el = '') => `<li${el ? ` data-element="${el}"` : ''}><span class="sign">${sign}</span><small>${label}</small><b>${value}</b><span>${esc(gloss)}</span></li>`;
const stageOf = (m, s) => `${s.gloss}; the ${ORDINAL[m.tables.sephirah[s.value].number]} stage on the tree of life`;
const tiles = xs => `<ul class="recipe">${xs.join('')}</ul>`;
const together = c => `<p class="together"><b>Together:</b> ${esc(c.together)}</p>`;

function recipe(m, c) {
  const [a, b, planet, sign] = c.parts, element = (label, p) => tile(label, symbol('element', p.value), partLink('element', p.value, p.value, false), p.gloss, p.value);
  const number = () => tile('Number', `<span class="sym">${c.number}</span>`, partLink('sephirah', b.value), stageOf(m, b));
  if (c.group === 'number') return `${tiles([element('Element', a), number(), tile('Planet', symbol('planet', planet.value), partLink('planet', planet.value, planet.value, false), planet.gloss), tile(`Sign, ${c.decan.from}° to ${c.decan.to}°`, symbol('sign', sign.value), partLink('sign', sign.value, sign.value, false), sign.gloss, m.signs[sign.value].element)])}
    ${together(c)}
    <p>The planet and sign make up the card’s ${patternLink(m, 'decans', 'decan')}: a third of a sign, with a planet of its own.</p>`;
  if (c.group === 'ace') return tiles([element('Element', a), number()]) + together(c);
  if (c.group === 'court') return `${tiles([element(cap(c.rank), a), element(cap(c.suit), b)])}
    ${together(c)}
    <h3>In the zodiac</h3>
    <p>${c.covers ? `From 20° ${partLink('sign', c.arc.from.sign)} to 20° ${partLink('sign', c.arc.to.sign)}. That covers ${c.covers.map(id => cardLink(m.byId[id])).join(', ')}.` : `A quarter of the sky: ${c.quadrant.map(s => partLink('sign', s)).join(', ')}.`}</p>`;
  const j = m.patterns.find(p => p.id === 'journey'), at = c.journey;
  const sky = [tile(cap(c.kind), symbol(c.kind, c.value), partLink(c.kind, c.value, c.value, false), a.gloss, c.kind === 'element' ? c.value : m.signs[c.value]?.element), tile('Letter', glyph(c.letter), esc(c.letter), `one of the ${LETTERS[c.class]}`)];
  const story = at ? [tile('Theme', dots(at.column, 7), esc(j.columns[at.column - 1].name), j.columns[at.column - 1].gloss), tile(`Stage ${at.row} of 3`, dots(at.row, 3), esc(j.rows[at.row - 1].name), j.rows[at.row - 1].gloss)] : [];
  return tiles([...sky, ...story]) + together(c) + (at ? '' : '<p>The Fool stands outside the three stages and passes through all of them.</p>');
}

const gridOf = c => ({ trump: ['#/trumps', 'See it in the trump grid'], court: ['#/courts', 'See it in the court grid'] }[c.group] ?? ['#/numbers', 'See it in the number grid']);
const sectionOf = c => ({ trump: 'trumps', court: 'browse' }[c.group] ?? 'numbers');

function alike(m, c) {
  if (c.suit) return siblings(Object.values(m.elements).map(e => m.byId[`${e.suit}-${c.rank ?? c.number}`]), c.id, c.rank ? `${cap(c.rank)}s` : PLURAL[c.number], x => `${stamp(x)}<span>${cap(x.suit)}</span>`);
  if (!c.journey) return '';
  const theme = m.patterns.find(p => p.id === 'journey').columns[c.journey.column - 1].name;
  return siblings(m.cards.filter(x => x.id !== c.id && x.journey?.column === c.journey.column), c.id, `Also about ${theme}`, x => `${stamp(x)}<span>${esc(x.name)}</span>`);
}

function card(m, id) {
  const c = Object.hasOwn(m.byId, id) && m.byId[id];
  if (!c) return missing();
  const i = m.cards.indexOf(c), prev = m.cards.at(i - 1), next = m.cards[(i + 1) % m.cards.length], [grid, label] = gridOf(c);
  const patterns = [...new Set([...(c.group === 'trump' ? ['journey'] : []), ...c.parts.map(p => p.pattern)])].map(p => m.patterns.find(x => x.id === p));
  const sub = c.group === 'trump' ? `Trump ${roman(c.number)}` : c.title ? `“${esc(c.title)}”` : c.pair ?? 'The seed of its suit';
  const themes = m.patterns.find(p => p.id === 'journey').columns;
  const ritual = c.group !== 'number' ? '' : m.out?.includes(c.id) ? '<p>This card is in your charm. <a href="#/rituals/ask=out">Change that</a></p>'
    : `<a class="btn" href="#/ritual/happen${m.you && !m.out?.includes(m.you) ? `/you=${m.you}` : ''}/steps=${c.id}/ask=steps">Use this in a ritual</a>`;
  return { title: c.name, section: sectionOf(c), sky: c.sky, html: `
    <div class="head card"><button class="face" type="button" data-prev="${prev.id}" data-next="${next.id}"><img src="cards/${c.id}.webp" width="480" height="823" alt="${esc(cap(c.scene))}."><span class="sr">Enlarge the picture</span></button>
      <div><p class="over">${stamp(c)}<span>${sub}</span></p>
      <h1>${shy(esc(c.name))}</h1>
      <p class="keywords">${esc(c.keywords.join(', '))}</p>${mark(c)}</div>
      ${land(c.element ?? m.signs[c.value]?.element ?? (c.kind === 'element' ? c.value : undefined))}</div>
    <article data-element="${elementOf(c)}">
      <p class="meaning">${esc(c.meaning)}</p>
      <p class="shadow"><b>Harder side:</b> ${esc(c.shadow)}</p>
      <p class="its-symbol"><b>Its symbol:</b> ${esc(c.symbol)}.</p>
      ${c.other ? `<p class="differs">${esc(difference(m, c))} <a href="#/settings">Settings</a></p>` : ''}
      ${c.picture ? `<p class="in-picture"><b>In the picture:</b> ${esc(c.picture.shows)}. Readers who go by it say ${esc(c.picture.read)}.</p>` : ''}
      <div class="to-grid"><a class="btn" href="${grid}">${label}</a>${ritual}</div>
      ${alike(m, c)}
      <h2>Where it comes from</h2>
      ${recipe(m, c)}
      ${c.variants ? `<h3>Where sources differ</h3><ul>${c.variants.map(v => `<li>${esc(v.replace(/\{theme (\d)\}/g, (_, n) => themes[n - 1].name))}</li>`).join('')}</ul>` : ''}
      <h3>The patterns behind it</h3>
      <ul class="behind">${patterns.map(p => `<li>${emblem(p.id)}<div>${patternLink(m, p.id)} ${dates(p)}</div></li>`).join('')}</ul>
    </article>
    <nav class="turn" aria-label="Next and previous card">${turn(prev, 'prev')}${turn(next, 'next')}</nav>` };
}

function part(m, kind, value) {
  const info = partInfo(m, kind, value);
  if (!info) return missing();
  const why = c => reason(c, kind, value);
  const cards = withPart(m, kind, value), by = (h, f) => { const x = cards.filter(f); return x.length ? `<h2>${h}</h2>${list(x, why)}` : ''; };
  const extra = kind === 'element' ? `<p>${cap(info.qualities)}. Suit of ${cap(info.suit)}, ${info.direction} in ritual.</p>${info.other ? `<p class="differs">${others(m) === 'Tyson' ? 'Tyson' : 'The standard set'}: ${info.other}. <a href="#/settings">Settings</a></p>` : ''}`
    : kind === 'sign' ? `<p>${cap(info.mode)} sign of ${partLink('element', info.element)}, ruled by ${(p => `${['Sun', 'Moon'].includes(p) ? 'the ' : ''}${partLink('planet', p)}`)(Object.keys(m.planets).find(p => m.planets[p].domicile.includes(value)))}.</p>`
    : kind === 'sephirah' ? `<p>${esc(info.english)}, the ${ORDINAL[info.number]} of ten stages from source to matter. Sphere: ${partInfo(m, 'planet', info.sphere) ? partLink('planet', info.sphere) : esc(info.sphere)}.</p>`
    : (s => `<p>Rules ${info.domicile.map(d => partLink('sign', d)).join(' and ')}. On the tree of life it belongs to ${partLink('sephirah', s.name, `${NUMBER[m.sephiroth.indexOf(s) + 1]}, ${s.name}`)}.</p>`)(m.sephiroth.find(s => s.sphere === value));
  const el = kind === 'element' ? value : kind === 'sign' ? info.element : undefined;
  return { title: partName(m, kind, value), section: 'browse', html: `
    ${head(`<p class="over"><a href="#/browse">Browse</a> ${{ element: 'Element', sign: 'Sign', planet: 'Planet', sephirah: 'Number' }[kind]}</p>
    <div class="named"><span class="seal"${el ? ` data-element="${el}"` : ''}>${kind === 'sephirah' ? `<span class="sym" aria-hidden="true">${info.number}</span>` : symbol(kind, value)}</span><h1>${esc(partName(m, kind, value))}</h1></div>
    <p class="meaning">${cap(esc(info.gloss))}.</p>`, { el })}${extra}
    ${by('Trumps', c => c.group === 'trump')}${by('Number cards', c => ['ace', 'number'].includes(c.group))}${by('Court cards', c => c.group === 'court')}` };
}

function pattern(m, id) {
  const p = m.patterns.find(x => x.id === id);
  if (!p) return missing();
  const cards = m.cards.filter(c => (id === 'journey' ? c.group === 'trump' : c.parts.some(x => x.pattern === id)));
  return { title: p.name, section: 'browse', html: `
    ${head(`<p class="over"><a href="#/browse">Browse</a> Pattern</p>
    <div class="named"><span class="seal">${emblem(p.id)}</span><h1>${esc(p.name)}</h1></div>
    <p class="meaning">${esc(p.tradition)}</p>`)}
    <p>${dates(p)}</p>
    <dl class="history">
      <dt>In short</dt><dd>${esc(p.short)}</dd>
      <dt>For example</dt><dd>${esc(p.example)}</dd>
      <dt>The rule</dt><dd>${esc(p.rule)}</dd>
      <dt>The older tradition</dt><dd>${esc(p.origin)}</dd>
      <dt>How it reached the tarot</dt><dd>${esc(p.joined)}</dd>
      ${p.caution ? `<dt>Where it doesn’t fit</dt><dd>${esc(p.caution)}</dd>` : ''}
    </dl>
    ${id === 'journey' ? '<p><a href="#/trumps">See the trump grid</a></p>' : ''}${['suits', 'sephiroth', 'decans'].includes(id) ? '<p><a href="#/numbers">See the number grid</a></p>' : ''}${id === 'courts' ? '<p><a href="#/courts">See the court cards</a></p>' : ''}
    <details${cards.length <= 22 ? ' open' : ''}><summary>${cards.length} cards</summary>${list(cards)}</details>
    <h2>Sources</h2>
    <ul>${p.sources.map(s => m.sources[s]).map(s => `<li>${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</li>`).join('')}</ul>` };
}

function settings(m) {
  const on = m.system === 'tyson', trump = (n, l, v) => `${roman(n)}, ${l}, ${v}`;
  const differ = m.cards.filter(c => c.other), here = c => trump(c.number, c.letter, c.value), there = c => trump(c.other.number, c.other.letter, c.other.value);
  const turned = Object.entries(m.elements).filter(([, e]) => e.other);
  return { title: 'Settings', section: 'settings', html: `
    ${head('<h1>Settings</h1>')}
    <label class="switch"><input type="checkbox" id="tyson" role="switch"${on ? ' checked' : ''}><span>Use Tyson’s set</span></label>
    <p>${on ? 'On. The app shows the changes Donald Tyson proposes in the appendix to Portable Magic.' : 'Off. The app shows the standard Golden Dawn set, which most modern decks follow.'} Six trumps and two directions differ. ${on ? 'Rituals follow: you face south, the Aces are laid from there, and the ring of signs turns so that Taurus is in the east.' : 'In rituals you face east, and Aries is in the east of the ring. With Tyson’s set you face south, and Taurus is in the east.'} Everything else stays the same.</p>
    <table class="compare"><thead><tr><th scope="col">Card</th><th scope="col">Standard</th><th scope="col">Tyson</th></tr></thead><tbody>
      ${differ.map(c => `<tr><th scope="row">${cardLink(c)}</th><td>${on ? there(c) : here(c)}</td><td>${on ? here(c) : there(c)}</td></tr>`).join('')}
      ${turned.map(([el, e]) => `<tr><th scope="row">${partLink('element', el)}</th><td>${on ? e.other : e.direction}</td><td>${on ? e.direction : e.other}</td></tr>`).join('')}
    </tbody></table>
    <p class="note">The drawings carry the standard numbers. With Tyson’s set on, four cards say so.</p>
    <h2>Your own card</h2>
    ${m.you ? `<p>In rituals you are the ${esc(m.byId[m.you].name)}. This is kept on this device only.</p><p><button type="button" class="btn" id="forget">Forget it</button></p>` : '<p>None is remembered. A ritual asks for it the first time.</p>'}
    <p><a href="#/rituals/ask=you">${m.you ? 'Pick another card' : 'Pick your card'}</a></p>
    <h2>Cards in a charm</h2>
    <p>${m.out?.length ? `The ${esc(m.out.map(id => m.byId[id].name).join(', ').replace(/, ([^,]*)$/, ' and $1'))} ${m.out.length > 1 ? 'are' : 'is'} out of the deck. This is kept on this device only.` : 'No cards are out.'}</p>
    <p><a href="#/rituals/ask=out">${m.out?.length ? 'Say what’s back' : 'Mark a card as out'}</a></p>` };
}

function about(m) {
  return { title: 'About', section: 'about', html: `
    ${head('<h1>About</h1>')}
    <p>Tarot by Pattern explains the 78 cards through the patterns behind them. It uses the correspondences of the Hermetic Order of the Golden Dawn, a London society founded in 1888, because most modern decks follow them.</p>
    <p>Donald Tyson proposes some changes in the appendix to Portable Magic. ${m.system === 'tyson' ? 'You have them turned on' : 'You can turn them on'} in <a href="#/settings">Settings</a>, which also lists what differs.</p>
    <p>Where writers disagree, it leads with the main text of Tyson’s book and shows other readings as notes.</p>
    <h2>Old and new</h2>
    <p>Many of the traditions are ancient. Joining them to the tarot was mostly the work of the 18th, 19th and 20th centuries, and each pattern gives both dates.</p>
    <h2>This app’s own wording</h2>
    <p>These parts are newly written and are not part of any tradition: the card meanings, the “Together” lines, the theme names in the trump grid, the marks for favorable and difficult, the situations under Browse, and the everyday words that search understands.</p>
    <p>The lines to say in a ritual are old ones put into modern English. <a href="#/rituals/words">Each one and its source</a></p>
    <h2>Rituals</h2>
    <p>The ritual pages follow the method of Portable Magic. The app explains how each layout is worked out and takes no side on whether magic works. A ritual about health goes alongside care, not instead of it.</p>
    <p>The app allows any layout the rules allow. Where a choice goes against the book’s advice, such as a difficult card on a person, it says so and offers a gentler way. The app differs from the book in three places: it ranks the places for the planets, it doesn’t repeat the book’s ideas for changing someone’s mind without their knowing, and it stops at three steps, where the book says both three and more.</p>
    <p>In the standard set the layouts are the book’s own. In Tyson’s set, facing south and the quarters of four signs (Taurus east, Leo south, Scorpio west, Aquarius north) are his statements. The book lays out no ritual in that set, so the order the cards go down is worked out by this app.</p>
    <h2>Credits</h2>
    <p>The idea for this app came from reading Donald Tyson’s Portable Magic (Llewellyn, 2006). The app isn’t connected with the author or publisher.</p>
    <h2>The pictures</h2>
    <p>Pamela Colman Smith drew them for the deck that William Rider &amp; Son published in London in 1909, and they are in the public domain.</p>
    <p>The scans come from the <a href="${SCANS}" rel="noopener">TarotCards</a> collection on GitHub. They are cleaned scans of the 1909 or 1910 printing, originally from Wikimedia Commons, as that collection states. We checked all 78 by eye and found nothing that contradicts it, but we haven’t traced the scans back ourselves.</p>
    <h2>The symbols</h2>
    <p>Where a drawing would be too small to read, the app shows a symbol made for it. Each keeps the one or two things its drawing is known by, on the same color of sky. A number card has as many wands, cups, swords or coins as its number. Every card’s page shows the symbol and the drawing together, and says what the symbol is.</p>
    <h2>Privacy</h2>
    <p>The app has no account and no tracking. It remembers three things, on your device only: which set you use, your own card for rituals if you pick one, and the cards you say are in a charm. Settings can clear the last two. A ritual’s choices live in its address and nowhere else. A birth date is used once, on your device, to work out seven signs. The address gets the signs and not the date.</p>` };
}

const missing = () => ({ title: 'Page not found', html: head('<h1>Page not found</h1><p>That address doesn’t match a card or a pattern. <a href="#/">Pick a card</a></p>') });

export function render(m, hash) {
  let path;
  try { path = hash.replace(/^#?\/?/, '').split('/').map(decodeURIComponent); } catch { return missing(); }
  const [page, ...rest] = path, pages = { '': x => pick(x), pick, trumps, numbers, courts, browse, topic, search: searchPage, settings, about, card, part, pattern, rituals, ritual };
  return (Object.hasOwn(pages, page) && pages[page](m, ...rest)) || missing();
}
export const searchHash = text => `#/search${text ? `/${enc(text)}` : ''}`;
