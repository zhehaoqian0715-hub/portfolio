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
    if (home.hidden) return;
    const offset = window.scrollY - home.offsetTop;
    home.style.minBlockSize = offset > 0 ? `calc(100dvh + ${Math.ceil(offset)}px)` : '';
  }

  function makePrint(project, index) {
    const slug = project.caseFile.replace(/\.html$/, '');
    const link = document.createElement('a');
    link.href = project.caseFile;
    link.className = 'folio-print folio-result-print';
    link.dataset.read = '';
    link.setAttribute('aria-label', project.title);
    link.style.setProperty('--print-delay', Math.min(index, 5) * 18 + 'ms');
    link.style.setProperty('--print-ink', project.color);

    const sleeve = document.createElement('span');
    sleeve.className = 'folio-sleeve';
    const face = document.createElement('span');
    face.className = 'folio-print-face';
    const image = document.createElement('img');
    image.className = 'folio-result-cover';
    image.src = 'assets/project-covers/' + slug + '.webp';
    image.alt = project.coverDescription;
    image.width = 960;
    image.height = 620;
    image.decoding = 'sync';
    face.append(image);
    sleeve.append(face);

    const caption = document.createElement('span');
    caption.className = 'folio-print-meta';
    caption.textContent = project.short;

    const summary = document.createElement('span');
    summary.className = 'folio-result-summary';
    summary.id = 'folio-summary-' + slug;
    summary.textContent = project.summary;

    const finding = document.createElement('span');
    finding.className = 'folio-result-finding';
    finding.id = 'folio-finding-' + slug;
    finding.textContent = project.finding;
    link.setAttribute('aria-describedby', summary.id + ' ' + finding.id);

    const details = document.createElement('span');
    details.className = 'folio-result-details';
    details.append(caption, summary, finding);
    link.append(sleeve, details);
    return link;
  }

  const orderedProjects = [...projects].sort((a, b) => a.homeOrder - b.homeOrder);
  grid.append(...orderedProjects.map(makePrint));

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
})();
