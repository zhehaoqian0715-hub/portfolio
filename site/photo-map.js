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

  function selectCity(place, event) {
    if (selected === place) return closeCity(false);
    closeCity(false);
    selected = place;
    place.button.setAttribute('aria-expanded', 'true');
    name.textContent = place.city + ', ' + place.state;
    strip.replaceChildren(...place.photos.map(thumbnail));
    result.hidden = false;
    strip.scrollLeft = 0;
    status.textContent = count(place.photos.length);
    // Leave the active pin in view when the lower strip opens on a phone.
    const bottom = strip.getBoundingClientRect().bottom;
    const available = place.button.getBoundingClientRect().top -
      document.querySelector('.folio-masthead').getBoundingClientRect().bottom;
    if (bottom > innerHeight && available > 0) {
      const smooth = event.detail > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: Math.min(available, bottom - innerHeight + 12), behavior: smooth ? 'smooth' : 'instant' });
    }
  }

  // Frame the existing Albers artwork, in its own 975 × 610 units. These
  // rectangles control the crop only. Markers always use the city centers.
  const usa = { x: 0, y: 0, width: 975, height: 610 };
  const regions = [
    { title: 'Southern California', state: 'CA', x: 41, y: 335, width: 124 },
    { title: 'Illinois', state: 'IL', x: 500, y: 174, width: 258 }
  ];
  const art = section.querySelector('.map-art');
  const svg = art.querySelector('.state-map');
  const usLabel = svg.getAttribute('aria-label');
  const camera = svg.querySelector('.map-camera');
  const back = art.querySelector('.map-back');
  let active;
  let overviewPrompt;

  function zoomTo(region, event) {
    const previous = active;
    closeCity(false);
    active = region;
    // A real click/tap has a positive click count. Keyboard and assistive
    // activation change views immediately, including during a return trip.
    art.toggleAttribute('data-motion', event.detail > 0);
    art.toggleAttribute('data-zoom', !!region);
    layer.inert = !!region;
    back.hidden = !region;
    if (previous) previous.pins.inert = true;
    if (region) region.pins.inert = false;
    const view = region || usa;
    camera.style.transform = transform(-view.x/view.width, -view.y/view.height, usa.width/view.width);
    svg.setAttribute('aria-label', region ? 'Map of ' + region.title : usLabel);
    prompt = region ? region.title + ' · ' + count(region.total) : overviewPrompt;
    status.textContent = prompt;
    (region ? back : previous.button).focus({ preventScroll: true });
  }

  function transform(x, y, scale) {
    return 'translate(' + x*100 + '%, ' + y*100 + '%) scale(' + scale + ')';
  }

  back.addEventListener('click', event => zoomTo(null, event));
  result.querySelector('button').addEventListener('click', () => closeCity(true));
  section.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || (!selected && !active)) return;
    event.preventDefault();
    if (selected) closeCity(true);
    else zoomTo(null, event);
  });

  function pin(container, view, point, title, total, side) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-pin pin-' + side;
    button.style.left = (point[0] - view.x) / view.width * 100 + '%';
    button.style.top = (point[1] - view.y) / view.height * 100 + '%';
    const dot = document.createElement('span');
    dot.className = 'pin-dot';
    const caption = document.createElement('span');
    const number = document.createElement('span');
    caption.className = 'pin-name';
    caption.textContent = title;
    number.className = 'pin-count';
    number.textContent = total + (total === 1 ? ' photo' : ' photos');
    caption.append(number);
    button.append(dot, caption);
    container.append(button);
    return button;
  }

  function marker(place, view = usa, container = layer) {
    const total = place.photos.length;
    // Keep the coastal labels on opposite sides of the tightly spaced dots.
    const side = view === usa ? (place.point[0] > 680 ? 'west' : 'east')
      : ({ 'Los Angeles': 'west', Anaheim: 'south', 'San Diego': 'southeast',
           Champaign: 'west', 'Twentynine Palms': 'north' })[place.city] || 'east';
    const button = pin(container, view, place.point, place.city, total, side);
    button.classList.add('city-pin');
    button.setAttribute('aria-label', place.city + ', ' + place.state + ' · ' + count(total));
    button.setAttribute('aria-controls', result.id);
    button.setAttribute('aria-expanded', 'false');
    button.style.setProperty('--dot', Math.min(15, 8 + Math.sqrt(total) * 1.6) + 'px');
    button.addEventListener('click', event => selectCity(place, event));
    place.button = button;
  }

  function groupCities(places) {
    const remaining = new Set(places);
    for (const region of regions) {
      const { x, y, width, state, title } = region;
      const height = region.height = width * usa.height / usa.width;
      const group = places.filter(place => place.state === state &&
        place.point[0] >= x && place.point[0] <= x + width &&
        place.point[1] >= y && place.point[1] <= y + height);
      if (group.length < 2) continue;

      const pins = document.createElement('div');
      region.pins = pins;
      pins.id = 'cities-' + state;
      pins.className = 'city-pins regional-pins';
      pins.setAttribute('role', 'group');
      pins.setAttribute('aria-label', title);
      pins.inert = true;
      // The inverse camera transform puts the unlabeled cities in exactly
      // the same crop on the US view. Both layers then travel in sync.
      pins.style.setProperty('--crop', transform(x/usa.width, y/usa.height, width/usa.width));
      art.append(pins);
      group.sort((a, b) => a.point[1] - b.point[1]);
      for (const place of group) {
        remaining.delete(place);
        marker(place, region, pins);
      }

      const center = [0, 1].map(i => group.reduce((sum, place) => sum + place.point[i], 0) / group.length);
      const total = group.reduce((sum, place) => sum + place.photos.length, 0);
      const button = pin(layer, usa, center, title, total, 'east');
      region.total = total;
      region.button = button;
      button.classList.add('region-pin');
      button.setAttribute('aria-label', 'Zoom in on ' + title + ' · ' + group.length + ' cities · ' + count(total));
      button.setAttribute('aria-controls', pins.id);
      button.addEventListener('click', event => zoomTo(region, event));
    }
    for (const place of remaining) marker(place);
    overviewPrompt = regions.some(region => region.pins)
      ? 'Choose a region to zoom in.' : 'Choose a city to see the photographs.';
    prompt = overviewPrompt;
    status.textContent = prompt;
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
    groupCities(tagged);
    offerRoute(tagged);
  }).catch(() => { status.textContent = 'City information is unavailable.'; });
})();
