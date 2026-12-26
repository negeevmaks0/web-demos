/* Übersicht: der Tag auf einen Blick. Nur mit Modus "termin". Dialoge öffnet admin_termin (window.AdminTermin). */
import { $, D, btn, call, el, empty, euro, head, hm, itemNames, list, long, telLink } from "./basis.js?117bbd75d7";
import { newBookings, termin } from "./rahmen.js?117bbd75d7";

const plus = (d, n) => { const x = K.date(d); x.setDate(x.getDate() + n); return K.key(x); };
const LATE = 28, MANY = 6;
let data = null, seq = 0;

/* ---------- Rechnen ---------- */
const live = b => b.status === "gebucht" || b.status === "erledigt";
const byStart = (a, b) => a.date.localeCompare(b.date) || a.start - b.start;
const count = n => n === 1 ? "1 Termin" : n + " Termine";
const price = b => b.price_type === "anfrage" ? "Preis auf Anfrage" : (b.price_type === "ab" ? "ab " : "") + euro(b.price);
/* Erwartete Summe der Termine, keine Kasse. "ab", sobald ein Preis noch offen ist */
const sum = rows => (rows.some(b => b.price_type !== "fix") ? "ab " : "") + euro(rows.reduce((n, b) => n + b.price, 0));
const hours = m => (Math.round(m / 6) / 10).toLocaleString("de-DE") + " Std.";
const who = id => (list("team").find(t => t.id === id) || {}).name || "";
const dayName = d => d === D.today ? "Heute" : d === plus(D.today, 1) ? "Morgen" : long(d);

/* Wer zuletzt vor mindestens vier Wochen da war und nichts Neues geplant hat, zuletzt Dagewesene zuerst */
function due(old) {
  const seen = new Set(), out = [], limit = plus(D.today, -LATE), all = new Map([...old, ...list("bookings")].map(b => [b.id, b]));
  for (const b of [...all.values()].filter(live).sort(byStart).reverse()) {
    const marks = window.AdminTermin.marks(b), known = marks.some(m => seen.has(m));
    marks.forEach(m => seen.add(m));
    if (!known && b.date <= limit) out.push(b);
  }
  return out;
}
/* Lücken, in die mindestens die kürzeste Leistung passt */
function gaps(day) {
  const min = Math.min(...list("services").map(s => s.min)), r = D.raster || 15;
  return day.free.map(([p, a, z]) => ({ who: p, start: Math.ceil(a / r) * r, end: z })).filter(g => g.end - g.start >= min).sort((a, b) => a.start - b.start || a.who - b.who);
}

/* Vergangene Termine. Der Server gibt höchstens 62 Tage auf einmal */
const past = async months => (await Promise.all(Array.from({ length: months / 2 }, (_, i) => call(`bookings?from=${plus(D.today, -61 * (i + 1))}&to=${plus(D.today, -61 * i - 1)}`)))).flatMap(x => x.bookings);

async function load() {
  const t = D.today, mine = ++seq;
  const [free, old] = await Promise.all([call(`free?from=${t}&to=${plus(t, 20)}`), past(6)]);
  if (mine === seq) data = { days: free.days, old };
  return mine === seq;
}

/* ---------- Handlungen ---------- */
const act = (name, ...a) => async e => {
  const b = e.currentTarget;
  if (b.getAttribute("aria-busy")) return;
  b.setAttribute("aria-busy", "true"); $("net").textContent = "";
  try { await termin(); await window.AdminTermin[name](...a); if (name === "tag") location.hash = "tag"; } catch (x) { $("net").textContent = x.message; }
  b.removeAttribute("aria-busy");
};
const card = (cls, title, ...kids) => el("section", { class: "ub-card ub-" + cls }, el("h2", null, title), kids);
const line = (key, time, title, sub, side, go) => el("li", null, el("button", { type: "button", class: "ub-row", "data-f": key, onclick: go }, el("span", { class: "ub-time" }, time), el("b", null, title), el("span", { class: "ub-what" }, sub), el("span", { class: "ub-side" }, side)));

/* ---------- Teile ---------- */
function today(day, rows) {
  const free = day ? day.free.reduce((n, [, a, z]) => n + z - a, 0) : 0;
  const fact = (name, value) => el("div", null, el("dt", null, name), el("dd", null, value));
  return el("dl", { class: "ub-facts" }, fact("Termine", String(rows.length)), fact("Erwartet", sum(rows)), fact("Noch frei", hours(free)));
}
function next() {
  const b = list("bookings").filter(x => x.status === "gebucht" && (x.date > D.today || x.date === D.today && x.start >= D.now)).sort(byStart)[0];
  if (!b) return card("next", "Als Nächstes", empty("Kein Termin geplant."));
  return card("next", "Als Nächstes",
    el("p", { class: "ub-when" }, `${dayName(b.date)}, ${hm(b.start)} Uhr`), el("p", { class: "ub-name" }, b.name),
    el("p", { class: "ub-what" }, [itemNames(b), price(b), who(b.team) && "bei " + who(b.team)].filter(Boolean).join(", ")),
    b.tel ? el("p", { class: "ub-tel" }, telLink(b.tel)) : null,
    el("div", { class: "acts" }, btn("pri", "Öffnen", act("karte", b), { "data-f": "ub-next" })));
}
const plan = (day, rows) => card("day", "Termine", rows.length
  ? el("ul", { class: "ub-list" }, rows.map(b => line("ub-b" + b.id, hm(b.start), b.name, itemNames(b), b.status === "erledigt" ? "Erledigt" : price(b), act("karte", b))))
  : empty("Noch keine Termine an diesem Tag."));
function open(day) {
  const g = day ? gaps(day) : [];
  return card("gaps", "Freie Lücken", g.length
    ? el("div", { class: "ub-chips" }, g.map((x, i) => btn("sec ub-chip", [el("b", null, `${hm(x.start)} bis ${hm(x.end)}`), list("team").length > 1 ? el("span", null, who(x.who)) : null], act("neu", { day: day.date, start: x.start, who: x.who }), { "data-f": "ub-g" + i })))
    : empty("Keine freie Zeit an diesem Tag."));
}
function fresh() {
  const n = newBookings().sort((a, b) => b.made - a.made);
  return card("new", "Neu eingegangen", n.length
    ? [el("ul", { class: "ub-list" }, n.slice(0, 4).map(b => line("ub-n" + b.id, `${K.short(b.date)} ${hm(b.start)}`, b.name, itemNames(b), b.status === "abgesagt" ? "Abgesagt" : price(b), act("karte", b)))),
      el("p", { class: "ub-more" }, el("a", { href: "#neu" }, n.length === 1 ? "Zur Liste" : `Alle ${n.length} ansehen`))]
    : empty("Alles gesehen."));
}
function again(old) {
  const all = due(old);
  return card("again", "Zeit für den nächsten Termin", el("p", { class: "sub" }, "Letzter Termin vor 4 Wochen oder mehr, noch kein neuer geplant."), all.length
    ? [el("ul", { class: "ub-list" }, all.slice(0, MANY).map(b => el("li", { class: "ub-again" },
        el("b", null, b.name), el("span", { class: "ub-what" }, `Vor ${Math.floor((K.date(D.today) - K.date(b.date)) / 604800000 + .02)} Wochen, ${itemNames(b)}`),
        btn("sec", "Termin planen", act("plane", b), { "data-f": "ub-p" + b.id, "aria-label": "Termin planen für " + b.name })))),
      all.length > MANY ? el("p", { class: "sub ub-more" }, `Und ${all.length - MANY} weitere.`) : null]
    : empty("Gerade niemand."));
}
function week(days) {
  const cols = Array.from({ length: 7 }, (_, i) => plus(D.today, i)).map(d => ({ d, rows: list("bookings").filter(b => b.date === d && live(b)), open: days.some(x => x.date === d) }));
  const top = Math.max(1, ...cols.map(c => c.rows.reduce((n, b) => n + b.price, 0)));
  return card("week", "Die nächsten 7 Tage", el("div", { class: "ub-week" }, cols.map(({ d, rows, open: on }) => {
    const zu = (D.closed || []).some(x => x.from <= d && d <= x.to), text = rows.length || on || d === D.today && !zu ? count(rows.length) : "Geschlossen";
    return el("button", { type: "button", class: "ub-col", "data-f": "ub-d" + d, onclick: act("tag", d), "aria-label": `${long(d)}: ${text}${rows.length ? ", erwartet " + sum(rows) : ""}` },
      el("span", { class: "ub-bar", "aria-hidden": "true", css: { "--h": Math.round(rows.reduce((n, b) => n + b.price, 0) / top * 100) + "%" } }),
      el("b", null, K.short(d)), el("span", null, text), el("span", { class: "ub-sum" }, rows.length ? sum(rows) : ""));
  })));
}

function draw(box) {
  /* Heute, oder der nächste offene Tag, wenn heute zu ist oder der Arbeitstag vorbei ist */
  const day = data.days[0], d = day ? day.date : D.today, rows = list("bookings").filter(b => b.date === d && live(b)).sort(byStart);
  const a = document.activeElement, keep = a && box.contains(a) ? a.dataset.f : null;
  box.replaceChildren(
    el("p", { class: "ub-date" }, d === D.today ? "Heute, " + long(d) : `${long(d)}. Heute ist geschlossen oder schon Feierabend, darum sehen Sie den nächsten Arbeitstag.`),
    today(day, rows),
    el("div", { class: "ub-grid" }, el("div", { class: "ub-main" }, next(), plan(day, rows), open(day)), el("div", { class: "ub-side-col" }, fresh(), again(data.old))),
    week(data.days));
  if (keep) { const f = box.querySelector(`[data-f="${keep}"]`); if (f) f.focus({ preventScroll: true }); }
}

function overview() {
  const box = el("div", { class: "ub" });
  if (data) draw(box); else box.append(el("p", { class: "sub", role: "status" }, "Wird geladen"));
  load().then(ok => { if (ok && box.isConnected) draw(box); }, x => { $("net").textContent = x.message; });
  return [head("Übersicht", btn("pri", "Termin eintragen", act("neu", {}), { "data-f": "ub-add" })), box];
}

export { act, byStart, live, overview, past };
