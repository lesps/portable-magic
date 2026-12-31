import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model, search, withPart } from '../app/model.js';
import { render } from '../app/views.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url)));
const gd = model(data), ty = model(data, 'tyson');
const top = (q, m = gd) => search(m, q).cards[0]?.name;
const names = (m, kind, value) => withPart(m, kind, value).map(c => c.name);

test('search finds cards by name, number and suit, court shorthand and roman numeral', () => {
  assert.equal(top('3 swords'), 'Three of Swords');
  assert.equal(top('three of swords'), 'Three of Swords');
  assert.equal(top('swords 3'), 'Three of Swords');
  assert.equal(top('ace cups'), 'Ace of Cups');
  assert.equal(top('10 pent'), 'Ten of Pentacles');
  assert.equal(top('queen wa'), 'Queen of Wands');
  assert.equal(top('hanged'), 'The Hanged Man');
  assert.equal(top('XVI'), 'The Tower');
  assert.equal(top('coins 4'), 'Four of Pentacles');
  assert.equal(top('sorrow'), 'Three of Swords');
});

test('search finds keywords and parts, and copes with nothing', () => {
  assert.equal(top('grief'), 'Five of Cups');
  const saturn = search(gd, 'saturn');
  assert.deepEqual(saturn.parts.map(p => p.value), ['Saturn']);
  assert.equal(saturn.cards.length, 6);
  for (const q of ['  ', 'zzzz', '<img>', '...']) assert.deepEqual(search(gd, q), { parts: [], pages: [], cards: [], exact: false }, q);
});

test('a part gathers every card that carries it', () => {
  assert.deepEqual(names(gd, 'planet', 'Saturn').sort(), ['Eight of Cups', 'Five of Wands', 'Seven of Pentacles', 'Ten of Wands', 'The World', 'Three of Swords']);
  assert.deepEqual(names(gd, 'sephirah', 'Geburah'), ['Five of Wands', 'Five of Cups', 'Five of Swords', 'Five of Pentacles']);
  const leo = names(gd, 'sign', 'Leo');
  for (const n of ['Strength', 'Six of Wands', 'Knight of Wands', 'King of Pentacles', 'Page of Wands']) assert.ok(leo.includes(n), n);
});

test("Tyson's switch changes his six trumps and nothing else", () => {
  const facts = c => JSON.stringify([c.number, c.letter, c.value, c.parts, c.journey, c.meaning]);
  const changed = data.cards.filter(c => facts(gd.byId[c.id]) !== facts(ty.byId[c.id])).map(c => c.name);
  assert.deepEqual(changed, ['The Magician', 'The High Priestess', 'The Chariot', 'Wheel of Fortune', 'Temperance', 'The Sun']);
  assert.equal(ty.byId['wheel-of-fortune'].parts[0].value, 'Sun');
  assert.equal(ty.byId.chariot.number, 14);
  assert.equal(gd.elements.Air.direction, 'east');
  assert.equal(ty.elements.Air.direction, 'north');
});

test('every page renders and every internal link leads somewhere', () => {
  for (const m of [gd, ty]) {
    const seen = new Set(), queue = ['#/'];
    while (queue.length) {
      const hash = queue.pop();
      if (seen.has(hash)) continue;
      seen.add(hash);
      const { title, html } = render(m, hash);
      assert.ok(title && !/not found/i.test(title), hash);
      assert.doesNotMatch(html, /undefined|\[object|NaN|null/, hash);
      if (hash.startsWith('#/ritual') && hash !== '#/rituals') continue; // these addresses never run out: ritual-pages.test.js walks them
      for (const [, href] of html.matchAll(/href="(#[^"]*)"/g)) queue.push(href);
    }
    assert.equal([...seen].filter(h => h.startsWith('#/card/')).length, 78);
    assert.equal([...seen].filter(h => h.startsWith('#/pattern/')).length, 8);
    assert.equal([...seen].filter(h => h.startsWith('#/part/')).length, 4 + 12 + 7 + 10);
  }
});

test('a wrong address gets a page with a way back', () => {
  for (const h of ['#/card/nope', '#/part/planet/Pluto', '#/part/__proto__/x', '#/card/constructor', '#/what', '#/part/%E0%A4%A']) {
    const r = render(gd, h);
    assert.match(r.title, /not found/i, h);
    assert.match(r.html, /href="#\/"/, h);
  }
});

test('grids name their marks in words', () => {
  const { html } = render(gd, '#/numbers');
  assert.equal((html.match(/<td class="cell /g) ?? []).length, 40);
  for (const w of ['Favorable', 'Difficult', 'Mixed', 'our reading']) assert.match(html, new RegExp(w, 'i'));
  const trumps = render(gd, '#/trumps').html;
  assert.ok(trumps.indexOf('The Fool') < trumps.indexOf('The Magician'));
});
