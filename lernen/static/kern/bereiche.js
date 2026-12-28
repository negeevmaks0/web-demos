/* Kacheln mit Preis, „jetzt geöffnet“ je Standort und die Auswahl auf der Seite eines Bereichs. */
(() => {
  "use strict";
  const { el, hm } = K, box = document.querySelector('[data-k="bereich"]');
  const of = (S, keys) => S.services.filter(s => keys.split(" ").includes(s.key));

  function prices(S) {
    document.querySelectorAll("[data-k-price]").forEach(e => {
      /* Preis der ersten, namensgebenden Arbeit. „ab“ auch dann, wenn sie die günstigste von mehreren ist. */
      const all = of(S, e.dataset.kPrice), main = S.services.find(s => s.key === e.dataset.kPrice.split(" ")[0]) || all[0];
      if (main && "kAb" in e.dataset && all.length > 1) {
        const fest = all.filter(s => s.price_type !== "anfrage" && s.price), min = Math.min(...fest.map(s => s.price));
        if (fest.length) return void (e.textContent = (fest.every(s => s.price === min) ? "" : "ab\u00a0") + K.euro(min));
      }
      e.textContent = !main ? "" : all.length > 1 && main.price_type === "fix" && all.every(s => s.price_type === "anfrage" || s.price >= main.price) ? "ab\u00a0" + K.euro(main.price) : K.price(main);
    });
  }

  function sites(S) {
    const day = K.date(S.today), shut = (S.closed || []).some(c => c.from <= S.today && S.today <= c.to);
    document.querySelectorAll("[data-k-site]").forEach(e => {
      const x = (S.sites || []).find(v => v.id === e.dataset.kSite), line = e.querySelector(".k-site-open");
      if (!x) return;
      const spans = shut ? [] : x.hours[day.getDay()] || [], now = spans.find(([a, b]) => S.now >= a && S.now < b), next = spans.find(([a]) => S.now < a);
      line.textContent = now ? `Jetzt geöffnet bis ${hm(now[1])} Uhr` : next ? `Heute geöffnet ab ${hm(next[0])} Uhr` : "Gerade geschlossen";
      line.classList.toggle("k-on", !!now);
    });
  }

  function choice(S) {
    const list = of(S, box.dataset.keys).map(s => ({ ...s, group: "" })), set = new Set(list.slice(0, 1).map(s => s.id));
    if (!list.length) return box.replaceChildren(el("p", null, "Das können Sie gerade nicht online buchen. ", K.mailUs("Schreiben Sie uns"), "."));
    const book = S.modi.includes("termin"), page = book ? "termin.html" : "anfrage.html";
    const sum = el("p", { class: "preis" }), time = el("p", { class: "zeit" }), go = el("a", { class: "k-btn" }, book ? S.worte.wahl : "Fotos schicken, Preis bekommen");
    const pick = K.picker(list, set, show, s => [s.text, book && K.dur(s.min)].filter(Boolean).join(", "));
    function show() {
      const p = pick.picked();
      sum.textContent = !p.length ? "Bitte etwas wählen" : p.length > 1 && p.some(s => s.unit) ? "Preis nach Maß" : p.length > 1 ? K.total(p).text : K.price(p[0]);
      time.textContent = !p.length ? "" : !book ? "Den festen Preis bekommen Sie nach den Fotos." : `Dauer etwa ${K.dur(p.reduce((n, s) => n + s.min, 0))}, ${S.worte.zahlung}`;
      go.hidden = !p.length;
      go.href = page + "?l=" + p.map(s => s.id).join(",");
      document.querySelectorAll(".k-cta,.k-float").forEach(a => { a.href = p.length ? go.href : page; });
    }
    pick.sync(); show();
    const first = list[0], head = document.querySelector('[data-k="start"]');
    if (head) head.replaceChildren(el("p", { class: "k-start-price" }, K.price(first)), book ? el("p", { class: "k-start-time" }, `Dauer etwa ${K.dur(first.min)}`) : "", el("a", { class: "k-btn", href: `${page}?l=${first.id}` }, go.textContent));
    /* Die feste Leiste am Handy verschwindet, solange der eigene Knopf zu sehen ist */
    const float = document.querySelector(".k-float");
    if (float && "IntersectionObserver" in window) {
      const seen = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); float.style.visibility = seen.size ? "hidden" : ""; });
      [go, head && head.querySelector(".k-btn")].filter(Boolean).forEach(x => io.observe(x));
    }
    box.replaceChildren(pick.box, el("div", { class: "posten", "aria-live": "polite" }, sum, time, go));
  }

  async function start() {
    if (box) box.replaceChildren(K.skeleton(3));
    try { const S = await K.load(); prices(S); sites(S); if (box) choice(S); } catch (e) { if (box) K.loadError(box, e, start); }
  }
  start();
})();
