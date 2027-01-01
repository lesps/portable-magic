// The rules of tarot magic after Portable Magic (Tyson, 2006), with page numbers. Pure functions: choices in, a finished ritual out. The wording is this app's own.
export const KINDS = ['happen', 'charm', 'clear', 'spirit', 'reach'];

// must: without it there is no ritual, so the app stops. should: the book's advice, so the app says so and carries on.
export const RULES = [
  { id: 'one-copy', level: 'must', page: '154', text: 'A card can be in one place only.', formal: '∀ i, j: i ≠ j → card(i) ≠ card(j)' },
  { id: 'job', level: 'must', page: '153 to 155', text: 'Each card does the one job its group has.', formal: '∀ i: job(i) = group(card(i))' },
  { id: 'you', level: 'must', page: '88', text: 'Your own card lies on top at the center.', formal: 'top(altar) = you' },
  { id: 'three', level: 'must', page: '127', text: 'There are at most three steps, and at least a step or a person.', formal: 'k ≤ 3 ∧ (k ≥ 1 ∨ person)' },
  { id: 'out', level: 'must', page: '186', text: 'A card kept in a charm is missing from the deck.', formal: '∀ i: ¬out(card(i))' },
  { id: 'spirit', level: 'must', page: '195 to 198', text: 'A spirit needs one number card, and the three planets that rule the signs of its element.', formal: 'k = 1 ∧ ∀ z: element(z) = element(s₁) → ruler(z) is on z' },
  { id: 'reach', level: 'must', page: '157 to 162', text: 'Reaching out needs one person and a sign for all seven planets.', formal: '∀ p: ∃ z: on(p, z)' },
  { id: 'quarter', level: 'should', page: '112, 126', text: 'When the steps share a suit, the triangle goes to that suit’s quarter.', formal: '(∀ i: suit(sᵢ) = x) → triangle is at quarter(x)' },
  { id: 'rules-sign', level: 'should', page: '126, 132', text: 'A planet goes on a sign it rules.', formal: '∀ p, z: on(p, z) → rules(p, z)' },
  { id: 'few-planets', level: 'should', page: '131', text: 'One to three planets keep their influence clear.', formal: 'planets ≤ 3' },
  { id: 'one-person', level: 'should', page: '153', text: 'Aim at one person at most, and act for one at most.', formal: 'persons ≤ 1' },
  { id: 'focus', level: 'should', page: '147', text: 'A person works better with at least one step under them.', formal: 'person → k ≥ 1' },
  { id: 'hard-outcome', level: 'should', page: '140', text: 'A difficult card stands for a trouble. It comes first and something answers it.', formal: '∀ i: difficult(sᵢ) → i = 1 ∧ k > 1' },
  { id: 'hard-person', level: 'should', page: '140', text: 'A difficult card is not joined to a person.', formal: '∀ i: difficult(sᵢ) → ¬person' },
];

const QUARTERS = ['east', 'south', 'west', 'north'];
const TRINE_START = { wands: 0, cups: 3, swords: 6, pentacles: 9 }; // the cardinal sign of each element comes first (197 to 198)

export function table(m) {
  const signs = Object.keys(m.signs), planets = Object.keys(m.planets), suits = Object.values(m.elements).map(e => e.suit);
  const trump = (kind, value) => m.cards.find(c => c.group === 'trump' && c.kind === kind && c.value === value).id;
  const quarter = Object.fromEntries(Object.values(m.elements).map(e => [e.suit, e.direction])), at = Object.fromEntries(Object.entries(quarter).map(([s, q]) => [q, s]));
  const rules = Object.fromEntries(planets.map(p => [p, m.planets[p].domicile])), ruler = Object.fromEntries(signs.map(s => [s, planets.find(p => rules[p].includes(s))]));
  // Lay sunwise from the quarter you face, and touch ahead, behind, left, right. One rule gives the order in both sets.
  // In his own set Tyson faces south and calls it the start of the circle (214), and each fixed sign lies in the quarter of its element, so Taurus is east (215).
  // The book lays out no ritual in that set, so the order of the cards there is inferred.
  const own = m.system === 'tyson', facing = own ? 'south' : 'east', east = own ? signs.find(z => m.signs[z].mode === 'fixed' && m.elements[m.signs[z].element].direction === 'east') : 'Aries';
  const first = (signs.indexOf(east) + 3 * QUARTERS.indexOf(facing)) % 12, turn = n => QUARTERS[(QUARTERS.indexOf(facing) + n) % 4];
  return {
    signs, east, ring: [...signs.slice(first), ...signs.slice(0, first)], planets, suits, quarter, at, rules, ruler, facing, sunwise: [0, 1, 2, 3].map(turn), cross: [0, 2, 3, 1].map(turn),
    planetCard: Object.fromEntries(planets.map(p => [p, trump('planet', p)])), signCard: Object.fromEntries(signs.map(s => [s, trump('sign', s)])),
    door: ['Air', 'Water', 'Fire'].map(e => trump('element', e)), trine: suit => [0, 4, 8].map(d => signs[(TRINE_START[suit] + d) % 12]),
  };
}

const ASPECT = ['conjunction', 'semi-sextile', 'sextile', 'square', 'trine', 'none', 'opposition'];
export const aspect = (signs, a, b) => { const d = Math.abs(signs.indexOf(a) - signs.indexOf(b)); return ASPECT[Math.min(d, 12 - d)]; };
const pairs = xs => xs.flatMap((x, i) => xs.slice(i + 1).map(y => [x, y]));
export const angles = (t, on) => pairs(Object.keys(on)).map(([a, b]) => ({ planets: [a, b], aspect: aspect(t.signs, on[a], on[b]) }));
export const score = as => { const n = k => as.filter(x => x.aspect === k).length; return [n('square'), n('opposition'), -(n('trine') + n('sextile'))]; };

// Every way to put these planets on signs they rule, best first: fewest squares, then fewest oppositions, then most trines and sextiles.
export function placements(t, planets) {
  const all = [...new Set(planets)].reduce((acc, p) => acc.flatMap(a => t.rules[p].map(s => ({ ...a, [p]: s }))), [{}]);
  return all.map(on => { const as = angles(t, on); return { on, angles: as, score: score(as) }; }).sort((a, b) => a.score.map((x, i) => x - b.score[i]).find(d => d) ?? 0);
}

export const isHard = (m, id) => m.byId[id]?.tone === 'difficult';
export const tens = t => t.suits.map(s => `${s}-10`);

export function check(m, s) {
  const t = table(m), { kind, you, under = [], people = [], steps = [], out = [], planets, sky } = s, found = [];
  const say = (id, cards = []) => found.push({ ...RULES.find(r => r.id === id), cards });
  const courts = [you, ...under, ...people].filter(Boolean), used = [...courts, ...steps], group = id => m.byId[id]?.group;
  const twice = [...new Set(used.filter((c, i) => used.indexOf(c) !== i))];
  if (twice.length) say('one-copy', twice);
  const wrong = [...courts.filter(c => group(c) !== 'court'), ...steps.filter(c => group(c) !== 'number')];
  if (wrong.length) say('job', wrong);
  if (!you) say('you');
  const gone = [...used, ...(kind === 'clear' ? tens(t) : [])].filter(c => out.includes(c));
  if (gone.length) say('out', gone);
  if (kind === 'reach') { if (people.length !== 1 || t.planets.some(p => !t.signs.includes(sky?.[p]))) say('reach'); }
  else if (kind === 'spirit') { if (steps.length !== 1) say('spirit'); else if (isHard(m, steps[0])) say('hard-outcome', steps); }
  else if (kind !== 'clear') {
    if (steps.length > 3 || !(steps.length || (kind === 'happen' && people.length))) say('three');
    if (people.length && !steps.length) say('focus');
    const suits = new Set(steps.map(c => m.byId[c]?.suit));
    if (suits.size === 1 && s.about && !suits.has(s.about)) say('quarter');
    if (planets && typeof planets === 'object') {
      const off = Object.keys(planets).filter(p => !t.rules[p]?.includes(planets[p]));
      if (off.length) say('rules-sign', off);
      if (Object.keys(planets).length > 3) say('few-planets');
    }
    const astray = steps.filter((c, i) => isHard(m, c) && (i > 0 || steps.length === 1));
    if (people.length && steps.some(c => isHard(m, c))) say('hard-person', steps.filter(c => isHard(m, c)));
    else if (astray.length) say('hard-outcome', astray);
  }
  if (people.length > 1 || under.length > 1) say('one-person');
  return found;
}

export function quarterOf(m, s, t = table(m)) {
  const suits = [...new Set((s.steps ?? []).map(c => m.byId[c].suit))];
  if (s.kind === 'reach') return 'west';
  if (s.kind === 'spirit') return t.quarter[suits[0]];
  if (s.about) return t.quarter[s.about];
  if (suits.length === 1) return t.quarter[suits[0]];
  return suits.length ? undefined : t.quarter[m.byId[s.people[0]].suit]; // mixed suits: the reader decides
}

// Choices in, ritual out. Each phase has the cards to lay and the touches that wake them, with a key into words.js for what to say.
export function build(m, s) {
  const problems = check(m, s);
  if (problems.some(p => p.level === 'must')) return { ok: false, problems };
  const t = table(m), { kind, you, under = [], people = [], steps = [], planets = 'matched' } = s, q = kind === 'clear' ? undefined : quarterOf(m, s, t);
  if (kind !== 'clear' && !q) return { ok: false, problems, needs: 'about' };
  const phases = [], phase = (id, lay, touches) => phases.push({ id, lay, touches });
  const ace = d => `${t.at[d]}-1`, ten = d => `${t.at[d]}-10`, ring = t.ring.map(z => t.signCard[z]);

  phase('altar', [...t.sunwise.map(d => ({ card: ace(d), place: d, role: 'altar' })), ...under.map(card => ({ card, place: 'center', role: 'under' })), { card: you, place: kind === 'spirit' ? q : 'center', role: kind === 'spirit' ? 'moved' : 'you' }],
    [{ say: 'altar.open', cards: [you] }, ...t.cross.map(d => ({ say: `altar.${t.at[d]}`, cards: [ace(d)] })), { say: 'altar.close', cards: [you] }]);
  phase('ring', t.ring.map(z => ({ card: t.signCard[z], place: z, role: 'ring' })), [{ say: 'ring.open', cards: [you] }, { say: 'names', cards: ring }, { say: 'ring.close', cards: [ring[0]] }, { say: 'ring.self', cards: [you] }]);

  let on = {}, choices;
  if (kind === 'clear') phase('tens', t.sunwise.map(d => ({ card: ten(d), place: d, role: 'ten' })), t.sunwise.map(d => ({ say: `clear.${t.at[d]}`, cards: [ten(d)] })));
  else {
    let order = t.ring;
    if (kind === 'reach') on = s.sky;
    else if (kind === 'spirit') { order = t.trine(m.byId[steps[0]].suit); on = Object.fromEntries(order.map(z => [t.ruler[z], z])); }
    else if (planets === 'matched' && steps.length) { choices = placements(t, steps.map(c => m.byId[c].decan.ruler)); on = choices[0].on; }
    else if (typeof planets === 'object') on = planets;
    const above = p => (s.onTop?.includes(p) ? 1 : 0), by = dir => ([p, a], [r, b]) => order.indexOf(a) - order.indexOf(b) || dir * (above(p) - above(r)), placed = Object.entries(on);
    if (placed.length) phase('planets', placed.toSorted(by(1)).map(([p, z]) => ({ card: t.planetCard[p], place: z, role: 'planet', planet: p })), [{ say: 'names', cards: placed.toSorted(by(-1)).map(([p]) => t.planetCard[p]) }]);
    phase('triangle', [...t.door.map(card => ({ card, place: q, role: 'door' })), ...steps.map((card, i) => ({ card, place: q, role: 'step', step: i + 1 })).reverse(), ...people.map(card => ({ card, place: q, role: 'person' })).reverse()],
      [{ say: 'names', cards: t.door }, { say: 'triangle.close', cards: [t.door[0]] }]);
    const linked = kind === 'reach' || kind === 'spirit', voice = linked ? kind : 'send'; // these two are a conversation, so the way stays open
    phase('send', [], [{ say: `${voice}.from`, cards: [you] }, { say: `${voice}.to`, cards: [people[0] ?? steps[0]] }, ...(linked || s.stay ? [{ say: `${voice}.stay`, cards: [you] }] : [])]);
  }
  const lay = phases.flatMap(p => p.lay), keep = kind === 'charm' ? [...people, ...steps] : [];
  return { ok: true, problems, quarter: q, phases, lay, on, choices, keep, gather: lay.map(l => l.card).reverse().filter(c => !keep.includes(c)) };
}

// The table so far, while the choices are still being made. It asks `build` for the whole ritual with stand-ins for what is missing, then takes the stand-ins out again.
// `up` marks a card that is settled and lies face up. The others are empty places. `open` is a place that waits for a choice.
export function draft(m, s) {
  const t = table(m), { you, under = [], people = [], steps = [], sky = {} } = s, kind = s.kind === 'charm' ? 'happen' : s.kind, used = [you, ...under, ...people];
  const [me, them] = m.cards.filter(c => c.group === 'court' && !used.includes(c.id)).map(c => c.id), aimed = kind === 'reach' || (kind && kind !== 'clear' && steps.length + people.length > 0);
  const r = build(m, { ...s, planets: s.planets || 'matched', kind: aimed ? kind : 'clear', you: you || me, under: [...new Set(under)], people: kind === 'reach' && !people.length ? [them] : aimed ? people : [], steps: aimed ? steps : [],
    about: s.about || (steps.length ? m.byId[steps[0]].suit : ''), sky: kind === 'reach' ? Object.fromEntries(t.planets.map(p => [p, sky[p] ?? t.east])) : undefined });
  if (!r.ok) return null;
  const lay = r.lay.filter(l => (l.role !== 'ten' || kind === 'clear') && !(l.role === 'planet' && kind === 'reach' && !sky[l.planet])), lit = new Set(lay.filter(l => l.role === 'planet').map(l => l.place));
  const settled = { altar: Boolean(you), you: Boolean(you), moved: Boolean(you), door: steps.length + people.length > 0, person: people.length > 0, ten: false };
  return { lay: lay.map(l => ({ ...l, up: l.role === 'ring' ? lit.has(l.place) : settled[l.role] ?? true, open: (l.card === me && !you) || (l.card === them && kind === 'reach' && !people.length) })), quarter: aimed ? r.quarter : undefined, on: r.on };
}

// Planets that come up more than once, counting the planet of each card's ten degrees and the planet of its number.
export function echoes(m, steps) {
  const seen = {};
  for (const id of steps) for (const p of [m.byId[id].decan.ruler, m.sephiroth[m.byId[id].number - 1].sphere]) if (Object.hasOwn(m.planets, p)) (seen[p] ??= []).push(id);
  return Object.entries(seen).filter(([, ids]) => ids.length > 1).map(([planet, ids]) => ({ planet, cards: ids }));
}
