import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { worker } from '../src/build.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the committed service worker matches the files it caches', () => assert.equal(read('sw.js'), worker()));

test('everything the page loads is cached for offline use', () => {
  const sw = read('sw.js');
  const needed = [...read('index.html').matchAll(/(?:href|src)="(?!https?:|#|data:)([^"]+)"/g)].map(m => m[1]);
  const imports = ['main', 'model', 'views', 'html', 'ritual', 'layout', 'rules'].flatMap(f => [...read(`app/${f}.js`).matchAll(/from '\.\/([^']+)'/g)].map(m => `app/${m[1]}`));
  for (const f of new Set([...needed, ...imports, ...JSON.parse(read('manifest.webmanifest')).icons.map(i => i.src), 'data/tarot.json'])) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
    assert.ok(sw.includes(`"${f}"`), f);
  }
});

test('nothing is loaded from another site', () => {
  for (const f of ['index.html', 'style.css', 'app/main.js', 'app/model.js', 'app/views.js', 'app/ritual.js', 'app/layout.js', 'app/chart.js']) assert.doesNotMatch(read(f), /(?:src|href)="https?:|url\(["']?https?:|fetch\(['"`]https?:/, f);
});

// Runs the worker with a stand-in for the browser, to see what it answers and what it leaves alone.
test('offline, the app opens at its own address and other paths go to the network', async () => {
  const on = {}, base = 'https://example.test/portable-magic/', cache = { match: async r => (r === 'index.html' ? 'the app' : undefined) };
  new Function('self', 'caches', 'fetch', 'location', read('sw.js'))({ addEventListener: (k, f) => { on[k] = f; } }, { open: async () => cache }, async r => `network: ${r.url}`, new URL('sw.js', base));
  const open = url => new Promise(ok => { on.fetch({ request: { method: 'GET', mode: 'navigate', url }, respondWith: ok }); });
  assert.equal(await open(base), 'the app');
  assert.equal(await open(`${base}elsewhere/`), `network: ${base}elsewhere/`);
});
