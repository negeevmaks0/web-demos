/* Seite „An der Figur wählen“: Körperstelle antippen, dazu wenige Zeilen mit Preis, unten Summe und günstigstes Paket. Die Liste geht auch ohne Figur. */
const $ = id => document.getElementById(id), el = K.el, T = window.TEILE;
/* Körperteile -> Nummer an der Figur */
const ORT = { ol: 1, ki: 1, wa: 1, ko: 1, hv: 2, na: 2, de: 3, br: 4, bw: 4, ac: 5, oa: 6, sc: 6, ua: 7, ha: 8, fi: 8, ba: 9, bl: 9, or: 10, ur: 11, bk: 12, bt: 12, ge: 13, ig: 13, ov: 14, oh: 14, us: 15, fu: 16 };
/* id, Name, Nummern an der Figur, Leistungen (nach „|“ unter „Mehr“), Foto, Höhe am Körper, Blickwinkel */
const V = .36, R = Math.PI + .36;
const STELLEN = {
  f: [["gesicht", "Gesicht", [1], "f-oberlippe f-kinn fp-gesicht3 fp-gesicht | f-wangen f-koteletten", "gesicht", [1.52, 1.75], .2], ["hals", "Hals und Nacken", [2], "f-hals f-nacken", "gesicht", [1.42, 1.62], V],
    ["achseln", "Achseln", [5], "f-achseln fp-basic", "achseln", [1.16, 1.46], -.3], ["brust", "Brust und Dekolleté", [3, 4], "f-dekollete f-brust f-bwh", "koerper", [1.17, 1.46], V],
    ["arme", "Arme", [6, 7], "f-unterarme f-oberarme f-arme", "arme", [.86, 1.44], V], ["haende", "Hände", [8], "f-haende f-finger", "arme", [.68, .90], V],
    ["bauch", "Bauch", [9], "f-bauchlinie f-bauch", "koerper", [.92, 1.19], V], ["ruecken", "Rücken", [10, 11], "f-ruecken-u f-ruecken", "koerper", [.96, 1.46], R],
    ["bikini", "Bikinizone", [12], "f-bikini f-bikini-tief fp-basic fp-comfort", "bikini", [.72, .98], .2], ["po", "Gesäß", [13], "f-gesaess", "koerper", [.78, 1.0], R],
    ["beine", "Beine", [14, 15, 16], "f-unterschenkel f-oberschenkel f-beine | f-oberschenkel-r", "beine", [0, .9], V], ["pakete", "Pakete", [], "fp-basic fp-comfort fp-premium fp-deluxe | fp-prestige fp-body", "pakete", null, null]],
  m: [["gesicht", "Gesicht und Bart", [1], "m-bart m-oberlippe m-kinn mp-gesicht | m-wangen m-koteletten", "maenner", [1.52, 1.75], .2], ["hals", "Hals und Nacken", [2], "m-hals-v m-nacken m-hals", "maenner", [1.42, 1.62], V],
    ["achseln", "Achseln", [5], "m-achseln mp-basic", "maenner", [1.16, 1.46], -.3], ["brust", "Brust", [3, 4], "m-brust", "maenner", [1.17, 1.46], V],
    ["arme", "Arme und Schultern", [6, 7], "m-schultern m-arme", "maenner", [.86, 1.44], V], ["haende", "Hände", [8], "m-haende m-finger", "maenner", [.68, .90], V],
    ["bauch", "Bauch", [9], "m-bauch", "maenner", [.92, 1.19], V], ["ruecken", "Rücken", [10, 11], "m-ruecken mp-classic", "maenner", [.96, 1.46], R],
    ["bikini", "Intimzone", [12], "m-bikini m-intim mp-basic", "maenner", [.70, .98], .2], ["po", "Gesäß", [13], "m-gesaess m-inter", "maenner", [.78, 1.0], R],
    ["beine", "Beine und Füße", [14, 15, 16], "m-beine m-fuesse", "maenner", [0, .9], V], ["pakete", "Pakete", [], "mp-basic mp-classic mp-business mp-body", "pakete", null, null]]
};
const wahl = { f: new Set(), m: new Set() }, breit = matchMedia("(min-width:900px)");
let S = null, wer = "f", F = null, offen = "", inListe = true, mehr = false, schwebt = 0;
const svc = k => S.services.find(s => s.key === k), kurz = s => s.name.replace(" (Herren)", "");
const passt = (a, b) => !T[a].some(t => T[b].includes(t)), stelle = id => STELLEN[wer].find(s => s[0] === id);

function setze(k, an) {
  const w = wahl[wer];
  if (an) { [...w].filter(x => !passt(x, k)).forEach(x => w.delete(x)); w.add(k); } else w.delete(k);
  zeige();
}
/* Billigste Abdeckung aller gewählten Körperteile, einzelne Zonen und Pakete zusammen */
function guenstig() {
  const soll = [...new Set([...wahl[wer]].flatMap(k => T[k]))]; if (!soll.length) return null;
  const bit = new Map(soll.map((t, i) => [t, 1 << i])), voll = (1 << soll.length) - 1;
  const L = S.services.filter(s => T[s.key] && s.key[0] === wer && s.price_type !== "anfrage").map(s => ({ s, m: T[s.key].reduce((m, t) => m | (bit.get(t) || 0), 0) })).filter(x => x.m);
  const merk = new Map([[voll, { p: 0, l: [] }]]);
  const geh = m => {
    if (merk.has(m)) return merk.get(m); let i = 0; while (m >> i & 1) i++; let b = null;
    for (const x of L) if (x.m >> i & 1) { const r = geh(m | x.m); if (r && (!b || r.p + x.s.price < b.p)) b = { p: r.p + x.s.price, l: [x.s, ...r.l] }; }
    merk.set(m, b); return b;
  };
  const r = geh(0); if (!r) return null;
  const l = [...new Set(r.l)]; return l.some((a, i) => l.some((b, j) => j > i && !passt(a.key, b.key))) ? null : { p: r.p, l };
}
const wert = l => l.reduce((n, s) => n + s.price, 0), dauer = l => l.reduce((n, s) => n + s.min, 0);
const buche = l => "termin.html?l=" + l.map(s => s.id).join(",");
const reihe = l => l.map(kurz).join(", ").replace(/, ([^,]*)$/, " und $1");

function summe() {
  const l = [...wahl[wer]].map(svc).filter(Boolean), box = $("summe"), lang = S.max_minutes || 240;
  if (!l.length) return box.replaceChildren(el("p", { class: "leer" }, F ? "Tippen Sie auf eine Körperstelle." : "Noch nichts gewählt."), el("a", { class: "k-link", href: "preise.html" }, "Alle Preise"));
  const p = wert(l), d = dauer(l), g = guenstig(), besser = g && g.p < p ? g : null;
  const tipp = besser && el("div", { class: "tipp" }, el("p", null, el("b", null, reihe(besser.l)), ` ${besser.l.length > 1 ? "kosten zusammen" : "kostet"} nur ${K.euro(besser.p)}. Sie sparen ${K.euro(p - besser.p)}.`),
    el("button", { type: "button", onclick: () => { wahl[wer] = new Set(besser.l.map(s => s.key)); zeige(); $("summe").querySelector("a")?.focus(); } }, besser.l.length > 1 ? "Übernehmen" : "Paket nehmen"));
  box.replaceChildren(...[tipp, el("div", { class: "zahl" }, el("p", { class: "preis" }, K.euro(p)), el("p", { class: "was" }, `${reihe(l)}, etwa ${K.dur(d)}`)),
    d <= lang ? el("a", { class: "k-btn", href: buche(l) }, "Freie Zeiten ansehen") : el("p", null, "So viel auf einmal planen wir persönlich. ", K.mailUs("Schreiben Sie uns"), "."),
    el("button", { type: "button", class: "weg", onclick: () => { wahl[wer].clear(); zeige(); } }, "Auswahl löschen")].filter(Boolean));
}
/* Zeilen einer Körperstelle: Foto, Name, Dauer, Preis, Häkchen */
function zeilen(st) {
  const [a, b] = st[3].split(" | ").map(x => x.split(" ").map(svc).filter(Boolean)), foto = ["teil", "text", "film"], alle = [...a, ...(b || [])];
  const zeile = (s, i) => el("label", { class: "zeile" }, el("img", { src: `static/${foto[i % 3]}-${st[4]}.webp`, alt: "", width: 64, height: 64, decoding: "async" }),
    el("span", { class: "z-name" }, kurz(s)), el("span", { class: "z-zeit" }, s.key[1] === "p" && s.text ? s.text : "etwa " + K.dur(s.min)), el("b", null, K.price(s)),
    el("input", { type: "checkbox", "data-key": s.key, checked: wahl[wer].has(s.key) || null, onchange: e => setze(s.key, e.target.checked) }));
  const zeigeAlle = mehr || (b || []).some(s => wahl[wer].has(s.key));
  return [...(zeigeAlle ? alle : a).map(zeile), b && b.length && !zeigeAlle ? el("button", { type: "button", class: "weg mehr", onclick: e => { const box = e.target.closest(".zeilen"); mehr = true; box.replaceChildren(...zeilen(st)); box.querySelectorAll("input")[a.length].focus(); platz(); } }, "Mehr anzeigen") : null].filter(Boolean);
}
const zahlIn = st => st[3].replace("|", "").split(/\s+/).filter(k => wahl[wer].has(k)).length;
function liste() {
  $("liste").replaceChildren(...STELLEN[wer].map(st => { const auf = inListe && st[0] === offen; return el("div", { class: "stelle" + (auf ? " auf" : ""), "data-id": st[0] },
    el("h3", null, el("button", { type: "button", "aria-expanded": String(auf), "aria-controls": "z-" + st[0], onclick: e => oeffne(e.currentTarget.getAttribute("aria-expanded") === "true" ? "" : st[0], "liste", st[0]), onpointerenter: e => { if (e.pointerType === "mouse") { schwebt = st[2]; malen(); } }, onpointerleave: () => { schwebt = 0; malen(); } },
      el("span", null, st[1]), el("small"), el("i", { "aria-hidden": "true" }))),
    el("div", { class: "zeilen", id: "z-" + st[0], role: "group", "aria-label": st[1], hidden: auf ? null : "" }, auf ? zeilen(st) : [])); }));
  zaehle();
}
function zaehle() { document.querySelectorAll(".stelle").forEach(d => { const n = zahlIn(stelle(d.dataset.id)); d.querySelector("small").textContent = n ? n + " gewählt" : ""; }); }
function tafel() {
  const st = stelle(offen), t = $("tafel"); t.hidden = !st; if (!st) return t.replaceChildren();
  t.replaceChildren(el("div", { class: "t-kopf" }, el("h2", { id: "tafel-h", tabindex: "-1" }, st[1]), el("button", { type: "button", class: "zu", "aria-label": st[1] + " schließen", onclick: () => oeffne("", "tafel") }, "Fertig")), el("div", { class: "zeilen" }, zeilen(st)));
}
/* Wo wurde geöffnet? Handy: Tippen an der Figur öffnet die Tafel unten, die Liste klappt an Ort und Stelle auf. */
function oeffne(id, von, knopf) {
  offen = id; mehr = false; inListe = breit.matches || von === "liste"; const st = stelle(id); liste();
  if (!inListe) tafel(); else { $("tafel").hidden = true; $("tafel").replaceChildren(); }
  if (von === "liste") $("liste").querySelector(`[data-id="${knopf}"] h3 button`)?.focus({ preventScroll: true });
  if (von === "figur" && breit.matches && id) { const d = $("liste").querySelector(`[data-id="${id}"]`); d.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  if (F && st && st[6] !== null) { F.drehe(st[6]); }
  malen(); seite(); platz();
}
/* Wie viel vom Bild deckt die Tafel zu? Die Figur rückt in den freien Teil. */
function platz() {
  document.body.classList.toggle("stelle-auf", !!offen && !(inListe && !breit.matches)); if (!F) return; F.rand(breit.matches ? 24 : 48, breit.matches ? 44 : 62, breit.matches ? .14 : 0); const st = stelle(offen), zu = !$("tafel").hidden; const c = $("koerper").getBoundingClientRect(), u = $("unten").getBoundingClientRect();
  F.nah(st && st[5], zu ? Math.max(0, Math.min(c.height * .72, c.bottom - u.top)) : 0);
}
function malen() {
  if (!F) return; const teile = [...wahl[wer]].flatMap(k => T[k]).map(t => ORT[t]), st = stelle(offen);
  F.zonen(new Set(teile), new Set([...(st ? st[2] : []), ...(schwebt || [])]));
}
function zeige() {
  document.querySelectorAll(".zeile input").forEach(i => { i.checked = wahl[wer].has(i.dataset.key); }); zaehle(); malen(); summe(); platz();
}
function seite() { if (F) document.querySelectorAll("[data-seite]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.seite === "h") === F.hinten()))); }

function ohne() { F = null; document.body.classList.add("ohne-figur"); if (S) { tafel(); $("tafel").hidden = true; summe(); } }
function person(w) {
  wer = w; offen = ""; document.querySelectorAll("[data-wer]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.wer === w))); liste(); tafel();
  const n = w === "f" ? "frau" : "mann", los = () => { if (wer !== w || !F) return; try { F.laden(n); } catch { return ohne(); } geladen.add(n); $("koerper").classList.add("da"); malen(); };
  if (F) { if (geladen.has(n)) los(); else { const s = document.createElement("script"); s.src = "static/figur-" + n + ".js"; s.onload = los; s.onerror = ohne; document.head.append(s); } }
  zeige();
}
const geladen = new Set();
document.querySelectorAll("[data-seite]").forEach(b => b.addEventListener("click", () => { if (F) { F.drehe(b.dataset.seite === "h" ? R : V); seite(); } }));
document.querySelectorAll("[data-wer]").forEach(b => b.addEventListener("click", () => S && b.dataset.wer !== wer && person(b.dataset.wer)));
addEventListener("keydown", e => { if (e.key === "Escape" && !$("tafel").hidden) oeffne("", "tafel"); });
breit.addEventListener("change", () => S && oeffne("", ""));
addEventListener("resize", () => S && platz());

async function start() {
  $("liste").replaceChildren(K.skeleton(6));
  try { S = await K.load(); } catch (e) { return K.loadError($("liste"), e, start); }
  F = figur($("koerper"), (z, klick) => {
    if (z === -1) return seite(); if (z === -2) return ohne();
    const st = z && STELLEN[wer].find(s => s[2].includes(z));
    if (klick) { schwebt = 0; $("hier").textContent = ""; return oeffne(st ? st[0] : "", "figur"); }
    schwebt = st ? st[2] : 0; $("hier").textContent = st ? st[1] : ""; malen();
  });
  if (!F) document.body.classList.add("ohne-figur");
  person("f");
}
start();
