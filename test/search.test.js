import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { model, search, slips } from '../app/model.js';
import { go, render } from '../app/views.js';

const data = JSON.parse(readFileSync(new URL('../data/tarot.json', import.meta.url)));
const both = [model(data, 'tyson'), model(data)], [m] = both;
const names = q => search(m, q).cards.map(c => c.name);

test('everyday phrasing finds the card', () => {
  for (const [q, name] of Object.entries({
    '3 of swords reversed': 'Three of Swords', 'tower reversed': 'The Tower', 'upside down tower': 'The Tower', 'tower rx': 'The Tower',
    'knight of pents': 'Knight of Pentacles', '3s': 'Three of Swords', '3sword': 'Three of Swords', '10 w': 'Ten of Wands',
    'saturn in libra': 'Three of Swords', 'saturn in taurus': 'Seven of Pentacles', 'mars in aries': 'Two of Wands',
    'princess of cups': 'Page of Cups', 'jack of cups': 'Page of Cups', 'the death card': 'Death', aleph: 'The Fool', judgment: 'Judgement',
  })) assert.equal(names(q)[0], name, q);
});

test('one slip in a long word still finds it, and says so', () => {
  for (const [q, name] of [['strenght', 'Strength'], ['heirophant', 'The Hierophant'], ['magican', 'The Magician'], ['3 of swrods', 'Three of Swords']]) {
    assert.equal(names(q)[0], name, q);
    assert.ok(search(m, q).corrected, q);
  }
  assert.match(render(m, '#/search/strenght').html, /Showing results for Strength\./);
  assert.deepEqual([['abcd', 'abcd'], ['abcd', 'abdc'], ['abc', 'abcd'], ['abcd', 'abxd'], ['abcd', 'badc'], ['abc', 'abcde']].map(p => slips(...p)), [0, 1, 1, 1, 2, 2]);
});

test('two slips are allowed in a long word that one name fits, and short words must match exactly', () => {
  assert.equal(names('emporer')[0], 'The Emperor');
  assert.equal(names('3 of pentacals')[0], 'Three of Pentacles');
  assert.ok(names('pentacals').every(n => n.endsWith('of Pentacles')) && names('pentacals').length === 14);
  assert.ok(names('sad').includes('Three of Swords'));
  assert.deepEqual(names('sax'), []);
});

test('a Prince leads to both cards it could be, and says why', () => {
  assert.deepEqual(names('prince of cups'), ['King of Cups', 'Knight of Cups']);
  assert.match(render(m, '#/search/prince%20of%20cups').html, /Princes match them differently/);
});

test('everyday words lead to nearby cards', () => {
  for (const [q, id] of [['new beginnings', 'fool'], ['relationship', 'lovers'], ['career', 'pentacles-3'], ['betrayal', 'swords-3'], ['my career', 'pentacles-3'], ['love', 'empress'], ['lottery', 'pentacles-4']]) assert.ok(search(m, q).cards.some(c => c.id === id), `${q} ${id}`);
  for (const t of data.topics) for (const id of t.cards) assert.ok(m.byId[id], id);
});

test('terms lead to their pattern, grid or card', () => {
  for (const [q, href] of [['decan', '#/pattern/decans'], ['sephiroth', '#/pattern/sephiroth'], ['hebrew', '#/pattern/mothers'], ['major arcana', '#/trumps'], ["fool's journey", '#/trumps'], ['fool’s journey', '#/pattern/journey'], ['court cards', '#/courts']]) assert.ok(search(m, q).pages.some(p => p.href === href), q);
  for (const p of data.patterns) assert.ok(search(m, p.name).pages.some(x => x.href === `#/pattern/${p.id}`), p.name);
});

test('a planet and sign that no card joins are offered apart, and no card is invented', () => {
  const r = search(m, 'venus in taurus');
  assert.deepEqual([r.cards, r.parts.map(p => p.value)], [[], ['Venus', 'Taurus']]);
  assert.match(render(m, '#/search/venus%20in%20taurus').html, /No single card joins Venus and Taurus/);
});

test('a number finds both cards it could mean when the sets differ', () => {
  assert.deepEqual(names('I'), ['The Magician', 'The High Priestess']);
  assert.deepEqual(names('VII'), ['The Chariot', 'Temperance']);
  assert.deepEqual(search(both[1], 'VII').cards.map(c => c.name), ['The Chariot']);
});

test('Go opens the card when the words name one, otherwise the first thing on offer', () => {
  for (const [q, to] of [['moon', '#/card/moon'], ['sun', '#/card/sun'], ['3 of swords', '#/card/swords-3'], ['saturn', '#/part/planet/Saturn'], ['decan', '#/pattern/decans'], ['grief', '#/card/cups-5'], ['VII', '#/card/chariot'], ['zzzz', null]]) assert.equal(go(m, q), to, q);
});

test('a reversed search says where the harder side is, and finding nothing offers buttons', () => {
  assert.match(render(m, '#/search/tower%20reversed').html, /no separate reversed meanings/);
  const { html, say } = render(m, '#/search/zzzz');
  for (const h of ['#/', '#/trumps', '#/numbers', '#/courts', '#/browse']) assert.ok(html.includes(`href="${h}"`), h);
  assert.equal(say, 'Nothing found');
  assert.match(render(m, '#/search').html, /href="#\/part\/planet\/Saturn"/);
});
