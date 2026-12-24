/* Team, Arbeitszeiten und Abwesenheiten */
import { DN, S, STATUS, absences, acts, api, ask, booking, btn, byStart, check, close, el, empty, errBox, ext, field, fill, group, hm, input, longY, need, open, ownHours, plus, run, say, select, teamById, teamId, ui, uniq } from "./basis.js?36e7fdc667";
import { row } from "./kalender.js?36e7fdc667";
import { mover } from "./leistungen.js?36e7fdc667";
import { reload, start } from "./rahmen.js?36e7fdc667";

/* ================= Team und Zeiten ================= */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const hoursText = h => h && Object.keys(h).length ? WEEK.filter(d => (h[d] || []).length).map(d => `${DN(d).slice(0, 2)} ${h[d].map(([a, b]) => `${hm(a)} bis ${hm(b)}`).join(" und ")}`).join(", ") : "Wie die Öffnungszeiten";
const absText = a => {
  const d = a.from === a.to ? longY(a.from) : `${longY(a.from)} bis ${longY(a.to)}`;
  return d + (a.start === null ? ", ganzer Tag" : `, ${hm(a.start)} bis ${hm(a.end)} Uhr`);
};

function team() {
  const T = S.team, later = absences().filter(a => a.to >= S.today).sort((a, b) => a.from.localeCompare(b.from));
  fill(ui.body,
    el("div", { class: "at-cols" },
      el("section", {}, el("div", { class: "at-head" }, el("h2", { class: "at-title" }, "Team"), btn("Person anlegen", () => editPerson(null), "pri", { "data-f": "tadd" })),
        T.length ? el("ul", { class: "at-rows" + (ext() ? "" : " at-single") }, T.map((t, i) => el("li", {},
          el("button", { type: "button", class: "at-item", "data-f": "p" + t.id, onclick: () => editPerson(t) }, el("b", {}, t.name), el("span", {}, hoursText(t.hours))),
          ext() ? [mover("termin/team/order", T, i, i - 1, t.name, true), mover("termin/team/order", T, i, i + 1, t.name, false)] : null)))
          : empty(el("p", {}, "Noch niemand im Team. Legen Sie mit „Person anlegen“ die erste Person an."))),
      el("section", {}, el("div", { class: "at-head" }, el("h2", { class: "at-title" }, "Urlaub und Abwesenheit"), btn("Abwesenheit eintragen", () => newAbsence(), "pri", { "data-f": "aadd" })),
        later.length ? el("ul", { class: "at-rows at-plain" }, later.map(a => {
          const label = a.who === null ? "Alle" : (teamById(a.who) || {}).name || "Unbekannt";
          return el("li", {}, el("div", { class: "at-item at-static" }, el("b", {}, label + (a.reason ? ": " + a.reason : "")), el("span", {}, absText(a))),
            btn("Entfernen", () => ask("Abwesenheit entfernen?", `${label}, ${absText(a)}. Die Zeit kann danach wieder gebucht werden.`, "Ja, entfernen",
              async () => { await api((ext() ? "absences/" : "closures/") + a.id, "DELETE"); await reload(); say("Abwesenheit entfernt."); close(); }), "dan", { "data-f": "a" + a.id, "aria-label": `Abwesenheit von ${label} entfernen` }));
        })) : empty(el("p", {}, "Nichts eingetragen. Tragen Sie hier Urlaub oder freie Tage ein, dann wird in dieser Zeit nichts gebucht.")))));
}

function hoursEditor(start) {
  const rows = {};
  const box = el("div", { class: "at-week-hours" }, WEEK.map(d => {
    const list = el("div", { class: "at-spans" }), free = el("p", { class: "at-help" }, "Frei");
    rows[d] = [];
    const add = (a, b) => {
      const from = input({ type: "time", value: hm(a), "aria-label": DN(d) + ", von" }), to = input({ type: "time", value: hm(b), "aria-label": DN(d) + ", bis" });
      const item = { from, to };
      const line = el("div", { class: "at-span" }, from, el("span", {}, "bis"), to, btn("×", () => {
        rows[d].splice(rows[d].indexOf(item), 1); line.remove(); free.hidden = rows[d].length > 0; more.focus();
      }, "icon", { "aria-label": `${DN(d)}: Zeitraum entfernen` }));
      rows[d].push(item); list.append(line); free.hidden = true;
      return from;
    };
    const more = btn("+ Zeit", () => {
      const last = rows[d][rows[d].length - 1], m = last && last.to.value ? last.to.value.split(":").map(Number) : null;
      const a = m ? Math.min(m[0] * 60 + m[1] + 60, 1320) : 540;
      add(a, Math.min(a + 240, 1380)).focus();
    }, "", { "aria-label": `${DN(d)}: Zeitraum hinzufügen` });
    (start[d] || []).forEach(([a, b]) => add(a, b));
    return el("div", { class: "at-dayrow", role: "group", "aria-label": DN(d) }, el("b", {}, DN(d)), el("div", {}, free, list), more);
  }));
  return {
    box,
    value() {
      const out = {};
      for (const d of WEEK) {
        const spans = rows[d].map(({ from, to }) => {
          const m = v => { const [h, x] = v.split(":").map(Number); return h * 60 + x; };
          need(from.value && to.value && m(from.value) < m(to.value), from, `${DN(d)}: Bitte geben Sie Anfang und Ende an. Das Ende muss nach dem Anfang liegen.`);
          return [m(from.value), m(to.value), from];
        }).sort((a, b) => a[0] - b[0]);
        spans.forEach((s, i) => need(!i || spans[i - 1][1] <= s[0], s[2], `${DN(d)}: Zwei Zeiträume überschneiden sich.`));
        if (spans.length) out[d] = spans.map(([a, b]) => [a, b]);
      }
      return out;
    }
  };
}

function editPerson(t) {
  const name = input({ maxlength: 60, value: t ? t.name : "" });
  const mine = t ? (t.services || S.services.filter(s => !s.team || s.team.includes(t.id)).map(s => s.id)) : S.services.map(s => s.id);
  const group1 = uniq();
  const same = el("input", { type: "radio", name: group1, checked: !ownHours(t) }), own = el("input", { type: "radio", name: group1, checked: ownHours(t) });
  const editor = hoursEditor(ownHours(t) ? t.hours : S.hours);
  const sync = () => { editor.box.hidden = !own.checked; };
  same.addEventListener("change", sync); own.addEventListener("change", sync); sync();
  const can = S.services.map(s => ({ id: s.id, ...check(s.name, mine.includes(s.id)) }));
  const err = errBox();
  const form = el("form", { novalidate: true }, field("Name", name),
    group("Arbeitszeiten", el("label", { class: "at-check" }, same, el("span", {}, "Wie die Öffnungszeiten")), el("label", { class: "at-check" }, own, el("span", {}, "Eigene Zeiten")),
      editor.box, el("p", { class: "at-help" }, "Für eine Mittagspause tragen Sie zwei Zeiträume an einem Tag ein. Gebucht wird nur innerhalb der Öffnungszeiten.")),
    ext() && can.length ? group("Kann diese Leistungen", ...can.map(x => x.row)) : null, err);
  const main = btn("Speichern", null, "pri", { type: "submit" });
  form.addEventListener("submit", e => {
    e.preventDefault();
    run(async () => {
      need(name.value.trim(), name, "Bitte geben Sie einen Namen ein.");
      const body = { name: name.value.trim(), hours: {} };
      if (own.checked) {
        body.hours = editor.value();
        need(Object.keys(body.hours).length, own, "Bitte tragen Sie mindestens an einem Tag eine Zeit ein, oder wählen Sie „Wie die Öffnungszeiten“.");
      }
      if (ext()) body.services = can.filter(x => x.box.checked).map(x => x.id);
      await api("termin/team" + (t ? "/" + t.id : ""), t ? "PUT" : "POST", body);
      await reload(); say("Gespeichert: " + body.name); close();
    }, err)({ currentTarget: main });
  });
  form.append(acts(main, btn("Abbrechen", close),
    t ? btn("Löschen", () => ask(t.name + " löschen?", "Die Person kann danach nicht mehr gebucht werden. Solange sie noch Termine in der Zukunft hat, geht das Löschen nicht: verschieben oder sagen Sie diese zuerst ab.", "Ja, löschen",
      async () => { await api("team/" + t.id, "DELETE"); await reload(); say("Gelöscht: " + t.name); close(); }, () => editPerson(t)), "dan") : null));
  open(t ? "Person ändern" : "Person anlegen", form);
  if (!t) name.focus();
}

function newAbsence() {
  const whoSel = select([["", "Alle (ganzer Betrieb)"], ...S.team.map(t => [t.id, t.name])], "");
  const from = input({ type: "date", value: S.today, min: S.today }), to = input({ type: "date", value: S.today, min: S.today });
  from.addEventListener("change", () => { if (to.value < from.value) to.value = from.value; to.min = from.value; });
  const all = check("Ganzer Tag", true);
  const a = input({ type: "time", value: "12:00" }), b = input({ type: "time", value: "13:00" });
  const times = el("div", { class: "at-two", hidden: true }, field("Von", a), field("Bis", b));
  all.box.addEventListener("change", () => { times.hidden = all.box.checked; });
  const reason = input({ maxlength: 60 });
  const err = errBox();
  const form = el("form", { novalidate: true }, field("Wer?", whoSel), el("div", { class: "at-two" }, field("Erster Tag", from), field("Letzter Tag", to)),
    ext() ? [all.row, times, field("Grund (freiwillig)", reason, "Zum Beispiel Urlaub oder Schulung. Bitte keine Angaben zur Gesundheit.")] : null, err);
  const main = btn("Eintragen", null, "pri", { type: "submit" });
  const m = v => { const [h, x] = v.split(":").map(Number); return h * 60 + x; };
  form.addEventListener("submit", e => {
    e.preventDefault();
    run(async () => {
      need(from.value, from, "Bitte wählen Sie den ersten Tag.");
      need(to.value && to.value >= from.value, to, "Der letzte Tag darf nicht vor dem ersten liegen.");
      if (!all.box.checked) need(a.value && b.value && m(a.value) < m(b.value), a, "Bitte geben Sie beide Uhrzeiten an. Das Ende muss nach dem Anfang liegen.");
      const body = { team: whoSel.value ? Number(whoSel.value) : null, from: from.value, to: to.value, start: all.box.checked ? null : m(a.value), end: all.box.checked ? null : m(b.value), reason: reason.value.trim() };
      const r = ext() ? await api("absences", "POST", body) : await api("closures", "POST", { team: body.team, from: body.from, to: body.to });
      await reload(); say("Abwesenheit eingetragen.");
      const hit = (r.conflicts || (S.bookings || []).filter(b => b.status === "gebucht" && b.date >= body.from && b.date <= body.to && (body.team === null || teamId(b) === body.team))).map(booking).sort(byStart);
      hit.length ? conflicts(hit) : close();
    }, err)({ currentTarget: main });
  });
  form.append(acts(main, btn("Abbrechen", close)));
  open("Abwesenheit eintragen", form);
}

/* Termine, die in eine neue Abwesenheit fallen. Nach jeder Änderung an einem Termin neu gelesen. */
function conflicts(list) {
  const fresh = new Map(list.map(b => [b.id, b]));
  const back = async () => {
    for (const b of list) {
      try {
        const d = ext() ? await api(`bookings?from=${b.date}&to=${plus(b.date, 61)}`) : S;
        const n = d.bookings.find(x => x.id === b.id);
        if (n) fresh.set(b.id, booking(n));
      } catch {}
    }
    conflicts([...fresh.values()]);
  };
  open("Diese Termine sind betroffen",
    el("p", { class: "at-sub" }, "Die Abwesenheit ist eingetragen. Das System sagt nichts von selbst ab und verschiebt nichts. Bitte öffnen Sie jeden Termin und verschieben Sie ihn oder sagen Sie dem Kunden Bescheid."),
    el("div", { class: "at-list" }, list.map(b => row(b, back, b.status === "gebucht" ? "" : STATUS[b.status]))),
    acts(btn("Fertig", close, "pri")));
}

export { team };
