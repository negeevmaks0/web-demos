/* Öffnungszeiten und Schließtage */
import { part } from "./rahmen.js?a19d5f34a5";
import { D, WD, action, btn, el, erase, errorLine, head, hm, input, label, list, long, need, send } from "./basis.js?a19d5f34a5";

/* ---------- Öffnungszeiten, Pausen, Urlaub, Team ---------- */
const spanText = spans => (spans || []).map(([a, b]) => hm(a) + "-" + hm(b)).join(", ");
const toMin = t => { const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(t.trim()); if (!m) return null; const v = +m[1] * 60 + +(m[2] || 0); return +(m[2] || 0) < 60 && v <= 1440 ? v : null; };
function weekEditor(values, format) {
  const inputs = WD.map(d => input({ maxlength: 60, value: format(values && values[d]), "data-f": "h" + d, autocomplete: "off" }));
  return { inputs, node: el("div", { class: "week" }, WD.map((d, i) => label(K.DN[d], inputs[i]))) };
}
function readSpans(ed) {
  const out = {};
  ed.inputs.forEach((ctl, i) => {
    const t = ctl.value.trim();
    if (!t) return;
    let end = -1;
    out[WD[i]] = t.split(",").map(part => {
      const [a, b, more] = part.split("-"), x = toMin(a || ""), y = toMin(b || "");
      if (more !== undefined || x === null || y === null || x >= y || x < end) need(ctl, `${K.DN[WD[i]]}: Bitte so schreiben: 09:00-13:00, 14:00-18:00`);
      end = y;
      return [x, y];
    });
  });
  return out;
}

function times() {
  const err = errorLine(), week = weekEditor(D.hours, spanText);
  const from = input({ type: "date", min: D.today, "data-f": "cfrom" }), to = input({ type: "date", min: D.today, "data-f": "cto" });
  const cerr = errorLine(), closed = list("closures").filter(c => c.team == null && c.to >= D.today);
  return [
    head("Öffnungszeiten"),
    el("div", { class: "cards" },
      el("section", { class: "card" }, el("h2", null, "Jede Woche"), el("p", { class: "help" }, "Leer = geschlossen. Zwei Abschnitte = Pause dazwischen. Beispiel: 09:00-13:00, 14:00-18:00"), week.node, err,
        el("div", { class: "acts" }, action("pri", "Zeiten speichern", async () => { await send("hours", "PUT", { hours: readSpans(week) }, "Zeiten gespeichert."); }, err, { "data-f": "hsave" }))),
      el("section", { class: "card" }, el("h2", null, "Betrieb geschlossen"),
        closed.length ? el("ul", { class: "plain" }, closed.map(c => {
          const what = c.from === c.to ? long(c.from) : `${K.short(c.from)} bis ${K.short(c.to)}`;
          return el("li", null, el("span", null, what), btn("dan", "Entfernen", erase("Eintrag entfernen?", what + " ist dann wieder geöffnet.", "closures/" + c.id), { "data-f": "c" + c.id, "aria-label": what + " entfernen" }));
        })) : el("p", { class: "help" }, "Nichts eingetragen."),
        el("div", { class: "two" }, label("Von", from), label("Bis", to)), cerr,
        el("div", { class: "acts" }, action("pri", "Eintragen", async () => {
          if (!from.value) need(from, "Bitte wählen Sie den ersten Tag.");
          const body = { from: from.value, to: to.value || from.value };
          if (body.to < body.from) need(to, "Der letzte Tag liegt vor dem ersten.");
          await send("closures", "POST", body, "Eingetragen. Schon Gebuchtes bleibt bestehen.");
        }, cerr, { "data-f": "cadd" }))))
  ];
}

export { times, toMin, weekEditor };
