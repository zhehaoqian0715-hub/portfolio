(() => {
  const list = document.getElementById('folio-project-grid');
  function field(className, text) {
    const el = document.createElement('span');
    el.className = className;
    el.textContent = text;
    return el;
  }

  function addProjectDetails(link, project, number) {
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
    const index = field('ledger-number', String(number).padStart(2, '0'));
    const method = field('ledger-method', project.ledger.method);
    method.id = 'method-' + slug;
    const result = field('ledger-result', project.ledger.amount);
    result.append(' ', field('result-context', project.ledger.detail));
    result.id = 'result-' + slug;
    link.setAttribute('aria-describedby', ['summary-', 'finding-', 'method-', 'result-']
      .map(prefix => prefix + slug).join(' '));
    const text = document.createElement('span');
    text.className = 'ledger-project';
    const heading = document.createElement('span');
    heading.className = 'project-title';
    const arrow = document.querySelector('.life .text-link svg').cloneNode(true);
    text.append(heading, details);
    const row = link.closest('.live-entry');
    if (row) {
      // Keep the product and the case as two independent keyboard targets.
      const live = row.querySelector('.live-product');
      row.classList.add('folio-result-print');
      link.className = 'case-link';
      link.replaceChildren(title, arrow);
      heading.append(link, live);
      row.replaceChildren(index, face, text, method, result);
    } else {
      heading.append(title, arrow);
      link.replaceChildren(index, face, text, method, result);
    }
  }
  // The HTML owns the two groups, so all project links work without scripting.
  const byFile = new Map(projects.map(project => [project.caseFile, project]));
  let total = 0;
  for (const link of list.querySelectorAll('.project-list a')) {
    const project = byFile.get(link.getAttribute('href'));
    if (project) addProjectDetails(link, project, ++total);
  }
  const products = list.querySelectorAll('.live-product').length;
  const more = list.querySelector('.more-work');
  const count = more.querySelectorAll('[data-read]').length;
  more.hidden = !count;
  more.querySelector('.more-count').textContent = '(' + count + ')';
  more.addEventListener('toggle', () => {
    more.querySelector('.more-label').textContent = more.open ? 'Show fewer' : 'More work';
  });
  list.querySelector('.ledger-header').hidden = false;
  list.querySelector('.ledger-total').hidden = false;
  list.querySelector('.ledger-breakdown').textContent =
    products + (products === 1 ? ' product' : ' products') + ' · ' + (total - products) + ' analyses';
  list.querySelector('.ledger-count').textContent = total + ' projects';
  list.classList.add('ledger');
})();

// Keep the original message and links available without scripting.
(() => {
  const stage = document.querySelector('.postcard-stage');
  const paper = stage.querySelector('.postcard-paper');
  const button = document.querySelector('.postcard-toggle');
  const picture = stage.querySelector('.postcard-picture');
  const letter = stage.querySelector('.postcard');
  PhotoData.ready.then(() => {
    const photo = PhotoData.of(picture);
    if (photo) picture.querySelector('figcaption').textContent =
      [photo.title, PhotoData.caption(photo, { includeDate: false })].filter(Boolean).join(' · ');
  });
  let motion;
  function finish() {
    stage.classList.remove('turning');
    motion = null;
  }
  function turn(event) {
    const showPhoto = picture.inert;
    if (letter.contains(document.activeElement)) button.focus({ preventScroll: true });
    letter.inert = showPhoto;
    picture.inert = !showPhoto;
    button.setAttribute('aria-pressed', String(showPhoto));
    button.setAttribute('aria-describedby', showPhoto ? picture.id : letter.id);
    button.querySelector('span').textContent = showPhoto ? 'Flip back' : 'Flip postcard';
    if (reduceMotion.matches || !event.detail || !paper.animate) {
      motion?.cancel();
      return finish();
    }
    if (motion) return motion.reverse();
    stage.classList.add('turning');
    motion = paper.animate([
      { transform: 'rotateY(0)' },
      { transform: 'translateY(-9px) rotateY(90deg)' },
      { transform: 'rotateY(180deg)' }
    ], { duration: 480, easing: 'cubic-bezier(.4,.1,.48,1)', direction: showPhoto ? 'normal' : 'reverse' });
    motion.onfinish = finish;
  }
  button.hidden = false;
  button.addEventListener('click', turn);
  stage.addEventListener('click', event => {
    if (event.target.closest('a') || !window.getSelection()?.isCollapsed) return;
    turn(event);
  });
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) motion?.finish(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !picture.inert &&
        document.querySelector('.folio-nav [aria-current]')?.hash === '#contact') turn(event);
  });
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
