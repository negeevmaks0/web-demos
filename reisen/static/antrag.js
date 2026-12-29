/* Сторінка заявки: стан, сума, скасування, запис у календар. */
(() => {
  "use strict";
  const { el } = R, root = document.querySelector("#antrag");
  const STAND = { neu: ["Заявку отримано", "Ми тримаємо ваші місця й зателефонуємо, щоб їх підтвердити."], ok: ["Місця підтверджено", "Чекаємо на вас. Приходьте за 10 хвилин до виїзду."], nein: ["На жаль, не вийшло", "Ці місця ми не можемо підтвердити. Оберіть, будь ласка, іншу дату."], ab: ["Поїздку скасовано", "Місця знову вільні для інших."] };
  function malen() {
    const b = R.lesen().books.find(x => x.token === location.hash.slice(1)), d = b && R.lesen().deps.find(x => x.id === b.dep);
    if (!d) { root.replaceChildren(el("h1", null, "Заявку не знайдено"), el("p", null, "Можливо, посилання неповне."), el("a", { class: "knopf", href: "index.html#rozklad" }, "До розкладу")); return; }
    const r = R.reise(d.reise), [titel, satz] = STAND[b.status], zeit = r.halte[b.halt], h = R.D.halte[b.halt], fern = (R.day(d.date) - Date.now()) / 36e5 > 72, rest = b.preis - b.bezahlt;
    document.title = `${titel}, Біля вікна`;
    const frage = el("dialog", { "aria-labelledby": "fr" }, el("h2", { id: "fr" }, "Скасувати поїздку?"), el("p", null, `${r.titel}, ${R.span(d.date, r.tage)}. Ваші місця отримають інші.`), el("div", { class: "reihe-k" }, el("button", { class: "knopf rot", type: "button", onclick: () => { R.aendern(s => { const x = s.books.find(y => y.id === b.id); x.status = "ab"; x.neu = true; }); frage.close(); malen(); } }, "Так, скасувати"), el("button", { class: "knopf leer", type: "button", onclick: () => frage.close() }, "Залишити")));
    const zeile = (a, ...v) => el("div", null, el("dt", null, a), el("dd", null, v));
    root.replaceChildren(el("p", { class: "marke " + b.status }, `Заявка № ${b.id}`), el("h1", null, titel), el("p", { class: "lead" }, satz),
      R.lebt(b) ? el("div", { class: "schein" }, el("div", { class: "schein-o" }, el("div", null, el("small", null, R.tag(d.date)), el("b", null, R.datum(d.date))), el("div", { class: "schein-z" }, el("small", null, "Виїзд"), el("b", null, zeit))), el("p", { class: "schein-w" }, el("small", null, "Посадка"), el("b", null, h[0]), el("br"), h[1])) : "",
      R.lebt(b) ? el("div", { class: "taten-k" }, el("button", { class: "knopf", type: "button", onclick: () => kalender(b, d, r, zeit, h) }, "Додати до календаря"), el("div", null, el("a", { class: "knopf", href: "kontakt.html" }, "Написати нам"), fern ? el("button", { class: "knopf", type: "button", onclick: () => frage.showModal() }, "Скасувати поїздку") : null)) : "",
      el("dl", null, zeile("Поїздка", r.titel), zeile("Дата", `${R.span(d.date, r.tage)}, ${R.tag(d.date)}`), R.lebt(b) ? null : zeile("Посадка", `${zeit}, ${h[0]}`, el("br"), h[1]), zeile("Місця", b.seats.map((s, i) => [i ? el("br") : "", `${s.n}: ${s.name}`])), zeile("Телефон", b.tel), zeile("Разом", R.eur(b.preis)), b.status === "ok" ? zeile("Залишилося сплатити", R.eur(rest)) : zeile("Завдаток після підтвердження", R.eur(r.anzahlung * b.seats.length))),
      R.lebt(b) ? "" : el("a", { class: "knopf", href: `poizdka-${r.id}.html#mistsia` }, "Обрати іншу дату"),
      R.lebt(b) ? el("p", { class: "klein" }, fern ? "Скасувати онлайн можна до трьох днів перед виїздом." : "До виїзду менше трьох днів. Щоб скасувати, зателефонуйте нам: 0171 3920061.") : "", frage);
  }
  function kalender(b, d, r, zeit, h) {
    const t = d.date.replace(/-/g, ""), esc = v => v.replace(/[\\;,]/g, "\\$&"), z = zeit.replace(":", "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bilya vikna//UK", "BEGIN:VEVENT", `UID:${b.token}@bilya-vikna.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${t}T${z}00`, `DTEND:${R.plus(d.date, r.tage - 1).replace(/-/g, "")}T210000`, `SUMMARY:${esc(r.titel)}`, `LOCATION:${esc(h[1])}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const a = el("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "poizdka.ics" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  malen(); addEventListener("storage", malen); addEventListener("hashchange", malen);
})();
