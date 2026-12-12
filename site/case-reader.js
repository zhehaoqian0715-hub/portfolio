(() => {
  const root = document.documentElement;
  const home = document.getElementById('work');
  const homeHeading = document.getElementById('folio-title');
  const wall = document.getElementById('project-wall');
  const wallHeading = document.getElementById('work-title');
  const aboutDialog = document.getElementById('about');
  const reader = document.getElementById('case-reader');
  const back = reader.querySelector('.reader-back');
  const content = document.getElementById('case-content');
  const status = document.getElementById('case-status');
  const styles = Array.from(document.querySelectorAll('[data-case-style]'));
  const portfolioTitle = document.title;
  const supportsReader = location.protocol !== 'file:';
  const caseFiles = new Map(projects.map(project => [project.caseFile.slice(0, -5), project]));
  caseFiles.set('photography', { title: 'Photography', caseFile: 'photography.html' });
  const caseMarkup = new Map();

  let previousHash = '#work';
  let activeSlug;
  let article;
  let request;
  let disposeInteractions;
  let entry;

  function showPage(mode) {
    const showWall = mode === 'wall';
    const showReader = mode === 'reader';
    const reopenWall = showWall && wall.hidden;
    home.hidden = mode !== 'home';
    wall.hidden = !showWall;
    reader.hidden = !showReader;
    root.toggleAttribute('data-wall', showWall);
    root.toggleAttribute('data-case', showReader);
    for (const stylesheet of styles) stylesheet.media = showReader ? 'all' : 'not all';
    if (reopenWall) resize();
  }

  function resetCase() {
    request?.abort();
    request = undefined;
    disposeInteractions?.();
    disposeInteractions = undefined;
    article = undefined;
    content.replaceChildren(status);
  }

  function focusSection(section) {
    const element = section ? article.querySelector('#' + CSS.escape(section)) : article.querySelector('h1');
    if (!element) return;
    if (section) element.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }

  function showPortfolio() {
    const showWall = location.hash === '#project-wall';
    const fromReader = !reader.hidden;
    const changedView = fromReader || showWall === wall.hidden;
    if (fromReader) resetCase();
    showPage(showWall ? 'wall' : 'home');
    activeSlug = undefined;
    document.title = showWall ? 'Zhehao Qian | Project Wall' : portfolioTitle;

    if (changedView) {
      const surface = showWall ? wall : home;
      const returnToPrint = entry && surface.contains(entry.link);
      const heading = showWall ? wallHeading : homeHeading;
      const target = returnToPrint ? entry.link : heading;
      if (!showWall) window.scrollTo(0, returnToPrint ? entry.top : 0);
      target.focus({ preventScroll: true });
    }
    entry = undefined;
  }

  async function showCase(slug, project) {
    activeSlug = slug;
    resetCase();
    showPage('reader');
    back.href = entry?.fromWall ? '#project-wall' : '#work';
    back.textContent = entry?.fromWall ? 'Project Wall' : 'Portfolio';
    document.title = project.title + ' | Zhehao Qian';
    status.textContent = 'Loading…';
    window.scrollTo(0, 0);
    request = new AbortController();
    const { signal } = request;

    try {
      let markup = caseMarkup.get(slug);
      if (markup === undefined) {
        const response = await fetch(project.caseFile, { signal, cache: 'no-cache' });
        if (!response.ok) throw new Error('Case study unavailable');
        markup = await response.text();
        if (signal.aborted) return;
      }

      const page = new DOMParser().parseFromString(markup, 'text/html');
      const source = page.querySelector('main > article');
      if (!source?.querySelector('h1')) throw new Error('Case study content missing');

      source.querySelector('.back')?.remove();
      for (const jump of source.querySelectorAll('a[href^="#"]')) {
        jump.setAttribute('href', '#case/' + slug + '/' + jump.getAttribute('href').slice(1));
      }
      const allProjects = source.querySelector('.study-links a:first-child');
      if (allProjects) {
        allProjects.href = back.getAttribute('href');
        if (entry?.fromWall) allProjects.textContent = 'Project Wall';
      }
      content.replaceChildren(source);
      disposeInteractions = initCaseInteractions(source);
      article = source;
      caseMarkup.set(slug, markup);
      focusSection(location.hash.split('/')[2]);
    } catch {
      if (signal.aborted) return;
      caseMarkup.delete(slug);
      const section = location.hash.split('/')[2];
      const fallback = document.createElement('a');
      fallback.href = project.caseFile + (section ? '#' + section : '');
      fallback.textContent = 'Open page';
      content.replaceChildren(status);
      status.replaceChildren('This page could not load here.', fallback);
      fallback.focus({ preventScroll: true });
    }
  }

  function route() {
    if (location.hash === '#about') {
      if (!aboutDialog.open) aboutDialog.showModal();
      return;
    }

    const wasAbout = aboutDialog.open;
    if (wasAbout) aboutDialog.close();
    previousHash = location.hash || '#work';

    const match = /^#case\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(location.hash);
    const slug = match?.[1];
    const project = caseFiles.get(slug);
    if (!supportsReader || !project) {
      showPortfolio();
    } else if (slug !== activeSlug) {
      showCase(slug, project);
    } else if (article && !wasAbout) {
      focusSection(match[2]);
    }
  }

  document.addEventListener('click', event => {
    if (!supportsReader || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[data-read][href]');
    if (!link) return;
    const [file, section] = link.getAttribute('href').split('#');
    const slug = file.slice(0, -5);
    if (!caseFiles.has(slug)) return;

    event.preventDefault();
    if (!reader.contains(link)) entry = { link, top: window.scrollY, fromWall: !wall.hidden };
    location.hash = '#case/' + slug + (section ? '/' + section : '');
  });

  aboutDialog.addEventListener('close', () => {
    if (location.hash === '#about') history.replaceState(null, '', previousHash);
  });

  window.addEventListener('hashchange', route);
  route();
})();
