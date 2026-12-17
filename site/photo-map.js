const mapReady = (() => {
  const section = document.getElementById('map');
  const layer = section.querySelector('.city-pins');
  const status = section.querySelector('.map-status');
  const result = section.querySelector('.city-result');
  const strip = section.querySelector('.city-strip');
  const name = section.querySelector('#city-name');
  const route = section.querySelector('.city-route');
  const toggle = section.querySelector('.route-switch');
  const check = toggle.querySelector('input');
  const seal = section.querySelector('.map-seal');
  const exposure = section.querySelector('#trail-exposure path');
  let album = [], datedRoute = '', totalPhotos = 0, booked = 0;
  let impression, stroke;
  const count = n => n + (n === 1 ? ' photograph' : ' photographs');
  const legend = section.querySelector('.map-legend');
  const updated = section.querySelector('.map-updated');
  const trips = section.querySelector('.next-trips');
  const sheet = section.querySelector('.map-sheet');
  let filter = '';
  let active;
  let selected;

  function stamp(animate) {
    const top = seal.querySelector('textPath');
    const bottom = seal.querySelector('.seal-count');
    const label = selected?.name || active?.title || (filter === 'planned' ? 'Booked' : 'United States');
    const total = selected?.photos.length ?? active?.total ?? (filter === 'planned' ? booked : totalPhotos);
    const unit = filter === 'planned' ? 'PLACE' : 'PHOTO';
    const caption = total + ' ' + unit + (total === 1 ? '' : 'S');
    if (top.textContent === label.toUpperCase() && bottom.textContent === caption) return;
    seal.removeAttribute('hidden');
    top.textContent = label.toUpperCase();
    top.parentElement.setAttribute('font-size', Math.min(12, 185 / label.length));
    bottom.textContent = caption;
    impression?.cancel();
    if (!animate || reduceMotion.matches || !seal.animate) return;
    impression = seal.animate([
      { transform: 'rotate(-17deg) scale(1.12)', opacity: .28 },
      { transform: 'rotate(-11deg) scale(.98)', opacity: .96, offset: .68 },
      { transform: 'rotate(-11deg) scale(1)', opacity: .86 }
    ], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
  }

  function updateIndex(animate = false) {
    const showNext = !active && !selected && filter !== 'visited' && trips.querySelector('li');
    trips.hidden = !showNext;
    sheet.hidden = !!selected || filter === 'planned';
    status.textContent = selected ? count(selected.photos.length)
      : active ? active.title + ' · ' + count(active.total) : '';
    stamp(animate);
    updateRoute(animate);
  }

  // Match the inset Albers projection of the static US Atlas paths. Only city
  // records are accepted here. Individual photographs never provide coordinates.
  function project({ region, lat, lng }) {
    const [parallel1, parallel2, rotate, cx, cy, scale, x0, y0] = region === 'AK'
      ? [55, 65, 154, -2, 58.5, 455, 88.4, 566.3]
      : region === 'HI' ? [8, 18, 157, -3, 19.9, 1300, 221, 580.6]
      : [29.5, 45.5, 96, -.6, 38.7, 1300, 487.5, 305];
    const rad = Math.PI / 180;
    const a = Math.sin(rad * parallel1);
    const b = Math.sin(rad * parallel2);
    const n = (a + b) / 2;
    const radius = phi => Math.sqrt(1 + a*b - 2*n*Math.sin(rad*phi)) / n;
    const lambda = ((lng + rotate + 540) % 360 - 180) * rad * n;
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
    // Use the same optimized file for the strip and viewer. Some images
    // intentionally have no separate smaller preview.
    image.src = link.href;
    meta.className = 'frame-meta';
    link.append(image);
    item.append(link, meta);
    PhotoData.label(link, photo, { includeDate: false });
    return item;
  }

  const previousPhotos = result.querySelector('.strip-prev');
  const nextPhotos = result.querySelector('.strip-next');

  function updateStripControls() {
    if (result.hidden) return;
    const end = strip.scrollWidth - strip.clientWidth;
    previousPhotos.hidden = nextPhotos.hidden = end <= 1;
    // Keep keyboard focus on the last arrow pressed at either end.
    previousPhotos.setAttribute('aria-disabled', strip.scrollLeft <= 1);
    nextPhotos.setAttribute('aria-disabled', strip.scrollLeft >= end - 1);
  }

  function pageStrip(direction) {
    const arrow = direction > 0 ? nextPhotos : previousPhotos;
    if (arrow.getAttribute('aria-disabled') === 'true') return;
    const edge = strip.scrollLeft + direction * strip.clientWidth;
    const target = Array.from(strip.children).find(frame => direction > 0
      ? frame.offsetLeft + frame.offsetWidth > edge + 1
      : frame.offsetLeft >= edge - 1);
    strip.scrollTo({
      left: target?.offsetLeft ?? edge,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  previousPhotos.addEventListener('click', () => pageStrip(-1));
  nextPhotos.addEventListener('click', () => pageStrip(1));
  strip.addEventListener('scroll', updateStripControls, { passive: true });
  strip.addEventListener('load', updateStripControls, true);
  new ResizeObserver(updateStripControls).observe(strip);

  function closeCity(restoreFocus, animate = false) {
    const cityPin = selected?.marker;
    if (!cityPin) return;
    if (restoreFocus) cityPin.focus({ preventScroll: true });
    cityPin.setAttribute('aria-expanded', 'false');
    selected = null;
    result.hidden = true;
    strip.replaceChildren();
    updateIndex(animate);
  }

  function selectCity(place, event) {
    // Pointer activation doesn't focus buttons in every browser.
    place.marker.focus({ preventScroll: true });
    if (selected === place) return closeCity(false, event.detail > 0);
    closeCity(false);
    selected = place;
    place.marker.setAttribute('aria-expanded', 'true');
    name.textContent = place.name + ', ' + place.region;
    strip.replaceChildren(...place.photos.map(thumbnail));
    result.hidden = false;
    strip.scrollLeft = 0;
    updateStripControls();
    updateIndex(event.detail > 0);
  }

  // Frame the existing Albers artwork, in its own 975 × 610 units. These
  // rectangles control the crop only. Markers always use the city centers.
  const usa = { x: 0, y: 0, width: 975, height: 610 };
  const art = section.querySelector('.map-art');
  const svg = art.querySelector('.state-map');
  let usLabel = svg.getAttribute('aria-label');
  const camera = svg.querySelector('.map-camera');
  const back = art.querySelector('.map-back');
  const outlines = new Map(Array.from(svg.querySelectorAll('.state-lines path'), path => [path.dataset.region, path]));

  // Keyboard visitors read the same state names as pointer users, without
  // turning decorative outlines into extra stops in the tab order.
  art.addEventListener('focusin', event => {
    if (event.target.matches('.map-pin')) art.dataset.focusState = event.target.title;
  });

  function zoomTo(region, event, focus = true) {
    const previous = active;
    closeCity(false);
    active = region;
    // A real click/tap has a positive click count. Keyboard and assistive
    // activation change views immediately, including during a return trip.
    art.toggleAttribute('data-motion', event.detail > 0);
    art.toggleAttribute('data-zoom', !!region);
    layer.inert = !!region;
    back.hidden = !region;
    if (previous) {
      previous.pins.inert = true;
      previous.button.setAttribute('aria-expanded', 'false');
    }
    if (region) {
      region.pins.inert = false;
      region.button.setAttribute('aria-expanded', 'true');
    }
    const view = region || usa;
    camera.style.transform = transform(-view.x/view.width, -view.y/view.height, usa.width/view.width);
    svg.setAttribute('aria-label', region ? 'Map of ' + region.title : usLabel);
    updateIndex(event.detail > 0);
    if (focus) (region ? back : previous.button).focus({ preventScroll: true });
  }

  function transform(x, y, scale) {
    return 'translate(' + x*100 + '%, ' + y*100 + '%) scale(' + scale + ')';
  }

  back.addEventListener('click', event => zoomTo(null, event));
  result.querySelector('.city-close').addEventListener('click', event => closeCity(true, event.detail > 0));
  section.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || (!selected && !active)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (selected) return closeCity(true);
    zoomTo(null, event);
  });

  // Only ringed points have an action. Other labels are plain, readable text.
  function pin(container, view, point, title, total, side, state) {
    const item = document.createElement(total ? 'button' : 'span');
    if (total) item.type = 'button';
    item.className = 'map-pin pin-' + (side || (point[0] > 680 ? 'west' : 'east'));
    item.dataset.status = state;
    item.style.left = (point[0] - view.x) / view.width * 100 + '%';
    item.style.top = (point[1] - view.y) / view.height * 100 + '%';
    const dot = document.createElement('span');
    dot.className = 'pin-dot';
    const caption = document.createElement('span');
    caption.className = 'pin-name';
    caption.textContent = title;
    if (total) {
      const number = document.createElement('span');
      number.className = 'pin-count';
      number.textContent = total + (total === 1 ? ' photo' : ' photos');
      caption.append(number);
    } else {
      item.setAttribute('role', 'img');
      item.setAttribute('aria-label', title + ' · ' + (state === 'planned' ? 'Booked' : 'Been there'));
    }
    item.append(dot, caption);
    container.append(item);
    return item;
  }

  function marker(place, view = usa, container = layer) {
    const total = place.status === 'visited' ? place.photos.length : 0;
    const item = pin(container, view, place.point, place.name, total, place.side, place.status);
    item.classList.add('city-pin');
    item.title = outlines.get(place.region)?.dataset.name || '';
    item.dataset.place = place.id;
    place.marker = item;
    if (!total) return;
    item.setAttribute('aria-label', place.name + ', ' + place.region + ' · ' + count(total));
    item.setAttribute('aria-controls', result.id);
    item.setAttribute('aria-expanded', 'false');
    item.addEventListener('click', event => selectCity(place, event));
  }

  function groupCities(places, views) {
    const remaining = new Set(places);
    for (const view of views) {
      const region = { ...view };
      const { x, y, width, title } = region;
      const height = region.height = width * usa.height / usa.width;
      const group = places.filter(place => remaining.has(place) && place.region === region.region &&
        place.status === 'visited' && place.photos.length &&
        place.point[0] >= x && place.point[0] <= x + width &&
        place.point[1] >= y && place.point[1] <= y + height);
      if (group.length < 2) continue;

      const pins = document.createElement('div');
      region.pins = pins;
      pins.id = 'cities-' + group[0].id;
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
      region.point = center;
      for (const place of group) place.cluster = region;
      const total = group.reduce((sum, place) => sum + place.photos.length, 0);
      const button = pin(layer, usa, center, title, total, region.side, 'visited');
      region.total = total;
      region.button = button;
      button.classList.add('region-pin');
      button.title = outlines.get(region.region)?.dataset.name || '';
      button.setAttribute('aria-label', 'Zoom in on ' + title + ' · ' + group.length + ' cities · ' + count(total));
      button.setAttribute('aria-controls', pins.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', event => zoomTo(region, event));
    }
    for (const place of remaining) marker(place);
  }

  function routeByMonth(places) {
    // Without a known order within a month, do not imply a path for that month.
    const months = new Map();
    for (const place of places) {
      if (place.status !== 'visited') continue;
      const date = place.when;
      if (!date) continue;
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
    return path;
  }

  // Missing visit dates never imply an itinerary. Connect visible photo pins
  // by first appearance in the album, collapsing clusters on the US view.
  function albumRoute() {
    const points = active ? album.filter(place => place.cluster === active)
      : [...new Set(album.map(place => place.cluster || place))];
    if (points.length < 2) return '';
    let path = 'M' + points[0].point;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1].point;
      const [toX, toY] = points[i].point;
      const dx = toX - x, dy = toY - y;
      // Leave room for the region labels and for captions below a city pin.
      if (!active && Math.abs(dx) > Math.abs(dy)) {
        // Bend between the two west-coast labels before arching over the
        // destination. The control points scale with the span of the leg.
        const span = Math.min(Math.abs(dx), 2 * Math.min(y, toY));
        path += 'C' + [x + dx * .035, y - span * .18] + ' ' + [x + dx * .275, y - span * .085] +
          ' ' + [x + dx * .49, y - span * .235] + 'S' + [toX + dx * .025, toY - span * .46] +
          ' ' + [toX, toY];
        continue;
      }
      if (points[i - 1].side === 'south' && dy > Math.abs(dx)) {
        path += 'C' + (x - dy * .67) + ',' + (y + dy * .10) + ' ' +
          (toX - dy * .5) + ',' + toY + ' ' + toX + ',' + toY;
        continue;
      }
      const bend = (toX > x ? 1 : -1) * .26;
      const cx = (x + toX) / 2 + (toY - y) * bend;
      const cy = (y + toY) / 2 - (toX - x) * bend;
      path += 'Q' + cx + ',' + Math.max(2, cy) + ' ' + toX + ',' + toY;
    }
    return path;
  }

  function stopStroke() {
    stroke?.cancel();
    route.removeAttribute('mask');
  }
  function updateRoute(animate) {
    const path = datedRoute || albumRoute();
    toggle.hidden = !path || filter === 'planned';
    const visible = !toggle.hidden && check.checked;
    if (!visible) {
      stopStroke();
      route.setAttribute('hidden', '');
      return;
    }
    if (route.getAttribute('d') === path && !route.hasAttribute('hidden')) return;
    stopStroke();
    route.removeAttribute('hidden');
    route.setAttribute('d', path);
    if (!animate || reduceMotion.matches || !exposure.animate) return;
    exposure.setAttribute('d', path);
    route.setAttribute('mask', 'url(#trail-exposure)');
    stroke = exposure.animate([{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], {
      duration: 480, easing: 'cubic-bezier(.32,.72,0,1)'
    });
    stroke.onfinish = () => route.removeAttribute('mask');
  }
  check.checked = false;
  let pointerToggle = false;
  toggle.addEventListener('pointerdown', () => { pointerToggle = true; });
  toggle.addEventListener('keydown', () => { pointerToggle = false; });
  check.addEventListener('change', () => {
    updateRoute(pointerToggle);
    pointerToggle = false;
  });
  reduceMotion.addEventListener('change', () => {
    impression?.cancel();
    stopStroke();
  });

  function showTrips(next) {
    const list = trips.querySelector('ul');
    let highlighted = [];
    function highlight(group) {
      for (const place of highlighted) place.marker.classList.remove('is-highlighted');
      for (const place of group) place.marker.classList.add('is-highlighted');
      highlighted = group;
    }
    for (const { group, title, month, detail } of next) {
      const row = document.createElement('li');
      row.tabIndex = 0;
      const label = document.createElement('strong');
      label.textContent = title;
      const date = document.createElement('span');
      date.textContent = ' · ' + month;
      row.append(label, date);
      if (detail) row.append(' · ' + detail);
      row.addEventListener('mouseenter', () => highlight(group));
      row.addEventListener('focus', () => highlight(group));
      row.addEventListener('mouseleave', () => {
        if (highlighted === group && row !== document.activeElement) highlight([]);
      });
      row.addEventListener('blur', () => {
        if (highlighted === group && !row.matches(':hover')) highlight([]);
      });
      list.append(row);
    }
  }

  // Map units shrink with the viewport. Keep the same 5px hatch pitch
  // on the map and its key, which both reference one SVG pattern.
  const hatch = svg.querySelector('pattern');
  const swatch = legend.querySelector('[data-filter="planned"] .state-swatch');
  new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width) return;
    const units = usa.width / contentRect.width;
    hatch.setAttribute('patternTransform', 'scale(' + units + ') rotate(45)');
    const side = swatch.width.baseVal.value * units;
    swatch.setAttribute('viewBox', '0 0 ' + side + ' ' + side);
  }).observe(art);

  // Paths carry the postal codes of their outlines. Travel data comes only
  // from the effective monthly statuses, never from a city name or a pin.
  function stateOutlines(states, places) {
    const areas = [];
    for (const [region, status] of states) {
      const path = outlines.get(region);
      if (!path) continue;
      const title = document.createElementNS(svg.namespaceURI, 'title');
      title.textContent = path.dataset.name;
      const isDC = region === 'DC';
      const label = isDC ? places.find(place => place.region === region).name + ' ' + region : title.textContent;
      areas.push({ path, title, status, isDC, label });
    }
    return areas;
  }

  function paintStates(areas) {
    const names = { visited: [], planned: [] };
    for (const { path, title, status, label } of areas) {
      if (filter && status !== filter) {
        delete path.dataset.status;
        title.remove();
        continue;
      }
      path.dataset.status = status;
      if (!title.parentNode) path.append(title);
      names[status].push(label);
    }
    usLabel = [
      names.visited.length ? 'Map of places Zhehao has visited.' : 'Map of Zhehao’s booked trips.',
      names.visited.length && 'Visited: ' + names.visited.join(', ') + '.',
      names.planned.length && 'Booked: ' + names.planned.join(', ') + '.'
    ].filter(Boolean).join(' ');
    svg.setAttribute('aria-label', usLabel);
  }

  function showLegend(places, states) {
    const areas = stateOutlines(states, places);
    paintStates(areas);
    const buttons = legend.querySelectorAll('button');
    for (const button of buttons) {
      const key = button.dataset.filter;
      const total = places.filter(place => place.status === key).length;
      const regions = areas.filter(area => area.status === key);
      const stateCount = regions.filter(area => !area.isDC).length;
      const district = regions.some(area => area.isDC) ? ' + DC' : '';
      button.querySelector('.legend-count').textContent = ' · ' + stateCount +
        (stateCount === 1 ? ' state' : ' states') + district + ' · ' + total + (total === 1 ? ' place' : ' places');
      button.disabled = total === 0;
      button.addEventListener('click', event => {
        filter = filter === key ? '' : key;
        if (active) zoomTo(null, event, false);
        else closeCity(false);
        for (const item of buttons) item.setAttribute('aria-pressed', item.dataset.filter === filter);
        paintStates(areas);
        for (const item of layer.children) {
          item.hidden = !!filter && item.dataset.status !== filter;
          item.classList.remove('is-highlighted');
        }
        updateIndex(event.detail > 0);
      });
    }
    legend.hidden = false;
  }

  return Promise.all([PhotoData.ready, PhotoData.loadText('places')]).then(([photos, raw]) => {
    const { places, states, next, updated: month, views } = PlaceData.model(raw);
    if (month) {
      updated.textContent = 'Updated ' + month;
      updated.hidden = false;
    }
    if (!places.length) {
      status.textContent = 'No places to show yet.';
      return;
    }
    for (const place of places) {
      place.point = project(place);
      place.photos = photos.filter(photo => photo.city === place.name &&
        (!photo.state || photo.state === place.region));
    }
    groupCities(places, views);
    album = places.filter(place => place.photos.length && place.status === 'visited')
      .sort((a, b) => photos.indexOf(a.photos[0]) - photos.indexOf(b.photos[0]));
    totalPhotos = album.reduce((count, place) => count + place.photos.length, 0);
    booked = places.filter(place => place.status === 'planned').length;
    datedRoute = routeByMonth(places);
    if (!datedRoute) {
      toggle.querySelector('span').textContent = 'Trace album order';
      check.setAttribute('aria-description', 'Connect photo locations in the order they first appear in the album.');
    }
    showLegend(places, states);
    showTrips(next);
    updateIndex();
  }).catch(error => {
    console.warn('[data/places.json] Map unavailable.', error);
    status.textContent = 'Places are unavailable right now.';
  });
})();
