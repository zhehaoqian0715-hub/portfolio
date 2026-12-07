(() => {
  const grid = document.getElementById('folio-project-grid');
  const tablist = document.getElementById('folio-tabs');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function makePrint(project, index) {
    const link = document.createElement('a');
    link.href = project.caseFile;
    link.className = 'folio-print folio-result-print';
    link.dataset.read = '';
    link.setAttribute('aria-label', project.title);
    link.style.setProperty('--print-delay', Math.min(index, 5) * 18 + 'ms');

    const face = document.createElement('span');
    face.className = 'folio-print-face';
    const image = document.createElement('img');
    image.className = 'folio-result-cover';
    image.src = 'assets/project-covers/' + project.caseFile.replace(/\.html$/, '.webp');
    image.alt = project.coverDescription;
    image.width = 960;
    image.height = 620;
    image.decoding = 'async';
    image.loading = index < 3 ? 'eager' : 'lazy';
    face.append(image);

    const caption = document.createElement('span');
    caption.className = 'folio-print-meta';
    caption.textContent = project.short;
    link.append(face, caption);
    return link;
  }

  grid.append(...projects.map(makePrint));

  bindTabs(tabs, (index, animate) => {
    if (tabs[index].getAttribute('aria-selected') === 'true') return;
    tabs.forEach((tab, at) => {
      const selected = index === at;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[at].hidden = !selected;
      panels[at].toggleAttribute('data-deal', selected && animate);
    });
  });

  tablist.hidden = false;
  document.getElementById('folio-wall-link').hidden = false;
})();
