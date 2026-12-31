/* Kundenseite: Preise, Arbeiten, Stil, Termin, eigener Termin, Kurse, Gutschein */
(() => {
  "use strict";
  const { D, el, day, plus, datum, tag, feld, wahl, monat, merk } = window.B, { T, api, hm, dauer, bild, sende, ref, leis, text } = window.M;
  const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), gross = s => s[0].toUpperCase() + s.slice(1);
  let Z = null; const stand = () => Z ||= api("state").catch(e => ({ ...D.notfall, fehler: e.message, courses: [], hours: {}, off: [] }));
  const euro = n => `${n} €`, fehler = (box, e) => box.replaceChildren(el("p", { class: "err gross", role: "alert" }, e.message || e), el("button", { class: "knopf leer", type: "button", onclick: () => location.reload() }, T("Noch einmal versuchen", "Попробовать ещё раз")));
  const person = (mitMail, frei = true) => {
    const f = { name: feld(T("Name", "Имя"), { autocomplete: "name", maxlength: 60, required: true }), tel: feld(T("Telefon", "Телефон"), { type: "tel", autocomplete: "tel", inputmode: "tel", maxlength: 30, placeholder: "+49 " }), email: feld(T("E-Mail", "Почта"), { type: "email", autocomplete: "email", maxlength: 120 }, { frei }) };
    f.name.pruef = v => v ? "" : T("Bitte geben Sie Ihren Namen ein.", "Напишите, пожалуйста, имя."); f.tel.pruef = v => v.replace(/\D/g, "").length >= 7 ? "" : T("Bitte geben Sie Ihre Nummer mit Vorwahl ein.", "Напишите номер вместе с кодом.");
    if (!frei) f.email.pruef = v => v ? "" : T("Dorthin schicken wir den Gutschein.", "Туда придёт сертификат.");
    if (mitMail) f.email.input.after(el("p", { class: "klein" }, mitMail));
    return f;
  };
  const werte = f => ({ name: f.name.wert(), tel: f.tel.wert(), email: f.email.wert(), lang: D.lang });

  /* ---------- Startseite ---------- */
  async function naechste(box) {
    try {
      const s = await stand(); if (s.fehler) throw new Error(s.fehler);
      const wer = s.services.slice(0, 2), l = [];
      const frei = await Promise.all(wer.map(v => api(`free?service_id=${v.id}`)));
      const tage = Object.entries(frei[0].days).filter(([, t]) => t.length).slice(0, 3);
      for (const [d, z] of tage) l.push(el("li", null, el("div", null, el("b", null, d === s.today ? T("Heute", "Сегодня") : gross(tag(d))), el("span", null, datum(d))), el("div", { class: "zeiten" }, (z.length > 4 ? [0, 1, 2, 3].map(i => z[Math.round(i * (z.length - 1) / 3)]) : z).map(m => el("a", { href: `termin.html?s=${wer[0].id}&d=${d}&t=${m}` }, hm(m))))));
      box.replaceChildren(l.length ? el("ul", { class: "naechste" }, l) : el("p", null, T("Gerade ist alles vergeben.", "Сейчас всё занято.")), el("a", { class: "weiter", href: "termin.html" }, T("Ganzer Kalender", "Весь календарь")));
    } catch (e) { fehler(box, e); }
  }
  /* ---------- Welcher Blick: echte Fotos, Preis kommt aus dem Kabinett ---------- */
  const LOOK = [[5, "look1", T("Eigene Wimpern, gehoben", "Свои ресницы с изгибом"), T("Hält sechs Wochen, ohne Auffüllen", "Держится шесть недель, без коррекции")], [1, "look2", T("Natürlich", "Естественно"), T("Fällt nur auf, wenn man es weiß", "Заметно, только если знать")], [2, "look3", T("Weich und dichter", "Мягко и гуще"), T("Wie frisch getuscht, den ganzen Tag", "Как после туши, весь день")], [3, "look4", T("Voll und dunkel", "Густо и ярко"), T("Lidstrich ist nicht mehr nötig", "Стрелка больше не нужна")]];
  async function blick(box) {
    const s = await stand(), l = LOOK.map(([id, f, t, u]) => [s.services.find(v => v.id === id), f, t, u]).filter(x => x[0]);
    box.replaceChildren(el("ul", { class: "blicke" }, l.map(([v, f, t, u]) => el("li", null, el("a", { href: `termin.html?s=${v.id}&w=${encodeURIComponent(T("Blick", "Взгляд") + ": " + t)}` }, bild({ file: "static:" + f }, t), el("h3", null, t), el("p", null, u), el("div", null, el("b", null, euro(v.price)), el("span", null, dauer(v.min))))))));
  }

  /* ---------- Listen ---------- */
  const GR = { wimpern: T("Wimpern", "Ресницы"), brauen: T("Brauen", "Брови") };
  async function preise(box) {
    const s = await stand();
    box.replaceChildren(...Object.entries(GR).map(([g, t]) => { const l = s.services.filter(v => v.group === g); return l.length ? el("div", { class: "preis-g" }, el("h2", null, t), el("ul", null, l.map(v => el("li", null, el("a", { href: `termin.html?s=${v.id}` }, el("div", null, el("h3", null, leis(v)), el("p", null, text(v))), el("span", null, dauer(v.min)), el("b", null, euro(v.price))))))) : ""; }).filter(Boolean));
  }
  async function werke(box) {
    const s = await stand(), max = +box.dataset.werke; let g = "";
    const liste = el("ul", { class: "werke" }), zeig = () => liste.replaceChildren(...s.photos.filter(p => !g || p.group === g).slice(0, max).map(p => el("li", null, bild(p, leis(p)), el("p", null, leis(p) || GR[p.group]))));
    const f = el("div", { class: "wahl filter" }), male = () => f.replaceChildren(...Object.entries(GR).map(([k, t], i) => el("button", { type: "button", "aria-pressed": String(g === k), onclick: () => { g = g === k ? "" : k; male(); zeig(); f.children[i].focus(); } }, t)));
    male(); zeig(); box.replaceChildren(...("filter" in box.dataset ? [f, liste] : [liste]));
  }
  function wochen(box) {
    const i = el("input", { type: "range", min: 1, max: 7, value: 3, "aria-label": T("Wochen seit dem letzten Termin", "Недель с прошлого визита") }), t = el("output", { class: "wo" });
    const zeig = async () => { const s = await stand(), w = +i.value, l = s.services.filter(v => v.group === "wimpern"), v = w <= 3 ? l.find(x => /auffüllen/i.test(x.de)) : l[0]; t.replaceChildren(el("b", null, `${w} ${T(w === 1 ? "Woche" : "Wochen", window.B.wort(w, "неделя", "недели", "недель"))}`), el("p", null, w <= 3 ? T("Auffüllen reicht. Bringen Sie mit, was noch da ist.", "Хватит коррекции. Дополним то, что осталось.") : T("Besser ein neues Set. Der Rest wird vorher entfernt.", "Лучше сделать заново. Остатки сначала снимем.")), v ? el("a", { class: "knopf", href: `termin.html?s=${v.id}` }, `${leis(v)}, ${euro(v.price)}`) : ""); };
    i.addEventListener("input", zeig); box.replaceChildren(i, t); zeig();
  }
  async function zeiten(box) {
    const s = await stand(); if (s.fehler) return fehler(box, s.fehler);
    const n = T("Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag", "Понедельник Вторник Среда Четверг Пятница Суббота Воскресенье").split(" ");
    box.replaceChildren(el("ul", { class: "orte" }, n.map((t, i) => { const h = s.hours[i + 1] || []; return el("li", null, el("b", null, t), el("span", null, h.length ? `${hm(h[0])} ${T("bis", "до")} ${hm(h[1])}` : T("geschlossen", "выходной"))); })), ...s.off.map(o => el("p", { class: "klein" }, `${T("Urlaub", "Отпуск")}: ${datum(o.von)} ${T("bis", "до")} ${datum(o.bis)}`)));
  }

  /* ---------- Zeitauswahl, für Buchen und Verschieben ---------- */
  function zeitwahl(frei, start, wenn) {
    const box = el("div", { class: "zeitw" }), rechts = el("div", { class: "uhr", "aria-live": "polite" }); let d = "", t = null;
    const k = monat({ wert: start && start in frei ? start : Object.keys(frei).find(x => frei[x].length) || "", frei: x => x in frei, wenn: x => { d = x; t = null; zeig(); wenn(d, t); }, tage: 70 });
    const marke = () => k.wrap.querySelectorAll("[data-tag]").forEach(b => { const l = frei[b.dataset.tag]; if (l && !l.length) { b.classList.add("voll"); b.setAttribute("aria-label", `${datum(b.dataset.tag)}, ${T("ausgebucht", "всё занято")}`); } });
    k.wrap.addEventListener("click", marke); marke();
    function zeig() {
      if (!d) return rechts.replaceChildren();
      const teil = [[T("Vormittag", "Утро"), 0, 720], [T("Nachmittag", "День"), 720, 1020], [T("Abend", "Вечер"), 1020, 1441]].map(([n, a, z]) => [n, frei[d].filter(m => m >= a && m < z)]).filter(x => x[1].length);
      rechts.replaceChildren(el("p", { class: "titel-f" }, `${gross(tag(d))}, ${datum(d)}`), ...teil.map(([n, l]) => el("div", { class: "uhr-t" }, el("small", null, n), el("div", { class: "wahl" }, l.map(m => el("button", { type: "button", "aria-pressed": String(m === t), "data-m": m, onclick: () => { t = m; zeig(); rechts.querySelector(`[data-m="${m}"]`).focus(); wenn(d, t); } }, hm(m)))))));
    }
    box.append(k.wrap, rechts); d = start && start in frei ? start : Object.keys(frei).find(x => frei[x].length) || ""; zeig();
    return { wrap: box, setze: (a, b) => { if (frei[a] && frei[a].includes(b)) { d = a; t = b; zeig(); wenn(d, t); } }, get tag() { return d; }, get voll() { return d && !frei[d].length; } };
  }

  /* ---------- Buchen ---------- */
  async function termin(box) {
    const s = await stand(); if (s.fehler) return fehler(box, s.fehler);
    let v = s.services.find(x => x.id === +Q.get("s")), d = "", t = null, kennung = ref();
    const s1 = el("fieldset", { class: "schritt" }), s2 = el("div", { class: "schritt" }), s3 = el("form", { class: "schritt", novalidate: true }), zettel = el("aside", { class: "zettel", "aria-live": "polite" });
    const zeigZettel = () => zettel.replaceChildren(el("p", { class: "titel-f" }, T("Ihr Termin", "Ваша запись")), v ? el("p", { class: "z-l" }, leis(v), el("small", null, `${dauer(v.min)}, ${euro(v.price)}`)) : el("p", { class: "leise" }, T("Noch keine Behandlung gewählt", "Процедура ещё не выбрана")), d && t !== null ? el("p", { class: "z-z" }, el("b", null, hm(t)), `${gross(tag(d))}, ${datum(d)}`) : "");
    const waehle = async (neu, spring) => {
      v = neu; d = ""; t = null; s3.hidden = true; zeigZettel(); liste(!!v);
      if (!v) { s2.replaceChildren(); return; }
      s2.replaceChildren(el("h2", null, T("Wann?", "Когда?")), el("p", { class: "laedt" }, T("Freie Zeiten werden geladen", "Загружаем свободное время")));
      try {
        const frei = (await api(`free?service_id=${v.id}`)).days, warte = el("div");
        const w = zeitwahl(frei, Q.get("d") || "", (a, b) => { d = a; t = b; zeigZettel(); s3.hidden = t === null; warten(warte, w); if (t !== null) s3.scrollIntoView({ block: "nearest", behavior: window.B.ruhig ? "auto" : "smooth" }); });
        s2.replaceChildren(el("h2", null, T("Wann?", "Когда?")), w.wrap, warte); warten(warte, w);
        if (Q.get("t")) w.setze(Q.get("d"), +Q.get("t"));
        if (spring) s2.scrollIntoView({ block: "start", behavior: window.B.ruhig ? "auto" : "smooth" });
      } catch (e) { fehler(s2, e); }
    };
    function liste(zu) {
      s1.replaceChildren(el("legend", null, T("Was machen wir?", "Что делаем?")), ...(zu ? [el("div", { class: "gewaehlt" }, el("span", null, el("b", null, leis(v)), el("small", null, `${dauer(v.min)}, ${euro(v.price)}`)), el("button", { type: "button", class: "text-k", onclick: () => liste(false) }, T("Ändern", "Изменить")))]
        : Object.entries(GR).map(([g, n]) => el("div", { class: "leist" }, el("p", { class: "titel-f" }, n), ...s.services.filter(x => x.group === g).map(x => el("button", { type: "button", "aria-pressed": String(v === x), onclick: () => waehle(x, true) }, el("span", null, leis(x), el("small", null, text(x))), el("span", { class: "r" }, euro(x.price), el("small", null, dauer(x.min)))))))));
    }
    function warten(platz, w) {
      if (!w.voll) return platz.replaceChildren();
      const f = person(T("Mit E-Mail erfahren Sie es sofort.", "С почтой вы узнаете сразу.")), k = el("button", { class: "knopf" }, T("Bescheid geben", "Сообщить мне")), fo = el("form", { class: "warte", novalidate: true }, el("h3", null, T("Dieser Tag ist voll. Sollen wir uns melden?", "Этот день занят. Сообщить, если освободится?")), f.name.wrap, f.tel.wrap, f.email.wrap, k), tagW = w.tag;
      sende(fo, k, f, async () => { await api("waiting", "POST", { ...werte(f), service: v.id, date: tagW }); platz.replaceChildren(el("p", { class: "gut", role: "status" }, T(`Notiert. Wird am ${datum(tagW)} etwas frei, melden wir uns.`, `Записали. Если ${datum(tagW)} освободится время, мы сообщим.`))); });
      platz.replaceChildren(fo);
    }
    const f = person(T("Für Bestätigung und Erinnerung am Tag davor.", "Для подтверждения и напоминания за день.")), wunsch = feld(T("Wunsch oder Hinweis", "Пожелание или важная деталь"), { maxlength: 300, value: (Q.get("w") || "").slice(0, 300) }, { frei: true }), again = el("input", { type: "checkbox" }), knopf = el("button", { class: "knopf" }, T("Termin buchen", "Записаться"));
    s3.append(el("h2", null, T("Für wen?", "На чьё имя?")), el("div", { class: "paar" }, f.name.wrap, f.tel.wrap), f.email.wrap, wunsch.wrap, el("label", { class: "haken-l" }, again, el("span", null, T("Bitte melden, wenn es Zeit zum Auffüllen ist", "Напомнить, когда пора на коррекцию"))), knopf, el("p", { class: "klein" }, T("Bezahlt wird nach der Behandlung. Bis 24 Stunden vorher können Sie kostenlos absagen. ", "Оплата после процедуры. До 24 часов отмена бесплатная. "), el("a", { href: "dani.html" }, T("Datenschutz", "Защита данных"))));
    s3.hidden = true;
    sende(s3, knopf, f, async () => { const r = await api("bookings", "POST", { ref: kennung, service: v.id, price: v.price, date: d, start: t, ...werte(f), wish: wunsch.wert(), again: again.checked }); merk("termin", r.id); location.href = `meintermin.html?id=${r.id}&neu=1`; });
    s3.addEventListener("abgelehnt", e => { if (e.detail.code === "zeit_weg") { kennung = ref(); const text = e.detail.message; Q.delete("t"); waehle(v).then(() => s2.append(el("p", { class: "err gross", role: "alert" }, text))); } });
    box.replaceChildren(el("div", { class: "buchen" }, el("div", null, s1, s2, s3), zettel));
    if (v) waehle(v); else { liste(false); zeigZettel(); }
  }

  /* ---------- Eigener Termin ---------- */
  const ics = b => { const utc = m => { const x = day(b.date); x.setMinutes(m); return x.toISOString().replace(/[-:]|\.\d+/g, ""); }; return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lidschlag//DE", "BEGIN:VEVENT", `UID:${b.date}-${b.start}@lidschlag`, `DTSTAMP:${utc(b.start)}`, `DTSTART:${utc(b.start)}`, `DTEND:${utc(b.start + b.len)}`, `SUMMARY:Lidschlag: ${leis(b).replace(/,/g, "\\,")}`, "LOCATION:Wiesbaden", "END:VEVENT", "END:VCALENDAR"].join("\r\n"); };
  async function mein(box) {
    const id = Q.get("id") || merk("termin");
    if (!id) return box.replaceChildren(el("h1", null, T("Noch kein Termin", "Записи пока нет")), el("p", { class: "lead" }, T("Öffnen Sie den Link aus Ihrer Bestätigung oder wählen Sie eine Zeit.", "Откройте ссылку из подтверждения или выберите время.")), el("div", { class: "reihe-k" }, el("a", { class: "knopf", href: "termin.html" }, T("Termin wählen", "Записаться"))));
    const weg = `bookings/${encodeURIComponent(id)}`;
    const zeig = (b, kopf) => {
      const ab = b.status === "abgesagt", teil = el("div"), err = el("p", { class: "err gross", role: "alert" });
      const nein = el("button", { class: "knopf leer", type: "button", onclick: () => dlg.showModal() }, T("Absagen", "Отменить")), ja = el("button", { class: "knopf rot", type: "button", onclick: async () => { ja.disabled = true; try { const n = await api(weg + "/cancel", "POST"); dlg.close(); zeig({ ...b, ...n }, T("Termin abgesagt", "Запись отменена")); } catch (e) { dlg.close(); err.textContent = e.message; } ja.disabled = false; } }, T("Ja, absagen", "Да, отменить"));
      const dlg = el("dialog", null, el("h2", null, T("Termin wirklich absagen?", "Точно отменить запись?")), el("p", null, `${gross(tag(b.date))}, ${datum(b.date)}, ${hm(b.start)}`), el("div", { class: "reihe-k" }, ja, el("button", { class: "knopf leer", type: "button", onclick: () => dlg.close() }, T("Behalten", "Оставить"))));
      const schieb = el("button", { class: "knopf leer", type: "button", onclick: async () => { schieb.disabled = true; try { const frei = (await api(`free?service_id=${b.service}&token=${encodeURIComponent(id)}`)).days; let d, t = null; const k = el("button", { class: "knopf", type: "button", disabled: true, onclick: async () => { k.disabled = true; try { const n = await api(weg + "/move", "POST", { date: d, start: t }); zeig({ ...b, ...n }, T("Neue Zeit gespeichert", "Новое время сохранено")); scrollTo({ top: 0 }); } catch (e) { err.textContent = e.message; k.disabled = false; } } }, T("Diese Zeit nehmen", "Выбрать это время")); teil.replaceChildren(el("h2", null, T("Neue Zeit wählen", "Выберите новое время")), zeitwahl(frei, b.date, (x, y) => { d = x; t = y; k.disabled = y === null; }).wrap, k); teil.scrollIntoView({ behavior: "smooth" }); } catch (e) { err.textContent = e.message; } schieb.disabled = false; } }, T("Verschieben", "Перенести"));
      const url = b.status === "gebucht" ? URL.createObjectURL(new Blob([ics(b)], { type: "text/calendar" })) : "";
      box.replaceChildren(el("h1", null, kopf || (ab ? T("Dieser Termin ist abgesagt", "Эта запись отменена") : T(`Bis bald, ${b.name.split(" ")[0]}`, `До встречи, ${b.name.split(" ")[0]}`))), el("p", { class: "lead" }, ab ? T("Die Zeit ist wieder frei.", "Время снова свободно.") : b.mail ? T("Bestätigung und Erinnerung kommen per E-Mail.", "Подтверждение и напоминание придут на почту.") : T("Speichern Sie den Termin im Kalender, dann vergessen Sie ihn nicht.", "Сохраните запись в календаре, чтобы не забыть.")),
        el("div", { class: "schein" + (ab ? " ab" : "") }, el("div", { class: "schein-o" }, el("div", null, el("small", null, tag(b.date)), el("b", null, datum(b.date)), el("span", null, leis(b))), el("div", { class: "schein-z" }, el("small", null, T("Beginn", "Начало")), el("b", null, hm(b.start)), el("small", null, dauer(b.len)))), el("div", { class: "schein-w" }, el("small", null, T("Ort", "Место")), el("b", null, D.ort), el("small", null, `${euro(b.price)}, ${T("nach der Behandlung", "после процедуры")}`), b.wish ? el("small", null, `${T("Ihr Wunsch", "Пожелание")}: ${b.wish}`) : "")), err,
        el("div", { class: "taten-k" }, ab || b.status !== "gebucht" ? el("a", { class: "knopf", href: `termin.html?s=${b.service}` }, T("Neuen Termin wählen", "Записаться снова")) : [el("a", { class: "knopf", href: url, download: "termin.ics" }, T("Im Kalender speichern", "Сохранить в календарь")), b.changeable ? el("div", null, schieb, nein) : el("p", { class: "klein" }, T("Bis zum Termin sind es weniger als 24 Stunden. Zum Ändern bitte anrufen.", "До записи меньше 24 часов. Чтобы изменить, позвоните."))]), teil, dlg);
    };
    try { const b = await api(weg); zeig(b, Q.get("neu") && b.status === "gebucht" ? T("Gebucht. Wir freuen uns auf Sie", "Вы записаны. Ждём вас") : ""); if (Q.get("neu")) history.replaceState(null, "", "meintermin.html?id=" + encodeURIComponent(id)); } catch (e) { fehler(box, e); }
  }

  /* ---------- Kurse ---------- */
  async function kurse(box) {
    const id = Q.get("id");
    if (id) try { const x = await api("signups/" + encodeURIComponent(id)), c = x.course; return box.replaceChildren(el("div", { class: "schein" }, el("div", { class: "schein-o" }, el("div", null, el("small", null, { angefragt: T("Platz reserviert", "Место за вами"), bestaetigt: T("Bestätigt", "Подтверждено"), abgesagt: T("Abgesagt", "Отменено") }[x.status]), el("b", null, datum(c.date)), el("span", null, leis(c))), el("div", { class: "schein-z" }, el("small", null, T("Beginn", "Начало")), el("b", null, hm(c.start)), el("small", null, tage(c.days)))), el("div", { class: "schein-w" }, el("small", null, T("Wie es weitergeht", "Что дальше")), el("b", null, x.status === "angefragt" ? T("Wir rufen kurz an und bestätigen", "Мы позвоним и подтвердим") : D.ort)))); } catch (e) { return fehler(box, e); }
    const s = await stand(); if (s.fehler) return fehler(box, s.fehler);
    if (!s.courses.length) return box.replaceChildren(el("p", { class: "lead" }, T("Neue Termine stehen noch nicht fest.", "Новые даты пока не назначены.")));
    const platz = el("div"), wort = window.B.wort;
    box.replaceChildren(el("ul", { class: "kurse" }, s.courses.map(c => el("li", null, el("div", { class: "k-d" }, el("b", null, String(day(c.date).getDate())), window.B.X.NOM[day(c.date).getMonth()]), el("div", null, el("h3", null, leis(c)), el("p", null, `${tage(c.days)}, ${T("ab", "с")} ${hm(c.start)}, ${euro(c.price)}`), el("div", { class: "platze", role: "img", "aria-label": T(`${c.left} von ${c.seats} Plätzen frei`, `Свободно мест: ${c.left} из ${c.seats}`) }, Array.from({ length: Math.min(c.seats, 12) }, (_, i) => el("i", { class: i < c.seats - c.left ? "weg" : "" })), el("span", null, c.left ? T(`noch ${c.left} frei`, `${wort(c.left, "осталось", "осталось", "осталось")} ${c.left}`) : T("ausgebucht", "мест нет")))), el("button", { class: "knopf", type: "button", disabled: !c.left, onclick: () => melde(c) }, T("Platz sichern", "Занять место"))))), platz);
    function melde(c) {
      const f = person(""), l = wahl(T("Ihre Erfahrung", "Ваш опыт"), [["neu", T("Noch keine", "Пока нет")], ["etwas", T("Etwas geübt", "Немного пробовала")], ["profi", T("Ich arbeite schon damit", "Уже работаю")]], "neu"), k = el("button", { class: "knopf" }, T("Platz reservieren", "Занять место")), kennung = ref(), fo = el("form", { class: "anmeld", novalidate: true }, el("h2", null, leis(c)), el("p", { class: "klein" }, `${datum(c.date)}, ${tage(c.days)}`), el("div", { class: "paar" }, f.name.wrap, f.tel.wrap), f.email.wrap, l.wrap, k);
      sende(fo, k, f, async () => { const r = await api("signups", "POST", { ...werte(f), ref: kennung, course: c.id, level: l.wert() }); location.href = `kurse.html?id=${r.id}#platz`; });
      platz.replaceChildren(fo); fo.scrollIntoView({ behavior: "smooth", block: "center" }); f.name.input.focus({ preventScroll: true });
    }
  }
  const tage = n => `${n} ${T(n === 1 ? "Tag" : "Tage", window.B.wort(n, "день", "дня", "дней"))}`;

  /* ---------- Gutschein ---------- */
  function karte(v) { return el("div", { class: "gut-k" }, bild({ file: "static:look4" }, ""), el("div", null, el("small", null, T("Gutschein", "Сертификат")), el("b", null, euro(v.amount)), el("p", null, v.to ? T(`Für ${v.to}`, v.to) : T("Für Wimpern und Brauen", "На ресницы и брови")), el("span", null, v.code || "Lidschlag, Wiesbaden"))); }
  async function gut(sek) {
    const box = $("[data-gut-form]"), id = Q.get("id");
    if (id) try {
      const v = await api("vouchers/" + encodeURIComponent(id)), ok = v.status === "bezahlt"; document.querySelector(".nur-bestellung").hidden = true;
      sek.querySelector("h1").textContent = ok ? T("Der Gutschein ist gültig", "Сертификат действует") : v.status === "bestellt" ? T("Bestellt, die Zahlung fehlt noch", "Заказан, осталось оплатить") : T("Dieser Gutschein ist storniert", "Сертификат отменён");
      return box.replaceChildren(karte(v), ok && v.rest < v.amount ? el("p", { class: "lead" }, `${T("Noch übrig", "Остаток")}: ${euro(v.rest)}`) : "", el("div", { class: "reihe-k druck-weg" }, ok ? el("button", { class: "knopf", type: "button", onclick: () => print() }, T("Ausdrucken", "Распечатать")) : el("p", { class: "lead" }, v.status === "bestellt" ? T("Bezahlen können Sie vor Ort oder per Überweisung. Danach erscheint hier der Code.", "Оплатить можно на месте или переводом. После этого здесь появится код.") : "")));
    } catch (e) { return fehler(box, e); }
    let betrag = 85; const f = { ...person("", false), to: feld(T("Für wen?", "Для кого?"), { maxlength: 40 }, { frei: true }), amount: feld(T("Anderer Betrag in €", "Другая сумма в €"), { type: "number", min: 20, max: 500, step: 1, inputmode: "numeric" }, { frei: true }) }, vorschau = el("div"), k = el("button", { class: "knopf" }, T("Gutschein bestellen", "Заказать сертификат")), kennung = ref();
    const zeig = () => vorschau.replaceChildren(karte({ amount: betrag, to: f.to.wert() })), w = wahl(T("Betrag", "Сумма"), [50, 85, 100, 150].map(x => [x, euro(x)]), betrag, x => { betrag = x; f.amount.input.value = ""; zeig(); });
    f.to.input.addEventListener("input", zeig); f.amount.input.addEventListener("input", () => { const x = Math.round(+f.amount.wert()); if (x) { betrag = x; w.setze(0); zeig(); } }); f.amount.pruef = () => betrag >= 20 && betrag <= 500 ? "" : window.M.F.amount;
    const fo = el("form", { novalidate: true }, w.wrap, el("div", { class: "paar" }, f.amount.wrap, f.to.wrap), el("div", { class: "paar" }, f.name.wrap, f.tel.wrap), f.email.wrap, k);
    sende(fo, k, f, async () => { const r = await api("vouchers", "POST", { ...werte(f), ref: kennung, amount: betrag, to: f.to.wert() }); location.href = "gutschein.html?id=" + r.id; });
    box.replaceChildren(el("div", { class: "zwei" }, fo, vorschau)); zeig();
  }
  for (const [n, fn] of Object.entries({ frei: naechste, blick, preise, werke, wochen, zeiten, termin, mein, kurse, gut })) { const b = $(`[data-${n}]`); if (b) fn(b); }
})();
