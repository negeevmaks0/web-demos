/* Запись на поездку: дата, город, люди, дополнительно, сумма. */
(() => {
  "use strict";
  const { el, feld } = B, f = document.querySelector("#zapis-f"), r = T.reise(f.dataset.reise), q = new URLSearchParams(location.search), l = T.daten(r);
  if (!l.length) { f.replaceChildren(el("h2", null, r.wann ? `Едем: ${r.wann.toLowerCase()}` : "Новую дату скоро объявим"), el("p", null, r.wann ? "Точную дату назовём, когда группа соберётся. Напишите нам, чтобы оказаться в ней." : "Напишите нам, и мы сообщим, когда откроется запись."), el("div", { class: "reihe-k" }, el("a", { class: "knopf", href: "kontakt.html" }, "Написать нам"))); return; }
  const staedte = Object.keys(r.von), gemerkt = q.get("g") || B.merk("stadt"), eins = staedte.length === 1;
  const datum = B.wahl("Дата", l.map(d => [d, T.span(r, d), r.naechte ? `выезд: ${B.tag(d)}` : B.tag(d)]), l.includes(q.get("d")) ? q.get("d") : l.length === 1 ? l[0] : "", () => malen());
  const stadt = B.wahl(r.ort ? "Где встречаемся" : "Где вы садитесь", staedte.map(s => [s, s, [r.von[s][0] || (B.D.zeitlos ? "" : "вечером"), T.geld(r, r.von[s][1])].filter(Boolean).join(", ")]), eins ? staedte[0] : staedte.includes(gemerkt) ? gemerkt : "", s => { B.merk("stadt", s); malen(); });
  const zahl = (t, min, wert) => feld(t, { type: "number", inputmode: "numeric", min, max: 20, value: wert });
  const n = zahl("Сколько человек едет", 1, 1), k = r.kind ? zahl(`Из них дети до ${r.bis || 12} лет`, 0, 0) : null, opt = r.opt.map(o => zahl(o[0] + (o[1] ? `, ${T.eur(o[1])}` : ""), 0, 0));
  const name = feld("Ваше имя", { maxlength: 60, autocomplete: "name", value: (B.merk("ich") || [])[0] || "" }), tel = feld(B.D.telname || "Телефон или ник в Telegram", { maxlength: 34, autocomplete: "tel", placeholder: "+49, @nik", value: (B.merk("ich") || [])[1] || "" }), text = feld("Что нам важно знать", { rows: 3, maxlength: 500 }, { art: "textarea", frei: true });
  const kasse = el("div", { class: "kasse", "aria-live": "polite" }), int = (x, min, max) => Math.min(max, Math.max(min, Math.round(+x.input.value) || min));
  const stand = () => { const s = stadt.wert(), m = int(n, 1, 20); return { reise: r.id, abf: datum.wert(), stadt: s, n: m, k: k ? int(k, 0, m) : 0, opt: opt.map(o => int(o, 0, m)) }; };
  function malen() {
    const b = stand(), v = b.stadt && r.von[b.stadt];
    if (!v) { kasse.replaceChildren(el("p", null, r.op ? "Выберите город посадки. В ответ придут цена и подробная программа." : "Выберите город посадки, и мы посчитаем сумму.")); return; }
    const d = b.abf && T.einstieg(b.abf, v);
    kasse.replaceChildren(el("b", null, r.op ? "Узнать цену" : T.geld(r, T.summe(b))), el("p", null, d ? `${r.ort ? "Встреча" : "Посадка"}: ${b.stadt}, ${B.tag(d)}, ${B.datum(d)}, ${v[0] || B.D.zeitlos || "вечером, время пришлём"}. ` : "", d ? T.nacht(b) : ""));
  }
  f.append(el("h2", null, "Записаться"), datum.wrap, stadt.wrap, el("div", { class: "paar" }, n.wrap, k && k.wrap), opt.length ? el("fieldset", null, el("legend", null, "По желанию, сколько человек"), opt.map(o => o.wrap)) : "", el("div", { class: "paar" }, name.wrap, tel.wrap), text.wrap, kasse, el("button", { class: "knopf" }, r.op ? "Узнать цену" : r.preis0 ? "Записаться бесплатно" : "Занять место"), el("p", { class: "klein" }, r.op ? "Это ещё не бронь. Ответим с ценой и подробной программой." : "Сейчас ничего не платите. Сначала мы подтвердим место."));
  f.addEventListener("input", malen);
  f.addEventListener("submit", e => {
    e.preventDefault(); const b = stand();
    datum.set(b.abf ? "" : "Выберите дату."); stadt.set(b.stadt ? "" : "Выберите город посадки.");
    name.set(name.wert().length > 1 ? "" : "Напишите имя."); tel.set(B.kontaktOk(tel.wert()) ? "" : "Нужен номер телефона или ник, который начинается с @.");
    const w = [datum, stadt].find(x => x.falsch); if (w) { w.fokus(); return; }
    const x = [name, tel].find(y => y.input.hasAttribute("aria-invalid")); if (x) { x.input.focus(); return; }
    const v = r.von[b.stadt];
    const token = B.buchen({ ...b, datum: T.einstieg(b.abf, v), zeit: v[0], summe: T.summe(b), name: name.wert(), tel: tel.wert(), text: text.wert() });
    B.merk("ich", [name.wert(), tel.wert()]); B.merk("meine", [...(B.merk("meine") || []), token]); location.href = "zayavka.html#" + token;
  });
  malen();
})();
