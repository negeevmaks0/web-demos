/* Verwaltung: Anfragen, bestätigte Termine, Nachrichten, eigene Reiter aus SEITE.reiter(H). */
(() => {
  "use strict";
  const { el } = B, A = SEITE, root = document.querySelector("#admin"), tabs = document.querySelector('[role="tablist"]'), toast = document.querySelector(".toast"), uk = B.D.lang === "uk";
  const X = uk ? { a: "Заявки", neu: "Нові", keine: "Нових заявок немає.", ab: "Скасували самі", gel: "Прочитано", nein: "Відмовити", neinf: "Відмовити?", neinj: "Так, відмовити", neint: "людина побачить, що цього разу не вийшло.", nok: "Відмову збережено", zur: "Назад", ok: "Підтвердити", okt: "Підтверджено", kop: "Скопіювати відповідь", kopt: "Скопійовано", kopn: "Браузер не дозволив копіювати", aend: "Змінити", weg: "Скасувати", post: "Повідомлення", postl: "Нових повідомлень немає.", beant: "Відповіли", fort: "Прибрано", bsp: "Перші заявки додано для прикладу.", bspk: "Прибрати приклади", bspt: "Приклади прибрано", offen: "Вкажіть, що потрібно." } : { a: "Заявки", neu: "Новые", keine: "Новых заявок нет.", ab: "Отменили сами", gel: "Прочитано", nein: "Отказать", neinf: "Отказать?", neinj: "Да, отказать", neint: "человек увидит, что в этот день не получится.", nok: "Отказ сохранён", zur: "Назад", ok: "Подтвердить", okt: "Подтверждено", kop: "Скопировать ответ", kopt: "Скопировано", kopn: "Браузер не разрешил копировать", aend: "Изменить", weg: "Отменить", post: "Сообщения", postl: "Новых сообщений нет.", beant: "Ответили", fort: "Убрано", bsp: "Первые заявки добавлены для примера.", bspk: "Убрать примеры", bspt: "Примеры убраны", offen: "Заполните это поле." };
  let sicht = "a", uhr;
  const sag = t => { toast.textContent = t; toast.classList.add("an"); clearTimeout(uhr); uhr = setTimeout(() => toast.classList.remove("an"), 2600); };
  const knopf = (t, fn, k = "") => el("button", { type: "button", class: "k " + k, onclick: fn }, t);
  const setzen = (id, neu, text) => { B.aendern(s => Object.assign(s.books.find(b => b.id === id), neu)); malen(); sag(text); };
  const kopieren = async t => sag(await B.kopie(t) ? X.kopt : X.kopn);
  function fenster(titel, inhalt, ja, fn, k = "") {
    const d = el("dialog", { "aria-label": titel }, el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); if (fn() !== false) d.close(); } }, el("h2", null, titel), inhalt, el("div", { class: "reihe-k" }, el("button", { class: "k voll " + k }, ja), knopf(X.zur, () => d.close()))));
    d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal();
  }
  /* SEITE.felder(b) = [[schlüssel, titel, attribute, frei]] */
  function ja(b) {
    const f = A.felder(b).map(([k, t, a, frei]) => [k, B.feld(t, { ...a, value: b[k] || a.value || "" }, { frei }), frei]);
    fenster(A.titel(b), f.map(x => x[1].wrap), X.ok, () => {
      f.forEach(([, x, frei]) => x.set(frei || x.wert() ? "" : X.offen)); const y = f.find(x => x[1].input.hasAttribute("aria-invalid")); if (y) { y[1].input.focus(); return false; }
      setzen(b.id, { status: "ok", ...Object.fromEntries(f.map(([k, x]) => [k, x.wert()])) }, X.okt);
    });
  }
  const nein = b => fenster(X.neinf, el("p", null, `${b.name}: ${X.neint}`), X.neinj, () => setzen(b.id, { status: "nein" }, X.nok), "rot");
  const kontakt = b => b.tel[0] === "@" ? el("a", { href: "https://t.me/" + b.tel.slice(1), rel: "noopener" }, b.tel) : el("a", { href: "tel:" + b.tel.replace(/[^\d+]/g, "") }, b.tel);
  const karte = (b, ...taten) => el("li", { class: "karte-a" }, el("div", null, el("h3", null, A.titel(b)), A.kurz(b).filter(Boolean).map(t => el("p", { class: "klein" }, t)), b.text ? el("p", { class: "zitat" }, b.text) : null), el("div", { class: "rechts" }, el("b", null, b.name), el("span", null, b.kanal ? b.kanal + ": " : "", kontakt(b)), el("div", { class: "taten" }, taten.filter(Boolean))));
  const teil = (t, l, leer, fn) => el("section", null, el("h2", null, t, l.length ? el("span", { class: "zahl" }, l.length) : null), l.length ? el("ul", null, l.map(fn)) : el("p", { class: "leer" }, leer));
  const alle = () => B.lesen().books, neue = () => alle().filter(b => b.status === "neu"), post = () => B.lesen().post || [];
  const okKarte = b => karte(b, knopf(X.kop, () => kopieren(A.antwort(b)), "voll"), knopf(X.aend, () => ja(b)), knopf(X.weg, () => nein(b), "still"));
  const anfragen = () => { const ab = alle().filter(b => b.status === "ab" && !b.gelesen); return [el("h1", null, X.a), [...alle(), ...post()].some(b => b.probe) ? el("p", { class: "leer probe" }, X.bsp, knopf(X.bspk, () => { B.aendern(s => { s.books = s.books.filter(b => !b.probe); s.post = s.post.filter(p => !p.probe); }); malen(); sag(X.bspt); }, "still")) : null, teil(X.neu, neue().sort((a, b) => b.made - a.made), X.keine, b => karte(b, knopf(X.ok, () => ja(b), "voll"), A.mehr ? A.mehr(b, HILFE) : null, knopf(X.nein, () => nein(b)))), ab.length ? teil(X.ab, ab, "", b => karte(b, knopf(X.gel, () => setzen(b.id, { gelesen: true }, X.gel)))) : null]; };
  const briefe = () => [el("h1", null, X.post), post().length ? el("ul", null, [...post()].sort((a, b) => b.made - a.made).map(p => el("li", { class: "karte-a" }, el("div", null, el("h3", null, p.thema), el("p", { class: "klein" }, p.name), el("p", { class: "zitat" }, p.text)), el("div", { class: "rechts" }, kontakt(p), el("div", { class: "taten" }, knopf(X.beant, () => { B.aendern(s => { s.post = s.post.filter(x => x.id !== p.id); }); malen(); sag(X.fort); }, "voll")))))) : el("p", { class: "leer" }, X.postl)];
  const HILFE = { alle, okKarte, teil, sag, knopf, kopieren, malen: () => malen() }, T = { a: [X.a, anfragen, () => neue().length], p: [X.post, briefe, () => post().length], ...A.reiter(HILFE) };
  function malen() {
    tabs.replaceChildren(...Object.entries(T).map(([k, [t, , n]]) => el("button", { type: "button", role: "tab", "aria-selected": String(k === sicht), onclick: () => { sicht = k; malen(); scrollTo(0, 0); } }, t, n && n() ? el("span", { class: "zahl" }, n()) : null)));
    root.replaceChildren(...T[sicht][1]().flat(3).filter(Boolean));
  }
  malen(); addEventListener("storage", malen);
})();
