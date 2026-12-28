/* Labor: Befehle aus Blöcken, der Roboter fährt über Kästchenpapier. data-labor = Nummern der Aufgaben. */
(() => {
  "use strict";
  const { el } = B, NS = "http://www.w3.org/2000/svg", RI = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  /* S Start (Blick nach rechts), Z Ziel, X Start = Ziel, * Akku, # Wand; max = erlaubte Blöcke */
  const LEVEL = [
    { t: "Доведи робота до прапорця.", h: "Потрібно три кроки вперед.", max: 5, k: [".......", ".......", ".S..Z..", ".......", "......."] },
    { t: "Тепер прапорець за рогом.", h: "Повертай робота з його погляду: він їде праворуч, а прапорець вище.", max: 7, k: [".......", "....Z..", ".###...", ".S.....", "......."] },
    { t: "Довга дорога, а блоків лише три.", h: "Блок «Повторити» робить одне й те саме кілька разів.", max: 3, k: [".......", "#######", "S.....Z", "#######", "......."] },
    { t: "Сходинки. Знайди, що повторюється.", h: "Одна сходинка: вперед, ліворуч, вперед, праворуч.", max: 5, k: ["####Z.#", "###..#.", "##..#..", "#..#...", "S.#...."] },
    { t: "Збери всі батарейки й повернися на старт.", h: "Кожна сторона квадрата однакова.", max: 4, k: [".......", "..X.*..", "...#...", "..*.*..", "......."] },
    { t: "Два повтори в одній програмі.", h: "Спершу довга стіна, потім поворот і ще одна.", max: 5, k: ["S....*.", "#####..", "#####..", "#####..", "#####Z."] }
  ];
  const NAME = { go: "Вперед", li: "Ліворуч", re: "Праворуч", wh: "Повторити" }, PFEIL = { go: "M12 20V5M6 11l6-6 6 6", li: "M19 19v-6a4 4 0 0 0-4-4H5M10 4 5 9l5 5", re: "M5 19v-6a4 4 0 0 1 4-4h10M14 4l5 5-5 5", wh: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5" };
  const svg = (n, a, ...k) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); e.append(...k); return e; }, bild = d => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { d }));
  document.querySelectorAll("[data-labor]").forEach(root => {
    const nrs = root.dataset.labor.split(",").map(Number); let fertig = new Set(B.merk("labor") || []), nr = nrs.find(n => !fertig.has(n)) ?? nrs[0], prog = [], ziel = null, laeuft = 0;
    const feld = svg("svg", { viewBox: "0 0 700 500", class: "feld-l", role: "img" }), liste = el("ol", { class: "prog" }), code = el("pre", { class: "code", tabindex: "0", "aria-label": "Те саме мовою Python" }), wort = el("p", { class: "wort", role: "status" }), auf = el("h3"), chips = el("div", { class: "aufg", role: "group", "aria-label": "Завдання" }), zahl = el("span", { class: "zahl-b" });
    const startK = el("button", { class: "knopf", type: "button", onclick: () => laufen() }, "Запустити"), leerK = el("button", { class: "knopf leer", type: "button", onclick: () => { stopp(); prog = []; ziel = null; zeig(); brett(); sag(""); } }, "Почати спочатку");
    const paletten = el("div", { class: "palette-b", role: "group", "aria-label": "Додати команду" }, Object.keys(NAME).map(k => el("button", { type: "button", class: "b-" + k, onclick: () => dazu(k) }, bild(PFEIL[k]), NAME[k])));
    root.append(el("div", { class: "labor-l" }, chips, feld, wort), el("div", { class: "labor-r" }, auf, paletten, el("div", { class: "prog-k" }, el("b", null, "Програма"), zahl), liste, el("div", { class: "reihe-k" }, startK, leerK), code));
    const menge = () => prog.reduce((n, b) => n + 1 + (b.in ? b.in.length : 0), 0), sag = (t, gut) => { wort.textContent = t; wort.classList.toggle("gut", !!gut); };
    function dazu(k) {
      if (laeuft) stopp(); if (menge() >= LEVEL[nr].max) { sag(`Тут вистачить ${LEVEL[nr].max} ${B.wort(LEVEL[nr].max, "блока", "блоків", "блоків")}. Прибери зайвий.`); return; }
      if (k === "wh") { ziel = { k, n: 3, in: [] }; prog.push(ziel); } else (ziel && prog.includes(ziel) ? ziel.in : prog).push({ k }); brett(); sag(""); zeig();
    }
    const weg = (l, b) => { stopp(); l.splice(l.indexOf(b), 1); if (b === ziel) ziel = null; brett(); zeig(); startK.focus(); };
    function block(b, l) {
      const x = el("button", { type: "button", class: "weg", "aria-label": `Прибрати: ${NAME[b.k]}`, onclick: () => weg(l, b) }, "×"); b.li = null;
      if (b.k !== "wh") return b.li = el("li", { class: "b-" + b.k }, el("div", { class: "zeile" }, bild(PFEIL[b.k]), el("span", null, NAME[b.k]), x));
      const o = el("output", null, b.n), kn = (t, d) => el("button", { type: "button", "aria-label": d > 0 ? "Більше повторів" : "Менше повторів", onclick: () => { b.n = Math.max(2, Math.min(9, b.n + d)); o.textContent = b.n; stopp(); brett(); python(); } }, t);
      return b.li = el("li", { class: "b-wh" + (b === ziel ? " offen" : "") }, el("div", { class: "zeile" }, bild(PFEIL.wh), el("span", null, "Повторити"), kn("−", -1), o, kn("+", 1), x), b.in.length ? el("ol", null, b.in.map(y => block(y, b.in))) : el("p", { class: "hier" }, "Додай сюди команди"), el("button", { type: "button", class: "auf-zu", onclick: () => { ziel = b === ziel ? null : b; zeig(); } }, b === ziel ? "Повтор готовий, далі" : "Додати ще сюди"));
    }
    function zeig() {
      liste.replaceChildren(...prog.map(b => block(b, prog))); if (!prog.length) liste.append(el("li", { class: "hier" }, "Натисни команду вгорі, і вона з’явиться тут.")); zahl.textContent = `${menge()} з ${LEVEL[nr].max}`; auf.textContent = LEVEL[nr].t; python();
      chips.replaceChildren(...nrs.map((n, i) => el("button", { type: "button", "aria-pressed": String(n === nr), class: fertig.has(n) ? "fertig" : "", "aria-label": `Завдання ${i + 1}${fertig.has(n) ? ", пройдено" : ""}`, onclick: () => { stopp(); nr = n; prog = []; ziel = null; zeig(); brett(); sag(""); } }, i + 1)));
    }
    function python() { const P = { go: "robot.step()", li: "robot.left()", re: "robot.right()" }; code.textContent = prog.length ? prog.map(b => b.k === "wh" ? `for i in range(${b.n}):\n` + (b.in.length ? b.in.map(y => "    " + P[y.k]).join("\n") : "    pass") : P[b.k]).join("\n") : "# тут з’явиться твій код"; }
    let st, figur;
    function brett() {
      const L = LEVEL[nr]; feld.replaceChildren(); for (let i = 0; i <= 14; i++) feld.append(svg("line", { x1: i * 50, x2: i * 50, y1: 0, y2: 500, class: i % 2 ? "fein" : "grob" })); for (let i = 0; i <= 10; i++) feld.append(svg("line", { y1: i * 50, y2: i * 50, x1: 0, x2: 700, class: i % 2 ? "fein" : "grob" }));
      st = { r: 0, c: 0, d: 0, akku: new Map() }; let fahne = null;
      L.k.forEach((z, r) => [...z].forEach((q, c) => { const X = c * 100, Y = r * 100; if (q === "#") { const g = svg("g", { class: "wand-l" }, svg("rect", { x: X + 5, y: Y + 5, width: 90, height: 90, rx: 8 })); for (let i = 1; i < 9; i++) g.append(svg("path", { d: i < 5 ? `M${X + 5 + i * 20} ${Y + 8}L${X + 8} ${Y + 5 + i * 20}` : `M${X + 92} ${Y + 5 + (i - 4) * 20}L${X + 5 + (i - 4) * 20} ${Y + 92}` })); feld.append(g); }
        if (q === "S" || q === "X") { st.r = r; st.c = c; } if (q === "Z" || q === "X") { fahne = [r, c]; feld.append(svg("path", { class: "fahne", d: `M${X + 34} ${Y + 86}V${Y + 14}L${X + 76} ${Y + 30}L${X + 34} ${Y + 47}` })); }
        if (q === "*") { const g = svg("g", { class: "akku" }, svg("rect", { x: X + 30, y: Y + 34, width: 40, height: 40, rx: 6 }), svg("rect", { x: X + 42, y: Y + 26, width: 16, height: 9 }), svg("path", { d: `M${X + 53} ${Y + 40}l-9 15h12l-9 14` })); feld.append(g); st.akku.set(r + "," + c, g); } }));
      st.fahne = fahne; st.w = 0;
      figur = svg("g", { class: "figur" }, svg("rect", { x: -31, y: -37, width: 20, height: 14, rx: 4, class: "rad" }), svg("rect", { x: 9, y: -37, width: 20, height: 14, rx: 4, class: "rad" }), svg("rect", { x: -31, y: 23, width: 20, height: 14, rx: 4, class: "rad" }), svg("rect", { x: 9, y: 23, width: 20, height: 14, rx: 4, class: "rad" }), svg("rect", { x: -35, y: -29, width: 70, height: 58, rx: 13, class: "leib" }), svg("circle", { cx: 19, cy: -13, r: 9, class: "auge" }), svg("circle", { cx: 19, cy: 13, r: 9, class: "auge" }), svg("circle", { cx: 22, cy: -13, r: 3.6 }), svg("circle", { cx: 22, cy: 13, r: 3.6 }), svg("circle", { cx: -16, cy: 0, r: 5, class: "led" }));
      feld.append(figur); stell(); feld.setAttribute("aria-label", `Поле 7 на 5. Робот у клітинці ${st.c + 1}, рядок ${st.r + 1}, прапорець у клітинці ${fahne[1] + 1}, рядок ${fahne[0] + 1}.`);
    }
    const stell = () => { figur.style.transform = `translate(${st.c * 100 + 50}px,${st.r * 100 + 50}px) rotate(${st.w}deg)`; };
    function stopp() { laeuft++; laeuft = 0; lauf++; startK.disabled = false; liste.querySelectorAll(".jetzt").forEach(x => x.classList.remove("jetzt")); }
    let lauf = 0;
    async function laufen() {
      if (!menge()) { sag("Спершу додай хоча б одну команду."); return; } stopp(); brett(); const ich = ++lauf; laeuft = 1; startK.disabled = true; sag(""); const L = LEVEL[nr], schlaf = ms => new Promise(r => setTimeout(r, ms)), folge = prog.flatMap(b => b.k === "wh" ? Array.from({ length: b.n }, () => b.in).flat() : [b]), tempo = B.ruhig ? 60 : folge.length > 10 ? 260 : 400; await schlaf(120);
      for (const b of folge) {
        if (ich !== lauf) return; liste.querySelectorAll(".jetzt").forEach(x => x.classList.remove("jetzt")); if (b.li) b.li.classList.add("jetzt");
        if (b.k === "go") { const [r, c] = [st.r + RI[st.d][0], st.c + RI[st.d][1]], q = L.k[r] && L.k[r][c]; if (!q || q === "#") { figur.classList.add("bumm"); await schlaf(300); if (ich !== lauf) return; figur.classList.remove("bumm"); stopp(); sag(q ? "Стіна. Подивись, на якій команді робот зупинився." : "Далі аркуш закінчується. Прибери один крок."); return; } st.r = r; st.c = c; } else { st.d = (st.d + (b.k === "re" ? 1 : 3)) % 4; st.w += b.k === "re" ? 90 : -90; }
        stell(); await schlaf(tempo); if (ich !== lauf) return; const a = st.akku.get(st.r + "," + st.c); if (a) { a.classList.add("weg"); st.akku.delete(st.r + "," + st.c); }
        if (st.r === st.fahne[0] && st.c === st.fahne[1] && !st.akku.size) { stopp(); figur.classList.add("jubel"); fertig.add(nr); B.merk("labor", [...fertig]); const i = nrs.indexOf(nr); zeig(); sag(i < nrs.length - 1 ? `Готово! Завдання ${i + 2} трохи складніше.` : "Усі завдання пройдено. Це вже справжнє програмування.", true); return; }
      }
      stopp(); sag(st.akku.size && LEVEL[nr].k.join("").includes("X") ? "Ще не всі батарейки зібрано. " + L.h : "Робот зупинився раніше. " + L.h);
    }
    zeig(); brett();
  });
})();
