const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Keep the current link and the compact index in step on the home and case pages.
function setChapter(link) {
  const nav = link.closest('.folio-nav');
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  const label = nav.parentElement.querySelector('.index-current');
  if (label) label.textContent = link.textContent;
}

(() => {
  const nav = document.querySelector('.folio-nav');
  if (!nav) return;
  const header = nav.parentElement;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'index-toggle';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span class="visually-hidden">Browse sections, current section </span>' +
    '<span class="index-current"></span><span class="index-lines" aria-hidden="true"></span>';
  nav.before(toggle);
  setChapter(nav.querySelector('[aria-current]') || nav.querySelector('a'));

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!isOpen())));
  header.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('pointerdown', event => {
    if (isOpen() && !header.contains(event.target)) close();
  });
  document.addEventListener('focusin', event => {
    if (isOpen() && !header.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    event.preventDefault();
    close();
    toggle.focus({ preventScroll: true });
  });
  matchMedia('(max-width: 700px)').addEventListener('change', close);
})();

// A white paper backing shows through the print for a single 125 ms exposure.
function shutter(image) {
  if (reduceMotion.matches || !image.animate) return;
  image.animate([{ opacity: .85 }, { opacity: 1 }], { duration: 125, easing: 'ease-out' });
}

(() => {
  const header = document.querySelector('.folio-masthead');
  if (!header) return;
  let tick = 0;
  function expose() {
    tick = 0;
    header.style.setProperty('--feed', ((window.scrollY * .055) % 23) + 'px');
  }
  function advance() {
    if (!tick) tick = requestAnimationFrame(expose);
  }
  function preference() {
    if (reduceMotion.matches) {
      window.removeEventListener('scroll', advance);
      cancelAnimationFrame(tick);
      tick = 0;
      header.style.removeProperty('--feed');
      document.getAnimations().forEach(animation => animation.cancel());
    } else {
      window.addEventListener('scroll', advance, { passive: true });
      advance();
    }
  }
  preference();
  reduceMotion.addEventListener('change', preference);
})();


function appear(element, duration = 230) {
  if (reduceMotion.matches || typeof element.animate !== 'function') return null;
  return element.animate(
    [{ opacity: .55, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration, easing: 'cubic-bezier(.2,.75,.25,1)' },
  );
}

function bindTabs(tabs, activate) {
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => activate(index, event.detail > 0));
    tab.addEventListener('keydown', event => {
      const target = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      tabs[target].focus();
      activate(target, false);
    });
  });
}

function bindReviewTimeline(timeline) {
  const controls = timeline.querySelector('.timeline-controls');
  const cursor = controls.querySelector('.timeline-cursor');
  const tabs = Array.from(controls.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => timeline.querySelector('#' + CSS.escape(tab.getAttribute('aria-controls'))));
  const playback = timeline.querySelector('[data-playback]');
  const playbackLabel = playback.querySelector('[data-playback-label]');
  const status = timeline.querySelector('[data-playback-status]');
  let current = 0;
  let timer = 0;
  let paused = false;

  function show(index, animate) {
    timeline.toggleAttribute('data-keyboard', !animate);
    if (index === current) return;
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].setAttribute('aria-hidden', String(!selected));
      panels[i].inert = !selected;
      panels[i].tabIndex = selected ? 0 : -1;
    });
    cursor.style.transform = `translateX(${index * 100}%)`;
    current = index;
  }

  function labelPlayback(label) {
    playbackLabel.textContent = label;
    playback.setAttribute('aria-label', `${label} Target timeline`);
    playback.toggleAttribute('data-playing', Boolean(timer));
  }

  function stopPlayback(label) {
    clearInterval(timer);
    timer = 0;
    paused = label === 'Resume';
    labelPlayback(label);
  }

  bindTabs(tabs, (index, animate) => {
    if (timer || paused) stopPlayback('Play');
    status.textContent = '';
    show(index, animate);
  });

  playback.addEventListener('click', event => {
    if (timer) {
      stopPlayback('Resume');
      return;
    }
    if (!paused) show(0, event.detail > 0);
    timer = setInterval(() => {
      show(current + 1, true);
      status.textContent = panels[current].querySelector('.timeline-narrative p').textContent;
      if (current === tabs.length - 1) stopPlayback('Replay');
    }, 2900);
    labelPlayback('Pause');
  });

  labelPlayback('Play');
  controls.hidden = playback.hidden = false;
  return () => clearInterval(timer);
}

function bindPeriodTabs(group) {
  const list = group.querySelector('[role="tablist"]');
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => group.querySelector('#' + CSS.escape(tab.getAttribute('aria-controls'))));
  let active = -1;
  let animation = null;

  function show(index, animate = false) {
    if (index === active) return;
    animation?.cancel();
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
      panels[i].tabIndex = selected ? 0 : -1;
    });
    group.style.setProperty('--selected-period', index);
    if (animate) animation = appear(panels[index], 200);
    active = index;
  }

  bindTabs(tabs, show);
  show(0);
  list.hidden = false;
}

// Comparative figures take their labels and values from the tables in the article.
function bindMeasureChoice(figure, render) {
  const choices = figure.querySelector('.measure-choice');
  const buttons = Array.from(choices.querySelectorAll('button'));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
      render(index, true);
    });
  });
  render(0, false);
  choices.hidden = false;
}

function bindComparison(figure) {
  const table = figure.closest('article').querySelector('#' + figure.dataset.bars);
  const columns = figure.dataset.columns.split(' ').map(Number);
  const list = figure.querySelector('.measure-rows');
  const notes = Array.from(figure.querySelectorAll('.measure-notes p'));
  const rows = Array.from(table.tBodies[0].rows, row => {
    const item = document.createElement('div');
    const label = document.createElement('span');
    const bar = document.createElement('i');
    const value = document.createElement('strong');
    label.textContent = row.cells[0].textContent;
    bar.setAttribute('aria-hidden', 'true');
    item.append(label, bar, value);
    list.append(item);
    return { item, value, cells: row.cells };
  });

  bindMeasureChoice(figure, (index, animate) => {
    for (const row of rows) {
      row.top = row.item.getBoundingClientRect().top;
      row.text = row.cells[columns[index]].textContent;
      row.amount = Number(row.text.replace(/[$,%B]/g, ''));
    }
    const max = Math.max(...rows.map(row => row.amount));
    if (figure.hasAttribute('data-sort')) rows.sort((a, b) => b.amount - a.amount);
    for (const row of rows) {
      row.value.textContent = row.text;
      row.item.style.setProperty('--share', row.amount / max);
      row.item.classList.toggle('is-high', row.amount === max);
      if (figure.hasAttribute('data-sort')) list.append(row.item);
    }
    if (animate && !reduceMotion.matches && figure.hasAttribute('data-sort')) {
      for (const row of rows) {
        row.motion?.cancel();
        const move = row.top - row.item.getBoundingClientRect().top;
        if (move) row.motion = row.item.animate?.(
          [{ transform: 'translateY(' + move + 'px)' }, { transform: 'none' }],
          { duration: 340, easing: 'cubic-bezier(.18,.86,.2,1)' }
        );
      }
    }
    notes.forEach((note, i) => { note.hidden = i !== index; });
  });
  figure.hidden = false;
}

function bindViews(figure) {
  const views = Array.from(figure.querySelector('[aria-live]').children);
  bindMeasureChoice(figure, (index, animate) => {
    views.forEach((view, i) => { view.hidden = i !== index; });
    if (animate) appear(views[index], 210);
  });
}

function bindTripMonths(figure) {
  const slider = figure.querySelector('input');
  const values = figure.querySelectorAll('.trip-values strong');
  const cursor = figure.querySelector('.trip-graph i');
  const summary = figure.querySelector('output');
  const rows = figure.closest('article').querySelector('#trip-counts').tBodies[0].rows;
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' });
  function render() {
    const index = slider.valueAsNumber - 1;
    const month = monthName.format(new Date(2020, index, 1));
    const cells = rows[index].cells;
    const counts = [1, 2].map(column => Number(cells[column].textContent.replaceAll(',', '')));
    cursor.style.left = (100 * index / (rows.length - 1)) + '%';
    values.forEach((label, i) => {
      label.textContent = cells[i + 1].textContent;
      cursor.children[i].style.top = (100 - counts[i] / 1000) + '%';
    });
    const difference = (Math.abs(counts[1] / counts[0] - 1) * 100).toFixed(1);
    const direction = counts[1] > counts[0] ? 'more' : 'fewer';
    summary.textContent = month + ' · ' + difference + '% ' + direction + ' trips';
    slider.setAttribute('aria-valuetext', month + ', ' + cells[1].textContent + ' in 2019, ' + cells[2].textContent + ' in 2020');
  }
  slider.addEventListener('input', render);
  slider.hidden = false;
  render();
}

function bindBenefits(figure) {
  const select = figure.querySelector('select');
  const dots = figure.querySelector('[data-yes]');
  const legend = figure.querySelectorAll('.benefit-key strong');
  const result = figure.querySelector('output');
  function render() {
    const yes = Number(select.value);
    const rowEnd = Math.floor(yes / 50) * 10;
    dots.setAttribute('d', 'M0 0H500V' + rowEnd + 'H' + (yes % 50 * 10) + 'v10H0Z');
    legend[0].textContent = yes;
    legend[1].textContent = 845 - yes;
    result.textContent = select.selectedOptions[0].text + ' · ' + yes + ' of 845 workers (' + (100 * yes / 845).toFixed(1) + '%)';
  }
  select.closest('label').hidden = false;
  select.addEventListener('change', render);
  render();
}

function bindCityPreview(preview) {
  const cities = Array.from(preview.querySelectorAll('select'));
  const result = preview.querySelector('output');
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' });
  const quantity = new Intl.NumberFormat('en-US');
  const options = Array.from(cities[0].options);
  const maximum = Math.max(...options.map(option => Number(option.value)));
  cities[1].replaceChildren(...options.map(option => option.cloneNode(true)));
  cities[1].selectedIndex = options.findIndex(option => option.text === 'Urbana, IL');

  function render() {
    const [a, b] = cities.map(select => {
      const city = select.selectedOptions[0];
      const panel = select.closest('.market');
      panel.querySelector('.market-numbers strong').textContent = usd.format(city.value);
      panel.querySelector('.market-numbers span').textContent = quantity.format(city.dataset.sales) + ' sales';
      panel.querySelector('.city-track i').style.setProperty('--share', city.value / maximum);
      panel.querySelector('p b').textContent = city.dataset.days + ' days';
      panel.querySelector('p span').textContent = quantity.format(city.dataset.pairs);
      return city;
    });
    const price = a.value - b.value;
    const days = a.dataset.days - b.dataset.days;
    const cost = price ? usd.format(Math.abs(price)) + (price > 0 ? ' higher' : ' lower') : 'equal price';
    const speed = days ? Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days') + (days < 0 ? ' faster' : ' slower') : 'same time to contract';
    result.textContent = a.text === b.text ? 'Choose a different city to compare markets.' : a.text.split(',')[0] + ' · ' + cost + ' and ' + speed;
  }
  cities.forEach(select => {
    select.closest('label').hidden = false;
    select.addEventListener('change', render);
  });
  render();
}

function bindPhotoViewer(viewer) {
  if (typeof viewer.showModal !== 'function') return;

  const scope = viewer.closest('.folio-home') || viewer.closest('[data-photo-gallery]');
  let frames;
  const image = viewer.querySelector('.photo-view-image');
  const title = viewer.querySelector('.photo-view-bar :is(h2, h3)');
  const position = viewer.querySelector('.photo-view-position');
  let index = 0;
  let opener;

  function showPhoto(at) {
    index = (at + frames.length) % frames.length;
    const frame = frames[index];
    image.src = frame.href;
    image.alt = frame.querySelector('img').alt;
    const photo = PhotoData.of(frame);
    if (photo) PhotoData.renderCaption(title, photo);
    else title.textContent = image.alt;
    viewer.querySelector('.photo-note').textContent = photo?.note || '';
    shutter(image);
    position.textContent = `${index + 1} of ${frames.length}`;
  }

  // Life and the map share a viewer, with navigation limited to the opened strip.
  scope.addEventListener('click', event => {
    const frame = event.target.closest('a.photo-frame');
    if (!frame || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = frame;
    frames = Array.from(frame.closest('[data-photo-gallery]').querySelectorAll('a.photo-frame'));
    viewer.showModal();
    showPhoto(frames.indexOf(frame));
  });

  for (const button of viewer.querySelectorAll('[data-photo-step]')) {
    button.addEventListener('click', () => showPhoto(index + Number(button.dataset.photoStep)));
  }

  viewer.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    showPhoto(index + step);
  });

  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener('close', () => {
    // History navigation may already have focused a different section.
    if (document.activeElement === document.body) opener?.focus({ preventScroll: true });
    opener = undefined;
  });

  return () => {
    opener = undefined;
    if (viewer.open) viewer.close();
  };
}

function bindPhotoCategoryNavigation(nav) {
  const gallery = nav.closest('[data-photo-gallery]');
  const links = Array.from(nav.querySelectorAll('a'));
  const tools = gallery.querySelector('.photo-tools');
  const modes = tools.querySelector('.view-switch');
  const sheet = gallery.querySelector('.gallery-frames');
  function setLayout(layout, clicked) {
    const compact = layout === 'sheet';
    gallery.classList.toggle('is-sheet', compact);
    nav.hidden = compact;
    for (const button of modes.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(layout === button.dataset.layout));
    }
    if (clicked) {
      const inReader = Boolean(gallery.closest('#case-content'));
      const hash = inReader ? '#case/photography' + (compact ? '/contact-sheet' : '') :
        (compact ? '#contact-sheet' : '');
      history.replaceState(null, '', location.pathname + location.search + hash);
      if (sheet.getBoundingClientRect().top < tools.getBoundingClientRect().bottom - 1) {
        sheet.scrollIntoView({ block: 'start' });
      }
      scheduleUpdate();
    }
  }
  modes.hidden = false;
  modes.addEventListener('click', event => {
    const button = event.target.closest('[data-layout]');
    if (button) setLayout(button.dataset.layout, true);
  });
  function followAnchor() {
    setLayout(/(?:#|\/)contact-sheet$/.test(location.hash) ? 'sheet' : 'gallery', false);
  }
  followAnchor();
  window.addEventListener('hashchange', followAnchor);
  const headings = links.map(link => {
    const id = link.hash.slice(1).split('/').pop();
    return gallery.querySelector('#' + CSS.escape(id));
  });
  let activeLink;
  let frame = 0;

  function updateCategory() {
    frame = 0;
    if (nav.hidden) return;
    const categoryLine = tools.getBoundingClientRect().bottom + 22;
    const atEnd = window.scrollY > 0 &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const index = atEnd ? links.length - 1 :
      headings.findLastIndex(heading => heading && heading.getBoundingClientRect().top <= categoryLine);
    const link = links[index];
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    activeLink = link;
    activeLink?.setAttribute('aria-current', 'location');
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCategory);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  scheduleUpdate();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);
    window.removeEventListener('hashchange', followAnchor);
  };
}

function initCaseInteractions(root = document) {
  if (typeof PhotoData !== 'undefined') PhotoData.describe(root);
  const timelines = Array.from(root.querySelectorAll('[data-review-timeline]'), bindReviewTimeline);
  const photoViewers = Array.from(root.querySelectorAll('.photo-viewer'), bindPhotoViewer);
  const photoNavigations = Array.from(root.querySelectorAll('.photo-category-nav'), bindPhotoCategoryNavigation);
  root.querySelectorAll('[data-periods]').forEach(bindPeriodTabs);
  root.querySelectorAll('[data-bars]').forEach(bindComparison);
  root.querySelectorAll('[data-views]').forEach(bindViews);
  root.querySelectorAll('[data-months]').forEach(bindTripMonths);
  root.querySelectorAll('[data-benefits]').forEach(bindBenefits);
  root.querySelectorAll('[data-city-preview]').forEach(bindCityPreview);

  let observer;
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .14) continue;
        appear(entry.target, 320);
        observer.unobserve(entry.target);
      }
    }, { threshold: .14 });
    root.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
  }

  return () => {
    timelines.forEach(stop => stop());
    photoViewers.forEach(close => close?.());
    photoNavigations.forEach(dispose => dispose());
    observer?.disconnect();
  };
}

initCaseInteractions();
