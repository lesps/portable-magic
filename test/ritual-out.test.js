// Cards kept in a charm are remembered on the device, apart from the address. m.out holds them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model, outOf } from '../app/model.js';
import { render } from '../app/views.js';

const ty = model(JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url))), 'tyson');
const at = (out, hash, more) => render({ ...ty, out, ...more }, hash).html;
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const attrs = (html, name) => [...html.matchAll(new RegExp(`data-${name}="([^"]*)"`, 'g'))].map(x => x[1]);
const CHARM = '#/ritual/charm/you=wands-queen/who=me/steps=swords-6.cups-9/about=cups', KEEP = ['cups-9', 'swords-6'];

test('what is stored is read back safely: number and court cards only, each once', () => {
  assert.deepEqual(outOf(ty, 'cups-9.fool.cups-9.nope.__proto__.wands-page'), ['cups-9', 'wands-page']);
  assert.deepEqual(outOf(ty, null), []);
});

test('the rituals page lists the remembered cards and every ritual started there leaves them out', () => {
  const html = at(KEEP, '#/rituals');
  assert.match(text(html), /Out of the deck: Nine of Cups and Six of Swords/);
  for (const kind of ['happen', 'charm', 'clear', 'spirit', 'reach']) assert.match(html, new RegExp(`#/ritual/${kind}[^"]*/out=cups-9\\.swords-6"`));
  assert.match(at(['cups-10'], '#/rituals'), /all four Tens/);
});

test('an old address does not bring back a card that has been put back', () => {
  assert.match(text(at([], '#/rituals/out=cups-9')), /Is a charm out\?/);
  assert.doesNotMatch(at([], '#/rituals/ask=out/out=cups-9'), /data-back/);
});

test('each card is marked and put back with one tap, in place', () => {
  assert.deepEqual(attrs(at(KEEP, '#/rituals/ask=out'), 'back'), KEEP);
  const pick = at(KEEP, '#/rituals/ask=out/pick=cups');
  assert.ok(attrs(pick, 'out').includes('cups-8') && !attrs(pick, 'out').includes('cups-9') && !attrs(pick, 'out').includes('cups-1'));
  for (const a of pick.match(/<a [^>]*data-(out|back)=[^>]*>/g)) assert.match(a, /data-replace/);
  assert.match(text(pick), /remembers them on this device only/);
  assert.ok(attrs(at([], '#/ritual/happen/you=wands-queen/ask=out/pick=cups'), 'out').length);
});

test('a finished charm offers to remember its cards, then to put them back', () => {
  const before = at([], CHARM), after = at(KEEP, CHARM), last = at([], `${CHARM}/at=8`);
  for (const html of [before, last]) {
    assert.deepEqual(attrs(html, 'out').map(x => x.split('.').sort()), [KEEP]);
    assert.match(text(html), /remembers? .* on this device/);
    assert.deepEqual(attrs(html, 'back'), []);
  }
  assert.deepEqual(attrs(after, 'back').map(x => x.split('.').sort()), [KEEP]);
  assert.deepEqual(attrs(after, 'out'), []);
  assert.doesNotMatch(after, /class="warn"/);
});

test('a saved plan that needs a card from a charm still opens, and says so', () => {
  const html = at(['cups-9'], '#/ritual/spirit/you=wands-queen/steps=cups-9');
  assert.match(text(html), /The Nine of Cups is in your charm, so this has to wait/);
  assert.deepEqual(attrs(html, 'back'), ['cups-9']);
  assert.match(text(at(KEEP, '#/ritual/happen/you=wands-queen/who=me/steps=swords-6.cups-9/about=cups')), /The Nine of Cups and Six of Swords are in your charm/);
  assert.match(text(at(['cups-9', 'wands-2'], CHARM)), /The Nine of Cups is in your charm/);
  assert.doesNotMatch(at(['cups-9'], '#/ritual/spirit/you=wands-queen/steps=cups-2'), /in your charm/);
});

test('your own card is asked for again while it is in a charm', () => {
  assert.doesNotMatch(at(['cups-king'], '#/rituals', { you: 'cups-king' }), /href="#\/ritual\/happen\/you=/);
});

test('a number card leads to a ritual with the charm left out, or says it is in the charm', () => {
  assert.match(at(KEEP, '#/card/cups-2'), /#\/ritual\/happen\/steps=cups-2\/out=cups-9\.swords-6\/ask=steps/);
  const own = at(KEEP, '#/card/cups-9');
  assert.match(text(own), /in your charm/);
  assert.doesNotMatch(own, /ritual\/happen/);
});

test('Settings and About say what is remembered', () => {
  assert.match(text(at(KEEP, '#/settings')), /Nine of Cups and Six of Swords .*on this device only/);
  assert.match(text(at([], '#/settings')), /No cards are out/);
  assert.match(text(at([], '#/about')), /remembers three things, on your device only/);
});
