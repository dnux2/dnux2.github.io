/* The two parts that come from C: the hero stage and the big six above Skills.
   Same timings as C. Runs only when GSAP has loaded and the visitor has not asked for reduced motion;
   without it both are still, complete and readable. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canMotion = !reduce && !!window.gsap && !!window.ScrollTrigger;

  root.classList.remove('pre');
  // no WebGL, or the 3D library did not arrive: show the flat outline instead
  setTimeout(() => { if (!root.classList.contains('has3d')) root.classList.add('no3d'); }, 6000);
  if (!canMotion) return;

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('motion');

  // Hero: the headline rises in, then the scroll sequence
  gsap.timeline({ delay: .1 })
    .from('.hero-h .hln', { yPercent: 115, duration: 1.2, ease: 'power4.out', stagger: .08 })
    .from('.hero-foot > *', { y: 24, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08 }, .35)
    // C faded '.mq' itself here; the scroll fade below also drives '.mq', and when the page opens part-way down
    // the scroll fade would record the intro's 0 and never hide the strip again. The inner track fades in instead,
    // as C already does for the numbers ('.hero-foot > *' in, '.hero-foot' out).
    .from('.mq-track', { opacity: 0, duration: 1 }, .55);

  gsap.timeline({
    scrollTrigger: { trigger: '.stage', start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true }
  })
    .to('.hh-l', { xPercent: -35, opacity: 0, duration: .5, ease: 'none' }, 0)
    .to('.hh-r', { xPercent: 35, opacity: 0, duration: .5, ease: 'none' }, 0)
    .to('.hero-foot, .mq, .drag-hint', { y: 40, opacity: 0, duration: .35, ease: 'none' }, 0)
    .to('.mark-wrap', { yPercent: -22, scale: .7, opacity: 0, duration: 1, ease: 'none' }, 0);

  // Skills: the big numeral traces itself
  gsap.to('.aw-num text', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.sk-six', start: 'top 85%', end: 'top 5%', scrub: .6 } });

  // A3's About sets its own height after load, which moves everything below it: measure again when the page grows
  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 150); }).observe(document.body);
})();
