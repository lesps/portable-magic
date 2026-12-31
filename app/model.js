const SUIT_WORDS = { wand: 'wands', rod: 'wands', staff: 'wands', stave: 'wands', baton: 'wands', cup: 'cups', chalice: 'cups', sword: 'swords', pentacle: 'pentacles', coin: 'pentacles', disk: 'pentacles', disc: 'pentacles' };
const SUIT_LETTERS = { w: 'wands', c: 'cups', s: 'swords', p: 'pentacles' };
const NUMBER_WORDS = ['zero', 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi'];
const RANK_WORDS = { king: 'king', queen: 'queen', knight: 'knight', page: 'page', princess: 'page', jack: 'page', knave: 'page' };
const SKIP = ['of', 'the', 'in', 'a', 'an', 'and', 'card', 'cards'];
const REVERSED = ['reversed', 'reverse', 'reversal', 'rx', 'inverted'];
const GRIDS = [
  { href: '#/trumps', label: 'The trumps, in their grid', aka: ['major arcana', 'majors', 'trumps', "fool's journey"] },
  { href: '#/numbers', label: 'The number cards, in their grid', aka: ['minor arcana', 'number cards', 'pips'] },
  { href: '#/courts', label: 'The court cards, in their grid', aka: ['court cards', 'courts', 'face cards'] },
  { href: '#/rituals', label: 'Rituals', aka: ['rituals', 'charms', 'spells', 'magic', 'talismans', 'banishing', 'spirits', 'evocation'] },
];
const has = (o, k) => Object.hasOwn(o, k);
export const roman = n => (n ? ROMAN[n].toUpperCase() : '0');

// The cards kept in a charm, as stored on the device: ids joined by dots.
export const outOf = (m, stored) => [...new Set((stored ?? '').split('.'))].filter(id => Object.hasOwn(m.byId, id) && ['number', 'court'].includes(m.byId[id].group));

// The standard set is the default. Only an explicit choice turns Tyson's on.
export const systemFor = stored => (stored === 'tyson' ? 'tyson' : 'golden-dawn');

// One view of the data for a chosen system. Tyson's differences are laid over the standard set.
// A card that differs keeps the other set's values in `other`, so its page can name them.
export function model(data, system = 'golden-dawn') {
  const tyson = system === 'tyson';
  const elements = Object.fromEntries(Object.entries(data.elements).map(([k, v]) => [k, v.tyson ? { ...v, ...(tyson && v.tyson), other: tyson ? v.direction : v.tyson.direction } : v]));
  const tables = { element: elements, sign: data.signs, planet: data.planets, sephirah: Object.fromEntries(data.sephiroth.map((s, i) => [s.name, { ...s, number: i + 1 }])) };
  const cards = data.cards.map(c => {
    const base = { ...c, ...(c.group === 'trump' && { printed: c.number }), ...(tyson && c.togetherTyson && { together: c.togetherTyson }) };
    if (!c.tyson) return base;
    if (!tyson) return { ...base, other: c.tyson };
    const { value, kind, class: cls } = c.tyson;
    return { ...base, ...c.tyson, other: { number: c.number, letter: c.letter, kind: c.kind, value: c.value }, parts: [{ kind, value, gloss: tables[kind][value].gloss, pattern: `${cls}s` }] };
  });
  const trumps = cards.filter(c => c.group === 'trump').sort((a, b) => a.number - b.number);
  const patterns = data.patterns.map(p => (tyson && p.tysonColumns ? { ...p, columns: p.columns.map((c, i) => p.tysonColumns[i + 1] ?? c) } : p));
  return { ...data, system, inSystem: other => model(data, other), elements, tables, patterns, cards: [...trumps, ...cards.filter(c => c.group !== 'trump')], byId: Object.fromEntries(cards.map(c => [c.id, c])) };
}

export const partInfo = (m, kind, value) => (has(m.tables, kind) && has(m.tables[kind], value) ? m.tables[kind][value] : undefined);

export function withPart(m, kind, value) {
  return m.cards.filter(c => c.parts.some(p => p.kind === kind && p.value === value)
    || (kind === 'sign' && (c.arc?.from.sign === value || c.arc?.to.sign === value || c.quadrant?.includes(value))));
}

// Why a card is on a part's page, where the reason isn't plain from its name.
export function reason(c, kind, value) {
  if (c.group === 'number' && kind === 'planet') return `in ${c.decan.sign}`;
  if (c.group === 'number' && kind === 'sign') return `with ${c.decan.ruler}`;
  if (c.group !== 'court') return '';
  if (kind === 'element') return c.rankElement === c.element ? `${value} twice, from its rank and its suit` : `${value}, from its ${c.rankElement === value ? 'rank' : 'suit'}`;
  if (c.quadrant) return `${value} is in its quarter of the sky`;
  return c.arc.from.sign === value ? `covers the last third of ${value}` : `covers the first two thirds of ${value}`;
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\p{M}'’]/gu, '').replace(/judgment/g, 'judgement');
const tokens = s => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
const plain = s => tokens(s).filter(w => !SKIP.includes(w)).join(' ');
const singular = w => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const suitOf = (w, short) => (w.length === 1 ? (short ? SUIT_LETTERS[w] : undefined) : SUIT_WORDS[Object.keys(SUIT_WORDS).find(k => k.startsWith(singular(w)))]);
const rankOf = w => (has(RANK_WORDS, w) ? RANK_WORDS[w] : has(RANK_WORDS, singular(w)) ? RANK_WORDS[singular(w)] : undefined);
const numberOf = w => (/^\d+$/.test(w) ? +w : w === 'one' ? 1 : Math.max(NUMBER_WORDS.indexOf(w), NUMBER_WORDS.indexOf(w === 'sixes' ? 'six' : singular(w))));
// "3s" and "3sword" are a number and a suit; "1st" is not.
const split = w => {
  const [, n, rest] = w.match(/^(\d+)([a-z]+)$/) ?? [];
  return n && !['st', 'nd', 'rd', 'th'].includes(rest) && suitOf(rest, true) ? [n, rest] : [w];
};

function readQuery(words) {
  const q = { rest: [] }, short = words.some(w => numberOf(w) >= 0 || rankOf(w));
  for (const w of words) {
    const number = numberOf(w), rank = rankOf(w), suit = suitOf(w, short);
    if (rank) q.rank = rank;
    else if (number >= 0) Object.assign(q, { number, digit: /\d/.test(w) });
    else if (suit) q.suit = suit;
    else q.rest.push(w);
  }
  return q;
}

function score(c, words, q) {
  const name = plain(c.name), query = words.join(' '), one = words.length === 1;
  if (name === query) return 100;
  if (one && c.group === 'trump') {
    // The number printed on the card in your hand counts as well as the number in the set being shown.
    if (query === ROMAN[c.printed]) return 98;
    if (query === ROMAN[c.number]) return 97;
    if (query === fold(c.letter)) return 96;
  }
  if (!q.rest.length) {
    if (q.suit && (q.number !== undefined || q.rank)) return c.suit === q.suit && (q.rank ? c.rank === q.rank : c.number === q.number) ? 95 : 0;
    if (q.suit && one && c.suit === q.suit) return 60;
    if (q.rank && !q.suit) return c.rank === q.rank ? 90 : 0;
    if (q.number !== undefined && !q.digit) return c.suit && c.number === q.number ? 90 : 0;
    if (q.number !== undefined) return c.printed === q.number ? 91 : c.number === q.number ? 90 : 0;
  }
  const every = text => { const t = tokens(text); return words.every(w => t.some(x => x.startsWith(w))); };
  if (every(name)) return 80;
  if (query.length < 2) return 0;
  if (c.title && every(c.title)) return 75;
  const keywords = c.keywords.join(' '), parts = c.parts.map(p => p.value).join(' ');
  if (every(keywords)) return 70;
  if (every(parts)) return 60;
  if (every(`${name} ${keywords} ${parts} ${c.title ?? ''}`)) return 50;
  return query.length > 2 && every(`${c.meaning} ${c.shadow}`) ? 30 : 0;
}

const starts = (phrase, query) => { const p = plain(phrase); return p === query || (query.length > 3 && p.startsWith(query)); };
function topicScores(m, test) {
  const found = {};
  for (const t of m.topics) if (t.words.some(test)) t.cards.forEach((id, i) => { found[id] ??= 25 - i; });
  return found;
}

function look(m, words) {
  const q = readQuery(words), one = words.join(' ');
  const parts = one.length < 3 ? [] : Object.entries(m.tables).flatMap(([kind, t]) => Object.keys(t).filter(v => fold(v).startsWith(one)).map(value => ({ kind, value })));
  const pages = [...GRIDS, ...m.patterns.map(p => ({ href: `#/pattern/${p.id}`, label: `The pattern: ${p.name}`, aka: [...p.aka, p.name] }))]
    .filter(p => p.aka.some(a => starts(a, one))).map(({ href, label }) => ({ href, label }));
  let topics = topicScores(m, t => starts(t, one));
  let hits = m.cards.map((c, i) => ({ c, i, s: score(c, words, q) || topics[c.id] || 0 })).filter(x => x.s);
  if (!hits.length && !parts.length && !pages.length) {
    topics = topicScores(m, t => words.includes(plain(t)));
    const uses = c => m.situations.filter(s => s.card === c.id).flatMap(s => tokens(`${s.text} ${s.words}`));
    hits = m.cards.map((c, i) => ({ c, i, s: topics[c.id] || (one.length > 2 && words.every(w => uses(c).some(u => (w.length > 3 ? u.startsWith(w) : u === w))) ? 10 : 0) })).filter(x => x.s);
  }
  hits.sort((a, b) => b.s - a.s || a.i - b.i);
  return { parts, pages, cards: hits.map(x => x.c), exact: hits[0]?.s >= 95 && !(hits[1]?.s >= 95) };
}

// How many slips turn one word into another: a letter added, missed or changed, or two neighbors swapped.
export function slips(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i || j));
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

function mend(m, words) {
  const known = [...new Set([...m.cards.flatMap(c => tokens(c.name)), ...Object.keys(SUIT_WORDS).map(k => `${k}s`), ...Object.keys(RANK_WORDS), ...Object.values(m.tables).flatMap(t => Object.keys(t).map(fold)), ...m.patterns.flatMap(p => p.aka.flatMap(tokens))])];
  return words.map(w => {
    if (w.length < 5 || known.some(k => k.startsWith(w))) return w;
    const near = known.map(k => [k, Math.abs(k.length - w.length) > 2 ? 9 : slips(w, k)]), two = near.filter(([, n]) => n === 2);
    return near.find(([, n]) => n === 1)?.[0] ?? (w.length > 6 && two.length === 1 ? two[0][0] : w); // two slips only in a long word that one name fits
  });
}

export function search(m, text) {
  const none = { parts: [], pages: [], cards: [], exact: false }, raw = tokens(text.replace(/upside.?down/gi, 'reversed')).flatMap(split);
  const reversed = raw.length > 1 && raw.some(w => REVERSED.includes(w)), kept = raw.filter(w => !SKIP.includes(w) && !(reversed && REVERSED.includes(w)));
  const words = kept.length ? kept : raw;
  if (!words.length) return none;
  const flag = r => (reversed ? { ...r, reversed } : r), empty = r => !r.cards.length && !r.parts.length && !r.pages.length;
  if (words.some(w => singular(w) === 'prince')) {
    const { suit } = readQuery(words), cards = m.cards.filter(c => ['king', 'knight'].includes(c.rank) && (!suit || c.suit === suit));
    return flag({ ...none, cards, prince: true });
  }
  let r = look(m, words);
  if (!empty(r)) return flag(r);
  const mended = mend(m, words);
  if (mended.join() !== words.join() && !empty(r = look(m, mended))) return flag({ ...r, corrected: mended.join(' ') });
  // Real parts that no single card joins, such as Venus and Taurus: offer each one.
  const parts = words.map(w => Object.entries(m.tables).flatMap(([kind, t]) => Object.keys(t).filter(v => fold(v) === w).map(value => ({ kind, value })))[0]);
  return flag(parts.every(Boolean) ? { ...none, parts, apart: true } : none);
}
