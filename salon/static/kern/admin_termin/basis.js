/* Kalender der Verwaltung: Verbindung, Stand und Bausteine. */

/* ================= Verbindung zum Kern: nur hier ändern, wenn sich Namen ändern ================= */
const el = (...a) => K.el(...a), euro = c => K.euro(c), long = d => K.long(d), dur = m => K.dur(m), hm = m => K.hm(m), key = d => K.key(d), date = v => K.date(v);
const short = d => K.short(d), DN = i => K.DN[i], MN = i => K.MN[i];
const base = () => { const m = document.querySelector('meta[name="k-api"]'); return m ? m.content : ""; };
/* Eigene Anfrage statt K.api: K.api wirft can_force aus der Antwort weg. */
async function api(path, method = "GET", body) {
  if (window.KLOKAL) return window.KLOKAL("admin/" + path, method, body);
  const down = "Der Server ist gerade nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.";
  let r;
  try {
    r = await fetch(base() + "api/admin/" + path, {
      method, credentials: base() ? "include" : "same-origin",
      headers: body === undefined ? {} : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
    });
  } catch { throw Object.assign(Error(down), { status: 0 }); }
  const d = await r.json().catch(() => null);
  if (r.status === 401) location.replace("login.html");
  if (!r.ok || d === null) throw Object.assign(Error(d && d.error || down), { status: r.status, field: d && d.field, canForce: !!(d && d.can_force) });
  return d;
}

/* ================= Stand ================= */
const VIEWS = [["kalender", "Kalender"], ["neu", "Neu"], ["leistungen", "Leistungen"], ["team", "Team und Zeiten"], ["einstellungen", "Einstellungen"]];
const STATUS = { gebucht: "Gebucht", erledigt: "Erledigt", fehlt: "Nicht gekommen", abgesagt: "Abgesagt" };
const PX = 1.6, MINH = 48;
let S = null, view = "kalender", mode = "tag", cur = null, R = [], Rkey = "", ui = {}, dlg;
/* Andere Module lesen den Stand direkt und ändern ihn nur hier */
function setze(x) {
  if ("S" in x) S = x.S;
  if ("view" in x) view = x.view;
  if ("mode" in x) mode = x.mode;
  if ("cur" in x) cur = x.cur;
  if ("R" in x) [R, Rkey] = [x.R, x.Rkey];
  if ("ui" in x) [ui, dlg] = [x.ui, x.dlg];
}

const plus = (d, n) => { const x = new Date(date(d)); x.setDate(x.getDate() + n); return key(x); };
const monday = d => plus(d, -((date(d).getDay() + 6) % 7));
const wday = d => date(d).getDay();
const year = d => date(d).getFullYear();
const longY = d => long(d) + (year(d) !== year(S.today) ? " " + year(d) : "");
const uniq = () => "at-" + Math.random().toString(36).slice(2, 9);
/* replaceChildren würde "null" als Text schreiben, darum immer hierüber */
const fill = (node, ...kids) => node.replaceChildren(...kids.flat().filter(x => x != null && x !== false && x !== ""));

/* ---------- Daten vom Server in eine feste Form bringen ---------- */
const teamById = id => S.team.find(t => t.id === id);
const svcById = id => S.services.find(s => s.id === id);
function teamId(b) {
  if (b.team_id != null) return b.team_id;
  if (typeof b.team === "number") return b.team;
  const t = S.team.find(x => x.name === b.team);
  return t ? t.id : null;
}
function booking(b) {
  const items = (b.items || []).map(i => typeof i === "string" ? { name: i, id: (S.services.find(s => s.name === i) || {}).id } : i);
  const who = teamId(b);
  return { ...b, items, who, whoName: (teamById(who) || {}).name || (typeof b.team === "string" ? b.team : ""), note: b.note || "" };
}
const names = b => b.items.map(i => i.name).join(", ");
const absence = a => ({ ...a, who: a.team != null ? (typeof a.team === "object" ? a.team.id : a.team) : a.team_id != null ? a.team_id : null, start: a.start ?? null, end: a.end ?? null });
const ext = () => Array.isArray(S.absences);
const absences = () => (ext() ? S.absences : S.closures || []).map(absence);
const ownHours = t => !!(t && t.hours && Object.keys(t.hours).length);
const started = b => b.date < S.today || (b.date === S.today && b.start <= S.now);
const news = () => (S.bookings || []).map(booking).filter(b => b.src === "online" && !b.seen).sort((a, b) => b.made - a.made);
const priceText = b => b.price_type === "anfrage" ? "Preis auf Anfrage" : (b.price_type === "ab" ? "ab " : "") + euro(b.price);
const whenT = b => `${longY(b.date)}, ${hm(b.start)} bis ${hm(b.start + b.len)} Uhr`;
const canDo = (who, ids) => ids.every(id => { const s = svcById(id); return !s || !s.team || s.team.includes(who); });
const byStart = (a, b) => a.date.localeCompare(b.date) || a.start - b.start;

/* ---------- Arbeitszeiten ---------- */
const isClosed = d => (S.closed || []).some(c => c.from <= d && d <= c.to);
const firmSpans = d => isClosed(d) ? [] : (S.hours[wday(d)] || []);
const cross = (a, b) => a.flatMap(([x, y]) => b.map(([u, v]) => [Math.max(x, u), Math.min(y, v)])).filter(([x, y]) => x < y).sort((p, q) => p[0] - q[0]);
const shifts = (t, d) => ownHours(t) ? cross(firmSpans(d), t.hours[wday(d)] || []) : firmSpans(d);
const awayOn = (who, d) => absences().filter(a => a.from <= d && d <= a.to && (a.who === null || a.who === who));
function workMinutes(t, d) {
  let spans = shifts(t, d);
  for (const a of awayOn(t.id, d)) {
    const x = a.start ?? 0, y = a.end ?? 1440;
    spans = spans.flatMap(([u, v]) => [[u, Math.min(v, x)], [Math.max(u, y), v]]).filter(([u, v]) => u < v);
  }
  return spans.reduce((n, [u, v]) => n + v - u, 0);
}

/* ================= Bausteine ================= */
const btn = (text, onclick, kind, attr) => el("button", { type: "button", class: "at-btn" + (kind ? " at-" + kind : ""), onclick, ...attr }, text);
const errBox = () => el("p", { class: "at-err", role: "alert" });
const acts = (...b) => el("div", { class: "at-acts" }, ...b);
function field(label, input, help) {
  const id = input.id || (input.id = uniq());
  const h = help ? el("p", { class: "at-help", id: id + "h" }, help) : null;
  if (h) input.setAttribute("aria-describedby", id + "h");
  return el("div", { class: "at-field" }, el("label", { for: id }, label), input, h);
}
const input = attr => el("input", { autocomplete: "off", ...attr });
function select(options, value, attr) {
  const s = el("select", attr || {}, options.map(([v, t]) => el("option", { value: String(v) }, t)));
  if (value !== undefined) s.value = String(value);
  return s;
}
const check = (text, checked, attr, extra) => {
  const box = el("input", { type: "checkbox", checked: !!checked, ...attr });
  return { box, row: el("label", { class: "at-check" }, box, el("span", {}, text), extra || null) };
};
const group = (title, ...kids) => el("fieldset", { class: "at-set" }, el("legend", {}, title), ...kids);
const empty = (...kids) => el("div", { class: "at-empty" }, ...kids);
const skeleton = () => el("div", { class: "at-loading", "aria-busy": "true" }, el("span", { class: "at-sr", role: "status" }, "Wird geladen"), [1, 2, 3, 4].map(() => el("div", { class: "at-skel", "aria-hidden": "true" })));

function open(title, ...kids) {
  if (!dlg.open) ui.opener = document.activeElement && document.activeElement.dataset.f;
  fill(dlg, el("h2", { id: "at-dlgh" }, title), ...kids);
  if (!dlg.open) dlg.showModal(); else dlg.querySelector("h2").scrollIntoView({ block: "nearest" });
  const h = dlg.querySelector("h2"); h.tabIndex = -1; h.focus();
  dlg.scrollTop = 0;
}
const close = () => dlg.close();
/* Knopf mit Wartezustand, Fehler erscheinen an der angegebenen Stelle */
const run = (fn, err) => async e => {
  const b = e && e.currentTarget;
  if (b && b.getAttribute("aria-busy")) return;
  if (b) { b.setAttribute("aria-busy", "true"); b.disabled = true; }
  if (err) err.textContent = "";
  try { await fn(); } catch (x) { (err || ui.net).textContent = x.message; if (err) err.scrollIntoView({ block: "nearest" }); }
  if (b) { b.removeAttribute("aria-busy"); b.disabled = false; }
};
function ask(title, text, yes, fn, back) {
  const err = errBox();
  open(title, el("p", { class: "at-sub" }, text), err,
    acts(btn(yes, run(async () => { await fn(); }, err), "dan"), btn("Nein, zurück", back || close)));
}
const say = text => { ui.saved.textContent = text; };
const need = (ok, f, text) => { if (!ok) { if (f) { f.setAttribute("aria-invalid", "true"); f.focus(); f.addEventListener("input", () => f.removeAttribute("aria-invalid"), { once: true }); } throw Error(text); } };

export { DN, MINH, MN, PX, R, Rkey, S, STATUS, VIEWS, absences, acts, api, ask, awayOn, base, booking, btn, byStart, canDo, check, close, cur, date, dlg, dur, el, empty, errBox, euro, ext, field, fill, firmSpans, group, hm, input, key, long, longY, mode, monday, names, need, news, open, ownHours, plus, priceText, run, say, select, setze, shifts, short, skeleton, started, svcById, teamById, teamId, ui, uniq, view, wday, whenT, workMinutes, year };
