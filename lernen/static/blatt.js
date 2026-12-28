/* Übungsblatt in A4: Name zum Nachspuren oder Rechenaufgaben. Alles bleibt im Browser. */
(() => {
  "use strict"; const $ = i => document.getElementById(i), NS = "http://www.w3.org/2000/svg", svg = $("blatt"), feld = $("b-name"), hinweis = $("b-hinweis"), form = $("macher");
  const neu = (n, a, ...k) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); e.append(...k); return e; };
  let saat = 1; const wuerfel = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const art = () => form.querySelector("[name=art]:checked").value;
  function name() {
    const roh = feld.value.trim().replace(/\s+/g, " "), gut = [...roh].filter(z => SCHRIFT.kann(z) && !/[\d+=!]/.test(z)).join("").slice(0, 12);
    feld.toggleAttribute("aria-invalid", !!roh && gut !== roh);
    hinweis.textContent = roh && gut !== roh ? "Einige Zeichen können wir nicht schreiben. Es gehen A bis Z, ä, ö, ü, ß und der Bindestrich." : "Bis 12 Buchstaben. Ohne Namen steht „Mama“ auf dem Blatt.";
    return gut;
  }
  function zeile(y, u) { svg.append(neu("rect", { x: 56, y: y - 50 * u, width: 682, height: 50 * u, class: "band" }), ...[-100, -50, 0, 50].map(z => neu("line", { x1: 56, x2: 738, y1: y + z * u, y2: y + z * u, class: "linie" }))); }
  function wort(w, x0, y, u, klasse, punkt) { SCHRIFT.striche(w).forEach(s => { svg.append(neu("path", { d: s.d, transform: `translate(${x0 + s.x * u} ${y}) scale(${u})`, class: klasse })); if (punkt) { const [, a, b] = s.d.match(/^M(-?[\d.]+) (-?[\d.]+)/); svg.append(neu("circle", { cx: x0 + (s.x + +a) * u, cy: y + b * u, r: 3.4, class: "anfang" })); } }); }
  function malen() {
    const n = name(), a = art(), oben = neu("text", { x: 56, y: 82, class: "titel" }, a === "name" ? "Spure nach und schreibe selbst" : a === "mal" ? "Einmaleins" : `Plus und Minus bis ${a.slice(4)}`);
    svg.replaceChildren(neu("rect", { width: 794, height: 1123, class: "papier" }), oben, neu("text", { x: 738, y: 82, class: "klein", "text-anchor": "end" }, a === "name" || !n ? "Datum: ____________" : `${n}, Datum: ____________`)); $("b-neu").hidden = a === "name";
    if (a === "name") {
      const w = n || "Mama", b = SCHRIFT.breite(w), u = Math.min(.92, 660 / b), schritt = Math.max(116, 210 * u * .82), viele = Math.floor((1050 - 190) / schritt) + 1;
      for (let r = 0; r < viele; r++) { const y = 210 + r * schritt; zeile(y, u); const platz = b * u + 34 * u + 16, mal = Math.max(1, Math.floor((676 + 34 * u) / platz)), leer = r >= viele - 2;
        for (let i = 0; i < (leer ? 0 : mal); i++) wort(w, 62 + i * platz, y, u, r === 0 && i === 0 ? "voll" : "spur", r === 0 || i === 0); }
    } else {
      const z = wuerfel(saat * 7919 + a.length * 31), ganz = (v, b) => v + Math.floor(z() * (b - v + 1)), G = +a.slice(4), alt = new Set();
      for (let i = 0; i < 24; i++) { let s, v = 0; do { if (a === "mal") s = `${ganz(2, 10)} · ${ganz(1, 10)} =`; else if (z() < .5) { const e = ganz(Math.ceil(G * .3), G), p = ganz(1, e - 1); s = `${p} + ${e - p} =`; } else { const p = ganz(Math.ceil(G * .3), G); s = `${p} − ${ganz(1, p)} =`; } } while (alt.has(s) && v++ < 60); alt.add(s);
        const x0 = i % 2 ? 420 : 56, y = 190 + (i >> 1) * 72; svg.append(neu("text", { x: x0 + 150, y, class: "aufgabe", "text-anchor": "end" }, s), neu("rect", { x: x0 + 168, y: y - 32, width: 74, height: 44, rx: 6, class: "kasten" })); }
    }
    svg.append(neu("text", { x: 56, y: 1086, class: "klein" }, document.querySelector(".k-logo span").textContent + ", Übungsblatt"));
  }
  form.addEventListener("submit", e => e.preventDefault()); feld.addEventListener("input", malen); form.addEventListener("change", malen);
  $("b-neu").addEventListener("click", () => { saat = 1 + Math.floor(Math.random() * 99999); malen(); }); $("b-druck").addEventListener("click", () => print()); malen();
})();
