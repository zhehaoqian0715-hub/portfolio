(() => {
  if (location.protocol === 'file:') return;

  const reader = document.getElementById('case-reader');
  const content = document.getElementById('case-content');
  const status = document.getElementById('case-status');
  const wall = document.getElementById('work');
  const readerLinks = [document.getElementById('case-link'), document.getElementById('photo-gallery-link')];
  const wallHeading = document.getElementById('work-title');
  const styles = Array.from(document.querySelectorAll('[data-case-style]'));
  const wallTitle = document.title;
  const caseFiles = new Map(projects.map(project => [project.caseFile.slice(0, -5), project]));
  caseFiles.set('photography', { title: 'Photography', caseFile: 'photography.html' });
  let activeSlug;
  let article;
  let request;
  let disposeInteractions;
  let returnFocus;

  function showReader(open) {
    wall.hidden = open;
    reader.hidden = !open;
    document.documentElement.toggleAttribute('data-case', open);
    for (const sheet of styles) sheet.media = open ? 'all' : 'not all';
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

  async function showCase() {
    const route = /^#case\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(location.hash);
    const slug = route?.[1];
    const project = caseFiles.get(slug);

    if (!project) {
      if (reader.hidden) return;
      resetCase();
      showReader(false);
      activeSlug = undefined;
      document.title = wallTitle;
      if (location.hash !== '#about') {
        const target = returnFocus ?? wallHeading;
        target.focus({ preventScroll: true });
      }
      returnFocus = undefined;
      return;
    }

    if (slug === activeSlug) {
      if (article) focusSection(route[2]);
      return;
    }

    activeSlug = slug;
    resetCase();
    showReader(true);
    document.title = project.title + ' | Zhehao Qian';
    status.textContent = 'Loading…';
    window.scrollTo(0, 0);
    request = new AbortController();
    const { signal } = request;

    try {
      const response = await fetch(project.caseFile, { signal });
      if (!response.ok) throw new Error('Case study unavailable');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (signal.aborted) return;
      const source = page.querySelector('main > article');
      if (!source?.querySelector('h1')) throw new Error('Case study content missing');

      source.querySelector('.back')?.remove();
      for (const jump of source.querySelectorAll('a[href^="#"]')) {
        jump.setAttribute('href', '#case/' + slug + '/' + jump.getAttribute('href').slice(1));
      }
      content.replaceChildren(source);
      disposeInteractions = initCaseInteractions(source);
      article = source;
      focusSection(location.hash.split('/')[2]);
    } catch {
      if (signal.aborted) return;
      const fallback = document.createElement('a');
      fallback.href = project.caseFile;
      fallback.textContent = 'Open page';
      content.replaceChildren(status);
      status.replaceChildren('This page could not load here.', fallback);
      fallback.focus({ preventScroll: true });
    }
  }

  for (const link of readerLinks) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      returnFocus = link;
      location.hash = '#case/' + link.getAttribute('href').slice(0, -5);
    });
  }

  window.addEventListener('hashchange', showCase);
  showCase();
})();
