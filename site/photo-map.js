(() => {
  const section = document.getElementById('map');
  const layer = section.querySelector('.city-pins');
  const status = section.querySelector('.map-status');
  const result = section.querySelector('.city-result');
  const strip = section.querySelector('.city-strip');
  const name = section.querySelector('#city-name');
  const route = section.querySelector('.city-route');
  const toggle = section.querySelector('.route-switch');
  const count = n => n + (n === 1 ? ' photograph' : ' photographs');
  let selected;
  let prompt;

  // Match the inset Albers projection of the static US Atlas paths. Only city
  // records are accepted here. Individual photographs never provide coordinates.
  function project({ state, lat, lon }) {
    const [parallel1, parallel2, rotate, cx, cy, scale, x0, y0] = state === 'AK'
      ? [55, 65, 154, -2, 58.5, 455, 88.4, 566.3]
      : state === 'HI' ? [8, 18, 157, -3, 19.9, 1300, 221, 580.6]
      : [29.5, 45.5, 96, -.6, 38.7, 1300, 487.5, 305];
    const rad = Math.PI / 180;
    const a = Math.sin(rad * parallel1);
    const b = Math.sin(rad * parallel2);
    const n = (a + b) / 2;
    const radius = phi => Math.sqrt(1 + a*b - 2*n*Math.sin(rad*phi)) / n;
    const lambda = ((lon + rotate + 540) % 360 - 180) * rad * n;
    return [
      x0 + scale * (radius(lat)*Math.sin(lambda) - radius(cy)*Math.sin(cx*rad*n)),
      y0 + scale * (radius(lat)*Math.cos(lambda) - radius(cy)*Math.cos(cx*rad*n))
    ];
  }

  function thumbnail(photo) {
    const item = document.createElement('figure');
    const link = document.createElement('a');
    const image = document.createElement('img');
    const meta = document.createElement('figcaption');
    link.className = 'photo-frame';
    const portrait = photo.category === 'portraits' ? 'portraits/' : '';
    link.href = (photo.file === 'zhehao-qian.jpg' ? 'assets/' : 'assets/photography/' + portrait) + photo.file;
    image.alt = photo.title;
    image.loading = 'lazy';
    // Use the same optimized file for the strip and viewer. Some images
    // intentionally have no separate smaller preview.
    image.src = link.href;
    meta.className = 'frame-meta';
    link.append(image);
    item.append(link, meta);
    PhotoData.label(link, photo);
    return item;
  }

  function closeCity(restoreFocus) {
    const button = selected?.button;
    if (!button) return;
    button.setAttribute('aria-expanded', 'false');
    selected = null;
    result.hidden = true;
    strip.replaceChildren();
    status.textContent = prompt;
    if (restoreFocus) button.focus({ preventScroll: true });
  }

  function selectCity(place) {
    if (selected === place) return closeCity(false);
    closeCity(false);
    selected = place;
    place.button.setAttribute('aria-expanded', 'true');
    name.textContent = place.city + ', ' + place.state;
    strip.replaceChildren(...place.photos.map(thumbnail));
    result.hidden = false;
    strip.scrollLeft = 0;
    status.textContent = count(place.photos.length) + ' in ' + place.city;
    // Leave the active pin in view when the lower strip opens on a phone.
    const bottom = strip.getBoundingClientRect().bottom;
    const available = place.button.getBoundingClientRect().top -
      document.querySelector('.folio-masthead').getBoundingClientRect().bottom;
    if (bottom > innerHeight && available > 0) {
      window.scrollBy({ top: Math.min(available, bottom - innerHeight + 12), behavior: 'instant' });
    }
  }

  result.querySelector('button').addEventListener('click', () => closeCity(true));
  section.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !selected || event.defaultPrevented) return;
    event.preventDefault();
    closeCity(true);
  });

  function marker(place) {
    const button = document.createElement('button');
    const dot = document.createElement('span');
    const hint = document.createElement('span');
    const label = place.city + ', ' + place.state + ' · ' + count(place.photos.length);
    button.type = 'button';
    button.className = 'city-pin';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-controls', result.id);
    button.setAttribute('aria-expanded', 'false');
    button.style.setProperty('--dot', Math.min(15, 8 + Math.sqrt(place.photos.length) * 1.6) + 'px');
    dot.className = 'city-dot';
    hint.className = 'pin-hint';
    hint.textContent = label;
    hint.setAttribute('aria-hidden', 'true');
    button.append(dot, hint);
    button.addEventListener('click', () => selectCity(place));
    place.button = button;
    layer.append(button);
  }

  // Separate nearby 44px targets. The end of each fine leader stays at the
  // projected city center, even when two cities are only a pixel apart.
  function positionPins(places) {
    const width = layer.clientWidth, height = layer.clientHeight;
    if (!width || !height) return;
    const limit = (n, max) => Math.max(22, Math.min(max - 22, n));
    const pins = places.map(place => {
      const x = place.point[0] * width / 975, y = place.point[1] * height / 610;
      return { place, x, y, px: limit(x, width), py: limit(y, height) };
    });
    // Pack tight groups into neighboring touch areas before separating pairs.
    // Sorting columns west to east and rows north to south keeps coastal
    // cities in order even when their projected centers are only pixels apart.
    const packed = new Set();
    for (const anchor of pins) {
      if (packed.has(anchor.place)) continue;
      const group = pins.filter(pin => !packed.has(pin.place) &&
        Math.max(Math.abs(pin.x-anchor.x), Math.abs(pin.y-anchor.y)) < 44);
      if (group.length < 3) continue;
      const columns = Math.ceil(Math.sqrt(group.length));
      const center = key => group.reduce((sum, pin) => sum + pin[key], 0) / group.length;
      const first = (middle, n, size) => limit(middle - 22.5*(n-1), size - 45*(n-1));
      const left = first(center('x'), columns, width);
      const middle = center('y');
      group.sort((a,b) => a.x - b.x);
      for (let i = 0; i < columns; i++) {
        const column = group.splice(0, Math.ceil(group.length / (columns-i)));
        const top = first(middle, column.length, height);
        column.sort((a,b) => a.y - b.y).forEach((pin, row) => {
          pin.px = left + 45*i;
          pin.py = top + 45*row;
          packed.add(pin.place);
        });
      }
    }
    // Move hit areas apart equally, along the shortest axis. Keep the actual
    // mark at the city center wherever that still leaves a safe touch margin.
    for (let pass = 0; pass < 16; pass++) {
      let clear = true;
      for (const [i, a] of pins.entries()) for (const b of pins.slice(i+1)) {
        const dx = a.px-b.px, dy = a.py-b.py;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 44) continue;
        clear = false;
        // Fan out near-coincident locations on the other axis, so two
        // neighboring towns do not both get pulled across a state line.
        const nearlySame = Math.abs(a.x-b.x) < 5 && Math.abs(a.y-b.y) < 5;
        const axis = !nearlySame && Math.abs(dx) >= Math.abs(dy) ? 'px' : 'py';
        const last = axis === 'px' ? width : height;
        const shift = (Math.sign(a[axis]-b[axis]) || 1) * (45-Math.abs(a[axis]-b[axis])) / 2;
        a[axis] = limit(a[axis]+shift, last);
        b[axis] = limit(b[axis]-shift, last);
      }
      if (clear) break;
    }
    for (const { place, x, y, px, py } of pins) {
      const dist = Math.hypot(x-px, y-py);
      const reach = Math.min(packed.has(place) ? 0.6 : 1, 13 / Math.max(1, Math.abs(x-px), Math.abs(y-py)));
      const style = place.button.style;
      style.setProperty('--x', (x-px)*reach + 'px');
      style.setProperty('--y', (y-py)*reach + 'px');
      style.left = px + 'px';
      style.top = py + 'px';
      style.setProperty('--distance', (dist * (1-reach)) + 'px');
      style.setProperty('--direction', Math.atan2(y-py,x-px) + 'rad');
      const hint = place.button.lastElementChild;
      const half = hint.offsetWidth / 2;
      style.setProperty('--nudge', Math.max(half-px, Math.min(0, width-half-px)) + 'px');
      place.button.classList.toggle('hint-below', py < 50);
    }
  }

  function offerRoute(places) {
    // Without a known order within a month, do not imply a path for that month.
    const months = new Map();
    for (const place of places) for (const {date} of place.photos) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) continue;
      if (!months.has(date)) months.set(date, new Set());
      months.get(date).add(place);
    }
    let previous, path = '';
    for (const date of [...months.keys()].sort()) {
      const month = months.get(date);
      if (month.size > 1) { previous = null; continue; }
      const [place] = month;
      if (previous && place !== previous) path += 'M' + previous.point.join(',') + 'L' + place.point.join(',');
      previous = place;
    }
    if (!path) return;
    route.setAttribute('d', path);
    toggle.hidden = false;
    const input = toggle.querySelector('input');
    input.checked = false;
    input.addEventListener('change', () => route.toggleAttribute('hidden', !input.checked));
  }

  Promise.all([PhotoData.ready, PhotoData.load('cities')]).then(([photos, cities]) => {
    const lower = value => (value || '').trim().toLowerCase();
    const places = cities.map(city => ({ ...city, photos: [], point: project(city) }));
    for (const photo of photos) {
      const key = lower(photo.city);
      if (!key) continue;
      const matches = places.filter(p => lower(p.city) === key && (!lower(photo.state) || lower(p.state) === lower(photo.state)));
      if (matches.length === 1) matches[0].photos.push(photo);
    }
    const tagged = places.filter(place => place.photos.length);
    if (!tagged.length) return;
    prompt = 'Choose a city to see the photographs.';
    status.textContent = prompt;
    tagged.forEach(marker);
    offerRoute(tagged);
    positionPins(tagged);
    new ResizeObserver(() => positionPins(tagged)).observe(layer);
  }).catch(() => { status.textContent = 'City information is unavailable.'; });
})();
