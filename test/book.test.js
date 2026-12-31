import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deck } from '../src/derive.js';
import { DEPARTURES } from '../src/departures.js';
import { BOOK_COURTS, BOOK_PIPS, BOOK_FAVORABLE } from './fixtures.js';

const cards = deck(), byId = Object.fromEntries(cards.map(c => [c.id, c]));
const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url))), full = Object.fromEntries(data.cards.map(c => [c.id, c]));
const listed = field => DEPARTURES.filter(d => d.field === field).flatMap(d => d.cards).sort();

test('court cards depart from Portable Magic only where the list says so', () => {
  const quadrant = [], other = [];
  for (const [id, pair, from, to] of BOOK_COURTS) {
    const c = byId[id];
    if (c.pair !== pair) other.push(id);
    if (c.quadrant && (c.quadrant[0] !== from || c.quadrant[2] !== to)) quadrant.push(id);
    if (c.arc && (c.arc.from.sign !== from || c.arc.to.sign !== to)) other.push(id);
  }
  assert.deepEqual([quadrant.sort(), other], [listed('quadrant'), []]);
});

test('number cards never depart from Portable Magic', () => {
  for (const [id, ruler, sign, sephirah] of BOOK_PIPS) assert.deepEqual([byId[id].decan.ruler, byId[id].decan.sign, byId[id].sephirah], [ruler, sign, sephirah], id);
  assert.equal(BOOK_PIPS.length, 36);
});

test("marks follow the book's use of each card", () => {
  assert.deepEqual(data.cards.filter(c => c.tone === 'favorable').map(c => c.id).sort(), BOOK_FAVORABLE.toSorted());
});

test('a departing card says what the book prints', () => {
  for (const id of listed('quadrant')) assert.match(full[id].variants.join(' '), /Portable Magic/, id);
  assert.match(data.patterns.find(p => p.id === 'journey').caution, /Tyson/);
});
