/* Inhalte dieser Seite für die gemeinsamen Teile: Beispiele, Texte, Verwaltung. */
(() => {
  "use strict";
  const { el, plus } = B, NAME = { brovi: "Брови", guby: "Губы", resnitsy: "Межресничка" }, ORT = { master: "У мастера", doma: "У вас дома" }, TEIL = { utro: "Утром", den: "Днём", vecher: "Вечером" };
  const zonen = b => (b.zony || []).map(z => NAME[z]).filter(Boolean), summe = b => `${(b.zony || []).length * B.D.preis} €`, wo = b => b.platz || (b.ort === "doma" ? `${ORT.doma}, ${b.stadt}` : ORT.master);
  window.SEITE = {
    NAME, ORT, TEIL, zonen, summe, form: "zapis.html", themen: ["Запись", "Оттенок или техника", "Выезд на дом", "Другое"],
    beispiel: t => ({ books: [{ zony: ["brovi"], ort: "master", datum: plus(t, 4), teil: "utro", stadt: "", ton: "брови: каштан, волоски", erst: "Первый раз", name: "Алина", kanal: "WhatsApp", tel: "+49 000 0000001", text: "Свои брови светлые, хочу мягко." }, { zony: ["guby", "resnitsy"], ort: "doma", datum: plus(t, 6), teil: "vecher", stadt: "Кобленц", ton: "губы: пыльная роза", erst: "Первый раз", name: "Виктория", kanal: "Viber", tel: "+49 000 0000002", text: "Второй этаж, есть диван и стол." }, { zony: ["brovi"], ort: "master", datum: plus(t, 2), teil: "den", stadt: "", ton: "", erst: "Уже делала", name: "Наталья", kanal: "Viber", tel: "+49 000 0000003", status: "ok", zeit: "13:00", platz: "Кабинет мастера" }], post: [{ thema: "Оттенок или техника", name: "Ирина", tel: "+49 000 0000004", text: "Здравствуйте! Старые брови стали серыми. Можно ли перекрыть?" }] }),
    titel: b => `${zonen(b).join(", ")}, ${B.datum(b.datum)}`,
    stand: { neu: ["Заявка получена", "Проверим день и напишем вам точное время и адрес. Сохраните ссылку на эту страницу."], ok: ["Вы записаны", "Ждём вас. Посмотрите, как подготовиться, это займёт минуту."], nein: ["Этот день уже занят", "Выберите другой или напишите нам, подскажем ближайший."], ab: ["Запись отменена", "Платить ничего не нужно."] },
    zeilen: b => [["Имя", b.name], ["Зоны", zonen(b).join(", ")], ["День", `${B.datum(b.datum)}, ${B.tag(b.datum)}`], ["Время", b.zeit || TEIL[b.teil].toLowerCase()], ["Где", wo(b)], ["Оттенок", b.ton], ["Перманент", b.erst], ["Стоимость", summe(b)], ["Ответ", `${b.kanal}: ${b.tel}`], ["Пожелания", b.text]],
    kurz: b => [`${B.datum(b.datum)}, ${B.tag(b.datum)}, ${b.zeit || TEIL[b.teil].toLowerCase()}. ${summe(b)}`, `№ ${b.id}. ${wo(b)}. ${b.erst || ""}`, b.ton && `Примерка: ${b.ton}`],
    felder: b => [["zeit", "Время начала", { type: "time" }], ["platz", "Адрес", { maxlength: 120, value: b.ort === "doma" ? "У вас дома" : "" }], ["notiz", "Заметка для себя", { maxlength: 160 }, true]],
    antwort: b => `Здравствуйте, ${b.name}! Вы записаны.\n${zonen(b).join(", ")}\n${B.datum(b.datum)}, ${B.tag(b.datum)}, в ${b.zeit}.\nАдрес: ${b.platz}.\nСтоимость: ${summe(b)}.\nЕсли планы изменятся, просто напишите.`,
    reiter: H => ({
      s: ["Записи", () => { const l = H.alle().filter(b => b.status === "ok" && b.datum >= B.today()).sort((a, b) => (a.datum + a.zeit).localeCompare(b.datum + b.zeit)), t = [...new Set(l.map(b => b.datum))]; return [el("h1", null, "Записи"), t.length ? null : el("p", { class: "leer" }, "Подтверждённых записей пока нет."), t.map(d => H.teil(`${B.datum(d)}, ${B.tag(d)}`, l.filter(b => b.datum === d), "", H.okKarte))]; }],
      k: ["Календарь", () => { const aus = B.lesen().aus, um = d => { const zu = B.aendern(s => { const an = s.aus.includes(d); s.aus = an ? s.aus.filter(x => x !== d) : [...s.aus, d].sort(); return !an; }); H.malen(); H.sag(`${B.datum(d)}: ${zu ? "выходной" : "снова свободен"}`); }; return [el("h1", null, "Календарь"), el("p", { class: "leer" }, "Нажмите на день, чтобы закрыть его для записи."), B.monat({ frei: d => d >= B.today() && !aus.includes(d), wenn: um }).wrap, aus.length ? el("section", null, el("h2", null, "Выходные"), el("div", { class: "taten" }, aus.map(d => H.knopf(`${B.datum(d)}, открыть`, () => um(d))))) : null]; }]
    })
  };
})();
