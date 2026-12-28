/* Womit anfangen: Alter und Interesse ergeben einen Vorschlag. */
(() => {
  "use strict";
  const { el, wahl } = B, root = document.querySelector("#rozum"), n = id => B.D.richt.find(x => x.id === id); let alter = 10, mag = "";
  const M = { spiel: ["Ігри", a => a < 10 ? ["scratch", "roblox"] : ["roblox", "python"]], malen: ["Малювати", a => a < 10 ? ["foto", "scratch"] : ["foto", "web"]], raetsel: ["Загадки й числа", a => a < 11 ? ["scratch", "python"] : ["python", "cpp"]], bauen: ["Конструювати", a => a < 11 ? ["scratch", "roblox"] : ["cpp", "python"]], zeigen: ["Розповідати про своє", a => a < 9 ? ["foto", "scratch"] : ["web", "foto"]] };
  const aus = el("div", { class: "rat", "aria-live": "polite" }), o = el("b", null, alter), i = el("input", { type: "range", min: 7, max: 17, value: alter, oninput: e => { alter = +e.target.value; o.textContent = alter; zeig(); } }), w = wahl("Що подобається?", Object.entries(M).map(([k, v]) => [k, v[0]]), "", v => { mag = v; zeig(); });
  function zeig() { if (!mag) { aus.replaceChildren(el("p", null, "Оберіть, що дитина любить, і ми підкажемо, з чого почати.")); return; } const [a, b] = M[mag][1](alter).map(n); aus.replaceChildren(el("b", null, a.n), el("p", null, a.r), el("div", { class: "reihe-k" }, el("a", { class: "knopf", href: `napriamky-${a.id}.html` }, "Подивитися напрямок"), el("a", { class: "knopf leer", href: `napriamky-${b.id}.html` }, `Або ${b.n}`))); }
  root.append(el("div", null, el("label", { class: "regler" }, el("span", null, "Скільки років?", o), i), w.wrap), aus); zeig();
})();
