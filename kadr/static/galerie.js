(() => {
  "use strict";
  const alle = [...document.querySelectorAll(".galerie button")], f = [...document.querySelectorAll("[data-f]")], d = document.querySelector(".gross-b"), bild = d.querySelector("img"); let i = 0;
  const sicht = () => alle.filter(b => !b.hidden);
  f.forEach(k => k.addEventListener("click", () => { const an = k.getAttribute("aria-pressed") !== "true"; f.forEach(x => x.setAttribute("aria-pressed", String(an && x === k))); alle.forEach(b => { b.hidden = an && b.dataset.k !== k.dataset.f; }); }));
  const zeig = n => { const l = sicht(); i = (n + l.length) % l.length; const q = l[i].querySelector("img"); bild.srcset = q.srcset; bild.sizes = "96vw"; bild.src = q.src; bild.alt = q.alt; bild.width = q.width ? q.getAttribute("width") : 0; bild.height = q.getAttribute("height"); };
  alle.forEach(b => b.addEventListener("click", () => { zeig(sicht().indexOf(b)); d.showModal(); }));
  d.addEventListener("click", e => { const k = e.target.closest("button"); if (e.target === d || k && "zu" in k.dataset) d.close(); else if (k) zeig(i + +k.dataset.d); });
  d.addEventListener("keydown", e => { if (e.key === "ArrowRight") zeig(i + 1); if (e.key === "ArrowLeft") zeig(i - 1); });
  let x0 = 0; bild.addEventListener("pointerdown", e => { x0 = e.clientX; }); bild.addEventListener("pointerup", e => { const w = e.clientX - x0; if (Math.abs(w) > 40) zeig(i + (w < 0 ? 1 : -1)); }); bild.addEventListener("dragstart", e => e.preventDefault());
})();
