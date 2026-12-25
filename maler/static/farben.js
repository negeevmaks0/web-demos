/* Farben an der Wand: das helle Zimmer mal Farbton, nur dort, wo die Maske Wand zeigt (Rot in quer-flaechen2). */
(() => {
  "use strict";
  const { el } = K, cv = document.getElementById("wand"), x = cv.getContext("2d", { willReadFrequently: true }), W = cv.width, H = cv.height;
  const F = [["Wolke", "#f2f0ea", "Weiß mit einem Hauch Wärme. Passt in jedes Zimmer, auch nach Norden."], ["Leinen", "#e3d8c5", "Warm und ruhig. Gut im Flur und überall, wo wenig Sonne hinkommt."],
    ["Sand", "#cfb894", "Macht große Räume gemütlich. Schön zu dunklem Holz."], ["Honig", "#e2b04f", "Bringt Sonne ins Nordzimmer. Eine Wand genügt."],
    ["Pfirsich", "#e6b398", "Weiches Licht am Abend. Beliebt im Schlafzimmer."], ["Ziegel", "#b4644a", "Kräftig und erdig. Schön hinter einem hellen Sofa."],
    ["Salbei", "#a9b59a", "Ruhiges Grün, passt zu Holz und Pflanzen."], ["Wald", "#4f6b58", "Dunkel und gemütlich. Braucht Tageslicht oder gute Lampen."],
    ["Morgenblau", "#b3c8d6", "Kühl und frisch. Gut nach Süden, im Bad und im Büro."], ["Nachtblau", "#2f4c70", "Macht Ecken tief und Bilder leuchtend. Vorher glatt spachteln."],
    ["Kiesel", "#b9b6ae", "Grau mit Beige. Wird auch im Nordzimmer nicht kalt."], ["Pflaume", "#7b5468", "Für Mutige: Esszimmer oder die Wand hinter dem Bett."]];
  const hol = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  let licht = null, maske = null, jetzt = 6;
  const pixel = b => { x.drawImage(b, 0, 0, W, H); return x.getImageData(0, 0, W, H); };
  function streiche() {
    if (!licht) return;
    const c = [1, 3, 5].map(n => (parseInt(F[jetzt][1].slice(n, n + 2), 16) / 255) ** 2.2), aus = new ImageData(new Uint8ClampedArray(licht.data), W, H), d = aus.data, m = maske.data;
    /* Tabelle statt Potenz je Pixel: hält das Antippen flüssig */
    const T = c.map(f => Uint8ClampedArray.from({ length: 256 }, (_, v) => 255 * Math.min(1, (v / 255) ** 2.2 * f * 1.5) ** (1 / 2.2)));
    for (let i = 0; i < d.length; i += 4) { const a = m[i] / 255; if (a > .03) for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - a) + T[k][d[i + k]] * a; }
    x.putImageData(aus, 0, 0);
  }
  const tasten = F.map(([n, f], i) => { const b = el("button", { type: "button", "aria-pressed": "false", onclick: () => { jetzt = i; mal(); } }, el("i"), el("span", null, n)); b.firstChild.style.background = f; return b; });
  document.getElementById("toene").append(...tasten);
  function mal() {
    tasten.forEach((b, i) => b.setAttribute("aria-pressed", String(i === jetzt)));
    document.getElementById("ton").replaceChildren(el("h3", null, F[jetzt][0]), el("p", null, F[jetzt][2]), el("p", { class: "k-row" }, el("a", { class: "k-btn", href: "anfrage.html?t=" + encodeURIComponent(`Wand in ${F[jetzt][0]} streichen. `) }, "Preis für diese Farbe")));
    streiche();
  }
  mal();
  Promise.all([hol("static/quer-bewohnt.webp"), hol("static/quer-flaechen2.webp")]).then(([a, b]) => { licht = pixel(a); maske = pixel(b); streiche(); cv.classList.add("da"); }, () => { cv.parentElement.hidden = true; });
})();
