/* Startseite: Zonen an der Figur oder in der Liste wählen, die günstigste Kombination aus Paketen und Zonen ausrechnen. */
const $ = id => document.getElementById(id), el = K.el, T = window.TEILE;
/* Körperteile -> Nummer an der Figur; Reihenfolge der Liste */
const ORT = { ol: 1, ki: 1, wa: 1, ko: 1, hv: 2, na: 2, de: 3, br: 4, bw: 4, ac: 5, oa: 6, sc: 6, ua: 7, ha: 8, fi: 8, ba: 9, bl: 9, or: 10, ur: 11, bk: 12, bt: 12, ge: 13, ig: 13, ov: 14, oh: 14, us: 15, fu: 16 };
const NAME = { 1: "Gesicht", 2: "Hals und Nacken", 3: "Dekolleté", 4: "Brust", 5: "Achseln", 6: "Oberarme", 7: "Unterarme", 8: "Hände", 9: "Bauch", 10: "Rücken", 11: "Unterer Rücken", 12: "Bikinizone", 13: "Gesäß", 14: "Oberschenkel", 15: "Unterschenkel", 16: "Füße" };
/* Tippen an der Figur wählt diese Leistung */
const TIPP = { f: { 1: "f-oberlippe", 2: "f-hals", 3: "f-dekollete", 4: "f-brust", 5: "f-achseln", 6: "f-oberarme", 7: "f-unterarme", 8: "f-haende", 9: "f-bauch", 10: "f-ruecken", 11: "f-ruecken-u", 12: "f-bikini-tief", 13: "f-gesaess", 14: "f-oberschenkel", 15: "f-unterschenkel" },
  m: { 1: "m-bart", 2: "m-hals", 3: "m-brust", 4: "m-brust", 5: "m-achseln", 6: "m-arme", 7: "m-arme", 8: "m-haende", 9: "m-bauch", 10: "m-ruecken", 11: "m-ruecken", 12: "m-intim", 13: "m-gesaess", 14: "m-beine", 15: "m-beine", 16: "m-fuesse" } };
const TEIL = { f: [["Gesicht und Hals", "oberlippe kinn wangen koteletten hals nacken"], ["Oberkörper", "dekollete achseln brust bwh bauchlinie bauch ruecken-u ruecken"], ["Arme", "unterarme oberarme arme haende finger"], ["Bikini und Po", "bikini bikini-tief gesaess"], ["Beine", "unterschenkel oberschenkel oberschenkel-r beine"]],
  m: [["Gesicht und Hals", "oberlippe kinn wangen koteletten bart hals-v nacken hals"], ["Oberkörper", "schultern achseln brust bauch ruecken"], ["Arme", "arme haende finger"], ["Intim und Po", "bikini intim gesaess inter"], ["Beine", "beine fuesse"]] };
const HINTEN = new Set([10, 11, 13]);
let S = null, wer = "f", F = null;
const wahl = { f: new Set(), m: new Set() }, chips = new Map();
const svc = k => S.services.find(s => s.key === k), kurz = s => s.name.replace(" (Herren)", "");
const passt = (a, b) => !T[a].some(t => T[b].includes(t));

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
const liste = l => l.map(kurz).join(", ").replace(/, ([^,]*)$/, " und $1");

function summe() {
  const l = [...wahl[wer]].map(svc).filter(Boolean), box = $("summe"), lang = S.max_minutes || 240;
  document.body.classList.toggle("gewaehlt", l.length > 0);
  if (!l.length) return box.replaceChildren(el("p", { class: "leer" }, "Noch keine Zone gewählt."), el("a", { class: "k-link", href: "preise.html" }, "Alle Preise ansehen"));
  const p = wert(l), d = dauer(l), g = guenstig(), besser = g && g.p < p ? g : null;
  const tipp = besser && el("div", { class: "tipp" }, el("p", null, el("b", null, liste(besser.l)), ` ${besser.l.length > 1 ? "kosten zusammen" : "kostet"} nur ${K.euro(besser.p)}. Sie sparen ${K.euro(p - besser.p)}.`),
    el("button", { type: "button", onclick: () => { wahl[wer] = new Set(besser.l.map(s => s.key)); zeige(); $("summe").querySelector("a").focus(); } }, besser.l.length > 1 ? "So übernehmen" : "Paket nehmen"));
  box.replaceChildren(...[el("div", { class: "zahl" }, el("p", { class: "preis" }, K.euro(p)), el("p", null, `${liste(l)}, etwa ${K.dur(d)}`)), tipp,
    d <= lang ? el("a", { class: "k-btn", href: buche(l) }, "Freie Zeiten ansehen") : el("p", null, "So viel auf einmal planen wir persönlich. ", K.mailUs("Schreiben Sie uns"), "."),
    el("button", { type: "button", class: "weg", onclick: () => { wahl[wer].clear(); zeige(); } }, "Auswahl löschen")].filter(Boolean));
}
function zeige() {
  chips.forEach((b, k) => b.setAttribute("aria-pressed", wahl[wer].has(k)));
  const teile = new Set([...wahl[wer]].flatMap(k => T[k])), an = [...teile].map(t => ORT[t]);
  if (F) F.waehle(an); summe();
}
function reihen() {
  chips.clear();
  const knopf = (s, paket) => { const b = el("button", { type: "button", class: paket ? "paket" : "zone", "aria-pressed": "false", onclick: () => {
    const neu = !wahl[wer].has(s.key); setze(s.key, neu); if (neu && F) { const o = [...new Set(T[s.key].map(t => ORT[t]))]; if (o.every(x => HINTEN.has(x))) wende(true); else if (!o.some(x => HINTEN.has(x))) wende(false); }
  } }, el("span", null, kurz(s)), paket && s.text ? el("small", null, s.text) : "", el("b", null, K.price(s))); chips.set(s.key, b); return b; };
  const pakete = S.services.filter(s => s.key.startsWith(wer + "p-"));
  $("zonen").replaceChildren(...TEIL[wer].map(([titel, ks]) => { const l = ks.split(" ").map(k => svc(wer + "-" + k)).filter(Boolean); return l.length ? el("div", { class: "teil", role: "group", "aria-label": titel }, el("h2", null, titel), el("div", { class: "chips" }, l.map(s => knopf(s)))) : ""; }).filter(Boolean),
    pakete.length ? el("div", { class: "teil", role: "group", "aria-label": "Pakete" }, el("h2", null, "Pakete"), el("div", { class: "pakete" }, pakete.map(s => knopf(s, true)))) : "");
}
function wende(h) { F.wende(h); $("dreh").textContent = h ? "Vorderseite zeigen" : "Rücken zeigen"; }

function person(w) {
  wer = w; document.querySelectorAll("[data-wer]").forEach(b => b.setAttribute("aria-pressed", b.dataset.wer === w));
  const n = w === "f" ? "frau" : "mann", los = () => { if (wer !== w || !F) return; F.laden(n); $("koerper").classList.add("da"); zeige(); };
  if (window.FIGUR && window.FIGUR[n]) los(); else { const s = document.createElement("script"); s.src = "static/figur-" + n + ".js"; s.onload = los; document.head.append(s); }
  reihen(); zeige();
}
$("dreh").addEventListener("click", () => F && wende(!F.hinten()));
document.querySelectorAll("[data-wer]").forEach(b => b.addEventListener("click", () => S && person(b.dataset.wer)));

async function start() {
  $("zonen").replaceChildren(K.skeleton(4)); $("next").replaceChildren(K.skeleton(2));
  try { S = await K.load(); } catch (e) { $("next").replaceChildren(); return K.loadError($("zonen"), e, start); }
  F = figur($("koerper"), (z, klick) => {
    $("hier").textContent = z ? NAME[z] : ""; const k = z && TIPP[wer][z];
    if (klick && k && svc(k)) { const teile = T[k], schon = [...wahl[wer]].filter(x => T[x].some(t => teile.includes(t) || ORT[t] === z)); if (schon.length) { schon.forEach(x => wahl[wer].delete(x)); zeige(); } else setze(k, true);
      if (matchMedia("(min-width:900px)").matches) chips.get(k)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  });
  if (!F) document.body.classList.add("ohne-figur");
  person("f");
  const pflege = S.services.filter(s => s.key.startsWith("g-"));
  $("pflege").replaceChildren(...pflege.map(s => el("li", null, el("h3", null, s.name), el("p", null, s.text), el("p", { class: "preis" }, K.price(s)), el("p", { class: "zeit" }, "etwa " + K.dur(s.min)), el("a", { class: "k-link", href: buche([s]) }, "Zeit aussuchen"))));
  const erst = svc("f-achseln") || S.services[0], tage = S.days.map(d => [d.date, K.slots(d, [erst.id])]).filter(x => x[1].length).slice(0, 3);
  $("next").replaceChildren(...tage.map(([k, sl]) => { const n = Math.max(1, Math.floor(sl.length / 4)); return el("div", null, el("h3", null, K.long(k)), el("div", { class: "k-chips" }, sl.filter((_, i) => i % n === 0).slice(0, 4).map(m => el("a", { href: `termin.html?d=${k}&t=${m}` }, K.hm(m))))); }));
  if (!tage.length) $("next").replaceChildren(el("p", null, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
}
start();
