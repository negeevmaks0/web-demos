/* Was der Betrieb selbst ändert: Aktion auf der Startseite und eigene Fotos der Leistungen. Ohne Server bleibt die gebaute Seite stehen. */
(() => {
  "use strict";
  const { el } = K, meta = document.querySelector('meta[name="k-api"]'), base = meta ? meta.content : "";

  function offer(a, today) {
    const main = document.querySelector("main"), first = main && main.querySelector("section");
    if (!a || !main || !document.body.classList.contains("k-p-index") || a.bis && a.bis < today) return;
    let before = first;
    while (before && before.parentNode !== main) before = before.parentNode;
    const cta = document.querySelector(".k-cta");
    main.insertBefore(el("section", { class: "k-aktion", "aria-labelledby": "k-aktion-h" },
      el("div", null, el("h2", { id: "k-aktion-h" }, a.titel), a.text ? el("p", null, a.text) : null, a.bis ? el("p", { class: "k-aktion-bis" }, `Gültig bis ${K.short(a.bis)}`) : null),
      cta ? el("a", { class: "k-btn", href: cta.getAttribute("href") }, cta.textContent) : null), before);
  }

  function photos(list) {
    for (const [slug, path] of Object.entries(list || {})) {
      if (!/^[a-z0-9-]+$/.test(slug)) continue;
      const url = path.startsWith("data:image/") ? path : base + path;
      document.querySelectorAll(`img[src*="static/teil-${slug}.webp"]`).forEach(i => {
        const old = i.getAttribute("src");
        i.onerror = () => { i.onerror = null; i.src = old; };
        i.src = url;
      });
      /* Kachel ohne Foto aus dem Bau */
      document.querySelectorAll(`.k-tiles a[href="leistung-${slug}.html"]`).forEach(a => {
        if (a.querySelector("img")) return;
        a.prepend(el("img", { alt: "", width: 960, height: 640, loading: "lazy", src: url, onerror: e => e.target.remove() }));
      });
    }
  }

  K.load().then(S => { if (S.website) { offer(S.website.aktion, S.today); photos(S.website.fotos); } }, () => { /* die Seite geht auch ohne */ });
})();
