// Optional offline refresh. The public ticket fetches updates independently.
const { writeFileSync, renameSync } = require('node:fs');
const { join } = require('node:path');
const schedule = require('../site/cavaliers.js');

async function refresh() {
  const response = await fetch(schedule.endpoint, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('ESPN HTTP ' + response.status);
  const data = await response.json();
  const now = Date.now();
  const games = schedule.games(data)?.filter(row => Date.parse(row.at) > now);
  const next = games && schedule.upcoming(games, now);
  if (!next) throw new Error('No confirmed upcoming games. Existing file unchanged.');
  const path = join(__dirname, '../site/data/cavaliers.json');
  const json = JSON.stringify({ asOf: data.timestamp || new Date().toISOString(), games }, null, 2);
  writeFileSync(path + '.tmp', json + '\n');
  renameSync(path + '.tmp', path);
  console.log(games.length + ' upcoming games. ' + next.label);
}

refresh().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
