import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { worker } from '../src/build.js';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the committed service worker matches the files it caches', () => assert.equal(read('sw.js'), worker()));

test('everything the page loads is cached for offline use', () => {
  const sw = read('sw.js');
  const needed = [...read('index.html').matchAll(/(?:href|src)="(?!https?:|#|data:)([^"]+)"/g)].map(m => m[1]);
  const imports = ['main', 'model', 'views', 'ritual', 'layout', 'rules'].flatMap(f => [...read(`app/${f}.js`).matchAll(/from '\.\/([^']+)'/g)].map(m => `app/${m[1]}`));
  for (const f of new Set([...needed, ...imports, ...JSON.parse(read('manifest.webmanifest')).icons.map(i => i.src), 'data/tarot.json'])) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
    assert.ok(sw.includes(`"${f}"`), f);
  }
});

test('nothing is loaded from another site', () => {
  for (const f of ['index.html', 'style.css', 'app/main.js', 'app/model.js', 'app/views.js', 'app/ritual.js', 'app/layout.js', 'app/chart.js']) assert.doesNotMatch(read(f), /(?:src|href)="https?:|url\(["']?https?:|fetch\(['"`]https?:/, f);
});
