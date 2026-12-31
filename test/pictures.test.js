import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url));
const data = JSON.parse(read('data/tarot.json')), m = model(data);
const files = readdirSync(new URL('../cards/', import.meta.url)).filter(f => f.endsWith('.webp')).sort();
const table = f => read(f).toString().trim().split('\n').map(l => l.split('|'));

test('every card has exactly one picture, 480 by 823, and all are different', () => {
  assert.deepEqual(files, data.cards.map(c => `${c.id}.webp`).sort());
  for (const f of files) {
    const b = read(`cards/${f}`);
    assert.equal(b.toString('latin1', 8, 16), 'WEBPVP8 ', f);
    assert.deepEqual([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], [480, 823], f);
  }
  assert.deepEqual(readdirSync(new URL('../cards/small/', import.meta.url)).sort(), files);
  assert.equal(new Set(files.map(f => read(`cards/${f}`).toString('base64'))).size, 78);
});

test('each picture comes from the scan with the same card title', () => {
  const scans = Object.fromEntries(table('src/scans.txt'));
  assert.equal(Object.keys(scans).length, 78);
  const plain = s => s.replace(/^The /, '').replace(/^One of/, 'Ace of');
  for (const c of data.cards) assert.equal(plain(scans[c.id].split(' (Rider-Waite Smith')[0]), plain(c.name));
});

test('every card page shows its picture and describes it in words', () => {
  assert.deepEqual(table('src/scenes.txt').map(r => r[0]).sort(), data.cards.map(c => c.id).sort());
  for (const c of data.cards) {
    const tag = render(m, `#/card/${c.id}`).html.match(/<img[^>]*>/)[0];
    assert.ok(tag.includes(`src="cards/${c.id}.webp"`) && tag.includes('width="480" height="823"'), c.id);
    assert.ok(c.scene.length > 30 && tag.includes('alt="'), c.id);
  }
});

test('the About page credits the artist and says how far the source is confirmed', () => {
  const { html } = render(m, '#/about');
  for (const s of ['Pamela Colman Smith', 'Wikimedia Commons', 'TarotCards', 'as that collection states']) assert.ok(html.includes(s), s);
});

test('pictures are kept as they are viewed and are not part of the first download', () => {
  const sw = read('sw.js').toString();
  assert.doesNotMatch(sw, /\.webp"/);
  assert.match(sw, /'tarot-by-pattern-pictures-[0-9a-f]{12}'/);
});
