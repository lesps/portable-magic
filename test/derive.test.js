import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, trump, decanRuler } from '../src/derive.js';
import { PIPS, TRUMPS, TYSON, COURTS, PAGES } from './fixtures.js';

const cards = deck(), byId = Object.fromEntries(cards.map(c => [c.id, c]));

test('78 unique cards: 22 trumps, 4 aces, 36 numbers, 16 courts', () => {
  assert.equal(new Set(cards.map(c => c.id)).size, 78);
  assert.deepEqual(['trump', 'ace', 'number', 'court'].map(g => cards.filter(c => c.group === g).length), [22, 4, 36, 16]);
});

test('all 36 decans follow from the rule and match Book T', () => {
  for (const [id, sign, ruler] of PIPS) assert.deepEqual([byId[id].decan.sign, byId[id].decan.ruler], [sign, ruler], id);
  assert.equal(new Set(cards.filter(c => c.decan).map(c => c.decan.index)).size, 36);
  assert.deepEqual([decanRuler(0), decanRuler(35)], ['Mars', 'Mars']);
});

test('22 trumps match the Golden Dawn table', () => {
  for (const [n, name, letter, value] of TRUMPS) {
    const t = trump(name);
    assert.deepEqual([t.number, t.letter, t.value], [+n, letter, value], name);
  }
});

test("Tyson's system differs on exactly the trumps his appendix changes", () => {
  const changed = cards.filter(c => c.tyson).map(c => [`${c.tyson.number}`, c.name, c.tyson.letter, c.tyson.value]);
  assert.deepEqual(changed.sort(), TYSON.toSorted());
});

test('kings, queens and knights match Book T arcs and tile the zodiac once', () => {
  for (const [id, pair, from, to] of COURTS) assert.deepEqual([byId[id].pair, byId[id].arc.from.sign, byId[id].arc.to.sign], [pair, from, to], id);
  assert.equal(new Set(cards.flatMap(c => c.covers ?? [])).size, 36);
});

test('pages sit on the fixed sign of their element', () => {
  for (const [id, [pair, signs]] of Object.entries(PAGES)) assert.deepEqual([byId[id].pair, byId[id].quadrant], [pair, signs], id);
});
