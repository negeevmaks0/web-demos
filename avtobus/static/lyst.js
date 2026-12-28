/* Повідомлення з контактів: видно в керуванні. */
(() => {
  "use strict";
  const { el, feld } = B, f = document.querySelector("#lyst-f"), L = ["Питання про рейс", "Зміни в заявці", "Багаж", "Діти чи тварини", "Інше"];
  const thema = feld("Про що питання", {}, { art: "select", kids: L.map(x => el("option", null, x)) }), name = feld("Ваше ім’я", { maxlength: 60, autocomplete: "name" }), tel = feld("Телефон або нік у Telegram", { maxlength: 34, autocomplete: "tel", placeholder: "+380 або @nik" }), text = feld("Повідомлення", { rows: 5, maxlength: 1000 }, { art: "textarea" });
  f.append(el("h2", null, "Написати нам"), thema.wrap, el("div", { class: "paar" }, name.wrap, tel.wrap), text.wrap, el("button", { class: "knopf" }, "Надіслати"));
  f.addEventListener("submit", e => {
    e.preventDefault(); const v = x => x.input.value.trim();
    name.set(v(name).length > 1 ? "" : "Напишіть ім’я."); tel.set(B.kontaktOk(v(tel)) ? "" : "Потрібен номер телефону або нік, що починається з @."); text.set(v(text).length > 4 ? "" : "Напишіть кілька слів.");
    const falsch = [name, tel, text].find(x => x.input.hasAttribute("aria-invalid")); if (falsch) { falsch.input.focus(); return; }
    B.aendern(s => { (s.post = s.post || []).push({ id: Date.now(), thema: v(thema), name: v(name), tel: v(tel), text: v(text), made: Date.now() }); });
    const h = el("h2", { tabindex: "-1" }, "Дякуємо, повідомлення отримано"); f.replaceChildren(h, el("p", null, "Відповімо туди, де ви лишили контакт: " + v(tel) + "."), el("div", { class: "reihe-k" }, el("a", { class: "knopf leer", href: "pytannia.html" }, "Поки що до питань"))); h.focus();
  });
})();
