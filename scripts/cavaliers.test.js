const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { games, upcoming } = require('../site/cavaliers.js');

const team = { abbreviation: 'CLE' };
function game(date, home, away, options = {}) {
  const competitors = [home, away].map((abbreviation, index) =>
    ({ homeAway: index ? 'away' : 'home', team: { abbreviation } }));
  return { competitions: [{ status: { type: { name: 'STATUS_SCHEDULED' } }, date, competitors, ...options }] };
}
const first = '2026-12-19T00:30Z';
const second = '2026-12-20T23:00Z';

test('Display the calendar day in Cleveland, then advance exactly at tip-off', () => {
  const events = [game(second, 'CLE', 'UTAH'), game(first, 'DET', 'CLE')];
  const rows = games({ team, events });
  assert.equal(upcoming(rows, Date.parse(first) - 1).label, 'Next: @ DET · Fri Dec 18');
  assert.equal(upcoming(rows, Date.parse(first)).label, 'Next: vs UTAH · Sun Dec 20');
  assert.equal(upcoming(rows, Date.parse(second)), null);
});

test('Skip games already in progress, postponed, unconfirmed, and unrelated to the team', () => {
  const events = [
    game(first, 'BOS', 'CLE', { status: { type: { name: 'STATUS_IN_PROGRESS' } } }),
    game(first, 'CLE', 'NY', { status: { type: { name: 'STATUS_POSTPONED' } } }),
    game(first, 'CLE', 'DET', { timeValid: false }),
    game(first, 'NY', 'DET'),
    game('invalid', 'CLE', 'NY'),
    game(second, 'UTAH', 'CLE', { neutralSite: true })
  ];
  const rows = games({ team, events });
  assert.equal(rows.length, 1);
  assert.equal(upcoming(rows, 0).label, 'Next: vs UTAH · Sun Dec 20');
});

test('A damaged feed cannot clear the offline schedule, a finished season can', () => {
  assert.equal(games({ team, events: [{}, null] }), null);
  assert.equal(games({ events: [game(first, 'DET', 'CLE')] }), null);
  assert.equal(games({ team, events: [] }), null);
  assert.equal(upcoming([null, {}, { at: first }], 0), null);
  const final = game(first, 'DET', 'CLE', { status: { type: { completed: true } } });
  assert.equal(games({ team, events: [final] }).length, 0);
});

test('Saved fixtures contain ordered, usable UTC tip-offs', () => {
  const { games: rows } = JSON.parse(readFileSync('site/data/cavaliers.json', 'utf8'));
  assert.ok(rows.length);
  let last = 0;
  for (const entry of rows) {
    assert.match(entry.at, /Z$/);
    const next = upcoming([entry], last);
    assert.ok(next);
    last = next.tip;
  }
});
