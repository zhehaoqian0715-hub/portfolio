(() => {
  const grid = document.getElementById('folio-project-grid');
  const tablist = document.getElementById('folio-tabs');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function makePrint(project, index) {
    const link = document.createElement('a');
    link.href = project.caseFile;
    link.className = 'folio-print';
    link.dataset.read = '';
    link.setAttribute('aria-label', project.title);
    link.style.setProperty('--print-delay', Math.min(index, 5) * 18 + 'ms');

    const face = document.createElement('span');
    face.className = 'folio-print-face';
    const art = document.createElement('span');
    art.className = 'folio-print-art';
    setPalette(art, project);

    const name = document.createElement('span');
    name.className = 'folio-print-name';
    name.textContent = project.short;
    if (project.coverImage) {
      const image = document.createElement('img');
      image.className = 'folio-cover-photo';
      image.src = project.coverImage;
      image.alt = '';
      art.append(image, name);
    } else {
      const chart = document.createElement('span');
      chart.className = 'folio-print-plot';
      chart.setAttribute('aria-hidden', 'true');
      const largest = Math.max(...project.bars);
      const bars = project.bars.map(value => {
        const bar = document.createElement('span');
        bar.style.setProperty('--print-bar', (100 * value / largest) + '%');
        return bar;
      });
      chart.append(...bars);
      art.append(name, chart);
    }
    face.append(art);

    const caption = document.createElement('span');
    caption.className = 'folio-print-meta';
    const value = document.createElement('strong');
    value.textContent = project.metrics[0][0];
    const label = document.createElement('span');
    label.textContent = project.metrics[0][1];
    caption.append(value, label);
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
