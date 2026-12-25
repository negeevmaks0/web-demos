/* Drei Hunde zum Antippen, daneben die Preise für diese Größe. Start und Seite "Preis nach Größe". */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), el = K.el, waage = $(".waage"), NS = "http://www.w3.org/2000/svg";
  const FORM = {
    klein: ["0 0 200 104", "M6 40c0-5 5-8 11-9l22-6c4-9 12-15 22-14 10 0 16 7 19 16 4 8 12 9 22 9h52c14 0 22 6 24 14 8 2 14-6 18-18 1-4 6-3 5 2-2 18-8 30-20 32 0 8-3 13-6 18v12c0 4-2 6-6 6h-10c-4 0-4-5 0-6l4-2V80H92v14c0 4-2 6-6 6H75c-4 0-4-5 0-6l5-2V80c-10-4-16-12-17-24-1-6-5-9-12-9l-34-1C10 46 6 44 6 40z"],
    mittel: ["0 0 200 150", "M8 44c0-5 4-9 10-10l22-6c5-12 14-18 26-18l6-8c3-3 7-1 7 3l2 14c6 7 8 14 9 22 14 6 30 8 48 8 18 0 28 6 32 16 8 0 14-10 16-24 1-5 7-4 7 1 0 22-7 36-20 40-1 10-4 16-6 22l4 34c0 6-2 9-7 9h-10c-4 0-4-6 0-7l3-2-7-32c-16 4-34 4-52 0l2 32c0 6-2 9-7 9H83c-4 0-4-6 0-7l4-2-4-38c-10-8-15-20-16-34-1-8-6-12-14-12l-34-2C12 52 8 49 8 44z"],
    gross: ["0 0 200 190", "M8 42c0-6 5-9 11-10l20-6c6-12 15-18 27-18 14 0 23 8 27 22 3 12 10 18 22 21 14 3 30 2 42 6 12 4 18 12 19 22 7 2 11 12 11 30 0 12-3 24-7 30-3 3-7 1-6-3 3-12 4-24 0-34-1 10-3 18-5 26l3 44c0 7-3 10-8 10h-11c-5 0-5-6 0-8l3-2-7-42c-14 6-32 7-48 3l1 40c0 7-3 10-8 10H83c-5 0-5-6 0-8l4-2-5-46c-10-10-14-24-15-42-1-12-6-18-16-19l-32-2C12 52 8 48 8 42z"]
  };
  const G = [["klein", "Klein", "bis 10 kg", "Zum Beispiel Yorkshire Terrier, Malteser oder Zwergdackel."], ["mittel", "Mittel", "10 bis 25 kg", "Zum Beispiel Cocker Spaniel, Beagle oder Kleinpudel."], ["groß", "Groß", "über 25 kg", "Zum Beispiel Golden Retriever, Schäferhund oder Königspudel."]];
  let wahl = "klein", st = null;
  function bild(g) { const [v, d] = FORM[g === "groß" ? "gross" : g], s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", v); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; }
  function groesse() {
    const fokus = waage.contains(document.activeElement);
    waage.replaceChildren(...G.map(([k, n, t]) => el("button", { type: "button", "aria-pressed": String(k === wahl), onclick: () => { wahl = k; groesse(); } }, bild(k), el("b", {}, n), el("small", {}, t))));
    if (fokus) waage.querySelector("[aria-pressed=true]").focus();
    $(".gsatz").textContent = G.find(g => g[0] === wahl)[3];
    if (!st) return;
    const l = ["Komplettpflege " + wahl, "Baden und Föhnen " + wahl, "Trimmen von Hand", "Krallen"].map(n => st.services.find(s => s.name === n)).filter(Boolean);
    $(".gpreise").replaceChildren(...l.map(s => el("li", {}, el("a", { href: "termin.html?l=" + s.id }, el("b", {}, s.name.replace(" " + wahl, "")), el("b", {}, K.price(s)), el("span", {}, `${K.dur(s.min)}, ${s.text || ""}`)))));
  }
  groesse();
  const rechnen = () => document.querySelectorAll("[data-k-rechnung]").forEach(n => { const l = n.dataset.kRechnung.split("|").map(x => st.services.find(s => s.name === x)); if (l.every(Boolean)) n.textContent = (l.some(s => /^ab/.test(K.price(s))) ? "ab " : "") + K.euro(l.reduce((a, s) => a + s.price, 0)); });
  K.load().then(v => { st = v; groesse(); rechnen(); }, () => { $(".gpreise").replaceChildren(el("li", {}, el("a", { href: "preise.html" }, el("b", {}, "Zur Preisliste")))); });
})();
