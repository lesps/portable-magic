import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model } from '../app/model.js';
import { render } from '../app/views.js';
import { read, write, wish, warnings, withBirth } from '../app/ritual.js';
import { build, table, RULES } from '../app/rules.js';
import { positions } from '../app/layout.js';
import { GRAMMAR } from '../app/grammar.js';
import { TY_QUARTERS } from './ritual.fixtures.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url))), ty = model(data, 'tyson'), gd = model(data), sets = [ty, gd];
const links = html => [...html.matchAll(/href="(#[^"]*)"/g)].map(x => x[1]);
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const at = (m, hash) => render(m, hash).html;
const BUSINESS = '#/ritual/happen/you=wands-queen/with=cups-king/steps=pentacles-3.wands-4.cups-6/about=wands';
const CHARM = '#/ritual/charm/you=pentacles-queen/who=me/steps=swords-6.pentacles-8b.cups-9b/about=pentacles';
// Tap the first link that fits, as a reader would.
const tap = (m, hash, want) => { const l = links(at(m, hash)).find(h => (want instanceof RegExp ? want.test(h) : h.endsWith(want))); assert.ok(l, `${want} on ${hash}: ${links(at(m, hash)).filter(h => h.includes('ritual')).join('\n')}`); return l; };
const follow = (m, from, ...wants) => wants.reduce((h, w) => tap(m, h, w), from);

test('from the first tab, taps alone reach the business ritual, the charm and clearing a space', () => {
  const start = follow(ty, '#/rituals', '#/ritual/happen', /suit=wands$/, /you=wands-queen$/);
  const h = follow(ty, start, /ask=with$/, /suit=cups$/, /with=cups-king$/, /suit=pentacles$/, /steps=pentacles-3\/ask=steps$/, /suit=wands$/, /steps=pentacles-3\.wands-4\/ask=steps$/, /suit=cups$/, /steps=pentacles-3\.wands-4\.cups-6$/, /about=wands$/);
  assert.equal(h, BUSINESS);
  assert.match(text(at(ty, h)), /Get the job, then finish a piece of work well, then start a stretch of steady growth\./);
  const c = follow(ty, '#/rituals', '#/ritual/charm', /suit=pentacles$/, /you=pentacles-queen$/, /who=me$/, /suit=swords$/, /steps=swords-6\/ask=steps$/, /suit=pentacles$/, /pentacles-8b\/ask=steps$/, /suit=cups$/, /cups-9b$/, /about=pentacles$/);
  assert.equal(c, CHARM);
  assert.equal(follow(ty, '#/rituals', '#/ritual/clear', /suit=cups$/, /you=cups-knight$/), '#/ritual/clear/you=cups-knight');
});

test('an address and its choices turn into each other', () => {
  for (const h of [BUSINESS, CHARM, '#/ritual/clear/you=cups-knight', '#/rituals/out=swords-6.cups-9', '#/ritual/happen/you=wands-king/for=cups-page/steps=cups-2b/planets=Venus-Libra/stay=1/quiet=1']) {
    const [, page, ...rest] = h.split('/'), kind = page === 'ritual' ? rest.shift() : '';
    assert.equal(write(read(ty, kind, rest)), h);
  }
});

test('every address the pages lead to works, to three taps past each screen', () => {
  const seen = new Set(), walk = (m, h, depth) => {
    if (seen.has(h)) return; seen.add(h);
    const r = render(m, h);
    assert.doesNotMatch(r.title, /not found/i, h);
    assert.equal(r.html.match(/<h1/g).length, 1, h);
    assert.equal(r.section, 'rituals', h);
    assert.doesNotMatch(r.html, /undefined|\[object|NaN|null/, h);
    if (depth) for (const l of links(r.html).filter(l => l.startsWith('#/ritual') && !/why=/.test(l)).filter((_, i) => i % 3 === 0 || depth > 2)) walk(m, l, depth - 1);
  };
  for (const m of sets) for (const h of ['#/rituals', BUSINESS, CHARM, '#/ritual/clear/you=cups-knight', '#/ritual/happen/you=wands-queen/who=me/ask=steps/steps=swords-9', '#/ritual/happen/you=wands-queen/with=cups-king/steps=swords-9.swords-4']) { seen.clear(); walk(m, h, 3); }
});

test('a wrong or broken address asks again and never breaks', () => {
  for (const h of ['#/ritual/happen/you=fool', '#/ritual/happen/you=cups-king/steps=cups-1.nope/who=me', '#/ritual/charm/planets=x-y/you', '#/ritual/clear/you=__proto__', '#/rituals/ask=constructor', '#/rituals/out=', '#/ritual/happen/you=cups-king/who=me/steps=cups-2/at=99/why=toString']) assert.equal(render(ty, h).section, 'rituals', h);
  for (const h of ['#/ritual', '#/ritual/nope', '#/ritual/constructor']) assert.match(render(ty, h).title, /not found/i, h);
  assert.match(text(at(ty, '#/ritual/happen/you=cups-king/with=cups-king/steps=cups-2')), /can’t go together.*one place only\. King of Cups/);
});

test('all 36 number cards can be picked directly for any step, difficult or not', () => {
  for (const start of ['#/ritual/happen/you=wands-queen/who=me', '#/ritual/charm/you=wands-queen/with=cups-king', '#/ritual/happen/you=wands-queen/with=cups-king/steps=cups-2/ask=steps']) {
    const by = tap(ty, start, /by=card$/), got = new Set(['wands', 'cups', 'swords', 'pentacles'].flatMap(s => links(at(ty, tap(ty, by, new RegExp(`pick=${s}$`)))).filter(h => !start.includes('cups-2') || !/steps=cups-2(\/|$)/.test(h)).map(h => h.match(/steps=(?:cups-2\.(?=\w))?(\w+-\d+)(\/ask=steps)?$/)?.[1]).filter(Boolean)));
    assert.equal(got.size, start.includes('cups-2') ? 35 : 36, start);
  }
});

test('a difficult card warns once, says what it asks for, offers a gentler way, and never stops the ritual', () => {
  for (const m of sets) for (const c of m.cards.filter(c => c.tone === 'difficult')) for (const who of ['who=me', 'with=cups-king']) {
    const h = `#/ritual/happen/you=wands-queen/${who}/steps=${c.id}`, html = at(m, h), s = read(m, 'happen', h.split('/').slice(3)), w = warnings(m, s);
    assert.ok(html.includes('class="spread"'), h);
    assert.equal(w.length, 1, h);
    assert.equal(html.match(/class="warn"/g).length, 1);
    assert.ok(w[0].text.includes(c.name) && w[0].text.includes('140'), w[0].text);
    assert.equal(at(m, w[0].to).match(/class="warn"/g), null, w[0].to);
    assert.ok(at(m, w[0].to).includes('class="spread"') || w[0].to.includes('steps'), w[0].to);
  }
  assert.doesNotMatch(at(ty, BUSINESS), /class="warn"/);
});

test('after a trouble, the two cards that answer it come first', () => {
  const html = at(ty, '#/ritual/happen/you=wands-queen/who=me/steps=swords-9/ask=steps'), i = html.indexOf('Cards that answer it');
  assert.ok(i > 0 && html.indexOf('steps=swords-9.swords-4', i) < html.indexOf('Or something else'));
  assert.match(html, /What answers it\?/);
  for (const s of data.situations.filter(s => s.trouble)) assert.ok(s.answers.length === 2 && s.answers.every(a => ty.byId[a].tone !== 'difficult'), s.card);
});

test('the wish reads as a sentence', () => {
  const say = (steps, people = []) => wish(ty, { steps, people });
  assert.equal(say(['cups-2']), 'A loving bond.');
  assert.equal(say(['swords-5', 'wands-6']), 'Out of this: a defeat or lost standing. Into this: win after a struggle.');
  assert.equal(say([], ['cups-king']), 'I turn my whole will to the King of Cups.');
});

test('the result shows every card once, and tapping one says why', () => {
  for (const m of sets) for (const h of [BUSINESS, CHARM, '#/ritual/clear/you=cups-knight']) {
    const html = at(m, h), laid = [...html.matchAll(/class="laid"[^>]*data-key="([^"]+)"/g)].map(x => x[1]);
    assert.equal(new Set(laid).size, laid.length);
    assert.equal(laid.length, { happen: 27, charm: 26, clear: 21 }[h.split('/')[2]]);
    for (const c of laid) { const why = at(m, `${h}/why=${c}`); assert.match(why, /class="reason"/); assert.ok(why.includes('aria-current="true"')); }
  }
  assert.match(text(at(ty, `${BUSINESS}/why=wheel-of-fortune`)), /The Sun goes with your Six of Cups\. Leo is a sign it rules.*Tyson’s set this card carries the Sun/);
});

test('cards that are out can’t be picked, and a Ten that is out stops clearing a space', () => {
  const home = at(ty, '#/rituals/out=cups-10.wands-page');
  assert.ok(!links(home).some(h => h.startsWith('#/ritual/clear')) && home.includes('all four Tens'));
  assert.match(at(ty, '#/ritual/happen/you=wands-queen/who=me/out=cups-10/ask=steps/suit=cups'), /class="btn off wide"[^]*?In your charm/);
  assert.match(at(ty, CHARM), /#\/rituals\/you=pentacles-queen\/out=cups-9\.pentacles-8\.swords-6|out=[a-z0-9.-]*swords-6/);
});

test('your own card is remembered only when you pick it as yours', () => {
  const me = at(ty, '#/ritual/happen/ask=you/suit=cups'), them = at(ty, '#/ritual/happen/you=cups-king/ask=with/suit=cups');
  assert.equal(me.match(/data-you="cups-/g).length, 4);
  assert.doesNotMatch(them, /data-you/);
  assert.match(them, /That’s you/);
  assert.ok(links(at({ ...ty, you: 'cups-king' }, '#/rituals')).includes('#/ritual/happen/you=cups-king'));
  assert.match(at({ ...ty, you: 'cups-king' }, '#/settings'), /id="forget"/);
  assert.doesNotMatch(at(ty, '#/settings'), /id="forget"/);
});

test('the words can be hidden, and the ritual can be done a part at a time', () => {
  assert.match(at(ty, BUSINESS), /<q>/);
  assert.doesNotMatch(at(ty, `${BUSINESS}/quiet=1`), /<q>/);
  let h = tap(ty, BUSINESS, /at=1$/), n = 1;
  while (links(at(ty, h)).some(l => l.endsWith(`at=${n + 1}`))) h = tap(ty, h, new RegExp(`at=${n += 1}$`));
  assert.equal(n, 6);
  assert.match(at(ty, h), /Gathering up/);
});

test('planets can be ranked, left out or placed by hand, with a word for how each sign would do', () => {
  const p = tap(ty, CHARM, /ask=planets$/), html = at(ty, p);
  assert.equal(html.match(/class="btn wide stack"/g).length, 4);
  assert.ok(html.indexOf('Mercury on Gemini, the Sun on Leo') > 0 || /Mercury on Gemini/.test(html));
  const off = at(ty, tap(ty, p, /planets=off$/));
  assert.match(text(off), /No planets in this one/);
  const hand = at(ty, tap(ty, p, /planet=Mercury$/));
  for (const w of ['workable', 'clashing']) assert.ok(hand.includes(`<small>${w}</small>`), w);
  assert.equal(at(ty, '#/ritual/happen/you=wands-king/who=me/steps=cups-2/ask=planets/planet=Venus').match(/<small>good<\/small>/g).length, 2);
  assert.match(text(at(ty, '#/ritual/happen/you=wands-king/who=me/steps=cups-2/planets=Venus-Aries')), /Worth knowing: Venus is not on a sign it rules/);
});

test('the layout keeps cards apart and inside the frame', () => {
  for (const m of sets) {
    const t = table(m), r = build(m, { kind: 'happen', you: 'wands-queen', people: ['cups-king'], steps: ['pentacles-3', 'wands-4', 'cups-6'], about: 'wands' }), p = positions(t, r.lay);
    const spot = id => p[r.lay.findIndex(l => l.card === id)];
    const round = xy => xy.map(v => Math.round(v * 10) / 10 + 0);
    // The quarter you face is at the top, so east is on the left when you face south.
    const side = { [t.facing]: [0, -2.7], ...(m.system === 'tyson' ? { east: [-2.7, 0], west: [2.7, 0], north: [0, 2.7] } : {}) };
    for (const [id, q] of Object.entries(m.system === 'tyson' ? TY_QUARTERS : { emperor: 'east' })) assert.deepEqual(round(spot(id).xy), side[q], id);
    assert.deepEqual(round(p[r.lay.findIndex(l => l.role === 'ring')].xy), [0, -2.7]); // the ring starts at the quarter you face
    assert.ok(m.system === 'tyson' ? spot('fool').xy[1] < -5 : spot('fool').xy[0] > 5);     // the triangle for fire is in the south
    const ring = r.lay.flatMap((l, i) => (l.role === 'ring' ? [p[i].xy] : []));
    for (let i = 0; i < 12; i++) assert.ok(Math.hypot(ring[i][0] - ring[(i + 1) % 12][0], ring[i][1] - ring[(i + 1) % 12][1]) > 1.3);
  }
  for (const m of sets) for (const h of [BUSINESS, CHARM, '#/ritual/clear/you=cups-knight']) for (const [, x, y] of at(m, h).matchAll(/left:([-\d.]+)%;top:([-\d.]+)%/g)) assert.ok(x > 0 && x < 100 && y > 0 && y < 100);
});

test('the rules page shows the grammar and every rule with its page', () => {
  const html = at(ty, '#/rituals/rules');
  assert.ok(html.includes(GRAMMAR.split('\n')[1]));
  for (const r of RULES) assert.ok(html.includes(r.page) && html.includes(r.text.replace(/'/g, '&#39;')), r.id);
});

test('a choice shown on a question screen can be changed without losing the ritual', () => {
  const html = at(ty, '#/ritual/charm/you=wands-queen/with=cups-king/steps=cups-2/ask=about'), chips = links(html.match(/class="sofar"[^]*?<\/ul>/)[0]);
  assert.deepEqual(chips.map(h => h.split('/ask=')[1]), ['you', 'who', 'steps']);
  assert.ok(chips.every(h => h.startsWith('#/ritual/charm/')), chips.join(' '));
});

test('the layout comes before the list of choices, and a step is listed once while steps are picked', () => {
  const html = at(ty, BUSINESS);
  assert.ok(html.indexOf('class="spread"') < html.indexOf('class="sofar"'));
  assert.equal(text(at(ty, '#/ritual/happen/you=wands-queen/who=me/steps=cups-2/ask=steps')).match(/A loving bond/g).length, 1);
});

test('taps alone reach a card’s spirit, for all 36 cards, with a warning on the difficult ones only', () => {
  assert.equal(follow(gd, '#/rituals', '#/ritual/spirit', /suit=cups$/, /you=cups-queen$/, /suit=swords$/, /steps=swords-2$/), '#/ritual/spirit/you=cups-queen/steps=swords-2');
  for (const m of sets) for (const c of m.cards.filter(c => c.group === 'number')) {
    const html = at(m, `#/ritual/spirit/you=cups-queen/steps=${c.id}`), warned = html.match(/class="warn"[^]*?href="([^"]*)"/);
    assert.equal(Boolean(warned), c.tone === 'difficult', c.id);
    if (warned) assert.doesNotMatch(at(m, warned[1]), /class="warn"/);
    assert.equal(html.match(/class="laid"/g).length, 24);
    assert.ok(html.includes(`Lord or Lady of ${c.title}`));
  }
  assert.match(text(at(gd, '#/ritual/spirit/you=cups-queen/steps=swords-2')), /moved a little toward the Ace of Swords\. If you picture light as you go, make it deep yellow/);
});

test('reaching out takes a birth date, keeps only the signs, and asks when the day can’t settle one', () => {
  const start = follow(gd, '#/rituals', '#/ritual/reach', /suit=wands$/, /you=wands-queen$/, /suit=swords$/, /with=swords-king$/);
  assert.match(at(gd, start), /type="date" id="born"/);
  const sure = withBirth(gd, start, '1970-06-15', 0), unsure = withBirth(gd, start, '2000-03-20', 0);
  assert.doesNotMatch(sure + unsure, /1970|2000/);
  let h = unsure, asked = 0;
  assert.match(h, /maybe=[^/]*Sun-Pisces-Aries/);
  while (/^Where was/.test(render(gd, h).title)) { h = links(at(gd, h)).filter(l => l.includes('sky=')).at(-1); asked += 1; }
  assert.ok(asked >= 1 && asked < 7);
  assert.equal(at(gd, h).match(/class="laid"/g).length, 28);
  h = tap(gd, tap(gd, start, /ask=sky$/), /sky=/);
  for (let i = 0; i < 6; i++) h = links(at(gd, h)).find(l => l.split('/sky=')[1]?.split('.').length === i + 2);
  assert.equal(at(gd, h).match(/class="laid"/g).length, 28);
  assert.match(text(at(gd, h)), /was in Aries when they were born/);
  assert.doesNotMatch(at(gd, h), /ask=about|ask=planets/);
});
