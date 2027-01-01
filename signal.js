/* The hero signal: findings travel into the redesign, decisions come out.
   Plays once when it is first on screen; the Replay button runs it again.
   Under prefers-reduced-motion it goes straight to the resolved state. */
{
  const body = document.getElementById('sig');
  if (body) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = body.querySelector('svg');
    const finds = [...body.querySelectorAll('.f')];
    const decs = [...body.querySelectorAll('.d')];
    const node = document.getElementById('node');
    const count = document.getElementById('count');
    const replay = document.getElementById('replay');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = matchMedia('(max-width: 760px)');

    /* cubic-bezier(.165,.84,.44,1) is ease-out-quart */
    const ease = (t) => 1 - (1 - t) ** 4;
    const TRAIL = [0, 50, 100];         /* ms behind the head dot */
    const SIZES = [3, 2.2, 1.5];
    const ALPHA = [1, 0.5, 0.22];

    let wires = { in: [], out: [] };
    let dots = { in: [], out: [] };
    let raf = 0;
    let running = false;

    const box = (el) => {
      const a = el.getBoundingClientRect();
      const b = body.getBoundingClientRect();
      return { l: a.left - b.left, r: a.right - b.left, t: a.top - b.top, b: a.bottom - b.top,
               x: (a.left + a.right) / 2 - b.left, y: (a.top + a.bottom) / 2 - b.top };
    };
    const curve = (x1, y1, x2, y2) => {
      const k = (x2 - x1) * 0.55;
      return `M${x1},${y1} C${x1 + k},${y1} ${x2 - k},${y2} ${x2},${y2}`;
    };
    const make = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      svg.appendChild(el);
      return el;
    };

    function draw() {
      const w = body.clientWidth;
      const h = body.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.textContent = '';
      let din;
      let dout;
      if (narrow.matches) {
        /* phones: one vertical rail through the markers */
        const x = box(finds[0].querySelector('.dot')).x;
        const ny = box(node.querySelector('.nmk')).y;
        const fy = finds.map((f) => box(f.querySelector('.dot')).y);
        const dy = decs.map((d) => box(d.querySelector('.mk')).y);
        make('path', { d: `M${x},${fy[0]} L${x},${ny}`, class: 'wire' });
        make('path', { d: `M${x},${ny} L${x},${dy[dy.length - 1]}`, class: 'wire o' });
        din = fy.map((y) => make('path', { d: `M${x},${y} L${x},${ny}`, class: 'ghost' }));
        dout = dy.map((y) => make('path', { d: `M${x},${ny} L${x},${y}`, class: 'ghost' }));
      } else {
        const n = box(node.querySelector('.nimg'));
        din = finds.map((f) => { const r = box(f); return make('path', { d: curve(r.r, r.y, n.l, n.y), class: 'wire' }); });
        dout = decs.map((d) => { const r = box(d); return make('path', { d: curve(n.r, n.y, r.l, r.y), class: 'wire o' }); });
      }
      wires = { in: din, out: dout };
      const trail = (cls) => TRAIL.map((_, k) => make('circle', { r: SIZES[k], class: cls, opacity: 0 }));
      dots = { in: din.map(() => trail('sig-dot')), out: dout.map(() => trail('sig-dot o')) };
      amb.length = 0;   /* the svg was cleared, so drop any drifting signals */
    }

    /* Between waves a quiet trickle keeps flowing: one faint signal at a time drifts
       from a finding into the redesign and, now and then, on to a decision. */
    const amb = [];
    let ambRaf = 0;
    let visible = false;
    const drift = (t) => 0.5 - Math.cos(Math.PI * t) / 2;   /* ease-in-out: a steady flow */
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    function emit(path, cls, d, onward) {
      amb.push({ p: path, len: path.getTotalLength(), t0: performance.now(), d, onward,
                 c: make('circle', { r: 2, class: cls, opacity: 0 }) });
      if (!ambRaf) ambRaf = requestAnimationFrame(ambFrame);
    }
    function ambFrame(now) {
      for (let k = amb.length - 1; k >= 0; k--) {
        const a = amb[k];
        const lt = (now - a.t0) / a.d;
        if (lt >= 1) {
          a.c.remove();
          amb.splice(k, 1);
          if (a.onward && !running && Math.random() < 0.55) emit(pick(wires.out), 'sig-dot o', 1500, false);
          continue;
        }
        const pt = a.p.getPointAtLength(drift(lt) * a.len);
        const fade = Math.min(1, lt / 0.12, (1 - lt) / 0.12);
        a.c.setAttribute('cx', pt.x.toFixed(1));
        a.c.setAttribute('cy', pt.y.toFixed(1));
        a.c.setAttribute('opacity', (0.55 * fade).toFixed(2));
      }
      ambRaf = amb.length ? requestAnimationFrame(ambFrame) : 0;
    }
    function clearAmb() {
      for (const a of amb) a.c.remove();
      amb.length = 0;
    }
    function idle() {
      if (!running && visible && !document.hidden && wires.in.length) emit(pick(wires.in), 'sig-dot', 2000, true);
      setTimeout(idle, 900 + Math.random() * 900);
    }

    function settle() {
      cancelAnimationFrame(raf);
      running = false;
      for (const set of [...dots.in, ...dots.out]) for (const c of set) c.setAttribute('opacity', 0);
      for (const d of decs) d.classList.add('on');
      count.textContent = 'Redesign';
      node.classList.remove('hit');
    }

    function reset() {
      for (const d of decs) d.classList.remove('on');
      count.textContent = 'Redesign';
    }

    const flash = (el) => {
      el.classList.add('hit');
      setTimeout(() => el.classList.remove('hit'), 120);
    };

    function play() {
      cancelAnimationFrame(raf);
      draw();
      if (still.matches) { settle(); return; }
      clearAmb();
      reset();
      running = true;
      const jobs = [];
      const GAP_IN = 140;
      const DUR_IN = 950;
      finds.forEach((f, i) => {
        jobs.push({ p: wires.in[i], c: dots.in[i], s: i * GAP_IN, d: DUR_IN,
          start: () => flash(f),
          end: () => { flash(node); count.textContent = `${i + 1} of ${finds.length} in`; } });
      });
      const t2 = (finds.length - 1) * GAP_IN + DUR_IN + 160;
      decs.forEach((d, j) => {
        jobs.push({ p: wires.out[j], c: dots.out[j], s: t2 + j * 180, d: 800,
          start: () => { if (j === 0) count.textContent = 'Redesign'; },
          end: () => d.classList.add('on') });
      });
      for (const j of jobs) j.len = j.p.getTotalLength();
      const last = Math.max(...jobs.map((j) => j.s + j.d)) + TRAIL[TRAIL.length - 1];
      const t0 = performance.now();

      const frame = (now) => {
        const t = now - t0;
        for (const j of jobs) {
          if (!j.started && t >= j.s) { j.started = true; j.start(); }
          if (!j.ended && t >= j.s + j.d) { j.ended = true; j.end(); }
          j.c.forEach((dot, k) => {
            const lt = (t - j.s - TRAIL[k]) / j.d;
            if (lt <= 0 || lt >= 1) { dot.setAttribute('opacity', 0); return; }
            const pt = j.p.getPointAtLength(ease(lt) * j.len);
            const fade = lt > 0.9 ? (1 - lt) / 0.1 : 1;
            dot.setAttribute('cx', pt.x.toFixed(1));
            dot.setAttribute('cy', pt.y.toFixed(1));
            dot.setAttribute('opacity', (ALPHA[k] * fade).toFixed(2));
          });
        }
        if (t < last) raf = requestAnimationFrame(frame);
        else settle();
      };
      raf = requestAnimationFrame(frame);
    }

    replay.addEventListener('click', play);

    /* Redraw the wires when the layout changes; finish any wave in flight. */
    let lastW = 0;
    const sizeObserver = new ResizeObserver(() => {
      if (body.clientWidth === lastW) return;
      lastW = body.clientWidth;
      if (running) settle();
      draw();
    });

    const start = () => {
      draw();
      sizeObserver.observe(body);
      if (still.matches) { settle(); return; }
      /* Play the full wave once, the first time the panel is on screen,
         after the opening fade has settled. Then the trickle takes over. */
      let played = false;
      const viewObserver = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !played) { played = true; setTimeout(play, 700); }
      }, { threshold: 0.35 });
      viewObserver.observe(body);
      setTimeout(idle, 3600);
    };

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start, start);
    else start();
  }
}
