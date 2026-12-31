import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { longitudes, chart } from '../app/chart.js';

test('longitudes agree with PyEphem to a tenth of a degree', () => {
  const [head, ...rows] = readFileSync(new URL('./ephemeris.txt', import.meta.url), 'utf8').trim().split('\n').slice(1), names = head.replace('# ', '').split('|').map(s => s.trim()).slice(1);
  assert.equal(rows.length, 200);
  for (const row of rows) { const [t, ...want] = row.split('|'), got = longitudes(new Date(t)); names.forEach((p, i) => { const d = Math.abs(got[p] - want[i]); assert.ok(Math.min(d, 360 - d) < 0.1, `${p} ${t}`); }); }
});
test('a day with no time lists both signs when a planet changes sign, so the app can ask', () => {
  assert.deepEqual(chart('2000-01-01', { offset: 0, hour: 12 }), { Sun: ['Capricorn'], Moon: ['Scorpio'], Mercury: ['Capricorn'], Venus: ['Sagittarius'], Mars: ['Aquarius'], Jupiter: ['Aries'], Saturn: ['Taurus'] });
  assert.equal(chart('2000-03-20', { offset: 0 }).Sun.length, 2);
});
// The book's example chart (p. 158) is not the chart of January 8 or 11, 1854 by this method. Recorded so nobody "fixes" the code to match it.
test("the book's chart for Mathers disagrees with both birth dates in use", () => {
  const book = { Moon: 'Aries', Saturn: 'Taurus', Mars: 'Leo', Mercury: 'Sagittarius', Jupiter: 'Sagittarius', Sun: 'Capricorn', Venus: 'Aquarius' };
  for (const [day, off] of [['1854-01-08', ['Moon', 'Mars', 'Jupiter', 'Venus']], ['1854-01-11', ['Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus']]]) { const c = chart(day, { offset: 0 }); assert.deepEqual(Object.keys(book).filter(p => !c[p].includes(book[p])), off); }
});
