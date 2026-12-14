// Run from the project root with node --test scripts/places.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const source = readFileSync('site/places.js', 'utf8');
const raw = readFileSync('site/data/places.json', 'utf8');
const warnings = [];
const { model } = runInNewContext(source + '\nPlaceData', {
  console: { warn: message => warnings.push(message) }
});
const visit = { id: 'a', name: 'A', region: 'CA', lat: 34, lng: -118, status: 'visited' };
const book = { ...visit, id: 'b', name: 'B', status: 'planned', when: '2026-12' };
const data = (...places) => JSON.stringify({ updated: '2026-12', places, regionNames: { CA: 'California' } });
const feb = new Date(2027, 1, 1);

test('the maintained list is valid and all photo cities match one record', () => {
  warnings.length = 0;
  const map = model(raw);
  assert.deepEqual(warnings, []);
  assert.equal(map.places.length, JSON.parse(raw).places.length);
  for (const photo of JSON.parse(readFileSync('site/data/photos.json', 'utf8'))) {
    if (!photo.city) continue;
    const matches = map.places.filter(p => p.name === photo.city && (!photo.state || p.region === photo.state));
    assert.equal(matches.length, 1, photo.file);
  }
});

test('use local month boundaries, respect until and status_lock and leave data unchanged', () => {
  const input = data(visit, book, { ...book, name: 'C', id: 'c', until: '2027-01' },
    { ...book, name: 'D', id: 'd', status_lock: true });
  const booked = now => model(input, now).places.filter(p => p.status === 'planned').map(p => p.id).join('');
  const december = new Date(2026, 11, 31, 23, 59);
  assert.equal(booked(december), 'bcd');
  assert.equal(booked(new Date(2027, 0, 1)), 'cd');
  assert.equal(booked(feb), 'd');
  assert.equal(booked(december), 'bcd');
});

test('group by month and state, preserve order, respect short names and remove expired trips', () => {
  const trip = { ...book, when: '2027-01' };
  const input = data(trip, { ...book, name: 'C', id: 'c', region: 'NY', note: 'Christmas' },
    { ...trip, name: 'D', id: 'd', short: 'DD' });
  const { next, updated } = model(input, new Date(2026, 11, 1));
  assert.equal(updated, 'Dec 2026');
  assert.equal(next.length, 2);
  assert.equal(next[0].detail, 'Christmas');
  assert.equal(next[1].title, 'California');
  assert.equal(next[1].month, 'Jan 2027');
  assert.equal(next[1].detail, 'B, DD');
  assert.equal(model(input, feb).next.length, 0);
});

test('invalid and duplicate records warn without discarding valid neighbours', () => {
  warnings.length = 0;
  const input = data(visit, null, visit, { ...book, status: 'invalid' }, { ...book, when: '' },
    { ...book, when: '2027-13' }, { ...book, until: '2026-11' }, { ...book, lat: null }, book);
  assert.equal(model(input, feb).places.length, 2);
  assert.equal(warnings.length, 7);
  assert.ok(warnings.every(message => message.includes('places.json') && message.includes('record')));
  const damaged = data(visit, book).replace('},{', '},\n{"id": broken},\n{');
  assert.equal(model(damaged, feb).places.length, 2);
  assert.equal(model('invalid', feb).places.length, 0);
});

test('resolve one fill per region after date rollover, independent of place order', () => {
  const dec = new Date(2026, 11, 14);
  for (const mixed of [data(book, visit), data(visit, book)]) {
    const { states, next } = model(mixed, dec);
    assert.equal(states.size, 1);
    assert.equal(states.get(visit.region), 'visited');
    assert.equal(next.length, 1);
  }
  const trip = { ...book, until: '2027-01' };
  assert.equal(model(data(trip), new Date(2027, 0, 31)).states.get('CA'), 'planned');
  assert.equal(model(data(trip), feb).states.get('CA'), 'visited');
  assert.equal(model(data({ ...trip, status_lock: true }), feb).states.get('CA'), 'planned');
  assert.equal(model(data(trip), dec).states.get('CA'), 'planned');
});

test('each destination matches one atlas shape by postal code, not by city name', () => {
  const html = readFileSync('site/index.html', 'utf8');
  const paths = [...html.matchAll(/data-state="(\d+)" data-region="([A-Z]{2})" data-name="([^"]+)"/g)];
  const ids = new Map(paths.map(([, code, region]) => [region, code]));
  assert.equal(ids.size, 51);
  assert.equal(ids.get('DC'), '11');
  assert.equal(ids.get('WA'), '53');
  for (const code of model(raw).states.keys()) assert.ok(ids.has(code), code);
});
