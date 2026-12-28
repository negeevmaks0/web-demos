/* Bausteine für eigene Seiten. data-k-rat: Beobachtung antippen, passende Leistung mit Preis sehen (value = Schlüssel der Leistung).
   data-k-rechnung="wand*35|decke*12": Beispielpreis aus den echten Preisen. */
(() => {
  "use strict";
  const { el } = K, raete = [...document.querySelectorAll("[data-k-rat]")];
  let S = null;
  const finde = k => S && S.services.find(s => s.key === k);
  function mal(form) {
    const c = form.querySelector("input:checked"), aus = form.parentElement.querySelector(".k-rat-aus");
    if (!c || !aus) return;
    const s = finde(c.value), d = c.dataset;
    aus.replaceChildren(el("h3", null, d.h || (s ? s.name : "")), el("p", null, d.t),
      ...s ? [el("p", { class: "k-start-price" }, K.price(s)), s.unit ? "" : el("p", null, s.min ? K.dur(s.min) : "")] : [],
      el("p", { class: "k-row" }, s ? el("a", { class: "k-btn", href: `${form.dataset.kRat}?l=${s.id}` }, form.dataset.knopf || "Zeit aussuchen") : "", d.seite ? el("a", { class: "k-link", href: d.seite + ".html" }, "Mehr dazu") : ""));
  }
  function summen() {
    document.querySelectorAll("[data-k-rechnung]").forEach(n => {
      const l = n.dataset.kRechnung.split("|").map(x => { const [k, m = 1] = x.split("*"); return [finde(k), +m]; });
      if (l.every(([s]) => s)) n.textContent = (l.some(([s]) => s.price_type === "ab") ? "ab\u00a0" : "") + K.euro(l.reduce((a, [s, m]) => a + s.price * m, 0));
    });
  }
  raete.forEach(f => { f.addEventListener("input", () => mal(f)); f.addEventListener("submit", e => e.preventDefault()); mal(f); });
  K.load().then(v => { S = v; raete.forEach(mal); summen(); }, () => {});
})();
