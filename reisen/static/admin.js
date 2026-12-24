/* Керування: заявки, виїзди зі списком пасажирів, дати й ціни. */
(() => {
  "use strict";
  const { D, el } = R, root = document.querySelector("#admin"), tabs = document.querySelector('[role="tablist"]'), toast = document.querySelector(".toast");
  let sicht = location.hash.slice(1) || "zayavky", dep = null, uhr;
  const sag = t => { toast.textContent = t; toast.classList.add("an"); clearTimeout(uhr); uhr = setTimeout(() => toast.classList.remove("an"), 2600); };
  const tun = (fn, text) => { try { R.aendern(fn); malen(); if (text) sag(text); return true; } catch (e) { sag(e.message); return false; } };
  const knopf = (t, fn, k = "") => el("button", { type: "button", class: "k " + k, onclick: fn }, t);
  const buch = (s, id) => s.books.find(b => b.id === id), fahrt = id => R.lesen().deps.find(d => d.id === id);
  const rest = b => b.preis - b.bezahlt, tel = b => el("a", { href: "tel:" + b.tel.replace(/[^\d+]/g, "") }, b.tel);
  const kopf = d => { const r = R.reise(d.reise); return `${r.titel}, ${R.span(d.date, r.tage)}`; };
  const plaetze = b => b.seats.map(s => s.n).join(", ");
  const stand = b => b.status === "neu" ? "не підтверджено" : rest(b) <= 0 ? "сплачено" : b.bezahlt ? `ще ${R.eur(rest(b))}` : "без завдатку";

  /* ---------- Вікно з питанням або формою ---------- */
  function fenster(titel, inhalt, ja, fn, k = "") {
    const err = el("p", { class: "err", role: "alert" });
    const d = el("dialog", { "aria-label": titel }, el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); err.textContent = ""; try { if (fn() !== false) d.close(); } catch (x) { err.textContent = x.message; } } }, el("h2", null, titel), inhalt, err, el("div", { class: "reihe-k" }, el("button", { class: "k voll " + k }, ja), knopf("Назад", () => d.close()))));
    d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); return d;
  }
  const setzen = (id, status, text) => tun(s => { const b = buch(s, id); b.status = status; b.neu = false; }, text);
  const absagen = b => fenster(b.status === "neu" ? "Відхилити заявку?" : "Скасувати бронювання?", el("p", null, `${b.name}, місця ${plaetze(b)}. Місця одразу стануть вільними на сайті.`), "Так", () => setzen(b.id, b.status === "neu" ? "nein" : "ab", "Місця звільнено"), "rot");
  const geld = b => {
    const f = R.feld("Отримано разом, €", { inputmode: "decimal", value: String((b.bezahlt || R.reise(fahrt(b.dep).reise).anzahlung * b.seats.length) / 100).replace(".", ",") });
    fenster("Оплата: " + b.name, [el("p", null, `Разом ${R.eur(b.preis)}, уже отримано ${R.eur(b.bezahlt)}.`), f.wrap, knopf("Усе сплачено", () => { f.input.value = String(b.preis / 100).replace(".", ","); f.set(""); })], "Зберегти", () => {
      const v = f.input.value.trim().replace(",", "."); if (!/^\d+(\.\d{1,2})?$/.test(v) || Math.round(v * 100) > b.preis) return f.fail(`Введіть суму від 0 до ${b.preis / 100}.`);
      tun(s => { buch(s, b.id).bezahlt = Math.round(v * 100); }, "Оплату записано");
    });
  };

  /* ---------- Заявки ---------- */
  function karte(b, ...taten) {
    const d = fahrt(b.dep), r = R.reise(d.reise);
    return el("li", { class: "karte-a" }, el("div", null, el("h3", null, b.name), el("p", null, kopf(d)), el("p", { class: "klein" }, `${R.plaetze(b.seats.length)}: ${b.seats.map(s => `${s.n} ${s.name}`).join(", ")}`), el("p", { class: "klein" }, `Посадка ${r.halte[b.halt]}, ${D.halte[b.halt][0]}. Звідки: ${b.von}.`), b.text ? el("p", { class: "zitat" }, b.text) : null), el("div", { class: "rechts" }, el("b", null, R.eur(b.preis)), tel(b), el("div", { class: "taten" }, taten)));
  }
  function zayavky() {
    const a = R.lesen().books.filter(b => fahrt(b.dep)), neu = a.filter(b => b.status === "neu").sort((x, y) => y.made - x.made), weg = a.filter(b => b.status === "ab" && b.neu), offen = a.filter(b => b.status === "ok" && !b.bezahlt);
    const teil = (t, l, leer, fn) => el("section", null, el("h2", null, t, l.length ? el("span", { class: "zahl" }, l.length) : null), l.length ? el("ul", null, l.map(fn)) : el("p", { class: "leer" }, leer));
    return [el("h1", null, "Заявки"), teil("Нові", neu, "Нових заявок немає.", b => karte(b, knopf("Підтвердити", () => setzen(b.id, "ok", "Підтверджено"), "voll"), knopf("Відхилити", () => absagen(b)))),
      weg.length ? teil("Скасували самі", weg, "", b => karte(b, knopf("Прочитано", () => tun(s => { buch(s, b.id).neu = false; })))) : null,
      teil("Чекаємо на завдаток", offen, "Усі завдатки отримано.", b => karte(b, knopf("Записати оплату", () => geld(b), "voll"), knopf("До виїзду", () => { dep = b.dep; gehe("vyizdy"); })))];
  }

  /* ---------- Виїзди ---------- */
  const gaeste = d => R.lesen().books.filter(b => b.dep === d.id && R.lebt(b));
  function listeText(d) {
    const r = R.reise(d.reise), l = gaeste(d).filter(b => b.status === "ok");
    return [kopf(d), ...Object.entries(r.halte).flatMap(([k, t]) => { const x = l.filter(b => b.halt === k); return x.length ? ["", `${t} ${D.halte[k][0]}, ${D.halte[k][1]}`, ...x.map(b => `${b.seats.map(s => `${s.n} ${s.name}`).join(", ")}, тел. ${b.tel}, ${stand(b)}`)] : []; })].join("\n");
  }
  async function kopieren(d) { try { await navigator.clipboard.writeText(listeText(d)); sag("Список скопійовано"); } catch { sag("Браузер не дозволив копіювати. Скористайтеся друком."); } }
  function tabelle(d) {
    const z = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const rows = gaeste(d).flatMap(b => b.seats.map(s => [s.n, s.name, D.halte[b.halt][0], b.tel, b.email, b.status === "ok" ? "так" : "ні", b.id])).sort((a, b) => a[0] - b[0]);
    const a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + [["Місце", "Ім’я", "Посадка", "Телефон", "E-Mail", "Підтверджено", "Заявка"], ...rows].map(x => x.map(z).join(";")).join("\r\n")], { type: "text/csv" })), download: `${d.reise}-${d.date}.csv` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function dazu(d, vorab) {
    const r = R.reise(d.reise); let wahl = vorab ? [vorab] : [];
    const name = R.feld("Ім’я та прізвище", { maxlength: 80 }), t = R.feld("Телефон", { type: "tel", maxlength: 25 }), halt = R.feld("Посадка", {}, { art: "select", kids: Object.entries(r.halte).map(([k, u]) => el("option", { value: k }, `${u} ${D.halte[k][0]}`)) }), von = R.feld("Звідки", {}, { art: "select", kids: ["Telegram", "телефон", "особисто"].map(x => el("option", null, x)) });
    const p = el("div"), mal = () => p.replaceChildren(R.plan(d, { gewaehlt: wahl, klick: n => { wahl = wahl.includes(n) ? wahl.filter(x => x !== n) : [...wahl, n].sort((a, b) => a - b); mal(); } })); mal();
    fenster("Записати пасажира", [el("p", { class: "klein" }, kopf(d)), p, name.wrap, t.wrap, halt.wrap, von.wrap], "Записати", () => {
      if (!wahl.length) throw Error("Оберіть місце на схемі."); if (name.input.value.trim().length < 2) return name.fail("Напишіть ім’я."); if (!R.telOk(t.input.value.trim())) return t.fail("Напишіть номер телефону.");
      const n = name.input.value.trim(); R.buchen({ dep: d.id, seats: wahl.map((s, i) => ({ n: s, name: i ? `${n} +${i}` : n })), halt: halt.input.value, name: n, tel: t.input.value.trim(), von: von.input.value, status: "ok" }); malen(); sag("Записано");
    }).classList.add("breit");
  }
  function umsetzen(b, alt, d) {
    let ziel = null; const p = el("div"), mal = () => p.replaceChildren(R.plan(d, { gewaehlt: ziel ? [ziel] : [], klick: n => { ziel = n; mal(); } })); mal();
    fenster(`Пересадити з місця ${alt}`, [el("p", null, "Оберіть вільне місце."), p], "Пересадити", () => { if (!ziel) throw Error("Оберіть місце на схемі."); return tun(s => { if (R.belegt(d).has(ziel)) throw Error("Це місце вже зайняте."); const x = buch(s, b.id); x.seats.find(y => y.n === alt).n = ziel; x.seats.sort((a, c) => a.n - c.n); }, "Місце змінено"); });
  }
  function vyizdy() {
    const l = R.fahrten(); if (!l.length) return [el("h1", null, "Виїзди"), el("p", { class: "leer" }, "Дат ще немає. Додайте першу в розділі «Дати і ціни».")];
    const d = l.find(x => x.id === dep) || l[0]; dep = d.id;
    const r = R.reise(d.reise), g = gaeste(d), n = D.busse[d.bus].platz, summe = g.filter(b => b.status === "ok");
    const liste = el("nav", { class: "abfahrten", "aria-label": "Виїзди" }, l.map(x => { const f = R.frei(x), m = D.busse[x.bus].platz; return el("button", { type: "button", "aria-current": x === d ? "true" : null, onclick: () => { dep = x.id; malen(); if (innerWidth < 1000) document.querySelector(".blatt").scrollIntoView(); } }, el("span", null, el("b", null, R.reise(x.reise).name), el("small", null, R.span(x.date, R.reise(x.reise).tage) + (x.zu ? ", закрито" : ""))), el("i", null, `${m - f} з ${m}`)); }));
    const halte = Object.entries(r.halte).map(([k, t]) => { const x = g.filter(b => b.halt === k); return x.length ? el("section", { class: "halt" }, el("h3", null, el("b", null, t), " " + D.halte[k][0], el("small", null, R.wort(x.reduce((a, b) => a + b.seats.length, 0), "сідає ", "сідають ", "сідають ") + x.reduce((a, b) => a + b.seats.length, 0))), el("ul", null, x.map(b => el("li", { class: b.status === "neu" ? "offen" : null },
      el("div", { class: "wer" }, b.seats.map(s => el("span", null, el("button", { type: "button", class: "nr", title: "Пересадити", "aria-label": `Місце ${s.n}, ${s.name}, пересадити`, onclick: () => umsetzen(b, s.n, d) }, s.n), s.name)), b.text ? el("p", { class: "zitat" }, b.text) : null), tel(b), el("span", { class: "stand" + (b.status === "ok" && rest(b) <= 0 ? " gut" : b.bezahlt ? "" : " fehlt") }, stand(b)),
      el("div", { class: "taten" }, b.status === "neu" ? knopf("Підтвердити", () => setzen(b.id, "ok", "Підтверджено"), "voll") : knopf("Оплата", () => geld(b)), knopf(b.status === "neu" ? "Відхилити" : "Скасувати", () => absagen(b), "still")))))) : null; });
    return [el("h1", null, "Виїзди"), el("div", { class: "teilung" }, liste, el("article", { class: "blatt" }, el("div", { class: "blatt-k" }, el("div", null, el("h2", null, r.titel), el("p", null, `${R.span(d.date, r.tage)}, ${R.tag(d.date)}. ${D.busse[d.bus].name}.`)), el("div", { class: "taten" }, d.zu || !R.frei(d) ? null : knopf("Записати пасажира", () => dazu(d), "voll"), knopf("Скопіювати список", () => kopieren(d)), knopf("Друк", () => print()), knopf("Таблиця", () => tabelle(d)))),
      el("p", { class: "geldzeile" }, `Зайнято ${n - R.frei(d)} з ${n}. Отримано ${R.eur(summe.reduce((a, b) => a + b.bezahlt, 0))} з ${R.eur(summe.reduce((a, b) => a + b.preis, 0))}.`),
      el("div", { class: "blatt-t" }, el("div", { class: "plan" }, R.plan(d, { namen: true, klick: (s, wer) => { if (wer) geldOderFrage(wer.b); else if (!d.zu) dazu(d, s); } })), el("div", null, g.length ? halte : el("p", { class: "leer" }, "Ще ніхто не записаний.")))))];
  }
  const geldOderFrage = b => { const f = b.status === "neu"; fenster(b.name, [el("p", null, `Місця ${plaetze(b)}, ${D.halte[b.halt][0]}.`), el("p", null, tel(b)), el("p", null, `Разом ${R.eur(b.preis)}, ${stand(b)}.`)], f ? "Підтвердити" : "Записати оплату", () => { if (f) setzen(b.id, "ok", "Підтверджено"); else setTimeout(() => geld(b)); }); };

  /* ---------- Дати і ціни ---------- */
  function daty() {
    return [el("h1", null, "Дати і ціни"), el("p", { class: "leer" }, "Нова ціна діє для наступних заявок. Уже записані пасажири платять стару."), el("ul", { class: "touren" }, D.reisen.map(r => el("li", null, el("div", { class: "tour-k" }, el("h2", null, r.titel), el("p", null, el("b", null, R.eur(R.preis(r))), " з людини"), knopf("Змінити ціну", () => preis(r))),
      el("ul", { class: "daten-a" }, R.fahrten(r.id).map(d => { const g = gaeste(d).length; return el("li", null, el("b", null, R.span(d.date, r.tage)), el("span", null, `${D.busse[d.bus].name}, вільно ${R.frei(d)}`), el("div", { class: "taten" }, knopf(d.zu ? "Відкрити бронювання" : "Закрити бронювання", () => tun(s => { const x = s.deps.find(y => y.id === d.id); x.zu = !x.zu; }, d.zu ? "Бронювання відкрито" : "Бронювання закрито")), g ? null : knopf("Видалити", () => fenster("Видалити дату?", el("p", null, kopf(d)), "Видалити", () => tun(s => { s.deps = s.deps.filter(y => y.id !== d.id); s.books = s.books.filter(b => b.dep !== d.id); }, "Дату видалено"), "rot"), "still"))); })), knopf("Додати дату", () => neueDat(r)))))];
  }
  function preis(r) {
    const f = R.feld("Ціна з людини, €", { inputmode: "decimal", value: String(R.preis(r) / 100).replace(".", ",") });
    fenster(r.titel, f.wrap, "Зберегти", () => { const v = f.input.value.trim().replace(",", "."); if (!/^\d+(\.\d{1,2})?$/.test(v) || v < 1 || v > 9999) return f.fail("Введіть ціну, наприклад 65."); tun(s => { s.preise[r.id] = Math.round(v * 100); }, "Ціну змінено"); });
  }
  function neueDat(r) {
    const f = R.feld("Дата виїзду", { type: "date", min: R.plus(R.today(), 1), max: R.plus(R.today(), 730) }), b = R.feld("Автобус", {}, { art: "select", kids: Object.entries(D.busse).map(([k, x]) => el("option", { value: k }, x.name)) }); b.input.value = r.bus;
    fenster("Нова дата: " + r.titel, [f.wrap, b.wrap], "Додати", () => { const v = f.input.value; if (!v || v <= R.today() || v > R.plus(R.today(), 730)) return f.fail("Оберіть дату в майбутньому."); if (R.fahrten(r.id).some(d => d.date === v)) return f.fail("Ця дата вже є."); tun(s => { s.deps.push({ id: `${r.id}-${Date.now().toString(36)}`, reise: r.id, date: v, bus: b.input.value, zu: false }); }, "Дату додано"); });
  }

  const SICHT = { zayavky: ["Заявки", zayavky], vyizdy: ["Виїзди", vyizdy], daty: ["Дати і ціни", daty] };
  function gehe(k) { sicht = k; history.replaceState(null, "", "#" + k); malen(); scrollTo(0, 0); }
  function malen() {
    if (!SICHT[sicht]) sicht = "zayavky";
    const neu = R.lesen().books.filter(b => fahrt(b.dep) && (b.status === "neu" || b.status === "ab" && b.neu)).length;
    const merk = document.activeElement && tabs.contains(document.activeElement);
    tabs.replaceChildren(...Object.entries(SICHT).map(([k, [t]]) => el("button", { type: "button", role: "tab", "aria-selected": String(k === sicht), onclick: () => gehe(k) }, t, k === "zayavky" && neu ? el("span", { class: "zahl" }, neu) : null)));
    if (merk) tabs.querySelector('[aria-selected="true"]').focus();
    root.replaceChildren(...SICHT[sicht][1]().filter(Boolean)); root.className = "innen s-" + sicht;
  }
  malen(); addEventListener("storage", () => { if (!document.querySelector("dialog[open]")) malen(); });
})();
