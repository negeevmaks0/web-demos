/* Angebote für Gruppen */
import { WD, dialogForm, el, erase, hm, input, label, moneyInput, need, number, readEuro, readInt, send } from "./basis.js?e125699853";
import { toMin, weekEditor } from "./zeiten.js?e125699853";

/* ---------- Angebote für Gruppen ---------- */
function offer(o) {
  const name = input({ maxlength: 60, value: o ? o.name : "" }), text = input({ maxlength: 200, value: o ? o.text : "" }), price = moneyInput(o && o.price);
  const minutes = number(o ? o.minutes : 90, 15, 720, 15), min = number(o ? o.min : 2, 1, 500), max = number(o ? o.max : 12, 1, 500);
  const week = weekEditor(o && o.times, v => (v || []).map(hm).join(", "));
  dialogForm(o ? "Angebot ändern" : "Neues Angebot", [label("Name", name), label("Kurze Beschreibung (freiwillig)", text), label("Preis pro Person in €", price), label("Dauer in Minuten", minutes),
    el("div", { class: "two" }, label("Mindestens Personen", min), label("Höchstens Personen", max)), el("p", { class: "help" }, "Anfangszeiten je Wochentag, zum Beispiel 14:00, 17:00. Leer = an diesem Tag nicht."), week.node], async () => {
    if (!name.value.trim()) need(name, "Bitte geben Sie einen Namen ein.");
    const t = {};
    week.inputs.forEach((ctl, i) => {
      if (!ctl.value.trim()) return;
      t[WD[i]] = ctl.value.split(",").map(v => { const m = toMin(v); if (m === null || m >= 1440) need(ctl, `${K.DN[WD[i]]}: Bitte so schreiben: 14:00, 17:00`); return m; });
    });
    const body = { name: name.value.trim(), text: text.value.trim(), price: readEuro(price, true), minutes: readInt(minutes, 15, 720, "Bitte geben Sie die Dauer in Minuten ein."), min: readInt(min, 1, 500, "Bitte geben Sie die Mindestzahl ein."), max: readInt(max, 1, 500, "Bitte geben Sie die Höchstzahl ein."), times: t };
    if (body.min > body.max) need(max, "Die Höchstzahl ist kleiner als die Mindestzahl.");
    await send(o ? "offers/" + o.id : "offers", o ? "PUT" : "POST", body, "Gespeichert.");
  }, o && erase(o.name + " löschen?", "Kunden können das dann nicht mehr anfragen.", "offers/" + o.id));
}
