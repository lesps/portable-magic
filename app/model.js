const SUIT_WORDS = { wand: 'wands', rod: 'wands', staff: 'wands', stave: 'wands', baton: 'wands', cup: 'cups', chalice: 'cups', sword: 'swords', pentacle: 'pentacles', coin: 'pentacles', disk: 'pentacles', disc: 'pentacles' };
const NUMBER_WORDS = ['zero', 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi'];
const RANKS = ['king', 'queen', 'knight', 'page'];
const has = (o, k) => Object.hasOwn(o, k);
export const roman = n => (n ? ROMAN[n].toUpperCase() : '0');

// One view of the data for a chosen system. Tyson's differences are laid over the standard set.
export function model(data, system = 'golden-dawn') {
  const tyson = system === 'tyson';
  const overlay = v => (tyson && v.tyson ? { ...v, ...v.tyson } : v);
  const elements = Object.fromEntries(Object.entries(data.elements).map(([k, v]) => [k, overlay(v)]));
  const tables = { element: elements, sign: data.signs, planet: data.planets, sephirah: Object.fromEntries(data.sephiroth.map((s, i) => [s.name, { ...s, number: i + 1 }])) };
  const cards = data.cards.map(c => {
    if (!tyson || !c.tyson) return c;
    const { value, kind, class: cls } = c.tyson;
    return { ...c, ...c.tyson, parts: [{ kind, value, gloss: tables[kind][value].gloss, pattern: `${cls}s` }] };
  });
  return { ...data, system, elements, tables, cards, byId: Object.fromEntries(cards.map(c => [c.id, c])) };
}

export const partInfo = (m, kind, value) => (has(m.tables, kind) && has(m.tables[kind], value) ? m.tables[kind][value] : undefined);

export function withPart(m, kind, value) {
  return m.cards.filter(c => c.parts.some(p => p.kind === kind && p.value === value)
    || (kind === 'sign' && (c.arc?.from.sign === value || c.arc?.to.sign === value || c.quadrant?.includes(value))));
}

const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

function readQuery(words) {
  const q = { rest: [] };
  for (const w of words) {
    const suit = Object.keys(SUIT_WORDS).find(k => w === `${k}s` || (w.length > 1 && k.startsWith(w)));
    const number = /^\d+$/.test(w) ? +w : w === 'one' ? 1 : NUMBER_WORDS.indexOf(w);
    if (['of', 'the'].includes(w)) continue;
    if (RANKS.includes(w)) q.rank = w;
    else if (number >= 0) q.number = number;
    else if (suit) q.suit = SUIT_WORDS[suit];
    else q.rest.push(w);
  }
  return q;
}

function score(c, words, q) {
  const name = fold(c.name), bare = name.replace(/^the /, ''), query = words.join(' ');
  if (name === query || bare === query) return 100;
  if (!q.rest.length) {
    if (q.suit && (q.number !== undefined || q.rank)) return c.suit === q.suit && (q.rank ? c.rank === q.rank : c.number === q.number) ? 95 : 0;
    if (q.suit && words.length === 1 && c.suit === q.suit) return 60;
    if (q.rank && !q.suit) return c.rank === q.rank ? 90 : 0;
    if (q.number !== undefined) return c.number === q.number ? 90 : 0;
  }
  if (words.length === 1 && c.group === 'trump' && c.number && ROMAN[c.number] === query) return 98;
  const every = (text, from) => words.every(w => (from ? text.split(/[^a-z0-9]+/).some(t => t.startsWith(w)) : text.includes(w)));
  if (every(name, true)) return 80;
  if (c.title && every(fold(c.title), true)) return 75;
  const keywords = fold(c.keywords.join(' '));
  if (every(keywords, true)) return 70;
  const parts = fold(c.parts.map(p => p.value).join(' '));
  if (every(parts, true)) return 60;
  if (every(`${name} ${keywords} ${parts} ${c.title ? fold(c.title) : ''}`, true)) return 50;
  return query.length > 2 && every(fold(`${c.meaning} ${c.shadow}`), true) ? 30 : 0;
}

export function search(m, text) {
  const words = fold(text).split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return { parts: [], cards: [] };
  const q = readQuery(words), one = words.join(' ');
  const parts = one.length < 3 ? [] : Object.entries(m.tables).flatMap(([kind, t]) => Object.keys(t).filter(v => fold(v).startsWith(one)).map(value => ({ kind, value })));
  const cards = m.cards.map((c, i) => ({ c, i, s: score(c, words, q) })).filter(x => x.s).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.c);
  return { parts, cards };
}
