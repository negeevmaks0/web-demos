/* Seite eines Tieres: Foto, Steckbrief, Verträglichkeit, Selbstauskunft mit Besuchszeit. */
(() => {
  "use strict";
  const { L, W, el } = R, root = document.querySelector("#tier");
  function mal() {
    const k = R.tier(new URLSearchParams(location.search).get("id"));
    if (!k) { root.replaceChildren(el("div", { class: "innen schmal" }, el("h1", null, L("Dieses Tier finden wir nicht", "Такого животного мы не нашли")), el("p", null, L("Vielleicht hat es schon ein Zuhause.", "Возможно, оно уже нашло дом.")), el("a", { class: "knopf", href: "tiere.html" }, L("Alle Tiere", "Все животные")))); return; }
    document.title = `${W(k.name)}, Tierheim Lindenhof`;
    const z = (a, b) => el("div", null, el("dt", null, a), el("dd", null, b)), ds = R.tage(k.seit), ich = k.id === "fee";
    root.replaceChildren(el("div", { class: "portrait" }, el("img", { src: R.bild(k), alt: W(k.name), width: 1400, height: 1120, fetchpriority: "high" }),
      el("div", { class: "steck" }, el("a", { class: "zurueck", href: "tiere.html" }, L("Alle Tiere", "Все животные")), el("h1", null, W(k.name)), el("p", { class: "marke " + k.status }, k.status === "sucht" ? L(`wartet seit ${R.warten(ds)}`, `ждёт уже ${R.warten(ds)}`) : R.status(k)),
        el("dl", null, z(L("Art", "Вид"), W(k.rasse)), z(L("Alter", "Возраст"), R.jahre(k.jahre)), ich ? null : z(L("Geschlecht", "Пол"), k.w ? L("weiblich", "девочка") : L("männlich", "мальчик")), z(L("Größe", "Размер"), W(k.groesse)), z(L("Schutzgebühr", "Взнос"), R.eur(k.preis))),
        el("p", { class: "reihe-k" }, k.status === "sucht" ? el("a", { class: "knopf", href: "#besuch" }, L("Kennenlernen", "Познакомиться")) : el("a", { class: "knopf", href: "tiere.html" }, L("Andere Tiere ansehen", "Смотреть других")), k.art === "hund" && k.status === "sucht" ? el("a", { class: "knopf leer", href: `gassi.html?tier=${encodeURIComponent(k.id)}` }, L("Erst Gassi gehen", "Сначала погулять")) : null))),
      el("div", { class: "innen mehr" }, el("div", null, el("h2", null, L("Wer ist das?", "Кто это?")), el("p", { class: "lead" }, W(k.text)), el("h3", null, L("Gesucht wird", "Кого ищем")), el("p", null, W(k.wunsch))),
        el("div", null, el("h2", null, L("Lebt gern mit", "С кем уживётся")), el("ul", { class: "mag" }, Object.entries({ kinder: L("Kindern", "С детьми"), hunde: L("Hunden", "С собаками"), katzen: L("Katzen", "С кошками"), anfaenger: L("Menschen ohne Erfahrung", "С новичками") }).map(([v, t]) => el("li", { class: k.ja.includes(v) ? "ja" : "nein" }, el("span", null, t), el("b", null, k.ja.includes(v) ? L("ja", "да") : v === "anfaenger" ? L("lieber nicht", "лучше нет") : L("nein", "нет"))))),
          el("p", { class: "leise" }, L("So haben wir es hier erlebt. Ihre eigenen Tiere bringen Sie zum zweiten Besuch mit.", "Так было у нас. Своих животных берите с собой на вторую встречу.")), el("p", null, el("a", { class: "mehr-link", href: `patenschaft.html?tier=${encodeURIComponent(k.id)}` }, L(`Kein Platz? Pate für ${W(k.name)} werden`, "Нет места дома? Станьте опекуном"))))),
      k.status === "sucht" ? besuch(k) : "");
    if (location.hash === "#besuch") document.querySelector("#besuch")?.scrollIntoView();
  }
  function besuch(k) {
    const wo = R.wahl(L("Wie wohnen Sie?", "Как вы живёте?"), Object.entries(R.WOHNEN)), al = R.wahl(L("Wie lange wäre das Tier am Stück allein?", "Сколько животное будет одно подряд?"), Object.entries(R.ALLEIN)), mit = R.wahl(L("Wer lebt schon bei Ihnen?", "Кто уже живёт с вами?"), [["kinder", L("Kinder", "Дети")], ["hunde", L("Hund", "Собака")], ["katzen", L("Katze", "Кошка")]], { mehrere: true, frei: true });
    const darf = R.wahl(L("Sind Tiere in Ihrer Wohnung erlaubt?", "Разрешены ли у вас животные?"), [["ja", L("Ja, vom Vermieter", "Да, хозяин разрешил")], ["eigen", L("Eigene Wohnung", "Своё жильё")], ["frage", L("Muss ich noch fragen", "Ещё нужно спросить")]]);
    const text = R.feld(L("Möchten Sie uns noch etwas erzählen?", "Хотите что-нибудь добавить?"), { rows: 3, maxlength: 600 }, { art: "textarea", frei: true }), p = R.person(), wann = R.termin(R.besuche), err = el("p", { class: "err gross-e", role: "alert" }), hin = el("div", { class: "hinweise", "aria-live": "polite" });
    /* Ehrlicher Hinweis statt Absage: Was passt, was sollten wir besprechen */
    const pruefen = () => {
      const h = []; for (const v of mit.v) if (!k.ja.includes(v)) h.push({ kinder: L("mit Kindern im Haus eher nicht", "с детьми, скорее всего, не уживётся"), hunde: L("mit einem zweiten Hund wird es schwierig", "со второй собакой будет сложно"), katzen: L("Katzen sind hier ein Problem", "с кошками не уживётся") }[v]);
      if (al.v === "6" && k.art === "hund") h.push(L("sechs Stunden allein sind für einen Hund zu lang, haben Sie jemanden dazwischen?", "шесть часов подряд для собаки слишком долго, есть ли кто-то днём?"));
      if (darf.v === "frage") h.push(L("bitte klären Sie die Erlaubnis bis zum Besuch", "уточните, пожалуйста, разрешение до визита"));
      hin.replaceChildren(h.length ? el("p", null, el("b", null, L("Das sollten wir besprechen: ", "Это нужно обсудить: ")), h.join("; "), ".", " ", L("Sie können trotzdem anfragen.", "Заявку всё равно можно отправить.")) : "");
    };
    for (const w of [wo, al, mit, darf]) w.neu = pruefen;
    return el("section", { class: "besuch", id: "besuch" }, el("div", { class: "innen" }, el("div", { class: "klebt-l" }, el("h2", null, L(`${W(k.name)} kennenlernen`, `Познакомиться: ${W(k.name)}`)), el("p", { class: "lead" }, L("Vier kurze Fragen, dann ein Termin. So sind wir vorbereitet, und niemand fährt umsonst.", "Четыре коротких вопроса и время визита. Так мы подготовимся, и никто не приедет зря.")), hin),
      el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); err.textContent = ""; const F = L("Bitte wählen Sie eine Antwort.", "Выберите, пожалуйста, ответ.");
        for (const w of [wo, al, darf]) if (!w.v) return w.fail(F); if (!wann.ok() || !R.pruefe(p)) return;
        try { const t = R.aendern(s => { const x = s.tiere.find(c => c.id === k.id); if (!x || x.status !== "sucht") throw Error(L("Dieses Tier wurde gerade reserviert.", "Это животное только что забронировали.")); if (!R.besuche().some(b => b[0] === wann.tag && b[1] === wann.zeit)) throw Error(L("Diese Zeit ist gerade vergeben. Bitte eine andere wählen.", "Это время только что заняли. Выберите другое.")); const t = R.token("a"); s.anfragen.push({ id: R.nr(s.anfragen), token: t, tier: k.id, name: p.name.v, tel: p.tel.v, tag: wann.tag, zeit: wann.zeit, wohnen: wo.v, allein: al.v, mit: mit.v, darf: darf.v, text: text.v, status: "neu", made: Date.now(), sprache: R.RU ? "ru" : "de" }); return t; }); location.href = "anfrage.html#" + t; } catch (x) { err.textContent = x.message; } } },
        wo.wrap, al.wrap, mit.wrap, darf.wrap, text.wrap, el("h3", null, L("Wann kommen Sie?", "Когда приедете?")), wann.wrap, p.name.wrap, p.tel.wrap, err, el("button", { class: "knopf", type: "submit" }, L("Besuch anfragen", "Отправить заявку")), el("p", { class: "leise" }, L("Der Besuch verpflichtet zu nichts. ", "Визит ни к чему не обязывает. "), el("a", { href: "datenschutz.html" }, L("Datenschutz", "Защита данных"))))));
  }
  mal(); addEventListener("storage", () => { if (!document.activeElement || !document.activeElement.closest("form")) mal(); });
})();
