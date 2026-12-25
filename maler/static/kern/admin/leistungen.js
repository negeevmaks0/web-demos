/* Leistungen und Preise (ohne Termine; mit Terminen zeichnet sie admin_termin) */
import { D, W, action, btn, checks, dialogForm, dur, el, empty, erase, has, head, input, label, list, moneyInput, need, readEuro, select, send } from "./basis.js?a19d5f34a5";
import { row } from "./eingang.js?a19d5f34a5";

/* ---------- Leistungen ---------- */
function services() {
  const S = list("services");
  const mover = (i, to, text, sign) => action("mv", sign, async () => {
    const ids = S.map(x => x.id);
    ids.splice(to, 0, ids.splice(i, 1)[0]);
    await send("services/order", "POST", { ids });
  }, null, { disabled: to < 0 || to >= S.length, "aria-label": `${S[i].name} ${text}`, "data-f": "mv" + sign + S[i].id });
  return [
    head(W().leistungen, btn("pri", "Hinzufügen", () => service(null), { "data-f": "sadd" })),
    el("p", { class: "sub" }, "Änderungen erscheinen sofort auf der Website. Schon Gebuchtes behält Namen und Preis."),
    S.length ? el("ol", { class: "rows" }, S.map((s, i) => el("li", null,
      row("s" + s.id, s.name, [s.text, s.clash && s.clash.length ? "Nicht mit " + s.clash.map(x => (S.find(y => y.id === x) || {}).name).join(", ") : ""].filter(Boolean).join(". "), `${K.price(s)}, ${dur(s.min)}`, () => service(s)),
      mover(i, i - 1, "nach oben", "↑"), mover(i, i + 1, "nach unten", "↓")))) : empty("Noch nichts angelegt.")
  ];
}
function service(s) {
  const name = input({ maxlength: 60, value: s ? s.name : "" }), type = select([["fix", "Fester Preis"], ["ab", "Ab diesem Preis"], ["anfrage", "Preis auf Anfrage"]], s ? s.price_type : "fix");
  const price = moneyInput(s && s.price), text = input({ maxlength: 120, value: s ? s.text : "" });
  const raster = 15, mins = [...new Set([...Array.from({ length: Math.floor(480 / raster) }, (_, i) => (i + 1) * raster), s ? s.min : 60])].sort((a, b) => a - b);
  const minutes = select(mins.map(m => [m, dur(m)]), s ? s.min : 60);
  const fields = checks("Zusätzliche Fragen", (D.fields || []).filter(f => f.marked).map(f => ({ id: f.id, name: f.label })), s && s.fields || []);
  const clash = checks("Geht nicht zusammen mit", list("services").filter(o => !s || o.id !== s.id), s && s.clash || []);
  const priceLabel = label("Preis in €", price), unit = has("termin") ? null : input({ maxlength: 20, value: s ? s.unit : "" }), unitLabel = unit && label("Preis gilt je (freiwillig, zum Beispiel m²)", unit);
  const sync = () => { priceLabel.hidden = type.value === "anfrage"; if (unit) unitLabel.hidden = priceLabel.hidden; };
  type.onchange = sync; sync();
  dialogForm(s ? "Ändern" : "Neu anlegen", [label("Name", name), label("Preisart", type), priceLabel, unitLabel, label("Dauer", minutes), label("Kurze Beschreibung (freiwillig)", text), fields.node, clash.node], async () => {
    if (!name.value.trim()) need(name, "Bitte geben Sie einen Namen ein.");
    const body = { name: name.value.trim(), price: type.value === "anfrage" ? 0 : readEuro(price), price_type: type.value, min: +minutes.value, text: text.value.trim(), fields: fields.value(), clash: clash.value() };
    if (unit) body.unit = type.value === "anfrage" ? "" : unit.value.trim();
    await send(s ? "services/" + s.id : "services", s ? "PUT" : "POST", body, "Gespeichert: " + body.name);
  }, s && erase(s.name + " löschen?", "Kunden können das dann nicht mehr wählen. Schon Gebuchtes bleibt bestehen.", "services/" + s.id));
}

export { services };
