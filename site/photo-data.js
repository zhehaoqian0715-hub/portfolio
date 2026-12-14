// The maintained files live in data/. A double-click export embeds their exact contents.
const PhotoData = (() => {
  async function loadText(name) {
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
    // Frame zero is the photographer. The gallery starts at 01.
    const photos = rows.map((item, index) => ({
      ...item, frame: 'FR ' + String(index).padStart(2, '0')
    }));
    for (const photo of photos) byFile.set(photo.file, photo);
    return photos;
  }).catch(() => []);

  function of(link) {
    const file = link.querySelector('img').getAttribute('src').split('/').pop();
    return byFile.get(file);
  }

  function caption(photo) {
    if (!photo) return '';
    const month = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(photo.date);
    const date = month ? new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(photo.date + '-01T00:00:00Z')) : '';
    return [photo.frame, photo.city.trim(), date].filter(Boolean).join(' · ');
  }

  function label(link, photo) {
    const meta = link.nextElementSibling;
    link.setAttribute('aria-label', 'Enlarge ' + photo.title);
    link.setAttribute('aria-haspopup', 'dialog');
    meta.textContent = caption(photo);
    meta.title = meta.textContent;
    if (meta.textContent !== photo.frame) {
      const full = document.createElement('span');
      full.textContent = meta.textContent;
      meta.dataset.frame = photo.frame;
      meta.replaceChildren(full);
    }
    if (photo.pick === true && link.closest('.photography')) {
      link.classList.add('picked');
      link.setAttribute('aria-label', 'Enlarge ' + photo.title + ', selected frame');
    }
  }

  function describe(root) {
    ready.then(() => {
      for (const link of root.querySelectorAll('.photo-frame, .print-stack a')) {
        const photo = of(link);
        if (!photo) continue;
        link.dataset.photoTitle = photo.title;
        if (link.matches('.photo-frame')) {
          label(link, photo);
        } else if (!link.matches('.portrait-link')) {
          link.setAttribute('aria-label', 'View ' + photo.title + ' in the gallery');
        }
      }
    });
  }

  return { ready, load, loadText, of, describe, caption, label };
})();
