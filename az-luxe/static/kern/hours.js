/* Öffnungszeiten und „heute geöffnet“ aus dem Server-Stand */
(() => {
  "use strict";
  const { el, hm } = K, table = document.querySelector('[data-k="hours"]'), line = document.querySelector('[data-k="open"]');
  if (!table && !line) return;
  K.load().then(S => {
    const today = K.date(S.today), wd = today.getDay(), now = S.now;
    const shut = (S.closed || []).some(c => c.from <= S.today && S.today <= c.to) || !!(S.days && !S.days.some(d => d.date === S.today));
    const spans = shut ? [] : S.hours[wd] || [];
    if (table) table.replaceChildren(el("caption", { class: "k-sr" }, "Öffnungszeiten"), el("tbody", null, [1, 2, 3, 4, 5, 6, 0].map(i =>
      el("tr", { class: i === wd ? "k-now" : null }, el("th", { scope: "row" }, K.DN[i]),
        el("td", null, i === wd && shut && (S.hours[i] || []).length ? "heute geschlossen" : (S.hours[i] || []).length ? S.hours[i].map(([a, b]) => `${hm(a)} bis ${hm(b)}`).join(" und ") + " Uhr" : "geschlossen")))));
    const later = (S.closed || []).filter(c => c.to >= S.today).slice(0, 4);
    const box = document.querySelector('[data-k="closed"]');
    if (box && later.length) box.textContent = "Geschlossen: " + later.map(c => c.from === c.to ? K.short(c.from) : `${K.short(c.from)} bis ${K.short(c.to)}`).join(", ");
    if (!line) return;
    const inside = spans.find(([a, b]) => now >= a && now < b), next = spans.find(([a]) => now < a);
    const tail = S.modi.includes("termin") ? ", online buchen geht immer" : "";
    line.textContent = inside ? `Heute geöffnet bis ${hm(inside[1])} Uhr` : next ? `Heute geöffnet ab ${hm(next[0])} Uhr` : "Gerade geschlossen" + tail;
  }).catch(() => { if (line) line.textContent = "Die Öffnungszeiten können gerade nicht geladen werden."; });
})();
