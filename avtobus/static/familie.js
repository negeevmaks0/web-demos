/* Хто їде: підсумок і перехід у заявку. */
(() => {
  "use strict";
  const { el, zaehler } = B, f = document.querySelector("#familie"), aus = document.querySelector(".ergebnis"), w = { e: 1, k: 1, p: 0 };
  const malen = () => {
    const n = w.e + w.k + w.p, r = w.k + w.p;
    aus.replaceChildren(el("b", null, n), el("p", null, n ? `${B.wort(n, "місце", "місця", "місць")} в автобусі. ${r ? `Знижку просимо для ${r} з ${n}.` : "Знижка тут не потрібна."}` : "Додайте хоча б одного пасажира."), n ? el("a", { class: "knopf", href: `bronuvannia.html?e=${w.e}&k=${w.k}&p=${w.p}` }, "Далі до заявки") : "");
  };
  f.append(...[["e", "Дорослі"], ["k", "Діти"], ["p", "Пенсіонери"]].map(([k, t]) => zaehler(t, w[k], 0, v => { w[k] = v; malen(); })));
  malen();
})();
