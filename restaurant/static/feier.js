/* Rechner für Feiern: Gäste, Kinder zur Hälfte, Getränke. Der Text wandert in die E-Mail */
(() => {
  "use strict";
  const box = document.getElementById("rechner"), f = box.querySelector("form"), out = box.querySelector("output"), mail = document.getElementById("feier-mail"), ziel = mail.getAttribute("href").split("?")[0];
  const zahl = (e, a, z) => Math.min(z, Math.max(a, Math.round(+e.value) || a)), euro = n => n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0 }) + " €";
  function rechne() {
    const [preis, min, max] = f.p.value.split(",").map(Number), n = zahl(f.n, 1, 99), k = Math.min(n, zahl(f.k, 0, 99)), g = +f.g.value, art = f.p.selectedOptions[0].text, b = document.createElement("b"), klein = document.createElement("span");
    if (n < min || n > max) { b.textContent = `${art}: ${min} bis ${max} Gäste`; klein.textContent = n > max ? "Mehr passen leider nicht in den Raum." : "Für kleinere Runden reservieren Sie einfach einen Tisch."; }
    else {
      const summe = (n - k) * (preis + g) + k * (preis + Math.min(g, 9)) / 2;
      b.textContent = `Etwa ${euro(summe)}`; klein.textContent = `${art} für ${n} Gäste, ${euro(preis)} pro Person${g ? `, Getränke ${euro(g)}` : ", Getränke zahlt jeder selbst"}.`;
    }
    mail.href = `${ziel}?subject=${encodeURIComponent("Feier: " + art)}&body=${encodeURIComponent(`Guten Tag,\n\nwir möchten bei Ihnen feiern.\nArt: ${art}\nGäste: ${n}, davon Kinder: ${k}\nTag: `)}`;
    out.replaceChildren(b, klein);
  }
  f.addEventListener("input", rechne); f.addEventListener("submit", e => e.preventDefault()); rechne();
})();
