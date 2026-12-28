/* Tierhotel: wer heute kommt und geht, Belegung je Nacht, Aufenthalte und Zimmer */
import { D, GRP_S, action, ask, btn, close, dialogForm, dl, el, empty, erase, errorLine, euro, head, input, label, list, long, mailLink, moneyInput, need, number, open_, readEuro, readInt, seen, select, send, telLink } from "./basis.js?117bbd75d7";

const TAGE = 14, KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
let ab = "";
const plus = (d, n) => { const x = K.date(d); x.setDate(x.getDate() + n); return K.key(x); };
const nights = b => Math.round((K.date(b.to) - K.date(b.date)) / 86400000);
const live = b => ["angefragt", "bestaetigt"].includes(b.status);
const zahl = (n, eins, viele) => n === 1 ? "1 " + eins : n + " " + viele;
const row = (b, text) => el("button", { type: "button", class: "item", "data-f": "h" + b.id, onclick: () => stay(b.id) }, el("b", null, b.animal), el("span", null, text || `${b.room}, ${K.short(b.date)} bis ${K.short(b.to)}, ${b.name}`), el("em", null, b.seen ? GRP_S[b.status] : "Neu"));
const stayRow = b => row(b);

function hotel() {
  const all = [...list("stays")].sort((a, b) => a.date.localeCompare(b.date)), t = D.today, da = all.filter(b => b.status === "bestaetigt");
  const kommt = da.filter(b => b.date === t), geht = da.filter(b => b.to === t), haus = da.filter(b => b.date <= t && t < b.to);
  const offen = all.filter(b => b.status === "angefragt"), bald = da.filter(b => b.date > t), alt = all.filter(b => !live(b) || b.to < t).reverse().slice(0, 20);
  const teil = (title, rows, none) => rows.length || none ? [el("h2", null, title), rows.length ? el("div", null, rows) : empty(none)] : null;
  return [
    head("Tierhotel", btn("pri", "Aufenthalt eintragen", add, { "data-f": "hadd" })),
    el("p", { class: "sub" }, `Heute im Haus: ${zahl(haus.reduce((n, b) => n + b.pets, 0), "Tier", "Tiere")}.`),
    teil("Offene Anfragen", offen.map(stayRow)),
    teil("Kommt heute", kommt.map(b => row(b, `${b.room}, bleibt bis ${K.short(b.to)}, ${b.name}, ${b.tel}`)), "Heute kommt niemand."),
    teil("Geht heute", geht.map(b => row(b, `${b.name}, ${b.tel}, ${euro(b.price)}`)), "Heute wird niemand abgeholt."),
    el("h2", null, "Belegung"), plan(),
    teil("Im Haus", haus.filter(b => b.date !== t).map(b => row(b, `${b.room}, bis ${K.short(b.to)}, ${b.name}`))),
    teil("Kommende Aufenthalte", bald.map(stayRow), "Noch nichts eingetragen."),
    el("header", null, el("h2", null, "Zimmer"), btn("sec", "Zimmer hinzufügen", () => room(null), { "data-f": "radd" })),
    el("div", null, list("rooms").map(r => el("button", { type: "button", class: "item", "data-f": "r" + r.id, onclick: () => room(r) }, el("b", null, r.name), el("span", null, [zahl(r.places, "Platz", "Plätze"), r.text].filter(Boolean).join(", ")), el("em", null, euro(r.price) + " je Nacht")))),
    teil("Vergangen und abgesagt", alt.map(stayRow))
  ].flat(Infinity);
}

/* Zimmer mal Nächte. Ein Klick auf eine Nacht trägt dort ein */
function plan() {
  if (!ab || ab < D.today) ab = D.today;
  const days = Array.from({ length: TAGE }, (_, i) => plus(ab, i));
  const used = (r, d) => list("stays").filter(b => live(b) && b.room_id === r.id && b.date <= d && d < b.to).reduce((n, b) => n + b.pets, 0);
  const go = n => () => { ab = plus(ab, n); document.getElementById("belegung").replaceWith(plan()); };
  return el("div", { id: "belegung" }, el("div", { class: "beleg", tabindex: 0, role: "region", "aria-label": "Belegung" }, el("table", null,
    el("thead", null, el("tr", null, el("th", { scope: "col" }, "Nacht ab"), days.map(d => el("th", { scope: "col", class: d === D.today ? "heute" : null }, KURZ[K.date(d).getDay()], el("b", null, String(K.date(d).getDate())))))),
    el("tbody", null, list("rooms").map(r => el("tr", null, el("th", { scope: "row" }, r.name), days.map(d => {
      const n = used(r, d);
      return el("td", null, el("button", { type: "button", class: n >= r.places ? "voll" : n ? "teil" : null, disabled: n >= r.places, "aria-label": `${r.name}, ${long(d)}: ${n} von ${r.places} belegt`, onclick: () => add({ room: r.id, date: d }) }, `${n}/${r.places}`));
    })))))), el("div", { class: "acts" }, ab > D.today ? btn("sec", "Zwei Wochen früher", go(-TAGE)) : null, btn("sec", "Zwei Wochen später", go(TAGE))));
}

const roomSelect = v => select(list("rooms").map(r => [r.id, `${r.name}, ${euro(r.price)}`]), v);
function span(from, to) {
  if (!from.value) need(from, "Bitte wählen Sie den Tag zum Bringen.");
  if (!to.value || to.value <= from.value) need(to, "Das Abholen muss nach dem Bringen liegen.");
  return { date: from.value, to: to.value };
}

function add(x) {
  const first = x && x.date || D.today, zi = roomSelect(x && x.room), from = input({ type: "date", min: D.today, value: first }), to = input({ type: "date", min: plus(D.today, 1), value: plus(first, 1) });
  const pets = number(1, 1, 20), animal = input({ maxlength: 120 }), name = input({ maxlength: 60 }), tel = input({ type: "tel", maxlength: 30 }), text = el("textarea", { rows: 2, maxlength: 500 });
  from.addEventListener("change", () => { if (from.value && to.value <= from.value) to.value = plus(from.value, 1); });
  dialogForm("Aufenthalt eintragen", [label("Zimmer", zi), el("div", { class: "zwei" }, label("Bringen", from), label("Abholen", to)), label("Zahl der Tiere", pets), label("Name und Rasse", animal), label("Name des Halters", name), label("Telefon", tel), label("Futter, Medikamente, Gewohnheiten (freiwillig)", text)], async () => {
    const days = span(from, to), n = readInt(pets, 1, 20, "Bitte geben Sie eine Zahl ab 1 ein.");
    if (animal.value.trim().length < 2) need(animal, "Bitte geben Sie Name und Rasse ein.");
    if (!name.value.trim()) need(name, "Bitte geben Sie den Namen des Halters ein.");
    if (tel.value.replace(/\D/g, "").length < 6) need(tel, "Bitte geben Sie eine Telefonnummer mit mindestens 6 Ziffern ein.");
    await send("stays", "POST", { key: K.keyer().for({}), room: +zi.value, ...days, pets: n, animal: animal.value, known: true, name: name.value, tel: tel.value, text: text.value }, "Eingetragen.");
  });
}

function stay(id) {
  const b = list("stays").find(x => x.id === id);
  if (!b) return;
  seen("stays/" + id, b);
  const err = errorLine(), note = el("textarea", { rows: 3, maxlength: 1000 }), rooms = list("rooms").some(r => r.id === b.room_id);
  const zi = rooms ? roomSelect(b.room_id) : null, from = input({ type: "date", value: b.date }), to = input({ type: "date", value: b.to });
  note.value = b.note || "";
  const set = (s, text, cls, done) => action(cls, text, async () => { await send("stays/" + id, "PATCH", { status: s }, done); close(); }, err);
  open_(b.animal,
    b.known ? null : el("p", { class: "sub" }, "War noch nie hier. Bitte vorher kennenlernen."),
    dl([["Zimmer", b.room], ["Bringen", long(b.date)], ["Abholen", long(b.to)], ["Nächte", String(nights(b))], ["Tiere", String(b.pets)], ["Preis", euro(b.price)], ["Halter", b.name], ["Telefon", telLink(b.tel)], ["E-Mail", mailLink(b.email)], ["Nachricht", b.text], ["Status", GRP_S[b.status]]]),
    el("div", { class: "acts" }, b.status === "angefragt" ? [set("bestaetigt", "Bestätigen", "pri", "Bestätigt."), set("abgelehnt", "Ablehnen", "dan", "Abgelehnt.")]
      : b.status === "bestaetigt" && b.to >= D.today ? btn("dan", "Absagen", () => ask("Wirklich absagen?", `${b.animal}, ab ${long(b.date)}. Der Platz wird wieder frei.`, "Ja, absagen", () => send("stays/" + id, "PATCH", { status: "abgesagt" }, "Abgesagt."))) : null),
    live(b) ? el("details", { class: "offer" }, el("summary", null, "Zimmer oder Tage ändern"), zi ? label("Zimmer", zi) : null, el("div", { class: "zwei" }, label("Bringen", from), label("Abholen", to))) : null,
    label("Notiz (nur für Sie)", note), err,
    el("div", { class: "acts" }, action("pri", "Speichern", async () => {
      const x = { note: note.value };
      if (live(b)) { const days = span(from, to); if (days.date !== b.date) x.date = days.date; if (days.to !== b.to) x.to = days.to; if (zi && +zi.value !== b.room_id) x.room = +zi.value; }
      await send("stays/" + id, "PATCH", x, "Gespeichert."); close();
    }, err), btn("sec", "Schließen", close)));
}

function room(r) {
  const name = input({ maxlength: 60, value: r ? r.name : "" }), text = input({ maxlength: 200, value: r ? r.text : "" }), price = moneyInput(r && r.price), places = number(r ? r.places : undefined, 1, 200);
  dialogForm(r ? "Zimmer ändern" : "Neues Zimmer", [label("Name", name), label("Kurz beschrieben", text), label("Preis je Tier und Nacht in €", price), label("Plätze", places, "Wie viele Tiere gleichzeitig hier schlafen können.")], async () => {
    if (!name.value.trim()) need(name, "Bitte geben Sie einen Namen ein.");
    await send(r ? "rooms/" + r.id : "rooms", r ? "PUT" : "POST", { name: name.value, text: text.value, price: readEuro(price), places: readInt(places, 1, 200, "Bitte geben Sie eine Zahl von 1 bis 200 ein.") }, "Gespeichert.");
  }, r && list("rooms").length > 1 ? erase("Zimmer löschen?", `„${r.name}“ kann man dann nicht mehr buchen.`, "rooms/" + r.id) : null);
}

export { hotel, stayRow };
