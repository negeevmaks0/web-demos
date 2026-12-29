/* Спільна основа: напрямки, заявки у браузері, поля форм, квиток. */
(() => {
  "use strict";
  const D = window.DATEN, KEY = "rushaimo";
  const el = (tag, attr, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attr || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") n.className = v; else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (["checked", "value", "disabled"].includes(k)) n[k] = v; else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== ""));
    return n;
  };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const MON = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
  const TAG = ["неділя", "понеділок", "вівторок", "середа", "четвер", "п’ятниця", "субота"];
  const datum = s => `${day(s).getDate()} ${MON[day(s).getMonth()]}`, tag = s => TAG[day(s).getDay()];
  const wort = (n, a, b, c) => { const z = n % 100, e = n % 10; return z > 10 && z < 20 || e === 0 || e > 4 ? c : e === 1 ? a : b; };
  const stadt = id => D.stadt.find(x => x.id === id), land = id => D.land.find(x => x.id === id);
  /* Дві кінцеві точки заявки: {n, ort, vid, g} у порядку поїздки */
  function enden(b) {
    const s = stadt(b.z), l = land(b.do), a = s && { n: s.id === "inshe" ? b.zort || s.n : s.n, sub: "Україна", vid: s.vid, g: s.g }, z = l && { n: b.ort || l.n, sub: b.ort ? l.n : "", vid: l.vid, g: l.g };
    return b.her ? [z, a] : [a, z];
  }
  const weg = b => { const [a, z] = enden(b); return `${a.n}, ${z.n}`; };
  const wer = b => [[b.e, "дорослий", "дорослі", "дорослих"], [b.k, "дитина", "дитини", "дітей"], [b.p, "пенсіонер", "пенсіонери", "пенсіонерів"]].filter(x => x[0]).map(([n, ...w]) => `${n} ${wort(n, ...w)}`).join(", ");
  const zahl = b => b.e + b.k + b.p;

  /* ---------- Сховище у браузері ---------- */
  function neu() {
    const t = today(), x = (id, o) => ({ id, token: "p" + id, her: false, zort: "", ort: "", flex: false, zurueck: "", e: 1, k: 0, p: 0, alter: "", tel: "", kanal: "Telegram", text: "", status: "neu", probe: true, made: Date.now() - id * 47e5, ...o });
    return { tag: t, aus: [], post: [{ id: 1, thema: "Багаж", name: "Наталія", tel: "+380 00 000 00 05", text: "Чи можна взяти дитячий велосипед? Їдемо з Полтави до Кракова.", probe: true, made: Date.now() - 72e5 }], books: [
      x(1, { z: "kyiv", do: "de", ort: "Франкфурт", datum: plus(t, 6), name: "Олена", e: 1, k: 1, alter: "7", text: "Одна велика валіза. Хочемо сидіти поруч.", tel: "+380 00 000 00 03", flex: true }),
      x(2, { z: "vinnytsia", do: "pl", ort: "Варшава", datum: plus(t, 3), name: "Галина", e: 0, p: 1, tel: "+380 00 000 00 01", kanal: "Viber" }),
      x(3, { z: "lviv", do: "cz", ort: "Прага", her: true, datum: plus(t, 4), name: "Андрій", e: 2, tel: "+380 00 000 00 02", kanal: "WhatsApp", status: "ok", zeit: "18:30", platz: "Прага, автовокзал", preis: "80 €", bus: "" }),
      x(4, { z: "odesa", do: "it", ort: "Мілан", datum: plus(t, 9), name: "Світлана", e: 1, tel: "+380 00 000 00 04", status: "ok", zeit: "07:00", platz: "Одеса, автовокзал", preis: "110 €", bus: "" })] };
  }
  let S = null;
  function lesen() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch { /* лишаємо стан у пам’яті */ }
    if (!S || !Array.isArray(S.books)) { S = neu(); schreiben(); }
    return S;
  }
  function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* приватний режим */ } }
  const aendern = fn => { lesen(); const x = fn(S); schreiben(); return x; };
  function buchen(x) {
    return aendern(s => {
      const id = Math.max(100, ...s.books.map(b => b.id)) + 1, token = "b" + [...crypto.getRandomValues(new Uint8Array(9))].map(v => v.toString(36).padStart(2, "0")).join("");
      s.books.push({ id, token, status: "neu", made: Date.now(), ...x }); return token;
    });
  }

  /* ---------- Квиток ---------- */
  function karta(b, nr) {
    const [a, z] = enden(b), n = b.e + b.k + b.p, ort = (x, leer) => el("div", null, el("b", { class: x ? "" : "offen" }, x ? x.n : leer), el("small", null, x ? x.sub : ""));
    return el("div", { class: "karta" }, nr && b.datum ? el("div", { class: "karta-j" }, el("div", null, el("small", null, `Виїзд, ${tag(b.datum)}`), el("b", null, datum(b.datum))), el("div", { class: b.zeit ? "" : "offen" }, b.zeit ? [el("small", null, "Час"), el("b", null, b.zeit)] : el("small", null, "Час надішлемо"))) : null, nr && b.platz ? el("p", { class: "karta-p" }, el("small", null, "Посадка"), el("b", null, b.platz)) : null, el("div", { class: "karta-o" }, ort(a, "Звідки?"), el("span", { class: "strich", "aria-hidden": "true" }), ort(z, "Куди?")),
      el("dl", null, [["Дата", b.datum ? datum(b.datum) + (b.flex ? ", ± день" : "") : "оберіть"], ["Час", b.zeit || "у відповіді"], ["Їдуть", n ? wer(b) : "вкажіть"], ["Ціна", b.preis || "у відповіді"]].slice(nr && b.datum ? 2 : 0).map(([k, v]) => el("div", null, el("dt", null, k), el("dd", null, v)))),
      el("p", { class: "karta-u" }, nr ? `Заявка № ${nr}` : "Бронювання 0 €", el("span", null, "Оплата водієві")));
  }

  /* ---------- Поля ---------- */
  let nr = 0;
  function feld(titel, attr = {}, { frei, art = "input", kids } = {}) {
    const id = "f" + ++nr, err = el("p", { class: "err", id: id + "e" }), input = el(art, { id, "aria-describedby": id + "e", ...attr }, kids || []);
    const set = t => { err.textContent = t; if (t) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); };
    input.addEventListener("input", () => set(""));
    return { wrap: el("div", { class: "feld" }, el("label", { for: id }, titel, frei ? el("small", null, " необов’язково") : null), input, err), input, set };
  }
  function zaehler(titel, wert, min, wenn, unter) {
    const o = el("output", null, wert), knopf = (t, d) => el("button", { type: "button", "aria-label": `${titel}: ${d > 0 ? "більше" : "менше"}`, onclick: () => { wert = Math.max(min, Math.min(20, wert + d)); o.textContent = wert; wenn(wert); } }, t);
    return el("div", { class: "zaehler" }, el("span", null, el("b", null, titel), unter ? el("small", null, unter) : null), knopf("−", -1), o, knopf("+", 1));
  }
  const kontaktOk = v => /^@\w{4,32}$/.test(v) || /^[+\d][\d\s()/-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 7;
  async function kopie(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
  window.B = { D, el, iso, day, plus, today, datum, tag, wort, stadt, land, enden, weg, wer, zahl, lesen, aendern, buchen, karta, feld, zaehler, kontaktOk, kopie };

  const knopf = document.querySelector(".menue"), nav = document.querySelector("header nav");
  if (knopf) {
    const zu = () => { nav.classList.remove("auf"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", () => knopf.setAttribute("aria-expanded", String(nav.classList.toggle("auf"))));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(); knopf.focus(); } });
    nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  }
})();
