/* Поездки, города посадки, цены и содержание общих частей (заявка, управление). */
(() => {
  "use strict";
  const { el, D } = B, R = D.touren, eur = c => c ? (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : String(c / 100)) + " €" : "бесплатно";
  const reise = id => R.find(r => r.id === id), daten = r => r.daten.filter(d => d > B.today());
  const ende = (r, d) => B.plus(d, r.naechte), KURZ = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"], kurztag = s => KURZ[B.day(s).getDay()];
  const span = (r, d) => { if (!r.naechte) return B.datum(d); const e = ende(r, d); return B.day(d).getMonth() === B.day(e).getMonth() ? `с ${B.day(d).getDate()} по ${B.datum(e)}` : `с ${B.datum(d)} по ${B.datum(e)}`; };
  const tage = r => r.naechte ? `${r.naechte + 1} ${B.wort(r.naechte + 1, "день", "дня", "дней")} с дорогой` : "один день";
  const ab = r => Math.min(...Object.values(r.von).map(v => v[1])), bis = r => Math.max(...Object.values(r.von).map(v => v[1]));
  const geld = (r, c) => r.op ? "" : eur(c), preis = r => r.op ? "Узнать цену" : (ab(r) < bis(r) ? "от " : "") + eur(ab(r)), zeit = v => v[0] || "время пришлём";
  const einstieg = (d, v) => v[2] ? B.plus(d, 1) : d; /* посадка после полуночи: уже следующий день */
  const leute = n => `${n} ${B.wort(n, "человек", "человека", "человек")}`;
  const summe = b => { const r = reise(b.reise); return b.n * r.von[b.stadt][1] - b.k * r.kind + (b.opt || []).reduce((s, n, i) => s + n * r.opt[i][1], 0); };
  const extras = b => (b.opt || []).map((n, i) => n ? `${reise(b.reise).opt[i][0]}: ${n}` : "").filter(Boolean);
  const naechste = () => R.flatMap(r => daten(r).map(d => ({ r, d }))).sort((a, b) => a.d.localeCompare(b.d));
  const nacht = b => { const v = reise(b.reise).von[b.stadt]; return v[2] ? `Это ночь с ${{ 1: "понедельника на вторник", 2: "вторника на среду", 3: "среды на четверг", 4: "четверга на пятницу", 5: "пятницы на субботу", 6: "субботы на воскресенье", 0: "воскресенья на понедельник" }[B.day(b.abf).getDay()]}.` : ""; };
  const titel = b => `${reise(b.reise).name}, ${span(reise(b.reise), b.abf)}`;
  const offen = () => R.filter(r => r.wann && !daten(r).length).map(r => ({ r, d: "" }));
  window.T = { offen, R, eur, geld, reise, daten, span, tage, preis, zeit, einstieg, leute, summe, extras, naechste, kurztag, nacht, ende };

  function listen(H) {
    let wo = null;
    const zeig = () => {
      const l = naechste(), alle = H.alle().filter(b => b.status === "ok" || b.status === "neu"), voll = l.filter(x => alle.some(b => b.reise === x.r.id && b.abf === x.d));
      if (!l.length) return [el("h1", null, "Списки"), el("p", { class: "leer" }, "Ближайших дат пока нет.")];
      const akt = l.find(x => x.r.id + x.d === wo) || voll[0] || l[0], b = alle.filter(x => x.reise === akt.r.id && x.abf === akt.d), staedte = Object.keys(akt.r.von).filter(s => b.some(x => x.stadt === s));
      const sel = el("select", { "aria-label": "Поездка", onchange: e => { wo = e.target.value; H.malen(); } }, l.map(x => el("option", { value: x.r.id + x.d }, `${B.datum(x.d)}, ${x.r.name}`))); sel.value = akt.r.id + akt.d;
      const zeile = x => `${x.name}, ${leute(x.n)}${x.k ? `, из них детей ${x.k}` : ""}, ${x.tel}`, n = b.reduce((s, x) => s + x.n, 0), geld = b.reduce((s, x) => s + x.summe, 0), opt = akt.r.opt.map((o, i) => [o[0], b.reduce((s, x) => s + ((x.opt || [])[i] || 0), 0)]).filter(o => o[1]);
      const text = () => [`${akt.r.name}, ${span(akt.r, akt.d)}, ${leute(n)}`, ...staedte.flatMap(s => ["", `${s}, ${zeit(akt.r.von[s])}`, ...b.filter(x => x.stadt === s).map(zeile)])].join("\n");
      return [el("h1", null, "Списки"), el("div", { class: "feld listenwahl" }, sel), el("p", { class: "listensumme" }, b.length ? `Едут ${leute(n)}, на сумму ${eur(geld)}.` : "На эту дату заявок пока нет."), opt.length ? el("p", { class: "klein" }, opt.map(o => `${o[0]}: ${o[1]}`).join(". ") + ".") : null,
        staedte.map(s => el("section", null, el("h2", null, s, el("small", null, " " + zeit(akt.r.von[s]))), el("ul", { class: "fahrgaeste" }, b.filter(x => x.stadt === s).map(x => el("li", null, el("b", null, x.name), el("span", null, leute(x.n) + (x.k ? `, детей ${x.k}` : "")), el("span", null, x.tel), el("span", null, x.status === "ok" ? "подтверждено" : "ждёт ответа")))))),
        b.length ? el("div", { class: "reihe-k" }, H.knopf("Скопировать список", () => H.kopieren(text()), "voll"), H.knopf("Напечатать", () => print())) : null];
    };
    return zeig;
  }

  window.SEITE = {
    form: "poezdki.html", anders: "Выбрать другую поездку",
    themen: ["Хочу поехать", "Ищу попутчика или замену", "Едем большой компанией", "Другой вопрос"],
    beispiel: () => {
      const l = naechste().slice(0, 2), P = [["Елена К.", 2, 0], ["Виктор и Анна", 2, 0], ["Семья Ш.", 4, 1], ["Ольга М.", 1, 0], ["Наталья Р.", 3, 0]], books = [];
      l.forEach(({ r, d }, j) => P.slice(j, j ? 3 : 5).forEach(([name, n, k], i) => { const s = Object.keys(r.von), stadt = s[(i + j) % s.length], v = r.von[stadt], b = { reise: r.id, abf: d, datum: einstieg(d, v), zeit: v[0], stadt, n, k, opt: r.opt.map((_, q) => q === i % 2 ? n : 0), name, tel: "+49 000 00000" + i + j, status: i > 1 ? "ok" : "neu" }; books.push({ ...b, summe: summe(b) }); }));
      return { books, post: [{ thema: "Ищу попутчика или замену", name: "Ирина", tel: "+49 000 0000077", text: "Не получается поехать, хочу передать место подруге. Как это сделать?" }] };
    },
    stand: { neu: ["Место записано за вами", "Мы проверим заявку и напишем, как оплатить и где стоит автобус."], ok: ["Вы едете", "Приходите за 15 минут до выезда. Место посадки ниже."], nein: ["На эту дату не получилось", "Посмотрите, пожалуйста, другие поездки."], ab: ["Заявка отменена", "Если планы снова изменятся, просто запишитесь ещё раз."] },
    jetzt: b => ({ zeit: "", wo: b.platz ? `${b.stadt}, ${b.platz}` : b.stadt }),
    titel, zeilen: b => { const r = reise(b.reise); return [["Поездка", r.titel], ["Даты", span(r, b.abf)], ["Посадка", nacht(b)], ["Едут", leute(b.n) + (b.k ? `, из них детей ${b.k}` : "")], ...(extras(b).length ? [["Дополнительно", extras(b).join(". ")]] : []), ["Имя", b.name], ["Контакт", b.tel], r.op ? ["Цена", "напишем вам в ответе"] : ["Всего", eur(b.summe)]]; },
    felder: b => [["zeit", "Время посадки", { type: "time", value: b.zeit }], ["platz", "Место посадки", { maxlength: 120, placeholder: "Например, автовокзал, платформа 3" }]],
    kurz: b => [`${b.stadt}, ${b.zeit || "время не указано"}. ${leute(b.n)}${b.k ? `, детей ${b.k}` : ""}. ${geld(reise(b.reise), b.summe) || "ждёт цену"}`, ...extras(b)],
    antwort: b => `Здравствуйте, ${b.name}! Поездка «${reise(b.reise).name}», ${span(reise(b.reise), b.abf)}. Посадка: ${B.tag(b.datum)}, ${B.datum(b.datum)}, ${b.zeit || "время напишем"}, ${b.stadt}${b.platz ? ", " + b.platz : ""}. ${leute(b.n)}, ${reise(b.reise).op ? "цену напишем отдельно" : "всего " + eur(b.summe)}.`,
    reiter: H => ({ l: ["Списки", listen(H), () => 0] }),
  };
})();
