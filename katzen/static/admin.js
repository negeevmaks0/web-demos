/* Verwaltung: Anfragen, Kätzchen mit Preis, Status, Gewicht und Foto, Warteliste. */
(() => {
  "use strict";
  const { L, W, el } = R, root = document.querySelector("#admin"), tabs = document.querySelector('[role="tablist"]'), toast = document.querySelector(".toast");
  let sicht = location.hash.slice(1), uhr;
  const sag = t => { toast.textContent = t; toast.classList.add("an"); clearTimeout(uhr); uhr = setTimeout(() => toast.classList.remove("an"), 2600); };
  const tun = (fn, t) => { R.aendern(fn); malen(); if (t) sag(t); };
  const knopf = (t, fn, k = "") => el("button", { type: "button", class: "k " + k, onclick: fn }, t);
  const tel = x => el("a", { href: "tel:" + x.tel.replace(/[^\d+]/g, "") }, x.tel);
  const wa = x => { const n = x.tel.replace(/\D/g, "").replace(/^0(?!0)/, "49").replace(/^00/, ""); return el("a", { class: "k", href: "https://wa.me/" + n, target: "_blank", rel: "noopener" }, "WhatsApp"); };
  function fenster(titel, inhalt, ja, fn, k = "") {
    const err = el("p", { class: "err", role: "alert" });
    const d = el("dialog", { "aria-label": titel }, el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); err.textContent = ""; try { if (fn() !== false) d.close(); } catch (x) { err.textContent = x.message; } } }, el("h2", null, titel), inhalt, err, el("div", { class: "reihe-k" }, el("button", { class: "k voll " + k }, ja), knopf(L("Zurück", "Назад"), () => d.close()))));
    d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); return d;
  }

  /* ---------- Anfragen ---------- */
  const setzen = (a, status, t) => tun(s => { s.anfragen.find(x => x.id === a.id).status = status; }, t);
  const reservieren = a => fenster(L("Reservieren?", "Забронировать?"), el("p", null, L(`${W(R.katze(a.katze).name)} steht dann auf der Website als reserviert für ${a.name}.`, `На сайте ${W(R.katze(a.katze).name)} будет отмечен как «в резерве» за: ${a.name}.`)), L("Reservieren", "Забронировать"), () => tun(s => { const k = s.katzen.find(x => x.id === a.katze); if (k.status !== "frei") throw Error(L("Das Kätzchen ist nicht mehr frei.", "Котёнок уже не свободен.")); s.anfragen.find(x => x.id === a.id).status = "reserviert"; k.status = "reserviert"; }, L("Reserviert", "Забронировано")));
  const absagen = a => fenster(L("Absagen?", "Отказать?"), el("p", null, a.status === "reserviert" ? L("Das Kätzchen wird auf der Website wieder frei.", "Котёнок снова станет свободным на сайте.") : L("Die Besuchszeit wird wieder frei.", "Время визита снова освободится.")), L("Ja", "Да"), () => tun(s => { const x = s.anfragen.find(y => y.id === a.id), k = s.katzen.find(y => y.id === a.katze); if (x.status === "reserviert" && k && k.status === "reserviert") k.status = "frei"; x.status = "nein"; }, L("Abgesagt", "Отменено")), "rot");
  function karte(a) {
    const k = R.katze(a.katze);
    return el("li", { class: "karte" }, el("img", { src: R.bild(k, true), alt: "", width: 640, height: 512 }), el("div", null, el("h3", null, a.name), el("p", null, `${W(k.name)}, ${R.eur(k.preis)}, ${R.datum(a.tag, true)}, ${a.zeit}`), a.text ? el("p", { class: "zitat", lang: a.sprache }, a.text) : null, el("p", null, tel(a))),
      el("div", { class: "taten" }, a.status === "neu" ? knopf(L("Besuch bestätigen", "Подтвердить визит"), () => setzen(a, "besuch", L("Bestätigt", "Подтверждено")), "voll") : a.status === "besuch" ? knopf(L("Reservieren", "Забронировать"), () => reservieren(a), "voll") : knopf(L("Ist umgezogen", "Уже переехал"), () => tun(s => { s.katzen.find(x => x.id === a.katze).status = "weg"; s.anfragen.find(x => x.id === a.id).status = "fertig"; }, L("Alles Gute", "Пусть растёт здоровым")), "voll"), wa(a), knopf(L("Absagen", "Отказать"), () => absagen(a), "still")));
  }
  function anfragen() {
    const a = R.lesen().anfragen.filter(x => R.katze(x.katze)), teil = (t, st, leer) => { const l = a.filter(x => x.status === st).sort((x, y) => st === "neu" ? y.made - x.made : x.tag.localeCompare(y.tag)); return el("section", null, el("h2", null, t, l.length ? el("span", { class: "zahl" }, l.length) : null), l.length ? el("ul", null, l.map(karte)) : el("p", { class: "leise" }, leer)); };
    return [el("h1", null, L("Anfragen", "Заявки")), teil(L("Neu", "Новые"), "neu", L("Keine neuen Anfragen.", "Новых заявок нет.")), teil(L("Besuch vereinbart", "Визит назначен"), "besuch", L("Keine Besuche geplant.", "Визитов пока нет.")), teil(L("Reserviert", "Забронировано"), "reserviert", L("Noch nichts reserviert.", "Пока ничего не забронировано."))];
  }

  /* ---------- Kätzchen ---------- */
  const zahl = (f, a, b, t) => { const v = Number(f.v.replace(/\./g, "").replace(",", ".")); if (!f.v || !(v >= a && v <= b)) { f.fail(t); return null; } return Math.round(v); };
  function wiegen(k) {
    const f = R.feld(L("Gewicht heute in Gramm", "Вес сегодня, граммы"), { inputmode: "numeric" });
    fenster(W(k.name), [el("p", { class: "leise" }, L(`Letzte Woche: ${R.gewicht((k.gramm || [0]).at(-1) || 0)}`, `Прошлый вес: ${R.gewicht((k.gramm || [0]).at(-1) || 0)}`)), f.wrap], L("Speichern", "Сохранить"), () => { const v = zahl(f, 50, 9000, L("Bitte eine Zahl zwischen 50 und 9000.", "Введите число от 50 до 9000.")); if (v === null) return false; tun(s => { const x = s.katzen.find(y => y.id === k.id); x.gramm = [...(x.gramm || []), v]; }, L("Gewicht gespeichert", "Вес записан")); });
  }
  const verkleinern = datei => new Promise((ja, nein) => { const u = URL.createObjectURL(datei), im = new Image(); im.onload = () => { const f = Math.min(1, 1100 / Math.max(im.width, im.height)), c = el("canvas"); c.width = im.width * f; c.height = im.height * f; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ja(c.toDataURL("image/jpeg", .8)); }; im.onerror = () => { URL.revokeObjectURL(u); nein(Error()); }; im.src = u; });
  function bearbeiten(k) {
    const neu = !k, o = (l, w) => l.map(([v, t]) => el("option", { value: v, selected: v === w }, t)); let foto = k && k.foto || null;
    const name = R.feld(L("Name", "Имя"), { maxlength: 40, value: k ? W(k.name) : "" }), farbe = R.feld(L("Farbe", "Окрас"), { maxlength: 40, value: k ? W(k.farbe) : "" }), w = R.feld(L("Geschlecht", "Пол"), {}, { art: "select", kids: o([["m", L("Junge", "мальчик")], ["w", L("Mädchen", "девочка")]], k && k.w ? "w" : "m") });
    const geb = R.feld(L("Geboren am", "Дата рождения"), { type: "date", max: R.heute(), value: k ? k.geboren : R.heute() }), preis = R.feld(L("Preis, €", "Цена, €"), { inputmode: "numeric", value: k ? String(k.preis) : "" }), text = R.feld(L("Beschreibung", "Описание"), { rows: 4, maxlength: 600, value: k ? W(k.text) : "" }, { art: "textarea" });
    const vorschau = el("img", { class: "vorschau", alt: "", src: k ? R.bild(k, true) : "", hidden: neu }), bild = R.feld(L("Foto", "Фото"), { type: "file", accept: "image/*", onchange: async e => { const d = e.target.files[0]; if (!d) return; try { foto = await verkleinern(d); vorschau.src = foto; vorschau.hidden = false; } catch { bild.set(L("Dieses Bild lässt sich nicht öffnen.", "Это фото не открывается.")); } } });
    fenster(neu ? L("Neues Kätzchen", "Новый котёнок") : W(k.name), [vorschau, bild.wrap, el("div", { class: "zwei" }, name.wrap, farbe.wrap, w.wrap, geb.wrap), preis.wrap, text.wrap], L("Speichern", "Сохранить"), () => {
      if (!name.v) return name.fail(L("Bitte einen Namen eintragen.", "Напишите имя.")); if (!geb.v || geb.v > R.heute()) return geb.fail(L("Bitte das Geburtsdatum prüfen.", "Проверьте дату рождения.")); const p = zahl(preis, 1, 20000, L("Bitte einen Preis eintragen, zum Beispiel 1100.", "Введите цену, например 1100.")); if (p === null) return false; if (neu && !foto) return bild.fail(L("Bitte ein Foto auswählen.", "Добавьте фото."));
      /* Andere Sprache nur überschreiben, wenn sich der Text geändert hat */
      const paar = (alt, v) => Array.isArray(alt) && W(alt) === v ? alt : Array.isArray(alt) ? alt.map((x, i) => i === (R.RU ? 1 : 0) ? v : x) : [v, v];
      tun(s => { const x = neu ? { id: "k" + Date.now().toString(36), status: "frei", gramm: [] } : s.katzen.find(y => y.id === k.id); Object.assign(x, { name: paar(x.name, name.v), farbe: paar(x.farbe, farbe.v), text: paar(x.text, text.v), w: w.input.value === "w", geboren: geb.v, preis: p }); if (foto) x.foto = foto; if (neu) s.katzen.push(x); }, L("Gespeichert, die Website ist aktuell", "Сохранено, сайт обновлён"));
    });
  }
  function katzen() {
    return [el("div", { class: "reihe-t" }, el("h1", null, L("Kätzchen", "Котята")), knopf(L("Neues Kätzchen", "Добавить котёнка"), () => bearbeiten(null), "voll")), el("ul", { class: "gitter" }, R.lesen().katzen.map(k => el("li", null, el("img", { src: R.bild(k, true), alt: "", width: 640, height: 512 }), el("div", null, el("h3", null, W(k.name), el("span", null, R.eur(k.preis))), el("p", { class: "leise" }, `${W(k.farbe)}, ${R.art(k)}, ${R.wochen(R.alter(k))}, ${R.gewicht((k.gramm || []).at(-1) || 0)}`),
      el("div", { class: "filter", role: "group", "aria-label": L("Status", "Статус") }, Object.entries({ frei: L("Frei", "Свободен"), reserviert: L("Reserviert", "Резерв"), weg: L("Umgezogen", "Дома") }).map(([v, t]) => el("button", { type: "button", "aria-pressed": String(k.status === v), onclick: () => tun(s => { s.katzen.find(x => x.id === k.id).status = v; }, L("Status geändert", "Статус изменён")) }, t))),
      el("div", { class: "taten" }, knopf(L("Wiegen", "Взвесить"), () => wiegen(k)), knopf(L("Bearbeiten", "Изменить"), () => bearbeiten(k)), knopf(L("Löschen", "Удалить"), () => fenster(L(`${W(k.name)} löschen?`, `Удалить: ${W(k.name)}?`), el("p", null, L("Die Anfragen dazu verschwinden auch.", "Заявки на этого котёнка тоже исчезнут.")), L("Löschen", "Удалить"), () => tun(s => { s.katzen = s.katzen.filter(x => x.id !== k.id); s.anfragen = s.anfragen.filter(x => x.katze !== k.id); }, L("Gelöscht", "Удалено")), "rot"), "still"))))))];
  }
  function warte() {
    const l = R.lesen().warte; return [el("h1", null, L("Warteliste", "Лист ожидания")), l.length ? el("ul", null, l.map(x => el("li", { class: "karte ohne" }, el("div", null, el("h3", null, x.name), el("p", null, [x.farbe || L("jede Farbe", "любой окрас"), x.w ? L(x.w === "w" ? "Mädchen" : "Junge", x.w === "w" ? "девочка" : "мальчик") : L("Geschlecht egal", "пол неважен")].join(", ")), el("p", null, tel(x))), el("div", { class: "taten" }, wa(x), knopf(L("Entfernen", "Убрать"), () => tun(s => { s.warte = s.warte.filter(y => y.id !== x.id); }, L("Entfernt", "Убрано")), "still"))))) : el("p", { class: "leise" }, L("Die Liste ist leer.", "Список пуст."))];
  }
  const SICHT = { anfragen: [L("Anfragen", "Заявки"), anfragen], katzen: [L("Kätzchen", "Котята"), katzen], warte: [L("Warteliste", "Лист ожидания"), warte] };
  function gehe(k) { sicht = k; history.replaceState(null, "", "#" + k); malen(); scrollTo(0, 0); }
  function malen() {
    if (!SICHT[sicht]) sicht = "anfragen"; const neu = R.lesen().anfragen.filter(a => a.status === "neu" && R.katze(a.katze)).length, merk = tabs.contains(document.activeElement);
    tabs.replaceChildren(...Object.entries(SICHT).map(([k, [t]]) => el("button", { type: "button", role: "tab", "aria-selected": String(k === sicht), onclick: () => gehe(k) }, t, k === "anfragen" && neu ? el("span", { class: "zahl" }, neu) : null)));
    if (merk) tabs.querySelector('[aria-selected="true"]').focus(); root.replaceChildren(...SICHT[sicht][1]());
  }
  malen(); addEventListener("storage", () => { if (!document.querySelector("dialog[open]")) malen(); });
})();
