/* Preisliste. Jede Zeile führt direkt zum Buchen oder Anfragen. */
(() => {
  "use strict";
  const { el } = K, root = K.root();
  if (!root) return;
  async function start() {
    root.replaceChildren(K.skeleton(6));
    let S;
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    const book = S.modi.includes("termin"), page = book ? "termin.html" : "anfrage.html";
    if (!(S.services || []).length) return root.replaceChildren(el("p", { class: "k-empty" }, "Preise nennen wir Ihnen gern: ", K.mailUs("Nachricht schreiben"), "."));
    const row = s => el("li", null, el("a", { href: `${page}?l=${s.id}` },
      el("span", { class: "k-svc-name" }, s.name), el("span", { class: "k-svc-price" }, K.price(s)),
      el("span", { class: "k-note" }, [s.text, book ? K.dur(s.min) : ""].filter(Boolean).join(", ")),
      el("span", { class: "k-go" }, book ? `${S.worte.termin} buchen` : "Anfragen")));
    const groups = [...new Set(S.services.map(s => s.group || ""))];
    root.replaceChildren(...groups.flatMap(g => [groups.length > 1 ? el("h2", null, g || "Weitere") : "", el("ul", { class: "k-prices" }, S.services.filter(s => (s.group || "") === g).map(row))]).filter(Boolean));
    document.dispatchEvent(new CustomEvent("kern:preise", { detail: S }));
  }
  start();
})();
