// The local and live schedules both use UTC tip-offs. The ticket shows the
// Cavaliers' calendar date, even if the visitor is in a different time zone.
const CavsSchedule = (() => {
  const endpoint = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/cle/schedule';
  const eastern = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric'
  });
  function games(data) {
    if (data?.team?.abbreviation !== 'CLE' || !Array.isArray(data.events) || !data.events.length) return null;
    const rows = [];
    for (const event of data.events) {
      const game = event?.competitions?.[0];
      if (game?.status?.type?.name !== 'STATUS_SCHEDULED' || game.timeValid === false ||
          event.timeValid === false || !Array.isArray(game.competitors)) continue;
      const home = game.competitors.find(team => team?.homeAway === 'home')?.team?.abbreviation;
      const away = game.competitors.find(team => team?.homeAway === 'away')?.team?.abbreviation;
      const at = game.date || event.date;
      if ((home === 'CLE') === (away === 'CLE') || !Number.isFinite(Date.parse(at))) continue;
      const opponent = home === 'CLE' ? away : home;
      if (!/^[A-Z]{2,4}$/.test(opponent)) continue;
      rows.push({ at, opponent, away: away === 'CLE' && !game.neutralSite });
    }
    // Ignore a partial response with no usable fixtures. A completed season
    // can legitimately have no next game, and may retire the local fallback.
    if (!rows.length && !data.events.every(event => {
      const type = event?.competitions?.[0]?.status?.type;
      return type?.completed || ['STATUS_CANCELED', 'STATUS_POSTPONED', 'STATUS_IN_PROGRESS'].includes(type?.name);
    })) return null;
    return rows.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  function upcoming(rows, now = Date.now()) {
    const game = rows.find(row => row && /^[A-Z]{2,4}$/.test(row.opponent) &&
      typeof row.away === 'boolean' && Date.parse(row.at) > now);
    if (!game) return null;
    const date = eastern.format(new Date(game.at)).replace(',', '');
    const label = 'Next: ' + (game.away ? '@ ' : 'vs ') + game.opponent + ' · ' + date;
    return { label, tip: Date.parse(game.at) };
  }
  return { endpoint, games, upcoming };
})();

if (typeof module !== 'undefined') module.exports = CavsSchedule;

if (typeof document !== 'undefined') {
  const line = document.querySelector('#ticket .next-game');
  let schedule = [], timer, lastCheck = 0, loading = false, nearby = false;
  const refreshEvery = 30 * 60 * 1000;
  function render() {
    clearTimeout(timer);
    const next = CavsSchedule.upcoming(schedule);
    line.textContent = next?.label || '';
    line.hidden = !next;
    // Move on at tip-off, even on a page that stays open without a network.
    if (nearby && !document.hidden) {
      const wait = next ? Math.min(refreshEvery, next.tip - Date.now() + 50) : refreshEvery;
      timer = setTimeout(refresh, Math.max(100, wait));
    }
  }
  async function refresh() {
    render();
    if (!nearby || document.hidden || loading || !navigator.onLine || location.protocol === 'file:' ||
        Date.now() - lastCheck < refreshEvery) return;
    lastCheck = Date.now();
    loading = true;
    try {
      const response = await fetch(CavsSchedule.endpoint, {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(6000)
      });
      if (!response.ok) return;
      const rows = CavsSchedule.games(await response.json());
      if (rows) schedule = rows;
    } catch {
      // A timeout or a blocked feed leaves the last working dates in place.
    } finally {
      loading = false;
      render();
    }
  }
  async function start() {
    try {
      const copy = JSON.parse(await PhotoData.loadText('cavaliers'));
      if (Array.isArray(copy.games)) schedule = copy.games;
    } catch { /* The live feed can still provide the date. */ }
    render();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('online', () => { lastCheck = 0; refresh(); });
    document.addEventListener('visibilitychange', refresh);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting;
        refresh();
      }, { rootMargin: '360px' }).observe(document.getElementById('ticket'));
    } else {
      nearby = true;
      refresh();
    }
  }
  if (line) start();
}
