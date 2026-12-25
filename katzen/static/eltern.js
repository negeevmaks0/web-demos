/* Unter jedem Elternteil: seine Kätzchen, die gerade bei uns wohnen. */
(() => {
  "use strict";
  const { L, W, el } = R;
  document.querySelectorAll("[data-eltern]").forEach(box => { const l = R.lesen().katzen.filter(k => [k.mutter, k.vater].includes(box.dataset.eltern) && k.status !== "weg");
    if (l.length) box.append(el("h3", null, L("Kätzchen bei uns", "Котята сейчас")), el("ul", null, l.map(k => el("li", null, el("a", { href: `katze.html?id=${encodeURIComponent(k.id)}` }, el("img", { src: R.bild(k), alt: "", width: 1400, height: 1120, loading: "lazy" }), el("b", null, W(k.name)), el("span", null, R.status(k))))))); });
})();
