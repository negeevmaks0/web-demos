/* Ein Termin: ansehen, eintragen, verschieben */
import { R, S, STATUS, acts, api, ask, btn, canDo, check, close, cur, date, dur, el, errBox, ext, field, fill, group, hm, input, longY, names, need, news, open, priceText, run, say, select, started, svcById, teamById, ui, view, whenT, setze } from "./basis.js?e125699853";
import { pull, reload, show } from "./rahmen.js?e125699853";
import { history } from "./verlauf.js?e125699853";

/* ================= Karte eines Termins ================= */
async function patch(b, body) {
  await api("bookings/" + b.id, "PATCH", body);
  await reload();
  return R.find(x => x.id === b.id) || news().find(x => x.id === b.id) || { ...b, ...("note" in body ? { note: body.note } : {}), ...("status" in body ? { status: body.status } : {}) };
}

function detail(b, back) {
  if (!b.seen) api("bookings/" + b.id, "PATCH", { seen: true }).then(() => pull()).catch(() => {});
  b = { ...b, seen: true };
  const err = errBox(), ok = el("p", { class: "at-saved", role: "status" });
  const note = el("textarea", { maxlength: 200, rows: 3, value: b.note });
  const counter = el("span", { class: "at-help" }, `${b.note.length} von 200 Zeichen`);
  note.addEventListener("input", () => { counter.textContent = `${note.value.length} von 200 Zeichen`; ok.textContent = ""; });
  const changed = () => ext() && note.value !== b.note ? { note: note.value } : {};
  const set = status => run(async () => { await patch(b, { status, ...changed() }); close(); }, err);
  const line = (a, c) => c ? [el("dt", {}, a), el("dd", {}, c)] : [];
  const extra = Object.entries(b.extra || {}).flatMap(([k, v]) => line(((S.fields || []).find(f => f.id === k) || {}).label || k, v));
  const live = b.status === "gebucht";
  open(b.name,
    el("dl", { class: "at-dl" },
      ...line("Termin", whenT(b)), ...line("Leistung", names(b)), ...line("Bei", b.whoName), ...line("Preis", priceText(b)),
      ...line("Telefon", b.tel && el("a", { href: "tel:" + b.tel.replace(/[^\d+]/g, "") }, b.tel)),
      ...line("E-Mail", b.email && el("a", { href: "mailto:" + b.email }, b.email)),
      ...extra, ...line("Gebucht über", b.src === "online" ? "Website" : "Von Hand eingetragen"), ...line("Status", STATUS[b.status] || b.status)),
    ext() ? [field("Notiz (nur für Sie sichtbar)", note, "Bitte keine Angaben zur Gesundheit notieren."), counter,
      acts(btn("Notiz speichern", run(async () => { const next = await patch(b, { note: note.value }); b = next; ok.textContent = "Notiz gespeichert."; }, err))), ok] : null,
    ext() ? history(b, back) : null,
    live ? el("div", { class: "at-actsbox" },
      started(b) ? acts(btn("Erledigt", set("erledigt"), "pri"), btn("Nicht gekommen", set("fehlt")))
        : el("p", { class: "at-help" }, "„Erledigt“ und „Nicht gekommen“ gibt es erst nach Beginn des Termins."),
      acts(btn("Verschieben", () => move(b, back)), btn("Absagen", () => ask("Termin absagen?",
        `${b.name}, ${whenT(b)}. Die Zeit ist danach wieder frei.` + (b.email && S.mail && S.mail.address ? " Es geht eine E-Mail an den Kunden." : " Es geht keine E-Mail raus, bitte sagen Sie selbst Bescheid."),
        "Ja, absagen", async () => { await patch(b, { status: "abgesagt" }); back ? back() : close(); }, () => detail(b, back)), "dan"))) : null,
    b.status === "erledigt" || b.status === "fehlt" ? acts(btn("Status zurücknehmen", run(async () => { detail(await patch(b, { status: "gebucht", ...changed() }), back); }, err))) : null,
    err,
    acts(back ? btn("Zurück zur Liste", back) : null, btn("Schließen", close)));
}

/* ================= Freie Zeit wählen (Eintragen und Verschieben) ================= */
/* start: gewünschte Uhrzeit, gilt bis jemand selbst wählt */
function timePicker({ day, start, len, buffer, team: who, ids, skip }) {
  const dayIn = input({ type: "date", value: day, min: S.today });
  const sel = el("select", {}), own = input({ type: "time", step: 300, value: start == null ? "" : hm(start) });
  const ownBox = field("Andere Uhrzeit", own, "Auch außerhalb der Zeiten. Das System fragt dann noch einmal nach.");
  const state = el("p", { class: "at-help", role: "status" });
  let days = null, loaded = null, n = 0, auto = true;
  const sync = () => { ownBox.hidden = sel.value !== "own"; };
  sel.addEventListener("change", () => { auto = false; sync(); });
  async function update() {
    const length = len(), mine = ++n, day = dayIn.value, stand = `${length} ${day}`;
    const wished = auto ? String(start ?? "") : sel.value;
    try {
      if (length && day && loaded !== stand) { const d = await api(`free?minutes=${length}&skip=${skip || 0}&from=${day}&to=${day}`); if (mine !== n) return; days = d.days; loaded = stand; }
    } catch (x) { if (mine !== n) return; days = null; loaded = null; state.textContent = x.message; }
    const found = new Set(), entry = (days || []).find(d => d.date === dayIn.value), t = who(), want = ids();
    if (length && entry) for (const [p, from, to, until] of entry.free) {
      if (t ? p !== t : !canDo(p, want)) continue;
      if (t && !canDo(t, want)) continue;
      for (let m = Math.ceil(from / S.raster) * S.raster; m + length <= to && m + length + buffer() <= (until ?? to); m += S.raster) found.add(m);
    }
    const list = [...found].sort((a, b) => a - b);
    fill(sel, list.length ? el("option", { value: "" }, "Bitte wählen") : null,
      list.map(m => el("option", { value: String(m) }, hm(m) + " Uhr")),
      el("option", { value: "own" }, "Andere Uhrzeit eingeben"));
    sel.value = wished === "own" ? "own" : list.includes(Number(wished)) && wished !== "" ? wished : list.length ? "" : "own";
    if (sel.value !== wished) auto = true;
    if (days || !length) state.textContent = !length ? "Wählen Sie zuerst eine Leistung." : list.length ? "" : "Hier ist keine freie Zeit zu finden. Wählen Sie einen anderen Tag oder geben Sie selbst eine Uhrzeit ein.";
    sync();
  }
  dayIn.addEventListener("change", update);
  update();
  return {
    nodes: [field("Tag", dayIn), field("Uhrzeit", sel), state, ownBox], update, sel, own,
    value() {
      need(dayIn.value, dayIn, "Bitte wählen Sie einen Tag.");
      if (sel.value === "own") {
        need(/^\d\d:\d\d/.test(own.value), own, "Bitte geben Sie die Uhrzeit ein, zum Beispiel 10:15.");
        const [h, m] = own.value.split(":").map(Number);
        return { date: dayIn.value, start: h * 60 + m };
      }
      need(sel.value !== "", sel, "Bitte wählen Sie eine Uhrzeit.");
      return { date: dayIn.value, start: Number(sel.value) };
    }
  };
}

/* Senden; bei 409 mit can_force gibt es "Trotzdem eintragen" */
function forceable(form, make, send, label, yes) {
  const err = errBox(), force = el("div", { class: "at-force", hidden: true });
  let body;
  const go = withForce => run(async () => {
    if (!withForce) { force.hidden = true; body = make(); }
    try { await send(withForce ? { ...body, force: true } : body); }
    catch (x) {
      if (x.canForce && !withForce) {
        const b = btn(yes, go(true), "dan");
        fill(force, el("p", {}, x.message), b);
        force.hidden = false; force.scrollIntoView({ block: "nearest" }); b.focus();
        return;
      }
      force.hidden = true;
      throw x;
    }
  }, err);
  const stale = () => { force.hidden = true; err.textContent = ""; };
  form.addEventListener("input", stale); form.addEventListener("change", stale);
  const main = btn(label, null, "pri", { type: "submit" });
  const submit = go(false);
  form.addEventListener("submit", e => { e.preventDefault(); submit({ currentTarget: main }); });
  return { err, force, main };
}

function move(b, back) {
  const ids = b.items.map(i => i.id).filter(x => x != null);
  const who = select(S.team.map(t => [t.id, t.name + (canDo(t.id, ids) ? "" : " (macht diese Leistung nicht)")]), teamById(b.who) ? b.who : S.team[0].id);
  const buffer = b.buffer ?? Math.max(0, ...ids.map(id => (svcById(id) || {}).buffer || 0));
  const picker = timePicker({ day: b.date < S.today ? S.today : b.date, len: () => b.len, buffer: () => buffer, team: () => Number(who.value), ids: () => ids, skip: b.id });
  who.addEventListener("change", picker.update);
  const form = el("form", { novalidate: true }, field(S.worte && S.worte.person || "Bei", who), ...picker.nodes);
  const f = forceable(form, () => ({ ...picker.value(), team: Number(who.value) }), async body => {
    await api("bookings/" + b.id, "PATCH", body);
    setze({ cur: body.date });
    await reload();
    say(`Verschoben: ${b.name}, ${longY(body.date)}, ${hm(body.start)} Uhr.`);
    back ? back() : close();
  }, "Verschieben", "Trotzdem verschieben");
  form.append(f.err, f.force, acts(f.main, btn("Zurück", () => detail(b, back))));
  open(b.name + " verschieben", el("p", { class: "at-sub" }, "Bisher: " + whenT(b) + (b.whoName ? ", bei " + b.whoName : "")), form);
}

/* ---------- Ankreuzliste der Leistungen, unpassende Paare werden getauscht ---------- */
function servicePicker(chosen, onChange) {
  const clash = id => ((svcById(id) || {}).clash || []).filter(x => chosen.has(x));
  const rows = S.services.map(s => {
    const note = el("small", {});
    const c = check(s.name, false, { onchange: e => { if (e.target.checked) { clash(s.id).forEach(x => chosen.delete(x)); chosen.add(s.id); } else chosen.delete(s.id); sync(); onChange(); } }, note);
    return { s, note, ...c };
  });
  function sync() {
    for (const { s, box, note } of rows) {
      const no = chosen.has(s.id) ? [] : clash(s.id);
      box.checked = chosen.has(s.id);
      note.textContent = no.length ? "statt " + no.map(x => svcById(x).name).join(" und ") : `${K.price(s)}, ${dur(s.min)}`;
    }
  }
  sync();
  return group(S.worte && S.worte.leistungen || "Leistungen", ...rows.map(r => r.row));
}

/* vor: { day, start, who } wählt die Zeit vor, { b, back } übernimmt die Angaben eines früheren Termins */
function newBooking(vor = {}) {
  const old = vor.b, by = old ? old.who : vor.who;
  if (!S.services.length) return open("Termin eintragen", el("p", { class: "at-sub" }, "Es gibt noch keine Leistung. Legen Sie zuerst eine an."), acts(btn("Zu den Leistungen", () => { close(); show("leistungen"); }, "pri"), btn("Schließen", close)));
  const chosen = new Set(old ? old.items.map(i => i.id).filter(svcById) : []);
  const len = () => [...chosen].reduce((n, id) => n + svcById(id).min, 0);
  const buffer = () => Math.max(0, ...[...chosen].map(id => svcById(id).buffer || 0));
  const who = select([[0, "Egal, wer frei ist"], ...S.team.map(t => [t.id, t.name])], teamById(by) && canDo(by, [...chosen]) ? by : 0);
  const total = el("p", { class: "at-total", role: "status" }, "");
  const extras = K.extras(S.fields || [], old && new Map(Object.entries(old.extra || {}).map(([k, v]) => ["f." + k, v])));
  const picker = timePicker({ day: vor.day || (cur < S.today ? S.today : cur), start: vor.start, len, buffer, team: () => Number(who.value), ids: () => [...chosen] });
  const sum = () => { extras.show([...chosen].map(svcById)); total.textContent = chosen.size ? `${K.total([...chosen].map(svcById)).text}, ${dur(len())}` : "Noch nichts gewählt"; };
  const list = servicePicker(chosen, () => { sum(); picker.update(); });
  who.addEventListener("change", picker.update);
  const had = old || {}, name = input({ maxlength: 60, value: had.name || "" }), tel = input({ type: "tel", maxlength: 30, value: had.tel || "" }), mail = input({ type: "email", maxlength: 120, value: had.email || "" });
  const note = el("textarea", { maxlength: 200, rows: 2 });
  sum();
  const form = el("form", { novalidate: true },
    field("Name", name), field("Telefon (freiwillig)", tel), field("E-Mail (freiwillig)", mail, "Mit E-Mail geht eine Bestätigung raus."),
    list, total, extras.box, field(S.worte && S.worte.person || "Bei", who), ...picker.nodes,
    ext() ? field("Notiz (freiwillig)", note, "Nur für Sie sichtbar. Bitte keine Angaben zur Gesundheit notieren.") : null);
  const f = forceable(form, () => {
    need(name.value.trim(), name, "Bitte geben Sie einen Namen ein.");
    need(chosen.size, form.querySelector("fieldset input"), "Bitte wählen Sie mindestens eine Leistung.");
    const when = picker.value();
    need(extras.check(), null, "Bitte füllen Sie die markierten Felder aus.");
    const body = { services: [...chosen], ...when, name: name.value.trim(), tel: tel.value.trim(), email: mail.value.trim(), extra: extras.values() };
    if (ext() && note.value.trim()) body.note = note.value.trim();
    if (Number(who.value)) body.team = Number(who.value);
    return body;
  }, async body => {
    await api("bookings", "POST", body);
    setze({ cur: body.date, view: "kalender" });
    for (const t of ui.tabs.children) t.dataset.v === view ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current");
    await reload();
    say(`Eingetragen: ${body.name}, ${longY(body.date)}, ${hm(body.start)} Uhr.`);
    close();
  }, "Eintragen", "Trotzdem eintragen");
  form.append(f.err, f.force, acts(f.main, old ? btn("Zurück", () => detail(old, vor.back)) : btn("Abbrechen", close)));
  open(old ? "Nächsten Termin planen" : "Termin eintragen", el("p", { class: "at-sub" }, old ? `Angaben vom Termin am ${longY(old.date)}.` : "Für Kunden, die anrufen oder vorbeikommen."), form);
  if (!old) name.focus();
}

export { detail, newBooking };
