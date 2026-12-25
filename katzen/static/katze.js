/* Seite eines Kätzchens: Foto, Preis, Gewicht nach Wochen, Eltern, Besuch vereinbaren. */
(() => {
  "use strict";
  const { L, W, D, el } = R, root = document.querySelector("#katze"), NS = "http://www.w3.org/2000/svg";
  const svg = (t, a, ...k) => { const n = document.createElementNS(NS, t); for (const [x, y] of Object.entries(a)) n.setAttribute(x, y); n.append(...k); return n; };
  function kurve(k) {
    const g = k.gramm || []; if (g.length < 2) return null;
    const B = 640, H = 260, l = 8, r = 74, max = Math.max(...g) * 1.08, x = i => l + i * (B - l - r) / (g.length - 1), y = v => H - 34 - v / max * (H - 64), letzte = g.length - 1;
    const d = g.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(""), s = svg("svg", { viewBox: `0 0 ${B} ${H}`, role: "img", "aria-label": L(`Gewicht von ${R.gewicht(g[0])} auf ${R.gewicht(g[letzte])}`, `Вес вырос с ${R.gewicht(g[0])} до ${R.gewicht(g[letzte])}`) });
    s.append(svg("path", { class: "flaeche", d: `${d}L${x(letzte)} ${H - 34}L${l} ${H - 34}z` }), svg("path", { class: "linie", d }), svg("circle", { cx: x(letzte), cy: y(g[letzte]), r: 7 }), svg("text", { x: x(letzte) + 14, y: y(g[letzte]) + 6, class: "wert" }, R.gewicht(g[letzte])));
    g.forEach((v, i) => { if (i % Math.ceil(g.length / 6) === 0) s.append(svg("text", { x: x(i), y: H - 8, "text-anchor": i ? "middle" : "start" }, String(i))); });
    return el("section", { class: "kurve" }, el("h2", null, L("Jede Woche auf der Waage", "Каждую неделю на весах")), s, el("p", { class: "leise" }, L("Gewicht nach Lebenswoche", "Вес по неделям жизни")));
  }
  function mal() {
    const k = R.katze(new URLSearchParams(location.search).get("id"));
    if (!k) { root.replaceChildren(el("div", { class: "innen schmal" }, el("h1", null, L("Dieses Kätzchen finden wir nicht", "Такого котёнка мы не нашли")), el("p", null, el("a", { class: "knopf", href: "index.html#kaetzchen" }, L("Alle Kätzchen", "Все котята"))))); return; }
    document.title = `${W(k.name)}, Kupferauge`;
    const zeile = (a, b) => el("div", null, el("dt", null, a), el("dd", null, b)), eltern = [[k.mutter, L("Mutter", "Мама")], [k.vater, L("Vater", "Папа")]].filter(([e]) => D.eltern[e]);
    root.replaceChildren(el("div", { class: "portrait" }, el("img", { src: R.bild(k), alt: W(k.name), width: 1400, height: 1120, fetchpriority: "high" }),
      el("div", { class: "steck" }, el("a", { class: "zurueck", href: "index.html#kaetzchen" }, L("Alle Kätzchen", "Все котята")), el("h1", null, W(k.name)), el("p", { class: "preis" }, R.eur(k.preis)), el("p", { class: "marke " + k.status }, R.status(k)),
        el("dl", null, zeile(L("Alter", "Возраст"), `${R.wochen(R.alter(k))}, ${L("geboren am", "родился")} ${R.datum(k.geboren)}`.replace("родился", k.w ? "родилась" : "родился")), zeile(L("Farbe", "Окрас"), W(k.farbe)), zeile(L("Geschlecht", "Пол"), R.art(k)), zeile(L("Umzug", "Переезд"), R.bereit(k))),
        k.status === "frei" ? el("a", { class: "knopf", href: "#besuch" }, L("Kennenlernen", "Познакомиться")) : el("a", { class: "knopf", href: "index.html#warteliste" }, L("Auf die Warteliste", "В лист ожидания")))),
      el("div", { class: "innen mehr" }, el("div", null, el("p", { class: "lead" }, W(k.text)), k.passt ? [el("h2", null, L("Passt gut zu", "Кому подойдёт")), el("p", null, W(k.passt))] : null,
        eltern.length ? [el("h2", null, L("Eltern", "Родители")), el("ul", { class: "ahnen" }, eltern.map(([e, t]) => el("li", null, el("img", { src: `${R.STATIC}${e}.webp`, alt: "", width: 900, height: 900, loading: "lazy" }), el("b", null, W(D.eltern[e].name)), el("span", null, `${t}, ${W(D.eltern[e].farbe)}`)))), eltern.length < 2 ? el("p", { class: "leise" }, L("Der Vater lebt bei einer befreundeten Züchterin. Stammbaum und Befunde zeigen wir Ihnen beim Besuch.", "Папа живёт у знакомой заводчицы. Родословную и анализы покажем при встрече.")) : null] : null), kurve(k)),
      k.status === "frei" ? besuch(k) : "");
    if (location.hash === "#besuch") document.querySelector("#besuch")?.scrollIntoView();
  }
  function besuch(k) {
    const frei = R.besuche(), tage = [...new Set(frei.map(x => x[0]))]; let tag = tage[0], zeit = null;
    const daten = el("div", { class: "wahl", role: "group", "aria-label": L("Tag", "День") }), zeiten = el("div", { class: "wahl", role: "group", "aria-label": L("Uhrzeit", "Время") }), err = el("p", { class: "err gross-e", role: "alert" });
    const malen = () => {
      daten.replaceChildren(...tage.map(t => el("button", { type: "button", "aria-pressed": String(t === tag), onclick: () => { tag = t; zeit = null; malen(); } }, el("b", null, R.day(t).toLocaleDateString(R.RU ? "ru-RU" : "de-DE", { weekday: "short" })), R.datum(t))));
      zeiten.replaceChildren(...frei.filter(x => x[0] === tag).map(([, z]) => el("button", { type: "button", "aria-pressed": String(z === zeit), onclick: () => { zeit = z; err.textContent = ""; malen(); } }, z)));
    };
    malen();
    const p = R.person(), text = R.feld(L("Wie wohnen Sie, und wer lebt noch bei Ihnen?", "Как вы живёте и кто ещё есть дома?"), { rows: 4, maxlength: 600 }, { art: "textarea", frei: true });
    return el("section", { class: "besuch", id: "besuch" }, el("div", { class: "innen" }, el("div", null, el("h2", null, L(`${W(k.name)} kennenlernen`, `Познакомиться: ${W(k.name)}`)), el("p", { class: "lead" }, L("Besuche gehen samstags und sonntags. Wer weit weg wohnt, bekommt zur gleichen Zeit einen Videoanruf.", "Приезжать можно по субботам и воскресеньям. Если живёте далеко, в это же время созвонимся по видео.")), el("h3", null, L("Tag", "День")), daten, el("h3", null, L("Uhrzeit", "Время")), zeiten),
      el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); if (!zeit) { err.textContent = L("Bitte wählen Sie eine Uhrzeit.", "Выберите, пожалуйста, время."); zeiten.querySelector("button")?.focus(); return; } if (!R.pruefe(p)) return;
        try { const t = R.aendern(s => { const x = s.katzen.find(c => c.id === k.id); if (!x || x.status !== "frei") throw Error(L("Dieses Kätzchen wurde gerade reserviert.", "Этого котёнка только что забронировали.")); if (!R.besuche().some(b => b[0] === tag && b[1] === zeit)) throw Error(L("Diese Zeit ist gerade vergeben. Bitte eine andere wählen.", "Это время только что заняли. Выберите другое.")); const t = R.token(); s.anfragen.push({ id: R.nr(s.anfragen), token: t, katze: k.id, name: p.name.v, tel: p.tel.v, email: "", tag, zeit, text: text.v, status: "neu", made: Date.now(), sprache: R.RU ? "ru" : "de" }); return t; }); location.href = "anfrage.html#" + t; } catch (x) { err.textContent = x.message; } } },
        text.wrap, p.name.wrap, p.tel.wrap, err, el("button", { class: "knopf", type: "submit" }, L("Besuch anfragen", "Отправить заявку")), el("p", { class: "leise" }, L("Der Besuch verpflichtet zu nichts. Wir bestätigen die Zeit und schicken die Adresse. ", "Визит ни к чему не обязывает. Мы подтвердим время и пришлём адрес. "), el("a", { href: "datenschutz.html" }, L("Datenschutz", "Защита данных"))))));
  }
  mal(); addEventListener("storage", e => { if (!document.activeElement || !document.activeElement.closest("form")) mal(); });
})();
