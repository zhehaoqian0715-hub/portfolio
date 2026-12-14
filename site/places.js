// Local calendar months only. Never advance the source data or use UTC for "today".
const PlaceData = (() => {
  const month = /^\d{4}-(0[1-9]|1[0-2])$/;
  const region = /^[A-Z]{2}$/;
  const text = value => typeof value === 'string' && !!value.trim();
  const warn = message => console.warn('[data/places.json] ' + message);
  const formatter = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short' });
  const displayMonth = value => formatter.format(new Date(value + '-01T12:00:00'));

  function read(raw) {
    try {
      return JSON.parse(raw);
    } catch (error) {
      // The maintained list has flat objects, one per line. A broken record
      // needn't hide its neighbours. Only accept individually valid JSON.
      warn('Invalid JSON. Checking individual records. ' + error.message);
      const list = /"places"\s*:\s*\[/.exec(raw);
      if (!list) return {};
      const start = list.index + list[0].length;
      const end = raw.indexOf(']', start);
      let data;
      try { data = JSON.parse(raw.slice(0, start) + (end < 0 ? ']}' : raw.slice(end))); }
      catch { data = { places: [] }; }
      const rows = raw.slice(start, end < 0 ? undefined : end).trim().split(/(?:,\s*|\s*\n\s*)(?=\{)/);
      for (const [index, row] of rows.entries()) {
        try { data.places.push(JSON.parse(row.trim().replace(/,$/, ''))); }
        catch { warn('Skipping record ' + (index + 1) + ' because of a syntax error.'); }
      }
      return data;
    }
  }

  function issue(row) {
    if (!row || !text(row.id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id)) return 'invalid id';
    if (!text(row.name) || !text(row.region) || !region.test(row.region)) return 'expected a name and two-letter region';
    if (!Number.isFinite(row.lat) || Math.abs(row.lat) > 90 ||
        !Number.isFinite(row.lng) || Math.abs(row.lng) > 180) return 'invalid lat/lng';
    if (!['visited', 'planned'].includes(row.status)) return 'invalid status';
    if (row.status === 'planned' && !row.when) return 'planned places require when';
    for (const key of ['when', 'until']) {
      if (row[key] !== undefined && row[key] !== '' && (!text(row[key]) || !month.test(row[key]))) return 'expected YYYY-MM in ' + key;
    }
    if (row.until && (!row.when || row.until < row.when)) return 'until must be at or after when';
    if (row.status_lock !== undefined && typeof row.status_lock !== 'boolean') return 'invalid status_lock';
    if (row.note !== undefined && typeof row.note !== 'string') return 'invalid note';
  }

  function model(raw, now = new Date()) {
    const data = read(raw);
    const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    const places = [], ids = new Set(), names = new Set();
    if (!Array.isArray(data?.places)) warn('Expected a places array.');
    for (const [i, row] of (Array.isArray(data?.places) ? data.places : []).entries()) {
      const error = issue(row);
      const key = !error && row.name + '/' + row.region;
      if (error || ids.has(row.id) || names.has(key)) {
        warn('Skipping record ' + (i + 1) + ' (' + (row?.id || '?') + '): ' + (error || 'duplicate id or city'));
        continue;
      }
      ids.add(row.id);
      names.add(key);
      const past = row.status === 'planned' && !row.status_lock && today > (row.until || row.when);
      places.push({ ...row, status: past ? 'visited' : row.status });
    }

    // Resolve a region once, after rollover. A booking never masks a visit.
    const states = new Map();
    const trips = new Map();
    for (const place of places) {
      if (states.get(place.region) !== 'visited') states.set(place.region, place.status);
      if (place.status !== 'planned') continue;
      const key = place.when + '/' + place.region;
      if (!trips.has(key)) trips.set(key, []);
      trips.get(key).push(place);
    }
    const next = [...trips.keys()].sort().map(key => {
      const group = trips.get(key);
      const first = group[0];
      const state = data.regionNames?.[first.region];
      return {
        group,
        title: group.length === 1 ? first.name : (text(state) ? state : first.region),
        month: displayMonth(first.when),
        detail: group.length === 1 ? first.note : group.map(p => text(p.short) ? p.short : p.name).join(', ')
      };
    });
    const views = Array.isArray(data?.views) ? data.views.filter(view =>
      text(view?.title) && text(view.region) && region.test(view.region) && [view.x, view.y, view.width].every(Number.isFinite) && view.width > 0
    ) : [];
    const updated = text(data?.updated) && month.test(data.updated) ? displayMonth(data.updated) : '';
    if (!updated) warn('Expected YYYY-MM in updated.');
    return { places, states, next, updated, views };
  }
  return { model };
})();
