/* Seite einer Anfrage: Stand, Angaben, Kalender, Absage. Inhalte: SEITE.stand, SEITE.zeilen, SEITE.kopf, SEITE.ics */
(() => {
  "use strict";
  const { el } = B, A = SEITE, root = document.querySelector("#antrag"), uk = B.D.lang === "uk";
  const X = B.D.lang === "de" ? { nix: "Anfrage nicht gefunden", nixt: "Vielleicht ist der Link unvollständig oder wurde auf einem anderen Gerät geöffnet.", neu: "Neue Anfrage", weg: "Anfrage absagen", frage: "Anfrage absagen?", ja: "Ja, absagen", nein: "Behalten", kal: "In den Kalender", nr: "Anfrage", hilf: "Fragen? ", hilfl: "Schreiben Sie uns", hilfe: " und nennen Sie die Nummer der Anfrage.", anders: "Anderen Tag wählen" } : uk ? { nix: "Заявку не знайдено", nixt: "Можливо, посилання неповне або відкрите на іншому пристрої.", neu: "Нова заявка", weg: "Скасувати заявку", frage: "Скасувати заявку?", ja: "Так, скасувати", nein: "Залишити", kal: "Додати до календаря", nr: "Заявка", hilf: "Питання? ", hilfl: "Напишіть нам", hilfe: " і вкажіть номер заявки.", anders: "Залишити нову заявку" } : { nix: "Заявка не найдена", nixt: "Возможно, ссылка неполная или открыта на другом устройстве.", neu: "Новая заявка", weg: "Отменить заявку", frage: "Отменить заявку?", ja: "Да, отменить", nein: "Оставить", kal: "Добавить в календарь", nr: "Заявка", hilf: "Вопросы? ", hilfl: "Напишите нам", hilfe: " и укажите номер заявки.", anders: "Выбрать другой день" };
  function malen() {
    const b = B.lesen().books.find(x => x.token === location.hash.slice(1));
    if (!b) { root.replaceChildren(el("h1", null, X.nix), el("p", null, X.nixt), el("div", { class: "reihe-k" }, el("a", { class: "knopf", href: A.form }, X.neu))); return; }
    const [titel, satz] = A.stand[b.status], lebt = b.status === "neu" || b.status === "ok"; document.title = `${titel}, ${B.D.firma}`;
    const frage = el("dialog", { "aria-labelledby": "fr" }, el("h2", { id: "fr" }, X.frage), el("p", null, A.titel(b)), el("div", { class: "reihe-k" }, el("button", { class: "knopf rot", type: "button", onclick: () => { B.aendern(s => { const x = s.books.find(y => y.id === b.id); x.status = "ab"; x.gelesen = false; }); frage.close(); malen(); } }, X.ja), el("button", { class: "knopf leer", type: "button", onclick: () => frage.close() }, X.nein)));
    root.replaceChildren(el("p", { class: "marke " + b.status }, `${X.nr} № ${b.id}`), el("h1", null, titel), el("p", { class: "lead" }, satz), A.kopf ? A.kopf(b) : "",
      el("dl", null, A.zeilen(b).filter(z => z[1]).map(([a, v]) => el("div", null, el("dt", null, a), el("dd", null, v)))),
      el("div", { class: "reihe-k" }, b.status === "ok" && b.zeit ? el("button", { class: "knopf", type: "button", onclick: () => kalender(b) }, X.kal) : null, lebt ? el("button", { class: "knopf leer", type: "button", onclick: () => frage.showModal() }, X.weg) : el("a", { class: "knopf", href: A.form }, X.anders)),
      el("p", { class: "klein" }, X.hilf, el("a", { href: "kontakt.html" }, X.hilfl), X.hilfe), frage);
  }
  function kalender(b) {
    const esc = v => v.replace(/[\\;,]/g, "\\$&"), t = b.datum.replace(/-/g, "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Termin//DE", "BEGIN:VEVENT", `UID:${b.token}@termin`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${t}T${b.zeit.replace(":", "")}00`, "DURATION:PT1H", `SUMMARY:${esc(A.titel(b))}`, `LOCATION:${esc(b.platz || "")}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
    const a = el("a", { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: "termin.ics" }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  malen(); addEventListener("storage", malen); addEventListener("hashchange", malen);
})();
