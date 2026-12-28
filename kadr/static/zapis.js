/* Anfrage: Art, Ort, Tag, Tageszeit, Wunschbilder, Kontakt. Rechts wächst der Abzug mit. */
(() => {
  "use strict";
  const { el, feld, wahl } = B, A = SEITE, f = document.querySelector("#buch"), q = new URLSearchParams(location.search), rechts = document.querySelector(".quittung"), BILD = { malysh: "malysh2", den: "tort4", baba: "baba2", semya: "semya5", mama: "mama4" };
  const frei = d => d > B.today() && d <= B.plus(B.today(), 180) && !B.lesen().aus.includes(d) && !B.lesen().books.some(b => b.datum === d && b.status === "ok");
  const start = B.D.arten.some(a => a.id === q.get("t")) ? q.get("t") : "", d0 = q.get("d") && /^\d{4}-\d\d-\d\d$/.test(q.get("d")) && frei(q.get("d")) ? q.get("d") : ""; let datum = d0;
  const teile = () => { const s = datum && A.sonne(datum); return [["utro", "Утром", s && ort.wert() === "ulica" ? `рассвет в ${A.uhr(s.auf)}` : "до полудня"], ["den", "Днём", "до 16:00"], ["zakat", ort.wert() === "ulica" ? "Перед закатом" : "Вечером", ort.wert() === "ulica" ? s ? `около ${A.uhr(s.unter - 60)}` : "самый мягкий свет" : "после 16:00"]]; };
  const art = wahl("Что снимаем?", B.D.arten.map(a => [a.id, a.n]), start, () => { liste(); zeig(); }), ort = wahl("Где?", [["doma", "Дома"], ["ulica", "На улице"]], q.get("m") === "ulica" ? "ulica" : start === "semya" ? "ulica" : "doma", () => { teil.liste(teile()); zeig(); });
  const terr = el("p", { class: "err" }), kal = B.monat({ wert: d0, frei, tage: 180, wenn: d => { datum = d; terr.textContent = ""; teil.liste(teile()); zeig(); } }), teil = wahl("Какая часть дня удобнее?", [], q.get("z") === "zakat" ? "zakat" : "", () => zeig());
  const wuensche = el("div", { class: "feld wunsch" }); let gew = [];
  function liste() {
    const a = art.wert(); wuensche.replaceChildren(); if (!a) { gew = []; return; } gew = (B.merk("liste-" + a) || []).filter(i => A.art(a).l[i]);
    wuensche.append(el("details", { open: gew.length > 0 }, el("summary", null, "Какие кадры важны?"), el("ul", { class: "liste klein-l" }, A.art(a).l.map((t, i) => el("li", null, el("label", null, el("input", { type: "checkbox", checked: gew.includes(i), onchange: e => { gew = e.target.checked ? [...gew, i].sort((x, y) => x - y) : gew.filter(x => x !== i); B.merk("liste-" + a, gew); zeig(); } }), el("span", null, t)))))));
  }
  const stadt = feld("Город или район", { maxlength: 60, autocomplete: "address-level2", placeholder: "Нойвид" }), kinder = feld("Сколько лет детям?", { maxlength: 60, placeholder: "2 и 6 лет" }, { frei: true }), name = feld("Ваше имя", { maxlength: 60, autocomplete: "name" }), tel = feld("Телефон или ник в Telegram", { maxlength: 34, autocomplete: "tel", placeholder: "+49, @nik" }), kanal = wahl("Куда ответить?", ["Telegram", "WhatsApp", "Звонок"].map(x => [x, x]), "Telegram"), text = feld("Что ещё нам знать?", { rows: 3, maxlength: 600 }, { art: "textarea", frei: true }), gross = el("p", { class: "err gross", role: "alert" });
  f.append(art.wrap, ort.wrap, el("div", { class: "feld" }, el("p", { class: "titel-f" }, "В какой день?"), kal.wrap, terr), teil.wrap, wuensche, el("div", { class: "paar" }, stadt.wrap, kinder.wrap), el("div", { class: "paar" }, name.wrap, tel.wrap), kanal.wrap, text.wrap, gross, el("button", { class: "knopf" }, "Отправить заявку"));
  function zeig() {
    const a = art.wert(), bild = document.createElement("img"); bild.alt = ""; bild.width = 960; bild.height = 720; bild.src = B.D.k[a ? BILD[a] : "mama"];
    rechts.replaceChildren(el("div", { class: "abzug" }, bild, el("div", { class: "rueck" }, el("b", null, a ? A.art(a).n : "Ваша съёмка"), el("span", null, datum ? `${B.datum(datum)}, ${B.tag(datum)}` : "День пока не выбран"), el("span", null, [A.ORT[ort.wert()], teil.wert() && datum ? A.wann({ teil: teil.wert() === "zakat" && ort.wert() === "doma" ? "abend" : teil.wert(), datum }) : ""].filter(Boolean).join(", ")), gew.length ? el("span", null, `${gew.length} ${B.wort(gew.length, "важный кадр", "важных кадра", "важных кадров")}`) : null, el("b", { class: "preis-r" }, B.D.preis))));
  }
  f.addEventListener("submit", e => {
    e.preventDefault(); art.set(art.wert() ? "" : "Выберите съёмку."); terr.textContent = datum ? "" : "Выберите день в календаре."; teil.set(teil.wert() ? "" : "Выберите часть дня."); stadt.set(stadt.wert().length > 1 ? "" : "Напишите город."); name.set(name.wert().length > 1 ? "" : "Напишите имя."); tel.set(B.kontaktOk(tel.wert()) ? "" : "Нужен номер телефона или ник, который начинается с @.");
    const falsch = [[art.falsch, art.wrap], [!!terr.textContent, terr.parentNode], [teil.falsch, teil.wrap], ...[stadt, name, tel].map(x => [x.input.hasAttribute("aria-invalid"), x.wrap])].find(x => x[0]); gross.textContent = falsch ? "Проверьте отмеченные поля." : "";
    if (falsch) { falsch[1].scrollIntoView({ block: "center" }); falsch[1].querySelector("input,button:not(:disabled)").focus({ preventScroll: true }); return; }
    const t = B.buchen({ art: art.wert(), ort: ort.wert(), datum, teil: ort.wert() === "doma" && teil.wert() === "zakat" ? "abend" : teil.wert(), liste: gew, stadt: stadt.wert(), kinder: kinder.wert(), name: name.wert(), tel: tel.wert(), kanal: kanal.wert(), text: text.wert() }); location.href = "zayavka.html#" + t;
  });
  teil.liste(teile()); liste(); zeig();
})();
