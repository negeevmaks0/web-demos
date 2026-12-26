/* Gemeinsame Grundlage: Tiere, Anfragen im Browser, Felder. L("de", "ru") wählt die Sprache der Seite. */
(() => {
  "use strict";
  const D = window.HEIM, KEY = "lindenhof", RU = document.documentElement.lang === "ru", STATIC = document.body.dataset.static;
  const L = (de, ru) => RU ? ru : de, W = p => Array.isArray(p) ? p[RU ? 1 : 0] : p || "";
  const el = (tag, attr, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attr || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (["checked", "value", "disabled", "selected"].includes(k)) n[k] = v; else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== ""));
    return n;
  };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const heute = () => iso(new Date()), tage = s => Math.round((day(heute()) - day(s)) / 864e5);
  const datum = (s, lang) => day(s).toLocaleDateString(RU ? "ru-RU" : "de-DE", lang ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "long" });
  const kurz = s => day(s).toLocaleDateString(RU ? "ru-RU" : "de-DE", { weekday: "short" });
  const eur = n => n.toLocaleString("de-DE") + "\u00a0€";
  const wort = (n, a, b, c) => { const z = n % 100, e = n % 10; return z > 10 && z < 20 || e === 0 || e > 4 ? c : e === 1 ? a : b; };
  const jahre = n => L(`${n} ${n === 1 ? "Jahr" : "Jahre"}`, `${n} ${wort(n, "год", "года", "лет")}`);
  const warten = n => L(`${n} ${n === 1 ? "Tag" : "Tage"}`, `${n} ${wort(n, "день", "дня", "дней")}`);

  /* ---------- Speicher: alles bleibt im Browser ---------- */
  function neu() {
    const t = heute(), h = n => Date.now() - n * 36e5, d1 = naechste(t, x => x !== 1), d2 = naechste(plus(d1, 1), x => x !== 1);
    return { v: 1, tag: t, tiere: D.tiere.map(({ tage: n, ...k }) => ({ ...k, seit: plus(t, -n) })), bedarf: D.bedarf.map(x => ({ ...x })),
      anfragen: [
        { id: 1, token: "a1", tier: "mailo", name: "Miriam Lang", tel: "0171 3920211", tag: plus(t, -5), zeit: "15:00", wohnen: "haus", allein: "2", mit: ["kinder"], darf: "ja", text: "Wir hatten zwölf Jahre lang einen Spaniel.", status: "reserviert", made: h(170), sprache: "de" },
        { id: 2, token: "a2", tier: "findus", name: "Олена Гриценко", tel: "0171 3920212", tag: d1, zeit: "14:00", wohnen: "wohnung", allein: "4", mit: ["kinder"], darf: "ja", text: "У нас двое детей, 8 и 11 лет. Живём на втором этаже, рядом парк.", status: "neu", made: h(4), sprache: "ru" },
        { id: 3, token: "a3", tier: "emma", name: "Rolf Danner", tel: "0171 3920213", tag: d2, zeit: "16:00", wohnen: "haus", allein: "2", mit: [], darf: "eigen", text: "Ich bin in Rente und den ganzen Tag zu Hause.", status: "besuch", made: h(30), sprache: "de" }],
      runden: [{ id: 1, token: "r1", tag: d1, zeit: "10:00", tier: "bruno", name: "Tobias Kern", tel: "0171 3920214", status: "neu", made: h(9) }, { id: 2, token: "r2", tag: d1, zeit: "15:00", tier: "balu", name: "Sina Wolf", tel: "0171 3920215", status: "ok", made: h(40) }],
      meldungen: [{ id: 1, art: "gefunden", tierart: "katze", wo: "Parkplatz am Stadtbad, Musterstadt", wann: plus(t, -1), text: "Grau getigert, kein Halsband, sehr zutraulich.", name: "Jana Roth", tel: "0171 3920216", status: "neu", made: h(20) }],
      paten: [{ id: 1, tier: "balu", betrag: 20, name: "Familie Seidel", mail: "seidel@example.org", made: h(700) }, { id: 2, tier: "rocky", betrag: 10, name: "Lars Ohm", mail: "ohm@example.org", made: h(300) }] };
  }
  function naechste(ab, ok) { for (let i = 1; ; i++) { const s = plus(ab, i); if (ok(day(s).getDay())) return s; } }
  let S = null, offen = false;
  function lesen() {
    if (offen) return S;
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = S || null; }
    if (!S || S.v !== 1 || !Array.isArray(S.tiere) || tage(S.tag) > 6) { S = neu(); schreiben(); }
    return S;
  }
  function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } }
  const aendern = fn => { lesen(); const alt = JSON.stringify(S); offen = true; try { const x = fn(S); if (!schreiben()) throw Error(L("Der Speicher ist voll. Bitte ein kleineres Foto nehmen.", "Память заполнена. Возьмите, пожалуйста, фото поменьше.")); return x; } catch (e) { S = JSON.parse(alt); throw e; } finally { offen = false; } };
  const tier = id => lesen().tiere.find(k => k.id === id);
  const bild = (k, klein) => k.foto || `${STATIC}${k.id}${klein ? "-k" : ""}.webp`;
  const ART = { hund: L("Hunde", "Собаки"), katze: L("Katzen", "Кошки"), klein: L("Kleintiere", "Грызуны и кролики") };
  const JA = { kinder: L("Kinder", "Дети"), hunde: L("Hunde", "Собаки"), katzen: L("Katzen", "Кошки"), anfaenger: L("Erstes Tier", "Первое животное") };
  const STATUS = { sucht: L("sucht ein Zuhause", "ищет дом"), reserviert: L("reserviert", "забронирован"), weg: L("vermittelt", "уже дома") };
  const status = k => k.status === "sucht" && k.id === "fee" ? L("suchen ein Zuhause", "ищут дом") : k.status === "reserviert" && k.w ? L("reserviert", "забронирована") : STATUS[k.status];
  const WOHNEN = { wohnung: L("Wohnung", "Квартира"), garten: L("Wohnung mit Garten", "Квартира с садом"), haus: L("Haus mit Garten", "Дом с садом") };
  const ALLEIN = { 2: L("bis 2 Stunden", "до 2 часов"), 4: L("bis 4 Stunden", "до 4 часов"), 6: L("6 Stunden und mehr", "6 часов и больше") };
  /* Montag ist Ruhetag. Belegte Zeiten fallen weg. Besuche nachmittags, Gassi-Runden vormittags und nachmittags. */
  const weg = x => x.status === "nein" || x.status === "ab";
  function zeiten(liste, uhren, bis) {
    const l = [];
    for (let i = 1; i <= bis; i++) { const t = plus(heute(), i); if (day(t).getDay() !== 1) for (const z of uhren) if (!liste.some(x => !weg(x) && x.tag === t && x.zeit === z)) l.push([t, z]); }
    return l;
  }
  const besuche = () => zeiten(lesen().anfragen, ["14:00", "15:00", "16:00"], 14);
  const runden = id => zeiten(lesen().runden.filter(r => r.tier === id), ["10:00", "11:30", "15:00"], 10);
  const token = v => v + [...crypto.getRandomValues(new Uint8Array(9))].map(x => x.toString(36).padStart(2, "0")).join("");
  const nr = l => Math.max(0, ...l.map(x => x.id)) + 1;

  let n = 0;
  function feld(titel, attr = {}, { frei, art: a = "input", kids } = {}) {
    const id = "f" + ++n, err = el("p", { class: "err", id: id + "e" }), input = el(a, { id, "aria-describedby": id + "e", ...attr }, kids || []);
    const set = t => { err.textContent = t; if (t) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); };
    input.addEventListener("input", () => set(""));
    return { wrap: el("div", { class: "feld" }, el("label", { for: id }, titel, frei ? el("small", null, L(" freiwillig", " необязательно")) : null), input, err), input, set, get v() { return input.value.trim(); }, fail: t => { set(t); input.focus(); return false; } };
  }
  /* Knöpfe zur Auswahl. mehrere: beliebig viele, sonst genau einer. Zu Beginn ist nichts gewählt. */
  function wahl(titel, werte, { mehrere, frei, start } = {}) {
    const an = new Set(start || []), err = el("p", { class: "err", role: "alert" }), box = el("div", { class: "wahl", role: "group", "aria-label": titel });
    const mal = () => box.replaceChildren(...werte.map(([v, t, z]) => el("button", { type: "button", value: v, "aria-pressed": String(an.has(v)), onclick: () => { const war = an.has(v); if (!mehrere) an.clear(); if (war) an.delete(v); else an.add(v); err.textContent = ""; mal(); box.querySelector(`[value="${v}"]`).focus(); w.neu?.(); } }, z ? el("b", null, z) : null, t)));
    const w = { wrap: el("div", { class: "feld" }, el("p", { class: "beschr" }, titel, frei ? el("small", null, L(" freiwillig", " необязательно")) : null), box, err), get v() { return mehrere ? [...an] : [...an][0] || ""; }, fail: t => { err.textContent = t; box.querySelector("button")?.focus(); return false; }, setze(l) { werte = l; for (const x of [...an]) if (!l.some(y => y[0] === x)) an.delete(x); mal(); } };
    mal(); return w;
  }
  const telOk = v => /^[+\d][\d\s()/-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 6;
  const person = () => ({ name: feld(L("Ihr Name", "Ваше имя"), { autocomplete: "name", maxlength: 80 }), tel: feld(L("Telefon", "Телефон"), { type: "tel", autocomplete: "tel", maxlength: 25 }) });
  const pruefe = p => p.name.v.length < 2 ? p.name.fail(L("Bitte schreiben Sie Ihren Namen.", "Напишите, пожалуйста, ваше имя.")) : !telOk(p.tel.v) ? p.tel.fail(L("Bitte prüfen Sie die Nummer, zum Beispiel 0171 3920072.", "Проверьте номер, например 0171 3920072.")) : true;
  /* Tag und Uhrzeit wählen: liste() liefert freie Paare [Tag, Zeit] */
  function termin(liste) {
    const t = wahl(L("Tag", "День"), []), z = wahl(L("Uhrzeit", "Время"), []);
    const neuLaden = () => { const l = liste(), tg = [...new Set(l.map(x => x[0]))].slice(0, 8); t.setze(tg.map(x => [x, datum(x), kurz(x)])); z.setze(l.filter(x => x[0] === t.v).map(x => [x[1], x[1]])); z.wrap.hidden = !t.v; };
    t.neu = neuLaden; neuLaden();
    return { wrap: el("div", null, t.wrap, z.wrap), get tag() { return t.v; }, get zeit() { return z.v; }, neu: neuLaden, ok: () => !t.v ? t.fail(L("Bitte wählen Sie einen Tag.", "Выберите, пожалуйста, день.")) : !z.v ? z.fail(L("Bitte wählen Sie eine Uhrzeit.", "Выберите, пожалуйста, время.")) : true };
  }
  const karte = (k, gross) => el("li", { class: k.status }, el("a", { href: `tier.html?id=${encodeURIComponent(k.id)}` }, el("img", { src: bild(k), alt: "", width: 1400, height: 1120, loading: "lazy" }),
    el("div", null, el("h3", null, W(k.name)), el("p", null, `${W(k.rasse)}, ${jahre(k.jahre)}`), k.status === "sucht" ? el("p", { class: "tage" }, L("wartet seit ", "ждёт уже "), el("b", null, warten(tage(k.seit)))) : el("p", { class: "tage" }, status(k)), gross ? el("p", { class: "ueber" }, W(k.wunsch)) : null)));

  window.R = { D, L, W, RU, STATIC, el, day, plus, heute, tage, datum, eur, jahre, warten, lesen, aendern, tier, bild, ART, JA, STATUS, status, WOHNEN, ALLEIN, besuche, runden, token, nr, feld, wahl, telOk, person, pruefe, termin, karte };

  const knopf = document.querySelector(".menue"), nav = document.querySelector("header nav");
  if (knopf) {
    const zu = () => { nav.classList.remove("auf"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", () => knopf.setAttribute("aria-expanded", String(nav.classList.toggle("auf"))));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(); knopf.focus(); } });
    nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
    const s = document.querySelector("[data-sprache]"); s.addEventListener("click", () => { s.href = s.getAttribute("href").split(/[?#]/)[0] + location.search + location.hash; });
  }
})();
