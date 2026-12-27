/* Wohnung zusammenstellen: Stückzahlen und Summe aus den günstigsten Preisen, die gerade im Angebot sind. */
(() => {
  "use strict";
  const { L, W, el, D } = R, ort = document.querySelector("[data-baukasten]");
  const RAEUME = [[L("Schlafen", "Спальня"), ["bett", "schrank", "kommode"]], [L("Wohnen", "Гостиная"), ["sofa", "tisch", "wohnen"]], [L("Küche und Bad", "Кухня и ванная"), ["kueche", "kuehl", "wasch", "spuel"]]];
  const frei = R.lesen().artikel.filter(a => a.status === "frei"), billig = art => frei.filter(a => a.art === art).sort((a, b) => (a.ohne || a.preis) - (b.ohne || b.preis))[0], n = {};
  const summe = el("p", { class: "preis", role: "status" }), was = el("ul"), form = el("form", { "data-form": "wohnung", novalidate: true });
  function rechnen() { const l = Object.entries(n).filter(([, z]) => z); summe.textContent = l.length ? L("ab ", "от ") + R.eur(l.reduce((s, [k, z]) => s + z * (billig(k).ohne || billig(k).preis), 0)) : R.eur(0); was.replaceChildren(...l.map(([k, z]) => el("li", null, `${z} × ${W(D.arten[k])}`))); }
  const zeile = art => { const a = billig(art); if (!a) return null; const z = el("output", null, "0"), s = d => { n[art] = Math.max(0, Math.min(9, (n[art] || 0) + d)); z.textContent = n[art]; w.disabled = !n[art]; rechnen(); }, w = el("button", { type: "button", disabled: true, "aria-label": L(`${W(D.arten[art])}: weniger`, `${W(D.arten[art])}: меньше`), onclick: () => s(-1) }, "−");
    return el("li", null, el("img", { src: R.bild(a.fotos[0]), alt: "", width: 72, height: 72, loading: "lazy" }), el("span", null, W(D.arten[art]), el("small", null, L("ab ", "от ") + R.eur(a.ohne || a.preis))), w, z, el("button", { type: "button", "aria-label": L(`${W(D.arten[art])}: mehr`, `${W(D.arten[art])}: больше`), onclick: () => s(1) }, "+")); };
  ort.append(el("div", null, RAEUME.map(([t, l]) => el("section", null, el("h2", null, t), el("ul", { class: "zaehler bilder" }, l.map(zeile))))), el("aside", null, el("h2", null, L("Ihre Wohnung", "Ваша квартира")), summe, el("p", { class: "leise" }, L("Gerechnet mit dem günstigsten Stück jeder Art, Betten ohne Matratze. Lieferung und Aufbau kommen dazu.", "Считаем по самой низкой цене каждого вида, кровати без матраса. Доставка и сборка отдельно.")), was, form));
  window.WOHNUNG = () => Object.entries(n).filter(([, z]) => z).map(([k, z]) => [k, z]); rechnen();
})();
