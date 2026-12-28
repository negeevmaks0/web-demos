/* Inhalte dieser Seite für die gemeinsamen Teile: Beispiele, Texte, Verwaltung, Sonnenzeiten. */
(() => {
  "use strict";
  const { el, plus } = B, art = id => B.D.arten.find(a => a.id === id) || B.D.arten[0];
  const TEIL = { utro: "Утром", den: "Днём", zakat: "За час до заката", abend: "Вечером" }, ORT = { doma: "Дома", ulica: "На улице" };
  /* Sonne in Neuwied (50.43 N, 7.47 E), Minuten seit Mitternacht in deutscher Zeit */
  function sonne(s) {
    const d = B.day(s), n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5), g = 2 * Math.PI / 365 * n, r = Math.PI / 180, br = 50.43 * r;
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dk = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const ha = Math.acos(Math.cos(90.833 * r) / (Math.cos(br) * Math.cos(dk)) - Math.tan(br) * Math.tan(dk)) / r, mittag = 720 - 4 * 7.47 - eq;
    const h = +new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false }).format(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))), zone = (h - 12) * 60;
    return { auf: mittag - 4 * ha + zone, unter: mittag + 4 * ha + zone, winter: mittag - 4 * ha + 60, spaet: mittag + 4 * ha + 60 };
  }
  const uhr = m => { m = Math.round(m / 5) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  const wann = b => b.zeit ? `в ${b.zeit}` : b.teil === "zakat" ? `за час до заката, около ${uhr(sonne(b.datum).unter - 60)}` : (TEIL[b.teil] || "").toLowerCase();
  const kadry = b => (b.liste || []).map(i => art(b.art).l[i]).filter(Boolean).join(", ");
  window.SEITE = {
    art, sonne, uhr, TEIL, ORT, wann, form: "zapis.html", themen: ["Съёмка", "Изменить заявку", "Цена", "Другое"],
    beispiel: t => ({ books: [{ art: "malysh", ort: "doma", datum: plus(t, 8), teil: "den", stadt: "Нойвид", kinder: "3 месяца", liste: [0, 2], name: "Анна", kanal: "WhatsApp", tel: "+49 000 0000001", text: "Можно после обеда? С утра он обычно не спит." }, { art: "den", ort: "doma", datum: plus(t, 12), teil: "zakat", stadt: "Андернах", kinder: "5 лет", liste: [0, 3], name: "Ольга", kanal: "Telegram", tel: "@primer_olga", text: "Торт в 16:00, будет восемь детей." }, { art: "semya", ort: "ulica", datum: plus(t, 5), teil: "zakat", stadt: "Нойвид", kinder: "4 и 7 лет", liste: [], name: "Марина", kanal: "Telegram", tel: "@primer_marina", status: "ok", zeit: "15:30", platz: "Парк у берега Рейна" }], post: [{ thema: "Цена", name: "Светлана", tel: "+49 000 0000002", text: "Здравствуйте! Можно ли снять двух сестёр с детьми вместе?" }] }),
    titel: b => `${art(b.art).n}, ${B.datum(b.datum)}`,
    stand: { neu: ["Заявка получена", "Проверим день и напишем вам точное время. Сохраните ссылку на эту страницу."], ok: ["Съёмка подтверждена", "Ждём вас. Если что-то изменится, напишите."], nein: ["В этот день не получится", "Выберите другой или напишите нам, подскажем ближайший."], ab: ["Заявка отменена", "Платить ничего не нужно."] },
    zeilen: b => [["Имя", b.name], ["Съёмка", art(b.art).n], ["День", `${B.datum(b.datum)}, ${B.tag(b.datum)}`], ["Время", b.zeit || wann(b)], ["Где", b.platz || `${ORT[b.ort]}, ${b.stadt}`], ["Дети", b.kinder], ["Важные кадры", kadry(b)], ["Цена", B.D.preis], ["Ответ", `${b.kanal}: ${b.tel}`], ["Пожелания", b.text]],
    kurz: b => [`${B.datum(b.datum)}, ${B.tag(b.datum)}, ${wann(b)}`, `№ ${b.id}. ${b.platz || ORT[b.ort] + ", " + b.stadt}${b.kinder ? `. Дети: ${b.kinder}` : ""}`, kadry(b) && "Важные кадры: " + kadry(b).toLowerCase()],
    felder: b => [["zeit", "Время начала", { type: "time" }], ["platz", "Место встречи", { maxlength: 120, value: b.ort === "doma" ? "У вас дома" : "" }], ["notiz", "Заметка для себя", { maxlength: 160 }, true]],
    antwort: b => `Здравствуйте, ${b.name}! Съёмка подтверждена.\n${B.datum(b.datum)}, ${B.tag(b.datum)}, в ${b.zeit}.\nМесто: ${b.platz}.\nСтоимость: ${B.D.preis}.\nЕсли планы изменятся, просто напишите.`,
    reiter: H => ({
      s: ["Съёмки", () => { const l = H.alle().filter(b => b.status === "ok" && b.datum >= B.today()).sort((a, b) => (a.datum + a.zeit).localeCompare(b.datum + b.zeit)), t = [...new Set(l.map(b => b.datum))]; return [el("h1", null, "Съёмки"), t.length ? null : el("p", { class: "leer" }, "Подтверждённых съёмок пока нет."), t.map(d => H.teil(`${B.datum(d)}, ${B.tag(d)}`, l.filter(b => b.datum === d), "", H.okKarte))]; }],
      k: ["Календарь", () => { const aus = B.lesen().aus, um = d => { const zu = B.aendern(s => { const an = s.aus.includes(d); s.aus = an ? s.aus.filter(x => x !== d) : [...s.aus, d].sort(); return !an; }); H.malen(); H.sag(`${B.datum(d)}: ${zu ? "выходной" : "снова свободен"}`); }; return [el("h1", null, "Календарь"), el("p", { class: "leer" }, "Нажмите на день, чтобы закрыть его для записи."), B.monat({ frei: d => d >= B.today() && !aus.includes(d), wenn: um }).wrap, aus.length ? el("section", null, el("h2", null, "Выходные"), el("div", { class: "taten" }, aus.map(d => H.knopf(`${B.datum(d)}, открыть`, () => um(d))))) : null]; }]
    })
  };
})();
