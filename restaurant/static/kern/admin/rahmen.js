/* Rahmen, Menü und Start. Alle Regeln prüft der Server, hier steht nur die Anzeige. Nur Bereiche eingeschalteter Arten erscheinen. */
import { $, D, TERMIN, W, btn, dlg, el, has, list, pull } from "./basis.js?117bbd75d7";
import { groups, inbox, requests } from "./eingang.js?117bbd75d7";
import { hotel } from "./hotel.js?117bbd75d7";
import { menu } from "./karte.js?117bbd75d7";
import { account, logout } from "./konto.js?117bbd75d7";
import { customers } from "./kunden.js?117bbd75d7";
import { services } from "./leistungen.js?117bbd75d7";
import { overview } from "./uebersicht.js?117bbd75d7";
import { website } from "./website.js?117bbd75d7";
import { times } from "./zeiten.js?117bbd75d7";

let view = "", last = "", kasten = null;

/* ---------- Rahmen ---------- */
function sections() {
  const t = has("termin"), more = has("anfrage") || has("gruppe") || has("hotel"), any = t || more;
  return [
    t && ["start", "Übersicht", overview],
    t && ["tag", "Kalender"],
    any && ["neu", "Neu", more ? inbox : null],
    has("anfrage") && ["anfragen", "Anfragen", requests],
    has("gruppe") && ["gruppen", "Gruppen", groups],
    has("hotel") && ["hotel", "Tierhotel", hotel],
    t ? ["angebot", W().leistungen] : has("anfrage") && ["leist", W().leistungen, services],
    has("karte") && ["karte", "Speisekarte", menu],
    t && ["team", "Team"],
    t && ["buchung", "Buchung"],
    ["zeiten", "Öffnungszeiten", times],
    any && ["kunden", "Kunden", customers],
    ["website", "Website", website],
    !window.KLOKAL && ["konto", "Konto", account]
  ].filter(Boolean);
}
const home = () => sections()[0][0];
/* "termine-neu" hat keinen eigenen Menüpunkt: es ist die Liste neuer Termine neben Anfragen und Gruppen */
const part = () => {
  const h = location.hash.slice(1);
  return h === "termine-neu" && has("termin") || sections().some(s => s[0] === h) ? h : home();
};

function nav() {
  $("nav").replaceChildren(...sections().map(([id, name]) => el("a", { href: "#" + id, "data-v": id }, name, id === "neu" ? el("span", { id: "count", hidden: true }) : null)));
  $("home").href = "#" + home();
  badge();
}
const newBookings = () => list("bookings").filter(b => b.src === "online" && !b.seen);
const news = () => [
  ...list("requests").filter(b => !b.seen).map(x => ({ kind: "r", x })),
  ...list("groups").filter(b => !b.seen).map(x => ({ kind: "g", x })),
  ...list("stays").filter(b => !b.seen).map(x => ({ kind: "h", x }))
].sort((a, b) => (b.x.made || 0) - (a.x.made || 0));
function badge() {
  const c = $("count");
  if (!c) return;
  const n = news().length + newBookings().length;
  c.hidden = !n; c.textContent = n;
}
function warn() {
  const m = D.mail || {}, n = m.unsent || 0;
  const text = n ? `${n === 1 ? "Eine E-Mail wurde" : n + " E-Mails wurden"} noch nicht verschickt.${m.error ? " Grund: " + m.error : ""} ` : "";
  const box = $("warn");
  box.hidden = !n;
  if (box.dataset.t !== text) { box.dataset.t = text; box.replaceChildren(text, el("a", { href: "#konto" }, "E-Mail-Einstellungen prüfen")); }
}

/* Kalender, Team und Buchungsregeln zeichnet admin_termin in seinem eigenen Kasten */
function termin(name = "kalender") {
  if (!kasten) {
    kasten = window.AdminTermin.mount($("termin"), K, { nav: false, view: name });
    /* Ein Dialog aus Übersicht oder Kunden ist zu: neu laden und die Meldung zeigen */
    $("termin").addEventListener("at-zu", e => { if (view === "start" || view === "kunden") pull().then(() => { render(); $("saved").textContent = e.detail; }, x => { $("net").textContent = x.message; }); });
  }
  return kasten;
}
function showTermin(name) {
  if (!kasten) return termin(name);
  window.AdminTermin.show(name); window.AdminTermin.refresh();
}
const snapshot = () => JSON.stringify(D, (k, v) => k === "now" ? 0 : v);

function render() {
  const s = sections().find(x => x[0] === view), name = view === "neu" ? "neu" : TERMIN[view];
  const own = !(s && s[2]) && has("termin");
  $("termin").hidden = !own;
  $("view").hidden = own;
  document.querySelectorAll("[data-v]").forEach(b => b.dataset.v === (view === "termine-neu" ? "neu" : view) ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (own) { showTermin(name); return; }
  if (!s) return;
  const a = document.activeElement, keep = a && a.dataset && a.dataset.f;
  $("view").replaceChildren(...[s[2]()].flat().filter(Boolean));
  if (keep) { const f = $("view").querySelector(`[data-f="${keep}"]`); if (f) f.focus({ preventScroll: true }); }
  last = snapshot();
}
function go() {
  if (!D) return;
  if (dlg.open) dlg.close();
  view = part();
  $("saved").textContent = "";
  render();
  const jetzt = $("nav").querySelector("[aria-current]");
  if (jetzt) $("nav").scrollLeft = jetzt.offsetLeft - ($("nav").clientWidth - jetzt.offsetWidth) / 2; // Handy: Menü ist eine Reihe zum Wischen
  scrollTo(0, 0);
}

const out = document.querySelector(".foot .out");
if (window.KLOKAL) out.replaceWith(el("a", { href: "index.html", class: "zur" }, "Zur Website")); // ohne Server gibt es keine Anmeldung
else out.onclick = logout;
addEventListener("hashchange", go);

/* alle 20 Sekunden nach Neuem schauen; Formulare werden dabei nicht überschrieben */
setInterval(() => {
  if (document.hidden || dlg.open || !view) return;
  pull().then(() => { if (["start", "neu", "anfragen", "gruppen", "hotel"].includes(view) && !$("view").hidden && (view === "start" || last !== snapshot())) render(); }, e => { $("net").textContent = e.message; });
}, 20000);
const begin = () => pull().then(() => { nav(); go(); }, e => { $("net").replaceChildren(e.message + " ", btn("sec", "Noch einmal", begin)); });
begin();

export { badge, newBookings, news, part, render, termin, warn };
