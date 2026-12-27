/* Alle Formulare: Umzug, Merkliste, Wohnung, Nachricht, Bewertung. Beschriftung über dem Feld, Fehler darunter. */
(() => {
  "use strict";
  const { D, L, W, el } = R, form = document.querySelector("form[data-form]"); if (!form) return;
  const art = form.dataset.form, q = new URLSearchParams(location.search); let nr = 0; const F = {};
  function feld(id, titel, o = {}) {
    const n = `f${++nr}`, err = el("p", { class: "err", id: n + "e" });
    const attr = { id: n, name: id, "aria-describedby": n + "e", autocomplete: o.ac || "off", ...(o.attr || {}) };
    const i = o.werte ? el("select", attr, o.werte.map(([v, t]) => el("option", { value: v }, t))) : o.lang ? el("textarea", { ...attr, rows: 4, maxlength: 1500 }) : el("input", { ...attr, type: o.typ || "text", maxlength: o.typ === "date" ? null : 120 });
    i.addEventListener("input", () => { err.textContent = ""; i.removeAttribute("aria-invalid"); });
    F[id] = { i, titel, pruefen: () => { const v = i.value.trim(), f = o.pflicht && !v ? o.pflicht : o.regel ? o.regel(v) : ""; err.textContent = f || ""; f ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return !f; } };
    return el("div", { class: "feld" }, el("label", { for: n }, titel, o.frei ? el("small", null, L(" (freiwillig)", " (необязательно)")) : null), o.hilfe ? el("p", { class: "leise" }, o.hilfe) : null, i, err);
  }
  const haken = (id, titel) => { const i = el("input", { type: "checkbox", name: id }); F[id] = { i, titel, haken: true, pruefen: () => true }; return el("label", { class: "haken" }, i, el("span", null, titel)); };
  const zwei = (...k) => el("div", { class: "zwei" }, k), gruppe = (t, ...k) => el("fieldset", null, el("legend", null, t), k);
  const tagRegel = v => v && v < R.heute() ? L("Dieser Tag ist schon vorbei.", "Этот день уже прошёл.") : "";
  const morgen = () => { const d = new Date(); d.setDate(d.getDate() + 1); return R.iso(d); };
  const kontakt = () => [zwei(feld("name", L("Ihr Name", "Ваше имя"), { ac: "name", pflicht: L("Wie dürfen wir Sie ansprechen?", "Как к вам обращаться?") }),
    feld("kontakt", L("Telefon oder Telegram", "Телефон или Telegram"), { ac: "tel", hilfe: L("Zum Beispiel 0151 2345678 oder @name", "Например, 0151 2345678 или @name"), regel: v => /^@[A-Za-z]\w{4,31}$/.test(v) || (/^[+\d][\d\s/()-]+$/.test(v) && v.replace(/\D/g, "").length >= 7) ? "" : L("Bitte eine Telefonnummer oder einen Telegram-Namen mit @ angeben.", "Укажите номер телефона или имя в Telegram с @.") }))];
  const geld = () => el("div", { class: "hakenreihe" }, haken("jobcenter", L("Rechnung für das Jobcenter", "Чек для Jobcenter")), haken("raten", L("In Raten zahlen", "Оплата частями")));
  const stock = () => [["", L("Bitte wählen", "Выберите")], ["0", L("Erdgeschoss", "Первый этаж (EG)")], ...[1, 2, 3, 4].map(n => [String(n), L(`${n}. Stock`, `${n + 1}-й этаж (${n}. OG)`)]), ["5", L("5. Stock oder höher", "6-й этаж или выше")]];
  const lift = () => [["", L("Bitte wählen", "Выберите")], ["ja", L("Ja", "Есть")], ["klein", L("Ja, aber klein", "Есть, маленький")], ["nein", L("Nein", "Нет")]];
  const teile = {}, stueck = (id, titel) => { let n = 0; const z = el("output", null, "0"), s = d => { n = Math.max(0, Math.min(99, n + d)); teile[id] = [titel, n]; z.textContent = n; weniger.disabled = !n; umfang(); }, weniger = el("button", { type: "button", "aria-label": L(`${titel}: weniger`, `${titel}: меньше`), disabled: true, onclick: () => s(id === "karton" ? -5 : -1) }, "−"); return el("li", null, el("span", null, titel), weniger, z, el("button", { type: "button", "aria-label": L(`${titel}: mehr`, `${titel}: больше`), onclick: () => s(id === "karton" ? 5 : 1) }, "+")); };
  function umfang() {
    const ort = document.querySelector("[data-umfang]"); if (!ort) return; const l = Object.values(teile).filter(([, n]) => n);
    ort.replaceChildren(el("h3", null, L("Ihre Liste", "Ваш список")), l.length ? el("ul", null, l.map(([t, n]) => el("li", null, `${n} × ${t}`))) : el("p", { class: "leise" }, L("Noch leer. Zählen Sie im Formular, was mitkommt.", "Пока пусто. Отметьте в форме, что нужно перевезти.")), liste().length ? el("p", null, L(`Von uns kommt dazu: ${liste().map(a => W(a.name)).join(", ")}.`, `От нас добавится: ${liste().map(a => W(a.name)).join(", ")}.`)) : "");
  }
  const liste = () => R.lesen().liste.map(R.artikel).filter(a => a && a.status === "frei");
  const kopf = el("p", { class: "err gross-e", role: "alert" });
  const senden = (t, h) => [kopf, el("button", { class: "knopf" }, t), h ? el("p", { class: "leise" }, h) : null];
  const kostenlos = L("Die Anfrage kostet nichts und verpflichtet Sie zu nichts.", "Заявка бесплатная и ни к чему не обязывает.");

  function bauen() {
    if (art === "umzug") return [
      gruppe(L("Von wo nach wo", "Откуда и куда"), zwei(feld("von", L("Alte Adresse", "Старый адрес"), { hilfe: L("Straße und Ort, die Hausnummer reicht später", "Улица и город, номер дома можно позже"), pflicht: L("Bitte mindestens den Ort angeben.", "Укажите хотя бы город.") }), feld("nach", L("Neue Adresse", "Новый адрес"), { hilfe: L("Wenn Sie sie noch nicht haben: nur der Ort", "Если адреса ещё нет, только город"), pflicht: L("Bitte mindestens den Ort angeben.", "Укажите хотя бы город.") })),
        zwei(feld("vonStock", L("Stockwerk alt", "Этаж, старая квартира"), { werte: stock() }), feld("nachStock", L("Stockwerk neu", "Этаж, новая квартира"), { werte: stock() })), zwei(feld("vonLift", L("Aufzug alt", "Лифт, старый дом"), { werte: lift() }), feld("nachLift", L("Aufzug neu", "Лифт, новый дом"), { werte: lift() })),
        feld("tag", L("Wunschtag", "Желаемый день"), { typ: "date", frei: true, attr: { min: morgen() }, regel: tagRegel })),
      gruppe(L("Was kommt mit?", "Что перевозим?"), el("ul", { class: "zaehler" }, [["bett", L("Betten", "Кровати")], ["schrank", L("Schränke", "Шкафы")], ["sofa", L("Sofas", "Диваны")], ["tisch", L("Tische", "Столы")], ["kommode", L("Kommoden, Regale", "Комоды, полки")], ["geraet", L("Große Geräte", "Крупная техника")], ["karton", L("Kartons", "Коробки")]].map(x => stueck(...x)))),
      gruppe(L("Was sollen wir noch machen?", "Что ещё нужно сделать?"), el("div", { class: "hakenreihe" }, haken("abbau", L("Möbel abbauen und aufbauen", "Разобрать и собрать мебель")), haken("kueche", L("Küche abbauen und aufbauen", "Разобрать и собрать кухню")), haken("jobcenter", L("Rechnung für das Jobcenter", "Чек для Jobcenter"))), feld("text", L("Noch etwas?", "Что-то ещё?"), { lang: true, frei: true })),
      gruppe(L("Wie erreichen wir Sie?", "Как с вами связаться?"), kontakt()), senden(L("Preis für den Umzug anfragen", "Узнать цену переезда"), kostenlos)];
    if (art === "ware" || art === "wohnung") return [el("h2", null, art === "ware" ? L("Anfragen", "Отправить заявку") : L("Vorschläge bekommen", "Получить варианты")), kontakt(),
      zwei(feld("nach", L("Lieferadresse", "Адрес доставки"), { ac: "street-address", hilfe: L("Oder nur der Ort", "Или только город"), pflicht: L("Bitte mindestens den Ort angeben.", "Укажите хотя бы город.") }), feld("nachStock", L("Stockwerk", "Этаж"), { hilfe: "\u00a0", werte: stock() })), art === "wohnung" ? feld("budget", L("Budget in Euro", "Бюджет в евро"), { frei: true, attr: { inputmode: "numeric" }, regel: v => v && !/^\d{2,5}$/.test(v.replace(/[.\s€]/g, "")) ? L("Bitte nur eine Zahl, zum Beispiel 2000.", "Только число, например 2000.") : "" }) : null,
      feld("tag", L("Wunschtag", "Желаемый день"), { typ: "date", frei: true, attr: { min: morgen() }, regel: tagRegel }), haken("aufbau", L("Bitte aufbauen und anschließen", "Собрать и подключить")), geld(), feld("text", L("Fragen oder Hinweise", "Вопросы и пожелания"), { lang: true, frei: true }), senden(art === "ware" ? L("Endpreis anfragen", "Узнать итоговую цену") : L("Vorschläge anfragen", "Попросить варианты"), kostenlos)];
    if (art === "bewertung") return [feld("name", L("Vorname", "Имя"), { hilfe: L("Mehr zeigen wir nicht.", "Больше ничего не показываем."), pflicht: L("Bitte den Vornamen eintragen.", "Напишите, пожалуйста, имя.") }), feld("thema", L("Was haben wir gebracht?", "Что мы привозили?"), { werte: [["schrank", L("Schrank", "Шкаф")], ["bett", L("Bett", "Кровать")], ["umzug", L("Umzug", "Переезд")], ["geraete", L("Gerät", "Техника")], ["anderes", L("Etwas anderes", "Другое")]] }), feld("text", L("Wie war es?", "Как всё прошло?"), { lang: true, regel: v => v.length < 10 ? L("Ein ganzer Satz hilft anderen weiter.", "Напишите хотя бы одно предложение.") : "" }), senden(L("Bewertung schicken", "Отправить отзыв"))];
    const thema = { kueche: L("Küche: Maße meiner Wand", "Кухня: размеры стены"), arbeit: L("Mitarbeiten", "Работа"), suche: L("Ich suche etwas Bestimmtes", "Ищу конкретную вещь") };
    const f = [feld("betreff", L("Worum geht es?", "О чём речь?"), { werte: [["suche", thema.suche], ["kueche", thema.kueche], ["lieferung", L("Lieferung", "Доставка")], ["arbeit", thema.arbeit], ["anderes", L("Etwas anderes", "Другое")]] }), feld("text", L("Ihre Nachricht", "Ваше сообщение"), { lang: true, pflicht: L("Bitte schreiben Sie kurz, worum es geht.", "Напишите коротко, о чём речь.") }), kontakt(), senden(L("Nachricht schicken", "Отправить сообщение"))];
    if (thema[q.get("thema")]) F.betreff.i.value = q.get("thema");
    return f;
  }

  function merkliste() {
    const ort = document.querySelector("[data-merkliste]"); if (!ort) return; const l = liste();
    form.hidden = !l.length;
    if (!l.length) { ort.replaceChildren(el("p", { class: "lead" }, L("Noch ist nichts gemerkt. Unter jedem Foto gibt es «Merken».", "Пока пусто. Под каждым фото есть «В список».")), el("p", { class: "wege" }, el("a", { class: "knopf", href: "moebel.html" }, L("Möbel ansehen", "Смотреть мебель")), el("a", { class: "weiter", href: "geraete.html" }, L("Geräte ansehen", "Смотреть технику")))); return; }
    ort.replaceChildren(el("ul", { class: "posten" }, l.map(a => el("li", null, el("a", { href: `artikel.html?id=${encodeURIComponent(a.id)}` }, el("img", { src: R.bild(a.fotos[0]), alt: "", width: 96, height: 96 }), el("span", null, W(a.name), el("small", null, [R.nummer(a), R.masse(a)].filter(Boolean).join(", ")))), el("b", null, R.eur(a.preis)), el("button", { type: "button", class: "weiter", "aria-label": L(`${W(a.name)} entfernen`, `Убрать: ${W(a.name)}`), onclick: () => { R.merken(a.id); merkliste(); } }, L("Entfernen", "Убрать"))))),
      el("p", { class: "summe" }, L("Zusammen ", "Вместе "), el("b", null, R.eur(l.reduce((s, a) => s + a.preis, 0)))), el("p", { class: "leise" }, L("Dazu kommen Lieferung und Aufbau. Den Betrag nennen wir Ihnen vorher.", "Плюс доставка и сборка. Сумму мы назовём заранее.")));
  }

  form.append(...[bauen()].flat(9).filter(Boolean)); umfang(); merkliste();
  addEventListener("storage", () => { umfang(); merkliste(); }); addEventListener("pageshow", e => { if (e.persisted) { umfang(); merkliste(); } });
  form.addEventListener("submit", e => {
    e.preventDefault(); kopf.textContent = "";
    const schlecht = Object.values(F).filter(f => !f.pruefen());
    if (schlecht.length) { kopf.textContent = L(`Bitte prüfen: ${schlecht.map(f => f.titel).join(", ")}.`, `Проверьте: ${schlecht.map(f => f.titel).join(", ")}.`); schlecht[0].i.focus(); return; }
    const wert = k => F[k]?.i.value.trim() || "";
    if (art === "bewertung") {
      try { R.aendern(s => s.bewertungen.unshift({ id: Date.now(), thema: wert("thema"), de: wert("text"), original: wert("text"), sprache: R.RU ? "ru" : "de", name: wert("name").split(/\s+/)[0], wann: ["", ""], sichtbar: false, neu: true })); } catch (x) { kopf.textContent = x.message; return; }
      const d = el("div", { class: "fertig", tabindex: "-1" }, el("h2", null, L("Danke!", "Спасибо!")), el("p", null, L("Wir lesen Ihre Bewertung und stellen sie dann auf die Seite.", "Мы прочитаем отзыв и опубликуем его на сайте."))); form.replaceWith(d); d.focus(); return;
    }
    const posten = art === "ware" || art === "umzug" ? liste().map(a => ({ id: a.id, preis: a.preis })) : [];
    if (art === "ware" && !posten.length) { merkliste(); return; }
    const auswahl = art === "wohnung" ? (window.WOHNUNG?.() || []) : [];
    if (art === "wohnung" && !auswahl.length) { kopf.textContent = L("Bitte oben mindestens ein Stück auswählen.", "Выберите выше хотя бы одну вещь."); return; }
    const token = [...crypto.getRandomValues(new Uint8Array(9))].map(x => x.toString(36).padStart(2, "0")).join("").slice(0, 14);
    const text = f => f.i.tagName === "SELECT" ? (f.i.value ? f.i.selectedOptions[0].textContent : "") : f.i.value.trim();
    const x = { token, art, name: wert("name"), kontakt: wert("kontakt"), tag: wert("tag"), sprache: R.RU ? "ru" : "de", status: "neu", made: Date.now(), posten, umfang: Object.values(teile).filter(([, n]) => n), auswahl, notiz: "",
      angaben: Object.entries(F).filter(([k, f]) => !["name", "kontakt", "tag"].includes(k) && (f.haken ? f.i.checked : text(f))).map(([, f]) => [f.titel, f.haken ? L("ja", "да") : text(f)]) };
    try { R.aendern(s => { s.anfragen.unshift(x); if (art === "ware" || art === "umzug") s.liste = []; }); location.href = `stand.html#${token}`; } catch (y) { kopf.textContent = y.message; }
  });
})();
