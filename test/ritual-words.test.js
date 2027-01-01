import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';
import { BOOKS, LINES, WORDS } from '../app/words.js';
import { OLD_LINES } from './ritual.fixtures.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url)));
const sets = ['golden-dawn', 'tyson'].map(s => model(data, s)), text = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const OWN = ['names', 'send.from']; // the names of the cards, and the reader's wish
const PLANS = ['#/ritual/happen/you=wands-queen/who=me/steps=wands-4/stay=1', '#/ritual/charm/you=wands-queen/who=me/steps=wands-4', '#/ritual/clear/you=wands-queen', '#/ritual/spirit/you=wands-queen/steps=swords-2', '#/ritual/reach/you=wands-queen/with=swords-king/sky=Moon-Aries.Saturn-Taurus.Mars-Leo.Mercury-Sagittarius.Jupiter-Sagittarius.Sun-Capricorn.Venus-Aquarius'];

test('every line said in a ritual rests on an old one, copied from its source', () => {
  assert.deepEqual(Object.keys(WORDS).filter(k => !OWN.includes(k)).sort(), Object.keys(OLD_LINES).sort());
  for (const [key, old] of Object.entries(OLD_LINES)) assert.equal(LINES[key].old, old, key);
});

test('every source was published before 1929 and says where to look', () => {
  for (const b of Object.values(BOOKS)) assert.ok(b.title && b.year < 1929, b.title);
  for (const key of Object.keys(OLD_LINES)) assert.ok(BOOKS[LINES[key].book] && LINES[key].at, key);
});

test('the lines are plain modern English, short enough for one touch, and name no god', () => {
  for (const [key, line] of Object.entries(WORDS)) {
    assert.doesNotMatch(line, /\b(thee|thou|thy|thine|ye|unto|doth|hath|o)\b/i, key);
    assert.doesNotMatch(line, /\b(God|Lord|Adonai|Elohim|Amen)\b/i, key);
    assert.ok(line.split(' ').length <= 14, key);
  }
});

test('each line is said somewhere, and all five rituals say them in both sets', () => {
  const said = new Set();
  for (const m of sets) for (const h of PLANS) {
    const html = render(m, h).html, lines = [...html.matchAll(/<q>(.*?)<\/q>/g)].map(x => x[1]);
    assert.ok(lines.length > 9, h);
    for (const l of lines) assert.doesNotMatch(l, /[{}]|undefined|\s\s/, l);
    for (const [k, w] of Object.entries(WORDS)) if (lines.some(l => new RegExp(`^${w.replace(/[.?]/g, '\\$&').replace(/\{\w+\}/g, '.+')}$`).test(l))) said.add(k);
  }
  assert.deepEqual(Object.keys(WORDS).filter(k => !said.has(k)), []);
});

test('each Ace is greeted in its own quarter of the set', () => {
  assert.match(text(render(sets[0], PLANS[0]).html), /Air in the east,.*Water in the west\..*Earth in the north,.*Fire in the south,/);
  assert.match(text(render(sets[1], PLANS[0]).html), /Air in the north,/);
  assert.match(text(render(sets[1], PLANS[0]).html), /Earth in the east,/);
});

test('a page shows each line beside the old one, with its source, and says what is loose', () => {
  for (const m of sets) {
    const p = render(m, '#/rituals/words'), t = text(p.html);
    for (const k of Object.keys(OLD_LINES)) assert.ok(t.includes(LINES[k].old), k);
    for (const b of Object.values(BOOKS)) assert.ok(t.includes(b.title) && t.includes(`${b.year}`), b.title);
    assert.match(t, /put into modern English/);
    assert.match(t, /leave.? out the names of God/);
    assert.equal(p.html.match(/<b>Adapted freely<\/b>/g).length, new Set(Object.values(LINES).filter(l => l.loose).map(l => l.old)).size);
    assert.doesNotMatch(p.html, /[{}]|undefined/);
  }
});

test('the source page is one tap from the words, whole or part by part, and the notes are true', () => {
  for (const h of PLANS) for (const at of ['', '/at=1']) assert.match(render(sets[0], h + at).html, /href="#\/rituals\/words"/, h);
  assert.doesNotMatch(render(sets[0], `${PLANS[0]}/quiet=1/at=1`).html, /#\/rituals\/words/);
  const note = text(render(sets[0], PLANS[0]).html);
  assert.doesNotMatch(note, /The words are this app’s own/);
  const about = render(sets[0], '#/about').html;
  assert.doesNotMatch(text(about), /and the lines to say in a ritual/);
  assert.match(about, /#\/rituals\/words/);
});
