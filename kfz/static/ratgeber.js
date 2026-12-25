/* Ratgeber: Warnlampen zum Antippen und Rechner für die nächste HU. */
(() => {
  "use strict";
  const { el } = K, NS = "http://www.w3.org/2000/svg", tafel = document.getElementById("lampen"), text = document.getElementById("lampe");
  /* Name, Farbe, Zeichen, Weiterfahren, Erklärung, Leistung */
  const L = [
    ["Öldruck", "rot", "M4 20l7 3 4-4h14l6 5 7-6M11 23v13h20l8-14M19 19v-5h6M15 14h14|M43 27c-2 3-3 5-3 6a3 3 0 006 0c0-1-1-3-3-6z", "Nein, sofort anhalten", "Motor aus und stehen lassen. Dem Motor fehlt Öl, jede Minute macht den Schaden größer. Ölstand prüfen und uns schreiben.", "oel"],
    ["Kühlwasser", "rot", "M24 30V8M24 12h7M24 19h7M10 36c3-3 5-3 8 0s5 3 8 0 5-3 8 0 4 2 5 1|M24 24a5 5 0 110 10 5 5 0 010-10z", "Nein, anhalten und abkühlen lassen", "Der Motor wird zu heiß. Mindestens eine halbe Stunde warten, den Deckel nie heiß öffnen. Danach bitte zu uns.", "fehler"],
    ["Bremse", "rot", "M24 11a13 13 0 110 26 13 13 0 010-26zM8 10a20 20 0 000 28M40 10a20 20 0 010 28M24 17v9|M24 30a1.6 1.6 0 110 3.2 1.6 1.6 0 010-3.2z", "Erst die Handbremse prüfen", "Ist sie gelöst und die Lampe bleibt an, fehlt Bremsflüssigkeit oder die Beläge sind am Ende. Dann bitte nicht weiterfahren.", "bremsen-pruefen"],
    ["Batterie", "rot", "M6 15h36v21H6zM12 15v-4h6v4M30 15v-4h6v4M11 25h8M29 25h8M33 21v8", "Nur noch kurz", "Die Batterie wird nicht mehr geladen. Radio, Heizung und Sitzheizung aus und direkt zur nächsten Werkstatt.", "batterie"],
    ["Motor", "gelb", "M15 15h14M22 15v-4M17 11h10M12 19h6l3-4h9l4 5h4v5h5v-5h2v16h-2v-5h-4l-4 6H18l-5-5H9M9 21v13M9 27H4M4 22v11", "Ja, aber bald zu uns", "Der Computer hat einen Fehler gespeichert. Blinkt die Lampe, fahren Sie langsam und direkt in die Werkstatt.", "fehler"],
    ["ABS", "gelb", "M24 11a13 13 0 110 26 13 13 0 010-26zM8 10a20 20 0 000 28M40 10a20 20 0 010 28|T", "Ja, mit mehr Abstand", "Die normale Bremse geht noch. Bei einer Vollbremsung können die Räder aber blockieren.", "fehler"],
    ["Reifendruck", "gelb", "M14 9C6 18 6 28 13 36h22c7-8 7-18-1-27M13 36v4M19 36v4M24 36v4M29 36v4M35 36v4M24 14v11|M24 29a1.6 1.6 0 110 3.2 1.6 1.6 0 010-3.2z", "Ja, bis zur nächsten Tankstelle", "Reifen ansehen, Druck prüfen und auffüllen. Kommt die Lampe wieder, steckt vielleicht ein Nagel drin.", "reifen"],
    ["Licht", "gelb", "M24 15a9 9 0 110 18 9 9 0 010-18zM24 5v5M24 38v5M5 24h5M38 24h5M11 11l3 3M34 34l3 3M37 11l-3 3M14 34l-3 3M24 19v6|M24 27.4a1.5 1.5 0 110 3 1.5 1.5 0 010-3z", "Ja, am Tag", "Eine Birne ist ausgefallen. Bei Dunkelheit bitte nicht mehr fahren. Der Tausch dauert meistens nur ein paar Minuten.", "fehler"]];
  let i = 0, S = null;
  const s = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; return e; };
  function zeichen(d) {
    const [linie, voll] = d.split("|"), g = s("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" });
    g.append(s("path", { d: linie, fill: "none", stroke: "currentColor", "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    if (voll === "T") g.append(s("text", { x: 24, y: 28, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: "currentColor" }, "ABS"));
    else if (voll) g.append(s("path", { d: voll, fill: "currentColor" }));
    return g;
  }
  const knoepfe = L.map(([n, farbe, d], k) => el("button", { type: "button", class: farbe, "aria-pressed": "false", onclick: () => { i = k; mal(); } }, zeichen(d), el("span", null, n)));
  tafel.append(...knoepfe);
  function mal() {
    knoepfe.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    const [n, farbe, , darf, t, key] = L[i], x = S && S.services.find(v => v.key === key);
    text.className = "l-text " + farbe;
    text.replaceChildren(el("h3", null, n), el("dl", null, el("dt", null, "Weiterfahren?"), el("dd", null, darf)), el("p", null, t),
      x ? el("p", { class: "k-row" }, el("a", { class: "k-btn", href: "termin.html?l=" + x.id }, "Tag aussuchen"), el("span", null, `${x.name}, ${K.price(x)}`)) : "");
  }
  mal(); K.load().then(v => { S = v; mal(); }, () => {});

  const form = document.getElementById("hu"), heute = new Date(), wahl = (l, w) => el("select", null, l.map(([v, t]) => el("option", { value: v, selected: v === w }, t)));
  const art = wahl([["24", "Letzte HU"], ["36", "Neuwagen, erste Zulassung"]], "24"), monat = wahl(K.MN.map((m, k) => [String(k), m]), String(heute.getMonth()));
  const jahr = wahl(Array.from({ length: 5 }, (_, k) => [String(heute.getFullYear() - k)].concat(String(heute.getFullYear() - k))), String(heute.getFullYear() - 1)), aus = el("output", { class: "k-breit" });
  const feld = (t, f, k) => el("label", { class: k || "" }, t, f);
  form.append(feld("Ich rechne ab", art, "k-breit"), feld("Monat", monat), feld("Jahr", jahr), aus);
  function rechne() {
    const d = new Date(+jahr.value, +monat.value + +art.value, 1), rest = (d.getFullYear() - heute.getFullYear()) * 12 + d.getMonth() - heute.getMonth();
    aus.replaceChildren(el("b", null, `${K.MN[d.getMonth()]} ${d.getFullYear()}`),
      rest < 0 ? "Das Datum ist vorbei. Bitte bald einen Tag aussuchen." : rest === 0 ? "Das ist diesen Monat. Wir bereiten das Auto gern vor." : rest < 3 ? "Jetzt ist ein guter Zeitpunkt, das Auto vorbereiten zu lassen." : `Noch ${rest} Monate. Tragen Sie es sich in den Kalender ein.`);
  }
  form.addEventListener("input", rechne); form.addEventListener("submit", e => e.preventDefault()); rechne();
})();
