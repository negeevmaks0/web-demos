/* Verwaltung: Stand, Server und Bausteine, die alle Bereiche benutzen. */
import { badge, render, warn } from "./rahmen.js?117bbd75d7";

const { el, hm, long, dur, euro } = K;
const $ = id => document.getElementById(id);
const dlg = $("dlg");
let D = null, back = null;

const WD = [1, 2, 3, 4, 5, 6, 0];
/* Bereiche aus admin_termin: eigener Name -> Name dort */
const TERMIN = { tag: "kalender", "termine-neu": "neu", angebot: "leistungen", team: "team", buchung: "einstellungen" };
const REQ_S = { neu: "Neu", kontakt: "In Kontakt", angebot: "Preis geschickt", zusage: "Kunde sagt Ja", erledigt: "Erledigt", abgelehnt: "Abgelehnt", abgesagt: "Vom Kunden zurückgezogen" };
const GRP_S = { angefragt: "Angefragt", bestaetigt: "Bestätigt", abgelehnt: "Abgelehnt", abgesagt: "Abgesagt" };

const has = m => !!D && D.modi.includes(m);
const list = k => D[k] || [];
const W = () => D.worte;

/* ---------- Server ---------- */
async function call(path, method, body) {
  try { return await K.api("admin/" + path, method, body); }
  catch (e) { if (e.status === 401) location.replace("login.html"); throw e; }
}
async function pull() {
  D = await call("state");
  $("net").textContent = "";
  warn();
  badge();
}
async function send(path, method, body, done) {
  await call(path, method, body);
  await pull();
  if (done) $("saved").textContent = done;
  render();
}

/* ---------- Bausteine ---------- */
const head = (title, ...actions) => el("header", null, el("h1", null, title), el("div", { class: "acts" }, actions));
const btn = (cls, text, onclick, attr) => el("button", { type: "button", class: cls, onclick, ...(attr || {}) }, text);
const empty = text => el("p", { class: "empty" }, text);
const label = (text, control, help) => el("label", null, text, control, help ? el("small", { class: "help" }, help) : null);
const input = attr => el("input", attr);
const select = (options, value, attr) => el("select", attr || {}, options.map(([v, t]) => el("option", { value: v, selected: String(v) === String(value) }, t)));
const dl = pairs => el("dl", null, pairs.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => [el("dt", null, k), el("dd", null, v)]));
const telLink = v => v ? el("a", { href: "tel:" + v.replace(/[^\d+]/g, "") }, v) : "";
const mailLink = v => v ? el("a", { href: "mailto:" + v }, v) : "";
const extraRows = x => Object.entries(x.extra || {}).map(([id, v]) => [((D.fields || []).find(f => f.id === id) || { label: id }).label, v]);
const itemNames = x => (x.items || []).map(i => typeof i === "string" ? i : i.name).join(", ");
const offerName = g => typeof g.offer === "number" ? (list("offers").find(o => o.id === g.offer) || {}).name || "Angebot" : g.offer && (g.offer.name || g.offer) || "Angebot";

const open_ = (title, ...kids) => {
  if (!dlg.open) back = document.activeElement && document.activeElement.dataset.f;
  dlg.replaceChildren(el("h2", { id: "dlgh", tabindex: -1 }, title), ...kids.filter(Boolean));
  if (!dlg.open) dlg.showModal(); else $("dlgh").focus();
};
const close = () => dlg.close();
dlg.addEventListener("close", () => {
  render();
  const f = back && $("view").querySelector(`[data-f="${back}"]`);
  (f || $("view")).focus({ preventScroll: true });
});
dlg.addEventListener("click", e => { if (e.target === dlg) close(); });

/* Knopf mit Wartezustand; Fehler stehen beim Knopf. Zweiter Klick tut nichts. */
function action(cls, text, fn, err, attr) {
  const b = btn(cls, text, async () => {
    if (b.disabled) return;
    b.disabled = true;
    if (err) err.textContent = "";
    try { await fn(); } catch (x) { if (err) err.textContent = x.message; else $("net").textContent = x.message; }
    b.disabled = false;
  }, attr);
  return b;
}
const errorLine = () => el("p", { class: "err", role: "alert" });
const need = (ctl, msg) => { ctl.focus(); throw Error(msg); };

function ask(title, text, yes, fn) {
  const err = errorLine();
  open_(title, el("p", { class: "sub" }, text), err, el("div", { class: "acts" }, action("dan", yes, async () => { await fn(); close(); }, err), btn("sec", "Nein, zurück", close)));
}

async function seen(path, x) {
  if (x.seen) return;
  x.seen = true; badge();
  await call(path, "PATCH", { seen: true }).catch(() => { x.seen = false; });
}

/* ---------- Preise und Zahlen ---------- */
const centsIn = v => v ? String(v / 100).replace(".", ",") : "";
function readEuro(ctl, zero) {
  const t = ctl.value.trim().replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(t) || (!zero && +t <= 0)) need(ctl, "Bitte geben Sie einen Preis in Euro ein, zum Beispiel 48 oder 48,50.");
  return Math.round(+t * 100);
}
const moneyInput = v => input({ inputmode: "decimal", maxlength: 8, value: centsIn(v) });
const number = (value, min, max, step) => input({ type: "number", inputmode: "numeric", min, max, step: step || 1, value: value === undefined ? "" : value });
const readInt = (ctl, lo, hi, msg) => { const n = Number(ctl.value); if (!ctl.value || !Number.isInteger(n) || n < lo || n > hi) need(ctl, msg); return n; };
const checks = (title, items, chosen) => {
  const boxes = items.map(x => input({ type: "checkbox", checked: chosen.includes(x.id) }));
  return { node: items.length ? el("fieldset", { class: "svs" }, el("legend", null, title), items.map((x, i) => el("label", { class: "tick" }, boxes[i], el("span", null, x.name)))) : null, value: () => items.filter((_, i) => boxes[i].checked).map(x => x.id) };
};
const dialogForm = (title, nodes, save, remove) => {
  const err = errorLine();
  open_(title, ...nodes, err, el("div", { class: "acts" }, action("pri", "Speichern", async () => { await save(); close(); }, err), btn("sec", "Abbrechen", close), remove ? btn("dan", "Löschen", remove) : null));
};
const erase = (title, text, path) => () => ask(title, text, "Ja, löschen", () => send(path, "DELETE", undefined, "Gelöscht."));

export { $, D, GRP_S, REQ_S, TERMIN, W, WD, action, ask, btn, call, checks, close, dialogForm, dl, dlg, dur, el, empty, erase, errorLine, euro, extraRows, has, head, hm, input, itemNames, label, list, long, mailLink, moneyInput, need, number, offerName, open_, pull, readEuro, readInt, seen, select, send, telLink };
