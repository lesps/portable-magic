import { model, systemFor, outOf } from './model.js';
import { render, go, searchHash } from './views.js';
import { withBirth } from './ritual.js';

const $ = id => document.getElementById(id), KEY = 'tarot-by-pattern:set', YOU = 'tarot-by-pattern:you', OUT = 'tarot-by-pattern:out';
const view = $('view'), box = $('q'), zoom = $('zoom');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* private mode: the choice still works until reload */ } } };
const here = () => location.hash || '#/';

let data, m, last = '', you = '', out = [];
const setSystem = stored => { m = { ...model(data, systemFor(stored)), you, out }; };
const setYou = id => { you = m.byId[id]?.group === 'court' ? id : ''; m.you = you; store.set(YOU, you); };
const setOut = list => { m.out = out = outOf(m, list.join('.')); store.set(OUT, out.join('.')); };
const say = text => { $('say').textContent = text; };

// Cards that were not on the table a moment ago are laid one after another.
const laid = () => [...view.querySelectorAll('.spread .laid')];
function deal(had) {
  laid().filter(c => !had.has(c.dataset.key)).forEach((c, i) => { c.classList.add('new'); c.style.setProperty('--i', i); });
}

function show() {
  const page = render(m, here()), had = view.querySelector('.spread') && new Set(laid().map(c => c.dataset.key));
  view.innerHTML = page.html;
  if (had) deal(had);
  document.title = page.title === 'Tarot by Pattern' ? page.title : `${page.title} · Tarot by Pattern`;
  document.body.dataset.section = page.section ?? '';
  document.body.dataset.sky = page.sky ?? '';
  for (const a of document.querySelectorAll('[data-section]:not(body)')) {
    if (a.dataset.section === page.section) a.setAttribute('aria-current', a.hash === here() ? 'page' : 'true');
    else a.removeAttribute('aria-current');
  }
  const sky = getComputedStyle(document.body).getPropertyValue('--sky'); // the strip around the clock takes the color of the page
  for (const tint of document.querySelectorAll('meta[name=theme-color]')) tint.content = sky;
  view.querySelector('h1').tabIndex = -1;
  last = here();
  keepAwake();
  return page;
}

// Each history entry keeps its own scroll position, so Back returns to the same place.
let entry, count = 0;
let places = {};
try { places = JSON.parse(sessionStorage.getItem('places')) ?? {}; } catch { /* nothing saved */ }
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { places[entry] = scrollY; }, { passive: true });
addEventListener('pagehide', () => { try { sessionStorage.setItem('places', JSON.stringify(places)); } catch { /* private mode */ } });

// Where the browser can, the picture that was tapped grows into the card's page or flies to its place on the table. On the way back from a card it shrinks into the list.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let tapped;
const cardIn = hash => hash.match(/^#\/card\/([\w-]+)$/)?.[1], thumb = id => view.querySelector(`img[src="cards/small/${id}.webp"]`);
function move(update) {
  if (!document.startViewTransition || still.matches || document.hidden || document.activeElement === box) return update();
  const from = cardIn(last), to = cardIn(here()), name = (el, v) => { if (el) el.style.viewTransitionName = v; };
  const id = tapped?.src.match(/([\w-]+)\.webp$/)?.[1], table = id && here().startsWith('#/ritual/');
  const old = tapped?.isConnected && (to || table) ? tapped : from && !to ? view.querySelector('.face') : null;
  let fresh;
  name(old, 'card');
  const t = document.startViewTransition(() => { update(); fresh = old && (to ? view.querySelector('.face') : table ? laid().find(c => c.dataset.key === id) : thumb(from)); fresh?.classList.remove('new'); name(fresh, 'card'); });
  t.ready.catch(() => { /* skipped: the page has changed all the same */ });
  t.finished.finally(() => name(fresh, ''));
  tapped = null;
}
const arrive = first => (first === true ? enter(first) : move(() => enter(first)));

function enter(first) {
  const from = last, seen = history.state?.entry;
  entry = seen ?? `${Date.now()}-${count += 1}`;
  if (!seen) history.replaceState({ entry }, '');
  zoom.close();
  const typed = here().match(/^#\/search\/(.*)$/);
  try { box.value = typed ? decodeURIComponent(typed[1]) : ''; } catch { box.value = ''; }
  const page = show();
  const near = page.near && view.querySelector(page.near); // the answers, when a question has been opened further
  scrollTo(0, seen ? places[seen] ?? 0 : near ? near.getBoundingClientRect().top + scrollY - 8 : 0);
  if (!seen) clearOfBox();
  if (first === true || document.activeElement === box) return;
  const back = seen && [...view.querySelectorAll('a')].find(a => a.hash === from);
  (back || (page.focus && view.querySelector(page.focus)) || view.querySelector('h1')).focus({ preventScroll: true });
  say(page.say ?? '');
}
addEventListener('hashchange', arrive);

// Typing adds one history entry on the first letter and rewrites it after that, so one Back leaves the search.
let pause;
box.addEventListener('input', () => {
  const hash = searchHash(box.value.trim());
  if (here().startsWith('#/search')) { try { history.replaceState(history.state, '', hash); } catch { /* too many in a row: the results still update */ } }
  else { entry = `${Date.now()}-${count += 1}`; history.pushState({ entry }, '', hash); }
  const page = show();
  scrollTo(0, 0);
  clearTimeout(pause);
  pause = setTimeout(() => say(page.say ?? ''), 700);
});
$('search').addEventListener('submit', e => { e.preventDefault(); const to = box.value.trim() && go(m, box.value); if (to) { box.blur(); location.hash = to; } });

const note = (id, text) => { $(id).textContent = text; $(id).hidden = false; say(text); };
async function share(hash) {
  const url = location.origin + location.pathname + hash;
  try {
    if (navigator.share) return await navigator.share({ title: document.title, url });
    await navigator.clipboard.writeText(url);
    note('shared', 'The link is copied.');
  } catch (e) { if (e.name !== 'AbortError') note('shared', 'This browser can’t share or copy the link. You can copy it from the address bar.'); }
}

// The box with the reason stays at the bottom of the screen, so move the tapped card out from under it.
function clearOfBox() {
  const card = view.querySelector('.laid[aria-current]')?.getBoundingClientRect(), box = view.querySelector('.reason')?.getBoundingClientRect();
  if (!card || !box) return;
  if (card.top < 0) scrollBy(0, card.top - 12);
  else if (card.bottom > box.top) scrollBy(0, card.bottom - box.top + 12);
}

// Going through a ritual part by part needs both hands, so the screen stays on there where the browser allows it.
let awake;
async function keepAwake() {
  const wanted = () => Boolean(view.querySelector('.guided')) && !document.hidden;
  if (!wanted()) { awake?.release().catch(() => { /* already off */ }); awake = null; return; }
  if (awake && !awake.released) return;
  try { const lock = await navigator.wakeLock.request('screen'); if (wanted()) awake = lock; else lock.release(); } catch { /* not supported, or the battery is low */ }
}
document.addEventListener('visibilitychange', keepAwake);

addEventListener('click', e => {
  if (e.target.closest('#zoom')) return zoom.close();
  const face = e.target.closest('.face');
  if (face && swiped) return;
  if (face) { zoom.innerHTML = face.querySelector('img').outerHTML + '<button type="button">Close</button>'; return zoom.showModal(); }
  if (e.target.id === 'forget') { setYou(''); show(); view.querySelector('h1').focus({ preventScroll: true }); return say('Your card is forgotten.'); }
  if (e.target.id === 'cast') {
    const day = $('born').value;
    if (!day || !$('born').checkValidity()) {
      note('born-why', $('born').validity.badInput || !day ? 'Pick a birth date first.' : 'Pick a date from 1850 to 2049.');
      return $('born').focus();
    }
    location.hash = withBirth(m, here(), day, -new Date(`${day}T12:00`).getTimezoneOffset() / 60);
    return;
  }
  if (e.target.id === 'share') return share(e.target.dataset.share);
  const mine = e.target.closest('[data-you]');
  if (mine) setYou(mine.dataset.you);
  const moved = e.target.closest('[data-out], [data-back]'), ids = k => moved.dataset[k]?.split('.') ?? [];
  if (moved) setOut([...out, ...ids('out')].filter(id => !ids('back').includes(id)));
  const a = e.target.closest('a[href^="#"]');
  tapped = a?.querySelector('img[src*="/small/"]');
  if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.dataset.section !== 'search') box.blur();
  else { document.body.dataset.section = 'search'; box.focus(); } // focus inside the tap, or a phone won't open its keyboard
  if (a.hash === here() && !moved) { e.preventDefault(); scrollTo(0, 0); }
  else if ('replace' in a.dataset) { // a changed mind about the suit is not a step to go back through
    e.preventDefault();
    history.replaceState(history.state, '', a.hash);
    const key = a.dataset.key, page = show();
    (view.querySelector(key ? `[data-key="${key}"]` : page.focus || 'h1') ?? view.querySelector('.laid[aria-current]') ?? view.querySelector('h1')).focus({ preventScroll: true });
    clearOfBox();
    say(page.say ?? '');
  }
});
// A swipe on a card's picture turns to the next card or the one before.
let start, swiped;
view.addEventListener('pointerdown', e => { start = e.target.closest('.face') && e.pointerType === 'touch' ? e.clientX : null; swiped = false; });
view.addEventListener('pointerup', e => {
  const face = e.target.closest('.face'), far = e.clientX - start;
  if (start === null || !face || Math.abs(far) < 40) return;
  swiped = true;
  location.hash = `#/card/${far < 0 ? face.dataset.next : face.dataset.prev}`;
});
view.addEventListener('change', e => {
  if (e.target.id !== 'tyson') return;
  const stored = e.target.checked ? 'tyson' : 'standard';
  store.set(KEY, stored); setSystem(stored); show();
  $('tyson').focus();
  say(stored === 'tyson' ? 'Tyson’s set is on. Six trumps and two directions changed.' : 'The standard set is on. Six trumps and two directions changed.');
});
// Offline, a picture that was never opened can't load. The page reads fine without it.
view.addEventListener('error', e => { (e.target.closest('.face') ?? e.target).remove(); }, true);

try {
  const res = await fetch('data/tarot.json');
  if (!res.ok) throw new Error(res.status);
  data = await res.json();
} catch {
  view.innerHTML = '<h1>The cards didn’t load</h1><p>Check your connection, then reload the page.</p>';
}
if (data) { setSystem(store.get(KEY)); setYou(store.get(YOU)); setOut((store.get(OUT) ?? '').split('.')); arrive(true); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* the app still works online */ });
