// Page-level wiring: the hero words, LeetCode count, altimeter nav, top bar, phone menu and the "/" shortcut.
(function () {
  const S = window.SITE;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- headline words call the particles into a shape ---------- */
  const words = [...document.querySelectorAll("#hero-title [data-form]")];
  let tour = [], release = 0;
  const flow = () => window.HeroFlow;
  function show(word) {
    clearTimeout(release);
    words.forEach((w) => w.classList.toggle("on", w === word));
    flow()?.form(word ? word.dataset.form : null);
  }
  const stopTour = () => { tour.forEach(clearTimeout); tour = []; };
  words.forEach((w) => {
    const on = () => { stopTour(); show(w); };
    const off = () => { clearTimeout(release); release = setTimeout(() => show(null), 900); };
    w.addEventListener("pointerenter", on);
    w.addEventListener("focus", on);
    w.addEventListener("pointerleave", off);
    w.addEventListener("blur", off);
  });
  // opening sequence: burst, current, then each word once. Any touch of the words ends it.
  if (!reduced && flow()) {
    words.forEach((w, i) => tour.push(setTimeout(() => show(w), 2600 + i * 4600)));
    tour.push(setTimeout(() => show(null), 2600 + words.length * 4600 + 1500));
  } else if (reduced) show(words.at(-1));

  // LeetCode readout: show the saved numbers, then swap in the live count if it loads
  const C = 2 * Math.PI * 18;
  const lcTotal = document.getElementById("lc-total");
  let shown = 0;
  function renderLC({ easy, medium, hard }) {
    const total = easy + medium + hard;
    if (!total) return;
    document.getElementById("lc-split").textContent = `${easy} easy, ${medium} medium, ${hard} hard`;
    document.getElementById("lc").setAttribute("aria-label", `${total} LeetCode problems solved: ${easy} easy, ${medium} medium, ${hard} hard. Opens my LeetCode profile.`);
    let offset = 0;
    [["easy", easy], ["medium", medium], ["hard", hard]].forEach(([k, n]) => {
      const len = Math.max(0, (n / total) * C - (n ? 1.5 : 0)); // small gap between segments
      const arc = document.querySelector(".lc-" + k);
      arc.style.strokeDasharray = `${len} ${C}`;
      arc.style.strokeDashoffset = -offset;
      offset += (n / total) * C;
    });
    const from = shown, t0 = performance.now(), dur = reduced ? 0 : 1100;
    shown = total;
    (function step(now) {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      lcTotal.textContent = Math.round(from + (total - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  const lc = S.leetcode;
  renderLC(lc.fallback);
  const sources = [
    `https://leetcode-api-faisalshohag.vercel.app/${lc.username}`,
    `https://alfa-leetcode-api.onrender.com/${lc.username}/solved`,
  ];
  (async () => {
    for (const url of sources) {
      try {
        const ctrl = new AbortController();
        setTimeout(() => ctrl.abort(), 8000);
        const d = await (await fetch(url, { signal: ctrl.signal })).json();
        if (Number.isFinite(d.easySolved)) {
          const live = { easy: d.easySolved, medium: d.mediumSolved, hard: d.hardSolved };
          renderLC(live);
          return;
        }
      } catch {}
    }
  })();

  // altimeter: page scroll mapped from Everest's summit down to sea level
  const links = [...document.querySelectorAll(".altimeter a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
  const topbar = document.querySelector(".topbar");
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    topbar.classList.toggle("scrolled", y > innerHeight * 0.6);
    let active = 0;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
    if (y >= max - 4) active = sections.length - 1;
    links.forEach((a, i) => a.classList.toggle("active", i === active));
    const mid = document.elementsFromPoint(innerWidth - 24, innerHeight / 2).some((n) => n.id === "hire");
    links[0].closest("nav").classList.toggle("on-light", mid);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- phone menu ---------- */
  const menuBtn = document.getElementById("menu-btn");
  const setMenu = (open) => {
    document.documentElement.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Close" : "Menu";
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); } });
  window.TopNav = { close: () => setMenu(false) };

  // "/" anywhere focuses the terminal
  addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    window.Shell.focus();
  });
})();
