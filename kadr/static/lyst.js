/* Kontaktformular: Nachricht erscheint in der Verwaltung. */
(() => {
  "use strict";
  const { el, feld } = B, f = document.querySelector("#lyst-f"), uk = B.D.lang === "uk";
  const X = B.D.lang === "de" ? ["Worum geht es", "Ihr Name", "Telefon oder Name bei Telegram", "Nachricht", "Nachricht schreiben", "Absenden", "Bitte den Namen eintragen.", "Bitte eine Telefonnummer oder einen Namen, der mit @ beginnt.", "Bitte ein paar Worte schreiben.", "Danke, die Nachricht ist da", "Wir antworten hier: ", "Inzwischen die Fragen lesen", "@name"] : uk ? ["Про що питання", "Ваше ім’я", "Телефон або нік у Telegram", "Повідомлення", "Написати нам", "Надіслати", "Напишіть ім’я.", "Потрібен номер телефону або нік, що починається з @.", "Напишіть кілька слів.", "Дякуємо, повідомлення отримано", "Відповімо туди, де ви лишили контакт: ", "Поки що до питань", "@nik"] : ["О чём вопрос", "Ваше имя", "Телефон или ник в Telegram", "Сообщение", "Написать нам", "Отправить", "Напишите имя.", "Нужен номер телефона или ник, который начинается с @.", "Напишите пару слов.", "Спасибо, сообщение получено", "Ответим туда, где вы оставили контакт: ", "Пока посмотреть вопросы", "@nik"];
  const thema = feld(X[0], {}, { art: "select", kids: SEITE.themen.map(x => el("option", null, x)) }), name = feld(X[1], { maxlength: 60, autocomplete: "name" }), tel = feld(X[2], { maxlength: 34, autocomplete: "tel", placeholder: "+49, " + X[12] }), text = feld(X[3], { rows: 5, maxlength: 1000 }, { art: "textarea" });
  f.append(el("h2", null, X[4]), thema.wrap, el("div", { class: "paar" }, name.wrap, tel.wrap), text.wrap, el("button", { class: "knopf" }, X[5]));
  f.addEventListener("submit", e => {
    e.preventDefault(); name.set(name.wert().length > 1 ? "" : X[6]); tel.set(B.kontaktOk(tel.wert()) ? "" : X[7]); text.set(text.wert().length > 4 ? "" : X[8]);
    const falsch = [name, tel, text].find(x => x.input.hasAttribute("aria-invalid")); if (falsch) { falsch.input.focus(); return; }
    B.aendern(s => { (s.post = s.post || []).push({ id: Date.now(), thema: thema.wert(), name: name.wert(), tel: tel.wert(), text: text.wert(), made: Date.now() }); });
    const h = el("h2", { tabindex: "-1" }, X[9]); f.replaceChildren(h, el("p", null, X[10] + tel.wert() + "."), el("div", { class: "reihe-k" }, el("a", { class: "knopf leer", href: "pytannia.html" }, X[11]))); h.focus();
  });
})();
