/* Sechs Strähnen zum Antippen. Töne und Farbwechsel der ganzen Seite kommen aus haar.js. */
(() => {
  "use strict";
  const el = K.el, reihe = document.getElementById("toene"), text = document.getElementById("ton");
  /* Nachfärben, Pflege, steht gut zu; Reihenfolge wie TONES */
  const D = [["alle 4 bis 5 Wochen", "Farbshampoo, lauwarm spülen", "Sommersprossen, helle Haut, grüne Augen"], ["alle 4 Wochen", "Rot verblasst am schnellsten, alle zwei Wochen eine Kur", "dunkle Augen und kühle Haut"], ["alle 6 bis 8 Wochen", "Wenig Aufwand, mildes Shampoo genügt", "fast allen, auch beim ersten Färben"],
    ["alle 5 bis 6 Wochen", "Ein Tropfen Öl in die Spitzen hält den Glanz", "kräftigen Augenbrauen und klaren Linien"], ["alle 6 Wochen", "Einmal in der Woche eine Kur", "warmer Haut und blauen Augen"], ["alle 6 Wochen", "Alle zwei Wochen ein Shampoo gegen Gelb", "kühler Haut und grauen Augen"]];
  const tasten = TONES.map(([n], i) => { const b = el("button", { type: "button", "aria-pressed": "false", onclick: () => { LOOK.tone = i; wear(i); mal(i); } }, el("i"), el("span", {}, n)); b.firstChild.style.backgroundImage = strand(i, 150, 230, 620); return b; });
  reihe.append(...tasten);
  function mal(i) {
    tasten.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    const zeile = (a, b) => el("div", {}, el("dt", {}, a), el("dd", {}, b));
    text.replaceChildren(el("div", {}, el("h3", {}, TONES[i][0]), el("p", {}, TONES[i][5])), el("dl", {}, zeile("Nachfärben", D[i][0]), zeile("Pflege", D[i][1]), zeile("Steht gut zu", D[i][2])));
  }
  mal(LOOK.tone);
})();
