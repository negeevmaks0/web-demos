/* Speisekarte mit Preisen aus der Verwaltung */
(() => {
  "use strict";
  const { el } = K, root = K.root();
  if (!root) return;
  async function start() {
    root.replaceChildren(K.skeleton(6));
    let S;
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    const cats = (S.menu || []).filter(c => c.items.length);
    if (!cats.length) return root.replaceChildren(el("p", { class: "k-empty" }, "Die Karte wird gerade neu geschrieben. Fragen Sie uns gern: ", K.mailUs("Nachricht schreiben"), "."));
    root.replaceChildren(
      cats.length > 1 ? el("nav", { class: "k-cats", "aria-label": "Bereiche der Karte" }, cats.map(c => el("a", { href: "#k-c" + c.id }, c.name))) : "",
      el("div", { class: "k-menucard" }, cats.map(c => el("section", { id: "k-c" + c.id }, el("h2", null, c.name), el("ul", { class: "k-dishes" }, c.items.map(i =>
        el("li", { class: i.available === false ? "k-off" : null },
          el("span", { class: "k-dish" }, i.name), el("span", { class: "k-svc-price" }, K.euro(i.price)),
          i.text ? el("span", { class: "k-note" }, i.text) : null,
          i.available === false ? el("span", { class: "k-note" }, "Zurzeit nicht verfügbar") : null,
          i.allergens ? el("span", { class: "k-note" }, "Allergene: " + i.allergens) : null)))))),
      el("p", { class: "k-help" }, "Fragen zu Zutaten und Allergenen beantworten wir gern."));
  }
  start();
})();
