(() => {
  const shelf = document.querySelector('#music');
  const rack = shelf.querySelector('#record-rack');
  const controls = shelf.querySelector('.record-controls');
  const info = controls.querySelector('.record-info');
  const counter = controls.querySelector('.record-count');
  const items = [...rack.children];
  const total = items.length;
  if (total < 2 || !CSS.supports('width: 1cqw')) return;

  const narrow = matchMedia('(max-width: 760px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const number = n => String(n).padStart(2, '0');
  const wrap = n => (n + total) % total;
  const featured = items.findIndex(item => item.hasAttribute('data-featured-album'));
  let current = -1;

  // The HTML links double as the complete shelf without JavaScript.
  const releases = items.map(item => item.querySelector('a'));
  const sleeves = releases.map((link, i) => {
    const art = link.querySelector('img');
    const name = link.querySelector('.album-name');
    const artist = link.querySelector('.artist');
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.setAttribute('role', 'radio');
    choice.setAttribute('aria-label', name.textContent + ' — ' + artist.textContent.trim());
    art.alt = '';
    art.draggable = false;
    const front = art.cloneNode();
    front.className = 'record-front';
    art.className = 'record-back';
    choice.append(art, front);
    name.append(artist.querySelector('svg'));
    items[i].setAttribute('role', 'none');
    link.replaceWith(choice);
    choice.addEventListener('click', e => select(i, e.detail > 0));
    return choice;
  });

  rack.setAttribute('role', 'radiogroup');
  const release = releases[0].cloneNode(false);
  info.append(release);
  controls.querySelectorAll('button').forEach(button => {
    // Reuse the site's navigation icon. The left arrow is mirrored in CSS.
    button.append(shelf.closest('.life').querySelector('.text-link svg').cloneNode(true));
    button.addEventListener('click', e => select(current + Number(button.dataset.step), e.detail > 0));
  });

  function arrange() {
    // In the wide view the unselected records stay in catalogue order.
    // On a phone show only neighbours so each visible edge remains tappable.
    const left = Math.floor(total / 2);
    sleeves.forEach((button, i) => {
      const selected = i === current;
      if (!selected) {
        const order = i < current ? i : i - 1;
        const slot = narrow.matches || total > 10
          ? wrap(i - current + left) - left
          : order - left + (order >= left ? 1 : 0);
        const offstage = narrow.matches ? Math.abs(slot) > 2 : slot < -5 || slot > 4;
        button.dataset.slot = offstage ? 'hidden' : slot;
      }
      button.setAttribute('aria-checked', selected);
      button.tabIndex = selected ? 0 : -1;
    });
  }

  function select(index, animate) {
    const next = wrap(index);
    if (next === current) return;
    const moveFocus = rack.contains(document.activeElement);
    shelf.classList.toggle('turning', animate && !reduce.matches);
    current = next;
    arrange();
    const source = releases[current];
    release.href = source.href;
    release.setAttribute('aria-label', source.getAttribute('aria-label'));
    release.replaceChildren(...[...source.children].map(node => node.cloneNode(true)));
    counter.textContent = number(current + 1) + ' / ' + number(total);
    if (moveFocus) sleeves[current].focus({ preventScroll: true });
  }

  shelf.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: total - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key], false);
  });

  // Let the browser handle normal scrolling. Only capture a horizontal drag,
  // and move the front sleeve, never the shelf or the page.
  let drag;
  rack.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
  });
  rack.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.cover) {
      if (Math.abs(dx) < 7) return;
      if (Math.abs(event.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
      drag.cover = sleeves[current].querySelector('.record-front');
      rack.setPointerCapture(event.pointerId);
      rack.classList.add('dragging');
    }
    if (!reduce.matches) drag.cover.style.translate = 10 * Math.tanh(dx / 85) + '%';
  });
  function finishDrag(event) {
    if (event.pointerId !== drag?.id) return;
    if (event.type === 'lostpointercapture' && event.target !== rack) return;
    const start = drag;
    drag = null;
    if (!start.cover) return;
    rack.classList.remove('dragging');
    start.cover.style.translate = '';
    const dx = event.clientX - start.x;
    const speed = Math.abs(dx) / Math.max(1, event.timeStamp - start.time);
    if (event.type === 'pointerup' && (Math.abs(dx) > 32 || (Math.abs(dx) > 12 && speed > .11))) {
      select(current - Math.sign(dx), true);
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    rack.addEventListener(type, finishDrag);
  }
  narrow.addEventListener('change', () => {
    shelf.classList.remove('turning');
    arrange();
  });
  select(Math.max(0, featured), false);
  controls.hidden = false;
  shelf.classList.add('on-shelf');
})();
