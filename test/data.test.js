import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { cards, patterns, sources } = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url)));

test('every card has a full, distinct entry', () => {
  assert.equal(cards.length, 78);
  for (const c of cards) {
    assert.equal(c.keywords?.length, 3, c.id);
    assert.ok(c.meaning.length > 40 && c.meaning.length < 200 && c.shadow.length > 10, c.id);
    assert.ok(c.parts.length && c.parts.every(p => p.gloss), c.id);
  }
  for (const k of ['name', 'meaning', 'shadow']) assert.equal(new Set(cards.map(c => c[k])).size, 78, k);
});

test('every part and pattern resolves, and every pattern is sourced', () => {
  const ids = new Set(patterns.map(p => p.id));
  for (const c of cards) for (const p of c.parts) assert.ok(ids.has(p.pattern), `${c.id} ${p.pattern}`);
  for (const p of patterns) assert.ok(p.sources.length && p.sources.every(s => sources[s]), p.id);
  assert.deepEqual([...new Set(cards.flatMap(c => c.parts.map(p => p.pattern))), 'journey'].sort(), [...ids].sort());
});

test('all 36 number cards carry a title and a tone', () => {
  assert.equal(cards.filter(c => c.title && c.tone).length, 36);
});
