// Keep the ticket and hit area still while the paper turns on its short axis.
(() => {
  const chapter = document.getElementById('ticket');
  const button = chapter.querySelector('.ticket-toggle');
  const ticket = chapter.querySelector('.fan-ticket');
  const leaf = ticket.querySelector('.ticket-leaf');
  const sheet = ticket.querySelector('.ticket-sheet');
  const [front, back] = sheet.children;
  const pass = ticket.querySelector('.ticket-pass');
  const cover = ticket.querySelector('.ticket-reverse');
  const jerseys = [...back.querySelectorAll('.fan-stops button')];
  const readout = ticket.querySelector('#ticket-stat');
  const reset = ticket.querySelector('.ticket-reset');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const shadow = document.createElement('div');
  shadow.className = 'ticket-shadow';
  leaf.prepend(shadow);

  let turned = false;
  let turns = [];
  let pinned, current, dismissed;
  function show(stop) {
    if (stop === current) return;
    current?.classList.remove('is-current');
    current = stop;
    if (!stop) return readout.replaceChildren();
    stop.classList.add('is-current');
    const { year, stat, story } = stop.dataset;
    const team = document.createElement('span');
    team.className = 'ticket-meta';
    team.textContent = stop.querySelector('strong').textContent + ' · ' + year;
    const big = document.createElement('b');
    big.textContent = stat;
    if (stat.length > 3) big.className = 'long-stat';
    const line = document.createElement('p');
    line.textContent = story;
    readout.replaceChildren(team, big, line);
  }
  function pin(stop) {
    pinned?.setAttribute('aria-pressed', 'false');
    pinned = stop;
    pinned?.setAttribute('aria-pressed', 'true');
    reset.hidden = !pinned;
    show(pinned);
  }
  function clearSelection() {
    // Keep the numbers visible until the pointer leaves the cleared jersey.
    dismissed = current?.matches(':hover') ? current : null;
    if (document.activeElement === reset) pinned?.focus({ preventScroll: true });
    pin(null);
  }
  reset.addEventListener('click', clearSelection);
  const turning = () => turns[0]?.playState === 'running';
  for (const stop of jerseys) {
    stop.disabled = false;
    // A flip can leave the pointer over a jersey without the visitor choosing it.
    stop.addEventListener('pointermove', event => {
      if (dismissed !== stop && fine.matches && event.pointerType === 'mouse' && !turning() && !event.buttons) show(stop);
    });
    stop.addEventListener('pointerleave', () => {
      if (dismissed === stop) dismissed = null;
      if (current === stop && !stop.matches(':focus-visible')) show(pinned);
    });
    stop.addEventListener('focus', () => {
      if (stop.matches(':focus-visible')) show(stop);
    });
    stop.addEventListener('blur', () => {
      if (current === stop) show(pinned);
    });
    stop.addEventListener('click', () => {
      if (stop === pinned) return clearSelection();
      dismissed = null;
      pin(stop);
    });
  }

  // Raise the paper, then expose the type once the stationary photo is covered.
  const planes = [
    [sheet, [
      { transform: 'translateY(0) rotateY(0deg)' },
      { transform: 'translateY(-9px) rotateY(90deg)' },
      { transform: 'translateY(0) rotateY(180deg)' }
    ]],
    [shadow, [
      { opacity: 0, transform: 'scaleX(1)' },
      { opacity: .88, transform: 'scaleX(.42) translateY(3px)' },
      { opacity: 0, transform: 'scaleX(1)' }
    ]],
    [cover, [
      { opacity: 0 },
      { opacity: 0, offset: .12 },
      { opacity: 1, offset: .5 },
      { opacity: 1 }
    ]],
    [cover.querySelector('.ticket-numbers'), [
      { opacity: 0 },
      { opacity: 0, offset: .5 },
      { opacity: 1, offset: .9 },
      { opacity: 1 }
    ]]
  ];
  function finish() {
    for (const turn of turns) turn.cancel();
    turns = [];
    leaf.style.transform = '';
  }
  function flip(event) {
    const moving = turning();
    turned = !turned;
    if (!turned && back.contains(document.activeElement)) button.focus({ preventScroll: true });
    button.setAttribute('aria-pressed', String(turned));
    button.setAttribute('aria-describedby', turned ? back.id : front.id);
    front.inert = turned;
    back.inert = !turned;
    front.setAttribute('aria-hidden', String(turned));
    back.setAttribute('aria-hidden', String(!turned));
    pass.setAttribute('aria-hidden', String(turned));
    cover.setAttribute('aria-hidden', String(!turned));
    chapter.classList.toggle('is-back', turned);
    dismissed = null;
    pin(null);
    leaf.style.transform = '';
    if (reduceMotion.matches || !event.detail || !sheet.animate) return finish();
    if (moving) {
      for (const turn of turns) turn.reverse();
      return;
    }
    const timing = {
      duration: 480,
      easing: 'cubic-bezier(.4,.1,.48,1)',
      direction: turned ? 'normal' : 'reverse'
    };
    turns = planes.map(([element, frames]) => element.animate(frames, timing));
  }
  button.addEventListener('click', flip);
  ticket.addEventListener('click', event => {
    if (event.target.closest('button')) return;
    flip(event);
  });
  chapter.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || !turned) return;
    if (pinned || current) clearSelection();
    else flip(event);
  });

  // The hover target never moves. Coalesce pointer changes to one read per frame.
  let frame;
  function settle() {
    cancelAnimationFrame(frame);
    leaf.style.transform = '';
  }
  ticket.addEventListener('pointermove', event => {
    if (turned || turning() || !fine.matches || event.pointerType !== 'mouse' || reduceMotion.matches) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (turned || turning() || reduceMotion.matches) return;
      const box = ticket.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      leaf.style.transform = 'perspective(1550px) rotateX(' + (-4 * y) + 'deg) rotateY(' + (3 * x) + 'deg)';
    });
  });
  ticket.addEventListener('pointerleave', settle);
  ticket.addEventListener('pointercancel', settle);
  ticket.addEventListener('pointerdown', settle);
  fine.addEventListener('change', settle);
  reduceMotion.addEventListener('change', finish);
  back.inert = true;
  back.setAttribute('aria-hidden', 'true');
  chapter.classList.add('ready');
  button.hidden = false;
})();

// Keep the rafters independent of the ticket, even if the data is unavailable.
const honorsReady = (() => {
  const honors = document.querySelector('#ticket .rafter-honors');
  const rail = honors.querySelector('.honor-rail');
  const detail = honors.querySelector('.honor-detail span');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let active, pinned;

  // Only the rail scrolls. The shared label stays inside its visible edges.
  function position() {
    const width = rail.clientWidth;
    rail.classList.toggle('fade-left', rail.scrollLeft > 1);
    rail.classList.toggle('fade-right', rail.scrollWidth - width - rail.scrollLeft > 1);
    if (!active) return;
    const x = active.offsetLeft + active.offsetWidth / 2 - rail.scrollLeft;
    detail.hidden = x + active.offsetWidth / 2 <= 0 || x - active.offsetWidth / 2 >= width;
    if (detail.hidden) return;
    const w = detail.offsetWidth;
    detail.style.left = Math.max(0, Math.min(x - w / 2, width - w)) + 'px';
  }
  function reveal(button) {
    // Native Tab navigation can leave an already partially visible flag in the fade.
    const left = button.offsetLeft - rail.scrollLeft;
    const width = rail.clientWidth;
    if (rail.scrollWidth > width && (left < 20 || left + button.offsetWidth > width - 20)) {
      rail.scrollLeft = button.offsetLeft - (width - button.offsetWidth) / 2;
    }
  }
  function show(button) {
    if (active === button) return;
    active?.classList.remove('is-shown');
    active = button;
    detail.hidden = !active;
    if (!active) return;
    active.classList.add('is-shown');
    detail.textContent = active.dataset.years;
    position();
  }
  function select(button) {
    pinned?.setAttribute('aria-pressed', 'false');
    pinned = button;
    pinned?.setAttribute('aria-pressed', 'true');
    show(pinned);
  }

  function banner({ id, big, label, years }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'honor-banner';
    button.dataset.honor = id;
    button.dataset.years = years;
    const count = big.match(/^(\d+)×$/);
    const prefix = count ? count[1] + '-time ' : label.includes(big) ? '' : big + ', ';
    button.setAttribute('aria-label', prefix + label + ': ' + years);
    button.setAttribute('aria-pressed', 'false');

    // Seed the slight variations by ID so reloading never rearranges the fabric.
    let seed = 0;
    for (const char of id) seed = (seed * 57 + char.charCodeAt(0)) >>> 0;
    button.style.setProperty('--drop', (2 + seed % 5) + 'px');
    button.style.setProperty('--lean', ((seed % 201 - 100) / 100) + 'deg');
    const cloth = document.createElement('span');
    cloth.className = 'honor-cloth';
    const mark = document.createElement('b');
    mark.classList.toggle('compact', big.length > 3);
    mark.textContent = big;
    const name = document.createElement('span');
    if (label.length >= 20) name.className = label.length > 22 ? 'long' : 'wide';
    name.textContent = label;
    cloth.append(mark, name);
    button.append(cloth);

    button.addEventListener('pointerenter', event => {
      if (fine.matches && event.pointerType === 'mouse') show(button);
    });
    button.addEventListener('pointerleave', () => {
      if (active === button && !button.matches(':focus-visible')) show(pinned);
    });
    button.addEventListener('focus', () => {
      if (!button.matches(':focus-visible')) return;
      reveal(button);
      show(button);
    });
    button.addEventListener('blur', () => {
      if (active === button) show(pinned);
    });
    button.addEventListener('click', () => {
      if (pinned === button) return select(null);
      reveal(button);
      select(button);
    });
    return button;
  }

  rail.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    select(null);
  });
  rail.addEventListener('scroll', position, { passive: true });
  // Reserve the rail before the browser positions the #why-harden anchor.
  honors.hidden = false;
  return PhotoData.load('harden-honors').then(rows => {
    const valid = rows.filter(row => [row?.id, row?.big, row?.label, row?.years]
      .every(value => typeof value === 'string' && value.trim()));
    if (!valid.length) {
      honors.hidden = true;
      return;
    }
    rail.replaceChildren(...valid.map(banner));
    new ResizeObserver(position).observe(rail);
  }).catch(() => { honors.hidden = true; });
})();
