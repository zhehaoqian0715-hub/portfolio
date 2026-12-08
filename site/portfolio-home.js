(() => {
  const home = document.getElementById('work');
  const grid = document.getElementById('folio-project-grid');
  const tablist = document.getElementById('folio-tabs');
  const collections = tablist.closest('.folio-collections');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  let active = 0;
  let switchId = 0;

  function preserveScrollPosition() {
    const offset = window.scrollY;
    home.style.minBlockSize = offset > 0 ? `calc(100dvh + ${Math.ceil(offset)}px)` : '';
  }

  function makePrint(project, index) {
    const featured = index === 0;
    const slug = project.caseFile.replace(/\.html$/, '');
    const link = document.createElement('a');
    link.href = project.caseFile;
    link.className = 'folio-print folio-result-print';
    link.classList.toggle('folio-result-print--featured', featured);
    link.dataset.read = '';
    link.setAttribute('aria-label', project.title);
    link.style.setProperty('--print-delay', Math.min(index, 5) * 18 + 'ms');

    const face = document.createElement('span');
    face.className = 'folio-print-face';
    const image = document.createElement('img');
    image.className = 'folio-result-cover';
    image.src = 'assets/project-covers/' + slug + '.webp';
    image.alt = project.coverDescription;
    image.width = 960;
    image.height = 620;
    image.decoding = 'async';
    image.loading = index < 3 ? 'eager' : 'lazy';
    if (featured) image.fetchPriority = 'high';
    face.append(image);

    const caption = document.createElement('span');
    caption.className = 'folio-print-meta';
    caption.textContent = featured ? project.title : project.short;

    const finding = document.createElement('span');
    finding.className = 'folio-result-finding';
    finding.id = 'folio-finding-' + slug;
    finding.textContent = project.finding;
    link.setAttribute('aria-describedby', finding.id);

    const details = document.createElement('span');
    details.className = 'folio-result-details';
    details.append(caption, finding);
    link.append(face, details);
    return link;
  }

  grid.append(...projects.map(makePrint));

  bindTabs(tabs, (index, animate) => {
    if (index === active) return;

    const incoming = panels[index];
    const outgoing = panels[active];
    const currentSwitch = ++switchId;
    const crossfade = animate && !reduceMotion.matches && 'inert' in incoming &&
      typeof outgoing.getAnimations === 'function';
    collections.toggleAttribute('data-crossfade', crossfade);
    preserveScrollPosition();
    incoming.hidden = false;

    // Establish the incoming panel's invisible state before the two panels trade places.
    if (crossfade) incoming.getBoundingClientRect();

    tabs.forEach((tab, at) => {
      const selected = index === at;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[at].toggleAttribute('inert', !selected);
      panels[at].setAttribute('aria-hidden', String(!selected));
      panels[at].hidden = !selected && !crossfade;
    });
    active = index;
    outgoing.removeAttribute('data-deal');

    if (crossfade) {
      Promise.allSettled(outgoing.getAnimations().map(animation => animation.finished)).then(() => {
        if (currentSwitch === switchId) outgoing.hidden = true;
      });
    }
  });

  // Release any extra space as the visitor scrolls back on the shorter collection.
  window.addEventListener('scrollend', () => {
    if (!home.hidden && home.style.minBlockSize) preserveScrollPosition();
  });

  tablist.hidden = false;
  document.getElementById('folio-wall-link').hidden = false;
})();
