// The ritual pages. Every choice lives in the address, one question to a screen, so Back undoes one tap.
import { esc, cap, symbol, cardHref, head, land, stamp, picture, RANKS } from './html.js';
import { cardPicker, signGrid, planetButtons, areaButtons, link, off, AREAS } from './buttons.js';
import { RULES, table, build, draft, check, placements, angles, score, aspect, isHard, echoes, tens } from './rules.js';
import { GRAMMAR } from './grammar.js';
import { BOOKS, LINES, WORDS } from './words.js';
import { spread, mini } from './layout.js';
import { chart } from './chart.js';
import { systemFor } from './model.js';

const KIND = {
  happen: { name: 'Make something happen', short: 'One wish, or a few steps in order', ask: 'What do you want to happen?' },
  charm: { name: 'Make a charm', short: 'One to three cards that you keep with you', ask: 'What should the charm do?' },
  clear: { name: 'Clear a space', short: 'Settle a room, or end one thing before another starts' },
  spirit: { name: 'Call a card’s spirit', short: 'Ask one number card for help with what it stands for', ask: 'What do you want help with?' },
  reach: { name: 'Reach out to someone', short: 'Feel close to a person who is far away or has died' },
};
const COLOR = { Fire: 'red', Water: 'blue', Air: 'deep yellow', Earth: 'deep green' };
const TEMPERS = { wands: 'Bold', cups: 'Gentle', swords: 'Sharp', pentacles: 'Steady' };
const TEMPER = { wands: 'Quick, bold and warm', cups: 'Gentle, feeling and dreamy', swords: 'Sharp, talkative and curious', pentacles: 'Steady, practical and patient' };
const CARE = ['wands-9b', 'swords-4']; // situations about health
const MARK = { favorable: '+ favorable', mixed: '± mixed', difficult: '− difficult' };

// Address: #/ritual/happen/you=wands-queen/steps=pentacles-3.wands-4b. A "b" picks a card's second situation.
const NAMES = { set: 'set', you: 'you', under: 'for', people: 'with', who: 'who', steps: 'steps', solo: 'solo', about: 'about', planets: 'planets', sky: 'sky', maybe: 'maybe', stay: 'stay', quiet: 'quiet', ask: 'ask', trouble: 'trouble', suit: 'suit', by: 'by', pick: 'pick', planet: 'planet', why: 'why', at: 'at' };
const bare = raw => raw.replace(/b$/, '');
const ids = s => s.steps.map(bare);
const suitOf = id => id.split('-')[0];

export function read(m, kind, parts) {
  const v = Object.fromEntries(parts.filter(p => p.includes('=')).map(p => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)]));
  const get = k => (Object.hasOwn(v, NAMES[k]) ? v[NAMES[k]] : ''), group = id => Object.hasOwn(m.byId, id) && m.byId[id].group;
  const some = (k, ok) => get(k).split('.').filter(ok), one = (k, xs) => (xs.includes(get(k)) ? get(k) : ''), suits = Object.values(m.elements).map(e => e.suit);
  const onto = k => some(k, p => p.includes('-')).map(p => p.split('-')).filter(([p, ...z]) => Object.hasOwn(m.planets, p) && z.every(x => Object.hasOwn(m.signs, x))), pairs = onto('planets');
  return { kind, set: one('set', ['tyson', 'standard']), you: group(get('you')) === 'court' ? get('you') : '', under: some('under', x => group(x) === 'court'), people: some('people', x => group(x) === 'court'), who: one('who', ['me']),
    steps: some('steps', x => group(bare(x)) === 'number'), solo: one('solo', ['1']), about: one('about', suits), planets: get('planets') === 'off' ? 'off' : pairs.length ? Object.fromEntries(pairs) : '', sky: Object.fromEntries(onto('sky').map(([p, z]) => [p, z])), maybe: Object.fromEntries(onto('maybe').map(([p, ...z]) => [p, z])),
    out: m.out ?? [], stay: one('stay', ['1']), quiet: one('quiet', ['1']), ask: one('ask', ['you', 'who', 'for', 'with', 'steps', 'about', 'planets', 'out', 'date', 'sky', 'help', ...(kind ? [] : ['kept'])]), trouble: isHard(m, get('trouble')) ? get('trouble') : '',
    suit: one('suit', suits), by: one('by', ['card']), pick: one('pick', [...suits, ...RANKS, ...Array.from({ length: 10 }, (_, i) => `${i + 1}`)]), planet: one('planet', Object.keys(m.planets)), why: group(get('why')) ? get('why') : '', at: one('at', ['1', '2', '3', '4', '5', '6', '7', '8']) };
}
const flat = x => (Array.isArray(x) ? x.join('.') : typeof x === 'object' ? Object.entries(x).map(p => p.flat().join('-')).join('.') : x ?? '');
export const write = s => [s.kind ? `#/ritual/${s.kind}` : '#/rituals', ...Object.entries(NAMES).map(([k, name]) => [name, flat(s[k])]).filter(([, v]) => v).map(p => p.join('='))].join('/');
const REST = { ask: '', trouble: '', suit: '', by: '', pick: '', planet: '', why: '', at: '' }; // what belongs to one screen only
const next = (s, change) => write({ ...s, ...REST, ...change });
const here = (s, change) => write({ ...s, ...change });

const mixed = s => new Set(ids(s).map(suitOf)).size > 1;
const SEVEN = 7;
export const question = s => (s.ask === 'help' && !s.trouble ? 'steps' : s.ask) || (!s.kind ? '' : !s.you ? 'you' : s.kind === 'clear' ? '' : s.kind === 'spirit' ? (s.steps.length ? '' : 'steps')
  : s.kind === 'reach' ? (!s.people.length ? 'with' : Object.keys(s.sky).length === SEVEN ? '' : Object.keys(s.sky).length ? 'sky' : 'date') : !(s.who || s.under.length || s.people.length) ? 'who' : !(s.steps.length || s.solo) ? 'steps' : mixed(s) && !s.about ? 'about' : '');
const spec = s => ({ kind: s.kind, you: s.you, under: s.under, people: s.people, steps: ids(s), about: s.about, planets: s.planets || 'matched', sky: s.sky, stay: s.stay });

const situations = (m, id) => m.situations.filter(x => x.card === id);
const situation = (m, raw) => (x => x[raw.endsWith('b') ? 1 : 0] ?? x[0])(situations(m, bare(raw))).text;
const low = t => t[0].toLowerCase() + t.slice(1);
const name = (m, id) => esc(m.byId[id].name);
const theCard = (m, id) => `${m.byId[id].suit ? 'the ' : ''}${name(m, id)}`;
const and = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0]);
const planetName = p => (['Sun', 'Moon'].includes(p) ? `the ${p}` : p);
const toneMark = (m, id) => MARK[m.byId[id].tone];

// The whole wish in one sentence. A trouble in front becomes what is left behind.
export function wish(m, s) {
  if (s.kind === 'reach') return `Be close to the ${m.byId[s.people[0]].name} for a while.`;
  if (s.kind === 'spirit' && isHard(m, bare(s.steps[0]))) return `Call the spirit of the ${m.byId[bare(s.steps[0])].name}, which stands for ${low(situation(m, s.steps[0]))}.`;
  if (s.kind === 'spirit') return `Ask the spirit of the ${m.byId[bare(s.steps[0])].name} for help: ${low(situation(m, s.steps[0]))}.`;
  const t = s.steps.map(x => situation(m, x));
  if (!t.length) return `I turn my whole will to the ${s.people.map(p => m.byId[p].name).join(' and the ')}.`;
  if (t.length > 1 && m.byId[bare(s.steps[0])].tone === 'difficult') return `Out of this: ${low(t[0])}. Into this: ${t.slice(1).map(low).join(', then ')}.`;
  return `${t[0]}${t.slice(1).map(x => `, then ${low(x)}`).join('')}.`;
}

const page = (title, html, more = {}) => ({ title, section: 'rituals', html, ...more });

const SWAPS = ['happen', 'charm']; // these two are made of the same cards, so choices carry over
function soFar(m, s, on = '') {
  const items = [!on && ['Ritual', KIND[s.kind].name, next({ ...(SWAPS.includes(s.kind) ? s : { you: s.you, under: s.under }), kind: '', set: '' }, {})], s.you && ['You', m.byId[s.you].name, next(s, { ask: 'you' })],
    s.under.length && ['For', s.under.map(x => m.byId[x].name).join(', '), next(s, { ask: 'who' })], s.people.length && [s.kind === 'reach' ? 'To' : 'With', s.people.map(x => m.byId[x].name).join(', '), next(s, { ask: s.kind === 'reach' ? 'with' : 'who' })],
    s.who && !s.under.length && !s.people.length && ['Who', 'Only me', next(s, { ask: 'who' })],
    ...(on === 'steps' ? [] : s.steps).map((x, i) => [s.steps.length > 1 ? `Step ${i + 1}` : 'Wish', situation(m, x), next(s, { ask: 'steps' })]), !on && s.kind === 'reach' && ['Signs', 'From their birth', next(s, { ask: 'date' })], s.solo && ['Wish', 'The person alone', next(s, { ask: 'steps' })],
    s.about && ['About', AREAS[s.about], next(s, { ask: 'about' })], s.out.length && ['Out', s.out.map(x => m.byId[x].name).join(', '), next(s, { ask: 'out' })]].filter(Boolean);
  return items.length ? `<ul class="sofar" aria-label="Your choices. Tap one to change it.">${items.map(([k, v, to]) => `<li><a href="${to}"><small>${k}</small> ${esc(v)}</a></li>`).join('')}</ul>` : '';
}
// What the table shows at this point, in one line.
function soFarSaid(m, s, t, d) {
  const q = question(s), last = s.steps.at(-1), side = d.quarter && `the ${d.quarter}`, c = last && m.byId[bare(last)];
  if (!s.you) return 'Every ritual begins with four Aces and a ring of the twelve signs. You go in the middle.';
  if (q === 'about') return `Your cards wait in the triangle. What you pick now turns it to its side.`;
  if (c) return `The ${c.name} goes out through the triangle in ${side}.${s.kind !== 'reach' && d.on[c.decan.ruler] ? ` Its planet, ${planetName(c.decan.ruler)}, lies on ${d.on[c.decan.ruler]}.` : ''}`;
  if (s.people.length) return s.kind === 'reach' ? `The ${m.byId[s.people[0]].name} stands in the door in ${side}. ${Object.keys(s.sky).length ? 'The planets go where they were that day.' : 'Their planets come next, on the ring.'}` : `The ${m.byId[s.people.at(-1)].name} stands in the triangle. Your steps go under them.`;
  if (s.under.length) return `The ${m.byId[s.under.at(-1)].name} lies under your card.`;
  return s.kind === 'reach' ? 'You are in the middle. The other person goes in the door across the ring.' : 'You are in the middle. What you want goes out on the side of its suit.';
}
const CHANGE = { you: 'you', moved: 'you', under: 'who', person: 'who', step: 'steps', planet: 'planets' };
// The ritual taking shape: what is chosen lies face up, and the rest is an empty place with its sign.
function drawing(m, s) {
  const t = table(m), d = draft(m, { ...spec(s), kind: s.kind });
  if (!d) return '';
  const said = soFarSaid(m, s, t, d), who = d.lay.filter(l => l.up && CHANGE[l.role]).map(l => m.byId[l.card].name);
  const near = question(s) === 'steps' && !s.steps.length ? (s.suit ? t.quarter[s.suit] : 'all') : '';
  return `<div class="head drawn"><p class="over"><a href="#/rituals">Rituals</a> <span>${KIND[s.kind].name}</span></p>${spread(m, t, d, { draft: true, near, label: `The table so far: ${who.length ? who.join(', ') : 'no cards of yours yet'}. ${said}`, to: (id, l) => CHANGE[l.role] && (l.role !== 'planet' || SWAPS.includes(s.kind)) ? next(s, { ask: l.role === 'person' && s.kind === 'reach' ? 'with' : CHANGE[l.role] }) : '' })}
    <p class="said">${esc(said)}</p>${land()}</div>`;
}
const ask = (m, s, title, body, more) => page(title, `${s.ask === 'out' || !s.kind ? head(`<p class="over"><a href="#/rituals">Rituals</a> ${s.kind ? KIND[s.kind].name : ''}</p><h1>${title}</h1>`)
  : `${drawing(m, s)}<div class="question"><h1>${title}</h1></div>`}${body}${s.kind && s.ask !== 'planets' ? soFar(m, s, question(s)) : ''}`, { ...(s.kind && (s.suit || s.by || s.pick || s.planet) && { near: '.question' }), ...more });

// Four temperaments, then the four people of that suit.
function person(m, s, { title, intro, pick, taken = () => '', mine = false }) {
  const people = m.cards.filter(c => c.group === 'court' && c.suit === s.suit);
  return ask(m, s, title, `<p>${intro}</p>
    ${areaButtons(m, { to: suit => here(s, { suit }), words: TEMPER, short: TEMPERS, on: s.suit, replace: Boolean(s.suit) })}
    ${s.suit ? `<div class="people">${people.toReversed().map(c => {
      const body = `<i class="both">${picture(c)}${stamp(c)}</i><span><b>${esc(c.name)}</b><small>${esc(c.keywords.join(', '))}</small></span>`, why = taken(c.id);
      return why ? off(body, why, 'who') : link(pick(c.id), body, { cls: 'who', you: mine ? c.id : '', on: mine && s.you === c.id });
    }).join('')}</div>` : ''}`, { focus: s.suit && '.areas [aria-current]', say: s.suit && `${cap(s.suit)}. Four people to pick from.` });
}
const taken = s => id => (id === s.you ? 'That’s you' : s.under.includes(id) || s.people.includes(id) ? 'Already in it' : s.out.includes(id) ? 'In your charm' : '');

const SCREENS = {
  you: (m, s) => person(m, s, { mine: true, title: 'Which card is you?', intro: 'Your card stands at the center of every ritual. Start with the temperament that fits you best, then pick a person. Go by the words, not by age or gender. The app remembers your card on this device.',
    pick: id => next(s, { you: id, under: s.under.filter(x => x !== id), people: s.people.filter(x => x !== id) }), taken: id => (s.out.includes(id) ? 'In your charm' : '') }),
  who: (m, s) => ask(m, s, 'Who else is in it?', `
    <div class="areas">
      ${link(next(s, SWAPS.includes(s.kind) ? { who: 'me', under: [], people: [] } : { under: [] }), '<span>Only me</span>', { cls: 'wide', on: s.who && !s.under.length && !s.people.length })}
      ${link(next(s, { ask: 'for' }), `<span>I’m doing this for someone</span><small>${s.under.length ? 'add another' : 'they get the benefit'}</small>`, { cls: 'wide' })}
      ${!SWAPS.includes(s.kind) ? '' : link(next(s, { ask: 'with' }), s.kind === 'charm' ? '<span>The charm is for one person</span><small>they are the one it works on</small>' : `<span>It depends on someone</span><small>${s.people.length ? 'add another' : 'they decide, or have to do something'}</small>`, { cls: 'wide' })}
    </div>
    ${s.under.length + (SWAPS.includes(s.kind) ? s.people.length : 0) ? `<h2>In it now</h2><ul class="chosen">${[['under', 'You do this for them'], ...(SWAPS.includes(s.kind) ? [['people', s.kind === 'charm' ? 'The charm is for them' : 'It depends on them']] : [])].flatMap(([k, why]) => s[k].map(id => `<li>${stamp(m.byId[id])}<span>${name(m, id)}<small>${why}</small></span>${link(here(s, { [k]: s[k].filter(x => x !== id) }), 'Remove', { label: `Remove ${m.byId[id].name}` })}</li>`)).join('')}</ul>
    ${link(next(s, {}), 'Go on', { cls: 'go' })}` : ''}`),
  for: (m, s) => person(m, s, { title: 'Who are you doing this for?', intro: 'Pick the temperament that fits them, then a person.', pick: id => next(s, { under: [...s.under, id], who: '' }), taken: taken(s) }),
  with: (m, s) => person(m, s, { title: s.kind === 'reach' ? 'Which card is the other person?' : s.kind === 'charm' ? 'Who is the charm for?' : 'Who does it depend on?', intro: 'Pick the temperament that fits them, then a person.', pick: id => next(s, { people: s.kind === 'reach' ? [id] : [...s.people, id], who: '' }), taken: taken(s) }),
  steps,
  help: (m, s) => ask(m, s, 'Who can help with this?', `<p>${esc(situations(m, s.trouble)[0].text)} is what the ${name(m, s.trouble)} stands for. These cards answer it.</p>
    ${situationList(m, s, situations(m, s.trouble)[0].answers.flatMap(id => situations(m, id)), raw => next(s, { steps: [raw] }))}
    <p><a href="${next(s, { steps: [s.trouble] })}">Call the spirit of the ${name(m, s.trouble)} itself</a></p>`),
  about: (m, s) => ask(m, s, 'What is it mostly about?', `<p>${mixed(s) ? 'Your steps come from more than one suit, so this decides' : 'This decides'} which side of the circle the triangle goes to.</p>
    ${areaButtons(m, { to: suit => next(s, { about: suit }), words: Object.fromEntries(Object.values(m.elements).map(e => [e.suit, `${AREAS[e.suit]} <small>${e.direction}</small>`])), on: s.about })}`),
  planets,
  date,
  sky,
  out: (m, s) => ask(m, s, 'Which cards are out?', `<p>A charm keeps its cards, so they can’t be used until it ends. Tap each one that is in a charm now. The app remembers them on this device only.</p>
    ${s.out.length ? `<ul class="chosen">${s.out.map(id => `<li>${stamp(m.byId[id])}<span>${name(m, id)}</span>${link(here(s, {}), 'It’s back', { replace: true, back: id, label: `${m.byId[id].name} is back in the deck` })}</li>`).join('')}</ul>${link(next(s, {}), 'That’s all of them', { cls: 'go' })}` : ''}
    ${picker(m, s, { allow: c => c.group !== 'ace', taken: c => (s.out.includes(c.id) ? 'Already out' : ''), to: id => here(s, { pick: '' }), mark: true })}`, { focus: s.pick && '.picker [aria-current]', say: s.out.length ? `Out: ${s.out.map(id => m.byId[id].name).join(', ')}.` : 'No cards are out.' }),
};

const picker = (m, s, { allow, taken: why, to, mark }) => {
  const suit = Object.values(m.elements).some(e => e.suit === s.pick) ? s.pick : undefined;
  return cardPicker(m, { suit, rank: suit ? undefined : s.pick || undefined, base: `${here(s, { pick: '' })}/pick=`, to, allow, taken: why, mark });
};

// Situations as buttons. A card that is taken says why.
function situationList(m, s, list, to) {
  return `<ul class="situations">${list.map(x => {
    const c = m.byId[x.card], raw = `${x.card}${situations(m, x.card).indexOf(x) ? 'b' : ''}`, why = s.kind !== 'spirit' && ids(s).includes(x.card) ? 'Already in it' : s.out.includes(x.card) ? 'In your charm' : '';
    const body = `${stamp(c)}<span>${esc(x.text)}<small>${esc(c.name)}, ${toneMark(m, c.id)}</small></span>`;
    return `<li>${why ? off(body, why, 'wide') : link(to(raw), body, { cls: 'wide', el: c.element })}</li>`;
  }).join('')}</ul>`;
}

// The page only holds the field. main.js reads it, and the address gets the signs, never the date.
function date(m, s) {
  return ask(m, s, 'When were they born?', `<p>The signs that the seven planets were in that day describe this person in the ring.</p>
  <label for="born">Birth date</label><input type="date" id="born" min="1850-01-01" max="2049-12-31" aria-describedby="born-why">
  <p id="born-why" class="field-note" hidden></p>
  <button type="button" class="btn go" id="cast">Work out the seven signs</button>
  <p class="note">This happens on your device and the date isn’t kept, only the signs. The day is counted in this device’s time zone, so for someone born far away the Moon can be one sign off.</p>
  <p><a href="${next(s, { ask: 'sky', sky: {}, maybe: {} })}">You have their birth chart? Tap the signs instead</a></p>
  <p>Don’t know it? This ritual needs the seven signs. <a href="${next({ kind: 'happen', you: s.you, under: s.under, people: s.people }, {})}">Turn a simpler one toward them instead</a></p>`, { focus: '#born' });
}
export function withBirth(m, hash, day, offset) {
  const [, , kind, ...parts] = hash.split('/'), s = read(m, kind, parts), found = Object.entries(chart(day, { offset })), keep = f => Object.fromEntries(found.filter(f));
  return next(s, { sky: Object.fromEntries(Object.entries(keep(([, z]) => z.length === 1)).map(([p, [z]]) => [p, z])), maybe: keep(([, z]) => z.length > 1) });
}
function sky(m, s) {
  const p = Object.keys(m.planets).find(x => !s.sky[x]);
  if (!p) return result(m, { ...s, ...REST });
  const { [p]: options, ...rest } = s.maybe, to = z => next(s, { sky: { ...s.sky, [p]: z }, maybe: rest });
  return ask(m, s, `Where was ${planetName(p)}?`, options ? `<p>${p === 'Moon' ? `The Moon moved from ${and(options)} that day. If you know they were born early in the day, take the first. Otherwise take the one that sounds more like them.` : `${cap(planetName(p))} was on the border of ${and(options)} that day. Take the one that sounds more like them.`}</p>
    <div class="areas">${options.map(z => link(to(z), `<span>${symbol('sign', z)} ${z}</span><small>${esc(m.signs[z].gloss)}</small>`, { cls: 'wide', el: m.signs[z].element })).join('')}</div>`
    : `<p>Find ${planetName(p)} in their birth chart and tap its sign. ${cap(count(SEVEN - Object.keys(s.sky).length, 'planet'))} to go.</p>${signGrid(m, { to })}`);
}

function steps(m, s) {
  if (s.kind === 'spirit') s = { ...s, steps: [] }; // one card only, so a new pick replaces the old one
  const n = s.steps.length, used = c => (ids(s).includes(c) ? 'Already in it' : s.out.includes(c) ? 'In your charm' : ''), last = n && bare(s.steps.at(-1));
  const change = list => ({ steps: list, solo: '', about: '', planets: s.planets === 'off' ? 'off' : '' });
  const add = raw => next(s, { ...change([...s.steps, raw]), ask: n === 2 || s.kind === 'spirit' ? '' : 'steps' });
  const rows = list => situationList(m, s, list, raw => (s.kind === 'spirit' && isHard(m, bare(raw)) ? next(s, { ask: 'help', trouble: bare(raw) }) : add(raw)));
  const trouble = last && isHard(m, last) && situations(m, last)[0], answers = trouble && trouble.answers.filter(id => !used(id));
  const done = answers?.length ? `<p><a href="${next(s, {})}">${n === 1 ? 'Use only this card' : 'Use only these cards'}</a></p>` : n ? link(next(s, {}), n === 1 ? 'That’s the whole wish' : 'That’s everything', { cls: 'go' }) : '', later = answers?.length && n < 3;
  const swap = i => s.steps.map((x, j) => s.steps[j === i ? i - 1 : j === i - 1 ? i : j]);
  const own = s.suit && m.situations.filter(x => suitOf(x.card) === s.suit);
  return ask(m, s, n === 0 ? KIND[s.kind].ask : n === 3 ? 'Your three steps' : answers?.length ? 'What answers it?' : 'Anything after that?', `
    ${n ? `<ol class="chosen">${s.steps.map((raw, i) => {
      const id = bare(raw), other = situations(m, id)[raw.endsWith('b') ? 0 : 1], at = x => s.steps.map((y, j) => (i === j ? x : y));
      return `<li>${stamp(m.byId[id])}<span>${esc(situation(m, raw))}<small>${name(m, id)}, ${toneMark(m, id)}</small>${other ? `<a href="${here(s, { steps: at(raw.endsWith('b') ? id : `${id}b`) })}" data-replace data-key="or${i}">Or: ${esc(low(other.text))}</a>` : ''}${i ? `<a href="${here(s, { steps: swap(i) })}" data-replace data-key="up${i}" aria-label="Move ${name(m, id)} up">Move up</a>` : ''}</span>${link(next(s, { ...change(s.steps.filter((_, j) => j !== i)), ask: 'steps' }), 'Remove', { label: `Remove ${m.byId[id].name}` })}</li>`;
    }).join('')}</ol>${later ? '' : done}` : ''}
    ${n === 3 ? '<p class="note">Three steps are the most a ritual takes.</p>' : `
    ${answers?.length && !s.by ? `<h2>Cards that answer it</h2>${rows(answers.flatMap(id => situations(m, id)))}${done}` : ''}
    ${s.by ? `<h2>Pick the card itself</h2><p>Any number card from Two to Ten can be a step.</p>${picker(m, s, { allow: c => c.group === 'number', taken: c => used(c.id), to: add })}<p><a href="${here(s, { by: '', pick: '' })}">Pick from situations instead</a></p>${later ? done : ''}` : `
    ${n ? `<h2>${answers?.length ? 'Or something else' : 'Add another step'}</h2>` : ''}
    ${areaButtons(m, { to: suit => here(s, { suit, ask: 'steps' }), on: s.suit, replace: n > 0 || Boolean(s.suit) })}
    ${own ? `<h3>Something you want</h3>${rows(own.filter(x => !x.trouble))}<h3>Something that’s wrong</h3>${s.kind === 'spirit' ? '' : '<p class="hint">A trouble usually comes first, and the step after it is the answer.</p>'}${rows(own.filter(x => x.trouble))}` : ''}
    <p><a href="${here(s, { by: 'card', suit: '', ask: 'steps' })}">Or pick the card itself</a></p>`}
    ${s.kind === 'happen' && s.people.length && !n ? `<p><a href="${next(s, { solo: '1' })}">No steps, only the person</a></p>` : ''}`}`, { focus: s.pick ? '.picker [aria-current]' : s.suit && '.areas [aria-current]', say: s.suit && AREAS[s.suit] });
}

const count = (n, one, many = `${one}s`) => `${['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] ?? n} ${n === 1 ? one : many}`;
const verdict = ([sq, op, good], on) => Object.keys(on).length < 2 ? 'a sign it rules' : [sq && `${count(sq, 'clash', 'clashes')} (square)`, op && `${count(op, 'pull')} (opposition)`, good && count(-good, 'helpful angle')].filter(Boolean).join(', ') || 'no angles between them';
const onSigns = on => and(Object.entries(on).map(([p, z], i) => `${i ? planetName(p) : cap(planetName(p))} on ${z}`));

function oneSign(t, on) {
  const [[p, z]] = Object.entries(on), rest = t.rules[p].filter(x => x !== z);
  return `${onSigns(on)}, ${!t.rules[p].includes(z) ? `which it doesn’t rule. It rules ${and(t.rules[p])}.` : rest.length ? `a sign it rules. ${rest[0]} would do as well.` : 'the only sign it rules.'}`;
}

function planets(m, s) {
  const t = table(m), r = build(m, spec({ ...s, planets: '' })), now = build(m, spec(s)).on ?? {}, best = r.choices ?? [], same = (a, b) => flat(a) === flat(b);
  const set = on => (Object.keys(on).length ? on : 'off');
  const note = z => { // how this sign would do for the chosen planet
    const rest = Object.entries(now).filter(([p]) => p !== s.planet).map(([, x]) => aspect(t.signs, x, z));
    return rest.includes('square') ? 'clashing' : t.rules[s.planet].includes(z) && !rest.includes('opposition') ? 'good' : 'workable';
  };
  if (s.planet) return ask(m, s, `Where does ${planetName(s.planet)} go?`, `<p>${cap(planetName(s.planet))} rules ${and(t.rules[s.planet])}. “Good” is a sign it rules with nothing pulling against it. “Workable” has a pull, or isn’t its own sign. “Clashing” is a quarter of the circle from another planet you placed.</p>
    ${signGrid(m, { note, to: z => next(s, { ask: 'planets', planets: { ...now, [s.planet]: z } }) })}`);
  return ask(m, s, 'The planets', `
    <p>A planet card lies on a sign and lends the ritual its force. ${s.steps.length ? 'The app takes the planet of each step and puts it on a sign it rules.' : ''}</p>
    ${best.length ? `<h2>${best.length > 1 ? (Object.keys(best[0].on).length > 1 ? 'Best first' : 'Either sign works') : 'The one way to place them'}</h2><div class="areas">${best.map((b, i) => link(next(s, { planets: i ? b.on : '' }), `<span>${onSigns(b.on)}</span><small>${verdict(b.score, b.on)}</small>`, { cls: 'wide stack', on: same(b.on, now) })).join('')}</div>` : ''}
    <div class="areas">${link(next(s, { planets: 'off' }), '<span>Leave the planets out</span><small>a full ritual works without them</small>', { cls: 'wide', on: s.planets === 'off' })}</div>
    <h2>Place them by hand</h2>
    ${Object.keys(now).length ? `<ul class="chosen">${Object.entries(now).map(([p, z]) => `<li>${stamp(m.byId[t.planetCard[p]])}<span>${cap(planetName(p))} on ${z}<small>${name(m, t.planetCard[p])} on ${name(m, t.signCard[z])}</small></span>${link(here(s, { planets: set(Object.fromEntries(Object.entries(now).filter(([x]) => x !== p))) }), 'Remove', { label: `Remove ${planetName(p)}` })}</li>`).join('')}</ul>` : ''}
    <p>Tap a planet, then its sign.</p>
    ${planetButtons(m, { to: p => here(s, { planet: p }), chosen: Object.keys(now) })}
    ${link(next(s, {}), 'Back to the ritual', { cls: 'go' })}`);
}

// A trouble in front and an answer behind it, with no one named: what the book suggests in place of aiming a difficult card.
function gentler(m, s) {
  const hard = s.steps.filter(x => isHard(m, bare(x))), soft = s.steps.filter(x => !isHard(m, bare(x))), first = hard[0];
  const answer = soft.length ? soft : [situations(m, bare(first))[0].answers.find(id => !s.out.includes(id))].filter(Boolean);
  return { ...s, ...REST, steps: [first, ...answer].slice(0, 3), people: [], who: s.under.length ? '' : 'me', about: '', planets: s.planets === 'off' ? 'off' : '' };
}

export function warnings(m, s) {
  const t = table(m), cards = xs => and(xs.map(id => name(m, id)));
  return check(m, spec(s)).filter(p => p.level === 'should').map(p => {
    const said = id => esc(low(situation(m, s.steps.find(x => bare(x) === id))));
    const easier = () => { const g = gentler(m, s); const [hard, ...answer] = ids(g).map(id => theCard(m, id)), gone = [...s.people, ...ids(s).filter(id => !ids(g).includes(id))].map(id => theCard(m, id));
      return [next(g, {}), `Gentler: ${gone.length ? `without ${and(gone)}, ` : ''}let ${hard} stand for a trouble${answer.length ? `, with ${and(answer)} as the answer` : ''}`]; };
    const dir = suit => t.quarter[suit], known = {
      'hard-person': () => [`${cards(p.cards)} on a person asks for this in their life: ${p.cards.map(said).join('; ')}. The book says a responsible magician doesn’t aim such a card at anyone, and that harm tends to come back (page 140).`, ...easier()],
      'hard-outcome': () => [`${cards(p.cards)} ${p.cards.length > 1 ? 'are difficult cards' : 'is a difficult card'}. ${s.steps.length === 1 ? 'On its own' : 'As a later step'} it is what the ritual asks for: ${p.cards.map(said).join('; ')}. The book suggests using it for a trouble you want to contain (page 140).`, ...easier()],
      quarter: () => [`Your steps are all ${cap(suitOf(ids(s)[0]))}, which belongs in the ${dir(suitOf(ids(s)[0]))}. You sent the triangle to the ${dir(s.about)}.`, next(s, { about: '' }), `Move it to the ${dir(suitOf(ids(s)[0]))}`],
      'rules-sign': () => [`${esc(cap(and(p.cards.map(planetName))))} ${p.cards.length > 1 ? 'are' : 'is'} not on a sign ${p.cards.length > 1 ? 'they rule' : 'it rules'}, so the force is weaker (page 126).`, next(s, { planets: '' }), 'Let the app place the planets'],
      'few-planets': () => ['More than three planets blur each other (page 131).', next(s, { ask: 'planets' }), 'Change the planets'],
      'one-person': () => ['The book aims at one person at a time, and acts for one at a time (page 153).', next(s, { ask: 'who' }), 'Change who is in it'],
      focus: () => ['A person alone gives the ritual little to work with. The book puts at least one step under them (page 147).', next(s, { ask: 'steps' }), 'Add a step'],
    };
    if (s.kind === 'spirit') {
      const id = p.cards[0], x = situations(m, id)[0].answers.find(a => !s.out.includes(a));
      return { id: p.id, text: `${name(m, id)} is a difficult card, and its spirit does what the card does: ${said(id)}. The book says harm tends to come back to whoever sends it (page 140).`, ...(x && { to: next(s, { steps: [x] }), label: `Gentler: call the spirit of the ${name(m, x)} instead` }) };
    }
    const [text, to, label] = known[p.id]();
    return { id: p.id, text, to, label };
  });
}

function reasonFor(m, s, t, r, l) {
  const c = m.byId[l.card], el = m.elements[c.element], carries = l.planet && m.system === 'tyson' && c.other && c.other.value !== c.value ? ` In Tyson’s set this card carries ${planetName(l.planet)}.` : '';
  const rulerOf = ids(s).filter(id => m.byId[id].decan.ruler === l.planet), mine = t.rules[l.planet]?.includes(l.place);
  return {
    altar: () => `The four Aces make the altar. This one is ${c.element}, in the ${el?.direction}.`,
    you: () => 'This is you, at the center where everything meets. Your card lies on top and upright.',
    moved: () => `This is you, still at the center but leaning toward the ${name(m, `${suitOf(ids(s)[0])}-1`)}, because the spirit belongs to ${m.byId[ids(s)[0]].element}.`,
    under: () => 'You do this for this person, so their card lies under yours.',
    ring: () => `One of the twelve sign cards. It stands for ${l.place}, and the ring is the same in every ritual.`,
    planet: () => (s.kind === 'reach' ? `${cap(planetName(l.planet))} was in ${l.place} when they were born.${carries}` : s.kind === 'spirit' ? `${cap(planetName(l.planet))} rules ${l.place}, one of the three signs of ${m.byId[ids(s)[0]].element}. Together the three fill the ring with it.${carries}` : `${cap(planetName(l.planet))}${rulerOf.length ? ` goes with your ${and(rulerOf.map(id => name(m, id)))}` : ' is here because you placed it'}. ${mine ? `${l.place} is a sign it rules, so it is strong there.` : `${l.place} is not a sign it rules.`}${carries}`),
    door: () => `One of the three cards of the triangle, the door your wish goes out by. It carries ${c.value}.`,
    step: () => (s.kind === 'spirit' ? `The card whose spirit you call. It stands for this: ${esc(low(situation(m, s.steps[0])))}. The book calls it the Lord or Lady of ${esc(c.title)}.` : `${s.steps.length > 1 ? `Step ${l.step}` : 'Your wish'}: ${esc(low(situation(m, s.steps[l.step - 1])))}. ${esc(c.together)}`),
    person: () => (s.kind === 'reach' ? 'The person you’re reaching. They stand in the door, across the ring from you.' : s.kind === 'charm' ? 'The charm is for this person, so their card lies on top of it.' : 'It depends on this person, so their card lies above the steps.'),
    ten: () => `The Ten is where ${c.element} is heaviest. It lies outside the ring in the ${el?.direction}, to be settled there.`,
  }[l.role]();
}

const list = (m, xs) => and(xs.map(id => name(m, id)));
const PHASE = {
  altar: ['The altar', (m, s, t, l) => `Face ${t.facing}. Lay ${and(l.filter(x => x.role === 'altar').map(x => `the ${name(m, x.card)} in the ${x.place}`))}, each with its foot at the center. ${s.under.length ? `Put the ${list(m, s.under)} in the middle. ` : ''}Lay your card, the ${name(m, s.you)}, on top and upright to you${s.kind === 'spirit' ? `, moved a little toward the ${name(m, `${suitOf(ids(s)[0])}-1`)}. If you picture light as you go, make it ${COLOR[m.byId[ids(s)[0]].element]}` : ''}.`],
  ring: ['The ring', (m, s, t, l) => `Lay the twelve sign cards around the altar, feet inward. Start in the ${t.facing} and go with the sun: ${l.map((x, i) => `<b>${i + 1}</b> ${name(m, x.card)}`).join(', ')}.`],
  planets: ['The planets', (m, s, t, l) => `Lay ${and(l.map(x => `${name(m, x.card)} on ${name(m, t.signCard[x.place])}`))}.`],
  tens: ['The Tens', (m, s, t, l) => `Lay a Ten outside the ring at each quarter: ${and(l.map(x => `${name(m, x.card)} in the ${x.place}`))}.`],
  triangle: ['The triangle', (m, s, t, l, r) => { const pile = l.filter(x => x.role !== 'door').map(x => x.card); return `Outside the ring in the ${r.quarter}, lay three cards with their feet together. The Fool points outward, The Hanged Man is on the left and Judgement on the right, as you look out from the center. ${pile.length > 1 ? `Pile these on them, in this order, so the last is on top: ${list(m, pile)}.` : `Lay the ${name(m, pile[0])} on them.`}`; }],
  send: ['The wish', () => 'Keep the wish in mind until it is clear and you can feel it. Then send it out through the triangle, from your card to the top card there.'],
  spirit: ['The call', (m, s) => `Keep the ${name(m, ids(s)[0])} and what it stands for in mind until it feels near. Then let your attention go out through the triangle to the card.`],
  reach: ['The meeting', () => 'Bring the person to mind, their face and their name, until they feel near. Then let your attention go out through the triangle to their card.'],
};

const phaseOf = (s, p) => PHASE[p.id === 'send' && ['spirit', 'reach'].includes(s.kind) ? s.kind : p.id];

function phase(m, s, t, r, p) {
  const words = (key, cards) => WORDS[key].replace('{card}', s.steps.length ? m.byId[ids(s)[0]].name : '').replace('{names}', cards.map(id => m.byId[id].name).join('. ')).replace('{quarter}', t.quarter[key.split('.')[1]] ?? '').replace('{wish}', wish(m, s));
  const touch = x => `<li>Touch ${x.cards.length > 1 ? `each of the ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][x.cards.length] ?? 'twelve'} in turn` : x.cards[0] === s.you ? 'your card' : theCard(m, x.cards[0])}${s.quiet ? '.' : ` <q>${esc(words(x.say, x.cards))}</q>`}</li>`;
  return `<p>${phaseOf(s, p)[1](m, s, t, p.lay, r)}</p>${p.touches.length ? `<p class="cue">${s.quiet ? 'Now touch these in order.' : 'Now touch these in order and say the words, aloud or in your mind.'}</p>` : ''}<ul class="touches">${p.touches.map(touch).join('')}</ul>`;
}

const isOut = (m, list) => list.filter(id => m.out?.includes(id));
const putBack = (s, list) => `<a href="${here(s, {})}" data-replace data-back="${list.join('.')}">${list.length > 1 ? 'They’re back' : 'It’s back'}</a>`;
// A saved or shared plan can need a card that is in a charm on this device.
function inCharm(m, s, r) {
  const held = (m.out ?? []).filter(id => r.lay.some(l => l.card === id));
  if (!held.length || (r.keep.length && r.keep.every(id => held.includes(id)))) return '';
  return `<p class="warn">The ${list(m, held)} ${held.length > 1 ? 'are' : 'is'} in your charm, so this has to wait until ${held.length > 1 ? 'they are' : 'it is'} back. ${putBack(s, held)}</p>`;
}
const ending = (m, s, r) => (s.kind === 'spirit' ? `<p>Say in your mind what you want help with, as plainly as you would to a person, and keep to what this card is about. You don’t have to see or hear anything. You can also ask it for a name of its own and write down what comes.</p><p>When you feel it has understood, turn your mind away. Gather the cards, the last one laid first, and shuffle them back. That closes the way.</p>`
  : s.kind === 'reach' ? `<p>Stay with the person quietly, for as long as you like. Say what you would say if they were there, and leave room for what comes back.</p><p>The way stays open while the cards lie there. To end, gather them, the last one laid first, and shuffle them back.</p>`
  : s.kind === 'charm'
  ? `<p>Lift ${r.keep.length > 1 ? `the ${list(m, r.keep)} off the triangle as one packet, in the same order` : `the ${name(m, r.keep[0])} off the triangle`}. ${r.keep.length > 1 ? 'They are' : 'It is'} the charm now. Wrap ${r.keep.length > 1 ? 'them' : 'it'} in plain paper or a small pouch and keep it close.</p>
    <p>The book prefers a charm for a single day, and a few weeks at most (page 186). After that the cards go back in the deck.</p>
    <p>Gather the other cards, the last one laid first, and shuffle them back.</p>
    ${isOut(m, r.keep).length === r.keep.length ? `<p>The app remembers that ${r.keep.length > 1 ? 'these cards are' : 'this card is'} out, on this device only. ${putBack(s, r.keep)}</p><p><a href="#/rituals">Plan another ritual</a></p>`
    : `<p>The app can remember that ${r.keep.length > 1 ? 'they are' : 'it is'} out, on this device only, and leave ${r.keep.length > 1 ? 'them' : 'it'} out of your next rituals until you say ${r.keep.length > 1 ? 'they’re' : 'it’s'} back.</p>${link(next({ you: s.you }, { ask: 'kept' }), 'Remember, and plan another ritual', { out: r.keep.join('.') })}`}`
  : `<p>${s.kind === 'clear' ? 'Let each quarter go quiet before you move on.' : 'Then let the wish go and think of something else.'} Gather the cards, the last one laid first, and shuffle them back.</p>`);

const closing = s => ({ spirit: 'Asking, and gathering up', reach: 'Being together, and gathering up' }[s.kind] ?? 'Gathering up');
const showWords = s => `<a href="${here(s, { quiet: s.quiet ? '' : '1' })}" data-replace data-key="quiet">${s.quiet ? 'Show the words' : 'Hide the words'}</a>${s.quiet ? '' : ' <a href="#/rituals/words">Where the words come from</a>'}`;
const spread_ = (m, s, t, r, more) => spread(m, t, r, { chosen: s.why, to: id => here(s, { why: id === s.why ? '' : id }), label: 'The cards on the table. Tap one to see why it is there.', ...more });
function whyBox(m, s, t, r) {
  const i = r.lay.findIndex(x => x.card === s.why), l = r.lay[i], go = (x, label, key) => (x ? `<a href="${here(s, { why: x.card })}" data-replace data-key="${key}">${label}</a>` : '<span></span>');
  return l ? `<div class="reason">${picture(m.byId[l.card])}<h2>${name(m, l.card)}</h2><p>${reasonFor(m, s, t, r, l)} <a href="${cardHref(l.card)}">See the card</a></p><nav aria-label="Cards in the order you lay them">${go(r.lay[i - 1], 'Previous', 'previous')}${go(r.lay[i + 1], 'Next', 'next')}</nav></div>`
    : `<p class="hint">Tap a card to see why it is there, or ${go(r.lay[0], 'go through them in order', 'next')}.</p>`;
}

// One part at a time, for doing it at a table.
function guided(m, s, t, r) {
  const n = +s.at, last = r.phases.length + 1, p = r.phases[n - 1], title = p ? phaseOf(s, p)[0] : closing(s), laid = { ...r, lay: r.phases.slice(0, n).flatMap(x => x.lay) };
  return page(title, `${head(`<p class="over"><a href="${next(s, {})}">${KIND[s.kind].name}</a> Part ${Math.min(n, last)} of ${last}</p><h1>${title}</h1>${p ? spread_(m, s, t, laid, { fresh: p.lay.length ? p.lay : laid.lay, numbered: p.id === 'ring' }) : ''}`, { cls: 'whole' })}
    <div class="guided">${p && s.why ? whyBox(m, s, t, laid) : ''}
    ${p ? `${phase(m, s, t, r, p)}<p>${showWords(s)}</p>` : ending(m, s, r)}</div>
    <nav class="pair" aria-label="Parts">${n > 1 ? link(next(s, { at: n - 1 }), 'Back a part') : '<span></span>'}${p ? link(next(s, { at: n + 1 }), 'Next part', { cls: 'go' }) : link('#/rituals', 'Done', { cls: 'go' })}</nav>`);
}

// A plan can come from someone else's link, with their card in the middle.
function otherCard(m, s) {
  if (!m.you || m.you === s.you) return '';
  const mine = theCard(m, m.you), taken = s.under.includes(m.you) || s.people.includes(m.you) ? 'is already in it as someone else' : s.out.includes(m.you) ? 'is in a charm' : '';
  return `<p class="warn made-for">This plan was made for ${theCard(m, s.you)}. ${taken ? `Your card, ${mine}, ${taken}, so it can’t take that place.` : `<a href="${next(s, { you: m.you })}">Use your card, ${mine}</a>`}</p>`;
}

function result(m, s) {
  const r = build(m, spec(s)), t = table(m), k = KIND[s.kind];
  if (!r.ok) return page('These cards can’t go together', `${head(`<p class="over"><a href="#/rituals">Rituals</a> ${k.name}</p><h1>These cards can’t go together</h1>`)}${soFar(m, s)}
    <ul>${r.problems.filter(p => p.level === 'must').map(p => `<li>${esc(p.text)}${p.cards.length ? ` ${list(m, p.cards)}.` : ''}</li>`).join('')}</ul><p>Tap a choice above to change it.</p>`);
  if (s.at) return guided(m, s, t, r);
  const warn = warnings(m, s), care = s.steps.some(x => CARE.includes(x)), twice = s.kind === 'charm' ? echoes(m, ids(s)) : [], planetsOn = Object.keys(r.on), hand = s.planets && s.planets !== 'off';
  return page(k.name, `
    ${head(`<p class="over"><a href="#/rituals">Rituals</a></p>
    <h1>${k.name}</h1>
    <p class="meaning">${s.kind === 'clear' ? 'All four quarters are settled, one by one.' : esc(wish(m, s))}</p>${spread_(m, s, t, r)}`, { cls: 'whole' })}
    ${warn.map(w => `<p class="warn"><b>Worth knowing:</b> ${w.text}${w.to ? ` <a href="${w.to}">${w.label}</a>` : ''}</p>`).join('')}
    ${care ? '<p class="note">This goes alongside care, not instead of it.</p>' : ''}
    ${m.guest ? `<p class="warn made-for">This plan was made in ${m.system === 'tyson' ? 'Tyson’s set. You use the standard set.' : 'the standard set. You use Tyson’s set.'} <a href="${next(s, { set: '' })}">See it in yours</a></p>` : ''}
    ${otherCard(m, s)}
    ${inCharm(m, s, r)}
    ${whyBox(m, s, t, r)}
    ${link(next(s, { at: 1 }), 'Go through it part by part', { cls: 'go' })}
    <h2>Your choices</h2>
    ${soFar(m, s)}
    ${['clear', 'reach'].includes(s.kind) && !s.under.length ? `<p><a href="${next(s, { ask: 'for' })}">Do this for someone</a></p>` : ''}
    <button type="button" class="btn" id="share" data-share="${next(s, { set: m.system === 'tyson' ? 'tyson' : 'standard' })}">Share or keep this ritual</button>
    <p id="shared" class="field-note" hidden></p>
    ${s.kind === 'clear' ? '' : `
    <h2>Why these cards</h2>
    <ul class="reasons">${r.lay.filter(l => ['step', 'person', 'under', 'planet'].includes(l.role)).toSorted((a, b) => ['person', 'step', 'under', 'planet'].indexOf(a.role) - ['person', 'step', 'under', 'planet'].indexOf(b.role) || (a.step ?? 0) - (b.step ?? 0)).map(l => `<li><a href="${cardHref(l.card)}">${name(m, l.card)}</a>${l.role === 'planet' ? ` on ${name(m, t.signCard[l.place])}` : ''}<span>${reasonFor(m, s, t, r, l)}</span></li>`).join('')}
      <li>Triangle in the ${r.quarter}<span>${s.kind === 'reach' ? 'The book puts this ritual’s triangle in the west.' : `${s.about ? `You said it is mostly about ${low(AREAS[s.about])}.` : `That is the quarter of ${cap(t.at[r.quarter])}.`}${s.kind === 'spirit' ? '' : ` <a href="${next(s, { ask: 'about' })}">Change it</a>`}`}</span></li></ul>
    ${twice.length ? `<h3>Planets that come up twice</h3><ul>${twice.map(e => `<li>${symbol('planet', e.planet)}${cap(planetName(e.planet))}: ${new Set(e.cards).size === 1 ? `twice in the ${name(m, e.cards[0])}` : list(m, e.cards)}.</li>`).join('')}</ul><p>Each number card has two planets, one from its ten degrees and one from its number. The book calls a repeat like this a good sign.</p>` : ''}
    ${s.kind === 'reach' ? `<p><a href="${next(s, { ask: 'date' })}">Change the birth date</a></p>` : s.kind === 'spirit' ? '' : `<h2>The planets</h2>
    <p>${planetsOn.length ? `${planetsOn.length === 1 ? oneSign(t, r.on) : `${onSigns(r.on)}: ${verdict(score(angles(t, r.on)), r.on)}. ${hand ? 'You chose this.' : r.choices?.length > 1 ? `The best of ${r.choices.length} ways to place them. The ranking is this app’s own.` : ''}`}` : 'No planets in this one.'} <a href="${next(s, { ask: 'planets' })}">${planetsOn.length ? 'Change or leave out' : 'Add planets'}</a></p>`}`}
    <h2>How to do it</h2>
    <p>${showWords(s)}</p>
    <ol class="parts">${r.phases.map(p => `<li><h3>${phaseOf(s, p)[0]}</h3>${phase(m, s, t, r, p)}${p.id === 'send' && ['happen', 'charm'].includes(s.kind) ? `<p><a href="${here(s, { stay: s.stay ? '' : '1' })}" data-replace data-key="stay">${s.stay ? 'Let it go completely' : 'Stay connected to it instead'}</a></p>` : ''}</li>`).join('')}<li><h3>${closing(s)}</h3>${ending(m, s, r)}</li></ol>
    <p class="note">The words are old lines put into modern English, not the book’s. The book says no power lies in the exact words (page 123), so use yours if you like. <a href="#/rituals/rules">The rules behind this</a></p>`);
}

// A finished ritual of each kind, only for the small drawing of its shape.
const shape = (m, kind) => build(m, { kind, you: 'wands-queen', people: kind === 'reach' ? ['cups-king'] : [], steps: ['happen', 'charm', 'spirit'].includes(kind) ? ['happen', 'charm', 'spirit'].indexOf(kind) ? ['wands-4'] : ['wands-4', 'wands-6'] : [], sky: Object.fromEntries(Object.keys(m.planets).map((p, i) => [p, Object.keys(m.signs)[(i * 5) % 12]])) });

function home(m, s) {
  const you = [s.you, m.you].find(id => id && !s.out.includes(id)) ?? '', base = { ...s, you };
  const kinds = Object.entries(KIND).map(([kind, k]) => {
    const blocked = kind === 'clear' && s.out.some(id => tens(table(m)).includes(id)), body = `${mini(table(m), shape(m, kind))}<span><b>${k.name}</b><small>${k.short}</small></span>`;
    return blocked ? off(body, 'It needs all four Tens, and one is in your charm', 'wide') : link(next({ ...(SWAPS.includes(kind) ? s : { quiet: s.quiet, under: kind === 'spirit' ? [] : s.under }), kind, you, ...(kind === 'charm' && { solo: '' }) }, {}), body, { cls: 'wide' });
  });
  const kept = s.ask === 'kept' && s.out.length ? `Remembered: the ${list(m, s.out)} ${s.out.length > 1 ? 'are' : 'is'} out.` : '';
  return page('Rituals', `${head(`<h1>Rituals</h1>
    ${kept ? `<p class="warn">${kept}</p>` : ''}
    <p>Pick what you want and the app lays out the cards for it, by the rules of Donald Tyson’s Portable Magic, with a reason for each one. You need the cards on a table and nothing else.</p>`)}
    ${s.steps.length + s.people.length ? '<p class="hint">Your people and steps come along if you pick one of the first two.</p>' : ''}
    <div class="areas kinds">${kinds.join('')}</div>
    <h2>Before you start</h2>
    <ul class="chosen">
      <li>${you ? stamp(m.byId[you]) : ''}<span>${you ? `You are the ${name(m, you)}` : 'Your own card'}<small>${you ? 'It stands at the center of every ritual.' : 'One of the sixteen people. It stands at the center of every ritual.'}</small></span>${link(next(base, { ask: 'you' }), you ? 'Change' : 'Pick it')}</li>
      <li><span>${s.out.length ? `Out of the deck: ${list(m, s.out)}` : 'Is a charm out?'}<small>${!s.out.length ? 'Its cards can’t be used until it ends.' : s.out.length > 1 ? 'They’re in your charm until you say they’re back.' : 'It’s in your charm until you say it’s back.'}</small></span>${link(next(base, { ask: 'out' }), s.out.length ? 'Change' : 'Tell the app')}</li>
    </ul>
    <h2>How it works</h2>
    <p>Every ritual has the same shape: an altar of four Aces with you on top, a ring of the twelve signs, and, except for clearing a space, a triangle that your wish goes out by. <a href="#/rituals/rules">The rules, written as a grammar</a></p>`, { say: kept });
}

const rulesPage = () => page('The rules of a ritual', `${head(`<p class="over"><a href="#/rituals">Rituals</a></p><h1>The rules of a ritual</h1>
  <p>A ritual is a string of cards laid in order, and a small grammar says which strings are well formed. The app’s tests check every layout against this same text.</p>`)}
  <pre class="grammar" tabindex="0">${esc(GRAMMAR)}</pre>
  <p>Read “=” as “is made of” and “|” as “or”. “?” means it can be left out, “+” one or more, “*” any number, and “{1,3}” one to three. Words in small letters are built from another line. Words in capitals are cards you lay down.</p>
  <p>No line leads back to itself, so the whole grammar unfolds into one regular expression.</p>
  <h2>What a grammar can’t say</h2>
  <p>It can count cards but not compare them. These rules do that. ∀ is “for every”, ∃ “there is”, → “if, then”, ∧ “and”, ∨ “or”, ¬ “not”. The steps are s₁ to sₖ, in order.</p>
  <ul class="reasons">${RULES.map(r => `<li>${esc(r.text)}<span><b>${cap(r.level)}</b>, page${/\D/.test(r.page) ? 's' : ''} ${r.page}</span><code>${esc(r.formal)}</code></li>`).join('')}</ul>
  <p>“Must” stops the ritual. “Should” is advice: the app follows it for you, and when you choose otherwise it says what the book thinks and carries on.</p>
  <p class="note">The wording of the rules is this app’s own, and so is the way it ranks the places for the planets. The page numbers are those of Portable Magic (Llewellyn, 2006).</p>`);

const SAID = { altar: 'The altar', ring: 'The ring', triangle: 'The triangle', send: 'The wish', spirit: 'The call to a card’s spirit', reach: 'Reaching out to someone', clear: 'Clearing a space' };
function wordsPage(m) {
  const t = table(m), from = part => Object.entries(LINES).filter(([key, l]) => l.old && key.startsWith(`${part}.`)).filter(([, l], i, all) => all.findIndex(([, x]) => x.old === l.old) === i); // the four Tens share one old line
  const shown = ([key, l]) => `<li><q>${l.say.replace('{quarter}', t.quarter[key.split('.')[1]]).replace('{card}', 'card')}</q><span>“${esc(l.old)}” ${BOOKS[l.book].short}, ${BOOKS[l.book].year}, ${l.at}.</span>${l.loose ? `<span><b>Adapted freely</b>: ${l.loose}</span>` : ''}</li>`;
  return page('Where the words come from', `${head(`<p class="over"><a href="#/rituals">Rituals</a></p><h1>Where the words come from</h1>
  <p>The lines to say are old ones, put into modern English for this app. Each is shown here above the line it comes from.</p>`)}
  <p>They leave out the names of God and the threats that old books make to spirits. Most weren’t written for cards. Some come from prayers and calls to spirits, and others from books that describe the world. Matching them to the touches is this app’s own work.</p>
  <p>None of them is from Portable Magic, which has lines of its own. The names of the cards and your wish are said plainly and have no old source.</p>
  ${Object.entries(SAID).map(([part, title]) => `<h2>${title}</h2><ul class="reasons spoken">${from(part).map(shown).join('')}</ul>`).join('')}
  <h2>The sources</h2>
  <ul class="reasons">${Object.values(BOOKS).toSorted((a, b) => a.year - b.year).map(b => `<li>${b.title}, ${b.year}<span>${cap(b.by)}.</span></li>`).join('')}</ul>
  <p class="note">The old lines were copied from online transcriptions of these editions, most in their own spelling. The Bible lines are in the spelling later printings settled on.</p>`);
}

export function rituals(m, ...parts) {
  if (parts[0] === 'rules') return rulesPage();
  if (parts[0] === 'words') return wordsPage(m);
  const s = read(m, '', parts);
  return ['you', 'out'].includes(s.ask) ? SCREENS[s.ask](m, s) : home(m, s);
}
export function ritual(mine, kind, ...parts) {
  if (!Object.hasOwn(KIND, kind ?? '')) return null;
  const s = read(mine, kind, parts), system = s.set ? systemFor(s.set) : mine.system;
  const m = system === mine.system ? mine : { ...mine.inSystem(system), you: mine.you, out: mine.out, guest: true }; // a shared plan keeps the set it was made in
  if (kind === 'spirit') s.under = []; // the grammar has no room for them there
  if (['clear', 'spirit'].includes(kind)) s.people = [];
  const q = question(s);
  return q ? SCREENS[q](m, s) : result(m, s);
}
