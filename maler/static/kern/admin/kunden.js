/* Kunden: Liste aus den Terminen, darunter Auskunft und Löschung */
import { $, D, action, ask, btn, call, el, empty, errorLine, euro, has, head, input, label, list, long, need, pull } from "./basis.js?a19d5f34a5";
import { act, byStart, live, past } from "./uebersicht.js?a19d5f34a5";

const MONTHS = 24, MANY = 60;
let found = null, query = "", people = null, wish = "", all = false;

/* ---------- Liste ---------- */
const digits = v => (v || "").replace(/\D/g, "").replace(/^(0049|49|0)/, "");
const day = d => K.short(d) + (d.slice(0, 4) === D.today.slice(0, 4) ? "" : " " + d.slice(0, 4));
const total = rows => rows.reduce((n, b) => n + b.price, 0);
/* Eine Zeile je Person: gleiche E-Mail oder Nummer, ohne beides der genaue Name */
function persons(rows) {
  const by = new Map();
  for (const b of rows) {
    const marks = window.AdminTermin.marks(b), same = [...new Set(marks.map(m => by.get(m)).filter(Boolean))], p = { rows: [b, ...same.flatMap(x => x.rows)], marks: [...marks, ...same.flatMap(x => x.marks)] };
    p.marks.forEach(m => by.set(m, p));
  }
  return [...new Set(by.values())].map(p => {
    const mine = p.rows.sort(byStart), good = mine.filter(live), was = b => b.date < D.today || b.date === D.today && b.start <= D.now;
    const last = good.filter(was).pop(), next = good.find(b => !was(b)), get = k => (mine.filter(b => b[k]).pop() || {})[k] || "";
    return { name: get("name"), tel: get("tel"), mails: mine.map(b => b.email || "").join(" ").toLowerCase(), tels: mine.map(b => digits(b.tel)), n: good.length, last, next, open: next || last || mine[mine.length - 1],
      done: total(good.filter(b => b.status === "erledigt")), due: total(good.filter(b => b.status === "gebucht")) };
  }).sort((a, b) => (b.last ? b.last.date : "").localeCompare(a.last ? a.last.date : "") || a.name.localeCompare(b.name, "de"));
}
function card(p) {
  const fact = (k, v) => el("span", { class: "ku-fact" }, el("small", null, k), " ", v);
  return el("li", null, el("button", { type: "button", class: "ku-row", "data-f": "ku" + p.open.id, onclick: act("karte", p.open) },
    el("span", { class: "ku-who" }, el("b", null, p.name), el("span", { class: "ku-tel" }, p.tel)),
    el("span", { class: "ku-count" }, p.n === 1 ? "1 Termin" : p.n + " Termine"),
    fact("Letzter Termin", p.last ? day(p.last.date) : "Noch keiner"), fact("Nächster Termin", p.next ? day(p.next.date) : "Nicht geplant"),
    el("span", { class: "ku-sum" }, fact("Erledigt", euro(p.done)), fact("Erwartet", euro(p.due)))));
}
function directory() {
  const q = input({ type: "search", value: wish, maxlength: 80, "data-f": "ku-q", autocomplete: "off" }), out = el("div", { class: "ku-out" }), info = el("p", { class: "sub", role: "status" }, "Wird geladen");
  const show = () => {
    if (!people) return;
    const w = wish.trim().toLowerCase(), n = /^[\d+ ()/.-]+$/.test(w) ? digits(w) : "", hit = people.filter(p => !w || p.name.toLowerCase().includes(w) || p.mails.includes(w) || n && p.tels.some(t => t.includes(n)));
    info.textContent = hit.length === 1 ? "1 Person" : hit.length + " Personen";
    const some = all ? hit : hit.slice(0, MANY);
    out.replaceChildren(some.length ? el("ul", { class: "ku-list" }, some.map(card)) : empty(w ? "Niemand gefunden." : "Noch keine Termine."),
      ...(some.length < hit.length ? [btn("sec ku-more", `Alle ${hit.length} anzeigen`, () => { all = true; show(); })] : []));
  };
  q.addEventListener("input", () => { wish = q.value; show(); });
  show();
  past(MONTHS).then(old => {
    if (!out.isConnected) return;
    people = persons([...new Map([...old, ...list("bookings")].map(b => [b.id, b])).values()]);
    const a = document.activeElement, keep = a && out.contains(a) ? a.dataset.f : null;
    show();
    const f = keep && out.querySelector(`[data-f="${keep}"]`);
    if (f) f.focus({ preventScroll: true });
  }, x => { info.textContent = ""; $("net").textContent = x.message; });
  return el("section", { class: "ku" }, el("p", { class: "sub" }, "Alle Personen mit einem Termin in den letzten 2 Jahren oder in Zukunft."), label("Name, Telefon oder E-Mail", q), info, out);
}

/* ---------- Auskunft und Löschung ---------- */
function customers() {
  const q = input({ type: "search", value: query, maxlength: 80, "data-f": "q", autocomplete: "off" }), err = errorLine(), out = el("div");
  const search = async () => {
    query = q.value.trim();
    if (query.length < 3) need(q, "Bitte geben Sie mindestens 3 Zeichen ein.");
    found = await call("customers?q=" + encodeURIComponent(query));
    show();
  };
  const show = () => {
    if (!found) return out.replaceChildren();
    if (!found.length) return out.replaceChildren(empty("Nichts gefunden. Prüfen Sie die Schreibweise oder suchen Sie mit Telefon oder E-Mail."));
    const boxes = found.map(() => input({ type: "checkbox", checked: true }));
    const refs = () => found.filter((_, i) => boxes[i].checked).map(x => ({ kind: x.kind, id: x.id }));
    out.replaceChildren(
      el("p", { class: "sub", role: "status" }, found.length === 1 ? "1 Eintrag" : found.length + " Einträge"),
      el("ul", { class: "plain" }, found.map((x, i) => el("li", null, el("label", { class: "tick" }, boxes[i], el("span", null, [x.name, x.tel, x.email, x.date ? long(x.date) : "", x.what].filter(Boolean).join(", ")))))),
      el("div", { class: "acts" },
        action("sec", "Daten herunterladen", async () => {
          const data = await call("customers/export?q=" + encodeURIComponent(query));
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), a = el("a", { href: url, download: "kunde.json" });
          document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
        }, err),
        btn("dan", "Ausgewählte löschen", () => {
          const r = refs();
          if (!r.length) { err.textContent = "Bitte kreuzen Sie mindestens einen Eintrag an."; return; }
          ask("Endgültig löschen?", `${r.length === 1 ? "1 Eintrag wird" : r.length + " Einträge werden"} mit allen Angaben gelöscht. Das kann man nicht zurückholen.`, "Ja, endgültig löschen", async () => {
            await call("customers/erase", "POST", { refs: r });
            found = null; await pull(); $("saved").textContent = "Gelöscht.";
          });
        }, { "data-f": "erase" })));
  };
  const form = el("form", { class: "search", role: "search", novalidate: true }, label("Name, Telefon oder E-Mail", q), el("button", { class: "pri", "data-f": "find" }, "Suchen"));
  form.addEventListener("submit", e => { e.preventDefault(); err.textContent = ""; search().catch(x => { err.textContent = x.message; }); });
  show();
  return [head("Kunden"), has("termin") ? directory() : null,
    el("section", { class: "ku-privacy" }, el("h2", null, "Auskunft und Löschung"), el("p", { class: "sub" }, "Wenn jemand wissen will, was gespeichert ist, oder die Löschung verlangt."), form, err, out)];
}

export { customers };
