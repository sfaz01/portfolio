// "Sketch your site": type a business name, pick a kind and a look, and a small homepage is drawn
// for it in a browser and a phone. Any element with [data-sketch] becomes one.
//
// Personal links for outreach: work/?for=Crumb%20Bakery&kind=cafe&look=2
//   for  = business name (up to 40 characters)
//   kind = cafe | restaurant | gym | salon | clinic | shop | other
//   look = 1 | 2 | 3
(function () {
  const hosts = document.querySelectorAll("[data-sketch]");
  if (!hosts.length) return;
  const MAX = 40, FALLBACK = "Crumb Bakery";
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, MAX);

  /* ---------- drawings, coloured by the current look ---------- */
  // a = main accent, b = second accent, k = ink, g = background, s = surface
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const svg = (inner, box = "0 0 400 400") => `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
  const ART = {
    cafe: () => svg(`
      <circle cx="205" cy="190" r="168" class="s"/><circle cx="205" cy="190" r="122" class="a"/>
      <rect x="286" y="96" width="92" height="34" rx="17" class="g" transform="rotate(-38 332 113)"/>
      <circle cx="205" cy="190" r="92" class="g"/><circle cx="205" cy="190" r="77" class="k"/>
      <g class="g">${range(4, (i) => `<path d="M205 ${244 - i * 26}c-${46 - i * 9}-${20 - i * 2}-${52 - i * 10}-${50 - i * 6}-${22 - i * 4}-${54 - i * 6} 10-2 18 6 22 16 4-10 12-18 22-16 30 ${4 + i} ${24 - i * 4} ${34 - i * 4}-${22 - i * 4} ${54 - i * 6}z" opacity="${1 - i * 0.06}" transform="translate(0 ${-i * 3})"/>`)}</g>
      <g transform="translate(286 300) rotate(-24)">${range(7, (i) => { const t = (i - 3) / 3, r = 34 - Math.abs(t) * 20; return `<ellipse cx="${t * 82}" cy="${t * t * 34}" rx="${19}" ry="${r}" class="b" transform="rotate(${t * 34} ${t * 82} ${t * t * 34})"/><path d="M${t * 82 - 9} ${t * t * 34 - r * 0.6}q9 ${r * 0.6} 0 ${r * 1.2}" class="line-k" transform="rotate(${t * 34} ${t * 82} ${t * t * 34})"/>`; })}</g>
      <circle cx="72" cy="330" r="7" class="b"/><circle cx="98" cy="352" r="5" class="b"/><circle cx="60" cy="358" r="4" class="b"/>`),
    restaurant: () => svg(`
      <g transform="rotate(-8 200 200)"><circle cx="200" cy="200" r="150" class="s"/><circle cx="200" cy="200" r="112" class="g"/>
      <path d="M200 116a84 84 0 0 1 80 58c-30 26-58 6-88 22s-24 44-58 42a84 84 0 0 1 66-122z" class="a"/>
      ${range(5, (i) => `<circle cx="${168 + i * 27}" cy="${246 - (i % 2) * 20 + i * -3}" r="${17 - (i % 3) * 3}" class="b"/><circle cx="${168 + i * 27}" cy="${246 - (i % 2) * 20 + i * -3}" r="${10 - (i % 3) * 2}" class="s"/>`)}
      ${range(3, (i) => `<path d="M${150 + i * 38} ${176 - i * 10}q22-34 48-28-8 32-48 28z" class="b"/>`)}
      <g class="k"><rect x="20" y="70" width="9" height="260" rx="4"/><path d="M8 70h5v56h4V70h5v56h4V70h5v56h4V70h5v68a18 18 0 0 1-32 0z"/><path d="M372 62c22 20 24 86 0 128z"/><rect x="368" y="62" width="9" height="268" rx="4"/></g></g>`),
    gym: () => svg(`
      <rect x="-20" y="188" width="440" height="24" class="k"/>
      ${range(3, (i) => { const c = [292, 196, 118][i], r = [190, 158, 108][i]; return `<circle cx="${c}" cy="200" r="${r}" class="${["k", "a", "b"][i]}"/><circle cx="${c}" cy="200" r="${r * 0.82}" fill="none" class="ring"/><circle cx="${c}" cy="200" r="${r * 0.36}" fill="none" class="ring"/>`; })}
      <circle cx="118" cy="200" r="22" class="g"/><circle cx="118" cy="200" r="9" class="k"/>`),
    salon: () => svg(range(26, (i) => {
      const x = -60 + i * 20, w = 9 + (i % 4) * 3.4;
      return `<path d="M${x} -20c${70 + (i % 3) * 12} 110-${80 - (i % 5) * 8} 170 ${26 + (i % 4) * 6} 260s${40 + (i % 3) * 14} 120 ${-10 + i * 2} 200" fill="none" stroke-width="${w}" stroke-linecap="round" class="${["st-a", "st-b", "st-k", "st-a", "st-s"][i % 5]}"/>`;
    })),
    clinic: () => svg(`
      <path d="M150 20h100a24 24 0 0 1 24 24v82h82a24 24 0 0 1 24 24v100a24 24 0 0 1-24 24h-82v82a24 24 0 0 1-24 24H150a24 24 0 0 1-24-24v-82H44a24 24 0 0 1-24-24V150a24 24 0 0 1 24-24h82V44a24 24 0 0 1 24-24z" class="a"/>
      <rect x="92" y="96" width="262" height="230" rx="20" class="s"/><rect x="92" y="96" width="262" height="230" rx="20" fill="none" class="line-k soft"/>
      <rect x="116" y="120" width="104" height="12" rx="6" class="k"/>
      ${range(12, (i) => `<rect x="${116 + (i % 4) * 56}" y="${152 + Math.floor(i / 4) * 52}" width="46" height="38" rx="9" class="${i === 6 ? "b" : "g"}"/>`)}
      <path d="M241 222l9 9 16-18" fill="none" class="line-s" transform="translate(-3 5)"/>`),
    shop: () => svg(`
      <rect x="18" y="286" width="118" height="140" class="a"/><rect x="140" y="236" width="126" height="190" class="b"/><rect x="270" y="314" width="118" height="110" class="k"/>
      <path d="M58 286c-34-24-34-74-4-98 8-8 6-22 2-36h42c-4 14-6 28 2 36 30 24 30 74-4 98z" class="k"/>
      <path d="M170 236c-18-52-8-92 14-118 4-12 0-34-4-50h46c-4 16-8 38-4 50 22 26 32 66 14 118z" class="s"/><path d="M176 172q27 14 54 0" fill="none" class="line-k"/><path d="M172 192q31 16 62 0" fill="none" class="line-k"/>
      <circle cx="329" cy="262" r="52" class="a"/><path d="M312 214h34v-20h-34z" class="a"/><path d="M203 70c-6-34 10-52 34-58-2 28-10 48-34 58zM199 66c-22-10-30-28-26-52 20 8 30 26 26 52z" class="k"/>`),
    // quarter-circle tiles, arranged by the business name, so every name gets its own pattern
    other: (name) => {
      let h = 7;
      for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const next = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
      return svg(range(16, (i) => {
        const x = (i % 4) * 100, y = Math.floor(i / 4) * 100, c = ["a", "b", "k", "s"], k = Math.floor(next() * 4), f = Math.floor(next() * 4), t = next();
        const shape = t < 0.62 ? `<path d="M0 0h100a100 100 0 0 1-100 100z" class="${c[f]}"/>` : t < 0.82 ? `<circle cx="50" cy="50" r="50" class="${c[f]}"/>` : `<rect width="100" height="100" class="${c[f]}"/>`;
        return `<g transform="translate(${x} ${y}) rotate(${k * 90} 50 50)">${shape}</g>`;
      }));
    },
  };

  /* ---------- one design per kind of business; looks are [background, ink, accent, accent 2, surface] ---------- */
  const KINDS = {
    cafe: {
      label: "Café or bakery", fonts: ["Bagel+Fat+One", "Figtree:wght@400;600"], nav: ["Menu", "Visit"], pill: "Order",
      head: (n) => `Good morning from ${n}`, sub: "Coffee, bread and something sweet, ready when you are.", cta: "See today's menu",
      items: [["Flat white", "Double shot, any milk"], ["Cardamom bun", "Out of the oven at seven"], ["Toast of the day", "On our own sourdough"]],
      looks: [["#ffd3c4", "#3a1531", "#ffcf4a", "#d9502e", "#fff0ea"], ["#c5dcc0", "#17352b", "#e8794a", "#f0b429", "#eff6ec"], ["#2b211c", "#f6e7cf", "#e39a4b", "#8fb28b", "#43342b"]],
    },
    restaurant: {
      label: "Restaurant", fonts: ["Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500", "Jost:wght@400;500"], nav: ["Menu", "Private dining"], pill: "Book",
      head: (n) => `A table at ${n}`, sub: "Dinner made slowly, for people who like to stay a while.", cta: "Book for tonight",
      items: [["To begin", "Small plates to share"], ["From the fire", "The dishes we're known for"], ["To finish", "Dessert, then coffee"]],
      looks: [["#3d0f1d", "#ffe3cf", "#ff7d3b", "#c9d66b", "#5c1c30"], ["#0f3b36", "#f3f0d5", "#f4b63f", "#ef6a4c", "#1a5a52"], ["#f7c948", "#2a1a0b", "#c2341d", "#2b6b4f", "#ffe08a"]],
    },
    gym: {
      label: "Gym or studio", fonts: ["Anton", "Barlow:wght@400;600"], nav: ["Classes", "Prices"], pill: "Join",
      head: (n) => `Get strong at ${n}`, sub: "Coaches who know your name and a plan that fits your week.", cta: "Try a free class",
      items: [["Strength", "Small groups, heavy bars"], ["Conditioning", "Forty hard minutes"], ["Open gym", "Your plan, our floor"]],
      looks: [["#ff5a2a", "#160c08", "#fff3e6", "#ffc21a", "#e84a1c"], ["#15181c", "#f4f5f0", "#3ea6ff", "#e9edf0", "#23282e"], ["#d9dde0", "#111417", "#e3262e", "#8f999f", "#c5cbcf"]],
    },
    salon: {
      label: "Salon or spa", fonts: ["Marcellus", "Mulish:wght@400;600"], nav: ["Services", "Team"], pill: "Book",
      head: (n) => `${n}, by appointment`, sub: "Unhurried cuts, colour and care from people who listen first.", cta: "Find a time",
      items: [["Cut and finish", "With a proper consultation"], ["Colour", "Tested, matched, glossed"], ["Treatments", "For scalp, skin and hands"]],
      looks: [["#e6d9f2", "#2c1a3f", "#e8603c", "#9a6bc4", "#f7f1fc"], ["#dfe8e1", "#1f2f2a", "#c98a9b", "#5f8f7c", "#f3f8f4"], ["#f9c7c0", "#4b1226", "#b32650", "#f08a5d", "#fde8e4"]],
    },
    clinic: {
      label: "Clinic or dentist", fonts: ["Plus+Jakarta+Sans:wght@400;500;700"], nav: ["Treatments", "Doctors"], pill: "Call",
      head: (n) => `${n} will see you this week`, sub: "Pick a time that suits you. We'll send a reminder the day before.", cta: "Choose a time",
      items: [["Check-ups", "Clear answers, no rush"], ["Same-day care", "When it can't wait"], ["For children", "Gentle first visits"]],
      looks: [["#dcedfa", "#0d2b45", "#1676d2", "#ff8a65", "#ffffff"], ["#d9f1e6", "#0f3a30", "#12906f", "#f3b33d", "#ffffff"], ["#e6e0fa", "#281f52", "#6a4fe0", "#2fb6a8", "#ffffff"]],
    },
    shop: {
      label: "Shop", fonts: ["Unbounded:wght@400;600", "Work+Sans:wght@400;600"], nav: ["Shop all", "Our story"], pill: "Bag",
      head: (n) => `New in at ${n}`, sub: "Small batches of things worth keeping, packed by hand.", cta: "Shop the new pieces",
      items: [["The tall one", "Three left"], ["The round one", "Back in stock"], ["The gift set", "Wrapped and ready"]],
      looks: [["#f3d34a", "#1c1a17", "#e4532f", "#2f5bd0", "#fbeea8"], ["#cfd8e6", "#17202e", "#d9482b", "#1f7a63", "#eef2f8"], ["#23302a", "#eef2e2", "#dca34a", "#c65f46", "#3a4d43"]],
    },
    other: {
      label: "Something else", fonts: ["Familjen+Grotesk:wght@400;600;700"], nav: ["What we do", "Work"], pill: "Contact",
      head: (n) => `${n} gets it done`, sub: "What you do, who it's for and how to start, in the first five seconds.", cta: "Get a quote",
      items: [["What we do", "Said in one plain line"], ["Recent work", "With photos that prove it"], ["How to start", "One form, one reply"]],
      looks: [["#1f3fd1", "#f4f6ff", "#ffb52e", "#ff6b57", "#3f5cf0"], ["#d7ead9", "#12332a", "#ef5b3a", "#2f74c0", "#eff8f0"], ["#2d1b36", "#fbeaf2", "#ff8fb1", "#ffd166", "#4a3157"]],
    },
  };

  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const readable = (on, choices) => choices.reduce((best, c) => (ratio(on, c) > ratio(on, best) ? c : best));

  const loaded = new Set();
  function loadFonts(kind) {
    if (loaded.has(kind)) return;
    loaded.add(kind);
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?${KINDS[kind].fonts.map((f) => "family=" + f).join("&")}&display=swap`;
    document.head.appendChild(l);
  }

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function drawSite(frame, state, size) {
    const K = KINDS[state.kind], [g, k, a, b, s] = K.looks[state.look], name = state.name || FALLBACK;
    const site = el("div", `site site-${state.kind} ${size}`);
    const head = K.head(name);
    const vars = { g, k, a, b, s, "on-a": readable(a, [k, g, "#ffffff", "#111111"]), "on-k": readable(k, [g, "#ffffff"]), fit: Math.min(1, Math.sqrt(25 / Math.max(25, head.length))).toFixed(3) };
    Object.entries(vars).forEach(([n, v]) => site.style.setProperty("--" + n, v));
    const nav = el("div", "s-nav");
    nav.append(el("b", "s-logo", name), ...K.nav.map((n) => el("span", "", n)), el("i", "s-pill", K.pill));
    const copy = el("div", "s-copy");
    copy.append(el("div", "s-head", head), el("div", "s-sub", K.sub), el("div", "s-cta", K.cta));
    const art = el("div", "s-art");
    art.innerHTML = ART[state.kind](name); // drawn from fixed shapes; the name only seeds the pattern
    const items = el("div", "s-items");
    K.items.forEach(([t, d]) => { const i = el("div"); i.append(el("b", "", t), el("span", "", d)); items.append(i); });
    site.append(nav, copy, art, items);
    frame.replaceChildren(site);
  }

  hosts.forEach((host) => {
    const q = new URLSearchParams(location.search);
    const state = {
      name: clean(q.get("for")),
      kind: Object.hasOwn(KINDS, q.get("kind")) ? q.get("kind") : "cafe",
      look: Math.max(0, Math.min(2, (parseInt(q.get("look"), 10) || 1) - 1)),
    };
    const outside = host.dataset.nameInput ? document.querySelector(host.dataset.nameInput) : null;
    host.classList.add("sketch");
    host.innerHTML = `
      <div class="sk-controls">
        ${outside ? "" : `<label class="sk-name"><span>Business name</span><input type="text" maxlength="${MAX}" autocomplete="organization" placeholder="${FALLBACK}" /></label>`}
        <div class="sk-group" role="group" aria-label="Kind of business"><span class="sk-label">Kind of business</span><div class="sk-kinds"></div></div>
        <div class="sk-group" role="group" aria-label="Colours"><span class="sk-label">Colours</span><div class="sk-looks"></div></div>
        <div class="sk-actions">
          <button type="button" class="btn btn-solid" data-act="use">Start from this sketch</button>
          <button type="button" class="btn btn-ghost" data-act="link">Copy link</button>
        </div>
        <p class="sk-note">Your browser drew this from a few shapes. The real one uses your photos, your words and your prices.</p>
      </div>
      <div class="sk-scene" role="img" aria-label="A homepage sketch, shown in a browser and on a phone">
        <div class="sk-rig">
          <div class="sk-browser"><div class="sk-bar"><i></i><i></i><i></i><span></span></div><div class="sk-view"></div></div>
          <div class="sk-phone"><div class="sk-view"></div></div>
        </div>
      </div>`;
    const input = outside || host.querySelector(".sk-name input");
    const scene = host.querySelector(".sk-scene"), rig = host.querySelector(".sk-rig");
    const [wideView, phoneView] = host.querySelectorAll(".sk-view");
    const barName = host.querySelector(".sk-bar span");
    const kinds = host.querySelector(".sk-kinds"), looks = host.querySelector(".sk-looks");
    if (state.name) input.value = state.name;

    kinds.append(...Object.entries(KINDS).map(([id, K]) => { const b = el("button", "chip", K.label); b.type = "button"; b.dataset.kind = id; return b; }));

    function draw(rebuild) {
      loadFonts(state.kind);
      const name = state.name || FALLBACK;
      drawSite(wideView, state, "wide");
      drawSite(phoneView, state, "narrow");
      barName.textContent = name;
      scene.setAttribute("aria-label", `Sketch of a homepage for ${name}, shown in a browser and on a phone`);
      kinds.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === state.kind));
      looks.replaceChildren(...KINDS[state.kind].looks.map((c, i) => {
        const b = el("button", "sk-look");
        b.type = "button"; b.dataset.look = i;
        b.setAttribute("aria-label", `Colours ${i + 1}`); b.setAttribute("aria-pressed", i === state.look);
        b.style.background = `conic-gradient(${c[0]} 0 50%, ${c[2]} 0 75%, ${c[3]} 0)`;
        return b;
      }));
      if (rebuild) { host.classList.remove("building"); void host.offsetWidth; host.classList.add("building"); }
      host.dispatchEvent(new CustomEvent("sketchchange", { bubbles: true, detail: describe() }));
    }
    const describe = () => ({ name: state.name, kind: KINDS[state.kind].label, kindId: state.kind, look: state.look + 1, url: link() });
    function link() {
      const base = (window.SITE?.url || location.origin + "/") + "work/";
      const p = new URLSearchParams({ for: state.name || FALLBACK, kind: state.kind, look: state.look + 1 });
      return `${base}?${p}`;
    }

    input.addEventListener("input", () => { state.name = clean(input.value); draw(false); });
    kinds.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.kind !== state.kind) { state.kind = b.dataset.kind; state.look = 0; draw(true); window.Stats?.event("sketch-" + state.kind, "Sketched: " + KINDS[state.kind].label); } });
    looks.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; state.look = +b.dataset.look; draw(false); looks.children[state.look].focus({ preventScroll: true }); });
    host.querySelector('[data-act="use"]').addEventListener("click", () => { window.Brief?.fromSketch(describe()); });
    const copy = host.querySelector('[data-act="link"]');
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(link()); copy.textContent = "Link copied"; }
      catch { window.prompt("Copy this link:", link()); }
      setTimeout(() => (copy.textContent = "Copy link"), 2200);
    });

    // the frames turn towards the pointer
    if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
      scene.addEventListener("pointermove", (e) => {
        const r = scene.getBoundingClientRect();
        rig.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        rig.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      scene.addEventListener("pointerleave", () => { rig.style.setProperty("--px", 0); rig.style.setProperty("--py", 0); });
    }

    // draw (and fetch its fonts) only when it is about to be seen
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); draw(true); } }, { rootMargin: "700px" }).observe(host);
  });
})();
