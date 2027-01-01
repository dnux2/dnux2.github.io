/* Shared behaviour: projects workbench, copy buttons, case-study contents. */
{
  /* Code panels: a long line wraps under its own indentation instead of running off the edge.
     The leading spaces become a left inset, so the text itself is unchanged. */
  for (const line of document.querySelectorAll('.ide .cl')) {
    const first = line.firstChild;
    let ind = 0;
    if (first && first.nodeType === 3) {
      const m = first.nodeValue.match(/^ */);
      ind = m ? m[0].length : 0;
      first.nodeValue = first.nodeValue.slice(ind);
    }
    const body = document.createElement('span');
    body.className = 'lc';
    body.style.setProperty('--i', ind);
    while (line.firstChild) body.appendChild(line.firstChild);
    line.appendChild(body);
  }
  /* a break chance after each "(" so a long call wraps at the bracket, not mid-name (<wbr> is not copied) */
  for (const body of document.querySelectorAll('.ide .lc')) {
    const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walk.nextNode())) if (n.nodeValue.includes('(')) nodes.push(n);
    for (const t of nodes) {
      const parts = t.nodeValue.split(/(?<=\()/);
      if (parts.length < 2) continue;
      const frag = document.createDocumentFragment();
      parts.forEach((p, k) => { if (k) frag.appendChild(document.createElement('wbr')); frag.appendChild(document.createTextNode(p)); });
      t.replaceWith(frag);
    }
  }
}
{
  /* Projects workbench: real tabs. Click or use the arrow keys; Home and End jump to the ends.
     Links elsewhere on the page (the hero tiles, #p-… addresses) pick the matching project. */
  const wb = document.getElementById('wb');
  if (wb) {
    const tabs = [...wb.querySelectorAll('[role="tab"]')];
    const show = (tab, focus) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      }
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        show(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    const pick = (id) => {
      const t = tabs.find((x) => x.getAttribute('aria-controls') === id);
      if (t) show(t);
      return t;
    };
    for (const a of document.querySelectorAll('[data-open]')) {
      a.addEventListener('click', (e) => {
        const t = pick(a.dataset.open);
        if (!t) return;
        e.preventDefault();
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (document.documentElement.classList.contains('mo')) {
          /* same landing as the Work link: the projects box under its heading (native smooth scroll) */
          const work = document.getElementById('work'), root = getComputedStyle(document.documentElement);
          const y = work.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(work).scrollMarginTop) || 0) - (parseFloat(root.scrollPaddingTop) || 0);
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        } else wb.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
        t.focus({ preventScroll: true });
      });
    }
    if (location.hash.startsWith('#p-') && pick(location.hash.slice(1))) wb.scrollIntoView({ block: 'center' });
  }

  /* GitHub calendar: on a narrow screen it scrolls sideways; start at today, not a year ago. */
  const ghGrid = document.querySelector('.gh-grid');
  if (ghGrid) ghGrid.scrollLeft = ghGrid.scrollWidth;

  /* GitHub code panel: one tab per file. The open file types out line by line, then the screen it draws
     comes up on the phone. It plays once when it comes on screen; Run again and a new tab replay it.
     Under reduced motion the code and the screen are simply there, and Run again is hidden. */
  const ide = document.getElementById('ide');
  if (ide) {
    const ftabs = [...ide.querySelectorAll('[role="tab"]')];
    const runIde = document.getElementById('ide-run');
    const animate = document.documentElement.classList.contains('mo') && 'IntersectionObserver' in window;
    let seen = false, timer = 0;
    const play = () => {
      if (!animate) return;
      clearTimeout(timer);
      const pane = ide.querySelector('.ide-file:not([hidden])');
      const lines = pane ? pane.querySelectorAll('.cl').length : 0;
      ide.classList.remove('play');
      ide.classList.add('wait');
      void ide.offsetWidth;            /* restart the lines' animation */
      ide.classList.replace('wait', 'play');
      timer = setTimeout(() => ide.classList.remove('play'), lines * 70 + 360);
    };
    const pickFile = (tab, focus) => {
      for (const t of ftabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      }
      if (focus) tab.focus();
      if (seen) play();
    };
    ftabs.forEach((t, i) => {
      t.addEventListener('click', () => pickFile(t));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ftabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        pickFile(ftabs[(to + ftabs.length) % ftabs.length], true);
      });
    });
    if (animate) {
      ide.classList.add('wait');
      runIde.addEventListener('click', play);
      const ideIo = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        seen = true;
        play();
        ideIo.disconnect();
      }, { rootMargin: '0px 0px -30% 0px' });
      ideIo.observe(ide);
    } else {
      runIde.hidden = true;
    }
  }

  /* Copy buttons (email). Clipboard can be refused inside a sandboxed frame. */
  for (const b of document.querySelectorAll('[data-copy]')) {
    const label = b.textContent;
    b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Copied';
      } catch (err) {
        b.textContent = 'Select it to copy';
      }
      setTimeout(() => { b.textContent = label; }, 1800);
    });
  }

  /* Case study: highlight the section in view in the side contents. */
  /* The header's bottom line appears once the page has moved under it. */
  const navBar = document.querySelector('.nav');
  if (navBar) {
    const edge = () => navBar.classList.toggle('up', scrollY > 4);
    addEventListener('scroll', edge, { passive: true });
    edge();
  }

  /* The current section is the last one whose top has passed 35% of the viewport,
     so the figures between sections keep their section lit. */
  const toc = [...document.querySelectorAll('.toc a')];
  if (toc.length) {
    const secs = toc.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    let ticking = false;
    const spy = () => {
      ticking = false;
      const line = innerHeight * 0.35;
      let cur = -1;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) cur = i; });
      toc.forEach((a, i) => {
        a.classList.toggle('on', i === cur);
        if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }

  /* Motion that answers scroll. Skipped entirely when the visitor asks for reduced motion
     (the <head> script then sets .still instead of .mo). Text is never hidden by it. */
  const moving = document.documentElement.classList.contains('mo');
  if (moving && 'IntersectionObserver' in window) {
    /* Document cards, the GitHub calendar and annotated screens play once, when they come into view. */
    const onceObserver = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.classList.add('in');
        onceObserver.unobserve(en.target);
      }
    }, { threshold: 0, rootMargin: '0px 0px -30% 0px' });   /* fires when the top passes 70% of the screen, whatever the height */
    for (const el of document.querySelectorAll('.docs, .gh-cal, .anno')) onceObserver.observe(el);

    /* The tilted page in How I work only drifts while it is on screen. */
    const sheet = document.querySelector('.sheet');
    if (sheet) new IntersectionObserver(([en]) => sheet.classList.toggle('live', en.isIntersecting)).observe(sheet);
  } else {
    for (const el of document.querySelectorAll('.docs, .gh-cal, .anno')) el.classList.add('in');
  }

  /* Case study: the tilted screens straighten as you scroll past them. */
  const stage = document.querySelector('.stage');
  const tilt = stage && stage.querySelector('.tilt');
  if (moving && tilt) {
    let queued = false;
    const tiltUpdate = () => {
      queued = false;
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      tilt.style.setProperty('--p', p.toFixed(3));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tiltUpdate); } }, { passive: true });
    tiltUpdate();
  }
}

/* Live sites open full screen inside the page: the screenshot is the button.
   Close or Escape (the dialog's own) ends it and returns focus to the screenshot. */
{
  const lv = document.getElementById('lv');
  if (lv) {
    const frame = lv.querySelector('iframe'), title = document.getElementById('lv-t');
    let back = null;
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-live]');
      if (!b) return;
      back = b;
      title.textContent = b.dataset.name;
      frame.title = b.dataset.name;
      frame.src = b.dataset.live;
      lv.showModal();
    });
    lv.querySelector('.lv-x').addEventListener('click', () => lv.close());
    lv.addEventListener('close', () => { frame.src = 'about:blank'; if (back && document.contains(back)) back.focus(); });
  }
}

/* About, then into Work. One pinned scene, scrubbed by scroll, no library:
   1. the mark draws in sand and fills, the intro lights up word by word;
   2. the intro steps away and the mark moves to the centre;
   3. the view dives through a gap in the mark, so the page stays dark;
   4. "My projects." slides past with three small projects above and below it, in the same
      frames as Work; clicking one opens it in Work;
   5. the word shrinks and lands as the Work heading, and the project list rises up under it.
   Scrolling is the browser's own.
   With reduced motion none of this runs: the mark and intro simply show. */
/* A+C: no smooth-scroll library. The browser scrolls the page itself, as in C; in-page links use the
   browser's own smooth scroll (html{scroll-behavior:smooth}), which honours each target's scroll-margin-top. */
{ const ab = document.querySelector('.ab');
  if (ab && document.documentElement.classList.contains('mo')) {
    const track = ab.querySelector('.ab-track'), mark = ab.querySelector('.ab-mark'), path = mark.querySelector('path'),
      copy = ab.querySelector('.ab-copy'), lit = ab.querySelector('.ab-lit'), row = ab.querySelector('.pj-row'),
      cards = [...ab.querySelectorAll('.pj-it')], word = ab.querySelector('.pj-w'),
      dock = ab.querySelector('.pj-dock'), dh = dock.querySelector('.pj-dh'), dt = dock.querySelector('.pj-dt'),
      ds = dock.querySelector('.pj-ds'), work = document.getElementById('work'), anchor = ab.querySelector('.ab-anchor');
    const label = lit.textContent.replace(/\s+/g, ' ').trim(); lit.setAttribute('aria-label', label);
    // each line of the intro keeps its own row; words light up one by one across the lines
    const wrapW = t => t.trim().split(' ').map(w => '<span class="w" aria-hidden="true">' + w + '</span>').join(' ');
    const lines = [...lit.querySelectorAll('.ln')];
    lit.innerHTML = lines.length ? lines.map(l => '<span class="ln">' + wrapW(l.textContent) + '</span>').join(' ') : wrapW(label);
    const words = [...lit.querySelectorAll('.w')], cl = v => Math.min(1, Math.max(0, v));
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const GAP = [205, -50];   /* a point in the empty space between the mark's top bowl and its middle stroke */
    const K = 921.6 / 928;    /* the mark's own height inside its 928-unit box: the 3D mark is sized to it */
    let L = null;
    const build = () => {
      mark.style.transform = copy.style.transform = row.style.transform = word.style.transform = 'none';
      const vh = innerHeight, D = Math.max(0, row.scrollWidth - innerWidth);
      /* where the word ends the row, and where the heading text sits: the word shrinks into it */
      row.style.transform = 'translate3d(' + (-D) + 'px,0,0)';
      const wr = word.getBoundingClientRect(), tr = dt.getBoundingClientRect(), br = dh.getBoundingClientRect();
      row.style.transform = 'none';
      const pinTop = track.querySelector('.ab-pin').getBoundingClientRect().top;
      /* A+C: --ng is the room for C's "Pick a project" note between the heading and the box */
      const NG = parseFloat(getComputedStyle(work).getPropertyValue('--ng')) || 0;
      const OV = Math.max(.1 * vh, vh - (br.bottom - pinTop) - 28 - NG);
      /* the projects box takes the rest of the screen under the heading */
      document.documentElement.style.setProperty('--wbh', Math.round(OV - 24) + 'px');
      /* the word lands while Work rises under it, over the same stretch: no empty pause */
      L = { vh, D, LIT: 1.1 * vh, MOVE: .5 * vh, DIVE: .8 * vh, DOCK: OV, HOLD: 0,
        wx: tr.left - wr.left, wy: tr.top - wr.top, ws: tr.height / wr.height };
      L.RS = L.LIT + L.MOVE + L.DIVE * .5;   /* the row comes in while the dive is still going: no empty black */
      /* A+C: the sideways pass covers its distance in half the scroll (it felt slow at one to one) */
      L.SD = D * .5;
      track.style.height = (vh + L.RS + L.SD + L.DOCK + L.HOLD) + 'px';
      work.style.marginTop = (-OV) + 'px';
      work.style.scrollMarginTop = Math.max(0, vh - OV - 84) + 'px';
      L.top = track.getBoundingClientRect().top + scrollY;
      cur = null;
      const r = mark.getBoundingClientRect(), w = r.width, h = r.height;
      const gx = (GAP[0] + 364) / 728 * w, gy = (GAP[1] + 556) / 928 * h;
      mark.style.transformOrigin = gx + 'px ' + gy + 'px';
      const pr = mark.parentElement.closest('.ab-pin').getBoundingClientRect();
      L.dx = innerWidth / 2 - (r.left + gx);
      L.dy = (pr.top + innerHeight / 2 + 32) - (r.top + gy);
      /* first the whole S settles in the middle of the screen; only as it grows does it slide onto the gap */
      L.cx = innerWidth / 2 - (r.left + r.width / 2);
      L.cy = (pr.top + innerHeight / 2 + 32) - (r.top + r.height / 2);
      anchor.style.top = (L.LIT * .85) + 'px';
      /* A+C: the 3D mark (mark3d.js) takes this flat mark's place; it reads where that place is from here */
      window.markRig = { top: L.top, vh, LIT: L.LIT, left: r.left, boxTop: r.top - pr.top, w, h, gx, gy,
        slotX: r.left + w / 2, slotY: r.top - pr.top + h / 2, slotH: h * K };
      tick();
    };
    /* Smooth scrub: the scene follows the scroll position with a short lag (about 0.1 s),
       like a scrubbed timeline, so a coarse wheel or trackpad step glides instead of jumping.
       The loop only reads a cached offset, never the layout, and stops when it has caught up. */
    let cur = null, raf = 0, last = 0;
    const where = () => scrollY - L.top;
    const loop = t => {
      const dt = last ? Math.min(64, t - last) : 16; last = t;
      const target = where();
      if (cur === null || Math.abs(target - cur) > 2.5 * L.vh) cur = target;
      else cur += (target - cur) * (1 - Math.exp(-dt / 60));
      if (Math.abs(target - cur) < .4) cur = target;
      render(cur);
      if (cur !== target) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
    };
    const tick = () => { if (L && !raf) raf = requestAnimationFrame(loop); };
    const render = s => {
      const { vh, D, LIT, MOVE, DIVE } = L, top = -s;
      const pre = cl((vh - top) / vh), a = s / LIT;
      const d = cl(pre * .55 + a * .9);
      path.style.strokeDashoffset = 1 - (1 - (1 - d) * (1 - d));
      path.style.fillOpacity = cl((a - .25) / .25);
      const n = Math.round(cl((a - .05) / .8) * words.length);
      words.forEach((wd, i) => wd.classList.toggle('on', i < n));
      const m = ease(cl((s - LIT) / MOVE));
      copy.style.opacity = 1 - cl(m * 1.6);
      copy.style.transform = 'translate3d(0,' + (-28 * m) + 'px,0)';
      const z = cl((s - LIT - MOVE) / DIVE), sc = 1 + 69 * z * z * z;
      const g = ease(cl(z / .45));
      const tx = (L.cx + (L.dx - L.cx) * g) * m, ty = (L.cy + (L.dy - L.cy) * g) * m;
      mark.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + sc + ')';
      mark.style.opacity = z > .96 ? 0 : 1;
      /* the same move for the 3D mark: its centre and height on screen (before About pins, the pin is still rising) */
      const R = window.markRig;
      if (R) {
        R.s = s; R.gone = z > .96;
        R.cx = R.left + R.gx + (R.w / 2 - R.gx) * sc + tx;
        R.cy = Math.max(0, -s) + R.boxTop + R.gy + (R.h / 2 - R.gy) * sc + ty;
        R.hm = R.h * sc * K;
      }
      const rs = s - LIT - MOVE - DIVE * .3, ro = cl(rs / (DIVE * .25));
      row.style.visibility = rs > 0 ? 'visible' : 'hidden';
      row.style.opacity = ro;
      const p = L.SD ? cl((s - L.RS) / L.SD) : 0;
      const k = ease(cl((s - L.RS - L.SD) / L.DOCK)), done = k > .995;
      word.style.transform = 'translate3d(' + (L.wx * k) + 'px,' + (L.wy * k) + 'px,0) scale(' + (1 + (L.ws - 1) * k) + ')';
      word.style.opacity = done ? 0 : 1;
      dock.style.opacity = k > 0 ? 1 : 0;
      dt.style.opacity = done ? 1 : 0;
      ds.style.opacity = cl((k - .85) / .15);
      row.style.transform = 'translate3d(' + (-D * p) + 'px,0,0)';
      cards.forEach((c, i) => {
        const y0 = i % 2 ? -16 : 16;
        c.style.transform = 'translate3d(' + (-(60 + i * 24) * p) + 'px,' + (y0 - 2 * y0 * p) + 'px,0)';
        c.style.opacity = 1 - cl(k * 1.8);
        c.style.visibility = k > .55 ? 'hidden' : '';
      });
    };
    addEventListener('scroll', tick, { passive: true });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 120); });
    /* content above can change height (images, fonts); keep the cached offset right */
    new ResizeObserver(() => { if (L) { L.top = track.getBoundingClientRect().top + scrollY; tick(); } }).observe(document.body);
    addEventListener('load', build); build();
  } }

/* Section headings light up as they scroll in: each word starts gray and turns to its colour
   (white for the heading, the softer gray for its second half), in reading order, following
   the scroll both ways. With reduced motion the headings simply show. */
{ if (document.documentElement.classList.contains('mo')) {
    const heads = [...document.querySelectorAll('h2.h2.two')];
    const split = el => {
      [...el.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { f.append(part); return; }
            const s = document.createElement('span'); s.className = 'hw'; s.textContent = part; f.append(s);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) split(n);
      });
    };
    const sets = heads.map(h => { split(h); return { h, w: [...h.querySelectorAll('.hw')], n: -1 }; });
    const cl = v => Math.min(1, Math.max(0, v));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      sets.forEach(o => {
        const t = o.h.getBoundingClientRect().top;
        if (t > vh * 1.2 || t < -vh) return;
        const n = Math.round(cl((vh * .88 - t) / (vh * .38)) * o.w.length);
        if (n === o.n) return; o.n = n;
        o.w.forEach((w, i) => w.classList.toggle('on', i < n));
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  } }
