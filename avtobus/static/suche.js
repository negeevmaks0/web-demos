/* Пошук «звідки, куди» і перемикач напрямку в таблиці країн. */
(() => {
  "use strict";
  const f = document.querySelector("[data-suche]");
  if (f) {
    const tausch = f.querySelector(".tausch"), dreh = () => f.classList.toggle("her");
    tausch.addEventListener("click", dreh);
    f.addEventListener("submit", e => { e.preventDefault(); const p = new URLSearchParams(); for (const k of ["z", "do"]) if (f.elements[k].value) p.set(k, f.elements[k].value); if (f.classList.contains("her")) p.set("her", "1"); location.href = "bronuvannia.html?" + p; });
  }
  const aus = B.lesen().aus;
  document.querySelectorAll("[data-land]").forEach(a => { if (aus.includes(a.dataset.land)) a.parentElement.hidden = true; });
  const k = [...document.querySelectorAll("[data-r]")];
  k.forEach(b => b.addEventListener("click", () => {
    const her = b.dataset.r === "her";
    k.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("[data-land]").forEach(a => { const l = B.land(a.dataset.land); a.textContent = her ? l.vid[0].toUpperCase() + l.vid.slice(1) : l.n; a.href = `bronuvannia.html?do=${l.id}${her ? "&her=1" : ""}`; });
  }));
})();
