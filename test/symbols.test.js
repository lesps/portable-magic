// The small symbols: one drawing for each card, which has to be right before it can be pretty.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';
import { drawing, INK, GROUND } from '../app/symbols.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/tarot.json')), m = model(data), tyson = model(data, 'tyson');
const OBJECT = { wands: 'wand', cups: 'cup', swords: 'sword', pentacles: 'coin' };
const count = (svg, what) => svg.split(`<g class="${what}"`).length - 1;

test('every card has a symbol of its own', () => {
  const all = data.cards.map(c => drawing(c.id));
  assert.ok(all.every(s => s.length > 100));
  assert.equal(new Set(all).size, 78);
  assert.throws(() => drawing('nope'));
});

test('a number card shows exactly as many of its suit as its number, and nothing of another suit', () => {
  for (const c of data.cards.filter(x => x.suit && x.number)) for (const [suit, what] of Object.entries(OBJECT)) assert.equal(count(drawing(c.id), what), suit === c.suit ? c.number : 0, `${c.id}: ${what}`);
});

test('a court card shows its rank and one object of its suit', () => {
  for (const c of data.cards.filter(x => x.rank)) {
    for (const [suit, what] of Object.entries(OBJECT)) assert.equal(count(drawing(c.id), what), suit === c.suit ? 1 : 0, `${c.id}: ${what}`);
    for (const r of ['page', 'knight', 'queen', 'king']) assert.equal(count(drawing(c.id), r), r === c.rank ? 1 : 0, `${c.id}: ${r}`);
  }
});

test('no symbol holds a number or a letter, so each is right in both sets', () => {
  for (const c of data.cards) assert.doesNotMatch(drawing(c.id), /<text|>[^<\s]/, c.id);
  for (const c of tyson.cards) assert.ok(drawing(c.id));
});

test('symbols use only the named inks, which are the ones in style.css by day', () => {
  const css = read('style.css'), inks = new Set(Object.values(INK));
  for (const c of data.cards) for (const [hex] of drawing(c.id).matchAll(/#[0-9a-f]{3,8}/gi)) assert.ok(inks.has(hex), `${c.id} ${hex}`);
  for (const [name, hex] of Object.entries(INK)) { const day = css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`)); if (day) assert.equal(day[1], hex, name); }
});

test('every symbol is explained in words, by what it takes from the drawing', () => {
  const said = data.cards.map(c => c.symbol);
  assert.ok(said.every(s => s?.length > 10 && !s.endsWith('.')));
  assert.equal(new Set(said).size, 78);
  assert.equal(m.byId['swords-3'].symbol, 'Three swords through a heart');
});

const SMALL = ['#/', '#/pick/cups', '#/pick/7', '#/trumps', '#/numbers', '#/courts', '#/topic/cups', '#/search/love', '#/part/planet/Saturn', '#/pattern/suits', '#/card/swords-3', '#/card/moon', '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3', '#/ritual/happen/you=wands-queen/ask=steps/suit=cups', '#/rituals/you=wands-queen'];
const stamps = html => [...html.matchAll(/data-card="([\w-]+)"/g)].map(x => x[1]);

test('small views show symbols, and no drawing is shown too small to read', () => {
  for (const h of SMALL) {
    const { html } = render(m, h);
    if (h !== '#/') assert.ok(stamps(html).length, h);
    assert.ok(stamps(html).every(id => m.byId[id]), h);
    assert.doesNotMatch(html, /cards\/small/, h);
  }
  assert.equal(new Set(stamps(render(m, '#/trumps').html)).size, 22);
  assert.equal(new Set(stamps(render(m, '#/numbers').html)).size, 40);
  assert.equal(new Set(stamps(render(m, '#/courts').html)).size, 16);
});

test('a symbol never stands in for a name: screen readers skip it and get the name beside it', () => {
  for (const h of SMALL) for (const [svg] of render(m, h).html.matchAll(/<svg viewBox="0 0 48[^>]*>/g)) assert.match(svg, /aria-hidden="true"/, h);
  const { html } = render(m, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3');
  for (const [a, label] of html.matchAll(/<a class="laid[^>]*aria-label="([^"]+)"/g)) assert.ok(data.cards.some(c => c.name === label), a);
});

test('a card page shows the symbol beside the drawing and says what it takes from it', () => {
  for (const c of data.cards) {
    const { html } = render(m, `#/card/${c.id}`), top = html.slice(0, html.indexOf('<article'));
    assert.ok(top.includes(`src="cards/${c.id}.webp"`) && stamps(top).join() === c.id, c.id);
    assert.ok(html.includes('<b>Its symbol:</b>') && html.includes(c.symbol.replace(/'/g, '&#39;')), c.id);
  }
});

test('on the table each card carries a small sign on top: its number, or what it stands for in the set being shown', () => {
  const sign = (model, id) => render(model, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3').html.match(new RegExp(`data-card="${id}"[^]*?class="index[^>]*>([^<]*)<`))?.[1].replace('\uFE0E', '');
  assert.equal(sign(m, 'pentacles-3'), '3');
  assert.equal(sign(m, 'emperor'), '♈');
  assert.equal(sign(m, 'chariot'), '♋');
  assert.equal(sign(tyson, 'temperance'), '♋');
});

test('tapping a card on the table shows its drawing next to the reason', () => {
  const { html } = render(m, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3/why=emperor');
  assert.match(html.slice(html.indexOf('class="reason"')), /cards\/small\/emperor\.webp/);
});

test('choosing a person shows the drawing and the symbol together', () => {
  const { html } = render(m, '#/rituals/ask=you/suit=cups');
  for (const r of ['king', 'queen', 'knight', 'page']) assert.ok(html.includes(`cards/small/cups-${r}.webp`) && stamps(html).includes(`cups-${r}`), r);
});

test('each symbol lies on the sky of its drawing', () => {
  for (const c of data.cards) assert.ok(GROUND[c.sky], c.id);
  assert.match(render(m, '#/card/tower').html, new RegExp(`data-card="tower" style="background:${GROUND.black}`));
});

test('the line of a symbol, or its light parts on a black sky, stands out from the ground', () => {
  const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)).reduce((t, c, i) => t + c * [.2126, .7152, .0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const [sky, hex] of Object.entries(GROUND)) assert.ok(contrast(hex, sky === 'black' ? INK.stone : INK.line) >= 4.5, sky);
});
