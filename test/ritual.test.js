import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model } from '../app/model.js';
import { build, check, table, placements, aspect, echoes, RULES as BOOK_RULES } from '../app/rules.js';
import { compile, spell } from '../app/grammar.js';
import { WORDS } from '../app/words.js';
import { WORKED, APPENDIX, EXERCISES, ASPECTS, RULES, TRINES } from './ritual.fixtures.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url))), gd = model(data, 'golden-dawn'), ty = model(data, 'tyson'), t = table(gd);
const layOf = r => r.lay.map(l => `${l.card}@${l.place}`).join(' '), touchOf = r => r.phases.flatMap(p => p.touches.flatMap(x => x.cards)).join(' ');
const fits = (kind, r) => compile(kind).test(spell(r.lay));

for (const w of WORKED) test(`derives in the standard set: ${w.name} (p. ${w.pages})`, () => {
  const r = build(gd, w.spec);
  assert.ok(r.ok, JSON.stringify(r.problems));
  assert.equal(layOf(r), w.lay);
  assert.equal(touchOf(r), w.touch);
  if (w.gather) assert.ok(r.gather.join(' ').startsWith(w.gather));
  if (w.keep) assert.equal(r.keep.join(' '), w.keep);
  assert.ok(fits(w.spec.kind, r) && fits('ritual', r));
});
for (const a of APPENDIX) test(`derives in Tyson's set: ${a.name}`, () => {
  const r = build(ty, a.spec);
  assert.equal(layOf(r), a.lay);
  assert.equal(touchOf(r), a.touch);
});

test('the exercises are pieces of the full rituals', () => {
  const full = build(gd, { kind: 'happen', you: 'cups-queen', steps: ['wands-6'], planets: 'off' }), lay = layOf(full), touch = touchOf(full);
  for (const e of EXERCISES.filter(e => e.name !== 'ray')) assert.ok(lay.includes(e.lay.replace(/^\S+@table /, '')) && touch.includes(e.touch), e.name);
  assert.ok(touchOf(build(gd, { ...WORKED[0].spec, you: 'cups-queen', people: ['wands-king'] })).endsWith(EXERCISES[0].touch));
});

test('aspects, rulers and trines match the book, and a trine never clashes', () => {
  t.signs.forEach((s, i) => assert.equal(aspect(t.signs, 'Aries', s), ASPECTS[Math.min(i, 12 - i)]));
  assert.deepEqual(t.rules, RULES);
  for (const [suit, want] of Object.entries(TRINES)) {
    assert.deepEqual(Object.fromEntries(t.trine(suit).map(s => [s, t.planetCard[t.ruler[s]]])), want);
    const [a, b, c] = t.trine(suit);
    assert.deepEqual([aspect(t.signs, a, b), aspect(t.signs, b, c), aspect(t.signs, a, c)], ['trine', 'trine', 'trine']);
  }
});

test('every placement in the antiques charm has one clash, and the book’s comes first', () => {
  const all = placements(t, ['Mercury', 'Sun', 'Jupiter']);
  assert.deepEqual(all.map(p => p.score[0] + p.score[1]), [1, 1, 1, 1]);
  assert.deepEqual(all[0].on, { Mercury: 'Gemini', Sun: 'Leo', Jupiter: 'Sagittarius' });
});

test('repeated planets: Mercury in the charm and the double Sun of the Six of Cups, as the book points out', () => {
  assert.deepEqual(echoes(gd, ['swords-6', 'pentacles-8', 'cups-9']), [{ planet: 'Mercury', cards: ['swords-6', 'pentacles-8'] }, { planet: 'Sun', cards: ['swords-6', 'pentacles-8'] }]);
  assert.deepEqual(echoes(gd, ['cups-6']), [{ planet: 'Sun', cards: ['cups-6', 'cups-6'] }]);
  assert.equal(gd.cards.filter(c => c.group === 'number' && echoes(gd, [c.id]).length).length, 7);
});

test('only impossible rituals stop. Anything else is built, with the advice beside it', () => {
  const me = 'wands-queen', go = { kind: 'happen', you: me }, both = s => { const r = build(gd, s); return [r.ok, ...check(gd, s).map(p => p.id)]; };
  assert.deepEqual(both({ ...go, people: [me], steps: ['cups-2'] }), [false, 'one-copy']);
  assert.deepEqual(both({ ...go, steps: ['cups-2', 'cups-2'] }), [false, 'one-copy']);
  assert.deepEqual(both({ ...go, steps: ['cups-1'] }), [false, 'job']);
  assert.deepEqual(both({ ...go, steps: ['cups-2', 'cups-3', 'cups-4', 'cups-6'] }), [false, 'three']);
  assert.deepEqual(both({ kind: 'charm', you: me, people: ['cups-king'] }), [false, 'three', 'focus']);
  assert.deepEqual(both({ kind: 'clear', you: me, out: ['pentacles-10'] }), [false, 'out']);
  assert.deepEqual(both({ kind: 'reach', you: me, people: ['cups-king'], sky: { Sun: 'Leo' } }), [false, 'reach']);
  assert.deepEqual(both({ kind: 'spirit', you: me, steps: ['cups-3', 'cups-2'] }), [false, 'spirit']);
  assert.deepEqual(both({ ...go, steps: ['cups-2'], about: 'pentacles' }), [true, 'quarter']);
  assert.deepEqual(both({ ...go, people: ['cups-king'] }), [true, 'focus']);
  assert.deepEqual(both({ ...go, steps: ['swords-3'] }), [true, 'hard-outcome']);
  assert.deepEqual(both({ ...go, steps: ['cups-2', 'swords-3'], about: 'cups' }), [true, 'hard-outcome']);
  assert.deepEqual(both({ ...go, steps: ['swords-3', 'swords-2'] }), [true]);
  assert.deepEqual(both({ ...go, people: ['cups-king'], steps: ['swords-9'] }), [true, 'hard-person']);
  assert.deepEqual(both({ ...go, people: ['cups-king'], steps: ['swords-3', 'swords-2'] }), [true, 'hard-person']);
  assert.deepEqual(both({ ...go, steps: ['cups-2'], planets: { Venus: 'Aries' } }), [true, 'rules-sign']);
  assert.equal(build(gd, { ...go, steps: ['cups-2', 'wands-4'] }).needs, 'about');
  for (const r of BOOK_RULES) assert.ok(['must', 'should'].includes(r.level) && r.page && r.formal, r.id);
});

test('all 36 number cards can stand alone, last, or with a person, in every kind that takes steps', () => {
  for (const m of [gd, ty]) for (const c of m.cards.filter(c => c.group === 'number')) for (const kind of ['happen', 'charm']) for (const people of [[], ['cups-king']]) {
    assert.ok(build(m, { kind, you: 'wands-queen', people, steps: [c.id] }).ok, c.id);
  }
});

test('the grammar rejects a layout with a card missing, doubled or out of order', () => {
  const good = spell(build(gd, WORKED[2].spec).lay), re = compile('ritual');
  assert.match(good, re);
  for (let i = 0; i < good.length; i++) {
    if (!'npk'.includes(good[i])) assert.doesNotMatch(good.slice(0, i) + good.slice(i + 1), re, `without ${i}`);
    if (!'pk'.includes(good[i])) assert.doesNotMatch(good.slice(0, i) + good[i] + good.slice(i), re, `doubled ${i}`);
  }
  assert.doesNotMatch(good.replace('nnnk', 'knnn'), re);
  assert.doesNotMatch(good.replace('fhj', 'hfj'), re);
});

test('5,000 random choices: whatever is built fits the grammar, uses each card once, gathers it all back and has words for every touch', () => {
  let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n, pick = xs => xs[rnd(xs.length)], some = (xs, n) => Array.from({ length: rnd(n + 1) }, () => pick(xs));
  const courts = gd.cards.filter(c => c.group === 'court').map(c => c.id), pips = gd.cards.filter(c => c.group === 'number').map(c => c.id), built = {};
  for (let i = 0; i < 5000; i++) {
    const kind = pick(['happen', 'charm', 'reach', 'spirit', 'clear']), m = pick([gd, ty]);
    const s = { kind, you: pick(courts), about: pick(t.suits), under: some(courts, 1), people: some(courts, kind === 'reach' ? 1 : 2), steps: some(pips, 3), sky: Object.fromEntries(t.planets.map(p => [p, pick(t.signs)])),
      planets: pick(['off', 'matched', Object.fromEntries(some(t.planets, 7).map(p => [p, pick(t.signs)]))]) };
    if (['clear', 'spirit'].includes(kind)) s.people = []; if (['clear', 'reach'].includes(kind)) s.steps = []; if (kind === 'spirit') s.under = [];
    const r = build(m, s); if (!r.ok) continue; built[kind] = (built[kind] ?? 0) + 1;
    const laid = r.lay.map(l => l.card);
    assert.ok(fits(kind, r) && fits('ritual', r), spell(r.lay));
    assert.equal(new Set(laid).size, laid.length);
    assert.deepEqual([...r.gather, ...r.keep].sort(), laid.toSorted());
    for (const p of r.phases) for (const x of p.touches) assert.ok(WORDS[x.say] && x.cards.every(c => laid.includes(c)), x.say);
  }
  assert.ok(Object.values(built).length === 5 && Object.values(built).every(n => n > 200), JSON.stringify(built));
});
