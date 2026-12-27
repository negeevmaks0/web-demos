/* Preisliste: Frauen, Männer oder Gesicht. Pakete stehen vorn, einzelne Zonen darunter. */
(() => {
  "use strict";
  document.addEventListener("kern:preise", () => {
    const { el } = K, root = K.root(), teile = new Map();
    for (const h of [...root.querySelectorAll(":scope>h2")]) {
      const [wer, was] = h.textContent.split(": "), liste = h.nextElementSibling;
      if (!teile.has(wer)) teile.set(wer, []);
      teile.get(wer).push({ was, liste });
    }
    if (teile.size < 2) return;
    const namen = [...teile.keys()], zeig = wer => {
      tafeln.forEach((t, n) => { t.hidden = n !== wer; });
      knoepfe.forEach((b, n) => b.setAttribute("aria-pressed", String(n === wer)));
    };
    const tafeln = new Map(), knoepfe = new Map();
    for (const [wer, gruppen] of teile) {
      gruppen.sort((a, b) => (b.was === "Pakete") - (a.was === "Pakete"));
      tafeln.set(wer, el("section", { class: "p-tafel", "aria-label": wer }, gruppen.flatMap(({ was, liste }) => {
        liste.querySelectorAll(".k-svc-name").forEach(n => { n.textContent = n.textContent.replace(" (Herren)", ""); });
        if (was === "Pakete") liste.classList.add("p-pakete");
        return [was ? el("h2", null, was === "Pakete" ? "Pakete" : "Einzelne Zonen") : "", liste];
      }).filter(Boolean)));
      knoepfe.set(wer, el("button", { type: "button", onclick: () => { zeig(wer); history.replaceState(null, "", "#" + encodeURIComponent(wer.toLowerCase())); } }, wer));
    }
    root.replaceChildren(el("div", { class: "p-wer", role: "group", "aria-label": "Für wen" }, ...knoepfe.values()), ...tafeln.values());
    const ziel = decodeURIComponent(location.hash.slice(1));
    zeig(namen.find(n => n.toLowerCase() === ziel) || namen[0]);
  });
})();
