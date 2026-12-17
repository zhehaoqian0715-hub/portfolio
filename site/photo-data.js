// The maintained files live in data/. A double-click export embeds their exact contents.
const PhotoData = (() => {
  // The contact sheet and map share one request and the same offline snapshot.
  const requests = new Map();
  function loadText(name) {
    if (!requests.has(name)) requests.set(name, readText(name));
    return requests.get(name);
  }

  async function readText(name) {
    if (location.protocol === 'file:') {
      const snapshot = document.getElementById('offline-' + name);
      return snapshot ? snapshot.textContent : '[]';
    }
    const response = await fetch('data/' + name + '.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Missing photo data');
    return response.text();
  }

  async function load(name) {
    return JSON.parse(await loadText(name));
  }

  const byFile = new Map();
  const ready = load('photos').then(rows => {
    // Every view uses the same one-based position in photos.json.
    const photos = rows.map((item, index) => ({
      ...item, frame: 'No. ' + String(index + 1).padStart(2, '0')
    }));
    for (const photo of photos) byFile.set(photo.file, photo);
    return photos;
  }).catch(() => []);

  function of(link) {
    const file = link.querySelector('img').getAttribute('src').split('/').pop();
    return byFile.get(file);
  }

  function caption(photo, { includeDate = true } = {}) {
    if (!photo) return '';
    const month = includeDate && /^(\d{4})-(0[1-9]|1[0-2])$/.exec(photo.date);
    const date = month ? new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(photo.date + '-01T00:00:00Z')) : '';
    return [photo.frame, photo.city.trim(), date].filter(Boolean).join(' · ');
  }

  // Keep caption() as plain text for the darkroom print. All galleries and
  // their viewers share these two lines, including the untitled case.
  function renderCaption(meta, photo, options) {
    const title = photo.title?.trim();
    const info = caption(photo, options);
    meta.replaceChildren();
    if (title) {
      const name = document.createElement('span');
      name.className = 'frame-title';
      name.textContent = title;
      meta.append(name);
    }
    const line = document.createElement('span');
    line.className = 'frame-info';
    line.textContent = info;
    meta.append(line);
    meta.title = [title, info].filter(Boolean).join('\n');
  }

  function label(link, photo, options) {
    const picked = photo.pick === true && !!link.closest('.photography');
    const name = photo.title?.trim() || photo.frame;
    link.classList.toggle('picked', picked);
    link.setAttribute('aria-label', 'Enlarge ' + name + (picked ? ', selected frame' : ''));
    link.setAttribute('aria-haspopup', 'dialog');
    renderCaption(link.nextElementSibling, photo, options);
  }

  function describe(root) {
    ready.then(photos => {
      const total = root.querySelector('[data-photo-total]');
      if (total && photos.length) total.textContent = 'All ' + photos.length + ' photographs';
      for (const link of root.querySelectorAll('.photo-frame')) {
        const photo = of(link);
        if (!photo) continue;
        link.dataset.photoTitle = photo.title;
        label(link, photo);
      }
    });
  }

  return { ready, load, loadText, of, describe, caption, renderCaption, label };
})();
