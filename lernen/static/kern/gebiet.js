/* „Kommen Sie zu mir?“ Postleitzahl gegen das Gebiet aus firma.toml. */
(() => {
  "use strict";
  const { el } = K, box = document.getElementById("gebiet");
  if (!box) return;
  async function start() {
    let S;
    try { S = await K.load(); } catch (e) { return K.loadError(box, e, start); }
    const area = S.requests && S.requests.area;
    if (!area) return box.replaceChildren(el("p", null, "Schreiben Sie uns kurz, wo es ist: ", K.mailUs("Nachricht schreiben"), "."));
    const f = K.field({ label: "Postleitzahl", attr: { inputmode: "numeric", autocomplete: "postal-code", maxlength: 5 } }), out = el("div", { class: "k-answer", role: "status" });
    const show = () => {
      const v = f.value;
      if (!/^\d{5}$/.test(v)) return out.replaceChildren();
      const ok = area.plz.some(p => v.startsWith(p));
      out.replaceChildren(el("p", { class: ok ? "k-near k-yes" : "k-near" }, ok ? "Ja, dorthin kommen wir." : "Das ist weiter weg. Bei größeren Arbeiten kommen wir trotzdem, fragen Sie einfach."), el("a", { class: "k-btn", href: "anfrage.html?plz=" + v }, "Preis anfragen"));
    };
    f.input.addEventListener("input", show);
    box.addEventListener("submit", e => { e.preventDefault(); if (/^\d{5}$/.test(f.value)) show(); else f.fail("Bitte geben Sie 5 Ziffern ein."); });
    box.replaceChildren(f.wrap, out);
  }
  start();
})();
