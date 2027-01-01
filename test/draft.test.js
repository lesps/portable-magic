// The diagram on the question pages: the ritual takes shape as it is chosen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';
import { read, question } from '../app/ritual.js';
import { build, draft, table } from '../app/rules.js';
import { positions } from '../app/layout.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url))), ty = model(data, 'tyson'), gd = model(data), sets = [gd, ty];
const at = (m, h) => render(m, h).html, state = (m, h) => read(m, h.split('/')[2], h.split('/').slice(3));
const SKY = ['Moon-Aries', 'Saturn-Taurus', 'Mars-Leo', 'Mercury-Sagittarius', 'Jupiter-Aquarius', 'Sun-Capricorn', 'Venus-Aquarius'];
const up = html => [...(html.match(/<div class="spread[^]*?<\/div>/)?.[0] ?? '').matchAll(/class="laid"[^>]*data-key="([^"]+)"/g)].map(x => x[1]).sort();
const ACES = ['cups-1', 'pentacles-1', 'swords-1', 'wands-1'], DOOR = ['fool', 'hanged-man', 'judgement'];
// Each ritual as a reader builds it, one tap at a time. The last address is the finished page.
const WAYS = {
  happen: ['', '/you=wands-queen', '/you=wands-queen/with=cups-king', '/you=wands-queen/with=cups-king/steps=pentacles-3/ask=steps', '/you=wands-queen/with=cups-king/steps=pentacles-3.wands-4/ask=steps', '/you=wands-queen/with=cups-king/steps=pentacles-3.wands-4.cups-6', '/you=wands-queen/with=cups-king/steps=pentacles-3.wands-4.cups-6/about=wands'],
  charm: ['', '/you=pentacles-queen', '/you=pentacles-queen/who=me', '/you=pentacles-queen/who=me/steps=swords-6/ask=steps', '/you=pentacles-queen/who=me/steps=swords-6'],
  clear: ['', '/you=cups-knight'],
  spirit: ['', '/you=cups-queen', '/you=cups-queen/steps=swords-2'],
  reach: ['', '/you=wands-queen', '/you=wands-queen/with=swords-king', `/you=wands-queen/with=swords-king/sky=${SKY.slice(0, 3).join('.')}`, `/you=wands-queen/with=swords-king/sky=${SKY.join('.')}`],
};
const walk = f => { for (const m of sets) for (const [kind, way] of Object.entries(WAYS)) way.forEach((w, i) => f(m, `#/ritual/${kind}${w}`, kind, i, i === way.length - 1)); };

test('every question of a ritual shows the table so far', () => walk((m, h, kind, i, last) => {
  const html = at(m, h);
  assert.ok(last ? html.includes('class="spread"') : /class="spread draft" role="img" aria-label="[^"]{20,}"/.test(html), h);
  if (!last) assert.ok(question(state(m, h)), h);
}));

// A planet can move to a better sign when another joins it, so the sign under it may turn back.
test('each choice turns up cards, and none of them leaves again on the way to the whole ritual', () => walk((m, h, kind, i) => {
  if (!i) return assert.deepEqual(up(at(m, h)), [], h);
  const before = up(at(m, `#/ritual/${kind}${WAYS[kind][i - 1]}`)), now = up(at(m, h));
  for (const c of before.filter(c => m.byId[c].kind !== 'sign')) assert.ok(now.includes(c), `${c} left at ${h}`);
  if (!/who=me$|about=/.test(h)) assert.ok(now.length > before.length, h);
}));

test('what each choice brings', () => {
  for (const m of sets) {
    assert.deepEqual(up(at(m, '#/ritual/happen/you=wands-queen')), [...ACES, 'wands-queen'].sort());
    const one = up(at(m, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3/ask=steps')), t = table(m); // Mars in Capricorn
    assert.ok([...DOOR, 'pentacles-3', t.planetCard.Mars].every(c => one.includes(c)));
    assert.equal(one.length, 5 + 3 + 1 + 1 + 1, 'the altar with you, the triangle, the step, its planet and the sign under it');
    assert.ok(up(at(m, '#/ritual/charm/you=wands-queen/for=cups-page/ask=who')).includes('cups-page'));
  }
});

test('a choice that is undone leaves the table', () => {
  const with_ = at(gd, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3.cups-2/ask=steps'), gone = with_.match(/href="(#[^"]*)"[^>]*aria-label="Remove Two of Cups"/)[1];
  assert.ok(up(with_).includes('cups-2'));
  assert.ok(!up(at(gd, gone)).includes('cups-2') && up(at(gd, gone)).includes('pentacles-3'));
});

test('a card lies where the finished ritual has it, as soon as its side is settled', () => walk((m, h, kind) => {
  const s = state(m, h), d = draft(m, { ...s, steps: s.steps.map(x => x.replace(/b$/, '')) }), t = table(m), end = WAYS[kind].at(-1), f = state(m, `#/ritual/${kind}${end}`);
  const r = build(m, { ...f, steps: f.steps.map(x => x.replace(/b$/, '')), planets: 'matched' }), place = lay => Object.fromEntries(positions(t, lay).map((p, i) => [lay[i].card, JSON.stringify(p)]));
  const a = place(d.lay), b = place(r.lay), fixed = l => ['altar', 'ring', 'ten'].includes(l.role) || (l.role === 'you' && l.up);
  for (const l of d.lay.filter(l => fixed(l) || (l.role === 'door' && d.quarter === r.quarter))) if (kind !== 'spirit' || l.role !== 'you') assert.equal(a[l.card], b[l.card], `${l.card} at ${h}`);
  if (h.endsWith(end) && end) assert.deepEqual(a, b, h);
}));

test('the table follows the pages: no question without a diagram, and no broken words in one', () => {
  for (const h of ['#/ritual/happen/you=wands-queen/who=me/ask=steps/by=card', '#/ritual/happen/you=wands-queen/who=me/steps=swords-9/ask=steps', '#/ritual/spirit/you=cups-queen/ask=help/trouble=swords-9', '#/ritual/reach/you=cups-queen/with=cups-king', '#/ritual/happen/you=wands-queen/who=me/steps=cups-2/ask=planets', '#/ritual/charm/you=wands-queen/with=cups-king/ask=steps']) for (const m of sets) {
    assert.match(at(m, h), /class="spread draft"/, h);
    assert.doesNotMatch(at(m, h), /undefined|NaN|null|\[object/, h);
  }
});

test('the first page draws the shape of each ritual', () => {
  for (const m of sets) assert.equal(at(m, '#/rituals').match(/<svg class="mini"/g).length, 5);
});
