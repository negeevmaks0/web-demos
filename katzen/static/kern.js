/* Gemeinsame Grundlage: Kätzchen, Anfragen im Browser, Felder. L("de", "ru") wählt die Sprache der Seite. */
(() => {
  "use strict";
  const D = window.ZUCHT, KEY = "kupferauge", RU = document.documentElement.lang === "ru", STATIC = document.body.dataset.static;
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
  const eur = n => n.toLocaleString("de-DE") + "\u00a0€";
  const wort = (n, a, b, c) => { const z = n % 100, e = n % 10; return z > 10 && z < 20 || e === 0 || e > 4 ? c : e === 1 ? a : b; };
  const wochen = n => L(`${n} ${n === 1 ? "Woche" : "Wochen"}`, `${n} ${wort(n, "неделя", "недели", "недель")}`);
  const gewicht = g => g < 1000 ? `${Math.round(g)} ${L("g", "г")}` : `${(g / 1000).toFixed(2).replace(".", ",")} ${L("kg", "кг")}`;

  /* ---------- Speicher: alles bleibt im Browser ---------- */
  function neu() {
    const t = heute(), katzen = D.katzen.map(({ tage: n, ...k }) => ({ ...k, geboren: plus(t, -n) })), sa = plus(t, (6 - day(t).getDay() + 7) % 7 || 7);
    const a = (id, katze, name, tel, tag, zeit, text, status, h, sprache) => ({ id, token: "k" + id, katze, name, tel, email: "", tag, zeit, text, status, made: Date.now() - h * 36e5, sprache });
    return { v: 1, tag: t, katzen, anfragen: [
      a(1, "kuno", "Melanie Vogt", "0171 3920201", plus(sa, -7), "11:00", "Wir haben schon eine Katze, drei Jahre alt. Haus mit gesichertem Balkon.", "reserviert", 190, "de"),
      a(2, "gina", "Ирина Савельева", "0171 3920202", sa, "14:00", "Живём в квартире, двое детей, 9 и 12 лет. Можно ли сначала увидеть видео?", "neu", 3, "ru"),
      a(3, "kasimir", "Daniel Fuchs", "0171 3920203", plus(sa, 1), "11:00", "Ich arbeite von zu Hause und suche meine erste Katze.", "besuch", 28, "de")],
      warte: [{ id: 1, name: "Oksana Beck", tel: "0171 3920204", farbe: "Golden", w: "w", text: "", made: Date.now() - 5e8 }] };
  }
  let S = null, offen = false;
  function lesen() {
    if (offen) return S;
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = S || null; }
    if (!S || S.v !== 1 || !Array.isArray(S.katzen) || tage(S.tag) > 6) { S = neu(); schreiben(); }
    return S;
  }
  function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } }
  const aendern = fn => { lesen(); const alt = JSON.stringify(S); offen = true; try { const x = fn(S); if (!schreiben()) { S = JSON.parse(alt); throw Error(L("Der Speicher ist voll. Bitte ein kleineres Foto nehmen.", "Память заполнена. Возьмите, пожалуйста, фото поменьше.")); } return x; } finally { offen = false; } };
  const katze = id => lesen().katzen.find(k => k.id === id);
  const alter = k => Math.max(0, Math.floor(tage(k.geboren) / 7)), auszug = k => plus(k.geboren, 84);
  const bild = (k, klein) => k.foto || `${STATIC}${k.id}${klein ? "-k" : ""}.webp`;
  const STATUS = { frei: L("noch frei", "свободен"), reserviert: L("reserviert", "в резерве"), weg: L("ausgezogen", "уже дома") };
  const status = k => k.status === "frei" ? L("noch frei", k.w ? "свободна" : "свободен") : k.status === "weg" ? L("schon umgezogen", k.w ? "уже переехала" : "уже переехал") : STATUS.reserviert;
  const art = k => L(k.w ? "Mädchen" : "Junge", k.w ? "девочка" : "мальчик");
  const bereit = k => auszug(k) <= heute() ? L("kann sofort umziehen", "можно забирать") : L(`Umzug ab ${datum(auszug(k))}`, `переезд с ${datum(auszug(k))}`);
  /* Besuche: samstags und sonntags, nächste drei Wochen. Belegte Zeiten fallen weg. */
  function besuche() {
    const l = [], a = lesen().anfragen.filter(x => x.status !== "nein" && x.status !== "ab");
    for (let i = 1; i < 22; i++) { const t = plus(heute(), i), w = day(t).getDay(); if (w === 0 || w === 6) for (const z of ["11:00", "14:00", "16:00"]) if (!a.some(x => x.tag === t && x.zeit === z)) l.push([t, z]); }
    return l;
  }
  const token = () => "k" + [...crypto.getRandomValues(new Uint8Array(9))].map(v => v.toString(36).padStart(2, "0")).join("");
  const nr = l => Math.max(0, ...l.map(x => x.id)) + 1;

  let n = 0;
  function feld(titel, attr = {}, { frei, art: a = "input", kids } = {}) {
    const id = "f" + ++n, err = el("p", { class: "err", id: id + "e" }), input = el(a, { id, "aria-describedby": id + "e", ...attr }, kids || []);
    const set = t => { err.textContent = t; if (t) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); };
    input.addEventListener("input", () => set(""));
    return { wrap: el("div", { class: "feld" }, el("label", { for: id }, titel, frei ? el("small", null, L(" freiwillig", " необязательно")) : null), input, err), input, set, get v() { return input.value.trim(); }, fail: t => { set(t); input.focus(); return false; } };
  }
  const telOk = v => /^[+\d][\d\s()/-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 6;
  const person = () => ({ name: feld(L("Ihr Name", "Ваше имя"), { autocomplete: "name", maxlength: 80 }), tel: feld(L("Telefon oder WhatsApp", "Телефон или WhatsApp"), { type: "tel", autocomplete: "tel", maxlength: 25 }) });
  const pruefe = p => p.name.v.length < 2 ? p.name.fail(L("Bitte schreiben Sie Ihren Namen.", "Напишите, пожалуйста, ваше имя.")) : !telOk(p.tel.v) ? p.tel.fail(L("Bitte prüfen Sie die Nummer, zum Beispiel 0171 3920072.", "Проверьте номер, например 0171 3920072.")) : true;

  window.R = { D, L, W, RU, STATIC, el, day, plus, heute, tage, datum, eur, wochen, gewicht, lesen, aendern, katze, alter, auszug, bild, STATUS, status, art, bereit, besuche, token, nr, feld, telOk, person, pruefe };

  const knopf = document.querySelector(".menue"), nav = document.querySelector("header nav");
  if (knopf) {
    const zu = () => { nav.classList.remove("auf"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", () => knopf.setAttribute("aria-expanded", String(nav.classList.toggle("auf"))));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(); knopf.focus(); } });
    nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
    const s = document.querySelector("[data-sprache]"); s.addEventListener("click", () => { s.href = s.getAttribute("href").split(/[?#]/)[0] + location.search + location.hash; });
  }
})();
