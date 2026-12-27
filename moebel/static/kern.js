/* Gemeinsame Grundlage: Daten, Speicher im Browser, Merkliste, Menü. L("de", "ru") wählt die Sprache der Seite. */
window.R = (() => {
  "use strict";
  const D = window.MEBLI, KEY = "mebliservice", RU = document.documentElement.lang === "ru", STATIC = document.body.dataset.static;
  const L = (de, ru) => RU ? ru : de, W = p => Array.isArray(p) ? p[RU ? 1 : 0] || p[0] : p || "";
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
  const heute = () => iso(new Date()), tag = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const datum = s => tag(s).toLocaleDateString(RU ? "ru-RU" : "de-DE", { weekday: "short", day: "numeric", month: "long" });
  const eur = n => n.toLocaleString("de-DE") + "\u00a0€";

  /* ---------- Speicher: alles bleibt im Browser ---------- */
  let S = null;
  const neu = () => ({ v: D.stand, artikel: structuredClone(D.artikel), bewertungen: structuredClone(D.bewertungen), anfragen: [], liste: [] });
  function lesen() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch { /* Speicher gesperrt: mit Daten im Arbeitsspeicher weiter */ }
    if (!S || !Array.isArray(S.artikel)) S = neu();
    if (S.v !== D.stand) S = { ...neu(), anfragen: S.anfragen || [], liste: (S.liste || []).filter(id => D.artikel.some(a => a.id === id)) };
    return S;
  }
  function aendern(fn) {
    const alt = JSON.stringify(lesen());
    try { const x = fn(S); localStorage.setItem(KEY, JSON.stringify(S)); return x; }
    catch (e) { S = JSON.parse(alt); throw e.name === "QuotaExceededError" ? Error(L("Der Speicher ist voll. Bitte ein kleineres Foto nehmen.", "Память заполнена. Возьмите, пожалуйста, фото поменьше.")) : e; }
  }
  const artikel = id => lesen().artikel.find(a => a.id === id);
  const bild = f => f[0].startsWith("data:") ? f[0] : `${STATIC}${f[0]}.webp`;
  const nummer = a => a.nr ? `${L("Nr.", "№")} ${a.nr}` : "";
  const masse = a => a.bett ? `${L("Liegefläche", "Спальное место")} ${a.bett} cm`.replace(/cm$/, L("cm", "см")) : a.h && a.b ? `${a.b} × ${a.h}${a.t ? " × " + a.t : ""} ${L("cm", "см")}` : a.h ? L(`${a.h} cm hoch`, `высота ${a.h} см`) : "";
  const STATUS = { frei: L("da", "в наличии"), reserviert: L("reserviert", "в резерве"), verkauft: L("verkauft", "продано") };
  const teile = n => { const z = n % 100, e = n % 10; return L(`${n} Stück`, `${n} ${z > 10 && z < 20 || e === 0 || e > 4 ? "вещей" : e === 1 ? "вещь" : "вещи"}`); };

  /* ---------- Merkliste ---------- */
  const gemerkt = id => lesen().liste.includes(id);
  const merken = id => { aendern(s => { s.liste = s.liste.includes(id) ? s.liste.filter(x => x !== id) : [...s.liste, id]; }); zaehlen(); };
  function zaehlen() { const n = lesen().liste.filter(id => artikel(id)).length; document.querySelectorAll("[data-zahl]").forEach(b => { b.textContent = n; b.hidden = !n; }); }

  /* ---------- Kopf und Sprache ---------- */
  const knopf = document.querySelector(".menue"), nav = document.querySelector("#nav");
  if (knopf) {
    const zu = auf => { knopf.setAttribute("aria-expanded", auf); nav.classList.toggle("auf", auf); document.body.classList.toggle("menue-auf", auf); };
    knopf.addEventListener("click", () => zu(knopf.getAttribute("aria-expanded") !== "true"));
    addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("auf")) { zu(false); knopf.focus(); } });
    matchMedia("(min-width:1080px)").addEventListener("change", () => zu(false));
  }
  document.querySelectorAll("[data-sprache]").forEach(a => a.addEventListener("click", () => { a.href = a.getAttribute("href").split(/[?#]/)[0] + location.search + location.hash; }));
  document.querySelectorAll("[data-anzahl]").forEach(n => { n.textContent = teile(lesen().artikel.filter(a => a.art === n.dataset.anzahl && a.status !== "verkauft").length); });
  const firma = document.querySelector("[data-firma]");
  if (firma) for (const [k, h] of [["telefon", "tel:"], ["email", "mailto:"]]) if (D.firma[k]) firma.append(el("p", null, el("a", { href: h + D.firma[k].replace(/\s/g, "") }, D.firma[k])));
  zaehlen(); addEventListener("storage", zaehlen); addEventListener("pageshow", e => e.persisted && zaehlen());
  return { D, RU, L, W, el, iso, heute, datum, eur, lesen, aendern, artikel, bild, nummer, masse, STATUS, teile, gemerkt, merken };
})();
