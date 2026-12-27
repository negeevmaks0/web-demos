(() => {
  "use strict";
  const { L, W, el } = R, ort = document.querySelector("[data-bewertungen]"), box = document.querySelector("[data-themen]"); let thema = "";
  const T = { schrank: L("Schrank", "Шкаф"), bett: L("Bett", "Кровать"), umzug: L("Umzug", "Переезд"), geraete: L("Geräte", "Техника"), anderes: L("Anderes", "Другое") };
  function mal() {
    const alle = R.lesen().bewertungen.filter(b => b.sichtbar), l = alle.filter(b => !thema || b.thema === thema), f = box.contains(document.activeElement) && document.activeElement.value;
    box.replaceChildren(...Object.keys(T).filter(k => alle.some(b => b.thema === k)).map(k => el("button", { type: "button", value: k, "aria-pressed": String(k === thema), onclick: () => { thema = thema === k ? "" : k; mal(); } }, T[k], el("small", null, String(alle.filter(b => b.thema === k).length)))));
    if (f) [...box.children].find(b => b.value === f)?.focus();
    document.querySelector(".treffer").textContent = L(`${l.length} ${l.length === 1 ? "Nachricht" : "Nachrichten"}`, `Сообщений: ${l.length}`);
    ort.replaceChildren(...l.map(b => {
      const uebersetzt = !R.RU && b.original !== b.de, p = el("p", null, R.RU ? b.original : b.de), q = el("blockquote", { lang: R.RU ? b.sprache : uebersetzt ? "de" : b.sprache }, p); let orig = false;
      return el("figure", { class: "zitat" + (b.de.length > 260 ? " gross" : "") }, q, el("figcaption", null, [T[b.thema], W((b.name || "").split("|")), W(b.wann)].filter(Boolean).join(", ")),
        uebersetzt ? el("button", { type: "button", class: "weiter", onclick: e => { orig = !orig; p.textContent = orig ? b.original : b.de; q.lang = orig ? b.sprache : "de"; e.currentTarget.textContent = orig ? "Übersetzung zeigen" : "Original zeigen"; } }, "Original zeigen") : null);
    }));
  }
  mal(); addEventListener("storage", mal);
})();
