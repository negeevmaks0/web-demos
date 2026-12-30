/* Speicher, Texte, Armband-Zeichnung und Preis. Alles bleibt im Browser. */
window.B = (() => {
  "use strict";
  const D = window.DATEN, KEY = "stone-aura:1", NS = "http://www.w3.org/2000/svg", ABC = "abcdefghijklmno";
  const t = (k, o = {}) => D.t[k].replace(/\{(\w)\}/g, (_, x) => o[x]);
  const el = (tag, a, ...k) => { const n = document.createElement(tag); for (const [x, v] of Object.entries(a || {})) { if (v === null || v === undefined || v === false) continue; if (x === "class") n.className = v; else if (x.startsWith("on")) n.addEventListener(x.slice(2), v); else if (["value", "checked", "disabled", "hidden"].includes(x)) n[x] = v; else n.setAttribute(x, v === true ? "" : v); } n.append(...k.flat(9).filter(y => y !== null && y !== undefined && y !== false && y !== "")); return n; };
  let S = null;
  const neu = () => ({ merk: [], anfragen: [], preise: {}, weg: [], arm: { grund: 6, p6: .25, p8: .42, p10: .6, metall: 3, f: Object.fromEntries(D.perlen.map(p => [p[0], p[1]])) } });
  const lesen = () => { try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch { /* gesperrt: Stand bleibt im Speicher */ } return S = { ...neu(), ...(S || {}) }; };
  const aendern = fn => { lesen(); const r = fn(S); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* gesperrt */ } return r; };
  const geld = p => D.lang === "en" ? "€" + p : p + " €", preis = i => lesen().preise[i] ?? D.s[i][1];
  const kopie = async x => { try { await navigator.clipboard.writeText(x); return true; } catch { return false; } };

  /* Code: Länge.Größe.Metall.Muster.Steine.Tausch  z. B. 17.8.g.3.bko.5c-9a */
  function lies(c) {
    const p = String(c).split("."), w = +p[0], s = +p[1], m = +p[3], n = { 1: 1, 2: 2, 3: 3, 4: 2 }[m];
    if (!(w >= 14 && w <= 22) || ![6, 8, 10].includes(s) || !["0", "s", "g"].includes(p[2]) || !n || !new RegExp(`^[a-o]{${n},3}$`).test(p[4] || "")) return null;
    const x = {}; for (const e of (p[5] || "").split("-")) { const q = /^(\d{1,2})([a-o])$/.exec(e); if (q) x[q[1]] = q[2]; }
    return { w, s, metall: p[2], muster: m, st: p[4], x };
  }
  const code = a => [a.w, a.s, a.metall, a.muster, a.st].join(".") + (Object.keys(a.x).length ? "." + Object.entries(a.x).map(e => e.join("")).join("-") : "");
  const anzahl = a => Math.round((a.w * 10 + Math.PI * a.s + 2) / a.s);
  function perlen(a) { const n = anzahl(a), m = a.muster; return Array.from({ length: n }, (_, j) => { const i = Math.min(j, n - j); /* von unten nach beiden Seiten gleich */ return a.x[j] || (m === 1 ? a.st[0] : m === 4 ? a.st[i ? 0 : 1] : m === 2 ? a.st[i % 2] : a.st[[0, 1, 0, 2][i % 4]]); }); }
  function armpreis(a) { const P = lesen().arm; return Math.round(P.grund + perlen(a).reduce((s, b) => s + P["p" + a.s] * P.f[D.perlen[ABC.indexOf(b)][0]], 0) + (a.metall === "0" ? 0 : P.metall)); }
  const svg = (tag, a) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); return n; };
  /* Perle 0 liegt unten in der Mitte, dort sitzt der Akzent */
  function ring(ziel, a, wahl, klick) {
    const l = perlen(a), n = l.length, R = 100 / (1 + Math.sin(Math.PI / n)) * .965, r = R * Math.sin(Math.PI / n), g = svg("svg", { viewBox: "-102 -102 204 204", role: klick ? "group" : "img", "aria-label": beschreibung(a) });
    if (a.metall !== "0") { const d = svg("defs", {}), v = svg("linearGradient", { id: "met" + a.metall, x1: 0, x2: 0, y1: 0, y2: 1 }); for (const [o, c] of a.metall === "g" ? [[0, "#8a6419"], [.35, "#f7e2a0"], [.6, "#c79a3b"], [1, "#6e4e12"]] : [[0, "#6d7178"], [.35, "#ffffff"], [.6, "#b3b7bd"], [1, "#5b5f66"]]) v.append(svg("stop", { offset: o, "stop-color": c })); d.append(v); g.append(d); }
    const winkel = i => Math.PI / 2 - i * 2 * Math.PI / n;
    l.forEach((b, i) => {
      const p = D.perlen[ABC.indexOf(b)], w = winkel(i), x = R * Math.cos(w), y = R * Math.sin(w), h = svg("g", { class: "p" + (wahl === i ? " an" : "") });
      h.append(svg("image", { href: p[4] && (i * 7 + 3) % 5 < 2 ? p[4] : p[3], x: x - r, y: y - r, width: 2 * r, height: 2 * r }));
      if (wahl === i) h.append(svg("circle", { cx: x, cy: y, r: r + 1.2, class: "rand" }));
      if (klick) { h.setAttribute("role", "button"); h.setAttribute("tabindex", "0"); h.setAttribute("aria-label", t("perle", { n: i + 1, s: p[2] })); h.setAttribute("aria-pressed", String(wahl === i)); h.addEventListener("click", () => klick(i)); h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klick(i); } }); }
      g.append(h);
    });
    if (a.metall !== "0") l.forEach((_, i) => { if (Math.min(i, n - 1 - i) % 4) return; const w = winkel(i + .5) , x = R * Math.cos(Math.PI / n) * Math.cos(w), y = R * Math.cos(Math.PI / n) * Math.sin(w); g.append(svg("rect", { x: -r * .16, y: -r * .56, width: r * .32, height: r * 1.12, rx: r * .12, fill: `url(#met${a.metall})`, transform: `translate(${x} ${y}) rotate(${w * 180 / Math.PI + 90})`, "pointer-events": "none" })); });
    ziel.replaceChildren(g);
  }
  function beschreibung(a) { const z = {}; perlen(a).forEach(b => { z[b] = (z[b] || 0) + 1; }); return `${a.w} ${t("cm")}, ${a.s} ${t("mm")}: ` + Object.entries(z).sort((x, y) => y[1] - x[1]).map(([b, n]) => `${n} x ${D.perlen[ABC.indexOf(b)][2]}`).join(", ") + (a.metall === "0" ? "" : ", " + t(a.metall === "g" ? "gold" : "silber")); }

  /* Öffnungstage: Montag bis Samstag, ohne hessische Feiertage */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const jetzt = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, +x.value])); return { tag: new Date(p.year, p.month - 1, p.day), std: p.hour + p.minute / 60 }; };
  function ostern(j) { const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(j, Math.floor(n / 31) - 1, n % 31 + 1); }
  const frei = d => { const o = ostern(d.getFullYear()); return ["1-1", "5-1", "10-3", "12-25", "12-26"].includes(`${d.getMonth() + 1}-${d.getDate()}`) || [-2, 1, 39, 50, 60].some(n => iso(plus(o, n)) === iso(d)); };
  const kurz = d => d.getMonth() === 11 && [24, 31].includes(d.getDate()), auf = d => d.getDay() !== 0 && !frei(d);
  const fmt = (d, o) => new Intl.DateTimeFormat({ de: "de-DE", en: "en-GB", ru: "ru-RU" }[D.lang], o).format(d), tag = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  return { D, t, el, lesen, aendern, geld, preis, kopie, lies, code, anzahl, perlen, armpreis, ring, beschreibung, iso, plus, jetzt, auf, kurz, fmt, tag, ABC };
})();
