// The look: six skies from the drawings, readable on each of them, and a horizon under every heading.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/tarot.json')), m = model(data), css = read('style.css');
const SKIES = ['yellow', 'blue', 'grey', 'slate', 'black', 'red'];
const block = sel => css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)));
const dark = css.slice(css.indexOf('@media (prefers-color-scheme: dark)'));
const vars = text => Object.fromEntries([...text.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map(x => [x[1], x[2]]));
const light = vars(block(':root {')), night = { ...light, ...vars(dark.slice(0, dark.indexOf('\n}'))) };
const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)).reduce((t, c, i) => t + c * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

test('every card has the sky of its drawing, and its page is set under it', () => {
  for (const c of data.cards) { assert.ok(SKIES.includes(c.sky), c.id); assert.equal(render(m, `#/card/${c.id}`).sky, c.sky); }
  assert.deepEqual([...new Set(data.cards.map(c => c.sky))].sort(), SKIES.toSorted());
  assert.deepEqual(['tower', 'emperor', 'fool', 'hermit', 'star', 'swords-3'].map(id => m.byId[id].sky), ['black', 'red', 'yellow', 'slate', 'blue', 'grey']);
});

test('words can be read on every sky, by day and by night', () => {
  for (const [name, v] of [['day', light], ['night', night]]) {
    for (const s of SKIES) assert.ok(contrast(v[s], v[s === 'black' ? 'on-black' : 'on-sky']) >= 4.5, `${name} ${s} ${contrast(v[s], v[s === 'black' ? 'on-black' : 'on-sky'])}`);
    for (const bg of ['paper', 'sheet']) for (const ink of ['ink', 'soft', 'link']) assert.ok(contrast(v[bg], v[ink]) >= 4.5, `${name} ${ink} on ${bg}`);
    for (const ink of ['fire', 'water', 'air', 'earth', 'sunny', 'dusk']) assert.ok(contrast(v[ink], v.line) >= 4.5, `${name} ${ink} ${contrast(v[ink], v.line)}`);
  }
});

test('every page opens with its heading on the sky and the ground below it', () => {
  for (const h of ['#/', '#/pick/cups', '#/trumps', '#/numbers', '#/courts', '#/browse', '#/topic/cups', '#/settings', '#/about', '#/rituals', '#/rituals/rules', '#/ritual/clear', '#/ritual/clear/you=cups-king', '#/part/sign/Leo', '#/pattern/decans', '#/card/fool', '#/card/cups-2', '#/nope']) {
    const { html } = render(m, h);
    assert.match(html, h === '#/ritual/clear' ? /^<div class="head drawn[^]*?<svg class="land[^]*?<h1/ : /^\s*<div class="head[^]*?<h1[^]*?<svg class="land/, h); // a question has its table in the sky
  }
});

test('the typeface comes with its license and is served with the site', () => {
  for (const f of ['fonts/goudy-bookletter-1911.woff2', 'fonts/OFL.txt']) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  assert.ok(css.includes('url(fonts/goudy-bookletter-1911.woff2)'));
  assert.match(read('.github/workflows/test.yml'), /cp -r [^\n]* fonts /);
});
