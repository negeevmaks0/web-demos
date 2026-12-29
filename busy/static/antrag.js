/* Сторінка заявки: стан, квиток, календар, скасування. */
(() => {
  "use strict";
  const { el } = B, root = document.querySelector("#antrag");
  const STAND = { neu: ["Заявку отримано", "Підберемо рейс і надішлемо час, ціну й місце посадки. Збережіть посилання на цю сторінку."], ok: ["Місця підтверджено", "Приходьте на посадку трохи раніше. Платите водієві."], nein: ["На цю дату не вийшло", "Спробуйте інший день або напишіть, підкажемо варіанти."], ab: ["Заявку скасовано", "Нічого платити не треба."] };
  function malen() {
    const b = B.lesen().books.find(x => x.token === location.hash.slice(1));
    if (!b) { root.replaceChildren(el("h1", null, "Заявку не знайдено"), el("p", null, "Можливо, посилання неповне або відкрите на іншому пристрої."), el("div", { class: "reihe-k" }, el("a", { class: "knopf", href: "bronuvannia.html" }, "Нова заявка"))); return; }
    const [titel, satz] = STAND[b.status], lebt = b.status === "neu" || b.status === "ok", zeile = (a, v) => v ? el("div", null, el("dt", null, a), el("dd", null, v)) : null;
    document.title = `${titel}, ${B.D.firma}`;
    const frage = el("dialog", { "aria-labelledby": "fr" }, el("h2", { id: "fr" }, "Скасувати заявку?"), el("p", null, `${B.weg(b)}, ${B.datum(b.datum)}.`), el("div", { class: "reihe-k" }, el("button", { class: "knopf rot", type: "button", onclick: () => { B.aendern(s => { const x = s.books.find(y => y.id === b.id); x.status = "ab"; x.gelesen = false; }); frage.close(); malen(); } }, "Так, скасувати"), el("button", { class: "knopf leer", type: "button", onclick: () => frage.close() }, "Залишити")));
    root.replaceChildren(el("p", { class: "marke " + b.status }, `Заявка № ${b.id}`), el("h1", null, titel), el("p", { class: "lead" }, satz), B.karta(b, b.id),
      el("dl", null, zeile("Перевізник", b.bus), zeile("Пасажир", b.name), zeile("Вік дітей", b.alter), zeile("Повернення", b.zurueck ? B.datum(b.zurueck) : b.hin ? "дату ще уточнимо" : ""), zeile("Відповідь", `${b.kanal}: ${b.tel}`), zeile("Побажання", b.text)),
      frage);
    const link = el("button", { class: "knopf", type: "button", "aria-live": "polite", onclick: async () => { link.textContent = await B.kopie(location.href) ? "Посилання скопійовано" : "Скопіюйте адресу вгорі браузера"; setTimeout(() => { link.textContent = "Скопіювати посилання"; }, 2500); } }, "Скопіювати посилання");
    root.querySelector(".karta").after(el("div", { class: "taten-k" }, !lebt ? el("a", { class: "knopf", href: `bronuvannia.html?z=${b.z}&do=${b.do}${b.her ? "&her=1" : ""}` }, "Обрати іншу дату") : b.status === "ok" ? el("button", { class: "knopf", type: "button", onclick: () => kalender(b) }, "Додати до календаря") : link, lebt ? el("div", null, el("a", { class: "knopf leer", href: "kontakt.html" }, "Написати нам"), el("button", { class: "knopf leer", type: "button", onclick: () => frage.showModal() }, "Скасувати заявку")) : null));
  }
  function kalender(b) {
    const t = b.datum.replace(/-/g, ""), h = b.zeit.replace(":", ""), esc = v => v.replace(/[\\;,]/g, "\\$&");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Avtobus//UK", "BEGIN:VEVENT", `UID:${b.token}@avtobus`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${t}T${h}00`, "DURATION:PT1H", `SUMMARY:${esc("Автобус: " + B.weg(b))}`, `LOCATION:${esc(b.platz)}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const a = el("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "avtobus.ics" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  malen(); addEventListener("storage", malen); addEventListener("hashchange", malen);
})();
