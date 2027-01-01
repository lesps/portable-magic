// One test for each fix from the usability review of the ritual pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model, search } from '../app/model.js';
import { render } from '../app/views.js';
import { read, warnings } from '../app/ritual.js';
import { GRAMMAR } from '../app/grammar.js';

const file = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), data = JSON.parse(file('data/tarot.json')), ty = model(data, 'tyson'), gd = model(data), sets = [ty, gd];
const at = (m, h) => render(m, h).html, links = html => [...html.matchAll(/href="(#[^"]*)"/g)].map(x => x[1]), text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const tap = (m, h, want) => { const l = links(at(m, h)).find(x => want.test(x)); assert.ok(l, `${want} on ${h}`); return l; };
const hard = data.cards.filter(c => c.tone === 'difficult').map(c => c.id), SKY = 'sky=Moon-Aries.Saturn-Taurus.Mars-Leo.Mercury-Sagittarius.Jupiter-Aquarius.Sun-Capricorn.Venus-Aquarius';
const WHOLE = ['#/ritual/happen/you=wands-queen/with=cups-king/steps=pentacles-3.wands-4.cups-6/about=wands', '#/ritual/charm/you=wands-queen/who=me/steps=swords-6.pentacles-8.cups-9/about=pentacles', '#/ritual/clear/you=cups-knight', '#/ritual/spirit/you=cups-queen/steps=swords-2', `#/ritual/reach/you=wands-queen/with=swords-king/${SKY}`];

test('1. a trouble leads to spirits that can help, and still to its own spirit', () => {
  assert.equal(hard.length, 13);
  for (const id of hard) {
    const list = `#/ritual/spirit/you=cups-queen/suit=${id.split('-')[0]}/ask=steps`, help = tap(ty, list, new RegExp(`ask=help/trouble=${id}$`)), html = at(ty, help);
    assert.doesNotMatch(at(ty, list), /the step after it is the answer/);
    assert.match(html, /Who can help with this\?/);
    const { answers } = data.situations.find(s => s.card === id);
    for (const a of answers) assert.match(text(at(ty, tap(ty, help, new RegExp(`steps=${a}$`)))), /Ask the spirit of the/);
    const own = tap(ty, help, new RegExp(`steps=${id}$`));
    assert.match(text(at(ty, own)), new RegExp(`Call the spirit of the ${ty.byId[id].name}, which stands for .*Worth knowing`));
  }
});

test('2. each part shows the picture first, says what the words are for, and keeps the way on in reach', () => {
  for (const m of sets) for (const h of WHOLE) for (let n = 1; ; n++) {
    const html = at(m, `${h}/at=${n}`), quiet = at(m, `${h}/at=${n}/quiet=1`);
    if (!html.includes('class="touches"')) { assert.match(html, /gathering up|Gathering up/); break; }
    assert.ok(html.indexOf('class="spread"') < html.indexOf('class="touches"') && html.indexOf('class="spread"') < html.indexOf('<p>'), h);
    assert.match(html, /Now touch these in order and say the words, aloud or in your mind\./);
    assert.match(quiet, /Now touch these in order\.</);
    assert.ok(html.includes('Next part') && html.includes('class="guided"'));
    assert.equal((html.match(/<\/?b>\d+<\/b><\/a>/g) ?? []).length, n === 2 ? 12 : 0);
    if (n === 2) assert.match(text(html), m === ty ? / 1 Strength, 2 The Hermit.* 12 Temperance/ : / 1 The Emperor, 2 The Hierophant.* 12 The Moon/);
  }
  assert.match(file('style.css'), /\.pair \{ position: sticky/);
  assert.match(file('app/main.js'), /wakeLock\.request\('screen'\)/);
});

test('3. someone under your card is reached by links alone wherever the grammar has room for them', () => {
  const kinds = GRAMMAR.split('\n').filter(l => /= altar you /.test(l)).map(l => l.split(' ')[0]);
  assert.deepEqual(kinds.sort(), ['charm', 'clear', 'happen', 'reach']);
  for (const kind of kinds) {
    const start = WHOLE.find(h => h.startsWith(`#/ritual/${kind}/`));
    let h = ['happen', 'charm'].includes(kind) ? tap(ty, tap(ty, start, /ask=who$/), /ask=for$/) : tap(ty, start, /ask=for$/);
    h = tap(ty, tap(ty, h, /suit=pentacles$/), /for=pentacles-page/);
    const html = at(ty, h);
    assert.match(html, /class="spread"[^]*data-key="pentacles-page"/, kind);
    assert.match(text(html), /Put the Page of Pentacles in the middle/);
    const who = tap(ty, h, /ask=who$/), gone = links(at(ty, who)).find(l => l.endsWith('ask=who') && !l.includes('pentacles-page'));
    assert.ok(gone, kind);
    if (kind === 'reach') assert.ok(links(at(ty, who)).every(l => !l.startsWith('#/ritual/reach') || l.includes('with=swords-king') || l.includes('/ask=with')));
  }
});

test('4. a plan made for another card says so, and the share button carries the exact address', () => {
  for (const h of WHOLE) {
    const s = read(ty, h.split('/')[2], h.split('/').slice(3));
    for (const you of ['', s.you]) assert.doesNotMatch(at({ ...ty, you }, h), /This plan was made for/);
    const other = at({ ...ty, you: 'pentacles-page' }, h);
    assert.match(text(other), /This plan was made for the .* Use your card, the Page of Pentacles/);
    assert.ok(links(other).includes(h.replace(`you=${s.you}`, 'you=pentacles-page')));
    assert.ok(at(ty, `${h}/why=emperor`).includes(`id="share" data-share="${h.replace(/^(#\/ritual\/[a-z]+)/, '$1/set=tyson')}"`));
  }
  assert.match(text(at({ ...ty, you: 'cups-king' }, WHOLE[0])), /Your card, the King of Cups, is already in it as someone else/);
  assert.doesNotMatch(at({ ...ty, you: 'cups-king' }, WHOLE[0]), /Use your card/);
});

test('5. the answers to a trouble come before the way out', () => {
  for (const id of hard) for (const first of ['', 'cups-2.']) {
    const html = at(ty, `#/ritual/happen/you=wands-queen/who=me/steps=${first}${id}/ask=steps`), out = html.search(/Use only th(is card|ese cards)/);
    if (data.situations.find(s => s.card === id).answers.every(a => first.includes(a))) continue;
    assert.ok(html.indexOf('Cards that answer it') > 0 && html.indexOf('Cards that answer it') < out, id);
    assert.doesNotMatch(html, /class="btn go"/);
  }
});

test('6. the captions on who is in it speak of the choice, never of the table, which the picture above shows', () => {
  for (const h of ['#/ritual/happen/you=wands-queen', '#/ritual/charm/you=wands-queen', '#/ritual/happen/you=wands-queen/for=cups-king/with=cups-page/ask=who']) assert.doesNotMatch(text(at(ty, h).split('class="question"')[1]), /\blies\b|\bunder\b|\babove\b|on top/);
});

test('7. Next walks through every card of a layout once', () => {
  for (const m of sets) for (const h of WHOLE) {
    const laid = [...at(m, h).matchAll(/class="laid"[^>]*data-key="([^"]+)"/g)].map(x => x[1]), next = html => html.match(/href="([^"]+)" data-replace data-key="next"/)?.[1], seen = [];
    for (let l = next(at(m, h)); l; l = next(at(m, l))) seen.push(l.match(/why=([\w-]+)/)[1]);
    assert.deepEqual(seen, laid);
  }
  assert.match(file('app/main.js'), /clearOfBox\(\);/);
});

test('8. the gentler version names every card it takes out', () => {
  for (const [people, steps] of [['cups-king', 'swords-9'], ['cups-king.cups-page', 'swords-9.swords-3'], ['', 'swords-9.cups-5.wands-5'], ['cups-king', 'cups-2.swords-9']]) {
    const parts = `you=wands-queen/${people ? `with=${people}` : 'who=me'}/steps=${steps}/about=cups`.split('/'), s = read(ty, 'happen', parts), w = warnings(ty, s).find(x => x.id.startsWith('hard'));
    const kept = w.to.match(/steps=([^/]*)/)[1].split('.'), gone = [...s.people, ...s.steps].filter(id => !kept.includes(id));
    assert.ok(people === '' || gone.length);
    for (const id of gone) assert.ok(w.label.includes(ty.byId[id].name), `${id}: ${w.label}`);
  }
  assert.equal(warnings(ty, read(ty, 'happen', 'you=wands-queen/with=cups-king/steps=swords-9.swords-4'.split('/')))[0].label, 'Gentler: without the King of Cups, let the Nine of Swords stand for a trouble, with the Four of Swords as the answer');
});

test('9. one planet is spoken of as one, and in Tyson’s set a card that carries another planet always says so', () => {
  for (const m of sets) for (const c of m.cards.filter(c => c.group === 'number')) for (const ask of ['', '/ask=planets']) assert.doesNotMatch(text(at(m, `#/ritual/happen/you=wands-queen/who=me/steps=${c.id}${ask}`)), /between them|no angles|The best of/, c.id);
  assert.match(text(at(ty, '#/ritual/happen/you=wands-queen/who=me/steps=pentacles-3')), /Mars on Aries, a sign it rules\. Scorpio would do as well\./);
  for (const m of sets) for (const h of ['#/ritual/happen/you=wands-queen/who=me/steps=cups-2/planets=Sun-Leo.Jupiter-Pisces', '#/ritual/charm/you=wands-queen/who=me/steps=cups-2/planets=Sun-Leo.Jupiter-Pisces', '#/ritual/spirit/you=wands-queen/steps=wands-2', WHOLE[4]])
    for (const card of ['sun', 'wheel-of-fortune']) assert.equal(/In Tyson’s set this card carries/.test(text(at(m, `${h}/why=${card}`).match(/class="reason"[^]*?<nav/)[0])), m === ty, `${m.system} ${h} ${card}`);
});

test('10. steps can be put in any order, and making something happen turns into a charm with its choices', () => {
  const start = '#/ritual/happen/you=wands-queen/who=me/steps=cups-2.wands-4.swords-2/about=cups/ask=steps', seen = { [start]: 0 }, queue = [start];
  while (queue.length) { const h = queue.shift(); for (const l of [...at(ty, h).matchAll(/href="([^"]+)" data-replace data-key="up\d"/g)].map(x => x[1])) if (!(l in seen)) { seen[l] = seen[h] + 1; queue.push(l); } }
  assert.equal(Object.keys(seen).length, 6);
  assert.ok(Math.max(...Object.values(seen)) <= 3);
  const [happen, charm] = WHOLE;
  assert.equal(tap(ty, tap(ty, happen, /^#\/rituals\/.*steps=/), /^#\/ritual\/charm/), happen.replace('happen', 'charm'));
  assert.equal(tap(ty, tap(ty, charm, /^#\/rituals\/.*steps=/), /^#\/ritual\/happen/), charm.replace('charm', 'happen'));
  assert.match(at(ty, tap(ty, tap(ty, '#/ritual/happen/you=wands-queen/with=cups-king/solo=1', /^#\/rituals\/.*with=/), /^#\/ritual\/charm/)), /What should the charm do\?/);
});

test('11. the birth date page shows its message and has a way on without a date', () => {
  const h = '#/ritual/reach/you=wands-queen/with=swords-king', html = at(ty, h);
  assert.match(html, /aria-describedby="born-why"[^]*id="born-why"[^>]*hidden/);
  assert.match(file('app/main.js'), /note\('born-why'/);
  assert.match(text(html), /Don’t know it\?/);
  assert.ok(links(html).includes('#/ritual/happen/you=wands-queen/with=swords-king'));
});

test('small things: Settings tells of the facing, search knows more words, and a number card leads to a ritual', () => {
  assert.match(at(gd, '#/settings'), /<th scope="col">Standard<\/th><th scope="col">Tyson<\/th>/);
  assert.match(at(ty, '#/settings'), /you face south, .*Taurus is in the east/);
  assert.match(at(gd, '#/settings'), /you face east, .*Aries is in the east/);
  for (const q of ['ritual', 'charm', 'spell', 'talisman', 'banish', 'spirit']) assert.ok(search(ty, q).pages.some(p => p.href === '#/rituals'), q);
  for (const c of ty.cards) assert.equal(links(at(ty, `#/card/${c.id}`)).includes(`#/ritual/happen/steps=${c.id}/ask=steps`), c.group === 'number', c.id);
});

test('a shared plan opens in the set it was made in, whichever set the reader uses', () => {
  for (const [mine, theirs, name] of [[ty, gd, 'Tyson’s set'], [gd, ty, 'the standard set']]) for (const h of WHOLE) {
    const shared = at(mine, h).match(/data-share="([^"]+)"/)[1], opened = at(theirs, shared), own = at(mine, h);
    const table = html => html.match(/class="spread"[^]*?<\/div>/)[0].replace(/ href="[^"]*"/g, '');
    assert.equal(table(opened), table(own), shared);
    assert.match(text(opened), new RegExp(`This plan was made in ${name}`));
    assert.doesNotMatch(text(at(mine, shared)), /This plan was made in/);
    const swap = links(opened).find(l => l === h);
    assert.ok(swap, `a way back to your own set from ${shared}`);
    assert.equal(table(at(theirs, swap)), table(at(theirs, h)));
    assert.match(at(theirs, `${shared}/at=2`), /class="guided"/);
    assert.equal(opened.match(/data-share="([^"]+)"/)[1], shared);
  }
  assert.ok(links(at({ ...gd, you: 'pentacles-page', out: ['cups-2'] }, at(ty, WHOLE[0]).match(/data-share="([^"]+)"/)[1])).some(l => l.includes('you=pentacles-page')), 'your own card is still known');
});

test('the ring starts at the quarter you face, and says so', () => {
  assert.match(text(at(ty, WHOLE[0])), /Start in the south and go with the sun: 1 Strength, .* 10 The Hierophant, .* 12 Temperance/);
  assert.match(text(at(gd, WHOLE[0])), /Start in the east and go with the sun: 1 The Emperor, .* 12 The Moon/);
});

test('until the triangle is laid the picture is only as big as the ring, whichever way the triangle goes', () => {
  const frame = html => html.match(/aspect-ratio:([\d.]+)\/([\d.]+)/).slice(1).map(Number);
  for (const m of sets) for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
    const h = `#/ritual/happen/you=wands-king/who=me/steps=${suit}-2`, parts = [1, 2, 3].map(n => frame(at(m, `${h}/at=${n}`)));
    for (const [w, t] of parts) assert.deepEqual([w, t], parts[0]);
    assert.equal(parts[0][0], parts[0][1], suit);
    assert.ok(frame(at(m, `${h}/at=4`)).some(x => x > parts[0][0]));
  }
});
