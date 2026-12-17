(() => {
  const root = document.documentElement;
  const home = document.getElementById('work');
  const content = document.getElementById('case-content');
  const status = document.getElementById('case-status');
  const nav = document.querySelector('.folio-nav');
  const links = [...nav.querySelectorAll('a')];
  const masthead = nav.closest('header');
  // One navigation entry per frame, including the record shelf and ticket.
  const frames = links.map(link => home.querySelector(link.hash));
  const counter = document.querySelector('.frame-counter');
  const strip = counter.querySelector('.counter-strip');
  const twoDigits = number => String(number).padStart(2, '0');
  frames.forEach((section, index) => {
    const number = document.createElement('span');
    number.textContent = twoDigits(index + 1);
    const imprint = section.querySelector('.section-frame');
    if (imprint) imprint.textContent = number.textContent;
    strip.append(number);
  });
  counter.querySelector('.counter-total').textContent = twoDigits(frames.length);
  const workLink = nav.querySelector('[href="#selected-work"]');
  const portfolioTitle = document.title;
  const supportsReader = location.protocol !== 'file:';
  const caseFiles = new Map(projects.map(project => [project.caseFile.slice(0, -5), project]));
  caseFiles.set('photography', { title: 'Photography', caseFile: 'photography.html' });
  // Preserve old bookmarks to this unlisted case.
  caseFiles.set('msba-planner', { title: 'MSBA Planner', caseFile: 'msba-planner.html' });
  const caseMarkup = new Map();

  let activeSlug;
  let request;
  let disposeInteractions;
  let entry;
  let cancelTurn;
  let lastEntry;

  // Track the section being read without adding scroll stops to browser history.
  let highlighted = links[0];
  function highlight(link) {
    if (highlighted === link) return;
    highlighted = link;
    setChapter(link);
  }
  let frame, currentFrame;
  function trackSection() {
    frame = null;
    if (home.hidden) return;
    const navBottom = masthead.getBoundingClientRect().bottom;
    const line = navBottom + Math.min(innerHeight * .3, 210);
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let at = frames.findLastIndex(item => item.getBoundingClientRect().top <= line);
    // On tall screens the final chapter may never reach the reading line.
    if (bottom) {
      const requested = frames.findIndex(section =>
        '#' + section.id === location.hash && section.getBoundingClientRect().top >= navBottom - 2
      );
      at = requested >= 0 ? requested : frames.length - 1;
    }
    at = Math.max(0, at);
    highlight(links[at]);
    if (at === currentFrame) return;
    currentFrame = at;
    strip.style.transform = 'translateY(-' + at * 100 + '%)';
    counter.hidden = false;
  }
  function scheduleTracking() {
    if (!frame && !home.hidden) frame = requestAnimationFrame(trackSection);
  }
  window.addEventListener('scroll', scheduleTracking, { passive: true });
  window.addEventListener('resize', scheduleTracking);
  home.addEventListener('toggle', scheduleTracking, true);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleTracking).observe(home);

  // Expose each title once. A title seen with reduced motion stays developed.
  if ('IntersectionObserver' in window) {
    const develop = new IntersectionObserver(entries => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < .4) continue;
        develop.unobserve(target);
        if (reduceMotion.matches) target.classList.remove('frame-negative');
        else target.classList.replace('frame-negative', 'developing');
      }
    }, { threshold: .4 });
    for (const item of frames) {
      const title = item.querySelector('.darkroom-name, h2, h3');
      // Prepare offscreen so even a keyboard jump starts on the negative.
      title.classList.add('frame-negative');
      develop.observe(title);
    }
    const developed = event => {
      if (event.animationName === 'develop-title' || event.animationName === 'develop-name') {
        event.target.classList.remove('developing');
      }
    };
    home.addEventListener('animationend', developed);
    home.addEventListener('animationcancel', developed);
  }

  function focusSection(section) {
    const target = section && content.querySelector('#' + CSS.escape(section));
    if (target?.classList.contains('gallery-frames')) {
      // Start with the page title and mode switch. Focusing a 36-cell grid
      // would put a single focus ring around several screens of photographs.
      window.scrollTo(0, 0);
      content.querySelector('[data-layout="sheet"]').focus({ preventScroll: true });
      return;
    }
    const element = target || content.querySelector('h1');
    if (!element) return;
    if (target) target.scrollIntoView({ block: target.matches('.photo-tile') ? 'center' : 'start' });
    else window.scrollTo(0, 0);
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }

  // Pair just the selected print with its live chart. Fetching happens before either snapshot.
  function changeView(direction, slug, pointer, update) {
    const face = entry && entry.slug === slug && entry.link.closest('.folio-result-print')?.querySelector('.folio-print-face');
    if (!face || slug === 'photography' || !pointer || !document.startViewTransition ||
        reduceMotion.matches || document.hidden) {
      update();
      return;
    }
    // A chart scrolled far above the viewport should never fly across the whole page.
    const chart = content.querySelector('.case-hero > :last-child');
    const aboveView = chart && chart.getBoundingClientRect().bottom <= masthead.getBoundingClientRect().bottom;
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

  function showPortfolio(hash, pointer, action) {
    const origin = action === 'return' || action === 'history' ? entry : null;
    const slug = activeSlug;
    const update = () => {
      disposeInteractions?.();
      disposeInteractions = undefined;
      content.replaceChildren();
      content.hidden = true;
      home.hidden = false;
      activeSlug = undefined;
      document.title = portfolioTitle;

      if (origin && origin.link.getClientRects().length) {
        window.scrollTo(0, origin.top);
        const bounds = origin.link.getBoundingClientRect();
        if (bounds.bottom <= masthead.getBoundingClientRect().bottom || bounds.top >= innerHeight) {
          origin.link.scrollIntoView({ block: 'center' });
        }
        origin.link.focus({ preventScroll: true });
      } else {
        const target = document.getElementById(hash.slice(1));
        const section = target && home.contains(target) && target !== home ? target : frames[0];
        const behavior = pointer && action === 'jump' && !slug && !reduceMotion.matches ? 'smooth' : 'instant';
        if (section === frames[0]) window.scrollTo({ top: 0, behavior });
        else section.scrollIntoView({ behavior, block: 'start' });
        if (action !== 'load') {
          const heading = section.querySelector('h1, h2, h3') || section;
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      }
      if (entry) lastEntry = entry;
      entry = undefined;
      scheduleTracking();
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
      for (const link of source.querySelectorAll('a[href^="index.html#"]')) {
        if (slug === 'photography' && entry?.link.closest('.prints, .photo-map')) {
          const fromMap = entry.link.closest('.photo-map');
          link.textContent = fromMap ? 'Back to Map' : 'Back to About';
          link.setAttribute('href', fromMap ? '#map' : '#about');
        } else {
          link.setAttribute('href', link.hash);
        }
        link.dataset.return = '';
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
        highlight(slug === 'photography' ? nav.querySelector('[href="#life"]') : workLink);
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

  function route(pointer = false, action = 'load') {
    cancelTurn?.();
    request?.abort();
    if (action === 'history') document.querySelector('dialog[open]')?.close();
    status.replaceChildren();
    if (location.hash === '#project-wall' || location.hash === '#ventures') {
      history.replaceState(null, '', '#selected-work');
      action = 'jump';
    }
    const hash = location.hash || '#about';
    const match = /^#case\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(hash);
    const slug = match?.[1];
    const project = caseFiles.get(slug);
    if (!supportsReader || !project) {
      showPortfolio(hash, pointer, action);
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
    if (link.matches('.skip')) {
      event.preventDefault();
      const heading = (home.hidden ? content : home).querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      return;
    }
    let hash = link.getAttribute('href');
    if (link.hasAttribute('data-read')) {
      if (!supportsReader) return;
      const [file, section] = hash.split('#');
      const slug = file.slice(0, -5);
      if (!caseFiles.has(slug)) return;
      if (!home.hidden) entry = { link, top: window.scrollY, slug, pointer: event.detail > 0 };
      hash = '#case/' + slug + (section ? '/' + section : '');
    } else if (!hash.startsWith('#')) return;

    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    route(event.detail > 0, link.hasAttribute('data-return') ? 'return' : 'jump');
  });

  window.addEventListener('hashchange', () => route(entry?.pointer, 'history'));
  route();

  // A first visit by URL can land before the previous frames have their
  // captions, banners and itinerary. Never pull a reader back after input.
  const hash = location.hash;
  const destination = document.getElementById(hash.slice(1));
  if (destination && home.contains(destination) && destination !== frames[0]) {
    const stop = new AbortController();
    const cancel = () => stop.abort();
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
      window.addEventListener(type, cancel, { passive: true, signal: stop.signal });
    }
    Promise.allSettled([PhotoData.ready, honorsReady, mapReady])
      .then(() => document.fonts.ready)
      .then(() => requestAnimationFrame(() => {
        if (!stop.signal.aborted && !home.hidden && hash === location.hash) {
          destination.scrollIntoView({ block: 'start', behavior: 'instant' });
          scheduleTracking();
        }
        cancel();
      }));
  }
})();
