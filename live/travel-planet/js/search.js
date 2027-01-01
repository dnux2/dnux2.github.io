/* Search: tabs, airport combobox, swap, travellers, validation.
   No booking backend is wired yet; on submit the form builds the query
   and hands it to `window.travelSearch` if one exists. */
(() => {
  const form = document.getElementById("search");
  if (!form) return;

  const AIRPORTS = [
    ["RUH", "Riyadh", "King Khalid Intl, Saudi Arabia"],
    ["JED", "Jeddah", "King Abdulaziz Intl, Saudi Arabia"],
    ["DMM", "Dammam", "King Fahd Intl, Saudi Arabia"],
    ["MED", "Madinah", "Prince Mohammad bin Abdulaziz, Saudi Arabia"],
    ["AHB", "Abha", "Abha Intl, Saudi Arabia"],
    ["DXB", "Dubai", "Dubai Intl, UAE"],
    ["AUH", "Abu Dhabi", "Zayed Intl, UAE"],
    ["DOH", "Doha", "Hamad Intl, Qatar"],
    ["BAH", "Bahrain", "Bahrain Intl"],
    ["KWI", "Kuwait", "Kuwait Intl"],
    ["CAI", "Cairo", "Cairo Intl, Egypt"],
    ["IST", "Istanbul", "Istanbul Airport, Türkiye"],
    ["LHR", "London", "Heathrow, United Kingdom"],
    ["CDG", "Paris", "Charles de Gaulle, France"],
    ["KUL", "Kuala Lumpur", "KLIA, Malaysia"],
    ["BKK", "Bangkok", "Suvarnabhumi, Thailand"],
  ];

  // code or city prefix first, loose matches after
  const rank = ([c, city], q) => (!q || c.toLowerCase().startsWith(q) || city.toLowerCase().startsWith(q) ? 0 : 1);
  const $ = (s, el = form) => el.querySelector(s);
  const $$ = (s, el = form) => [...el.querySelectorAll(s)];
  const status = $(".search__status");
  let tab = "flight";

  /* ---------- tabs ---------- */
  const tabs = $$(".tab");
  const ink = $(".tabs__ink");
  const moveInk = (btn) => {
    ink.style.width = btn.offsetWidth + "px";
    ink.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
    // the body's top edge is left open under the folder tab
    const top = $(".search__top");
    form.style.setProperty("--tab-x", top.offsetLeft + "px");
    form.style.setProperty("--tab-w", top.offsetWidth + "px");
  };
  tabs.forEach((btn, i) => {
    btn.addEventListener("click", () => select(btn));
    btn.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
  function select(btn) {
    tab = btn.dataset.tab;
    tabs.forEach((t) => {
      const on = t === btn;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    moveInk(btn);
    form.classList.toggle("is-hidden-type", tab !== "flight");
    $$(".pane").forEach((p) => {
      const on = p.dataset.pane === tab;
      p.hidden = !on;
      p.classList.toggle("is-active", on);
      if (on && window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.fromTo(p.querySelectorAll(".field, .field__cell.field"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power3.out" });
      }
    });
    setStatus("");
  }
  requestAnimationFrame(() => moveInk($(".tab.is-active")));
  addEventListener("resize", () => moveInk($(".tab.is-active")));
  document.fonts && document.fonts.ready.then(() => moveInk($(".tab.is-active")));

  /* ---------- airport picker: the field shows the choice, a panel below searches ---------- */
  const POPULAR = ["JED", "RUH", "LHR", "MED", "CAI", "DXB"];
  const CITY_ICON = {
    RUH: '<path d="M7 21V3c1.4 3.4 3 5 5 5s3.6-1.6 5-5v18z"/><path d="M10 12.5h4M10 16h4"/>',
    JED: '<path d="M9 21V9l3-6 3 6v12z"/><path d="M9 12.5h6M9 16.5h6"/><path d="M6 21h12"/>',
    MED: '<path d="M4.5 21h15"/><path d="M6 21v-6h12v6"/><path d="M6 15a6 6 0 0 1 12 0"/><path d="M12 9V6.5"/><circle cx="12" cy="5.5" r="1"/><path d="M10 18h.01M12 18h.01M14 18h.01"/>',
    CAI: '<path d="M2.5 20 9 8.5 15.5 20z"/><path d="M13 15.5 16 10l5.5 10h-6"/><path d="M2 20h20"/>',
    LHR: '<rect x="9" y="8" width="6" height="13" rx=".5"/><path d="M9 8l3-5 3 5"/><circle cx="12" cy="12" r="1.8"/><path d="M12 11.2v.8l.6.4"/><path d="M9 16.5h6M7 21h10"/>',
    DXB: '<path d="M12 2v4"/><path d="M10.5 21 11.2 6h1.6l.7 15"/><path d="M8 21l1.8-7M16 21l-1.8-7"/><path d="M6 21h12"/>',
  };
  const DEFAULT_ICON = '<path d="M4 21V9h6v12M10 21V4h6v17M16 21v-8h4v8M3 21h18"/><path d="M12.5 8h1M12.5 11h1M12.5 14h1M6.5 12h1M6.5 15h1"/>';
  const cityIcon = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${CITY_ICON[c] || DEFAULT_ICON}</svg>`;
  const I_FIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
  const closers = new Set(); // every open panel closes when another opens
  const closeAll = (except) => closers.forEach((fn) => fn !== except && fn());
  // desktop: panels open below the whole form, so they never cover "Add return" or Search
  const place = (panel) => {
    panel.style.top = ""; // directly under its own field (CSS), so it reads as part of it
  };
  // never taller than the room left on screen: no page scroll needed to see the whole panel
  const fitPanel = (panel) => {
    panel.style.maxHeight = "";
    const room = innerHeight - panel.getBoundingClientRect().top - 12;
    if (room > 200 && panel.scrollHeight > room) panel.style.maxHeight = `${Math.floor(room)}px`;
  };

  const initCombo = (combo) => {
    const field = $("input", combo);
    const code = $(".field__code", combo);
    const list = $(".combo__list", combo);
    const panel = document.createElement("div");
    panel.className = "combo__panel";
    panel.hidden = true;
    panel.innerHTML = `<label class="combo__search">${I_FIND}<input class="combo__q" type="text" autocomplete="off" spellcheck="false" placeholder="City or airport" aria-label="Search city or airport" aria-controls="${list.id}" aria-autocomplete="list" /></label><p class="combo__head">Popular</p>`;
    list.hidden = false;
    panel.append(list);
    combo.append(panel);
    const q = $(".combo__q", panel), head = $(".combo__head", panel);
    field.readOnly = true;
    field.setAttribute("aria-haspopup", "listbox");
    let items = [], active = -1;

    const render = () => {
      const s = q.value.trim().toLowerCase();
      head.textContent = s ? "Airports" : "Popular";
      items = s
        ? AIRPORTS.filter(([c, city, name]) => c.toLowerCase().startsWith(s) || city.toLowerCase().includes(s) || name.toLowerCase().includes(s)).sort((x, y) => rank(x, s) - rank(y, s)).slice(0, 7)
        : POPULAR.map((c) => AIRPORTS.find((a) => a[0] === c));
      list.innerHTML = items.map(([c, city, name], i) =>
        `<li role="option" id="${list.id}-${i}" aria-selected="${i === active}" data-i="${i}"><span class="combo__ico">${cityIcon(c)}</span><span class="combo__txt"><b>${city} <em>${c}</em></b><small>${name}</small></span></li>`).join("") ||
        `<li class="combo__none" aria-disabled="true"><span class="combo__txt"><b>No airports match</b><small>Try a city or a 3-letter code</small></span></li>`;
      q.setAttribute("aria-activedescendant", active >= 0 ? `${list.id}-${active}` : "");
    };
    const close = (refocus) => {
      if (panel.hidden) return;
      panel.hidden = true;
      combo.classList.remove("is-open");
      field.setAttribute("aria-expanded", "false");
      if (refocus) field.focus();
    };
    const open = (seed = "") => {
      closeAll(close);
      q.value = seed; active = -1; render();
      panel.hidden = false;
      combo.classList.add("is-open");
      place(panel);
      fitPanel(panel);
      field.setAttribute("aria-expanded", "true");
      q.focus();
    };
    closers.add(close);
    const pick = (i) => {
      const a = items[i]; if (!a) return;
      field.value = a[1]; field.dataset.code = a[0]; code.textContent = a[0];
      combo.closest(".field").classList.remove("is-invalid");
      field.dispatchEvent(new Event("change", { bubbles: true }));
      close(true);
    };

    combo.addEventListener("click", (e) => { if (!e.target.closest(".combo__panel") && panel.hidden) open(); });
    field.addEventListener("keydown", (e) => {
      if (["Enter", " ", "ArrowDown"].includes(e.key)) { e.preventDefault(); open(); }
      else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(e.key); }
    });
    q.addEventListener("input", () => { active = -1; render(); });
    q.addEventListener("keydown", (e) => {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        render();
        $(`#${list.id}-${active}`, list)?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") { e.preventDefault(); pick(active >= 0 ? active : 0); }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") close();
    });
    list.addEventListener("mousedown", (e) => {
      const li = e.target.closest("li[data-i]"); if (!li) return;
      e.preventDefault(); pick(+li.dataset.i);
    });
    list.addEventListener("mousemove", (e) => {
      const li = e.target.closest("li[data-i]");
      if (li && +li.dataset.i !== active) { active = +li.dataset.i; $$("li", list).forEach((x) => x.setAttribute("aria-selected", x === li)); }
    });
    document.addEventListener("mousedown", (e) => { if (!panel.hidden && !combo.contains(e.target)) close(); });
  };
  /* ---------- dates: our own calendar; the hidden date inputs keep the values ---------- */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const parse = (v) => new Date(v + "T00:00");
  const today = iso(new Date());
  $$('input[type="date"]').forEach((d) => (d.min = today));
  const initDate = (d) => {
    const label = d.previousElementSibling, cell = d.closest(".field__cell");
    const sync = () => {
      label.textContent = d.value ? parse(d.value).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "Add date";
      label.classList.toggle("is-empty", !d.value);
    };
    d.addEventListener("change", sync);
    d.tabIndex = 0;
    d.setAttribute("aria-haspopup", "dialog");
    cell.addEventListener("click", (e) => { if (e.target.closest(".cal")) return; e.preventDefault(); openCal(d); });
    d.addEventListener("keydown", (e) => {
      if (e.key === "Tab") return;
      e.preventDefault();
      if (["Enter", " ", "ArrowDown"].includes(e.key)) openCal(d);
    });
    sync();
  };
  $$(".date-native").forEach(initDate);
  const depart = $('[name="depart"]'), ret = $('[name="return"]');
  depart.addEventListener("change", () => {
    ret.min = depart.value || today;
    if (ret.value && ret.value <= depart.value) { ret.value = ""; ret.dispatchEvent(new Event("change")); }
  });

  const HIJRI = (() => { try { return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric" }); } catch (_) { return null; } })();
  const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long" });
  const cal = document.createElement("div");
  cal.className = "cal";
  cal.hidden = true;
  cal.setAttribute("role", "dialog");
  cal.setAttribute("aria-label", "Choose a date");
  const chev = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  cal.innerHTML = `
    <div class="cal__head">
      <button type="button" class="cal__nav" data-step="-1" aria-label="Previous month">${chev("M14.5 6 8.5 12l6 6")}</button>
      <p class="cal__title" aria-live="polite"></p>
      <button type="button" class="cal__nav" data-step="1" aria-label="Next month">${chev("M9.5 6l6 6-6 6")}</button>
    </div>
    <div class="cal__week" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
    <div class="cal__grid"></div>
    <div class="cal__foot"><span class="cal__info"></span><button type="button" class="cal__clear">Clear</button></div>`;
  const grid = $(".cal__grid", cal), info = $(".cal__info", cal);
  let calFor = null, view = null, ranged = false, phase = "start", hover = "";

  function openCal(input) {
    closeAll(closeCal);
    calFor = input;
    ranged = trip === "round" && (input === depart || input === ret);
    phase = ranged && input === ret && depart.value ? "end" : "start";
    const base = parse((phase === "end" && ret.value) || input.value || (phase === "end" && depart.value) || input.min || today);
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    const host = input.closest(".field");
    host.append(cal);
    host.classList.add("is-open");
    cal.hidden = false;
    place(cal);
    hover = "";
    renderCal();
    fitPanel(cal);
    grid.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
  }
  function closeCal(refocus) {
    if (cal.hidden) return;
    cal.hidden = true;
    cal.parentElement?.classList.remove("is-open");
    if (refocus && calFor) calFor.focus({ preventScroll: true });
    calFor = null;
  }
  closers.add(closeCal);

  const minFor = () => (ranged && phase === "end" && depart.value ? depart.value : calFor.min || today);
  function renderCal() {
    const y = view.getFullYear(), m = view.getMonth();
    $(".cal__title", cal).innerHTML = `${MONTH.format(view)} <span>${y}</span>`;
    const min = minFor(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    $('[data-step="-1"]', cal).disabled = iso(new Date(y, m, 0)) < (calFor.min || today);
    const a = ranged ? depart.value : calFor.value;
    const b = ranged ? ret.value || (phase === "end" && hover > a ? hover : "") : calFor.value;
    let html = "<span></span>".repeat(first);
    for (let d = 1; d <= days; d++) {
      const date = new Date(y, m, d), v = iso(date);
      const cls = [
        v === today && "is-today",
        a && v === a && "is-start",
        b && v === b && "is-end",
        a && b && a !== b && "has-range",
        a && b && v > a && v < b && "is-in",
      ].filter(Boolean).join(" ");
      const label = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      html += `<button type="button" class="${cls}" data-date="${v}" ${v < min ? "disabled" : ""} aria-label="${label}" aria-pressed="${v === a || v === b}" tabindex="-1"><span>${d}</span>${HIJRI ? `<small>${HIJRI.format(date)}</small>` : ""}</button>`;
    }
    grid.innerHTML = html;
    const focusable = (phase === "end" && grid.querySelector(".is-end")) || grid.querySelector(".is-start") || grid.querySelector(".is-today:not(:disabled)") || grid.querySelector("button:not(:disabled)");
    if (focusable) focusable.tabIndex = 0;
    if (ranged) {
      const n = depart.value && ret.value ? Math.round((parse(ret.value) - parse(depart.value)) / 864e5) : 0;
      info.textContent = n ? `${n} night${n > 1 ? "s" : ""}` : phase === "end" ? "Pick your return date" : "Pick your departure date";
    } else info.textContent = calFor.value ? parse(calFor.value).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Pick a date";
    $(".cal__clear", cal).disabled = ranged ? !depart.value && !ret.value : !calFor.value;
  }
  const setVal = (input, v) => { input.value = v; input.dispatchEvent(new Event("change")); input.closest(".field").classList.remove("is-invalid"); };
  function choose(v) {
    if (!ranged) { setVal(calFor, v); return closeCal(true); }
    if (phase === "start" || v <= depart.value) {
      setVal(depart, v);
      if (ret.value && ret.value <= v) setVal(ret, "");
      phase = "end"; hover = "";
      renderCal();
      grid.querySelector(`[data-date="${v}"]`)?.focus({ preventScroll: true });
    } else { setVal(ret, v); closeCal(true); }
  }
  grid.addEventListener("click", (e) => { const b = e.target.closest("button[data-date]"); if (b && !b.disabled) choose(b.dataset.date); });
  grid.addEventListener("mouseover", (e) => {
    const b = e.target.closest("button[data-date]");
    if (!ranged || phase !== "end" || ret.value || !b || b.disabled || b.dataset.date === hover) return;
    hover = b.dataset.date;
    const a = depart.value, on = !!a && hover > a;
    grid.querySelectorAll("button[data-date]").forEach((x) => {
      const v = x.dataset.date;
      x.classList.toggle("is-in", on && v > a && v < hover);
      x.classList.toggle("is-end", on && v === hover);
      x.classList.toggle("has-range", on);
    });
  });
  grid.addEventListener("keydown", (e) => {
    const b = e.target.closest("button[data-date]"); if (!b) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = parse(b.dataset.date); d.setDate(d.getDate() + step);
    if (iso(d) < minFor()) return;
    if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); renderCal(); }
    grid.querySelectorAll("button").forEach((x) => (x.tabIndex = -1));
    const t = grid.querySelector(`[data-date="${iso(d)}"]`); t.tabIndex = 0; t.focus();
  });
  cal.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); closeCal(true); } });
  $$(".cal__nav", cal).forEach((b) => b.addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.step, 1); renderCal(); }));
  $(".cal__clear", cal).addEventListener("click", () => {
    if (ranged) { setVal(ret, ""); setVal(depart, ""); phase = "start"; } else setVal(calFor, "");
    renderCal();
  });
  document.addEventListener("mousedown", (e) => { if (!cal.hidden && !cal.parentElement.contains(e.target)) closeCal(); });

  $$(".combo").forEach(initCombo);

  /* ---------- one way by default; "Add return or multi-city" ---------- */
  const tripBtn = $(".trip-add__btn");
  const legs = $(".legs"), legList = $(".legs__list"), MAX_LEGS = 5;
  let trip = "oneway", legSeq = 0;
  const icon = (d) => `<svg class="field__icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I_UP = '<path d="M2 22h20"/><path d="M6.4 17.4 3 14l2-1 3 1.5L12 12 6 7l2.5-1 7.5 4 3.5-1.8a1.9 1.9 0 0 1 1.7 3.4L7.9 18a1.5 1.5 0 0 1-1.5-.6z"/>';
  const I_DOWN = '<path d="M2 22h20"/><path d="M3.8 9.4 4 5l2 .6 1.5 3 4 1.2L11 3l2.4.8 2.6 8 3.9 1.1a1.9 1.9 0 0 1-1 3.6L4.9 12.7a1.5 1.5 0 0 1-1.1-1.3z"/>';
  const I_CAL = '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';
  const comboCell = (id, label, ico, placeholder) => `
    <div class="field__cell combo">${icon(ico)}
      <span class="field__label" id="lbl-${id}">${label}</span>
      <input autocomplete="off" role="combobox" aria-expanded="false" aria-controls="list-${id}" aria-labelledby="lbl-${id}" placeholder="${placeholder}" data-role="${label.toLowerCase()}" />
      <span class="field__code"></span>
      <ul class="combo__list" id="list-${id}" role="listbox" hidden></ul>
    </div>`;

  // one button, no menu: one way → adds a return; with a return → becomes multi-city
  // (the return turns into flight 2, back the other way); multi-city → adds the next flight
  tripBtn.addEventListener("click", () => {
    if (trip === "oneway") return setTrip("round");
    if (trip === "multi") return addLeg(true);
    const back = ret.value;
    setTrip("multi");
    const row = legList.lastElementChild, [f, t] = $$("input[role=combobox]", row), d = $(".date-native", row);
    const src = $("#from");
    if (src.dataset.code) { t.value = src.value; t.dataset.code = src.dataset.code; $(".field__code", t.closest(".combo")).textContent = src.dataset.code; }
    if (back) { d.value = back; d.dispatchEvent(new Event("change")); }
  });

  function setTrip(mode) {
    trip = mode;
    form.dataset.trip = mode;
    form.classList.toggle("is-oneway", mode !== "round");
    legs.hidden = mode !== "multi";
    $("span", tripBtn).textContent = mode === "oneway" ? "Add return or multi-city" : "Add another flight";
    if (mode !== "round" && ret.value) { ret.value = ""; ret.dispatchEvent(new Event("change")); }
    if (mode === "round") requestAnimationFrame(() => openCal(ret));
    if (mode === "multi" && !legList.children.length) addLeg();
    if (mode !== "multi") legList.innerHTML = "";
    syncLegs();
    setStatus("");
  }
  $("[data-clear-return]").addEventListener("click", () => setTrip("oneway"));

  function addLeg(focus) {
    const n = ++legSeq;
    const row = document.createElement("div");
    row.className = "leg";
    row.innerHTML = `
      <div class="fields">
        <div class="field field--route">${comboCell(`leg${n}-from`, "From", I_UP, "Leaving from")}${comboCell(`leg${n}-to`, "To", I_DOWN, "Where to?")}</div>
        <div class="field field--dates"><label class="field__cell">${icon(I_CAL)}<span class="field__label">Depart</span><span class="field__value" data-date-label>Add date</span><input class="date-native" type="date" /></label></div>
        <div class="field field--leg-x"><button type="button" class="leg__x" aria-label="Remove this flight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span>Remove</span></button></div>
      </div>`;
    // start where the previous flight lands
    const prev = legList.lastElementChild ? $('[data-role="to"]', legList.lastElementChild) : $("#to");
    const from = $('[data-role="from"]', row);
    if (prev.dataset.code) { from.value = prev.value; from.dataset.code = prev.dataset.code; $(".field__code", from.closest(".combo")).textContent = prev.dataset.code; }
    const date = $(".date-native", row);
    date.min = today;
    legList.append(row);
    $$(".combo", row).forEach(initCombo);
    initDate(date);
    $(".leg__x", row).addEventListener("click", () => { row.remove(); legList.children.length ? syncLegs() : setTrip("oneway"); });
    syncLegs();
    if (focus) $('[data-role="to"]', row).focus();
  }
  function syncLegs() {
    tripBtn.hidden = trip === "multi" && legList.children.length >= MAX_LEGS - 1;
  }
  setTrip("oneway");

  /* ---------- swap ---------- */
  $(".swap").addEventListener("click", (e) => {
    const a = $("#from"), b = $("#to");
    const [ca, cb] = [a.closest(".combo").querySelector(".field__code"), b.closest(".combo").querySelector(".field__code")];
    [a.value, b.value] = [b.value, a.value];
    [a.dataset.code, b.dataset.code] = [b.dataset.code || "", a.dataset.code || ""];
    [ca.textContent, cb.textContent] = [cb.textContent, ca.textContent];
    e.currentTarget.classList.toggle("is-spun");
    if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo([a, b], { y: (i) => (i ? -8 : 8), opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
    }
  });

  /* ---------- travellers ---------- */
  const paxBtn = $(".pax-toggle"), pax = $("#pax");
  const counts = { adults: 1, children: 0, infants: 0 };
  const setPax = (open) => {
    if (open) closeAll(closePax);
    pax.hidden = !open;
    paxBtn.setAttribute("aria-expanded", open);
    paxBtn.closest(".field").classList.toggle("is-open", open);
    if (open) {
      place(pax);
      $(".stepper button:not(:disabled)", pax).focus({ preventScroll: true });
      fitPanel(pax);
    }
  };
  const closePax = () => { if (!pax.hidden) setPax(false); };
  closers.add(closePax);
  paxBtn.addEventListener("click", () => setPax(pax.hidden));
  $(".pax__done").addEventListener("click", () => { setPax(false); paxBtn.focus(); });
  pax.addEventListener("keydown", (e) => { if (e.key === "Escape") { setPax(false); paxBtn.focus(); } });
  document.addEventListener("click", (e) => { if (!pax.hidden && !e.target.closest(".field--pax")) setPax(false); });

  const renderPax = () => {
    $$(".stepper").forEach((s) => {
      const k = s.dataset.key, [dec, inc] = $$("button", s);
      $("output", s).textContent = counts[k];
      dec.disabled = counts[k] <= (k === "adults" ? 1 : 0);
      inc.disabled = counts.adults + counts.children >= 9 && k !== "infants" || (k === "infants" && counts.infants >= counts.adults);
    });
    const n = counts.adults + counts.children + counts.infants;
    $("[data-pax-label]").textContent = `${n} traveller${n > 1 ? "s" : ""}`;
    $("[data-cabin-label]").textContent = $('input[name="cabin"]:checked').value;
  };
  $$(".stepper").forEach((s) => {
    const k = s.dataset.key, [dec, inc] = $$("button", s);
    dec.addEventListener("click", () => {
      counts[k]--;
      if (k === "adults" && counts.infants > counts.adults) counts.infants = counts.adults;
      renderPax();
    });
    inc.addEventListener("click", () => { counts[k]++; renderPax(); });
  });
  $$('input[name="cabin"]').forEach((r) => r.addEventListener("change", renderPax));
  renderPax();

  /* saved travellers: pick who is flying; there are always at least as many adults as people picked */
  const SAVED = [
    { name: "Bassam Alohmmadi", type: "Adult" },
    { name: "Ali AlRoainy", type: "Adult" },
    { name: "Bannder Rafah", type: "Adult" },
    { name: "Sameer Ragab", type: "Adult" },
  ];
  const picked = new Set();
  const people = $(".pax__people"), find = $(".pax__find input");
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const renderPeople = () => {
    const q = find.value.trim().toLowerCase();
    const rows = SAVED.map((p, i) => ({ ...p, i })).filter((p) => !q || p.name.toLowerCase().includes(q));
    people.innerHTML = rows.map((p) => `
      <li class="person${picked.has(p.i) ? " is-picked" : ""}">
        <input class="person__check" type="checkbox" id="person-${p.i}" data-i="${p.i}" ${picked.has(p.i) ? "checked" : ""} />
        <label class="person__main" for="person-${p.i}"><span class="person__av" aria-hidden="true">${initials(p.name)}</span><span class="person__name"><b>${p.name}</b><small>${p.type}</small></span></label>
        <button type="button" class="person__more" aria-label="More options for ${p.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg></button>
        <label class="person__tick" for="person-${p.i}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.5 12.5l3.5 3.5 7.5-8"/></svg></label>
      </li>`).join("") || `<li class="person person--none">No saved traveller matches</li>`;
  };
  people.addEventListener("change", (e) => {
    const c = e.target.closest(".person__check"); if (!c) return;
    c.checked ? picked.add(+c.dataset.i) : picked.delete(+c.dataset.i);
    c.closest(".person").classList.toggle("is-picked", c.checked);
    if (picked.size > counts.adults) { counts.adults = Math.min(picked.size, 9 - counts.children); renderPax(); }
  });
  find.addEventListener("input", renderPeople);
  renderPeople();

  /* ---------- submit ---------- */
  function setStatus(html, error) {
    status.innerHTML = html;
    status.classList.toggle("is-error", !!error);
  }
  const fmt = (v) => v ? new Date(v + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    $$(".field.is-invalid").forEach((f) => f.classList.remove("is-invalid"));
    const bad = [];
    let query;

    if (tab === "flight") {
      const from = $("#from"), to = $("#to");
      if (!from.dataset.code) bad.push(from.closest(".field"));
      if (!to.dataset.code) bad.push(to.closest(".field"));
      if (from.dataset.code && from.dataset.code === to.dataset.code) bad.push(to.closest(".field"));
      if (!depart.value) bad.push(depart.closest(".field"));
      if (trip === "round" && !ret.value) bad.push(ret.closest(".field"));
      const extra = trip === "multi" ? [...legList.children].map((r) => {
        const [f, t] = $$("input[role=combobox]", r), d = $(".date-native", r);
        if (!f.dataset.code) bad.push(f.closest(".field"));
        if (!t.dataset.code || t.dataset.code === f.dataset.code) bad.push(t.closest(".field"));
        if (!d.value) bad.push(d.closest(".field"));
        return { from: f.dataset.code, to: t.dataset.code, date: d.value };
      }) : [];
      // each flight on or after the one before it
      extra.reduce((prev, leg, i) => { if (leg.date && prev && leg.date < prev) bad.push($$(".date-native", legList)[i].closest(".field")); return leg.date || prev; }, depart.value);
      query = { type: "flight", trip, from: from.dataset.code, to: to.dataset.code, depart: depart.value, return: trip === "round" ? ret.value : null, legs: trip === "multi" ? [{ from: from.dataset.code, to: to.dataset.code, date: depart.value }, ...extra] : null, ...counts, cabin: $('input[name="cabin"]:checked').value };
      if (!bad.length) {
        const n = counts.adults + counts.children + counts.infants;
        const route = query.legs ? query.legs.map((l) => `${l.from} → ${l.to}`).join(", ") : `${query.from} → ${query.to}`;
        setStatus(`Searching <b>${route}</b> · ${fmt(query.depart)}${query.return ? " – " + fmt(query.return) : ""} · ${n} traveller${n > 1 ? "s" : ""}, ${query.cabin}. Fares outside your policy will be marked for approval.`);
      }
    } else {
      const pane = $(`[data-pane="${tab}"]`);
      $$("input", pane).forEach((i) => { if (!i.value) bad.push(i.closest(".field") || i.closest(".field__cell")); });
      query = Object.fromEntries(new FormData(form).entries());
      query.type = tab;
      if (!bad.length) setStatus(`Looking up <b>${tab === "extra" ? query.service : tab === "hotel" ? "hotels in " + query.city : "cars at " + query.pickup}</b>. Your request goes to your approver before anything is charged.`);
    }

    if (bad.length) {
      [...new Set(bad)].forEach((f) => { f.classList.remove("is-invalid"); void f.offsetWidth; f.classList.add("is-invalid"); });
      setStatus("Please fill in the highlighted fields.", true);
      bad[0].querySelector("input, select")?.focus();
      return;
    }

    const go = $(".search__go");
    go.classList.remove("is-flying"); void go.offsetWidth; go.classList.add("is-flying");
    setTimeout(() => go.classList.remove("is-flying"), 1200);
    if (typeof window.travelSearch === "function") window.travelSearch(query);
  });
})();

/* airport inputs are as wide as their text, so the code (RUH) sits right after the city name */
(() => {
  const ctx = document.createElement("canvas").getContext("2d");
  const fit = (el) => {
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const text = el.value || el.placeholder || "";
    el.style.width = Math.ceil(ctx.measureText(text).width + 4) + "px";
  };
  const fitAll = () => document.querySelectorAll('.search .field--od .field__cell > input, .search .field--route .field__cell > input').forEach(fit);
  let raf = 0;
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitAll); };
  ["input", "change", "click", "keyup", "focusout"].forEach((t) => document.addEventListener(t, later, true));
  addEventListener("resize", later);
  document.fonts && document.fonts.ready.then(fitAll);
  fitAll();
})();
