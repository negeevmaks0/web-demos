/* Список поездок по городу посадки, ближайшая поездка, таблица города. */
(() => {
  "use strict";
  const { el, D } = B, box = document.querySelector("#staedte"), ziel = document.querySelector("#touren"), arten = document.querySelector("#arten"), sel = document.querySelector("#stadt-w"), monate = document.querySelector("#monate"), kal = document.querySelector("#kalender"), mehr = document.querySelector("#mehr"); let alles = !mehr;
  if (!ziel && !kal) return;
  const frage = new URLSearchParams(location.search).get("g");
  let stadt = D.staedte.includes(frage) ? frage : B.merk("stadt") || "", art = "", mon = "";
  if (!D.staedte.includes(stadt)) stadt = "";
  const NOM = m => B.X.NOM[+m.slice(5) - 1];
  const knopf = (t, an, fn) => el("button", { type: "button", "aria-pressed": String(an), onclick: fn }, t);
  function malen(fokus) {
    if (!ziel) return;
    if (sel) sel.value = stadt;
    if (monate) monate.replaceChildren(...[...new Set(T.naechste().map(x => x.d.slice(0, 7)))].map(m => knopf(NOM(m), mon === m, () => { mon = mon === m ? "" : m; malen(["m", NOM(m)]); })));
    if (box) box.replaceChildren(...D.staedte.map(s => knopf(s, s === stadt, () => { stadt = stadt === s ? "" : s; B.merk("stadt", stadt); malen(["b", s]); })));
    if (arten) arten.replaceChildren(...(D.arten || [["1", "Без ночи в дороге"], ["2", "Выезд вечером"]]).map(([k, t]) => knopf(t, art === k, () => { art = art === k ? "" : k; malen(["a", t]); })));
    const l = T.naechste().filter(({ r, d }) => (!stadt || r.von[stadt] || r.ort) && (!art || (r.naechte === 0) === (art === "1")) && (!mon || d.startsWith(mon)));
    document.querySelector("#treffer").textContent = !l.length && mon ? "В этом месяце таких поездок нет. Попробуйте другой месяц или город." : stadt ? l.length ? `Из города ${stadt}: ${l.length} ${B.wort(l.length, "поездка", "поездки", "поездок")}. Цена и время уже для этой посадки.` : `Из города ${stadt} таких поездок сейчас нет. Уберите фильтр или напишите нам.` : box ? "Выберите свой город, и появятся точная цена и время посадки." : `${l.length} ${B.wort(l.length, "дата открыта", "даты открыты", "дат открыто")} для записи.`;
    if (mehr) mehr.hidden = alles || l.length <= 4;
    ziel.replaceChildren(...(alles ? l : l.slice(0, 4)).map(({ r, d }) => {
      const v = stadt && r.von[stadt];
      return el("li", null, el("a", { href: `poezdka-${r.id}.html?d=${d}${stadt ? "&g=" + encodeURIComponent(stadt) : ""}#zapis` },
        el("img", { src: D.st[r.id], alt: "", width: 960, height: 720, loading: "lazy" }),
        el("span", { class: "t-datum" }, el("b", null, T.span(r, d)), el("small", null, r.naechte ? `${B.tag(d)}, ${T.tage(r)}` : `${B.tag(d)}, один день`)),
        el("span", { class: "t-ziel" }, el("b", null, r.titel), el("small", null, r.kurz)),
        el("span", { class: "t-zeit" }, v ? [el("b", null, v[0] || (D.zeitlos ? stadt : "Вечером")), el("small", null, v[0] ? (v[2] ? `ночь на ${T.kurztag(B.plus(d, 1))}` : "посадка") : "время пришлём")] : r.ort ? [el("b", null, r.ort[0]), el("small", null, r.ort[1])] : [el("b", null, `${Object.keys(r.von).length} ${B.wort(Object.keys(r.von).length, "город", "города", "городов")}`), el("small", null, "для посадки")]),
        el("span", { class: "t-preis" }, el("b", null, v && !r.op ? T.eur(v[1]) : T.preis(r)), el("small", null, !r.preis0 && !r.op ? "с человека" : ""))));
    }));
    if (fokus) [...(fokus[0] === "b" ? box : fokus[0] === "m" ? monate : arten).children].find(b => b.textContent === fokus[1])?.focus();
  }
  if (sel) { sel.append(el("option", { value: "" }, "Любой город"), ...D.staedte.map(s => el("option", { value: s }, s))); sel.addEventListener("change", () => { stadt = sel.value; B.merk("stadt", stadt); malen(); }); }
  if (kal) { const g = new Map(); T.naechste().forEach(x => { const m = x.d.slice(0, 7); g.set(m, [...(g.get(m) || []), x]); }); kal.replaceChildren(...[...g].map(([m, l]) => el("section", null, el("h3", null, NOM(m)), el("ul", null, l.map(({ r, d }) => el("li", null, el("a", { href: `poezdka-${r.id}.html?d=${d}#zapis` }, el("b", null, T.span(r, d).replace(/^с /, "")), el("span", null, r.name), el("small", null, T.preis(r))))))))); }
  if (mehr) mehr.addEventListener("click", () => { alles = true; malen(); ziel.children[4]?.querySelector("a").focus({ preventScroll: true }); });
  /* Постоянным: ближайшая собственная поездка */
  const mein = document.querySelector("#mein"), t = B.merk("meine") || [], b = mein && B.lesen().books.filter(x => t.includes(x.token) && (x.status === "neu" || x.status === "ok") && x.datum >= B.today()).sort((x, y) => x.datum.localeCompare(y.datum))[0];
  if (b) { mein.hidden = false; mein.replaceChildren(el("a", { href: "zayavka.html#" + b.token }, el("span", null, b.status === "ok" ? "Вы едете: " : "Ваша заявка: "), el("b", null, `${T.reise(b.reise).name}, ${B.datum(b.datum)}, ${b.stadt}${b.zeit ? ", " + b.zeit : ""}`))); }
  malen();
})();
