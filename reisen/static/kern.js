/* Спільна основа: дані поїздок, бронювання у браузері, схема місць. */
(() => {
  "use strict";
  const D = window.REISEN, KEY = "bilya-vikna";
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
  const datum = s => `${day(s).getDate()} ${MON[day(s).getMonth()]}`;
  const span = (s, n) => {
    if (n < 2) return datum(s);
    const e = plus(s, n - 1), a = day(s).getMonth() === day(e).getMonth() ? day(s).getDate() : datum(s);
    return `${a} ${n === 2 ? "і" : "до"} ${datum(e)}`;
  };
  const tag = s => TAG[day(s).getDay()];
  const eur = c => (c % 100 ? (c / 100).toFixed(2).replace(".", ",") : String(c / 100)) + "\u00a0€";
  const wort = (n, a, b, c) => { const z = n % 100, e = n % 10; return z > 10 && z < 20 || e === 0 || e > 4 ? c : e === 1 ? a : b; };
  const plaetze = n => `${n} ${wort(n, "місце", "місця", "місць")}`;
  const tage = n => n === 1 ? "один день" : n === 2 ? "два дні" : "три дні";
  const reise = id => D.reisen.find(r => r.id === id);

  /* ---------- Сховище: усе лишається у браузері відвідувача ---------- */
  function neu() {
    const t = today(), sa = plus(t, (6 - day(t).getDay() + 7) % 7 + (day(t).getDay() > 2 ? 7 : 0)), deps = [], books = [];
    for (const r of D.reisen) for (const w of r.wochen) deps.push({ id: `${r.id}-${w}`, reise: r.id, date: plus(sa, w * 7), bus: r.bus, zu: false });
    let seed = 11; const rnd = n => (seed = seed * 16807 % 2147483647) % n;
    const NAMEN = ["Олена Коваль", "Ірина Савчук", "Тарас Мельник", "Наталія Бойко", "Оксана Лисенко", "Андрій Ткачук", "Світлана Гнатюк", "Юлія Кравець", "Петро Марченко", "Марія Діденко", "Віктор Поліщук", "Людмила Рудь", "Катерина Остапенко", "Богдан Швець", "Галина Мороз", "Дмитро Панчук"];
    const GAST = ["Софія", "Максим", "Ганна", "Роман", "Віра", "Денис", "Аліна", "Павло"];
    const VOLL = { "rotenburg-0": .75, "kolmar-1": .85, "amsterdam-2": .6, "praha-3": .7, "rotenburg-4": 1, "kolmar-5": .35, "reinfal-6": .5, "amsterdam-7": .2, "praha-8": .3, "halshtat-9": .4 };
    let k = 0;
    for (const d of deps) {
      const r = reise(d.reise), bus = D.busse[d.bus], frei = Array.from({ length: bus.platz }, (_, i) => i + 1);
      let rest = Math.round(bus.platz * (VOLL[d.id] || 0));
      while (rest > 0) {
        const n = Math.min(rest, 1 + rnd(3)), start = rnd(Math.max(1, frei.length - n + 1)), seats = frei.splice(start, n), name = NAMEN[k % NAMEN.length];
        const offen = k % 6 === 3, voll = k % 3 === 0;
        books.push({ id: k + 1, token: "b" + (1000 + k), dep: d.id, seats: seats.map((s, i) => ({ n: s, name: i ? GAST[(k + i) % GAST.length] + " " + name.split(" ")[1] : name })), halt: Object.keys(r.halte)[k % 4], name, tel: "0171 39200" + (62 + k % 30), email: "", text: k % 7 === 3 ? "Їдемо з дитиною 9 років, чи є підвищення для сидіння?" : "",
          status: offen ? "neu" : "ok", bezahlt: offen || k % 7 === 4 ? 0 : n * (voll ? r.preis : r.anzahlung), preis: n * r.preis, von: k % 4 ? "сайт" : "Telegram", made: Date.now() - k * 5400000 - 900000 });
        rest -= n; k++;
      }
    }
    return { tag: t, preise: {}, deps, books };
  }
  let S = null, offen = false;  // offen: під час зміни всі читають той самий стан
  function lesen() {
    if (offen) return S;
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = S || null; }
    if (!S || S.tag !== today() || !Array.isArray(S.deps)) { S = neu(); schreiben(); }
    return S;
  }
  function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* приватний режим: дані живуть до закриття сторінки */ } }
  const aendern = fn => { lesen(); offen = true; try { const x = fn(S); schreiben(); return x; } finally { offen = false; } };
  const lebt = b => b.status === "neu" || b.status === "ok";
  const belegt = dep => { const m = new Map(); for (const b of lesen().books) if (b.dep === dep.id && lebt(b)) for (const s of b.seats) m.set(s.n, { ...s, b }); return m; };
  const frei = dep => D.busse[dep.bus].platz - belegt(dep).size;
  const preis = r => lesen().preise[r.id] || r.preis;
  const fahrten = id => lesen().deps.filter(d => d.date > today() && (!id || d.reise === id)).sort((a, b) => a.date.localeCompare(b.date));
  function buchen(x) {
    return aendern(s => {
      const dep = s.deps.find(d => d.id === x.dep), weg = dep && belegt(dep);
      if (!dep || dep.zu) throw Error("На цю дату бронювання вже закрите. Оберіть, будь ласка, іншу.");
      const doppelt = x.seats.filter(p => weg.has(p.n)).map(p => p.n);
      if (doppelt.length) throw Error(`Місце ${doppelt.join(", ")} щойно зайняли. Оберіть, будь ласка, інше.`);
      const id = Math.max(0, ...s.books.map(b => b.id)) + 1, token = "b" + [...crypto.getRandomValues(new Uint8Array(9))].map(v => v.toString(36).padStart(2, "0")).join("");
      s.books.push({ id, token, bezahlt: 0, status: "neu", von: "сайт", email: "", text: "", made: Date.now(), preis: preis(reise(dep.reise)) * x.seats.length, ...x });
      return token;
    });
  }

  /* ---------- Схема місць ---------- */
  function plan(dep, { gewaehlt = [], klick, namen, lese } = {}) {
    const bus = D.busse[dep.bus], weg = belegt(dep), breit = bus.reihen[0].length;
    const sitz = n => {
      const reihe = bus.reihen.find(r => r.includes(n)), i = reihe.indexOf(n), fenster = i === 0 || i === breit - 1, wer = weg.get(n), an = gewaehlt.includes(n);
      const info = `Місце ${n}, ${fenster ? "біля вікна" : "не біля вікна"}`, stand = an ? "обране" : wer ? namen ? wer.name : "зайняте" : "вільне";
      return el(lese ? "span" : "button", { class: `sitz${wer ? " weg" : ""}${an ? " an" : ""}${wer && namen && wer.b.status === "neu" ? " offen" : ""}`, type: lese ? null : "button", "data-n": n, title: namen && wer ? `${wer.name}, місце ${n}` : null,
        "aria-label": `${info}, ${stand}`, role: lese ? "img" : null, "aria-pressed": lese ? null : String(an), disabled: !lese && !!wer && !namen, onclick: klick && (() => klick(n, wer)) }, el("b", null, n), namen && wer ? el("i", null, wer.name.split(" ")[0]) : null);
    };
    return el("div", { class: `bus b${breit}`, role: "group", "aria-label": `Схема: ${bus.name}` }, el("div", { class: "bug", "aria-hidden": "true" }, "перед"),
      bus.reihen.map(r => el("div", { class: "reihe" }, r.map(x => x === "F" ? el("span", { class: "sitz fahrer", role: "img", "aria-label": "Водій" }) : x ? sitz(x) : el("span", { class: "gang", "aria-hidden": "true" })))));
  }
  const legende = () => el("ul", { class: "legende" }, el("li", null, el("span", { class: "sitz" }), "вільне"), el("li", null, el("span", { class: "sitz an" }), "ваше"), el("li", null, el("span", { class: "sitz weg" }), "зайняте"));

  /* ---------- Поля форм ---------- */
  let nr = 0;
  function feld(titel, attr = {}, { frei: ohne, art = "input", kids } = {}) {
    const id = "f" + ++nr, err = el("p", { class: "err", id: id + "e" }), input = el(art, { id, "aria-describedby": id + "e", ...attr }, kids || []);
    input.addEventListener("input", () => set(""));
    const set = t => { err.textContent = t; if (t) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); };
    return { wrap: el("div", { class: "feld" }, el("label", { for: id }, titel, ohne ? el("small", null, " необов’язково") : null), input, err), input, set, fail: t => { set(t); input.focus(); return false; } };
  }
  const telOk = v => /^[+\d][\d\s()/-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 6;

  window.R = { D, el, iso, day, plus, today, datum, span, tag, eur, wort, plaetze, tage, reise, lesen, aendern, lebt, belegt, frei, preis, fahrten, buchen, plan, legende, feld, telOk };

  const knopf = document.querySelector(".menue"), nav = document.querySelector("header nav");
  if (knopf) {
    const zu = () => { nav.classList.remove("auf"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", () => knopf.setAttribute("aria-expanded", String(nav.classList.toggle("auf"))));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(); knopf.focus(); } });
    nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  }
})();
