// Renders the data-driven sections and their small interactive demos.
(function () {
  const S = window.SITE;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const onView = (el, fn, threshold = 0.35) =>
    new IntersectionObserver(([e]) => fn(e.isIntersecting), { threshold }).observe(el);

  /* ---------- projects ---------- */
  // On wide screens the copy scrolls on the left while a sticky stage on the right shows the project in
  // the middle of the screen: its real screenshot on a tilted plane, with a working piece floating in
  // front. On narrow screens each exhibit sits under its own project.
  function renderProjects() {
    const root = $("#project-list");
    root.innerHTML = `<div class="project-copies"></div><div class="stage"><div class="stage-inner"></div></div>`;
    const copies = root.querySelector(".project-copies");
    const stage = root.querySelector(".stage-inner");
    const pairs = S.projects.map((p) => {
      const art = document.createElement("article");
      art.className = "project";
      art.id = "p-" + p.id;
      art.innerHTML = `
        <div class="project-copy">
          <h3 class="project-name">${esc(p.name)}</h3>
          <p class="project-what">${esc(p.what)}</p>
          <p class="project-summary">${esc(p.summary)}</p>
          <ul class="project-facts">${p.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <div class="tech">${p.tech.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div class="project-links">
            ${p.live ? `<a class="btn btn-solid" href="${p.live}" target="_blank" rel="noopener" data-stat="live-${p.id}">Open the live app</a>` : ""}
            <a class="btn btn-ghost" href="${p.repo}" target="_blank" rel="noopener">View the code</a>
          </div>
        </div>`;
      const ex = document.createElement("div");
      ex.className = "exhibit" + (p.solo ? " solo" : "");
      ex.innerHTML = `
        ${!p.solo && p.shot ? `<figure class="screen"><div class="screen-frame"><img src="${p.shot}" width="1600" height="954" alt="${esc(p.shotAlt)}" loading="lazy" decoding="async" /></div><figcaption>${esc(p.shotNote)}</figcaption></figure>` : ""}
        <div class="demo" data-demo="${p.demo}"></div>`;
      copies.appendChild(art);
      return { art, ex, p };
    });

    const wide = window.matchMedia("(min-width: 861px)");
    const place = () => pairs.forEach(({ art, ex }) => (wide.matches ? stage : art).appendChild(ex));
    place();
    wide.addEventListener("change", place);
    pairs.forEach(({ ex, p }) => demos[p.demo]?.(ex.querySelector(".demo"), p));

    let active = -1;
    function activate(i) {
      if (i === active || i < 0) return;
      active = i;
      pairs.forEach(({ art, ex }, k) => {
        art.classList.toggle("is-active", k === i);
        ex.classList.toggle("is-active", k === i);
      });
    }
    activate(0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) activate(pairs.findIndex((p) => p.art === e.target)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    pairs.forEach(({ art }) => io.observe(art));

    // the two layers part a little as the pointer moves across the stage
    if (!reduced && matchMedia("(hover: hover)").matches) {
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        stage.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      stage.addEventListener("pointerleave", () => { stage.style.setProperty("--px", 0); stage.style.setProperty("--py", 0); });
    }
  }

  /* ---------- timeline ---------- */
  $("#timeline").innerHTML = S.experience
    .map((e) => `<li>
        <h3>${esc(e.role)}</h3>
        <span class="when">${esc(e.when)}</span>
        <span class="org">${esc(e.org)}</span>
        <ul>${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      </li>`)
    .join("");

  /* ---------- stack explorer ---------- */
  const usedBy = (skill) => S.projects.filter((p) => p.tech.some((t) => t.toLowerCase() === skill.toLowerCase()));
  const skillsEl = $("#skills");
  const sp = $("#stack-projects");
  skillsEl.innerHTML = Object.entries(S.skills)
    .map(([group, items]) => `<div class="skill-group"><h3>${esc(group)}</h3><div>${items
      .map((s) => `<button type="button" class="skill" data-skill="${esc(s)}">${esc(s)}</button>`)
      .join("")}</div></div>`)
    .join("");
  sp.innerHTML = S.projects.map((p) => `<li data-id="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.what)}</span></li>`).join("");
  $("#also").textContent = `I also know ${S.alsoKnow.slice(0, -1).join(", ")} and ${S.alsoKnow.at(-1)}, from work, coursework and practice.`;
  $("#creds").innerHTML = S.credentials.map((c) => `<li>${esc(c)}</li>`).join("");

  let pinned = null;
  function focusSkill(skill) {
    skillsEl.querySelectorAll(".skill").forEach((b) => b.classList.toggle("on", b.dataset.skill === skill));
    skillsEl.classList.toggle("focusing", !!skill);
    sp.classList.toggle("filtering", !!skill);
    const ids = skill ? usedBy(skill).map((p) => p.id) : [];
    sp.querySelectorAll("li").forEach((li) => li.classList.toggle("match", ids.includes(li.dataset.id)));
  }
  skillsEl.addEventListener("pointerover", (e) => { const b = e.target.closest(".skill"); if (b && !pinned) focusSkill(b.dataset.skill); });
  skillsEl.addEventListener("pointerleave", () => { if (!pinned) focusSkill(null); });
  skillsEl.addEventListener("focusin", (e) => { const b = e.target.closest(".skill"); if (b && !pinned) focusSkill(b.dataset.skill); });
  skillsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".skill");
    if (!b) return;
    pinned = pinned === b.dataset.skill ? null : b.dataset.skill;
    focusSkill(pinned);
  });

  /* ---------- chess ratings ---------- */
  const ratings = $("#ratings");
  if (S.chessUsername) {
    ratings.innerHTML = `<p class="ratings-note">Fetching live ratings…</p>`;
    fetch(`https://api.chess.com/pub/player/${encodeURIComponent(S.chessUsername)}/stats`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        const modes = [["chess_rapid", "Rapid"], ["chess_blitz", "Blitz"], ["chess_bullet", "Bullet"], ["chess_daily", "Daily"]];
        const cells = modes.filter(([k]) => d[k]?.last).map(([k, label]) => `
          <div class="rating"><div class="r" data-count="${d[k].last.rating}">0</div><div class="k">${label}</div>
          ${d[k].best ? `<div class="best">best ${d[k].best.rating}</div>` : ""}</div>`);
        if (d.tactics?.highest) cells.push(`<div class="rating"><div class="r" data-count="${d.tactics.highest.rating}">0</div><div class="k">Puzzles</div></div>`);
        ratings.innerHTML = cells.join("") + `<p class="ratings-note">Live from <a href="https://www.chess.com/member/${encodeURIComponent(S.chessUsername)}" target="_blank" rel="noopener">chess.com/member/${esc(S.chessUsername)}</a></p>`;
        onView(ratings, (v) => v && countUp(ratings.querySelectorAll("[data-count]")));
      })
      .catch(() => { ratings.innerHTML = `<p class="ratings-note">Chess.com didn't respond. Ratings will show when it's back.</p>`; });
  } else {
    ratings.innerHTML = `<p class="ratings-note">Live ratings appear here once a Chess.com username is set in <code>js/data.js</code>.</p>`;
  }

  function countUp(nodes) {
    nodes.forEach((n) => {
      if (n.dataset.done) return;
      n.dataset.done = 1;
      const end = +n.dataset.count, t0 = performance.now(), dur = reduced ? 0 : 1200;
      const step = (now) => {
        const k = dur ? Math.min(1, (now - t0) / dur) : 1;
        n.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- contact ---------- */
  // Any link with data-stat counts as an event when visitor stats are on.
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-stat]"); if (a) window.Stats?.event(a.dataset.stat, a.textContent.trim()); });

  $("#email-text").textContent = S.email;
  $("#copy-email").addEventListener("click", async () => {
    const hint = $("#email-hint");
    try {
      await navigator.clipboard.writeText(S.email);
      hint.textContent = "Copied to clipboard";
    } catch {
      location.href = "mailto:" + S.email;
      hint.textContent = "Opening your email app";
    }
    setTimeout(() => (hint.textContent = "Copy"), 2200);
  });

  /* ================= project demos ================= */
  const demos = {
    // FreshRoute: spoilage against both baselines + 30 random tests
    bars(el) {
      el.innerHTML = `<div class="bars">
          <p class="bars-title">Produce spoiled, lower is better</p>
          <div class="bar-row fefo"><span class="lab">Oldest first</span><span class="track"><span class="fill"></span></span><span class="val" data-to="23.3">0%</span></div>
          <div class="bar-row fefo mid"><span class="lab">With markdowns</span><span class="track"><span class="fill"></span></span><span class="val" data-to="18.0">0%</span></div>
          <div class="bar-row fr"><span class="lab">FreshRoute</span><span class="track"><span class="fill"></span></span><span class="val" data-to="14.7">0%</span></div>
          <div><p class="tests-lab">Random tests won: <b class="won">0</b> of 30</p><div class="tests">${"<i></i>".repeat(30)}</div></div>
        </div>
        <span class="demo-caption">11 simulated scenarios, synthetic data</span>
        <button class="btn btn-ghost btn-sm demo-btn" type="button">Run again</button>`;
      const fills = el.querySelectorAll(".fill"), vals = el.querySelectorAll(".val"), cells = el.querySelectorAll(".tests i"), won = el.querySelector(".won");
      let running = false;
      async function run() {
        if (running) return;
        running = true;
        fills.forEach((f) => (f.style.width = "0"));
        vals.forEach((v) => (v.textContent = "0%"));
        cells.forEach((c) => c.classList.remove("win"));
        won.textContent = 0;
        await wait(120);
        vals.forEach((v, i) => {
          const to = +v.dataset.to;
          fills[i].style.width = (to / 26) * 100 + "%";
          const t0 = performance.now();
          const step = (now) => {
            const k = reduced ? 1 : Math.min(1, (now - t0) / 1400);
            v.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(1) + "%";
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        await wait(900);
        for (let i = 0; i < cells.length; i++) {
          cells[i].classList.add("win");
          won.textContent = i + 1;
          await wait(45);
        }
        running = false;
      }
      el.querySelector(".demo-btn").addEventListener("click", run);
      let done = false;
      onView(el, (v) => { if (v && !done) { done = true; run(); } });
    },

    // bitandbites: streaming generation per tenant + a blocked cross-tenant read
    stream(el) {
      const tenants = {
        "Crumb Bakery": ["Why sourdough loves a cold night", "Long, cold fermentation gives wild yeast time to build flavour. Bakers retard their dough overnight at around 4°C, which slows the yeast while the bacteria keep producing acids."],
        "Lumen Clinic": ["Blue light and sleep, explained", "Screens emit short-wavelength light that can delay melatonin release. Studies suggest dimming screens an hour before bed helps most people fall asleep faster."],
        "Trailhead Co": ["Packing for a two-day hike", "Start with the big three: shelter, sleep system and pack. Keep their combined weight low and everything else gets easier, including the climb on day two."],
      };
      const names = Object.keys(tenants);
      el.innerHTML = `<div class="stream">
          <div class="tenants" role="group" aria-label="Choose a tenant">${names.map((n, i) => `<button type="button" aria-pressed="${i === 0}">${n}</button>`).join("")}
            <button type="button" class="leak">Read another tenant's posts</button></div>
          <div class="stream-out" aria-live="polite"></div>
        </div>
        <span class="demo-caption">A scripted taste. The real one calls Claude.</span>`;
      const outEl = el.querySelector(".stream-out");
      const btns = [...el.querySelectorAll(".tenants button:not(.leak)")];
      let current = names[0], token = 0;
      async function generate(name) {
        const my = ++token;
        const [title, text] = tenants[name];
        outEl.innerHTML = `<h4></h4><p></p>`;
        const h = outEl.querySelector("h4"), p = outEl.querySelector("p");
        for (const w of title.split(" ")) { if (my !== token) return; h.textContent += w + " "; await wait(60); }
        for (const w of text.split(" ")) { if (my !== token) return; p.textContent += w + " "; await wait(35); }
        if (my !== token) return;
        await wait(300);
        outEl.insertAdjacentHTML("beforeend", `<span class="chk">✓ Claims checked, ready to publish</span>`);
      }
      btns.forEach((b) => b.addEventListener("click", () => {
        btns.forEach((x) => x.setAttribute("aria-pressed", x === b));
        current = b.textContent;
        generate(current);
      }));
      el.querySelector(".leak").addEventListener("click", () => {
        token++;
        const other = names.find((n) => n !== current);
        outEl.innerHTML = `<p class="blocked">SELECT * FROM posts WHERE tenant = '${other}';</p>
          <p class="blocked">ERROR: 0 rows. Blocked by row-level security policy "tenant_isolation".</p>
          <span class="chk">✓ Signed in as ${esc(current)}, so ${esc(other)}'s data stays invisible.</span>`;
      });
      let done = false;
      onView(el, (v) => { if (v && !done) { done = true; generate(current); } });
    },

    // DepthWizard: its own demo town and flood analysis, running live in 3D (js/flood.js)
    flood(el, p) {
      el.innerHTML = `<canvas role="img" aria-label="A 3D model of a river town. Drag to turn it."></canvas>
        <img class="flood-still" src="${p.shot}" alt="${esc(p.shotAlt)}" loading="lazy" hidden />
        <div class="flood-ui">
          <label class="flood-level"><span>Raise the river</span><output id="flood-out">+0 m</output>
            <input type="range" min="0" max="12" step="0.5" value="0" aria-describedby="flood-stats" /></label>
          <p class="flood-stats" id="flood-stats" aria-live="polite"></p>
        </div>`;
      const slider = el.querySelector("input"), out = el.querySelector("output"), stats = el.querySelector(".flood-stats");
      const nf = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
      let town = null, touched = false, started = false;
      const say = ({ rise, area, buildings, people }) => {
        out.textContent = `+${rise} m`;
        slider.style.setProperty("--fill", (rise / 12) * 100 + "%");
        stats.innerHTML = area
          ? `<b>${nf.format(area / 10000)} ha</b> under water, <b>${buildings}</b> ${buildings === 1 ? "building" : "buildings"} reached, about <b>${people}</b> people on flooded floors`
          : "The river is at its normal level. Drag the slider, or drag the town to turn it.";
      };
      say({ rise: 0, area: 0 });
      slider.addEventListener("input", () => { touched = true; town?.setRise(+slider.value); });
      async function start() {
        try {
          const { loadTown, mountTown } = await import("./flood.js?v=2");
          town = mountTown(el, await loadTown(), { reduced, onReport: say });
          el.classList.add("ready");
          town.setRise(+slider.value);
        } catch (err) {
          console.warn("The flood scene fell back to a screenshot:", err.message);
          el.querySelector("canvas").remove();
          el.querySelector(".flood-ui").remove();
          el.querySelector(".flood-still").hidden = false;
        }
      }
      // fetch three.js shortly before it's needed, and raise the river once, the first time it's seen
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); start(); } }, { rootMargin: "800px" }).observe($("#p-depthwizard"));
      onView(el, async (v) => {
        if (!v || started) return;
        started = true;
        while (!town) { await wait(200); if (!el.isConnected || !el.querySelector("canvas")) return; if (reduced) await new Promise((r) => setTimeout(r, 200)); }
        await wait(900);
        for (let x = 0.5; x <= 5 && !touched; x += 0.5) { slider.value = x; town.setRise(x); await wait(170); }
      }, 0.5);
    },

    // OmniShell: a looping transcript of the agent recovering from an error
    shell(el) {
      el.innerHTML = `<div class="mini-shell" aria-label="OmniShell example session"></div><span class="demo-caption">The agent fixes its own failed commands</span>`;
      const box = el.querySelector(".mini-shell");
      const script = [
        ["u", "› compress the log files bigger than 100MB"],
        ["a", "plan: find the big ones, then gzip them"],
        ["", "$ find /var/log -size +100M -exec gzip {} \\;"],
        ["no", "gzip: /var/log/syslog.1: Permission denied"],
        ["a", "↻ error read: needs elevated permissions, retrying"],
        ["", "$ sudo find /var/log -size +100M -exec gzip {} \\;"],
        ["ok", "✓ 3 files compressed, 1.2 GB freed"],
        ["u", "› which process is using port 3000?"],
        ["", "$ lsof -i :3000"],
        ["ok", "✓ node (pid 4812)"],
      ];
      let playing = false, vis = false;
      async function play() {
        if (playing) return;
        playing = true;
        while (vis) {
          box.innerHTML = "";
          for (const [cls, text] of script) {
            if (!vis) break;
            const d = document.createElement("div");
            d.className = cls;
            box.appendChild(d);
            if (cls === "u" || cls === "") {
              for (const ch of text) { d.textContent += ch; await wait(18); }
            } else d.textContent = text;
            await wait(cls === "u" ? 500 : 380);
          }
          await wait(2600);
        }
        playing = false;
      }
      onView(el, (v) => { vis = v; if (v) play(); });
    },
  };

  renderProjects();
})();
