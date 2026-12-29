/* Gemeinsame Basis: Elemente, Daten im Browser, Formularfelder, Kalender. Texte je Sprache in X. */
(() => {
  "use strict";
  const D = window.DATEN, uk = D.lang === "uk", KEY = D.key;
  const X = D.lang === "de" ? { frei: " freiwillig", mehr: "mehr", weniger: "weniger", vor: "Voriger Monat", nach: "Nächster Monat", MON: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember", NOM: "Januar Februar März April Mai Juni Juli August September Oktober November Dezember", TAG: "Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag", KURZ: "Mo Di Mi Do Fr Sa So" } : uk ? { frei: " необов’язково", mehr: "більше", weniger: "менше", vor: "Попередній місяць", nach: "Наступний місяць", MON: "січня лютого березня квітня травня червня липня серпня вересня жовтня листопада грудня", NOM: "Січень Лютий Березень Квітень Травень Червень Липень Серпень Вересень Жовтень Листопад Грудень", TAG: "неділя понеділок вівторок середа четвер п’ятниця субота", KURZ: "Пн Вт Ср Чт Пт Сб Нд" }
    : { frei: " необязательно", mehr: "больше", weniger: "меньше", vor: "Предыдущий месяц", nach: "Следующий месяц", MON: "января февраля марта апреля мая июня июля августа сентября октября ноября декабря", NOM: "Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь", TAG: "воскресенье понедельник вторник среда четверг пятница суббота", KURZ: "Пн Вт Ср Чт Пт Сб Вс" };
  for (const k of ["MON", "NOM", "TAG", "KURZ"]) X[k] = X[k].split(" ");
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
  const datum = s => `${day(s).getDate()}${D.lang === "de" ? "." : ""} ${X.MON[day(s).getMonth()]}`, tag = s => X.TAG[day(s).getDay()];
  const wort = (n, a, b, c) => { const z = n % 100, e = n % 10; return z > 10 && z < 20 || e === 0 || e > 4 ? c : e === 1 ? a : b; };

  /* ---------- Speicher im Browser ---------- */
  let S = null;
  const neu = () => { const s = window.SEITE.beispiel(today()); return { aus: [], ...s, books: s.books.map((b, i) => ({ id: i + 1, token: "p" + (i + 1), status: "neu", probe: true, made: Date.now() - (i + 1) * 47e5, text: "", ...b })), post: s.post.map((p, i) => ({ id: i + 1, probe: true, made: Date.now() - (i + 1) * 72e5, ...p })) }; };
  function lesen() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch { /* Stand bleibt im Speicher */ }
    if (!S || !Array.isArray(S.books)) { S = neu(); schreiben(); }
    return S;
  }
  function schreiben() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* privater Modus */ } }
  const aendern = fn => { lesen(); const x = fn(S); schreiben(); return x; };
  const buchen = x => aendern(s => {
    const id = Math.max(100, ...s.books.map(b => b.id)) + 1, token = "b" + [...crypto.getRandomValues(new Uint8Array(9))].map(v => v.toString(36).padStart(2, "0")).join("");
    s.books.push({ id, token, status: "neu", made: Date.now(), ...x }); return token;
  });
  const merk = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY + "-" + k)); localStorage.setItem(KEY + "-" + k, JSON.stringify(v)); } catch { /* egal */ } return null; };

  /* ---------- Felder ---------- */
  let nr = 0;
  function feld(titel, attr = {}, { frei, art = "input", kids } = {}) {
    const id = "f" + ++nr, err = el("p", { class: "err", id: id + "e" }), input = el(art, { id, "aria-describedby": id + "e", ...attr }, kids || []);
    const set = t => { err.textContent = t; if (t) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); };
    input.addEventListener("input", () => set(""));
    return { wrap: el("div", { class: "feld" }, el("label", { for: id }, titel, frei ? el("small", null, X.frei) : null), input, err), input, set, wert: () => input.value.trim() };
  }
  /* Knopfgruppe: l = [[wert, titel, unter]], mehrere = Mehrfachwahl */
  function wahl(titel, l, start, wenn, mehrere) {
    let w = mehrere ? new Set(start) : start; const id = "w" + ++nr, box = el("div", { class: "wahl" }), err = el("p", { class: "err" });
    const zeig = () => box.replaceChildren(...l.map(([v, t, u]) => el("button", { type: "button", "aria-pressed": String(mehrere ? w.has(v) : w === v), onclick: e => { const i = [...box.children].indexOf(e.currentTarget); if (mehrere) w.has(v) ? w.delete(v) : w.add(v); else w = v; err.textContent = ""; zeig(); box.children[i].focus(); wenn && wenn(o.wert()); } }, t, u ? el("small", null, u) : null)));
    const o = { wrap: el("div", { class: "feld", role: "group", "aria-labelledby": id }, el("p", { class: "titel-f", id }, titel), box, err), set: t => { err.textContent = t; }, wert: () => mehrere ? [...w] : w, liste: n => { l = n; if (!mehrere && !l.some(x => x[0] === w)) w = ""; zeig(); }, setze: v => { w = mehrere ? new Set(v) : v; zeig(); }, fokus: () => box.firstChild && box.firstChild.focus(), get falsch() { return !!err.textContent; } };
    zeig(); return o;
  }
  /* Monatskalender: frei(iso) sagt, ob der Tag wählbar ist */
  function monat({ wert = "", frei, wenn, tage = 150 }) {
    let w = wert, m = day((wert || plus(today(), 1)).slice(0, 8) + "01"); const erst = day(today().slice(0, 8) + "01"), letzt = day(plus(today(), tage).slice(0, 8) + "01"), box = el("div", { class: "monat" });
    const zu = d => { m = new Date(m.getFullYear(), m.getMonth() + d, 1); zeig(); box.querySelectorAll(".monat-k button")[d > 0 ? 1 : 0].focus(); };
    function zeig() {
      const y = m.getFullYear(), mo = m.getMonth(), n = new Date(y, mo + 1, 0).getDate(), leer = (m.getDay() + 6) % 7;
      box.replaceChildren(el("div", { class: "monat-k" }, el("button", { type: "button", "aria-label": X.vor, disabled: m <= erst, onclick: () => zu(-1) }, "‹"), el("b", { "aria-live": "polite" }, `${X.NOM[mo]} ${y}`), el("button", { type: "button", "aria-label": X.nach, disabled: m >= letzt, onclick: () => zu(1) }, "›")),
        el("div", { class: "tage" }, X.KURZ.map(t => el("small", { "aria-hidden": "true" }, t)), Array.from({ length: leer }, () => el("span")), Array.from({ length: n }, (_, i) => { const s = iso(new Date(y, mo, i + 1)); return el("button", { type: "button", "data-tag": s, "aria-label": `${datum(s)}, ${tag(s)}`, "aria-pressed": String(s === w), disabled: !frei(s), onclick: () => { w = s; zeig(); box.querySelector(`[data-tag="${s}"]`).focus(); wenn(s); } }, i + 1); })));
    }
    zeig(); return { wrap: box, neu: zeig };
  }
  const kontaktOk = v => /^@\w{4,32}$/.test(v) || /^[+\d][\d\s()/-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 7;
  async function kopie(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
  window.B = { D, X, el, iso, day, plus, today, datum, tag, wort, lesen, aendern, buchen, merk, feld, wahl, monat, kontaktOk, kopie, ruhig: matchMedia("(prefers-reduced-motion:reduce)").matches };

  const knopf = document.querySelector(".menue"), nav = document.querySelector("header nav");
  if (knopf) {
    const zu = () => { nav.classList.remove("auf"); knopf.setAttribute("aria-expanded", "false"); };
    knopf.addEventListener("click", () => knopf.setAttribute("aria-expanded", String(nav.classList.toggle("auf"))));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(); knopf.focus(); } });
    nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  }
  if (window.B.ruhig) document.querySelectorAll(".held video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); });
})();
