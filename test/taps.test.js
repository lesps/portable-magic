import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model, systemFor, withPart, reason } from '../app/model.js';
import { render } from '../app/views.js';
import { cardPicker, signGrid } from '../app/buttons.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const data = JSON.parse(read('data/tarot.json')), ty = model(data, 'tyson'), gd = model(data), sets = [ty, gd];
const links = html => [...html.matchAll(/href="(#[^"]*)"/g)].map(x => x[1]);
const cardsOn = (m, hash) => new Set(links(render(m, hash).html).filter(h => h.startsWith('#/card/')).map(h => h.slice(7)));
const pages = m => ['#/', '#/pick/cups', '#/pick/7', '#/pick/king', '#/trumps', '#/numbers', '#/courts', '#/browse', '#/topic/cups', '#/search', '#/search/love', '#/settings', '#/about', '#/rituals', '#/rituals/rules', '#/nope',
  ...m.cards.map(c => `#/card/${c.id}`), ...m.patterns.map(p => `#/pattern/${p.id}`), ...Object.entries(m.tables).flatMap(([k, t]) => Object.keys(t).map(v => `#/part/${k}/${v}`))];

test('two taps from the start reach every suit card, in either order, and every trump', () => {
  const start = links(render(ty, '#/').html).filter(h => h.startsWith('#/pick/')), suits = data.cards.filter(c => c.suit).map(c => c.id).sort();
  const via = test => [...new Set(start.filter(h => test(h.slice(7))).flatMap(h => [...cardsOn(ty, h)]))].sort();
  const isSuit = s => ['wands', 'cups', 'swords', 'pentacles'].includes(s);
  assert.equal(suits.length, 56);
  assert.deepEqual(via(isSuit), suits);
  assert.deepEqual(via(s => !isSuit(s)), suits);
  assert.ok(links(render(ty, '#/').html).includes('#/trumps'));
  assert.deepEqual([...cardsOn(ty, '#/trumps')].sort(), data.cards.filter(c => c.group === 'trump').map(c => c.id).sort());
});

test('a choice is marked, and changing it replaces the step', () => {
  const { html } = render(ty, '#/pick/cups');
  assert.equal(html.match(/aria-current="true"/g).length, 1);
  assert.match(html, /href="#\/pick\/swords"[^>]*data-replace/);
  assert.match(render(ty, '#/pick/eleven').title, /not found/i);
});

test('the picker can be limited, and says why a card is taken', () => {
  const html = cardPicker(ty, { suit: 'cups', allow: c => c.group === 'number', taken: c => (c.number === 2 ? 'In your charm' : ''), to: id => `#/x/${id}` });
  assert.equal(links(html).filter(h => h.startsWith('#/x/')).length, 8);
  assert.match(html, /In your charm/);
});

test('Browse leads to all 33 parts, and the sign grid follows the decan rule', () => {
  const on = new Set(links(render(ty, '#/browse').html));
  for (const [k, t] of Object.entries(ty.tables)) for (const v of Object.keys(t)) assert.ok(on.has(`#/part/${k}/${v}`), v);
  const signs = links(signGrid(ty)).map(h => h.split('/').pop());
  assert.deepEqual(signs, ['Aries', 'Cancer', 'Libra', 'Capricorn', 'Leo', 'Scorpio', 'Aquarius', 'Taurus', 'Sagittarius', 'Pisces', 'Gemini', 'Virgo']);
  for (const c of data.cards.filter(c => c.group === 'number')) {
    const at = signs.indexOf(c.decan.sign);
    assert.deepEqual([Object.keys(ty.elements)[at % 4], Math.floor(at / 4)], [c.element, Math.floor((c.number - 2) / 3)], c.id);
  }
});

test('every situation leads to its card, and together they cover all 36 number cards', () => {
  const reached = new Set();
  for (const s of ['wands', 'cups', 'swords', 'pentacles']) {
    assert.ok(links(render(ty, '#/browse').html).includes(`#/topic/${s}`));
    for (const id of cardsOn(ty, `#/topic/${s}`)) reached.add(id);
  }
  assert.deepEqual([...reached].sort(), data.cards.filter(c => c.group === 'number').map(c => c.id).sort());
});

test('from a card, the same rank or theme is one tap away, and so is its grid', () => {
  for (const m of sets) for (const c of m.cards) {
    const on = links(render(m, `#/card/${c.id}`).html);
    if (c.suit) for (const s of ['wands', 'cups', 'swords', 'pentacles']) assert.ok(on.includes(`#/card/${s}-${c.rank ?? c.number}`), c.id);
    if (c.journey) assert.equal(m.cards.filter(x => x !== c && x.journey?.column === c.journey.column && on.includes(`#/card/${x.id}`)).length, 2, c.id);
    assert.ok(on.includes({ trump: '#/trumps', court: '#/courts' }[c.group] ?? '#/numbers'), c.id);
  }
});

test('lists say why a card is there when it is not plain', () => {
  assert.match(render(ty, '#/part/planet/Saturn').html, /Three of Swords <span class="why">in Libra/);
  assert.match(render(ty, '#/part/sign/Libra').html, /Three of Swords <span class="why">with Saturn/);
  assert.match(render(ty, '#/part/element/Fire').html, /King of Cups <span class="why">Fire, from its rank/);
  for (const kind of ['element', 'sign']) for (const v of Object.keys(ty.tables[kind])) for (const c of withPart(ty, kind, v)) if (c.group === 'court') assert.ok(reason(c, kind, v).includes(v), `${c.id} ${v}`);
});

test("Tyson's set shows on a first visit and over the old switch's saved value", () => {
  assert.deepEqual([null, undefined, 'golden-dawn', 'tyson', 'standard'].map(systemFor), ['tyson', 'tyson', 'tyson', 'tyson', 'golden-dawn']);
  assert.match(read('app/main.js'), /'tarot-by-pattern:set'/);
  assert.match(render(ty, '#/settings').html, /id="tyson"[^>]* checked/);
  assert.doesNotMatch(render(gd, '#/settings').html, /id="tyson"[^>]* checked/);
});

test('exactly six trumps and two directions say what the other set does', () => {
  for (const [m, word] of [[ty, /Most decks/], [gd, /Tyson/]]) {
    const noted = m.cards.filter(c => render(m, `#/card/${c.id}`).html.includes('class="differs"'));
    assert.deepEqual(noted.map(c => c.id).sort(), ['chariot', 'high-priestess', 'magician', 'sun', 'temperance', 'wheel-of-fortune']);
    for (const c of noted) assert.match(render(m, `#/card/${c.id}`).html.match(/class="differs">([^<]*)/)[1], word, c.id);
    assert.deepEqual(Object.keys(m.elements).filter(e => render(m, `#/part/element/${e}`).html.includes('class="differs"')), ['Air', 'Earth']);
  }
  assert.match(render(ty, '#/card/magician').html, /Most decks: trump I, linked to Beth\. The picture is printed as I\./);
  for (const m of sets) {
    const grid = render(m, '#/trumps').html;
    for (const id of ['sun', 'wheel-of-fortune']) {
      const note = render(m, `#/card/${id}`).html.match(/class="differs">([^<]*)/)[1].trim(), cell = grid.match(new RegExp(`#/card/${id}">.*?cell-note">([^<]*)`))[1];
      assert.equal(note, `Tyson links this card to ${id === 'sun' ? 'Jupiter. Most decks link it to the Sun' : 'the Sun. Most decks link it to Jupiter'}.`);
      for (const p of ['Sun', 'Jupiter']) assert.ok(cell.includes(p), `${id} ${cell}`);
    }
  }
  assert.equal(render(ty, '#/trumps').html.match(/printed as/g).length, 4);
  assert.doesNotMatch(render(gd, '#/trumps').html, /printed as/);
});

test('the trump grid notes all six changed cards in both sets, and never says the same thing twice', () => {
  const expected = {
    tyson: { magician: 'printed as I', 'high-priestess': 'printed as II', chariot: 'printed as VII', temperance: 'printed as XIV', sun: 'Jupiter here, the Sun in most decks', 'wheel-of-fortune': 'the Sun here, Jupiter in most decks' },
    'golden-dawn': { magician: 'II in Tyson’s set', 'high-priestess': 'I in Tyson’s set', chariot: 'XIV in Tyson’s set', temperance: 'VII in Tyson’s set', sun: 'the Sun here, Jupiter in Tyson’s set', 'wheel-of-fortune': 'Jupiter here, the Sun in Tyson’s set' },
  };
  for (const m of sets) {
    const notes = Object.fromEntries([...render(m, '#/trumps').html.matchAll(/<a class="cell"[^>]*href="#\/card\/([^"]+)">(.*?)<\/a>/g)].flatMap(([, id, html]) => { const n = html.match(/cell-note">([^<]*)/); return n ? [[id, n[1]]] : []; }));
    assert.deepEqual(notes, expected[m.system]);
    for (const n of Object.values(notes)) { const both = n.match(/^(.+) here, (.+) in /); if (both) assert.notEqual(both[1], both[2], n); }
  }
});

test('Next runs through the trumps by number in both sets', () => {
  for (const m of sets) {
    let hash = '#/card/fool';
    for (let n = 0; n <= 21; n += 1) {
      assert.equal(m.byId[hash.slice(7)].number, n);
      hash = render(m, hash).html.match(/class="next" href="([^"]+)"/)[1];
    }
  }
});

test('themes show in both sets, and two are renamed where Tyson changes who shares them', () => {
  const theme = (m, i) => m.cards.filter(c => c.journey?.column === i).map(c => c.id);
  assert.deepEqual(theme(ty, 1), ['high-priestess', 'strength', 'devil']);
  assert.deepEqual(theme(ty, 2), ['magician', 'hermit', 'tower']);
  for (const i of [3, 4, 5, 6, 7]) assert.deepEqual(theme(ty, i).sort(), theme(gd, i).sort());
  const names = m => m.patterns[0].columns.map(c => c.name);
  assert.deepEqual(names(ty).map((n, i) => n === names(gd)[i]), [false, false, true, true, true, true, true]);
  for (const m of sets) assert.equal(render(m, '#/trumps').html.match(/class="theme"/g).length, 7);
});

test('all 22 trumps have a drawing in the grid', () => assert.equal(render(ty, '#/trumps').html.match(/<img/g).length, 22));

test('no page calls a theme a column or a stage a row', () => {
  for (const m of sets) for (const h of ['#/', '#/trumps', '#/pattern/journey', ...m.cards.map(c => `#/card/${c.id}`)]) assert.doesNotMatch(render(m, h).html.replace(/<[^>]+>/g, ' '), /\bcolumns?\b|rows of seven|\{theme/i, h);
});

test('every page has one main heading and a known section', () => {
  for (const h of pages(ty)) {
    const r = render(ty, h);
    assert.equal(r.html.match(/<h1/g)?.length, 1, h);
    if (h !== '#/nope') assert.ok(['cards', 'trumps', 'numbers', 'browse', 'rituals', 'search', 'settings', 'about'].includes(r.section), h);
  }
  const shell = read('index.html');
  for (const s of ['cards', 'trumps', 'numbers', 'browse', 'rituals', 'search', 'settings', 'about']) assert.ok(shell.includes(`data-section="${s}"`), s);
});

test('the grids give every number its meaning and every court its keyword, and no mark is a triangle', () => {
  const n = render(ty, '#/numbers').html, c = render(ty, '#/courts').html.replaceAll('\u00AD', '');
  for (const s of ty.sephiroth) assert.ok(n.includes(s.gloss), s.name);
  for (const x of ty.cards.filter(x => x.group === 'court')) assert.ok(c.includes(`>${x.keywords[0]}<`) && c.includes(x.pair), x.id);
  for (const h of pages(ty)) assert.doesNotMatch(render(ty, h).html, /[▲▼◆]/, h);
});

test('every card says how its parts make its meaning, and names at least two of them', () => {
  const word = p => [p.value, ...(p.kind === 'sephirah' ? [['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][Object.keys(ty.tables.sephirah).indexOf(p.value)], ...(p.value === 'Chokmah' ? ['first impulse'] : [])] : [])];
  for (const m of sets) for (const c of m.cards) {
    const text = c.together.toLowerCase(), theme = c.journey && m.patterns[0].columns[c.journey.column - 1].name;
    const found = c.parts.filter(p => word(p).some(w => new RegExp(`\\b${w}\\b`, 'i').test(text))).length + (theme && new RegExp(`\\b${theme}\\b`, 'i').test(text) ? 1 : 0) + (c.id === 'fool' && text.includes('aleph') ? 1 : 0);
    assert.ok(found >= 2, `${m.system} ${c.id}: ${c.together}`);
    assert.doesNotMatch(text, /the theme is/, c.id);
    assert.ok(render(m, `#/card/${c.id}`).html.includes('Together:'), c.id);
  }
  assert.equal(new Set(ty.cards.map(c => c.together)).size, 78);
});

test('each pattern opens in plain words and shows both its dates', () => {
  const home = render(ty, '#/').html;
  for (const p of data.patterns) {
    const html = render(ty, `#/pattern/${p.id}`).html;
    assert.ok(p.short.length > 30 && p.example.length > 30 && html.includes('In short') && html.includes('For example'), p.id);
    for (const h of [home, html]) assert.ok(h.includes(p.layers.base) && h.includes(p.layers.link), p.id);
    assert.ok(html.indexOf('<details') < html.indexOf('Sources</h2>'), p.id);
  }
});

test('the sixteen cards that readers of the drawings see differently say so beside the meaning', () => {
  const noted = ty.cards.filter(c => c.picture);
  assert.equal(noted.length, 16);
  for (const c of noted) { const { html } = render(ty, `#/card/${c.id}`); assert.ok(html.indexOf('In the picture:') < html.indexOf('Where it comes from'), c.id); }
  assert.match(render(ty, '#/card/pentacles-4').html, /a man clutching his coins\. Readers who go by it say possessiveness\./);
});
