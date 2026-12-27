// The bottom of the page: "Right now", the sea at 0 m, and the off-the-clock tabs below the surface.
(function () {
  const S = window.SITE;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onView = (el, fn, threshold = 0) =>
    new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold }).observe(el);

  /* ---------- right now ---------- */
  const nowGrid = $("#now-grid");
  nowGrid.innerHTML = S.now
    .map((n) => `<div class="now-item"><dt>${esc(n.label)}</dt><dd${n.from ? ` data-from="${n.from}"` : ""}>${esc(n.text)}</dd></div>`)
    .join("");

  /* ---------- off the clock: tabs ---------- */
  const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
  function showTab(id, focus) {
    tabs.forEach((t) => {
      const on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => showTab(t.getAttribute("aria-controls")));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); showTab(tabs[(i + step + tabs.length) % tabs.length].getAttribute("aria-controls"), true); }
    });
  });
  window.OffClock = { show: showTab };

  /* ---------- records ---------- */
  const crate = $("#crate");
  const disc = $("#disc"), discImg = $("#disc-img");
  const turntable = $("#turntable");
  const power = $("#power");
  const embed = $("#np-embed");
  let current = -1;

  crate.innerHTML = S.artists
    .map((a, i) => `<button type="button" class="sleeve" role="option" aria-selected="false" data-i="${i}">
        <span class="sleeve-vinyl" aria-hidden="true"></span>
        <img src="${a.img}" alt="" loading="lazy" />
        <span class="sleeve-name">${esc(a.name)}</span>
      </button>`)
    .join("");
  const sleeves = [...crate.querySelectorAll(".sleeve")];

  function select(i, { scroll = false } = {}) {
    if (i === current) return;
    const a = S.artists[i];
    current = i;
    sleeves.forEach((s, k) => s.setAttribute("aria-selected", k === i));
    if (scroll) {
      // scroll only the crate; scrollIntoView would also shift the clipped room sideways
      const s = sleeves[i];
      crate.scrollTo({ left: s.offsetLeft - (crate.clientWidth - s.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }

    // swap the record: lift it off, change the label, set it back down
    turntable.classList.add("swapping");
    setTimeout(() => {
      discImg.src = a.img;
      turntable.classList.remove("swapping");
    }, reduced ? 0 : 380);

    $("#np-genre").textContent = a.genre;
    $("#np-name").textContent = a.name;
    $("#np-record").textContent = a.record;
    $("#np-year").textContent = `(${a.year})`;
    $("#np-open").href = `https://open.spotify.com/artist/${a.spotify}`;
    document.querySelectorAll('[data-from="artists"]').forEach((d) => (d.textContent = `${a.name}, on repeat`));

    if (embed.firstChild) loadEmbed(); // keep the player in sync if it's already open
  }

  function loadEmbed() {
    const a = S.artists[current];
    embed.innerHTML = `<iframe title="${esc(a.name)} on Spotify" src="https://open.spotify.com/embed/artist/${a.spotify}?theme=0"
      width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
  }

  function setPlaying(on) {
    turntable.classList.toggle("playing", on);
    power.setAttribute("aria-pressed", on);
    power.setAttribute("aria-label", on ? "Stop the record" : "Start the record");
  }

  crate.addEventListener("click", (e) => {
    const s = e.target.closest(".sleeve");
    if (!s) return;
    select(+s.dataset.i);
    setPlaying(true);
  });
  crate.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const n = (current + (e.key === "ArrowRight" ? 1 : -1) + sleeves.length) % sleeves.length;
    select(n, { scroll: true });
    sleeves[n].focus();
  });
  power.addEventListener("click", () => setPlaying(!turntable.classList.contains("playing")));
  $("#np-play").addEventListener("click", () => { loadEmbed(); setPlaying(true); });

  select(0);

  /* ---------- films ---------- */
  const reel = $("#reel");
  if (S.links.letterboxd) { const lb = $("#lb-link"); lb.href = S.links.letterboxd; lb.hidden = false; }

  reel.innerHTML = S.films
    .map((f) => `<li>
        <a class="film" href="https://letterboxd.com/film/${f.slug}/" target="_blank" rel="noopener">
          <span class="poster"><img src="${f.img}" alt="${esc(f.title)} poster" loading="lazy" /><span class="glare"></span></span>
          <span class="stub">
            <span class="stub-title">${esc(f.title)}</span>
            <span class="stub-meta">${f.year}, ${esc(f.director)}</span>
            <span class="stub-run">${f.runtime} min</span>
          </span>
        </a>
      </li>`)
    .join("");

  const films = [...reel.querySelectorAll(".film")];
  function light(film) {
    reel.classList.toggle("hovering", !!film);
    films.forEach((f) => f.classList.toggle("lit", f === film));
  }
  films.forEach((f) => {
    f.addEventListener("pointerenter", () => light(f));
    f.addEventListener("focus", () => light(f));
    f.addEventListener("blur", () => light(null));
    if (!reduced && matchMedia("(hover: hover)").matches) {
      const p = f.querySelector(".poster");
      f.addEventListener("pointermove", (e) => {
        const r = p.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        p.style.transform = `rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 12}deg) translateZ(20px)`;
        p.style.setProperty("--gx", x * 100 + "%");
        p.style.setProperty("--gy", y * 100 + "%");
      });
      f.addEventListener("pointerleave", () => { p.style.transform = ""; });
    }
  });
  reel.addEventListener("pointerleave", () => light(null));

  /* ---------- sea level ---------- */
  const sea = $("#sea");
  if (sea) {
    const c = sea.getContext("2d");
    const host = sea.parentElement;
    let w = 0, h = 0, dpr = 1, vis = false, t = 0;
    const ptr = { x: -999, y: -999, a: 0, on: false };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = host.clientWidth; h = host.clientHeight;
      sea.width = w * dpr; sea.height = h * dpr;
    };
    function draw() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const lines = 22, top = h * 0.5;
      for (let k = 0; k < lines; k++) {
        const depth = k / (lines - 1);
        const base = top + depth * depth * (h - top) * 1.02;
        c.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const dx = x - ptr.x, dy = base - ptr.y;
          const ripple = ptr.a * 18 * Math.exp(-(dx * dx + dy * dy) / 9000) * Math.sin(Math.hypot(dx, dy) / 14 - t * 4);
          const y = base + Math.sin(x * 0.006 + t + k * 0.6) * (4 + depth * 10) + Math.sin(x * 0.017 - t * 1.3 + k) * (2 + depth * 4) + ripple;
          x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.strokeStyle = `rgba(${47 + depth * 40}, ${127 + depth * 30}, ${128 + depth * 20}, ${0.12 + depth * 0.45})`;
        c.lineWidth = 0.8 + depth * 0.8;
        c.stroke();
      }
    }
    function frame() {
      requestAnimationFrame(frame);
      if (!vis) return;
      t += 0.012;
      ptr.a += ((ptr.on ? 1 : 0) - ptr.a) * 0.05;
      draw();
    }
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
      if (reduced) { ptr.a = 1; draw(); }
    });
    host.addEventListener("pointerleave", () => (ptr.on = false));
    addEventListener("resize", () => { size(); draw(); });
    size();
    if (reduced) draw();
    else { onView(host, (v) => (vis = v)); requestAnimationFrame(frame); }
  }
})();
