import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { deck } from './derive.js';
import { ELEMENTS, SIGN_INFO, PLANETS, SEPHIROTH } from './patterns.js';
import { GROUPS, SOURCES } from './groups.js';
import { toneOf } from './tone.js';

const here = f => new URL(f, import.meta.url);
const text = Object.fromEntries(readFileSync(here('meanings.txt'), 'utf8').trim().split('\n').map(l => {
  const [id, keywords, meaning, shadow] = l.split('|');
  return [id, { keywords: keywords.split(', '), meaning, shadow }];
}));
const titles = Object.fromEntries(readFileSync(here('titles.txt'), 'utf8').trim().split('\n').map(l => l.split('|')));
const cap = s => s[0].toUpperCase() + s.slice(1);
const WORDS = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const gloss = { element: v => ELEMENTS[v].gloss, sign: v => SIGN_INFO[v].gloss, planet: v => PLANETS[v].gloss, sephirah: v => SEPHIROTH.find(s => s.name === v).gloss };
const part = (kind, value, pattern) => ({ kind, value, gloss: gloss[kind](value), pattern });

function parts(c) {
  if (c.group === 'trump') return [part(c.kind, c.value, `${c.class}s`)]; // the journey place is stored as c.journey
  const suit = part('element', c.element, 'suits');
  if (c.group === 'ace') return [suit, part('sephirah', c.sephirah, 'sephiroth')];
  if (c.group === 'court') return [part('element', c.rankElement, 'courts'), suit];
  return [suit, part('sephirah', c.sephirah, 'sephiroth'), part('planet', c.decan.ruler, 'decans'), part('sign', c.decan.sign, 'decans')];
}

const scenes = Object.fromEntries(readFileSync(here('scenes.txt'), 'utf8').trim().split('\n').map(l => l.split('|')));
const lines = f => readFileSync(here(f), 'utf8').trim().split('\n').map(l => l.split('|').map(x => x.trim()));
// How readers of the drawings differ, kept apart from the meaning: what is drawn, then what they read in it.
const pictures = Object.fromEntries(lines('pictures.txt').map(([id, t]) => [id, t.split(', so they read ')]));
// The sky of each drawing, by eye: the main color behind its figures.
const skies = Object.fromEntries(readFileSync(here('skies.txt'), 'utf8').trim().split('\n').flatMap(l => { const [sky, ids] = l.split(': '); return ids.split(' ').map(id => [id, sky]); }));
const symbols = Object.fromEntries(lines('symbols.txt'));
const together = Object.fromEntries(lines('together.txt'));
// Each situation leads to a number card, and `words` helps search find it.
const situations = readFileSync(here('intents.txt'), 'utf8').split('# Troubles').flatMap((half, i) => half.split('\n').filter(l => l.includes('|') && /^\w+-\d/.test(l)).flatMap(l => {
  const [id, uses, words, last] = l.split('|').map(x => x.trim());
  return uses.split(';').map(text => ({ text: text.trim(), card: id, trouble: i === 1, words, ...(i === 1 && { answers: last.split(' ') }) }));
}));
const topics = lines('topics.txt').map(([words, ids]) => ({ words: words.split(', '), cards: ids.split(', ') }));

// Every place where the sources disagree is stored with the card, never silently resolved.
const VARIANTS = {
  strength: { note: 'Older decks number this card 11 and Justice 8. The Golden Dawn swapped them so the lion meets Leo and the scales meet Libra. The swap moves this card from the {theme 4} theme to the {theme 1} theme.' },
  justice: { note: 'Older decks number this card 8 and Strength 11. The Golden Dawn swapped them so the lion meets Leo and the scales meet Libra. The swap moves this card from the {theme 1} theme to the {theme 4} theme.' },
  world: { note: 'Some Golden Dawn papers also give this card the element earth.' },
  star: { note: 'Crowley trades the Hebrew letters of The Star and The Emperor.' },
  emperor: { note: 'Crowley trades the Hebrew letters of The Star and The Emperor.' },
  'cups-page': { note: 'Portable Magic prints Aries to Cancer here, trading places with the Page of Pentacles. Book T puts each Page above the fixed sign of its own element, which gives the signs shown.' },
  'pentacles-page': { note: 'Portable Magic prints Libra to Capricorn here, trading places with the Page of Cups. Book T puts each Page above the fixed sign of its own element, which gives the signs shown.' },
};
const COURT_NOTE = 'Matched by rank, as in Portable Magic. Others match by picture, which trades the King and Knight, because the Golden Dawn figure on horseback is the one given fire.';

const cards = deck().map(c => {
  const name = c.name ?? `${c.rank ? cap(c.rank) : WORDS[c.number]} of ${cap(c.suit)}`;
  const variants = [...(VARIANTS[c.id] ? [VARIANTS[c.id].note] : []), ...(['king', 'knight'].includes(c.rank) ? [COURT_NOTE] : [])];
  return { ...c, name, ...(titles[c.id] && { title: titles[c.id], tone: toneOf(c) }), ...text[c.id], scene: scenes[c.id], sky: skies[c.id], symbol: symbols[c.id], ...(pictures[c.id] && { picture: { shows: pictures[c.id][0], read: pictures[c.id][1] } }), together: together[c.id], parts: parts(c), ...(variants.length && { variants }), ...(together[`${c.id}@tyson`] && { togetherTyson: together[`${c.id}@tyson`] }) };
});
const data = { version: 1, system: 'golden-dawn', patterns: GROUPS, elements: ELEMENTS, signs: SIGN_INFO, planets: PLANETS, sephiroth: SEPHIROTH, cards, situations, topics, sources: SOURCES };

const CACHED = ['index.html', 'style.css', 'manifest.webmanifest', 'app/main.js', 'app/model.js', 'app/views.js', 'app/buttons.js', 'app/html.js', 'app/symbols.js', 'app/ritual.js', 'app/layout.js', 'app/rules.js', 'app/grammar.js', 'app/words.js', 'app/chart.js', 'data/tarot.json', 'fonts/goudy-bookletter-1911.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

// The cache name is a hash of the cached files, so any change reaches installed copies and an unchanged build stays put.
// The pictures have their own cache, filled as cards are viewed, so an app update doesn't throw them away.
const hashOf = files => files.reduce((h, f) => h.update(f).update(readFileSync(here(`../${f}`))), createHash('sha256')).digest('hex').slice(0, 12);
export function worker() {
  return readFileSync(here('sw.template.js'), 'utf8').replace("'__NAME__'", `'tarot-by-pattern-${hashOf(CACHED)}'`).replace("'__PICTURES__'", `'tarot-by-pattern-pictures-${hashOf(readdirSync(here('../cards/'), { recursive: true }).filter(f => f.endsWith('.webp')).sort().map(f => `cards/${f}`))}'`).replace('[/*__FILES__*/]', JSON.stringify(CACHED));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(here('../data/'), { recursive: true });
  writeFileSync(here('../data/tarot.json'), JSON.stringify(data, (_, v) => (typeof v === 'string' ? v.replace(/'/g, '’') : v), 1) + '\n');
  writeFileSync(here('../sw.js'), worker());
  console.log(`${cards.length} cards, ${GROUPS.length} patterns`);
}
