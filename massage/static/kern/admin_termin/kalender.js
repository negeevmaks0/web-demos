/* Tag, Woche und die Liste neuer Termine */
import { DN, MINH, MN, PX, R, Rkey, S, STATUS, absences, awayOn, btn, byStart, cur, date, el, empty, euro, ext, fill, firmSpans, hm, input, long, longY, mode, monday, names, news, plus, say, shifts, short, skeleton, teamById, ui, view, wday, whenT, workMinutes, year, setze } from "./basis.js?117bbd75d7";
import { loadRange, range, render, show } from "./rahmen.js?117bbd75d7";

import { detail, newBooking } from "./termin.js?117bbd75d7";

/* ================= Kalender ================= */
async function go(day, m) {
  setze({ cur: day, mode: m || mode });
  say("");
  if (Rkey !== monday(cur)) {
    const box = ui.body.querySelector(".at-calbox");
    if (box) fill(box, skeleton());
    try { if (!await loadRange()) return; } catch (x) { ui.net.textContent = x.message; if (box) fill(box, empty(el("p", {}, "Die Termine konnten nicht geladen werden."), btn("Noch einmal laden", () => go(cur)))); return; }
    ui.net.textContent = "";
  }
  if (view === "kalender") render();
}

function calendar() {
  const week = mode === "woche", [from, to] = range(), step = week ? 7 : 1;
  const title = week ? `${short(from)} bis ${short(to)} ${year(to)}` : (cur === S.today ? "Heute, " : "") + longY(cur);
  const pickDate = input({ type: "date", value: cur, "data-f": "date", "aria-label": "Datum wählen", onchange: e => { if (e.target.value) go(e.target.value); } });
  const nav = el("div", { class: "at-tools" },
    el("div", { class: "at-nav" },
      btn("←", () => go(plus(cur, -step)), "icon", { "data-f": "prev", "aria-label": week ? "Eine Woche zurück" : "Einen Tag zurück" }),
      btn("Heute", () => go(S.today), "", { "data-f": "today" }),
      btn("→", () => go(plus(cur, step)), "icon", { "data-f": "next", "aria-label": week ? "Eine Woche weiter" : "Einen Tag weiter" }),
      pickDate),
    el("div", { class: "at-seg", role: "group", "aria-label": "Ansicht" },
      [["tag", "Tag"], ["woche", "Woche"]].map(([m, t]) => el("button", { type: "button", "data-f": "m" + m, "aria-pressed": String(mode === m), onclick: () => go(cur, m) }, t))),
    btn("Termin eintragen", () => newBooking(), "pri", { "data-f": "new" }));
  const box = el("div", { class: "at-calbox" });
  if (!S.team.length) fill(box, empty(el("p", {}, "Noch ist niemand im Team. Legen Sie zuerst eine Person an."), btn("Zu Team und Zeiten", () => show("team"))));
  else if (week) fill(box, weekGrid());
  else fill(box, dayView());
  const old = !ext() && from < S.today ? el("p", { class: "at-hint" }, "Vergangene Termine zeigt dieser Server noch nicht vollständig an.") : null;
  fill(ui.body, el("h2", { class: "at-title" }, title), nav, old, box);
}

function dayView() {
  const all = R.filter(b => b.date === cur).sort(byStart), live = all.filter(b => b.status !== "abgesagt"), gone = all.filter(b => b.status === "abgesagt");
  const lanes = S.team.map(t => ({ t, list: live.filter(b => b.who === t.id) }));
  const rest = live.filter(b => !teamById(b.who));
  if (rest.length) lanes.push({ t: { id: -1, name: "Ohne Zuordnung", hours: {} }, list: rest });
  /* Raster so weit, dass alles sichtbar ist, auch Termine außerhalb der Zeiten */
  const marks = [];
  lanes.forEach(({ t }) => shifts(t, cur).forEach(([a, b]) => marks.push(a, b)));
  firmSpans(cur).forEach(([a, b]) => marks.push(a, b));
  live.forEach(b => marks.push(b.start, b.start + Math.max(b.len, MINH / PX)));
  S.team.forEach(t => awayOn(t.id, cur).forEach(a => { if (a.start !== null) marks.push(a.start, a.end); }));
  if (!marks.length) marks.push(540, 1080);
  const lo = Math.floor(Math.min(...marks) / 60) * 60, hi = Math.min(1440, Math.ceil(Math.max(...marks) / 60) * 60), H = (hi - lo) * PX;
  const y = m => (m - lo) * PX;
  const block = (cls, a, b, text) => el("div", { class: cls, css: { top: y(a) + "px", height: (b - a) * PX + "px" } }, text ? el("span", {}, text) : null);

  const hours = el("div", { class: "at-hours", "aria-hidden": "true", css: { height: H + "px" } });
  for (let m = lo; m < hi; m += 60) hours.append(el("span", { css: { top: y(m) + "px" } }, hm(m)));

  const cols = lanes.map(({ t, list }) => {
    const lane = el("div", { class: "at-lane", css: { height: H + "px", "--hour": 60 * PX + "px" } });
    const work = t.id === -1 ? [[lo, hi]] : shifts(t, cur);
    let at = lo;
    for (const [a, b] of [...work, [hi, hi]]) {
      if (a > at) lane.append(block("at-off", at, a, work.length === 0 ? (firmSpans(cur).length ? "Frei" : "Geschlossen") : at > lo && a < hi ? "Pause" : ""));
      at = Math.max(at, b);
    }
    for (const a of awayOn(t.id, cur)) {
      const s = a.start ?? lo, e = a.end ?? hi;
      lane.append(block("at-away", Math.max(s, lo), Math.min(e, hi), (a.reason || "Abwesend") + (a.start === null ? ", ganzer Tag" : `, ${hm(s)} bis ${hm(e)}`)));
    }
    if (cur === S.today && S.now > lo && S.now < hi) lane.append(el("div", { class: "at-now", css: { top: y(S.now) + "px" } }));
    for (const p of layout(list)) {
      const b = p.b, h = Math.max(b.len * PX, MINH), isNew = b.src === "online" && !b.seen;
      /* Alles steht im Kasten, die Höhe schneidet ab: zuerst Zeit und Name, dann Leistung, dann Dauer und Stand */
      const lines = [el("b", {}, hm(b.start) + " " + b.name), el("span", {}, names(b)),
        el("span", { class: "at-x" }, (isNew ? "Neu, " : b.status !== "gebucht" ? STATUS[b.status] + ", " : "") + "bis " + hm(b.start + b.len) + (b.price_type === "anfrage" ? "" : ", " + (b.price_type === "ab" ? "ab " : "") + euro(b.price)))];
      lane.append(el("button", {
        type: "button", "data-f": "b" + b.id, class: "at-apt" + (isNew ? " at-new" : "") + (b.status !== "gebucht" ? " at-done" : ""),
        css: { top: y(b.start) + 1 + "px", height: h - 2 + "px", left: `calc(${p.col / p.cols * 100}% + 3px)`, width: `calc(${100 / p.cols}% - 6px)` },
        "aria-label": `${hm(b.start)} bis ${hm(b.start + b.len)} Uhr, ${b.name}, ${names(b)}, bei ${t.name}, ${STATUS[b.status]}${isNew ? ", neu" : ""}`,
        onclick: () => detail(b)
      }, ...lines));
    }
    return lane;
  });

  const cal = el("div", { class: "at-cal", css: { "--n": String(lanes.length) } }, el("div", { class: "at-hd at-corner" }), lanes.map(l => el("div", { class: "at-hd" }, l.t.name)), hours, cols);
  const wrap = el("div", { class: "at-calwrap", tabindex: 0, role: "region", "aria-label": "Tageskalender, nach Personen" }, cal);

  const done = list => { const known = list.filter(b => b.price_type !== "anfrage"); return (known.some(b => b.price_type === "ab") ? "ab " : "") + euro(known.reduce((n, b) => n + b.price, 0)); };
  const planned = live.filter(b => b.status !== "fehlt");
  const capacity = S.team.reduce((n, t) => n + workMinutes(t, cur), 0), booked = live.reduce((n, b) => n + b.len, 0);
  const stat = (a, b) => el("div", {}, el("dt", {}, a), el("dd", {}, b));
  const stats = el("dl", { class: "at-stats" },
    stat("Termine", String(live.length)), stat("Umsatz geplant", done(planned)), stat("Davon erledigt", done(live.filter(b => b.status === "erledigt"))),
    stat("Ausgelastet", capacity ? Math.round(booked / capacity * 100) + " %" : "Kein Dienst"));
  const main = el("div", { class: "at-daymain" },
    live.length ? null : el("p", { class: "at-hint" }, firmSpans(cur).length ? "Noch keine Termine an diesem Tag. Mit „Termin eintragen“ legen Sie einen an." : "An diesem Tag ist geschlossen. Blättern Sie weiter oder tragen Sie einen Termin von Hand ein."),
    stats, wrap,
    planned.some(b => b.price_type === "anfrage") ? el("p", { class: "at-help" }, "Termine mit Preis auf Anfrage sind im Umsatz nicht mitgezählt.") : null,
    gone.length ? el("section", { class: "at-gone" }, el("h3", {}, "Abgesagt an diesem Tag"), gone.map(b => row(b))) : null);
  return el("div", { class: "at-day" }, main, el("aside", { class: "at-side", "aria-label": "Woche im Überblick" }, el("h3", {}, "Diese Woche"), weekGrid(true)));
}

/* Gleichzeitige Termine einer Spalte nebeneinander legen, damit nichts übereinander liegt */
function layout(list) {
  const out = [];
  let group = [], ends = [], until = -1;
  const flush = () => { group.forEach(p => p.cols = ends.length); out.push(...group); group = []; ends = []; };
  for (const b of [...list].sort(byStart)) {
    const end = b.start + Math.max(b.len, MINH / PX);
    if (b.start >= until) flush();
    let col = ends.findIndex(e => e <= b.start);
    if (col < 0) col = ends.length;
    ends[col] = end; until = Math.max(until, end);
    group.push({ b, col });
  }
  flush();
  return out;
}

function weekGrid(side) {
  const [from] = range();
  return el("div", { class: side ? "at-weeklist" : "at-week" }, Array.from({ length: 7 }, (_, i) => {
    const d = plus(from, i), list = R.filter(b => b.date === d && b.status !== "abgesagt").sort(byStart);
    const away = absences().filter(a => a.from <= d && d <= a.to);
    const head = el("button", { type: "button", class: "at-wd", "data-f": (side ? "s" : "w") + d, "aria-current": d === cur ? "date" : null, onclick: () => go(d, "tag") },
      el("b", {}, `${DN(wday(d)).slice(0, 2)} ${date(d).getDate()}. ${MN(date(d).getMonth()).slice(0, 3)}`),
      el("span", {}, list.length === 1 ? "1 Termin" : list.length + " Termine"));
    if (side) return head;
    return el("section", { class: "at-wcol" + (d === S.today ? " at-today" : ""), "aria-label": long(d) }, head,
      away.map(a => el("p", { class: "at-wabs" }, `${a.who === null ? "Alle" : (teamById(a.who) || {}).name || ""}: ${a.reason || "Abwesend"}${a.start === null ? "" : `, ${hm(a.start)} bis ${hm(a.end)}`}`)),
      list.map(b => el("button", { type: "button", "data-f": "b" + b.id, class: "at-witem" + (b.src === "online" && !b.seen ? " at-new" : "") + (b.status !== "gebucht" ? " at-done" : ""), onclick: () => detail(b) },
        el("b", {}, hm(b.start) + " " + b.name), el("span", {}, [b.whoName, names(b)].filter(Boolean).join(", ")))),
      list.length ? null : el("p", { class: "at-wnone" }, firmSpans(d).length ? "Alles frei" : "Geschlossen"));
  }));
}

const row = (b, back, mark) => el("button", { type: "button", class: "at-item", "data-f": "r" + b.id, onclick: () => detail(b, back) },
  el("b", {}, b.name), el("span", {}, [whenT(b), b.whoName, names(b)].filter(Boolean).join(", ")), mark ? el("em", {}, mark) : null);

/* ================= Neu ================= */
function inbox() {
  const n = news();
  fill(ui.body, el("h2", { class: "at-title" }, "Neue Termine"),
    n.length ? el("div", { class: "at-list" }, n.map(b => row(b, null, b.status === "abgesagt" ? "Abgesagt" : "Neu")))
      : empty(el("p", {}, "Keine neuen Termine. Online-Buchungen erscheinen hier von selbst."), btn("Zum Kalender", () => show("kalender"))));
}

export { calendar, go, inbox, row };
