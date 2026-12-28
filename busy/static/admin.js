/* Керування: заявки, виїзди за днями, напрямки. */
(() => {
  "use strict";
  const { el, D } = B, root = document.querySelector("#admin"), tabs = document.querySelector('[role="tablist"]'), toast = document.querySelector(".toast");
  let sicht = "zayavky", uhr;
  const sag = t => { toast.textContent = t; toast.classList.add("an"); clearTimeout(uhr); uhr = setTimeout(() => toast.classList.remove("an"), 2600); };
  const knopf = (t, fn, k = "") => el("button", { type: "button", class: "k " + k, onclick: fn }, t);
  const setzen = (id, neu, text) => { B.aendern(s => Object.assign(s.books.find(b => b.id === id), neu)); malen(); sag(text); };
  function fenster(titel, inhalt, ja, fn, k = "") {
    const d = el("dialog", { "aria-label": titel }, el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); if (fn() !== false) d.close(); } }, el("h2", null, titel), inhalt, el("div", { class: "reihe-k" }, el("button", { class: "k voll " + k }, ja), knopf("Назад", () => d.close()))));
    d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal();
  }
  function rejs(b) {
    const zeit = B.feld("Час виїзду", { type: "time", value: b.zeit || "" }), platz = B.feld("Місце посадки", { value: b.platz || "", maxlength: 120 }), preis = B.feld("Ціна за всіх, з валютою", { value: b.preis || "", maxlength: 30, placeholder: "95 € або 4 500 ₴" }), bus = B.feld("Перевізник або номер автобуса", { value: b.bus || "", maxlength: 80 }, { frei: true });
    fenster(`${B.weg(b)}, ${B.datum(b.datum)}`, [zeit.wrap, platz.wrap, preis.wrap, bus.wrap], "Підтвердити", () => {
      zeit.set(zeit.input.value ? "" : "Вкажіть час."); platz.set(platz.input.value.trim() ? "" : "Вкажіть місце."); preis.set(/\d/.test(preis.input.value) ? "" : "Вкажіть ціну.");
      const x = [zeit, platz, preis].find(y => y.input.hasAttribute("aria-invalid")); if (x) { x.input.focus(); return false; }
      setzen(b.id, { status: "ok", zeit: zeit.input.value, platz: platz.input.value.trim(), preis: preis.input.value.trim(), bus: bus.input.value.trim() }, "Підтверджено");
    });
  }
  const antwort = b => `Вітаю! Місця підтверджено, заявка № ${b.id}.\n${B.weg(b)}, ${B.datum(b.datum)} о ${b.zeit}.\nПосадка: ${b.platz}.\n${b.bus ? `Автобус: ${b.bus}.\n` : ""}Їдуть: ${B.wer(b)}. Ціна за всіх: ${b.preis}, оплата водієві.`;
  const kopieren = async t => sag(await B.kopie(t) ? "Скопійовано" : "Браузер не дозволив копіювати");
  const kontakt = b => b.tel[0] === "@" ? el("a", { href: "https://t.me/" + b.tel.slice(1), rel: "noopener" }, b.tel) : el("a", { href: "tel:" + b.tel.replace(/[^\d+]/g, "") }, b.tel);
  const karte = (b, ...taten) => el("li", { class: "karte-a" }, el("div", null, el("h3", null, B.weg(b)), el("p", null, `${B.datum(b.datum)}, ${B.tag(b.datum)}${b.flex ? ", можна ± день" : ""}${b.zeit ? `, ${b.zeit}` : ""}`), el("p", { class: "klein" }, `№ ${b.id}. ${b.name}: ${B.wer(b)}${b.alter ? `, вік дітей: ${b.alter}` : ""}${b.zurueck ? `. Назад ${B.datum(b.zurueck)}` : b.hin ? ". Потрібна дорога назад" : ""}`), b.platz ? el("p", { class: "klein" }, `Посадка: ${b.platz}${b.bus ? `, ${b.bus}` : ""}`) : null, b.text ? el("p", { class: "zitat" }, b.text) : null), el("div", { class: "rechts" }, b.preis ? el("b", null, b.preis) : null, el("span", null, b.kanal, ": ", kontakt(b)), el("div", { class: "taten" }, taten)));
  const teil = (t, l, leer, fn) => el("section", null, el("h2", null, t, l.length ? el("span", { class: "zahl" }, l.length) : null), l.length ? el("ul", null, l.map(fn)) : el("p", { class: "leer" }, leer));
  const nein = b => fenster("Відмовити?", el("p", null, `${b.name}, ${B.weg(b)}. Пасажир побачить, що на цю дату не вийшло.`), "Так, відмовити", () => setzen(b.id, { status: "nein" }, "Відмову збережено"), "rot");
  const alle = () => B.lesen().books;
  const zayavky = () => { const neu = alle().filter(b => b.status === "neu").sort((a, b) => b.made - a.made), ab = alle().filter(b => b.status === "ab" && !b.gelesen); return [el("h1", null, "Заявки"), alle().some(b => b.probe) ? el("p", { class: "leer probe" }, "Перші заявки додано для прикладу. ", knopf("Прибрати приклади", () => { B.aendern(s => { s.books = s.books.filter(b => !b.probe); s.post = (s.post || []).filter(p => !p.probe); }); malen(); sag("Приклади прибрано"); }, "still")) : null, teil("Нові", neu, "Нових заявок немає.", b => karte(b, knopf("Вказати рейс і ціну", () => rejs(b), "voll"), knopf("Відмовити", () => nein(b)))), ab.length ? teil("Скасували самі", ab, "", b => karte(b, knopf("Прочитано", () => setzen(b.id, { gelesen: true }, "Готово")))) : null]; };
  function vyizdy() {
    const l = alle().filter(b => b.status === "ok" && b.datum >= B.today()).sort((a, b) => (a.datum + a.zeit).localeCompare(b.datum + b.zeit)), tage = [...new Set(l.map(b => b.datum))];
    return [el("h1", null, "Виїзди"), tage.length ? null : el("p", { class: "leer" }, "Підтверджених поїздок ще немає."), tage.map(t => { const x = l.filter(b => b.datum === t); return el("section", null, el("div", { class: "tag-k" }, el("h2", null, `${B.datum(t)}, ${B.tag(t)}`), knopf("Скопіювати список", () => kopieren([`${B.datum(t)}`, ...x.map(b => `${b.zeit} ${B.weg(b)}. ${b.name}, ${B.wer(b)}, ${b.tel}, ${b.preis}. Посадка: ${b.platz}`)].join("\n")))), el("ul", null, x.map(b => karte(b, knopf("Скопіювати відповідь", () => kopieren(antwort(b)), "voll"), knopf("Змінити", () => rejs(b)), knopf("Скасувати", () => nein(b), "still"))))); })];
  }
  const napriamky = () => [el("h1", null, "Напрямки"), el("p", { class: "leer" }, "Вимкнена країна зникає з сайту й з форми."), el("div", { class: "schalter" }, D.land.map(l => el("label", null, el("input", { type: "checkbox", checked: !B.lesen().aus.includes(l.id), onchange: e => { const an = e.target.checked; B.aendern(s => { s.aus = s.aus.filter(x => x !== l.id); if (!an) s.aus.push(l.id); }); sag(`${l.n}: ${an ? "увімкнено" : "вимкнено"}`); } }), el("span", null, l.n))))];
  const post = () => { const l = [...(B.lesen().post || [])].sort((a, b) => b.made - a.made); return [el("h1", null, "Повідомлення"), l.length ? el("ul", null, l.map(p => el("li", { class: "karte-a" }, el("div", null, el("h3", null, p.thema), el("p", { class: "klein" }, p.name), el("p", { class: "zitat" }, p.text)), el("div", { class: "rechts" }, kontakt(p), el("div", { class: "taten" }, knopf("Відповіли", () => { B.aendern(s => { s.post = s.post.filter(x => x.id !== p.id); }); malen(); sag("Прибрано"); }, "voll")))))) : el("p", { class: "leer" }, "Нових повідомлень немає.")]; };
  const T = { zayavky: ["Заявки", zayavky], post: ["Повідомлення", post], vyizdy: ["Виїзди", vyizdy], napriamky: ["Напрямки", napriamky] };
  function malen() {
    const n = alle().filter(b => b.status === "neu").length;
    tabs.replaceChildren(...Object.entries(T).map(([k, [t]]) => el("button", { type: "button", role: "tab", "aria-selected": String(k === sicht), onclick: () => { sicht = k; malen(); scrollTo(0, 0); } }, t, k === "zayavky" && n ? el("span", { class: "zahl" }, n) : k === "post" && (B.lesen().post || []).length ? el("span", { class: "zahl" }, B.lesen().post.length) : null)));
    root.replaceChildren(...T[sicht][1]().flat(3).filter(Boolean));
  }
  malen(); addEventListener("storage", malen);
})();
