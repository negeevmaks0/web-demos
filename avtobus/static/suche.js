/* Пошук «звідки, куди», вимкнені країни, карта й список міст разом. */
(() => {
  "use strict";
  document.querySelectorAll("[data-suche]").forEach(f => {
    f.querySelector(".tausch").addEventListener("click", () => f.classList.toggle("her"));
    f.addEventListener("submit", e => { e.preventDefault(); const p = new URLSearchParams(), [z, d] = f.querySelectorAll("select"); if (z.value) p.set("z", z.value); if (d.value) p.set("do", d.value); if (f.classList.contains("her")) p.set("her", "1"); location.href = "bronuvannia.html?" + p; });
  });
  const aus = B.lesen().aus;
  document.querySelectorAll("[data-land]").forEach(l => { if (aus.includes(l.dataset.land)) l.hidden = true; });
  aus.forEach(id => document.querySelectorAll(`[data-suche] option[value="${id}"]`).forEach(o => o.remove()));
})();
