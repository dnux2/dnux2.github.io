/* Screens: one large device at a time. Advances by itself every 4s while the
   project box is on screen; pauses while the pointer or focus is inside it.
   Arrows, dots, arrow keys and swipe change it by hand. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = [];
  const SHORT = {
    'Home with Flights, Hotels and Cars and one search card': 'Home and search',
    'Flight results with sort, filters and airline chips': 'Flight results',
    'Fare type sheet with baggage and change rules': 'Fare types',
    'Review your trip, with the company policy note before the pay button': 'Trip review',
    'Booking confirmed with the booking reference': 'Confirmation',
    'Explore: visa, eSIM and insurance services': 'Explore',
    'Trips, with one trip waiting for approval': 'My trips',
    'Planet site: a plane above the flight search card, over half a planet': 'Planet version',
    'Window site: booking framed through a plane window': 'Window version',
    'Clouds site: the flight search card above the clouds': 'Clouds version',
    'Supervisor overview with a live map of Hajj sites': 'Live map',
    'Pilgrim home with a large SOS button': 'SOS home',
    'Crowd monitoring view': 'Crowd view',
    'Pilgrim guide map with nearby services': 'Guide map',
    'SEEN home with a featured film and the top 10 this week': 'Home',
    'Film detail with rating, genres and overview': 'Film details',
    'Favorites grid': 'Favorites',
    'Top 10, new releases and top rated': 'Top 10',
    'Najma landing page': 'Landing page',
    'How-to-play screen': 'How to play',
    'Supervisor dashboard with children, sessions and latest assessment': 'Dashboard'
  };
  const chev = d => '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';

  document.querySelectorAll('.wb-shots .strip').forEach(strip => {
    const box = strip.closest('.wb-shots');
    const pane = strip.closest('.wb-pane');
    const items = [...strip.children].filter(e => e.matches('.iph,.mac'));
    if (items.length < 1) return;
    strip.classList.add('cz');
    const head = box.querySelector('.wb-boxhead');
    const count = document.createElement('span'); count.className = 'cz-count';
    head.appendChild(count);
    const nav = document.createElement('div'); nav.className = 'cz-nav';
    nav.innerHTML = '<p class="cz-cap" aria-live="polite"></p><div class="cz-ctl">' +
      '<button type="button" class="cz-b" data-d="-1" aria-label="Previous screen">' + chev('M10 3.5 5.5 8 10 12.5') + '</button>' +
      '<span class="cz-dots">' + items.map((_, i) => '<button type="button" aria-label="Screen ' + (i + 1) + '"></button>').join('') + '</span>' +
      '<button type="button" class="cz-b" data-d="1" aria-label="Next screen">' + chev('M6 3.5 10.5 8 6 12.5') + '</button></div>';
    box.appendChild(nav);
    if (items.length < 2) nav.querySelector('.cz-ctl').hidden = true;
    const cap = nav.querySelector('.cz-cap');
    const dots = [...nav.querySelectorAll('.cz-dots button')];
    const c = { strip, box, pane, items, i: 0, hold: false };
    /* wide screens: the screens listed beside the text, in step with the device */
    const detail = box.parentElement;
    const list = document.createElement('div'); list.className = 'cz-list';
    list.innerHTML = '<p class="cz-lh">Screens</p><ol>' + items.map((el, k) => {
      const im = el.querySelector('img'); const t = im ? im.alt : 'Screen ' + (k + 1);
      return '<li><button type="button" title="' + t.replace(/"/g, '&quot;') + '"><span class="n">' + (k + 1) + '</span><span class="t">' + (SHORT[t] || t) + '</span><i aria-hidden="true"></i></button></li>';
    }).join('') + '</ol>';
    detail.insertBefore(list, detail.querySelector('.wb-more') || box);
    if (items.length < 2) list.hidden = true;
    c.rows = [...list.querySelectorAll('button')];
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) c.go(c.rows.indexOf(b), true); });
    list.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') c.hold = true; });
    list.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !list.contains(document.activeElement)) c.hold = false; });
    list.addEventListener('focusin', () => { c.hold = true; });
    list.addEventListener('focusout', e => { if (!list.contains(e.relatedTarget) && !list.matches(':hover')) c.hold = false; });

    c.go = (n, user) => {
      c.i = (n + items.length) % items.length;
      items.forEach((el, k) => { el.classList.toggle('on', k === c.i); el.setAttribute('aria-hidden', k === c.i ? 'false' : 'true'); });
      dots.forEach((d, k) => d.setAttribute('aria-current', k === c.i ? 'true' : 'false'));
      if (c.rows) c.rows.forEach((r, k) => { r.setAttribute('aria-current', k === c.i ? 'true' : 'false'); r.style.setProperty('--p', 0); });
      const img = items[c.i].querySelector('img');
      cap.textContent = img ? img.alt : '';
      count.textContent = (c.i + 1) + ' / ' + items.length;
      if (user) c.t = performance.now();
    };
    nav.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) c.go(c.i + +b.dataset.d, true);
      else c.go(dots.indexOf(b), true);
    });
    strip.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { c.go(c.i + 1, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { c.go(c.i - 1, true); e.preventDefault(); }
    });
    let x0 = null;
    strip.addEventListener('pointerdown', e => { x0 = e.clientX; });
    strip.addEventListener('pointerup', e => {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) c.go(c.i + (dx < 0 ? 1 : -1), true);
    });
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') c.hold = true; });
    box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !box.contains(document.activeElement)) c.hold = false; });
    box.addEventListener('focusin', () => { c.hold = true; });
    box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget) && !box.matches(':hover')) c.hold = false; });
    c.go(0);
    all.push(c);
  });
  if (!all.length) return;

  /* Size the shown devices so the whole frame fits the room the strip has. */
  function fit() {
    all.forEach(c => {
      if (c.pane && c.pane.hidden) return;
      /* wide screens: while Show more is open the text scrolls, the device keeps its size */
      const detail = c.box.parentElement;
      const wide = matchMedia('(min-width:1121px)').matches;
      const open = wide && detail.querySelector('.wb-more[open]');
      if (!open) { c.box.style.height = ''; c.box.style.alignSelf = ''; c.box.style.position = ''; if (wide) c.h = c.box.offsetHeight; }
      else if (c.h) { c.box.style.height = c.h + 'px'; c.box.style.alignSelf = 'start'; c.box.style.position = 'sticky'; c.box.style.top = '0px'; }
      const cs = getComputedStyle(c.strip);
      const w = c.strip.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = c.strip.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (w <= 0 || h <= 0) return;
      c.items.forEach(el => {
        el.style.width = '200px';
        const r = el.offsetWidth / el.offsetHeight;
        el.style.width = Math.floor(Math.min(w, h * r)) + 'px';
      });
    });
  }
  let raf = 0; const refit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  addEventListener('resize', refit); addEventListener('load', refit);
  document.fonts && document.fonts.ready.then(refit);
  const ro = new ResizeObserver(refit); all.forEach(c => ro.observe(c.strip));
  document.addEventListener('click', e => { if (e.target.closest('.wb-tab,.wb-more summary')) { refit(); setTimeout(refit, 150); } });
  document.addEventListener('toggle', refit, true);
  refit();

  if (reduce) return;
  let seen = false;
  const wb = document.getElementById('wb') || all[0].box;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: .35 }).observe(wb);
  all.forEach(c => { c.t = performance.now(); });
  const tick = now => {
    all.forEach(c => {
      if (!seen || c.hold || document.hidden || (c.pane && c.pane.hidden) || c.items.length < 2) { c.t = now; }
      else if (now - c.t > 4000) { c.go(c.i + 1); c.t = now; }
      const r = c.rows && c.rows[c.i]; if (r) r.style.setProperty('--p', Math.min(1, (now - c.t) / 4000).toFixed(3));
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
