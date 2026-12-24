/* Сторінка поїздки: дата, місця на схемі, імена, заявка. */
(() => {
  "use strict";
  const { el } = R, root = document.querySelector("#mistsia"), r = R.reise(root.dataset.fuer), q = new URLSearchParams(location.search);
  document.querySelectorAll("[data-preis]").forEach(n => { n.textContent = R.eur(R.preis(r)); });
  let dep = null, wahl = [], namen = {};
  const offen = d => !d.zu && R.frei(d) > 0;
  const daten = el("div", { class: "daten", role: "group", "aria-label": "Дата" }), karte = el("div", { class: "karte" }), leute = el("div", { class: "leute" }), hinweis = el("p", { class: "hinweis", role: "status" });
  const halt = R.feld("Де сідаєте", {}, { art: "select", kids: Object.entries(r.halte).map(([k, t]) => el("option", { value: k }, `${t} ${R.D.halte[k][0]}, ${R.D.halte[k][1]}`)) });
  const name = R.feld("Ваше ім’я та прізвище", { autocomplete: "name", maxlength: 80, required: true }), tel = R.feld("Телефон", { type: "tel", autocomplete: "tel", maxlength: 25, required: true });
  const email = R.feld("E-Mail", { type: "email", autocomplete: "email", maxlength: 120 }, { frei: true }), text = R.feld("Повідомлення", { rows: 3, maxlength: 500 }, { frei: true, art: "textarea" });
  const summe = el("p", { class: "summe" }), was = el("p", { class: "was" }), err = el("p", { class: "err gross", role: "alert", tabindex: "-1" });
  const form = el("form", { novalidate: true, onsubmit: senden }, el("h3", null, "3. Ваші дані"), leute, name.wrap, tel.wrap, email.wrap, halt.wrap, text.wrap,
    el("div", { class: "kasse", "aria-live": "polite" }, was, summe), err, el("button", { class: "knopf", type: "submit" }, "Надіслати заявку"),
    el("p", { class: "klein" }, `Заявка безкоштовна. Ми передзвонимо й підтвердимо місця, потім чекаємо на завдаток ${R.eur(r.anzahlung)} з людини. `, el("a", { href: "datenschutz.html" }, "Що відбувається з даними")));
  root.querySelector(".buchung").replaceChildren(el("div", { class: "links" }, el("h3", null, "1. Дата"), daten, el("h3", null, "2. Місця"), hinweis, karte, R.legende()), form);

  function malen(fokus) {
    const l = R.fahrten(r.id);
    if (!dep || !l.some(d => d.id === dep.id)) dep = l.find(d => d.id === q.get("d")) || l.find(offen) || l[0];
    if (!dep) { root.querySelector(".buchung").replaceChildren(el("p", null, "Нової дати ще немає. ", el("a", { href: "kontakt.html" }, "Напишіть нам"), ", і ми повідомимо, коли вона з’явиться.")); return; }
    dep = l.find(d => d.id === dep.id);
    const weg = R.belegt(dep); wahl = wahl.filter(n => !weg.has(n)); if (!offen(dep)) wahl = [];
    daten.replaceChildren(...l.map(d => el("button", { type: "button", "aria-pressed": String(d === dep), onclick: () => { dep = d; wahl = []; malen(); } }, el("b", null, R.span(d.date, r.tage)), el("small", null, offen(d) ? `вільно ${R.plaetze(R.frei(d))}` : "місць немає"))));
    karte.replaceChildren(R.plan(dep, { gewaehlt: wahl, lese: dep.zu, klick: n => { wahl = wahl.includes(n) ? wahl.filter(x => x !== n) : [...wahl, n].sort((a, b) => a - b); malen(n); } }));
    hinweis.textContent = !offen(dep) ? "На цю дату місць уже немає. Оберіть іншу або напишіть нам: іноді місце звільняється." : wahl.length ? `Обрано: ${wahl.join(", ")}` : "Торкніться вільного місця. Можна обрати кілька.";
    const mehr = wahl.slice(1);
    leute.querySelectorAll("input").forEach(i => { namen[i.dataset.n] = i.value; });
    leute.replaceChildren(...mehr.map(n => { const f = R.feld(`Хто їде на місці ${n}`, { "data-n": n, maxlength: 80, value: namen[n] || "", autocomplete: "off" }); f.wrap.feld = f; return f.wrap; }));
    was.textContent = wahl.length ? `${r.name}, ${R.span(dep.date, r.tage)}, ${R.plaetze(wahl.length)}` : `${r.name}, ${R.span(dep.date, r.tage)}, місце ще не обрано`;
    summe.textContent = R.eur(R.preis(r) * Math.max(1, wahl.length));
    err.textContent = "";
    if (typeof fokus === "number") { const b = karte.querySelector(`[data-n="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
  }

  function senden(e) {
    e.preventDefault();
    if (!wahl.length) { err.textContent = offen(dep) ? "Спершу оберіть місце на схемі." : "На цю дату місць немає. Оберіть, будь ласка, іншу."; const b = karte.querySelector("button:not(:disabled)"); (b || err).focus(); return; }
    for (const w of leute.children) if (!w.feld.input.value.trim()) return w.feld.fail("Напишіть, будь ласка, ім’я.");
    if (name.input.value.trim().length < 2) return name.fail("Напишіть, будь ласка, ваше ім’я.");
    if (!R.telOk(tel.input.value.trim())) return tel.fail("Напишіть, будь ласка, номер, наприклад 0171 3920061.");
    if (email.input.value.trim() && !email.input.checkValidity()) return email.fail("Перевірте, будь ласка, адресу.");
    const wer = name.input.value.trim(), andere = Object.fromEntries([...leute.children].map(w => [w.feld.input.dataset.n, w.feld.input.value.trim()]));
    try {
      const t = R.buchen({ dep: dep.id, seats: wahl.map((n, i) => ({ n, name: i ? andere[n] : wer })), halt: halt.input.value, name: wer, tel: tel.input.value.trim(), email: email.input.value.trim(), text: text.input.value.trim() });
      location.href = "zayavka.html#" + t;
    } catch (x) { malen(); err.textContent = x.message; err.focus(); }
  }
  const m = +q.get("m");
  malen();
  if (m && dep && offen(dep) && !R.belegt(dep).has(m) && m <= R.D.busse[dep.bus].platz) { wahl = [m]; malen(); }
  addEventListener("storage", () => malen());
  addEventListener("pageshow", e => { if (e.persisted) { wahl = []; malen(); } });
})();
