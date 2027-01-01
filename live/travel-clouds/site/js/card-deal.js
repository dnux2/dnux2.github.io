/* Copied from ~/Developer/travel-web/js/card-deal.js; changes: cards get class "on" once landed; data-cut keeps them above a slanted bottom edge.
   Card Deal — vanilla port of the 21st.dev "Card Deal" component (ReactHive UI).
   Cards are dealt into a grid as you scroll: each rises from its lower corner, turned and curled
   like a sheet of paper and filled with the light, then flattens into its cell and drains to plain.
   The light behind the grid follows the pointer once the cards are down.

   Markup: <section data-deal> with a .deal__pane inside, and a <ul data-deal-source> of <li> cards.
   Options come from data attributes on the section (columns, aspect, length, curl, tint...). */
(() => {
  const SEG = 12; // strips per card: enough for the curl to read as one bend at speed, few enough to stay at 60fps
  const HALF = SEG / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const el = (cls, style) => {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    if (style) Object.assign(d.style, style);
    return d;
  };
  // Write a style only when it changes: each write makes the browser restyle that element and everything inside it.
  const put = (node, prop, val) => {
    const memo = node._deal || (node._deal = {});
    if (memo[prop] === val) return;
    memo[prop] = val;
    if (prop[0] === "-") node.style.setProperty(prop, val);
    else node.style[prop] = val;
  };

  /** A card's face: plain, the same face filled with the light under a soft mask, and the shading. */
  function face(content) {
    const f = document.createDocumentFragment();
    const plain = el("deal-fill");
    plain.appendChild(content.cloneNode(true));
    const lit = el("deal-fill deal-lit");
    lit.appendChild(content.cloneNode(true));
    f.append(plain, lit, el("deal-fill deal-shade"), el("deal-fill deal-edge-r"), el("deal-fill deal-edge-l"));
    return f;
  }

  /** One strip of a card: its slice of the face, and the next strip hinged on its far edge. */
  function strip(content, side, k) {
    const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
    const b = 1 - a - 1 / SEG;
    // Each strip overlaps its neighbours by a pixel, so no hairline shows between them.
    const pct = (v) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
    const s = el("deal-strip", {
      width: k === 0 ? `${100 / SEG}%` : "100%",
      transformOrigin: side > 0 ? "0 50%" : "100% 50%",
      transform: "rotateY(0deg)", // the bend is written per frame in frame()
    });
    s.style[side > 0 ? "left" : "right"] = k === 0 ? "50%" : "100%";
    s._bend = side > 0 ? (k === 0 ? 0.5 : 1) : (k === 0 ? -0.5 : -1); // its share of the bend, see frame()
    const slice = el("deal-slice", {
      left: `${(-a * SEG * 100).toFixed(3)}%`,
      width: `${SEG * 100}%`,
      clipPath: `inset(0 ${pct(b)} 0 ${pct(a)})`,
    });
    slice.appendChild(face(content));
    s.appendChild(slice);
    if (k + 1 < HALF) {
      const next = el("deal-fill deal-3d");
      next.appendChild(strip(content, side, k + 1));
      s.appendChild(next);
    }
    return s;
  }

  function mount(sec) {
    const pane = sec.querySelector(".deal__pane");
    const source = [...sec.querySelectorAll("[data-deal-source] > li")];
    if (!pane || !source.length) return;
    const num = (k, d) => (sec.dataset[k] !== undefined ? +sec.dataset[k] : d);
    const opt = {
      columns: num("columns", 2), aspect: num("aspect", 0.6), phoneAspect: num("phoneAspect", num("aspect", 0.6)),
      length: num("length", 3.6), curl: num("curl", 100), headroom: num("headroom", 0.16), footroom: num("footroom", 0.12),
      ease: num("ease", 7),
      cut: num("cut", 0), // the section's slanted bottom edge, as a share of the width: the cards keep clear of it
    };

    // Build the cards. Bent, a card is a chain of strips; flat, it's one face, so no seam shows along its edges.
    const origin = el("deal__origin");
    origin.setAttribute("aria-hidden", "true");
    const els = source.map((li) => {
      const content = el("deal-card");
      content.innerHTML = `<div class="deal-card__in">${li.innerHTML}</div>`;
      const card = el("deal-el");
      const strips = el("deal-fill deal-3d");
      strips.append(strip(content, 1, 0), strip(content, -1, 0));
      const flat = el("deal-fill deal-flat");
      flat.appendChild(face(content));
      card.append(strips, flat);
      origin.appendChild(card);
      // The layers that change while a card flies get their values written straight onto them. Setting a variable
      // on the card instead restyled every copy of its face (13 of them) on every frame.
      const all = (q) => [...card.querySelectorAll(q)];
      card._parts = { right: all(".deal-strip").filter((x) => x._bend > 0), left: all(".deal-strip").filter((x) => x._bend < 0),
        shade: all(".deal-shade"), edgeR: all(".deal-edge-r"), edgeL: all(".deal-edge-l"), lit: all(".deal-lit") };
      return card;
    });
    const light = el("deal__light");
    light.setAttribute("aria-hidden", "true");
    pane.append(light, origin);
    // The scroll values go on the few elements that read them, not on the pane: a variable set on the pane would
    // restyle every strip of every card on every frame.
    const title = sec.querySelector(".deal__title h2");
    const bloom = sec.querySelector(".deal__bloom");
    sec.classList.add("is-ready");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = els.length;
    let raf = 0, then = performance.now(), P = -1, W = 0, H = 0;
    let size = { w: 0, h: 0 }, grid = [], overflow = 0, side = [], box = { x: 0, y: 0, w: 0, h: 0 };
    const glow = { x: 0, y: 0, tx: 0, ty: 0 };

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      // Phones get one column at full width; when that's taller than the screen the section grows and the stack
      // scrolls up as the cards land, so every card is seen arriving.
      const phone = W < 640;
      const aspect = phone ? opt.phoneAspect : opt.aspect;
      const cols = phone ? 1 : Math.min(W < 980 ? Math.min(2, opt.columns) : opt.columns, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 12 : Math.min(22, Math.max(12, W * 0.014));
      const availW = Math.min(W * 0.9, 1100);
      const availH = H * (1 - opt.headroom - opt.footroom) - W * opt.cut;
      const w = phone
        ? Math.min(availW, 520)
        : Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows / aspect);
      size = { w, h: w * aspect };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * opt.headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      // Cards in the left half of the grid rise from the lower left corner, the rest from the lower right; in one
      // column they take turns.
      side = els.map((_, i) => (cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1));
      grid = els.map((_, i) => ({
        x: -totalW / 2 + (i % cols) * (w + gap) + w / 2,
        y: top + Math.floor(i / cols) * (size.h + gap) + size.h / 2,
      }));
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach((c) => {
        c.style.width = `${w}px`;
        c.style.height = `${size.h}px`;
        c.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
      sec.style.height = reduced || collapsed ? "100svh" : `calc(${opt.length} * 100svh + ${Math.round(overflow * 1.6)}px)`;
    };

    let running = false, visible = true, collapsed = false, idle = 0;
    const frame = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const rect = sec.getBoundingClientRect();
      const target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
      // Only forwards: scrolling back up from below leaves the cards where they landed (no reverse deal).
      // The deal starts over once you have gone back above the section (see the observer below).
      P = P < 0 ? target : Math.max(P, P + (target - P) * (1 - Math.exp(-dt * opt.ease)));
      if (title) put(title, "--p", P.toFixed(3));

      // One card after another: each starts STEP after the last and takes FLIGHT to land.
      // Each flight is long and the next starts well before it ends, so two cards are usually in the air.
      const START = 0.04;
      const FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.32) : 0.76;
      const STEP = FLIGHT * 0.32;
      const pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
      const pan = overflow * smooth(pt);

      let landed = 0;
      els.forEach((c, i) => {
        const g = { x: grid[i].x, y: grid[i].y - pan };
        const s = side[i];
        const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
        const t = clamp(run);
        // Rising from below its own corner, almost straight up into the cell, fast then settling.
        const e = 1 - (1 - t) ** 1.45;
        const u = 1 - e;
        const from = { x: g.x + s * W * 0.2, y: H / 2 + size.h * 0.75 + H * 0.08 };
        const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
        const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
        const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
        const z = Math.sin(Math.PI * t) * 140;
        // It comes in nearly edge on and steeply turned, and untwists a little more slowly than it rises.
        const v = (1 - t) ** 1.5;
        const rx = 28 * v;
        const ry = -s * 62 * v ** 1.3;
        const rz = -s * 58 * v ** 1.2;
        // Not yet dealt: nothing to draw, so nothing to write.
        if (t <= 0) { put(c, "visibility", "hidden"); return; }
        put(c, "visibility", "visible");
        if (t >= 0.985 && !c.classList.contains("on")) c.classList.add("on"); // landed: play its small UI moment once
        put(c, "transform", `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`);

        // Curled on its inner edge, bending away like a sheet caught by the wind, until it's down.
        const bend = reduced ? 0 : opt.curl * (1 - t) ** 1.2;
        const inner = bend / HALF;
        const outer = (bend * 0.08) / HALF;
        const flat = bend < 0.25;
        put(c.children[0], "visibility", flat ? "hidden" : "");
        put(c.children[1], "visibility", flat ? "" : "hidden");
        // Once flat, the strips are hidden, so their angles needn't follow.
        const parts = c._parts;
        const all = (list, prop, val) => { for (const node of list) put(node, prop, val); };
        if (!flat) {
          const r = s < 0 ? inner : outer, l = s < 0 ? outer : inner;
          for (const st of parts.right) put(st, "transform", `rotateY(${(r * st._bend).toFixed(2)}deg)`);
          for (const st of parts.left) put(st, "transform", `rotateY(${(l * st._bend).toFixed(2)}deg)`);
        }
        const facing = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
        all(parts.shade, "opacity", (0.35 * (1 - facing * facing)).toFixed(2));
        const edge = Math.min(0.32, bend / 320).toFixed(2);
        all(parts.edgeR, "opacity", s < 0 ? edge : "0");
        all(parts.edgeL, "opacity", s < 0 ? "0" : edge);
        // Filled with the light in flight, draining back to plain about as the next card lands.
        all(parts.lit, "opacity", (reduced ? 0 : smooth(clamp(t / 0.3)) * (1 - smooth(clamp((run - 0.95) / 0.4)))).toFixed(2));
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      const form = landed.toFixed(3);
      if (bloom) put(bloom, "--form", form);
      put(light, "opacity", form);

      // The light behind the grid follows the pointer, and rests in the middle when the pointer is away.
      const k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      // moved with transform only: the gradient itself is painted once and never repainted
      put(light, "transform", `translate3d(${glow.x.toFixed(0)}px, ${glow.y.toFixed(0)}px, 0)`);

      // Rest once the scroll has eased in and the light has caught up, or when off screen.
      const moving = target - P > 1e-4 || Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    }, { rootMargin: "100px" }).observe(sec);
    // Back up above the cards (at the very top, or with only the empty strip above the grid on screen):
    // the next time down, they are dealt again.
    const rearm = () => {
      if (P > 0 && (scrollY < 2 || sec.getBoundingClientRect().top > innerHeight * (1 - opt.headroom + 0.01))) {
        P = -1;
        els.forEach((c) => c.classList.remove("on"));
        if (collapsed) { collapsed = false; layout(); } // grows below the screen, so nothing on screen moves
        wake();
      }
    };
    // Once you've scrolled past the dealt cards, the section's long pinned stretch is folded down to one screen,
    // so scrolling back up passes the cards like any other section instead of holding on them. It's done when the
    // scroll comes to rest with the section fully above the screen, and the page is shifted by the same amount,
    // so nothing on screen moves.
    const collapse = () => {
      if (collapsed || reduced || P < 0) return;
      if (sec.getBoundingClientRect().bottom > 0) return;
      const before = sec.offsetHeight;
      collapsed = true;
      P = 1;
      layout();
      const d = before - sec.offsetHeight;
      if (d > 0) scrollTo({ top: scrollY - d, behavior: "instant" });
    };
    addEventListener("scroll", () => {
      rearm();
      wake();
      clearTimeout(idle);
      idle = setTimeout(collapse, 140);
    }, { passive: true });
    layout();
    new ResizeObserver(() => { layout(); wake(); }).observe(pane);

    const onLeave = () => { glow.tx = 0; glow.ty = box.y + box.h / 2; wake(); };
    pane.addEventListener("pointermove", (e) => {
      const b = pane.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2;
      glow.ty = e.clientY - b.top - b.height / 2;
      wake();
    });
    pane.addEventListener("pointerleave", onLeave);
    onLeave();
  }

  document.querySelectorAll("[data-deal]").forEach(mount);
})();
