/* Two cues from C on A3's projects box (#wb), so the box reads as something to use.
   Ported from C's site.js (13. Cursor, 16. Projects note) with the same timings; only the box changed. */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const win = $('#wb');
  if (!win) return;

  /* 1. Cursor: inside the projects box the mouse arrow grows. It bounces in when the mouse enters the box,
     pulses once on each new project it lands on, and dips when pressed. Everywhere else the system cursor is
     untouched. Mouse only; with reduced motion the sizes change without animation. */
  const cursor = $('.cursor');
  if (cursor && window.gsap && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.documentElement.classList.add('bigc');
    const arrow = cursor.firstElementChild;
    const BOX = 1.7, HOT = 2.1;
    let inBox = false, hot = null, pressed = false;
    gsap.set(arrow, { scale: 1, transformOrigin: '2px 1px' });
    const size = () => (hot ? HOT : BOX);
    const to = (scale, dur, ease) => {
      gsap.killTweensOf(arrow);
      if (reduce) gsap.set(arrow, { scale }); else gsap.to(arrow, { scale, duration: dur, ease });
    };
    const leave = () => {
      if (!inBox) return;
      inBox = false; hot = null;
      cursor.classList.remove('live');
      gsap.killTweensOf(arrow); gsap.set(arrow, { scale: 1 });
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const box = e.target.closest && e.target.closest('#wb');
      if (!box) { leave(); return; }
      cursor.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 1}px)`;
      const target = e.target.closest('a, button, [role="tab"], [tabindex="0"]');
      if (!inBox) {
        inBox = true; hot = target;
        cursor.classList.add('live');
        gsap.set(arrow, { scale: 1 });
        to(size(), .55, 'back.out(3.2)');
        return;
      }
      if (target !== hot) {
        hot = target;
        if (pressed) return;
        if (hot && !reduce) {
          gsap.killTweensOf(arrow);
          gsap.timeline()
            .to(arrow, { scale: HOT + .35, duration: .14, ease: 'power2.out' })
            .to(arrow, { scale: HOT, duration: .4, ease: 'back.out(2.5)' });
        } else {
          to(size(), .3, 'power3.out');
        }
      }
    }, { passive: true });
    addEventListener('pointerdown', e => {
      if (!inBox || e.pointerType !== 'mouse') return;
      pressed = true;
      to(size() * .8, .08, 'power2.out');
    });
    addEventListener('pointerup', () => {
      if (!pressed) return;
      pressed = false;
      to(size(), .45, 'back.out(3)');
    });
    document.documentElement.addEventListener('pointerleave', leave);
    addEventListener('scroll', () => { if (inBox && !document.querySelector('#wb:hover')) leave(); }, { passive: true });
  }

  /* 2. Note: writes out, holds, erases, and repeats while the box is on screen. It pauses while the visitor
     uses the box (pointer or keyboard inside) and starts writing again once the pointer leaves it */
  const notes = [$('.wk-note'), $('.wk-hint')].filter(Boolean);
  if (notes.length && 'IntersectionObserver' in window) {
    let stopped = false, inView = false, running = false, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const reset = () => notes.forEach(el => el.classList.remove('on', 'erase'));
    const cycle = () => {
      if (stopped || !inView) { running = false; return; }
      running = true;
      notes.forEach(el => { el.classList.remove('erase'); el.classList.add('on'); });
      later(() => {
        notes.forEach(el => el.classList.add('erase'));
        later(() => { reset(); later(cycle, 2000); }, 1100);
      }, reduce ? 4000 : 5000);
    };
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        inView = e.isIntersecting;
        if (inView && !running && !stopped) later(cycle, 300);
        if (!inView && !stopped) { clear(); reset(); running = false; }
      });
    }, { threshold: 0, rootMargin: '-25% 0px -30% 0px' });
    io.observe(win);
    const pause = () => {
      if (stopped) return;
      stopped = true; clear(); running = false;
      notes.forEach(el => el.classList.add('off'));
    };
    const resume = () => {
      if (!stopped) return;
      stopped = false; clear(); reset();
      notes.forEach(el => el.classList.remove('off'));
      if (inView) later(cycle, 700);
    };
    win.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pause(); });
    win.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !win.contains(document.activeElement)) resume(); });
    ['pointerdown', 'keydown'].forEach(ev => win.addEventListener(ev, pause, { passive: true }));
    win.addEventListener('focusin', pause);
    win.addEventListener('focusout', e => { if (!win.contains(e.relatedTarget) && !win.matches(':hover')) resume(); });
  }
})();

/* Fit the screens to the projects box: on wide screens the box has a fixed height, so each project's phones
   and laptops are sized to the room left under the title, goal and Show more, with Show more closed. */
(() => {
  const wb = document.getElementById('wb');
  if (!wb) return;
  const fit = () => {
    if (innerWidth < 1121) return;
    wb.querySelectorAll('.wb-pane:not([hidden]) .wb-detail').forEach(d => {
      const more = d.querySelector('.wb-more'), shots = d.querySelector('.wb-shots'), strip = shots && shots.querySelector('.strip');
      if (!strip || (more && more.open)) return;
      const cs = getComputedStyle(strip), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const room = d.getBoundingClientRect().bottom - parseFloat(getComputedStyle(d).paddingBottom) - strip.getBoundingClientRect().top - pad - 6;
      if (room <= 0) return;
      for (const [sel, v, lo, hi] of [['.iph', '--iphw', 72, 170], ['.mac', '--macw', 150, 420]]) {
        const dev = strip.querySelector(sel), ratio = dev && dev.offsetHeight / dev.offsetWidth;
        if (ratio) d.style.setProperty(v, Math.max(lo, Math.min(hi, room / ratio)).toFixed(1) + 'px');
      }
    });
  };
  const later = () => requestAnimationFrame(fit);
  addEventListener('resize', later);
  addEventListener('load', later);
  wb.addEventListener('click', e => { if (e.target.closest('.wb-tab')) setTimeout(fit, 30); });
  wb.addEventListener('keydown', () => setTimeout(fit, 30));
  new ResizeObserver(later).observe(wb);
  document.fonts && document.fonts.ready.then(later);
  wb.querySelectorAll('.wb-shots img').forEach(i => i.complete || i.addEventListener('load', later, { once: true }));
  later();
})();

/* The same writing note on the code window: points at the second file tab, pauses while the visitor uses
   the window and writes again once the pointer leaves it. */
(() => {
  const win = document.getElementById('ide');
  const note = document.querySelector('.ide-hint');
  if (!note || !('IntersectionObserver' in window)) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stopped = false, inView = false, running = false, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const reset = () => note.classList.remove('on', 'erase');
  const cycle = () => {
    if (stopped || !inView) { running = false; return; }
    running = true;
    note.classList.remove('erase'); note.classList.add('on');
    later(() => { note.classList.add('erase'); later(() => { reset(); later(cycle, 2000); }, 1100); }, reduce ? 4000 : 5000);
  };
  new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting;
    if (inView && !running && !stopped) later(cycle, 300);
    if (!inView && !stopped) { clear(); reset(); running = false; }
  }), { threshold: 0, rootMargin: '-25% 0px -30% 0px' }).observe(win);
  const place = () => {
    const tabs = win.querySelectorAll('.ide-tab'); const t = tabs[1] || tabs[0]; if (!t) return;
    const x = t.getBoundingClientRect().left - win.getBoundingClientRect().left + 24;
    const w = note.querySelector('.wk-hint-arrow').getBoundingClientRect().width + note.querySelector('.wk-hint-t').offsetWidth + 12;
    note.style.left = Math.round(Math.max(0, Math.min(x, win.clientWidth - w))) + 'px';
  };
  place(); addEventListener('resize', place); addEventListener('load', place);
  const pause = () => { if (stopped) return; stopped = true; clear(); running = false; note.classList.add('off'); };
  const resume = () => { if (!stopped) return; stopped = false; clear(); reset(); note.classList.remove('off'); if (inView) later(cycle, 700); };
  win.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pause(); });
  win.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !win.contains(document.activeElement)) resume(); });
  ['pointerdown', 'keydown'].forEach(ev => win.addEventListener(ev, pause, { passive: true }));
  win.addEventListener('focusin', pause);
  win.addEventListener('focusout', e => { if (!win.contains(e.relatedTarget) && !win.matches(':hover')) resume(); });
})();
