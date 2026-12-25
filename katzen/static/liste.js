/* Kätzchen als Karten: kurz auf der Startseite und beim Kätzchen, mit Filtern in der ganzen Liste. */
(() => {
  "use strict";
  const { L, W, el } = R, liste = document.querySelector("#liste"), gross = "gross" in liste.dataset, max = +liste.dataset.hoechstens || 99, ohne = "ohne" in liste.dataset ? new URLSearchParams(location.search).get("id") : null;
  const wahl = { status: "", farbe: "", w: "" };
  const FARBE = { Blau: L("Blau", "Голубой"), Golden: L("Golden", "Золотой"), Lilac: L("Lilac", "Лиловый") };
  const karte = k => el("li", { class: k.status }, el("a", { href: `katze.html?id=${encodeURIComponent(k.id)}` }, el("img", { src: R.bild(k), alt: "", width: 1400, height: 1120, loading: "lazy" }),
    el("div", null, el("h3", null, W(k.name)), el("p", { class: "preis" }, R.eur(k.preis)), el("p", null, `${W(k.farbe)}, ${R.art(k)}, ${R.wochen(R.alter(k))}`), el("p", { class: "stand" }, k.status === "frei" ? R.bereit(k) : R.status(k)),
      gross ? [el("p", { class: "ueber" }, W(k.text)), k.gramm?.length ? el("p", { class: "leise ueber" }, `${L("Wiegt", "Весит")} ${R.gewicht(k.gramm.at(-1))}`) : null] : null)));
  const passt = (k, x) => (!x.status || k.status === x.status) && (!x.farbe || k.farbe[0] === x.farbe) && (!x.w || (k.w ? "w" : "m") === x.w);
  function mal() {
    let l = R.lesen().katzen.filter(k => k.id !== ohne && (gross ? k.status !== "weg" : k.status === "frei")).sort((a, b) => a.status.localeCompare(b.status) || a.geboren.localeCompare(b.geboren));
    if (gross) { filter(l); l = l.filter(k => passt(k, wahl)); document.querySelector(".treffer").textContent = l.length ? L(`${l.length} Kätzchen`, `Найдено: ${l.length}`) : ""; }
    liste.replaceChildren(...l.slice(0, max).map(karte));
    if (!l.length) liste.append(el("li", { class: "leer" }, wahl.farbe || wahl.w || wahl.status ? L("So eines wohnt gerade nicht bei uns. ", "Такого котёнка сейчас нет. ") : L("Gerade sind alle Kätzchen vergeben. ", "Сейчас все котята уже нашли дом. "), el("a", { href: "warteliste.html" }, L("Nächste Würfe ansehen", "Смотреть будущие помёты"))));
  }
  function filter(l) {
    const reihe = (id, name, werte) => { const box = document.querySelector(id), fokus = box.contains(document.activeElement) ? document.activeElement.value : null;
      box.replaceChildren(...werte.map(([v, t]) => el("button", { type: "button", value: v, "aria-pressed": String(wahl[name] === v), onclick: () => { wahl[name] = wahl[name] === v ? "" : v; mal(); } }, t, el("small", null, String(l.filter(k => passt(k, { ...wahl, [name]: v })).length)))));
      if (fokus !== null) [...box.children].find(b => b.value === fokus)?.focus(); };
    reihe("#f-status", "status", [["frei", L("Noch frei", "Свободны")], ["reserviert", L("Reserviert", "В резерве")]]);
    reihe("#f-farbe", "farbe", [...new Map(l.map(k => [k.farbe[0], FARBE[k.farbe[0]] || W(k.farbe)]))]);
    reihe("#f-w", "w", [["w", L("Mädchen", "Девочки")], ["m", L("Jungen", "Мальчики")]]);
  }
  mal(); addEventListener("storage", mal); addEventListener("pageshow", e => e.persisted && mal());
})();
