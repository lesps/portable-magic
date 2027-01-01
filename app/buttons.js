import { esc, cap, symbol, partHref, cardHref, stamp, NUMBER, RANKS } from './html.js';

// Tappable pieces that work on their own, so another page can use them with its own set of cards and its own addresses.
export const link = (href, body, { cls = '', on = false, el = '', replace = false, label = '', you = '', out = '', back = '' } = {}) =>
  `<a class="btn ${cls}" href="${href}"${on ? ' aria-current="true"' : ''}${you ? ` data-you="${you}"` : ''}${out ? ` data-out="${out}"` : ''}${back ? ` data-back="${back}"` : ''}${el ? ` data-element="${el}"` : ''}${replace ? ' data-replace' : ''}${label ? ` aria-label="${esc(label)}"` : ''}>${body}</a>`;
export const off = (body, why, cls) => `<span class="btn off ${cls}">${body}<small>${esc(why)}</small></span>`;

// Suit and rank in either order: the first tap marks a choice, the second leads to the card.
// `mark` makes the second tap mark the card as out, on the same page. `allow` limits the cards offered, `taken` gives a reason a card can't be chosen, `base` and `to` give the addresses.
export function cardPicker(m, { suit, rank, allow = () => true, taken = () => '', base = '#/pick/', to = cardHref, mark = false } = {}) {
  const ranks = [...NUMBER.keys()].slice(1).map(String).concat(RANKS);
  const id = (s, r) => `${s}-${r}`, open = (s, r) => m.byId[id(s, r)] && allow(m.byId[id(s, r)]);
  const suits = Object.entries(m.elements).map(([el, e]) => {
    const body = `${stamp(m.byId[`${e.suit}-${rank ?? 1}`])}<span>${symbol('element', el)}${cap(e.suit)}</span>`, opts = { cls: 'suit', el, on: suit === e.suit };
    if (rank && !open(e.suit, rank)) return '';
    const why = rank && taken(m.byId[id(e.suit, rank)]);
    return why ? off(body, why, 'suit') : link(rank ? to(id(e.suit, rank)) : `${base}${e.suit}`, body, { ...opts, replace: Boolean(suit) || mark, out: mark && rank ? id(e.suit, rank) : '' });
  });
  const cell = r => {
    if (suit ? !open(suit, r) : !Object.values(m.elements).some(e => open(e.suit, r))) return '';
    const body = `${suit ? stamp(m.byId[id(suit, r)]) : ''}<span>${r === '1' ? 'Ace' : cap(r)}</span>`, why = suit && taken(m.byId[id(suit, r)]);
    return why ? off(body, why, 'rank drawn-on') : link(suit ? to(id(suit, r)) : `${base}${r}`, body, { cls: suit ? 'rank drawn-on' : 'rank', on: rank === r, replace: Boolean(rank) || (mark && Boolean(suit)), out: mark && suit ? id(suit, r) : '', label: suit ? m.byId[id(suit, r)].name : '' });
  };
  return `<div class="picker">
    <div class="row-of four">${suits.join('')}</div>
    <div class="row-of five">${ranks.slice(0, 10).map(cell).join('')}</div>
    <div class="row-of four">${ranks.slice(10).map(cell).join('')}</div>
  </div>`;
}

// Elements across, cardinal to mutable down, with the numbers each row holds: the same columns as the number grid, and the decan rule in one look.
// `note` can add a word to each sign, such as how well a planet does there.
export function signGrid(m, { to = s => partHref('sign', s), note = () => '' } = {}) {
  const els = Object.keys(m.elements), modes = ['cardinal', 'fixed', 'mutable'], span = ['2 to 4', '5 to 7', '8 to 10'];
  const sign = (el, mode) => Object.keys(m.signs).find(s => m.signs[s].element === el && m.signs[s].mode === mode);
  return `<table class="signs">
    <thead><tr><td></td>${els.map(el => `<th scope="col" data-element="${el}">${symbol('element', el)}${el}</th>`).join('')}</tr></thead>
    <tbody>${modes.map((mode, i) => `<tr><th scope="row">${cap(mode)}<span>${span[i]}</span></th>${els.map(el => {
      const s = sign(el, mode), n = note(s);
      return `<td>${link(to(s), `${symbol('sign', s)}<span>${s}</span>${n ? `<small>${esc(n)}</small>` : ''}`, { cls: 'tall', el })}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
}

export const planetButtons = (m, { to = p => partHref('planet', p), chosen = [] } = {}) =>
  `<div class="row-of four">${Object.keys(m.planets).map(p => link(to(p), `${symbol('planet', p)}<span>${p}</span>`, { cls: 'tall', on: chosen.includes(p) })).join('')}</div>`;

export const elementButtons = m => `<div class="row-of four">${Object.keys(m.elements).map(el => link(partHref('element', el), `${symbol('element', el)}<span>${el}</span>`, { cls: 'tall', el })).join('')}</div>`;
export const numberButtons = m => `<div class="row-of five">${m.sephiroth.map((s, i) => link(partHref('sephirah', s.name), i + 1, { label: `${NUMBER[i + 1]}, ${s.name}` })).join('')}</div>`;

// What a question is about, by suit. The suit's cards then answer it.
export const AREAS = { wands: 'Courage, drive and standing', cups: 'Love, friends and enjoyment', swords: 'Peace, health and learning', pentacles: 'Work, money and home' };
const SHORT = { wands: 'Courage', cups: 'Love', swords: 'Peace', pentacles: 'Work' };
// Once an area is open (`on`), the four shrink to one row, so what is in it shows right below.
export const areaButtons = (m, { to = suit => `#/topic/${suit}`, words = AREAS, short = SHORT, on = '', replace = false } = {}) => `<div class="areas${on ? ' row-of four' : ''}">${Object.entries(m.elements).map(([el, e]) => link(to(e.suit), `${symbol('element', el)}<span>${(on ? short : words)[e.suit]}</span>`, { cls: on ? 'tall' : 'wide', el, on: on === e.suit, replace, label: on ? words[e.suit].replace(/<[^>]+>/g, '') : '' })).join('')}</div>`;

export const siblings = (cards, current, label, name) => `<nav class="siblings" aria-label="${esc(label)}"><b>${esc(label)}</b><div class="row-of ${cards.length === 4 ? 'four' : 'three'}">${cards.map(c =>
  link(cardHref(c.id), name(c), { el: c.element ?? '', on: c.id === current })).join('')}</div></nav>`;
