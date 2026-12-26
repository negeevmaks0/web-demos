/* Neu, Anfragen und Gruppen */
import { newBookings, news } from "./rahmen.js?25b7b19aed";
import { stayRow } from "./hotel.js?25b7b19aed";
import { D, GRP_S, REQ_S, W, action, ask, btn, close, dl, dur, el, empty, errorLine, euro, extraRows, has, head, hm, input, itemNames, label, list, long, mailLink, moneyInput, need, offerName, open_, readEuro, seen, select, send, telLink } from "./basis.js?25b7b19aed";

/* ---------- Neu, Anfragen, Gruppen ---------- */
const row = (key, title, text, mark, onclick) => el("button", { type: "button", class: "item", "data-f": key, onclick }, el("b", null, title), el("span", null, text), el("em", null, mark));
const requestRow = r => row("r" + r.id, r.name, [itemNames(r), r.plz, r.text].filter(Boolean).join(", ").replace(/^(.{110}\S*)\s[\s\S]*$/, "$1 …"), REQ_S[r.status], () => request(r.id));
const groupRow = g => row("g" + g.id, g.name, `${offerName(g)}, ${long(g.date)}, ${hm(g.start)} Uhr, ${g.people} Personen`, g.seen ? GRP_S[g.status] : "Neu", () => group(g.id));

function inbox() {
  const n = news().map(({ kind, x }) => kind === "r" ? requestRow(x) : kind === "h" ? stayRow(x) : groupRow(x)), t = newBookings().length;
  return [head("Neu eingegangen"),
    has("termin") ? el("p", { class: "sub" }, el("a", { href: "#termine-neu" }, t ? (t === 1 ? `Ein neuer Eintrag im Kalender ansehen` : `${t} neue Einträge im Kalender ansehen`) : "Neue Einträge im Kalender ansehen")) : null,
    n.length ? el("div", null, n) : empty("Keine neuen Anfragen. Eingänge von der Website erscheinen hier von selbst.")];
}
function requests() {
  const all = [...list("requests")].sort((a, b) => (b.made || 0) - (a.made || 0));
  return [head("Anfragen"), all.length ? el("div", null, all.map(requestRow)) : empty("Noch keine Anfragen.")];
}

function request(id) {
  const r = list("requests").find(x => x.id === id);
  if (!r) return;
  seen("requests/" + id, r);
  const err = errorLine(), status = select(Object.entries(REQ_S), r.status), note = el("textarea", { rows: 3, maxlength: 1000 });
  note.value = r.note || "";
  const count = Array.isArray(r.photos) ? r.photos.length : r.photos || 0;
  const o = r.offer, money = moneyInput(o && o.price), kindOf = select([["fix", "Fester Preis"], ["ab", "Ab diesem Preis"]], o ? o.price_type : "fix");
  const words = el("textarea", { rows: 3, maxlength: 1000 }), until = input({ type: "date", min: D.today, value: o && o.until || "" }), offerErr = errorLine();
  words.value = o ? o.text : "";
  const tel = r.tel.replace(/[^\d+]/g, "").replace(/^\+|^00/, "").replace(/^0/, "49");
  const shut = ["abgesagt", "erledigt", "abgelehnt"].includes(r.status);
  const offer = shut ? null : el("details", { class: "offer", open: !o },
    el("summary", null, o ? `Preis geschickt: ${K.price(o)}` : "Mit Preis antworten"),
    label("Preis in €", money), label("Preisart", kindOf), label("Was ist dabei? (sieht der Kunde)", words), label("Gilt bis (freiwillig)", until), offerErr,
    el("div", { class: "acts" }, action("pri", o ? "Neuen Preis schicken" : "Preis schicken", async () => {
      const body = { price: readEuro(money), price_type: kindOf.value, text: words.value };
      if (!body.price) need(money, "Bitte geben Sie einen Preis ein.");
      if (until.value) body.until = until.value;
      await send("requests/" + id, "PATCH", { offer: body }, window.KLOKAL ? "Preis gespeichert." : r.email ? "Preis per E-Mail geschickt." : "Preis gespeichert. Bitte schicken Sie dem Kunden den Link.");
      r.email ? close() : request(id);
    }, offerErr)),
    o && r.link && window.KLOKAL ? el("p", null, el("a", { href: r.link }, "So sieht es der Kunde")) : o && r.link ? el("p", null, el("a", { href: `https://wa.me/${tel}?text=${encodeURIComponent(`Guten Tag ${r.name}, Ihr Preis ist da: ${r.link}`)}`, target: "_blank", rel: "noopener" }, "Link per WhatsApp schicken")) : null);
  open_(r.name,
    r.outside ? el("p", { class: "sub" }, "Liegt außerhalb Ihres Gebiets.") : null,
    el("p", { class: "text" }, r.text || ""),
    dl([[W().leistungen, itemNames(r)], ["Postleitzahl", r.plz], ["Wunschtag", r.wish_date ? long(r.wish_date) : ""], ["Telefon", telLink(r.tel)], ["E-Mail", mailLink(r.email)], ...extraRows(r)]),
    count ? el("div", { class: "photos" }, Array.from({ length: count }, (_, i) => {
      const src = Array.isArray(r.photos) ? r.photos[i] : `api/admin/requests/${id}/photos/${i + 1}`;
      return el("a", { href: src, target: "_blank", rel: "noopener" }, el("img", { src, alt: `Foto ${i + 1} von ${r.name}`, width: 120, height: 120 }));
    })) : null,
    offer, label("Status", status), label("Notiz (nur für Sie)", note), err,
    el("div", { class: "acts" }, action("pri", "Speichern", async () => { await send("requests/" + id, "PATCH", { status: status.value, note: note.value }, "Gespeichert."); close(); }, err), btn("sec", "Schließen", close)));
}

function groups() {
  const all = [...list("groups")].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const soon = all.filter(g => g.date >= D.today), past = all.filter(g => g.date < D.today);
  return [
    head("Gruppen"), soon.length ? el("div", null, soon.map(groupRow)) : empty("Keine kommenden Gruppentermine."),
    past.length ? [el("h2", null, "Vergangen"), el("div", null, past.map(groupRow))] : null,
    el("header", null, el("h2", null, "Angebote"), btn("pri", "Angebot hinzufügen", () => offer(null), { "data-f": "oadd" })),
    list("offers").length ? el("div", null, list("offers").map(o => row("o" + o.id, o.name, `${o.min} bis ${o.max} Personen, ${dur(o.minutes)}`, euro(o.price) + " pro Person", () => offer(o)))) : empty("Noch keine Angebote.")
  ];
}

function group(id) {
  const g = list("groups").find(x => x.id === id);
  if (!g) return;
  seen("groups/" + id, g);
  const err = errorLine();
  const set = (s, text, cls) => action(cls, text, async () => { await send("groups/" + id, "PATCH", { status: s }); close(); }, err);
  open_(g.name,
    dl([["Angebot", offerName(g)], ["Wann", `${long(g.date)}, ${hm(g.start)} Uhr`], ["Personen", String(g.people)], ["Telefon", telLink(g.tel)], ["E-Mail", mailLink(g.email)], ["Nachricht", g.text], ["Status", GRP_S[g.status]]]),
    el("div", { class: "acts" }, g.status === "angefragt" ? [set("bestaetigt", "Bestätigen", "pri"), set("abgelehnt", "Ablehnen", "dan")] : g.status === "bestaetigt" ? btn("dan", "Absagen", () => ask("Wirklich absagen?", `${g.name}, ${long(g.date)}.`, "Ja, absagen", () => send("groups/" + id, "PATCH", { status: "abgesagt" }))) : null),
    err, el("div", { class: "acts" }, btn("sec", "Schließen", close)));
}

export { groups, inbox, requests, row };
