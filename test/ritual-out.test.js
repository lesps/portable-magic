// Cards kept in a charm are remembered on the device and never in an address. m.out holds them.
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

test('the rituals page lists the remembered cards and says so in a sentence that stands alone', () => {
  const html = at(KEEP, '#/rituals');
  assert.match(text(html), /Out of the deck: Nine of Cups and Six of Swords/);
  assert.match(text(html), /They’re in your charm until you say they’re back\./);
  assert.match(text(at(['cups-9'], '#/rituals')), /It’s in your charm until you say it’s back\./);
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

test('a number card leads to a ritual, or says it is in the charm', () => {
  assert.match(at(KEEP, '#/card/cups-2'), /#\/ritual\/happen\/steps=cups-2\/ask=steps/);
  const own = at(KEEP, '#/card/cups-9');
  assert.match(text(own), /in your charm/);
  assert.doesNotMatch(own, /ritual\/happen/);
});

test('Settings and About say what is remembered', () => {
  assert.match(text(at(KEEP, '#/settings')), /Nine of Cups and Six of Swords .*on this device only/);
  assert.match(text(at([], '#/settings')), /No cards are out/);
  assert.match(text(at([], '#/about')), /remembers three things, on your device only/);
});

const links = html => [...html.matchAll(/href="(#[^"]*)"/g)].map(x => x[1]);
const STEPS = '#/ritual/happen/you=wands-queen/who=me/out=swords-6/ask=steps';
const blocked = html => [...html.matchAll(/class="btn off wide">(.*?)<small>In your charm/g)].map(x => text(x[1]).trim());

test('a card marked back can be used again, whatever an old address says', () => {
  const html = at(['cups-9'], `${STEPS}/suit=swords`);
  assert.deepEqual(blocked(html), []);
  assert.ok(links(html).some(h => h.includes('steps=swords-6')));
  assert.match(text(html), /Out Nine of Cups/);
  assert.doesNotMatch(html.match(/class="sofar"[^]*?<\/ul>/)[0], /Six of Swords/);
});

test('a card that is out is blocked, whatever the address leaves out', () => {
  for (const h of [`${STEPS}/suit=cups`, '#/ritual/spirit/you=wands-queen/suit=cups/ask=steps']) {
    const html = at(['cups-9'], h);
    assert.ok(blocked(html).length, h);
    assert.ok(!links(html).some(l => /steps=cups-9/.test(l)), h);
  }
});

test('a link opened by someone else goes by their charm, not the sender’s', () => {
  const shared = at(KEEP, '#/ritual/happen/you=wands-queen/who=me/steps=cups-2').match(/data-share="([^"]+)"/)[1];
  assert.doesNotMatch(shared, /out=/);
  for (const h of [shared, `${shared}/out=cups-9.swords-6`]) {
    const theirs = at([], h);
    assert.doesNotMatch(theirs, /in your charm/i);
    for (const suit of ['cups', 'swords']) assert.deepEqual(blocked(at([], `${h}/ask=steps/suit=${suit}`)), []);
  }
});

test('an old link with cards marked as out still opens, and leads nowhere with them', () => {
  for (const h of ['#/rituals/out=swords-6', '#/rituals/ask=out/out=swords-6', STEPS, '#/ritual/happen/you=wands-queen/who=me/steps=swords-6/out=swords-6', `${CHARM}/out=cups-9.swords-6`, '#/ritual/clear/you=wands-queen/out=cups-10']) {
    const html = at(['cups-2'], h);
    assert.match(html, /<h1>/);
    assert.doesNotMatch(html, /can’t go together/);
    assert.doesNotMatch(html, /\/out=/, h);
  }
});

test('the list of cards that are out is the device’s own, from inside a ritual too', () => {
  assert.deepEqual(attrs(at(['cups-9'], '#/ritual/happen/you=wands-queen/who=me/out=swords-6/ask=out'), 'back'), ['cups-9']);
});

test('after remembering a charm, the first line says which cards are out', () => {
  const to = at([], CHARM).match(/<a [^>]*href="([^"]+)"[^>]*data-out=/)[1], html = at(KEEP, to);
  assert.match(text(html), /^ ?Rituals Remembered: the Nine of Cups and Six of Swords are out\./);
  assert.match(render({ ...ty, out: KEEP }, to).say, /^Remembered/);
  assert.doesNotMatch(at([], to), /Remembered/);
  assert.doesNotMatch(at(KEEP, '#/rituals'), /Remembered/);
  assert.match(at(KEEP, '#/ritual/happen/ask=kept'), /<h1>/);
});
