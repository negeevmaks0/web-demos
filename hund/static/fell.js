/* Nächster Termin: letzter Besuch plus üblicher Abstand für dieses Fell. */
(() => {
  "use strict";
  const fell = document.querySelector("#r-fell"), tag = document.querySelector("#r-tag"), aus = document.querySelector(".r-aus"), heute = new Date(); heute.setHours(0, 0, 0, 0);
  const start = new Date(heute); start.setDate(start.getDate() - 35); tag.value = K.key(start); tag.max = K.key(heute);
  function mal() {
    if (!tag.value || tag.value > tag.max) { aus.textContent = "Bitte wählen Sie einen Tag, der schon war."; return; }
    const d = K.date(tag.value); d.setDate(d.getDate() + 7 * +fell.value); const w = Math.round((d - heute) / 6048e5);
    const text = w < 0 ? "Es ist schon Zeit." : w === 0 ? "Diese Woche." : w === 1 ? "In einer Woche." : `In etwa ${w} Wochen.`;
    aus.replaceChildren(K.el("b", {}, text), w > 0 ? ` Um den ${K.long(K.key(d)).replace(/^[^,]+,\s*/, "")}. ` : " Je länger es dauert, desto fester werden die Knoten. ", K.el("a", { class: "k-link", href: "termin.html" }, "Zeit aussuchen"));
  }
  fell.addEventListener("change", mal); tag.addEventListener("input", mal); document.querySelector("#rechner").addEventListener("submit", e => e.preventDefault()); mal();
})();
