/* Drei Fragen, ein Vorschlag. Grundlage: "art" in daten.json. Neue Kätzchen ohne diese Angaben bleiben außen vor. */
(() => {
  "use strict";
  const { L, W, D, el } = R, form = document.querySelector("#berater"), rat = document.querySelector("#rat"), art = Object.fromEntries(D.katzen.map(k => [k.id, k.art || {}]));
  const GRUND = { kinder: L("mag Trubel und Kinder", "любит шум и детей"), katze: L("spielt gern mit anderen Katzen", "любит играть с другими кошками"), ruhig: L("ist gern in Ihrer Nähe", "любит быть рядом"), wild: L("spielt lange und ist neugierig", "долго играет и всё исследует"), niemand: L("schließt sich schnell einem Menschen an", "быстро привязывается к человеку") };
  function mal() {
    const f = new FormData(form), wer = f.get("wer"), zeit = f.get("zeit"), stil = f.get("art"), wert = (k, x) => art[k.id][x] || 0;
    const l = R.lesen().katzen.filter(k => k.status === "frei" && Object.keys(art[k.id] || {}).length).map(k => [k, wert(k, wer) + 1.5 * wert(k, stil) + (zeit === "abend" ? wert(k, "ruhig") : zeit === "viel" ? wert(k, "wild") / 2 : 0)]).sort((a, b) => b[1] - a[1]);
    if (!l.length) { rat.replaceChildren(el("div", null, el("h3", null, L("Gerade passt keines", "Сейчас подходящих нет")), el("p", { class: "reihe-k" }, el("a", { class: "knopf", href: "warteliste.html" }, L("Nächste Würfe", "Будущие помёты"))))); return; }
    const k = l[0][0], g = [wer, stil].filter(x => wert(k, x) > 1).map(x => GRUND[x]);
    rat.replaceChildren(el("img", { src: R.bild(k), alt: "", width: 1400, height: 1120 }), el("div", null, el("h3", null, L(`Besuchen Sie zuerst ${W(k.name)}`, `Начните со знакомства: ${W(k.name)}`)),
      el("p", null, g.length ? `${W(k.name)} ${g.join(L(" und ", " и "))}.` : W(k.text)),
      zeit === "abend" && wer !== "katze" ? el("p", { class: "hinweis" }, L("Sie sind tagsüber weg. Nehmen Sie dann lieber zwei Kätzchen, sonst wird es einem zu still.", "Днём вас нет дома. Тогда лучше взять двоих, одному будет скучно.")) : null,
      el("p", { class: "reihe-k" }, el("a", { class: "knopf", href: `katze.html?id=${encodeURIComponent(k.id)}` }, L(`${W(k.name)} ansehen`, "Посмотреть")))));
  }
  form.addEventListener("change", mal); form.addEventListener("submit", e => e.preventDefault()); mal();
})();
