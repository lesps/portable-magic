import { search, withPart, partInfo, roman } from './model.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const enc = encodeURIComponent;
const SCANS = 'https://github.com/mixvlad/TarotCards';
// Soft hyphens for the long words that would otherwise break badly in a narrow grid cell.
const BREAKS = ['Domin-ion', 'Estab-lished', 'Abun-dance', 'Harmo-nious', 'Per-fected', 'Illu-sionary', 'Unful-filled', 'Oppres-sion', 'Swift-ness', 'Short-ened', 'Aban-doned', 'Pru-dence', 'Happi-ness', 'Re-stored', 'Un-stable', 'Hiero-phant', 'Judge-ment', 'Temper-ance', 'oppor-tunity'];
const shy = s => BREAKS.reduce((t, b) => t.replace(b.replace('-', ''), b.replace('-', '\u00AD')), s);
const cap = s => s[0].toUpperCase() + s.slice(1);
const NUMBER = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const TONE = { favorable: ['▲', 'Favorable'], mixed: ['◆', 'Mixed'], difficult: ['▼', 'Difficult'] };
const RANKS = ['king', 'queen', 'knight', 'page'];
const V = '\uFE0E'; // text style, so phones don't turn the symbols into emoji
const SYMBOL = { Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋', Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏', Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓', Saturn: '♄', Jupiter: '♃', Mars: '♂', Sun: '☉', Venus: '♀', Mercury: '☿', Moon: '☽' };
const TRIANGLE = { Fire: 'M8 2 14 13H2Z', Air: 'M8 2 14 13H2ZM4 9.5H12', Water: 'M8 14 2 3H14Z', Earth: 'M8 14 2 3H14ZM4 6.5H12' };

const symbol = (kind, value) => kind === 'element' ? `<svg class="sym" viewBox="0 0 16 16" aria-hidden="true"><path d="${TRIANGLE[value]}"/></svg>`
  : SYMBOL[value] ? `<span class="sym" aria-hidden="true">${SYMBOL[value]}${V}</span>` : '';
const cardLink = (c, cls = '') => `<a class="${cls}" href="#/card/${c.id}">${esc(c.name)}</a>`;
const partHref = (kind, value) => `#/part/${kind}/${enc(value)}`;
const partLink = (kind, value, label = value) => `<a href="${partHref(kind, value)}">${symbol(kind, value)}${esc(label)}</a>`;
const patternLink = (m, id, label = m.patterns.find(p => p.id === id).name) => `<a href="#/pattern/${id}">${esc(label)}</a>`;
const partName = (m, kind, value) => (kind === 'sephirah' ? `${NUMBER[m.tables.sephirah[value].number]}, ${value}` : value);
const mark = c => (c.tone ? `<span class="tone ${c.tone}"><span aria-hidden="true">${TONE[c.tone][0]}</span> ${TONE[c.tone][1]}</span>` : '');
const elementOf = c => c.element ?? (c.kind === 'element' ? c.value : '');

const row = c => `<li><a class="row" data-element="${elementOf(c)}" href="#/card/${c.id}"><span class="row-name">${esc(c.name)}</span><span class="row-words">${esc(c.keywords.join(', '))}</span></a></li>`;
const list = cards => `<ul class="rows">${cards.map(row).join('')}</ul>`;

export function results(m, text) {
  const { parts, cards } = search(m, text);
  if (!parts.length && !cards.length) return `<p class="empty">Nothing matches “${esc(text)}”. Try a card, a keyword such as grief, or a planet, sign or element.</p>`;
  return (parts.length ? `<p class="chips">${parts.map(p => `<a class="chip" href="${partHref(p.kind, p.value)}">${symbol(p.kind, p.value)}Every card with ${esc(p.value)}</a>`).join('')}</p>` : '')
    + (cards.length ? list(cards) : '');
}

function home(m) {
  return { title: 'Tarot by Pattern', html: `
    <section class="doors" aria-label="Browse">
      <a class="door" href="#/trumps"><b>Trumps</b><span>The Fool’s Journey: 21 cards in three rows of seven</span></a>
      <a class="door" href="#/numbers"><b>Numbers</b><span>Four elements across, one to ten down</span></a>
      <a class="door" href="#/courts"><b>Courts</b><span>Sixteen people, made from two elements each</span></a>
    </section>
    <h2>The eight patterns</h2>
    <p>Each group of cards follows a pattern borrowed from an older tradition. Learn the pattern and you can work out the cards.</p>
    <ul class="patterns">${m.patterns.map(p => `<li><a href="#/pattern/${p.id}">${esc(p.name)}</a><span>${esc(p.tradition)}</span></li>`).join('')}</ul>` };
}

function trumps(m) {
  const j = m.patterns.find(p => p.id === 'journey'), standard = m.system !== 'tyson';
  const cell = c => `<a class="cell" style="--r:${c.journey.row};--c:${c.journey.column}" href="#/card/${c.id}"><span class="num">${roman(c.number)}</span><span class="cell-name">${shy(esc(c.name.replace(/^The /, '')))}</span></a>`;
  const ordered = m.cards.filter(c => c.journey).sort((a, b) => a.number - b.number);
  return { title: 'The trumps', html: `
    <h1>The trumps</h1>
    <p>The Fool walks through the other 21 cards in three stages of seven. Cards that share a column answer one another.</p>
    <a class="fool" href="#/card/fool"><span class="num">0</span><span class="cell-name">The Fool</span><span class="fool-note">outside the grid, passing through all of it</span></a>
    <div class="journey${standard ? '' : ' plain'}">
      ${j.rows.map((r, i) => `<p class="stage" style="--r:${i + 1}"><b>${esc(r.name)}</b><span>${esc(r.gloss)}</span></p>`).join('')}
      ${standard ? j.columns.map((c, i) => `<p class="theme" style="--c:${i + 1}"><b>${esc(c.name)}</b><span>${esc(c.gloss)}</span></p>`).join('') : ''}
      ${ordered.map(cell).join('')}
    </div>
    <p class="note">${standard ? esc(j.columnNote) : 'The column names describe the standard order, so they are hidden while Tyson’s order is on.'} Only the last row matches a group from the early card game, and Tyson himself doubts the three sevens. <a href="#/pattern/journey">Where this comes from</a></p>
    <h2>The same cards, sorted by the sky</h2>
    <p>The second pattern gives every trump a Hebrew letter, and through it an element, a planet or a sign.</p>
    ${['mother', 'double', 'single'].map(k => {
      const cards = ordered.concat(m.byId.fool).filter(c => c.class === k).sort((a, b) => a.number - b.number);
      return `<h3>${patternLink(m, `${k}s`)}</h3><ul class="pairs">${cards.map(c => `<li>${cardLink(c)}<span>${partLink(c.kind, c.value)}</span></li>`).join('')}</ul>`;
    }).join('')}` };
}

function numbers(m) {
  const els = Object.entries(m.elements), find = (el, n) => m.cards.find(c => c.element === el && c.number === n && c.suit);
  const cell = c => `<td class="cell ${c.tone ?? 'seed'}"><a href="#/card/${c.id}" aria-label="${esc(c.name)}, ${c.tone ? `${esc(c.title)}, ${TONE[c.tone][1].toLowerCase()}` : 'the seed of the suit'}">
    <span class="cell-mark" aria-hidden="true">${c.tone ? TONE[c.tone][0] : '●'}</span><span class="cell-name">${shy(esc(c.title ?? c.keywords[0]))}</span></a></td>`;
  return { title: 'The number cards', html: `
    <h1>The number cards</h1>
    <p>Element, number and decan together make each card. This grid shows the first two: read down for what the number does, and across for what the element changes.</p>
    <ul class="key">
      ${Object.values(TONE).map(([s, w]) => `<li class="tone ${w.toLowerCase()}"><span aria-hidden="true">${s}</span> ${w}</li>`).join('')}<li class="tone"><span aria-hidden="true">●</span> Seed, not marked</li>
    </ul>
    <div class="scroll"><table class="numbers">
      <thead><tr><td></td>${els.map(([el, e]) => `<th scope="col" data-element="${el}"><a href="${partHref('element', el)}">${symbol('element', el)}${el}</a><span>${cap(e.suit)}</span></th>`).join('')}</tr></thead>
      <tbody>${m.sephiroth.map((s, i) => `<tr><th scope="row"><a href="${partHref('sephirah', s.name)}" aria-label="${NUMBER[i + 1]}, ${s.name}">${i + 1}</a><span>${esc(s.gloss)}</span></th>${els.map(([el]) => cell(find(el, i + 1))).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="note">The marks are our reading of the traditional titles, printed in 1912, and of how Portable Magic uses each card. They are not part of the tradition. The Aces have no such title, so they carry no mark.</p>
    <h2>What the grid shows</h2>
    <ul>
      <li><b>The number decides</b> at Two, Four, Five and Six: every Two, Four and Six is favorable, and every Five is difficult.</li>
      <li><b>The element decides</b> at Three: only Swords turns sour.</li>
      <li><b>The decan</b>, a planet in a sign, adds the third part. All five cards ruled by ${partLink('planet', 'Saturn')} are difficult.</li>
    </ul>` };
}

function courts(m) {
  return { title: 'The court cards', html: `
    <h1>The court cards</h1>
    <p>Each court card is one element acting through another. The rank gives the first and the suit gives the second.</p>
    <div class="scroll"><table class="courts">
      <thead><tr><td></td>${Object.entries(m.elements).map(([el, e]) => `<th scope="col" data-element="${el}"><a href="${partHref('element', el)}">${symbol('element', el)}${el}</a><span>${cap(e.suit)}</span></th>`).join('')}</tr></thead>
      <tbody>${RANKS.map(r => `<tr><th scope="row">${cap(r)}<span>${Object.entries(m.elements).find(([, e]) => e.rank === r)[0]}</span></th>${Object.values(m.elements).map(e => {
        const c = m.byId[`${e.suit}-${r}`];
        return `<td class="cell"><a href="#/card/${c.id}" aria-label="${esc(c.name)}"><span class="cell-name">${esc(c.pair)}</span><span class="cell-sub">${esc(c.keywords[0])}</span></a></td>`;
      }).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="note">${esc(m.byId['wands-king'].variants[0])}</p>
    <p>${patternLink(m, 'courts')}: where this comes from.</p>` };
}

const factRow = (label, value, gloss) => `<tr><th scope="row">${label}</th><td>${value}</td><td>${esc(gloss)}</td></tr>`;

function recipe(m, c) {
  const [a, b, planet, sign] = c.parts;
  if (c.group === 'number') return `
    <table class="facts"><tbody>${factRow('Element', partLink('element', a.value), a.gloss)}${factRow('Number', partLink('sephirah', b.value, `${c.number}, ${b.value}`), b.gloss)}${factRow('Planet', partLink('planet', planet.value), planet.gloss)}${factRow('Sign', partLink('sign', sign.value, `${sign.value}, ${c.decan.from}° to ${c.decan.to}°`), sign.gloss)}</tbody></table>
    <p>The planet and sign together are the card’s ${patternLink(m, 'decans', 'decan')}, a third of a sign.</p>`;
  if (c.group === 'ace') return `<table class="facts"><tbody>${factRow('Element', partLink('element', a.value), a.gloss)}${factRow('Number', partLink('sephirah', b.value, `1, ${b.value}`), b.gloss)}</tbody></table>`;
  if (c.group === 'court') return `
    <table class="facts"><tbody>${factRow(cap(c.rank), partLink('element', a.value), a.gloss)}${factRow(cap(c.suit), partLink('element', b.value), b.gloss)}</tbody></table>
    <h3>In the zodiac</h3>
    <p>${c.covers ? `From 20° ${partLink('sign', c.arc.from.sign)} to 20° ${partLink('sign', c.arc.to.sign)}. That covers ${c.covers.map(id => cardLink(m.byId[id])).join(', ')}.` : `A quarter of the sky: ${c.quadrant.map(s => partLink('sign', s)).join(', ')}.`}</p>`;
  const j = m.patterns.find(p => p.id === 'journey'), at = c.journey;
  const peers = (k, v) => m.cards.filter(x => x.journey?.[k] === v && x.id !== c.id).sort((x, y) => x.number - y.number).map(x => cardLink(x)).join(', ');
  const place = !at ? `<p>The Fool stands outside the three rows and passes through all of them. <a href="#/trumps">See the grid</a></p>` : `
    <table class="facts"><tbody>
      ${factRow('Stage', `${at.row} of 3: ${esc(j.rows[at.row - 1].name)}`, j.rows[at.row - 1].gloss)}
      ${m.system === 'tyson' ? '' : factRow('Column', esc(j.columns[at.column - 1].name), j.columns[at.column - 1].gloss)}
    </tbody></table>
    <p>Same column: ${peers('column', at.column)}. <a href="#/trumps">See the grid</a></p>`;
  return `<table class="facts"><tbody>${factRow(cap(c.kind), partLink(c.kind, c.value), a.gloss)}${factRow('Letter', esc(c.letter), `one of the ${{ mother: 'three Mother', double: 'seven Double', single: 'twelve Single' }[c.class]} letters`)}</tbody></table>
    <h3>In the Fool’s Journey</h3>${place}`;
}

function card(m, id) {
  const c = Object.hasOwn(m.byId, id) && m.byId[id];
  if (!c) return missing();
  const i = m.cards.indexOf(c), prev = m.cards.at(i - 1), next = m.cards[(i + 1) % m.cards.length];
  const patterns = [...new Set([...(c.group === 'trump' ? ['journey'] : []), ...c.parts.map(p => p.pattern)])];
  const sub = c.group === 'trump' ? `Trump ${roman(c.number)}` : c.title ? `“${esc(c.title)}”` : c.pair ?? 'Seed of the suit';
  return { title: c.name, html: `
    <article data-element="${elementOf(c)}">
      <img class="face" src="cards/${c.id}.webp" width="480" height="823" alt="${esc(cap(c.scene))}.">
      <p class="over">${sub} ${mark(c)}</p>
      <h1>${esc(c.name)}</h1>
      <p class="keywords">${esc(c.keywords.join(', '))}</p>
      <p class="meaning">${esc(c.meaning)}</p>
      <p class="shadow"><b>Harder side:</b> ${esc(c.shadow)}</p>
      <h2>Where it comes from</h2>
      ${recipe(m, c)}
      ${c.variants ? `<h3>Where sources differ</h3><ul>${c.variants.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}
      <p class="behind">Patterns: ${patterns.map(p => patternLink(m, p)).join(', ')}</p>
    </article>
    <nav class="turn" aria-label="Next and previous card">${cardLink(prev, 'prev')}${cardLink(next, 'next')}</nav>` };
}

function part(m, kind, value) {
  const info = partInfo(m, kind, value);
  if (!info) return missing();
  const cards = withPart(m, kind, value), by = (h, f) => { const x = cards.filter(f); return x.length ? `<h2>${h}</h2>${list(x)}` : ''; };
  const extra = kind === 'element' ? `<p>${cap(info.qualities)}. Suit of ${cap(info.suit)}, ${info.direction} in ritual.</p>`
    : kind === 'sign' ? `<p>${cap(info.mode)} sign of ${partLink('element', info.element)}, ruled by ${partLink('planet', Object.keys(m.planets).find(p => m.planets[p].domicile.includes(value)))}.</p>`
    : kind === 'sephirah' ? `<p>${esc(info.english)}, the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][info.number - 1]} of ten stages from source to matter. Sphere: ${partInfo(m, 'planet', info.sphere) ? partLink('planet', info.sphere) : esc(info.sphere)}.</p>`
    : (s => `<p>Rules ${info.domicile.map(d => partLink('sign', d)).join(' and ')}. On the tree of life it belongs to ${partLink('sephirah', s.name, `${NUMBER[m.sephiroth.indexOf(s) + 1]}, ${s.name}`)}.</p>`)(m.sephiroth.find(s => s.sphere === value));
  return { title: partName(m, kind, value), html: `
    <p class="over">${{ element: 'Element', sign: 'Sign', planet: 'Planet', sephirah: 'Number' }[kind]}</p>
    <h1>${symbol(kind, value)}${esc(partName(m, kind, value))}</h1>
    <p class="meaning">${cap(esc(info.gloss))}.</p>${extra}
    ${by('Trumps', c => c.group === 'trump')}${by('Number cards', c => ['ace', 'number'].includes(c.group))}${by('Court cards', c => c.group === 'court')}` };
}

function pattern(m, id) {
  const p = m.patterns.find(x => x.id === id);
  if (!p) return missing();
  const cards = m.cards.filter(c => (id === 'journey' ? c.group === 'trump' : c.parts.some(x => x.pattern === id)));
  return { title: p.name, html: `
    <p class="over">Pattern</p>
    <h1>${esc(p.name)}</h1>
    <p class="meaning">${esc(p.tradition)}</p>
    <dl class="history">
      <dt>The older tradition</dt><dd>${esc(p.origin)}</dd>
      <dt>How it reached the tarot</dt><dd>${esc(p.joined)}</dd>
      <dt>The rule</dt><dd>${esc(p.rule)}</dd>
      ${p.caution ? `<dt>Where it doesn’t fit</dt><dd>${esc(p.caution)}</dd>` : ''}
    </dl>
    ${id === 'journey' ? '<p><a href="#/trumps">See the grid</a></p>' : ''}${['suits', 'sephiroth', 'decans'].includes(id) ? '<p><a href="#/numbers">See the number grid</a></p>' : ''}${id === 'courts' ? '<p><a href="#/courts">See the court cards</a></p>' : ''}
    <h2>Sources</h2>
    <ul>${p.sources.map(s => m.sources[s]).map(s => `<li>${s.url ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</li>`).join('')}</ul>
    <details><summary>${cards.length} cards</summary>${list(cards)}</details>` };
}

function about(m) {
  return { title: 'About', html: `
    <h1>About</h1>
    <p>Tarot by Pattern explains the 78 cards through the patterns behind them. It uses the correspondences of the Hermetic Order of the Golden Dawn, a London society founded in 1888, because most modern decks follow them.</p>
    <p>Where writers disagree, it leads with the main text of Donald Tyson’s Portable Magic and shows other readings as notes.</p>
    <h2>Old and new</h2>
    <p>Many of the traditions are ancient. Joining them to the tarot was mostly the work of the 18th, 19th and 20th centuries, and each pattern page gives both dates.</p>
    <h2>Tyson’s changes</h2>
    <p>Donald Tyson proposes his own changes in the appendix to Portable Magic. The switch at the top of the page applies them: six trumps change place, planet or sign, and Swords and Pentacles trade directions.</p>
    <h2>Credits</h2>
    <p>The idea for this app came from reading Donald Tyson’s Portable Magic (Llewellyn, 2006). The app isn’t connected with the author or publisher. All card meanings here are newly written.</p>
    <h2>The pictures</h2>
    <p>Pamela Colman Smith drew them for the deck that William Rider &amp; Son published in London in 1909, and they are in the public domain.</p>
    <p>The scans come from the <a href="${SCANS}" rel="noopener">TarotCards</a> collection on GitHub. They are cleaned scans of the 1909 or 1910 printing, originally from Wikimedia Commons, as that collection states. We checked all 78 by eye and found nothing that contradicts it, but we haven’t traced the scans back ourselves.</p>
    <h2>Privacy</h2>
    <p>The app has no account and no tracking. It remembers one thing, on your device only: whether Tyson’s changes are switched on.</p>` };
}

const missing = () => ({ title: 'Page not found', html: '<h1>Page not found</h1><p>That address doesn’t match a card or a pattern. <a href="#/">Back to search</a></p>' });

export function render(m, hash) {
  let path;
  try { path = hash.replace(/^#?\/?/, '').split('/').map(decodeURIComponent); } catch { return missing(); }
  const [page, a, b] = path, pages = { '': home, trumps, numbers, courts, about, card, part, pattern };
  return Object.hasOwn(pages, page) ? pages[page](m, a, b) : missing();
}
