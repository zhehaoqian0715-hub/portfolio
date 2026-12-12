(() => {
  const root = document.documentElement;
  const home = document.getElementById('work');
  const collection = document.getElementById('selected-work');
  const content = document.getElementById('case-content');
  const status = document.getElementById('case-status');
  const aboutDialog = document.getElementById('about');
  const aboutLink = document.querySelector('.folio-nav a[href="#about"]');
  const workLink = document.querySelector('.folio-nav a[href="#selected-work"]');
  const photoLink = document.querySelector('.folio-nav [data-read]');
  const portfolioTitle = document.title;
  const supportsReader = location.protocol !== 'file:';
  const caseFiles = new Map(projects.map(project => [project.caseFile.slice(0, -5), project]));
  caseFiles.set('photography', { title: 'Photography', caseFile: 'photography.html' });
  const caseMarkup = new Map();

  let previousHash = '#work';
  let activeSlug;
  let request;
  let disposeInteractions;
  let entry;
  let cancelTurn;
  let lastEntry;

  function focusSection(section) {
    const target = section && content.querySelector('#' + CSS.escape(section));
    const element = target || content.querySelector('h1');
    if (!element) return;
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }

  // Pair just the selected print with its live chart. Fetching happens before either snapshot.
  function changeView(direction, slug, pointer, update) {
    const face = entry && entry.slug === slug && entry.link.querySelector('.folio-print-face');
    if (!face || slug === 'photography' || !pointer || !document.startViewTransition ||
        reduceMotion.matches || document.hidden) {
      update();
      return;
    }
    // A chart scrolled far above the viewport should never fly across the whole page.
    const chart = content.querySelector('.case-hero > :last-child');
    const aboveView = chart && chart.getBoundingClientRect().bottom <= workLink.getBoundingClientRect().bottom;
    root.dataset.turn = aboveView ? 'return' : direction;
    face.dataset.turn = '';
    const transition = document.startViewTransition(() => {
      if (cancelTurn === cancel) update();
    });
    function finish() {
      if (cancelTurn !== cancel) return;
      delete root.dataset.turn;
      delete face.dataset.turn;
      cancelTurn = undefined;
    }
    function cancel() {
      transition.skipTransition();
      finish();
    }
    cancelTurn = cancel;
    transition.finished.then(finish, finish);
  }

  function showPortfolio(hash, pointer, toTop) {
    const origin = toTop ? null : entry;
    const slug = activeSlug;
    const update = () => {
      disposeInteractions?.();
      disposeInteractions = undefined;
      content.replaceChildren();
      content.hidden = true;
      home.hidden = false;
      activeSlug = undefined;
      document.title = portfolioTitle;
      workLink.setAttribute('aria-current', 'page');
      photoLink.removeAttribute('aria-current');

      if (origin && origin.link.getClientRects().length) {
        window.scrollTo(0, origin.top);
        const bounds = origin.link.getBoundingClientRect();
        if (bounds.bottom <= workLink.getBoundingClientRect().bottom || bounds.top >= innerHeight) {
          origin.link.scrollIntoView({ block: 'center' });
        }
        origin.link.focus({ preventScroll: true });
      } else if (hash === '#selected-work') {
        collection.scrollIntoView({ block: 'start' });
        collection.querySelector('[role="tab"][aria-selected="true"]').focus({ preventScroll: true });
      } else {
        window.scrollTo(0, 0);
        if (slug || toTop) document.getElementById('folio-title').focus({ preventScroll: true });
      }
      lastEntry = entry;
      entry = undefined;
    };
    changeView('close', slug, pointer && Boolean(origin), update);
  }

  async function showCase(slug, project, section, pointer) {
    request = new AbortController();
    const { signal } = request;
    const loading = setTimeout(() => {
      status.textContent = 'Loading ' + project.title + '…';
    }, 250);
    signal.addEventListener('abort', () => clearTimeout(loading), { once: true });
    try {
      let markup = caseMarkup.get(slug);
      if (markup === undefined) {
        const response = await fetch(project.caseFile, { signal, cache: 'no-cache' });
        if (!response.ok) throw new Error('Case study unavailable');
        markup = await response.text();
      }
      if (signal.aborted) return;
      const page = new DOMParser().parseFromString(markup, 'text/html');
      const source = page.querySelector('main > article');
      if (!source?.querySelector('h1')) throw new Error('Case study content missing');
      for (const jump of source.querySelectorAll('a[href^="#"]')) {
        jump.setAttribute('href', '#case/' + slug + '/' + jump.hash.slice(1));
      }
      for (const link of source.querySelectorAll('a[href="index.html#selected-work"]')) {
        link.setAttribute('href', '#selected-work');
      }
      caseMarkup.set(slug, markup);
      changeView('open', slug, pointer && !home.hidden && !section, () => {
        if (signal.aborted) return;
        disposeInteractions?.();
        home.hidden = true;
        content.hidden = false;
        content.replaceChildren(source);
        activeSlug = slug;
        document.title = project.title + ' | Zhehao Qian';
        const photos = slug === 'photography';
        (photos ? photoLink : workLink).setAttribute('aria-current', 'page');
        (photos ? workLink : photoLink).removeAttribute('aria-current');
        disposeInteractions = initCaseInteractions(source);
        focusSection(section);
      });
    } catch {
      if (signal.aborted) return;
      caseMarkup.delete(slug);
      const fallback = document.createElement('a');
      fallback.href = project.caseFile + (section ? '#' + section : '');
      fallback.textContent = 'Open ' + project.title + ' directly';
      status.replaceChildren('Unable to load this page. ', fallback);
      fallback.focus({ preventScroll: true });
    } finally {
      clearTimeout(loading);
      if (!signal.aborted && !status.firstElementChild) status.replaceChildren();
    }
  }

  function route(pointer = false, toTop = false) {
    if (location.hash === '#about') {
      if (!aboutDialog.open) aboutDialog.showModal();
      return;
    }
    cancelTurn?.();
    if (aboutDialog.open) aboutDialog.close();
    request?.abort();
    status.replaceChildren();

    if (location.hash === '#project-wall') {
      history.replaceState(null, '', '#selected-work');
      document.getElementById('folio-projects-tab').click();
      entry = undefined;
    }
    previousHash = location.hash || '#work';
    const match = /^#case\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(previousHash);
    const slug = match?.[1];
    const project = caseFiles.get(slug);
    if (!supportsReader || !project) {
      showPortfolio(previousHash, pointer, toTop);
    } else if (slug !== activeSlug) {
      if (!entry && lastEntry?.slug === slug) entry = lastEntry;
      showCase(slug, project, match[2], pointer);
    } else {
      focusSection(match[2]);
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    let hash = link.getAttribute('href');
    if (link.hasAttribute('data-read')) {
      if (!supportsReader) return;
      const [file, section] = hash.split('#');
      const slug = file.slice(0, -5);
      if (!caseFiles.has(slug)) return;
      if (!home.hidden) {
        entry = { link, top: window.scrollY, slug, pointer: event.detail > 0 };
        document.getElementById('folio-projects').removeAttribute('data-deal');
      }
      hash = '#case/' + slug + (section ? '/' + section : '');
    } else if (link !== aboutLink && hash !== '#work' && hash !== '#selected-work' && !hash.startsWith('#case/')) {
      return;
    }
    event.preventDefault();
    if (link === workLink) document.getElementById('folio-projects-tab').click();
    // Work always leads to the projects grid, even after opening Photos from the masthead.
    if (hash === '#selected-work' && entry?.slug === 'photography' &&
        (link === workLink || entry.link === photoLink)) entry = undefined;
    // Keep the viewport in place until the incoming article is ready.
    if (location.hash !== hash) history.pushState(link === aboutLink ? { about: true } : null, '', hash);
    route(event.detail > 0, hash === '#work');
  });

  aboutDialog.addEventListener('close', () => {
    if (location.hash !== '#about') return;
    if (history.state?.about) history.back();
    else {
      history.replaceState(null, '', previousHash);
      aboutLink.focus({ preventScroll: true });
    }
  });
  window.addEventListener('hashchange', event => {
    // Dismiss the overlay without resetting the reading position or adding a duplicate visit.
    if (event.oldURL.endsWith('#about') && (location.hash || '#work') === previousHash) {
      aboutDialog.close();
      aboutLink.focus({ preventScroll: true });
      return;
    }
    route(entry?.pointer);
  });
  route();
})();
