(() => {
  const table = document.querySelector('.darkroom');
  const stage = table.querySelector('.darkroom-stage');
  const header = document.querySelector('.folio-masthead');
  const roll = table.querySelector('.roll');
  const strips = roll.querySelector('.roll-strips');
  const print = table.querySelector('.darkroom-print');
  const replay = table.querySelector('.theo-signature button');
  const mobile = matchMedia('(max-width: 767px)');
  const perStrip = 7;
  const openingFrames = perStrip * 2;
  const stagger = 18;
  const printDuration = 1200;

  // The existing section tracker still owns aria-current and anchor navigation.
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('over-table', entry.isIntersecting);
  }, { rootMargin: '-' + header.offsetHeight + 'px 0px 0px' }).observe(stage);

  function develop(image, duration, delay = 0) {
    if (reduceMotion.matches || !image.animate) return;
    image.getAnimations().forEach(animation => animation.cancel());
    image.animate([
      { filter: 'invert(1) hue-rotate(180deg) saturate(.3) brightness(1.25)', opacity: .5 },
      { filter: 'none', opacity: 1 }
    ], { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.3,.6,.2,1)' });
  }

  // The map and the sheet apply the same month rollover to the same source.
  PhotoData.loadText('places').then(raw => {
    const visited = PlaceData.model(raw).places.filter(place => place.status === 'visited');
    roll.querySelector('[data-cities]').textContent = visited.map(place => place.name).join(' · ');
  }).catch(() => { /* A missing places file doesn't prevent printing. */ });

  PhotoData.ready.then(photos => {
    if (!photos.length) return;
    const lifePicks = new Set(Array.from(document.querySelectorAll('.life .photo-prints .photo-frame'), PhotoData.of));
    const hasPicks = photos.some(photo => photo.pick === true);
    const isPick = photo => hasPicks ? photo.pick === true : lifePicks.has(photo);
    const frame = roll.querySelector('#roll-frame').content;
    const circle = roll.querySelector('#roll-circle').content;
    const caption = photo => PhotoData.caption(photo, { includeDate: false });
    const title = photo => photo.title?.trim() || 'Frame ' + photo.frame.slice(4);
    const preview = photo => 'assets/photography/previews/' + photo.file;
    const photoWindow = print.querySelector('.print-window');
    const picture = new Image();
    picture.alt = ''; // The adjacent live caption names the photograph.
    photoWindow.prepend(picture);
    roll.querySelector('[data-exposures]').textContent = photos.length;

    let row, current;
    const buttons = photos.map((photo, index) => {
      if (index % perStrip === 0) {
        row = document.createElement('div');
        row.className = 'roll-strip';
        strips.append(row);
      }
      const button = frame.firstElementChild.cloneNode(true);
      button.setAttribute('aria-label', caption(photo) + ' · ' + title(photo));
      button.querySelector('.roll-number').textContent = photo.frame + ' ▸';
      const thumb = new Image(320, 213);
      thumb.alt = ''; // The button announces the frame, city and title once.
      thumb.decoding = 'async';
      thumb.loading = index < openingFrames ? 'eager' : 'lazy';
      thumb.fetchPriority = 'low';
      button.querySelector('.roll-photo').append(thumb);
      thumb.src = 'assets/hero/frames/' + photo.file.replace(/\.[^.]+$/, '.webp');
      if (isPick(photo)) button.append(circle.cloneNode(true));
      button.addEventListener('click', () => select(index));
      row.append(button);
      return button;
    });

    function select(index, delay = 0) {
      if (index !== current) {
        if (current !== undefined) {
          buttons[current].tabIndex = -1;
          buttons[current].setAttribute('aria-pressed', 'false');
        }
        current = index;
        const photo = photos[index];
        const name = title(photo);
        buttons[index].tabIndex = 0;
        buttons[index].setAttribute('aria-pressed', 'true');
        const hand = print.querySelector('.print-hand');
        hand.textContent = name;
        hand.classList.toggle('long-title', name.length > 13);
        print.querySelector('.print-id').textContent = caption(photo);
        picture.src = preview(photo);
      }
      develop(picture, printDuration, delay);
    }

    // Pan only the mobile strip. scrollIntoView would also move the page.
    function revealFrame() {
      if (!mobile.matches || !strips.clientWidth) return;
      const target = buttons[current];
      // The portrait covers the middle of the strip, so reveal the frame at right.
      const right = target.offsetLeft + target.offsetWidth - strips.clientWidth * .92;
      strips.scrollLeft = right >= 0 ? right : target.offsetLeft - strips.clientWidth * .08;
    }

    // A single tab stop for the whole roll, including photographs beyond the bleed.
    strips.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const step = mobile.matches ? 1 : perStrip;
      const keys = {
        ArrowLeft: current - 1, ArrowRight: current + 1,
        ArrowUp: current - step, ArrowDown: current + step,
        Home: 0, End: photos.length - 1
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const index = Math.max(0, Math.min(keys[event.key], photos.length - 1));
      select(index);
      buttons[index].focus({ preventScroll: true });
      revealFrame();
    });
    strips.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) revealFrame();
    });
    // Keep the selected negative visible when a phone changes orientation.
    new ResizeObserver(revealFrame).observe(strips);
    replay.addEventListener('click', () => develop(picture, printDuration));
    replay.hidden = print.hidden = roll.hidden = false;
    select(Math.max(0, photos.findIndex(isPick)), 400);
    revealFrame();

    // Measure once, after positioning the strip. Offscreen prints need no animation.
    if (!reduceMotion.matches) {
      const bounds = stage.getBoundingClientRect();
      const top = Math.max(0, bounds.top);
      const bottom = Math.min(innerHeight, bounds.bottom);
      const visible = buttons.filter(button => {
        const rect = button.getBoundingClientRect();
        return rect.left < innerWidth && rect.right > 0 && rect.top < bottom && rect.bottom > top;
      });
      visible.slice(0, openingFrames).forEach((button, i) => {
        develop(button.querySelector('img'), 900, i * stagger);
      });
    }
  });
})();
