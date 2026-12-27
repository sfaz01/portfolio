// "Work with me": services, how a project runs, the client quote, ways to reach me, and the brief form.
// Used by both pages. Without a form key the finished brief can go out by email app, Gmail, WhatsApp or copy.
(function () {
  const S = window.SITE, F = S.freelance;
  const root = document.body.dataset.root || ""; // "../" on work/index.html
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const wa = (text) => `https://wa.me/${S.contact.whatsapp.replace(/\D/g, "")}${text ? "?text=" + encodeURIComponent(text) : ""}`;

  const H = root ? "h3" : "h4"; // one level below the heading above the list on each page
  if ($("services")) $("services").innerHTML = F.services
    .map((sv) => `<li class="service">
        <${H}>${esc(sv.name)}</${H}>
        <p>${esc(sv.what)}</p>
        <p class="service-proof">Proof: <a href="${root}#p-${sv.proof}">${esc(sv.proofText)}</a></p>
      </li>`)
    .join("");

  if ($("steps")) $("steps").innerHTML = F.steps
    .map((st, i) => `<li><span class="step-n">${i + 1}</span><b>${esc(st.name)}</b><p>${esc(st.text)}</p></li>`)
    .join("");

  if ($("testimonial") && F.testimonial.quote) {
    $("testimonial").innerHTML = `<p>${esc(F.testimonial.quote)}</p><footer><b>${esc(F.testimonial.name)}</b> ${esc(F.testimonial.role)}</footer>`;
    $("testimonial").hidden = false;
  }
  document.querySelectorAll("[data-price]").forEach((n) => { if (F.startingPrice) n.textContent = F.startingPrice + ". "; });
  document.querySelectorAll("[data-contact-extra]").forEach((n) => {
    n.innerHTML = [
      S.contact.whatsapp && `<a class="btn btn-ghost" href="${wa("Hi Sarfaraz, ")}" target="_blank" rel="noopener" data-stat="whatsapp">Message on WhatsApp</a>`,
      S.contact.booking && `<a class="btn btn-ghost" href="${esc(S.contact.booking)}" target="_blank" rel="noopener" data-stat="book-call">Book a call</a>`,
    ].filter(Boolean).join("");
    n.hidden = !n.innerHTML;
  });

  /* ---------- the brief ---------- */
  const wrap = $("brief-wrap");
  if (!wrap) return;
  const direct = !!F.formKey;
  wrap.innerHTML = `
    <div class="brief-intro">
      <h3 class="hire-sub">Start a project</h3>
      <p>${direct ? "This lands straight in my inbox." : "Write it here, then choose how to send it."} I'll reply with questions or a plan.</p>
      <p class="brief-alt">Prefer to write it yourself? Email <a href="mailto:${S.email}">${S.email}</a>.</p>
      <div class="contact-extra" id="brief-extra"></div>
    </div>
    <form class="brief" id="brief" novalidate>
      <fieldset class="brief-field">
        <legend>What do you need?</legend>
        <div class="chips" id="brief-types">${F.types.map((t) => `<button type="button" class="chip" aria-pressed="false">${esc(t)}</button>`).join("")}</div>
      </fieldset>
      <label class="brief-field"><span>Your name or business</span><input name="name" type="text" autocomplete="name" placeholder="Jane from Crumb Bakery" /></label>
      ${direct ? `<label class="brief-field"><span>Your email, so I can reply</span><input name="email" type="email" autocomplete="email" placeholder="jane@example.com" /></label>
      <input type="checkbox" name="botcheck" class="brief-trap" tabindex="-1" autocomplete="off" aria-hidden="true" />` : ""}
      <label class="brief-field"><span>Tell me about it</span><textarea name="about" rows="5" placeholder="What it should do, who it's for, and any sites you like the look of."></textarea></label>
      <label class="brief-field"><span>Timeline</span><select name="timeline">${F.timelines.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
      <div class="brief-actions">
        <button class="btn btn-solid" type="submit" id="brief-send">${direct ? "Send brief" : "Write my brief"}</button>
        <p class="brief-msg" id="brief-msg" aria-live="polite"></p>
      </div>
      <div class="brief-ready" id="brief-ready" tabindex="-1" hidden></div>
    </form>`;
  const extra = document.querySelector("[data-contact-extra]");
  if (extra) $("brief-extra").innerHTML = extra.innerHTML;

  const form = $("brief"), msg = $("brief-msg"), send = $("brief-send"), ready = $("brief-ready");
  let sketch = null;
  $("brief-types").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  });
  const fail = (text, field) => { msg.textContent = text; msg.classList.add("err"); field?.focus(); };

  function compose() {
    const types = [...form.querySelectorAll('.chip[aria-pressed="true"]')].map((b) => b.textContent);
    const name = form.elements.name.value.trim();
    return {
      name,
      subject: `Project enquiry${types.length ? ": " + types.join(", ") : ""}${name ? " from " + name : ""}`,
      body: [
        "Hi Sarfaraz,", "", form.elements.about.value.trim(), "",
        types.length ? `Type: ${types.join(", ")}` : null,
        `Timeline: ${form.elements.timeline.value}`,
        sketch ? `Sketch: ${sketch.url}` : null,
        "", name ? `Thanks,\n${name}` : "Thanks",
      ].filter((l) => l !== null).join("\n"),
    };
  }

  // Shows the finished brief with every way to send it, so nobody is stuck without an email app.
  function offer({ subject, body }) {
    const q = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    ready.innerHTML = `
      <p class="brief-ready-title">Your brief is ready. Send it with:</p>
      <div class="brief-ways">
        <a class="btn btn-solid" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(S.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}" target="_blank" rel="noopener" data-stat="brief-gmail">Gmail</a>
        <a class="btn btn-ghost" href="mailto:${S.email}?${q}" data-stat="brief-mail">Email app</a>
        ${S.contact.whatsapp ? `<a class="btn btn-ghost" href="${wa(body)}" target="_blank" rel="noopener" data-stat="brief-whatsapp">WhatsApp</a>` : ""}
        <button class="btn btn-ghost" type="button" id="brief-copy">Copy the text</button>
      </div>
      <pre></pre>`;
    ready.querySelector("pre").textContent = body;
    ready.hidden = false;
    ready.focus({ preventScroll: true });
    ready.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    $("brief-copy").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(`To: ${S.email}\nSubject: ${subject}\n\n${body}`); e.target.textContent = "Text copied"; }
      catch { e.target.textContent = "Select the text below"; }
      setTimeout(() => (e.target.textContent = "Copy the text"), 2400);
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const from = form.elements.email?.value.trim();
    if (direct && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) return fail("Add your email so I can reply to you.", form.elements.email);
    if (!form.elements.about.value.trim()) return fail("Add a line or two about the project so I know what you need.", form.elements.about);
    msg.textContent = "";
    msg.classList.remove("err");
    const brief = compose();
    if (!direct) return offer(brief);

    send.disabled = true;
    send.textContent = "Sending…";
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: F.formKey, subject: brief.subject, from_name: brief.name || "Portfolio visitor", email: from, replyto: from, message: brief.body, botcheck: form.elements.botcheck.checked }),
      });
      const d = await r.json();
      if (!d.success) throw new Error(d.message);
      form.reset();
      form.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
      ready.hidden = true;
      msg.textContent = `Brief sent. I'll reply to ${from}.`;
      window.Stats?.event("brief-sent", "Project brief sent");
    } catch {
      fail("The brief didn't go through. Your text is safe: pick another way to send it below.");
      offer(brief);
    } finally {
      send.disabled = false;
      send.textContent = "Send brief";
    }
  });

  // "Start from this sketch" fills in what the sketch already knows
  window.Brief = {
    fromSketch(d) {
      sketch = d;
      const f = form.elements;
      if (d.name && !f.name.value) f.name.value = d.name;
      [...form.querySelectorAll(".chip")].forEach((c) => { if (c.textContent === "Website") c.setAttribute("aria-pressed", "true"); });
      const line = `I'd like a website for ${d.name || "my business"}${d.kindId === "other" ? "" : ` (${d.kind.toLowerCase()})`}. I liked the sketch with colours ${d.look}.`;
      if (!f.about.value.trim() || f.about.dataset.auto === f.about.value) { f.about.value = line + "\n\n"; f.about.dataset.auto = f.about.value; }
      if (window.SiteScroll) window.SiteScroll(wrap); else wrap.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => { f.about.focus({ preventScroll: true }); f.about.setSelectionRange(f.about.value.length, f.about.value.length); }, 900);
      window.Stats?.event("sketch-used", "Started a brief from a sketch");
    },
  };
})();
