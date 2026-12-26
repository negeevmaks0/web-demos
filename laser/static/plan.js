/* Aus dem Tag des Termins werden die Tage davor und danach */
(() => {
  "use strict";
  const box = document.getElementById("plan"), feld = box.querySelector("[name=d]"), out = box.querySelector("output"), key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; }, heute = new Date(new Date().setHours(0, 0, 0, 0));
  const lang = d => d.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" });
  const TEILE = [[-28, "Ab jetzt nur noch rasieren. Nicht zupfen, nicht wachsen, keine Sonne."], [-14, "Keinen Selbstbräuner mehr benutzen."], [-1, "Die Zone glatt rasieren."], [0, "Ohne Deo und Creme kommen."], [2, "Sport, Sauna und Schwimmbad sind wieder erlaubt."], [21, "Die letzten behandelten Haare fallen aus."], [28, "Bis hierhin die Stelle mit Sonnenschutz eincremen."]];
  function zeige() {
    const t = feld.value ? new Date(feld.value + "T00:00") : null;
    if (!t || isNaN(t)) return;
    const el = (n, x) => { const e = document.createElement(n); e.textContent = x; return e; }, ol = document.createElement("ol");
    for (const [n, x] of TEILE) { const li = document.createElement("li"), d = plus(t, n); li.append(el("strong", n ? lang(d) : "Ihr Termin"), el("span", x + (d < heute ? " Dieser Tag ist schon vorbei, sprechen Sie uns beim Termin darauf an." : ""))); ol.append(li); }
    out.replaceChildren(el("b", lang(t)), ol);
  }
  feld.min = key(heute); feld.value = key(plus(heute, 35)); feld.addEventListener("input", zeige); feld.form.addEventListener("submit", e => e.preventDefault()); zeige();
})();
