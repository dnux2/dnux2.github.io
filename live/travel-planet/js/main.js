/* Travel homepage: nav, quick reveals, count-up, app screens. No libraries. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = $("[data-nav]");
  // over the dark bands (space below the hero's horizon, features, app) the glass turns dark
  const darkBands = [".hero", ".deal", ".app"].map((q) => $(q)).filter(Boolean);
  // The bands' page positions are measured once (and again when the page resizes), not on every scroll:
  // reading layout inside a scroll handler made the browser recalculate the page mid-scroll.
  let bands = [], navMid = 0;
  const measure = () => {
    navMid = nav.offsetHeight / 2;
    bands = darkBands.map((el) => {
      const r = el.getBoundingClientRect();
      const top = r.top + scrollY + (el.classList.contains("hero") ? Math.max(innerWidth, 900) * 0.2209 : 0);
      return [top, r.bottom + scrollY - innerWidth * 0.03];
    });
  };
  const overDark = () => { const y = scrollY + navMid; return bands.some(([a, b]) => y > a && y < b); };
  let navQueued = false, wasScrolled = null, wasDark = null;
  const onScroll = () => {
    navQueued = false;
    const scrolled = scrollY > 8, dark = scrolled && overDark();
    if (scrolled !== wasScrolled) nav.classList.toggle("is-scrolled", (wasScrolled = scrolled));
    if (dark !== wasDark) nav.classList.toggle("is-dark", (wasDark = dark));
  };
  addEventListener("scroll", () => { if (!navQueued) { navQueued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
  measure();
  onScroll();

  const burger = $(".nav__burger"), menu = $("#menu");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); }
    else { menu.classList.remove("is-open"); setTimeout(() => (menu.hidden = true), 200); }
    nav.classList.toggle("is-scrolled", open || scrollY > 8); wasScrolled = null;
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") setMenu(false); });

  /* ---------- reveal on scroll: one short fade-up, siblings 40ms apart ---------- */
  const reveals = $$("[data-reveal]");
  reveals.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal"));
    el.style.setProperty("--i", Math.min(sibs.indexOf(el), 5));
  });
  $$(".bars i").forEach((b, n) => b.style.setProperty("--n", n));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      const n = $("[data-count]", e.target);
      if (n) count(n);
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => io.observe(el));

  /* ---------- stats count-up ---------- */
  function count(el) {
    const to = +el.dataset.count, dec = +(el.dataset.decimals || 0), suffix = el.dataset.suffix || "";
    const fmt = (v) => v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (reduce) return (el.textContent = fmt(to));
    const t0 = performance.now(), dur = 700;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- dashboard showcase: tilted back, flattens as it scrolls into view ---------- */
  const stage = $("[data-tilt]");
  if (stage && !reduce) {
    const frame = $(".dash__frame", stage);
    let t = 0, running = false, last = 0;
    frame.style.setProperty("--t", 0);
    // 0 when the frame's top edge enters at the bottom of the screen, 1 once it is 65% of a screen up
    const target = () => Math.min(1, Math.max(0, (innerHeight - stage.getBoundingClientRect().top) / (innerHeight * 0.65)));
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const to = target();
      t += (to - t) * (1 - Math.exp(-dt * 26)); // follows the scroll closely: a slow follow reads as lag
      if (Math.abs(to - t) < 0.001) t = to;
      frame.style.setProperty("--t", t.toFixed(4));
      if (t !== to) requestAnimationFrame(step); else running = false;
    };
    const wake = () => { if (running) return; running = true; last = performance.now(); requestAnimationFrame(step); };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    wake();
  }

  /* ---------- app screens: click a step, or let it play while in view ---------- */
  const screens = $$(".phone--main .screen"), steps = $$(".steps button");
  let current = 0, timer = null;
  const show = (i) => {
    current = i;
    screens.forEach((s, k) => s.classList.toggle("is-active", k === i));
    steps.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-current", k === i ? "step" : "false"); });
  };
  const list = $(".steps"), STEP_MS = 2600;
  if (list) list.style.setProperty("--step-ms", STEP_MS + "ms");
  const play = () => { stop(); if (reduce) return; list?.classList.add("is-playing"); timer = setInterval(() => show((current + 1) % screens.length), STEP_MS); };
  const stop = () => { clearInterval(timer); list?.classList.remove("is-playing"); };
  steps.forEach((s, i) => s.addEventListener("click", () => { stop(); show(i); }));
  const phones = $(".phones");
  if (phones) new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.4 }).observe(phones);

  // side phones drift a little against the scroll, up to 18px either way
  if (phones && !reduce) {
    let queued = false;
    const drift = () => {
      queued = false;
      const r = phones.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      phones.style.setProperty("--drift", (p * 18).toFixed(1));
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }
})();

/* overscroll colour: sky above the page, white below it */
(() => {
  const root = document.documentElement;
  // white only once you are really at the bottom (the footer is white); sky everywhere else
  const sync = () => root.classList.toggle("is-near-end", scrollY > root.scrollHeight - innerHeight - 400);
  addEventListener("scroll", sync, { passive: true });
  sync();
})();

/* a refresh always starts at the top (Safari otherwise restores the old scroll position) */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
const toTop = () => scrollTo(0, 0);
toTop();
addEventListener("load", toTop);
addEventListener("pageshow", (e) => { if (e.persisted) return; toTop(); });
