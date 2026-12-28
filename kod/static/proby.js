/* Kleine Versuche auf den Seiten der Richtungen: data-probe = web | foto | python | roblox | cpp */
(() => {
  "use strict";
  const { el } = B, NS = "http://www.w3.org/2000/svg", root = document.querySelector("[data-probe]"); if (!root) return;
  const regler = (t, min, max, v, fn, step = 1) => { const o = el("b", null, v), i = el("input", { type: "range", min, max, step, value: v, oninput: e => { o.textContent = e.target.value; fn(+e.target.value); } }); return el("label", { class: "regler" }, el("span", null, t, o), i); }, code = el("pre", { class: "code", tabindex: "0", "aria-label": "Код" });
  const P = {
    web() {
      const z = { h: 44, r: 12, g: 30, t: "Мій перший сайт" }, seite = el("div", { class: "mini-seite" }, el("div", { class: "mini-b" }, el("i"), el("i"), el("i")), el("div", { class: "mini-i" })), inn = seite.lastChild, h = el("strong"), k = el("span", { class: "mini-k" }, "Привіт"); inn.append(h, el("p", null, "Тут може бути розповідь про кота, гру або команду."), k);
      const zeig = () => { h.textContent = z.t || " "; h.style.fontSize = z.g + "px"; inn.style.background = `hsl(${z.h} 70% 90%)`; k.style.background = `hsl(${z.h} 65% 32%)`; k.style.borderRadius = z.r + "px"; code.textContent = `<h1>${z.t}</h1>\n<button>Привіт</button>\n\nbody   { background: hsl(${z.h} 70% 90%); }\nh1     { font-size: ${z.g}px; }\nbutton { border-radius: ${z.r}px; }`; };
      const f = B.feld("Заголовок", { value: z.t, maxlength: 24, oninput: e => { z.t = e.target.value; zeig(); } }); root.append(el("div", null, f.wrap, regler("Колір", 0, 360, z.h, v => { z.h = v; zeig(); }), regler("Розмір заголовка", 18, 44, z.g, v => { z.g = v; zeig(); }), regler("Заокруглення кнопки", 0, 24, z.r, v => { z.r = v; zeig(); })), el("div", null, seite, code)); zeig();
    },
    foto() {
      const z = { brightness: 100, contrast: 100, saturate: 100, "hue-rotate": 0 }, b = el("img", { src: root.dataset.bild, alt: "Троє дітей складають робота", width: 1400, height: 933 }), zeig = () => { b.style.filter = Object.entries(z).map(([k, v]) => `${k}(${v}${k === "hue-rotate" ? "deg" : "%"})`).join(" "); }, r = [["Яскравість", "brightness", 40, 180], ["Контраст", "contrast", 40, 200], ["Насиченість", "saturate", 0, 250], ["Відтінок", "hue-rotate", -180, 180]], box = el("div");
      const neu = () => { box.replaceChildren(...r.map(([t, k, a, e]) => regler(t, a, e, z[k], v => { z[k] = v; zeig(); })), el("div", { class: "wahl" }, [["Старе кіно", [105, 120, 0, 0]], ["Літо", [110, 105, 150, -8]], ["Космос", [90, 130, 160, 150]], ["Як було", [100, 100, 100, 0]]].map(([t, w]) => el("button", { type: "button", onclick: () => { Object.keys(z).forEach((k, i) => { z[k] = w[i]; }); neu(); zeig(); } }, t)))); };
      neu(); root.append(box, el("div", { class: "foto-r" }, b));
    },
    python() {
      let n = 5, z = "*"; const aus = el("pre", { class: "ausgabe", "aria-live": "polite" }), zeig = () => { code.textContent = `for i in range(1, ${n + 1}):\n    print("${z}" * i)`; aus.textContent = Array.from({ length: n }, (_, i) => z.repeat(i + 1)).join("\n"); }, w = B.wahl("З чого будуємо?", ["*", "#", "@", "о"].map(x => [x, x]), z, v => { z = v; zeig(); });
      root.append(el("div", null, regler("Скільки рядків", 1, 9, n, v => { n = v; zeig(); }), w.wrap, code), aus); zeig();
    },
    cpp() {
      let v = 42; const o = el("b", { class: "gross-z", "aria-live": "polite" }), l = el("div", { class: "lampen", role: "group", "aria-label": "Вісім лампочок" }), zeig = () => { o.textContent = v; code.textContent = `byte lampy = 0b${v.toString(2).padStart(8, "0")};\nSerial.println(lampy);  // ${v}`; [...l.children].forEach((b, i) => b.setAttribute("aria-pressed", String(!!(v & 128 >> i)))); };
      for (let i = 0; i < 8; i++) l.append(el("button", { type: "button", "aria-pressed": "false", "aria-label": `Лампочка ${128 >> i}`, onclick: () => { v ^= 128 >> i; zeig(); } }, el("i"), el("span", null, 128 >> i))); root.append(el("div", null, l, code), el("div", null, o, el("p", null, "Увімкнені лампочки додаються. Спробуй скласти свій вік."))); zeig();
    },
    roblox() {
      const N = 6, h = Array.from({ length: N }, () => Array(N).fill(0)); h[0][0] = 4; h[0][1] = 3; h[1][0] = 3; h[0][2] = 2; h[2][0] = 2; h[1][1] = 1; h[0][3] = 1; h[3][0] = 1; let farbe = 0, minus = false; const F = [["Трава", "#5f9e4b", "#4a7f3a", "#3a662e"], ["Цегла", "#c9604a", "#a84a37", "#863a2b"], ["Вода", "#5b9bd0", "#4580b2", "#356791"], ["Пісок", "#e8c66a", "#c9a64c", "#a88839"]], f = h.map(z => z.map(() => 0)), s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 640 520"); s.setAttribute("class", "insel"); s.setAttribute("aria-label", "Острів із блоків"); s.setAttribute("role", "group"); f[0][0] = f[0][1] = f[1][0] = 1; f[3][3] = f[4][3] = f[3][4] = 2;
      const poly = (p, c) => { const e = document.createElementNS(NS, "polygon"); e.setAttribute("points", p.map(q => q.join(",")).join(" ")); e.setAttribute("fill", c); return e; };
      function zeig() {
        const akt = document.activeElement && document.activeElement.dataset.ort; s.replaceChildren(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const X = 320 + (c - r) * 50, Y = 180 + (c + r) * 25 - h[r][c] * 30, u = 24 + h[r][c] * 30, [n, o, l, d] = F[f[r][c]], g = document.createElementNS(NS, "g"); g.append(poly([[X - 50, Y], [X, Y + 25], [X, Y + 25 + u], [X - 50, Y + u]], l), poly([[X + 50, Y], [X, Y + 25], [X, Y + 25 + u], [X + 50, Y + u]], d), poly([[X, Y - 25], [X + 50, Y], [X, Y + 25], [X - 50, Y]], o)); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.dataset.ort = r + "," + c; g.setAttribute("aria-label", `${n}, рядок ${r + 1}, місце ${c + 1}, висота ${h[r][c]}`); const tu = () => { h[r][c] = Math.max(0, Math.min(5, h[r][c] + (minus ? -1 : 1))); if (!minus) f[r][c] = farbe; zeig(); }; g.addEventListener("click", tu); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tu(); } }); s.append(g); }
        if (akt) { const e = s.querySelector(`[data-ort="${akt}"]`); if (e) e.focus({ preventScroll: true }); } const sum = h.flat().reduce((a, b) => a + b, 0); code.textContent = `local block = Instance.new("Part")\nblock.Material = "${["Grass", "Brick", "Water", "Sand"][farbe]}"\nblock.Parent = workspace\n-- блоків на острові: ${sum}`;
      }
      const w = B.wahl("Блок", F.map((x, i) => [i, x[0]]), 0, v => { farbe = v; zeig(); }), m = B.wahl("Дія", [[false, "Поставити"], [true, "Прибрати"]], false, v => { minus = v; }); root.append(el("div", null, w.wrap, m.wrap, code), el("div", null, s)); zeig();
    }
  };
  P[root.dataset.probe]();
})();
