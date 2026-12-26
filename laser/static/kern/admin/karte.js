/* Speisekarte */
import { btn, dialogForm, el, empty, erase, euro, head, input, label, list, moneyInput, need, readEuro, send } from "./basis.js?117bbd75d7";
import { row } from "./eingang.js?117bbd75d7";

/* ---------- Speisekarte ---------- */
function menu() {
  const cats = list("menu");
  return [
    head("Speisekarte", btn("pri", "Bereich hinzufügen", () => category(null), { "data-f": "catadd" })),
    cats.length ? cats.map(c => el("section", null, el("header", null, el("h2", null, c.name), el("div", { class: "acts" }, btn("sec", "Umbenennen", () => category(c), { "data-f": "cat" + c.id, "aria-label": c.name + " umbenennen" }), btn("sec", "Gericht hinzufügen", () => dish(c, null), { "data-f": "dadd" + c.id, "aria-label": "Gericht zu " + c.name + " hinzufügen" }))),
      c.items.length ? el("div", null, c.items.map(i => row("i" + i.id, i.name, [i.text, i.available === false ? "Nicht verfügbar" : ""].filter(Boolean).join(". "), euro(i.price), () => dish(c, i)))) : empty("Noch keine Gerichte."))) : empty("Noch keine Bereiche, zum Beispiel Vorspeisen.")
  ];
}
function category(c) {
  const name = input({ maxlength: 60, value: c ? c.name : "" });
  dialogForm(c ? "Bereich ändern" : "Neuer Bereich", [label("Name", name)], async () => {
    if (!name.value.trim()) need(name, "Bitte geben Sie einen Namen ein.");
    await send(c ? "menu/categories/" + c.id : "menu/categories", c ? "PUT" : "POST", { name: name.value.trim() }, "Gespeichert.");
  }, c && erase(c.name + " löschen?", "Alle Gerichte in diesem Bereich werden mit gelöscht.", "menu/categories/" + c.id));
}
function dish(c, i) {
  const name = input({ maxlength: 80, value: i ? i.name : "" }), text = input({ maxlength: 200, value: i ? i.text : "" }), price = moneyInput(i && i.price);
  const allergens = input({ maxlength: 40, value: i ? i.allergens || "" : "" }), available = input({ type: "checkbox", checked: !i || i.available !== false });
  dialogForm(i ? "Gericht ändern" : "Neues Gericht", [label("Name", name), label("Beschreibung (freiwillig)", text), label("Preis in €", price), label("Allergene, zum Beispiel G, L", allergens), el("label", { class: "tick" }, available, el("span", null, "Zurzeit verfügbar"))], async () => {
    if (!name.value.trim()) need(name, "Bitte geben Sie einen Namen ein.");
    await send(i ? "menu/items/" + i.id : "menu/items", i ? "PUT" : "POST", { category: c.id, name: name.value.trim(), text: text.value.trim(), price: readEuro(price, true), allergens: allergens.value.trim(), available: available.checked }, "Gespeichert.");
  }, i && erase(i.name + " löschen?", "Das Gericht verschwindet von der Karte.", "menu/items/" + i.id));
}

export { menu };
