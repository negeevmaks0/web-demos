/* Laden, Reiter und Ansichten */
import { R, S, VIEWS, api, booking, btn, cur, dlg, el, empty, ext, fill, mode, monday, news, plus, say, skeleton, ui, view, setze } from "./basis.js?e125699853";
import { settings } from "./einstellungen.js?e125699853";
import { calendar, inbox } from "./kalender.js?e125699853";
import { services } from "./leistungen.js?e125699853";
import { team } from "./team.js?e125699853";

let seq = 0, timer = 0, sig = "", root, host;

/* ================= Laden ================= */
const range = () => { const from = monday(cur); return [from, plus(from, 6)]; };
async function loadRange() {
  const [from, to] = range(), n = ++seq;
  const d = ext() ? await api(`bookings?from=${from}&to=${to}`) : { bookings: (S.bookings || []).filter(b => from <= b.date && b.date <= to) };
  if (n !== seq) return false;
  setze({ R: d.bookings.map(booking), Rkey: from });
  return true;
}
async function pull() {
  const d = await api("state");
  setze({ S: d, cur: cur || window.KLOKAL && d.bookings.length && d.bookings.map(b => b.date).sort().find(x => x >= d.today) || d.today });
  ui.net.textContent = "";
  badge();
}
/* Nach jeder Änderung: alles neu holen und die offene Ansicht zeichnen */
async function reload() { await pull(); await loadRange(); render(); }

async function refresh() {
  if (!ui.body || !ui.body.isConnected) return;
  if (!S) return start();
  try {
    await pull();
    if (view === "kalender" || view === "neu") {
      await loadRange();
      const next = JSON.stringify([view, mode, cur, R, S.bookings, S.absences, S.closures, S.team, S.today, Math.floor(S.now / 5)]);
      /* die Ansicht kann während des Ladens gewechselt haben: Formulare nie neu zeichnen */
      if (next !== sig && !dlg.open && (view === "kalender" || view === "neu")) { sig = next; render(true); }
    }
  } catch (x) { ui.net.textContent = x.message; }
}

async function start() {
  fill(ui.body, skeleton());
  try { await pull(); await loadRange(); } catch (x) {
    setze({ S: null });
    return fill(ui.body, empty(el("p", { role: "alert" }, x.message), btn("Noch einmal laden", start)));
  }
  render();
}

function badge() {
  const n = news().length;
  ui.count.hidden = !n; ui.count.textContent = String(n);
}

/* ================= Rahmen ================= */
function show(v) {
  if (!VIEWS.some(x => x[0] === v)) return;
  setze({ view: v }); say("");
  for (const b of ui.tabs.children) b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  if (!S) return;
  render();
  if (v === "kalender" || v === "neu") refresh();
}
function render(quiet) {
  const a = document.activeElement, keep = a && ui.body.contains(a) ? a.dataset.f : null;
  const sc = ui.body.querySelector(".at-calwrap"), left = quiet && sc ? sc.scrollLeft : 0;
  if (view === "kalender") calendar(); else if (view === "neu") inbox(); else if (view === "leistungen") services(); else if (view === "team") team(); else settings();
  const sc2 = ui.body.querySelector(".at-calwrap");
  if (sc2 && left) sc2.scrollLeft = left;
  if (keep && !dlg.open) focusKey(keep);
}
const focusKey = k => { const f = ui.body.querySelector(`[data-f="${k}"]`); if (f) f.focus({ preventScroll: true }); };

function mount(node, _, opt = {}) {
  if (timer) clearInterval(timer);
  root = node; sig = "";
  setze({ S: null, cur: null, view: opt.view || "kalender", mode: "tag" });
  const ui = {
    count: el("span", { class: "at-count", hidden: true }),
    net: el("p", { class: "at-err", role: "alert" }),
    saved: el("p", { class: "at-saved", role: "status" }),
    body: el("div", { class: "at-body" })
  };
  ui.tabs = el("nav", { class: "at-tabs", "aria-label": "Termine verwalten", hidden: opt.nav === false },
    VIEWS.map(([v, t]) => el("button", { type: "button", "data-v": v, "aria-current": v === view ? "page" : null, onclick: () => show(v) }, t, v === "neu" ? ui.count : null)));
  const dlg = el("dialog", { class: "at-dlg", "aria-labelledby": "at-dlgh" });
  setze({ ui, dlg });
  dlg.addEventListener("close", () => {
    if (!S) return;
    if (view === "kalender" || view === "neu") render();
    if (ui.opener) focusKey(ui.opener);
    root.dispatchEvent(new CustomEvent("at-zu", { detail: ui.saved.textContent }));
  });
  fill(root, el("div", { class: "at" }, ui.tabs, ui.net, ui.saved, ui.body));
  /* Der Dialog steht daneben: So geht er auch auf, wenn der Kalender gerade verborgen ist */
  if (host) host.remove();
  root.after(host = el("div", { class: "at" }, dlg));
  timer = setInterval(() => { if (!document.hidden) refresh(); }, 20000);
  return start();
}

export { loadRange, mount, pull, range, refresh, reload, render, show, start };
