// The outreach page: the headline is the name field, and personal links (?for=Name) get a personal line.
(function () {
  const input = document.getElementById("biz"), lead = document.getElementById("lead");
  const name = (new URLSearchParams(location.search).get("for") || "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (name) {
    lead.textContent = `Here's a quick sketch for ${name}. Change anything you like.`;
    document.title = `A website for ${name}, by Mohd Sarfaraz`;
  }
  // grow the field with its text where the browser can't do it alone (field-sizing: content)
  if (!CSS.supports("field-sizing", "content")) {
    const ruler = document.createElement("span");
    ruler.className = "w-ruler";
    ruler.setAttribute("aria-hidden", "true");
    input.parentElement.append(ruler);
    const fit = () => { ruler.textContent = input.value || input.placeholder; input.style.width = Math.ceil(ruler.offsetWidth) + 6 + "px"; };
    input.addEventListener("input", fit);
    document.fonts?.ready.then(fit);
    addEventListener("resize", fit);
    fit();
  }
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-stat]"); if (a) window.Stats?.event(a.dataset.stat, a.textContent.trim()); });
})();
