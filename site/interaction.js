const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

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
    list.style.setProperty('--selected-period', index);
    if (animate) animation = appear(panels[index], 200);
    active = index;
  }

  bindTabs(tabs, show);
  show(0);
  list.hidden = false;
}

function bindCityPreview(preview) {
  const select = preview.querySelector('select');
  const price = preview.querySelector('output');
  const bar = preview.querySelector('.city-track i');
  const sales = preview.querySelector('[data-city-sales]');
  const days = preview.querySelector('[data-city-days]');
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const quantity = new Intl.NumberFormat('en-US');
  const maximum = Math.max(...Array.from(select.options, option => Number(option.value)));

  function render() {
    const city = select.selectedOptions[0];
    const value = Number(city.value);
    price.textContent = usd.format(value);
    bar.style.setProperty('--share', value / maximum);
    sales.textContent = quantity.format(Number(city.dataset.sales));
    days.textContent = quantity.format(Number(city.dataset.days));
  }
  select.closest('label').hidden = false;
  select.addEventListener('input', render);
  render();
}

function bindPhotoViewer(viewer) {
  if (typeof viewer.showModal !== 'function') return;

  const frames = Array.from(viewer.closest('[data-photo-gallery]').querySelectorAll('.photo-frame'));
  const image = viewer.querySelector('.photo-view-image');
  const title = viewer.querySelector('#photo-view-title');
  const position = viewer.querySelector('.photo-view-position');
  let index = 0;
  let opener;

  function showPhoto(at) {
    index = (at + frames.length) % frames.length;
    const frame = frames[index];
    image.src = frame.href;
    image.alt = frame.querySelector('img').alt;
    title.textContent = frame.nextElementSibling.textContent;
    position.textContent = `${index + 1} of ${frames.length}`;
  }

  frames.forEach((frame, at) => {
    frame.setAttribute('aria-haspopup', 'dialog');
    frame.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = frame;
      showPhoto(at);
      viewer.showModal();
    });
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
    opener?.focus({ preventScroll: true });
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
  const headings = links.map(link => {
    const id = link.hash.slice(1).split('/').pop();
    return gallery.querySelector('#' + CSS.escape(id));
  });
  let activeLink;
  let frame = 0;

  function updateCategory() {
    frame = 0;
    const categoryLine = nav.getBoundingClientRect().bottom + 22;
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
  };
}

function initCaseInteractions(root = document) {
  const timelines = Array.from(root.querySelectorAll('[data-review-timeline]'), bindReviewTimeline);
  const photoViewers = Array.from(root.querySelectorAll('.photo-viewer'), bindPhotoViewer);
  const photoNavigations = Array.from(root.querySelectorAll('.photo-category-nav'), bindPhotoCategoryNavigation);
  root.querySelectorAll('[data-periods]').forEach(bindPeriodTabs);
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
