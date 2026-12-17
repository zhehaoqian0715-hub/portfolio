(() => {
  const list = document.getElementById('folio-project-grid');
  function addProjectDetails(link, project) {
    const slug = project.caseFile.replace(/\.html$/, '');
    link.className = 'folio-result-print';
    link.dataset.read = '';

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
})();

// The postmark belongs to the sender, even for visitors in another time zone.
(() => {
  const mark = document.querySelector('.postmark');
  const date = mark.querySelector('.postmark-date');
  const city = mark.getAttribute('aria-label');
  const month = new Intl.DateTimeFormat('en-US', {
    month: 'short', year: 'numeric', timeZone: 'America/Chicago'
  });
  function stamp() {
    const label = month.format(new Date()).toUpperCase();
    if (date.textContent === label) return;
    date.textContent = label;
    mark.setAttribute('aria-label', city + ' · ' + label);
  }
  stamp();
  window.addEventListener('pageshow', stamp);
  document.addEventListener('visibilitychange', stamp);
  // Midnight in Champaign always falls on a UTC hour.
  function nextHour() {
    const hour = 3600000;
    setTimeout(() => { stamp(); nextHour(); }, hour - Date.now() % hour);
  }
  nextHour();
})();
