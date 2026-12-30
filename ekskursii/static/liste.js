/* Список поездок по городу посадки, ближайшая поездка, таблица города. */
(() => {
  "use strict";
  const { el, D } = B, box = document.querySelector("#staedte"), ziel = document.querySelector("#touren"), arten = document.querySelector("#arten");
  if (!ziel) return;
  const frage = new URLSearchParams(location.search).get("g");
  let stadt = D.staedte.includes(frage) ? frage : B.merk("stadt") || "", art = "";
  if (!D.staedte.includes(stadt)) stadt = "";
  const knopf = (t, an, fn) => el("button", { type: "button", "aria-pressed": String(an), onclick: fn }, t);
  function malen(fokus) {
    box.replaceChildren(...D.staedte.map(s => knopf(s, s === stadt, () => { stadt = stadt === s ? "" : s; B.merk("stadt", stadt); malen(["b", s]); })));
    if (arten) arten.replaceChildren(...[["1", "Без ночи в дороге"], ["2", "Выезд вечером"]].map(([k, t]) => knopf(t, art === k, () => { art = art === k ? "" : k; malen(["a", t]); })));
    const l = T.naechste().filter(({ r }) => (!stadt || r.von[stadt]) && (!art || (r.naechte === 0) === (art === "1")));
    document.querySelector("#treffer").textContent = stadt ? l.length ? `Из города ${stadt}: ${l.length} ${B.wort(l.length, "поездка", "поездки", "поездок")}. Цена и время уже для этой посадки.` : `Из города ${stadt} таких поездок сейчас нет. Уберите фильтр или напишите нам.` : "Выберите свой город, и появятся точная цена и время посадки.";
    ziel.replaceChildren(...l.map(({ r, d }) => {
      const v = stadt && r.von[stadt];
      return el("li", null, el("a", { href: `poezdka-${r.id}.html?d=${d}${stadt ? "&g=" + encodeURIComponent(stadt) : ""}#zapis` },
        el("img", { src: D.st[r.id], alt: "", width: 960, height: 720, loading: "lazy" }),
        el("span", { class: "t-datum" }, el("b", null, T.span(r, d)), el("small", null, r.naechte ? `${B.tag(d)}, ${T.tage(r)}` : `${B.tag(d)}, один день`)),
        el("span", { class: "t-ziel" }, el("b", null, r.titel), el("small", null, r.kurz)),
        el("span", { class: "t-zeit" }, v ? [el("b", null, v[0] || "Вечером"), el("small", null, v[0] ? (v[2] ? `ночь на ${T.kurztag(B.plus(d, 1))}` : "посадка") : "время пришлём")] : [el("b", null, `${Object.keys(r.von).length} ${B.wort(Object.keys(r.von).length, "город", "города", "городов")}`), el("small", null, "для посадки")]),
        el("span", { class: "t-preis" }, el("b", null, v ? T.eur(v[1]) : T.preis(r)), el("small", null, !r.preis0 ? "с человека" : ""))));
    }));
    if (fokus) [...(fokus[0] === "b" ? box : arten).children].find(b => b.textContent === fokus[1])?.focus();
  }
  malen();
})();
