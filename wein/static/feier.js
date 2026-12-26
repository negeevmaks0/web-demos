/* Rechner für Feiern: Gäste mal Preis, dazu Flaschen */
(() => {
  "use strict";
  const box = document.getElementById("rechner"), f = box.querySelector("form"), out = box.querySelector("output"), zahl = (e, a, z) => Math.min(z, Math.max(a, Math.round(+e.value) || a));
  function rechne() {
    const [preis, min, max] = f.p.value.split(",").map(Number), n = zahl(f.n, 1, 99), saft = Math.min(n, zahl(f.s, 0, 99)), fl = zahl(f.f, 0, 60), b = document.createElement("b"), klein = document.createElement("span");
    if (n < min || n > max) { b.textContent = `Diese Probe geht für ${min} bis ${max} Gäste`; klein.textContent = n > max ? "Wählen Sie eine andere Probe oder schreiben Sie uns, dann decken wir eine zweite Tafel." : "Für kleine Runden passt die Kleine Probe."; }
    else { b.textContent = `Etwa ${(n * preis + fl * 9).toLocaleString("de-DE")} €`; klein.textContent = `${n} Gäste zu je ${preis} €${fl ? `, dazu ${fl === 1 ? "eine Flasche" : fl + " Flaschen"}` : ""}. ${saft ? (saft === 1 ? "Einmal" : saft + " mal") + " Traubensaft statt Wein ist schon dabei." : ""}`; }
    out.replaceChildren(b, klein);
  }
  f.addEventListener("input", rechne); f.addEventListener("submit", e => e.preventDefault()); rechne();
})();
