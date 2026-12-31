import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deck } from '../src/derive.js';
import { COLUMNS, LAST_SEGMENT } from './fixtures.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url)));
const byName = Object.fromEntries(data.cards.map(c => [c.name, c]));
const at = (row, column) => deck().find(c => c.journey?.row === row && c.journey.column === column)?.name;

test('the 21 numbered trumps fill a 3 by 7 grid and the Fool stands outside it', () => {
  COLUMNS.forEach((names, i) => names.forEach((name, r) => assert.equal(at(r + 1, i + 1), name)));
  assert.equal(byName['The Fool'].journey, undefined);
  assert.equal(data.cards.filter(c => c.journey).length, 21);
});

test("only the last row matches Dummett's last segment of the early order", () => {
  assert.deepEqual(data.cards.filter(c => c.journey?.row === 3).map(c => c.name).sort(), LAST_SEGMENT.toSorted());
});

test('Strength and Justice both say that older decks number them the other way round', () => {
  for (const name of ['Strength', 'Justice']) assert.match(byName[name].variants.join(' '), /older decks/i);
});

test('the journey is an eighth pattern with three rows and seven columns', () => {
  const j = data.patterns[0];
  assert.deepEqual([data.patterns.length, j.id, j.rows.length, j.columns.length], [8, 'journey', 3, 7]);
});

test('elements by numbers: 40 cells, marked by word and never left to color alone', () => {
  const cells = data.cards.filter(c => ['ace', 'number'].includes(c.group));
  assert.equal(new Set(cells.map(c => `${c.number}${c.element}`)).size, 40);
  const tones = n => cells.filter(c => c.number === n).map(c => c.tone);
  assert.deepEqual([...new Set(tones(1))], [undefined]);
  for (const n of [2, 4, 6]) assert.deepEqual([...new Set(tones(n))], ['favorable'], n);
  assert.deepEqual([...new Set(tones(5))], ['difficult']);
  assert.deepEqual(cells.filter(c => c.number === 3 && c.tone === 'difficult').map(c => c.id), ['swords-3']);
});

test('element and number lead every number card, with the decan after them', () => {
  for (const c of data.cards.filter(c => c.group === 'number')) assert.deepEqual(c.parts.map(p => p.kind), ['element', 'sephirah', 'planet', 'sign'], c.id);
});
