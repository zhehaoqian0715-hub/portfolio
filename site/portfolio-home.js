(() => {
  const list = document.getElementById('folio-project-grid');
  function addProjectDetails(link, project) {
    const slug = project.caseFile.replace(/\.html$/, '');
    link.className = 'folio-result-print';
    link.dataset.read = '';
    link.style.setProperty('--print-ink', project.color);

    const face = document.createElement('span');
    face.className = 'folio-print-face';
    const image = document.createElement('img');
    image.src = project.cover?.src ?? 'assets/project-covers/' + slug + '.webp';
    image.alt = project.coverDescription;
    image.width = project.cover?.width ?? 960;
    image.height = project.cover?.height ?? 620;
    image.loading = 'lazy';
    face.append(image);

    const title = document.createElement('strong');
    title.id = 'title-' + slug;
    title.textContent = project.short;
    if (project.chinese) {
      const chinese = document.createElement('span');
      chinese.lang = 'zh-Hans';
      chinese.textContent = project.chinese;
      title.append(' ', chinese);
    }
    link.setAttribute('aria-labelledby', title.id);
    const details = document.createElement('span');
    details.className = 'project-detail';
    for (const kind of ['summary', 'finding']) {
      const text = document.createElement('span');
      text.className = 'folio-result-' + kind;
      text.id = kind + '-' + slug;
      text.textContent = project[kind];
      details.append(text);
    }
    link.setAttribute('aria-describedby', 'summary-' + slug + ' finding-' + slug);
    const arrow = document.querySelector('.life .text-link svg').cloneNode(true);
    const row = link.closest('.live-entry');
    if (row) {
      // Keep the product and the case as two independent keyboard targets.
      const live = row.querySelector('.live-product');
      const heading = document.createElement('div');
      row.classList.add('folio-result-print');
      row.style.setProperty('--print-ink', project.color);
      link.className = 'case-link';
      link.replaceChildren(title);
      heading.append(link, live);
      row.replaceChildren(face, heading, details, arrow);
    } else {
      link.replaceChildren(face, title, details, arrow);
    }
  }
  // The HTML owns the two groups, so all project links work without scripting.
  const byFile = new Map(projects.map(project => [project.caseFile, project]));
  for (const link of list.querySelectorAll('a')) {
    const project = byFile.get(link.getAttribute('href'));
    if (project) addProjectDetails(link, project);
  }

  // The stack waits for the visitor. Changing a print never starts a timer.
  const deck = document.querySelector('.prints');
  const slides = Array.from(deck.querySelectorAll('.print-stack a'));
  const portrait = deck.querySelector('.portrait-link');
  const viewer = document.querySelector('.portrait-view');
  if (typeof viewer.showModal === 'function') {
    portrait.setAttribute('aria-haspopup', 'dialog');
    portrait.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const photo = PhotoData.of(portrait);
      viewer.querySelector('.frame-meta').textContent = PhotoData.caption(photo);
      viewer.querySelector('.photo-note').textContent = photo?.note || '';
      viewer.showModal();
      shutter(viewer.querySelector('img'));
    });
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
  }

  const controls = deck.querySelector('.print-controls');
  const caption = deck.querySelector('.print-caption');
  const count = deck.querySelector('.print-count');
  const pad = n => String(n).padStart(2, '0');
  let current = 0;

  function updateCaption() {
    const photo = PhotoData.of(slides[current]);
    caption.querySelector('.print-label').textContent = photo?.title || '';
    caption.querySelector('.frame-meta').textContent = PhotoData.caption(photo);
  }
  PhotoData.ready.then(updateCaption);

  function show(step) {
    const focusPrint = slides.includes(document.activeElement);
    current = (current + step + slides.length) % slides.length;
    for (const [at, slide] of slides.entries()) {
      const depth = (at - current + slides.length) % slides.length;
      slide.dataset.depth = depth;
      slide.tabIndex = depth ? -1 : 0;
      if (depth) slide.setAttribute('aria-hidden', 'true');
      else slide.removeAttribute('aria-hidden');
    }
    if (focusPrint) slides[current].focus({ preventScroll: true });
    updateCaption();
    shutter(slides[current].querySelector('img'));
    count.textContent = pad(current + 1) + ' / ' + pad(slides.length);
  }

  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (button) show(Number(button.dataset.step));
  });
  deck.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  let start;
  const stack = deck.querySelector('.print-stack');
  stack.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stack.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      if (event.cancelable) event.preventDefault();
      show(dx < 0 ? 1 : -1);
    }
  }, { passive: false });
})();
