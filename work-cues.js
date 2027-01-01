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

  /* 2. Note: writes out, holds, erases, and repeats while the box is on screen, until the visitor interacts
     with the box; then it stops for good */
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
    const stop = () => {
      if (stopped) return;
      stopped = true; clear(); io.disconnect();
      notes.forEach(el => el.classList.add('off'));
    };
    ['pointerdown', 'keydown'].forEach(ev => win.addEventListener(ev, stop, { passive: true }));
    win.addEventListener('focusin', stop);
  }
})();
