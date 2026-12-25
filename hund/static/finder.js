/* "Sie sind nicht sicher?": Beobachtung antippen, passende Leistung mit Preis sehen. */
(() => {
  "use strict";
  const el = K.el, feld = document.querySelector("#finder fieldset"), rat = document.querySelector("#rat");
  const L = [["Die Bürste bleibt hängen", "Komplettpflege klein", "komplett", "Knoten müssen vor dem Bad heraus. Wir sehen uns an, was sich retten lässt und was kürzer muss."],
    ["Er haart überall", "Baden und Föhnen klein", "baden", "Das ist Unterwolle. Beim Föhnen fällt sie heraus, danach ist zu Hause für Wochen Ruhe."],
    ["Es klackert auf dem Boden", "Krallen", "krallen", "Die Krallen sind zu lang. Kürzen dauert 15 Minuten und geht auch ohne Bad."],
    ["Raues Fell steht ab", "Trimmen von Hand", "trimmen", "Das alte Haar ist reif. Wir zupfen es heraus, dann wächst es fest und farbig nach."],
    ["Er riecht, obwohl er sauber ist", "Ohren und Augen", "krallen", "Oft sind es die Ohren. Wir sehen nach. Wirken sie entzündet, geht es zuerst zum Tierarzt."],
    ["Er ist noch ein Welpe", "Welpen zum Kennenlernen", "welpen", "Ab etwa zwölf Wochen. Schnuppern, Föhn hören, viel Lob, noch kein Schnitt."],
    ["Meine Katze hat Knoten", "Katze kämmen und entfilzen", "katzen", "Bitte nicht selbst schneiden, die Haut liegt oft mit im Knoten. Wir lösen sie Stück für Stück."]];
  let st = null, i = 0;
  function mal() { const [, name, seite, text] = L[i], s = st && st.services.find(x => x.name === name), nach = / klein$/.test(name);
    rat.replaceChildren(el("h3", {}, name.replace(/ klein$/, "")), el("p", {}, text), s ? el("p", { class: "preis" }, nach ? "ab " + K.price(s).replace(/^ab\s/, "") : K.price(s)) : "", s ? el("p", {}, nach ? "Der Preis richtet sich nach der Größe." : K.dur(s.min)) : "",
      el("p", { class: "k-row" }, s ? el("a", { class: "k-btn", href: "termin.html?l=" + s.id }, "Zeit aussuchen") : "", el("a", { class: "k-link", href: `leistung-${seite}.html` }, "Mehr dazu"))); }
  feld.append(...L.map(([t], n) => el("label", {}, el("input", { type: "radio", name: "s", value: String(n), checked: n === 0, onchange: () => { i = n; mal(); } }), el("span", {}, t))));
  mal(); K.load().then(v => { st = v; mal(); }, () => {});
})();
