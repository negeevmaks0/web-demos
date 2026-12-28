(() => {
  "use strict";
  document.querySelectorAll(".stoffe i").forEach(i => i.style.setProperty("--c", i.dataset.c));
  const t = [...document.querySelectorAll("[role=tab]")], wahl = k => { t.forEach(x => { const an = x === k; x.setAttribute("aria-selected", String(an)); x.tabIndex = an ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !an; }); };
  t.forEach((x, i) => { x.addEventListener("click", () => wahl(x)); x.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = t[(i + d + t.length) % t.length]; wahl(n); n.focus(); } }); }); wahl(t[0]);
})();
