import { model } from './model.js';
import { render, results } from './views.js';

const $ = id => document.getElementById(id), KEY = 'tarot-by-pattern:system';
const view = $('view'), found = $('results'), box = $('q'), tyson = $('tyson');
const store = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: v => { try { localStorage.setItem(KEY, v); } catch { /* private mode: the switch still works until reload */ } } };

let data, m;
const setSystem = () => { m = model(data, tyson.checked ? 'tyson' : 'golden-dawn'); };

function show() {
  const { title, html } = render(m, location.hash);
  view.innerHTML = html;
  document.title = title === 'Tarot by Pattern' ? title : `${title} · Tarot by Pattern`;
}
function find() {
  const q = box.value.trim();
  found.innerHTML = q ? results(m, q) : '';
  view.hidden = Boolean(q);
}

addEventListener('hashchange', () => { box.value = ''; find(); show(); scrollTo(0, 0); view.focus({ preventScroll: true }); });
box.addEventListener('input', find);
// Offline, a picture that was never opened can't load. The page reads fine without it.
view.addEventListener('error', e => { if (e.target.matches('.face')) e.target.remove(); }, true);
$('search').addEventListener('submit', e => { e.preventDefault(); found.querySelector('.rows a, a')?.click(); });
// A result can point at the page already behind the search, which fires no hashchange.
found.addEventListener('click', e => { if (e.target.closest('a')?.hash === location.hash) { box.value = ''; find(); } });
tyson.addEventListener('change', () => { store.set(tyson.checked ? 'tyson' : 'golden-dawn'); setSystem(); show(); find(); });

try {
  const res = await fetch('data/tarot.json');
  if (!res.ok) throw new Error(res.status);
  data = await res.json();
  tyson.checked = store.get() === 'tyson';
  setSystem(); show(); find();
} catch {
  view.innerHTML = '<h1>The cards didn’t load</h1><p>Check your connection, then reload the page.</p>';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* the app still works online */ });
