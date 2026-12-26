/* Tiere als Karten: kurz auf Startseite und Tierseite, mit Filtern in der ganzen Liste. */
(() => {
  "use strict";
  const { L, W, el } = R, liste = document.querySelector("#liste"), gross = "gross" in liste.dataset, max = +liste.dataset.hoechstens || 99, ohne = "ohne" in liste.dataset ? new URLSearchParams(location.search).get("id") : null, nur = liste.dataset.art;
  const an = { art: "", ja: new Set(), sort: "" }, start = new URLSearchParams(location.search).get("art"); if (gross && R.ART[start]) an.art = start;
  const passt = (k, art, ja) => (!art || k.art === art) && [...ja].every(x => k.ja.includes(x));
  function mal() {
    let l = R.lesen().tiere.filter(k => k.id !== ohne && k.status !== "weg" && (gross || k.status === "sucht") && (!nur || k.art === nur)).sort((a, b) => (a.status === "reserviert") - (b.status === "reserviert") || a.seit.localeCompare(b.seit));
    if (gross) { filter(l); l = l.filter(k => passt(k, an.art, an.ja)); if (an.sort) l.sort((a, b) => a.jahre - b.jahre); document.querySelector(".treffer").textContent = l.length ? L(`${l.length} ${l.length === 1 ? "Tier" : "Tiere"}, ${an.sort ? "die jüngsten" : "wer am längsten wartet, steht"} zuerst`, `Найдено: ${l.length}. ${an.sort ? "Сначала самые молодые" : "Сначала те, кто ждёт дольше"}`) : ""; }
    liste.replaceChildren(...l.slice(0, max).map(k => R.karte(k, gross)));
    if (!l.length) liste.append(el("li", { class: "leer" }, el("p", null, L("So ein Tier wohnt gerade nicht bei uns.", "Такого животного у нас сейчас нет.")), gross ? el("button", { class: "knopf leer", type: "button", onclick: () => { an.art = ""; an.ja.clear(); mal(); } }, L("Filter lösen", "Снять фильтры")) : null));
  }
  function filter(l) {
    const reihe = (id, werte, gedr, tu, zahl) => { const box = document.querySelector(id), f = box.contains(document.activeElement) ? document.activeElement.value : null;
      box.replaceChildren(...werte.map(([v, t]) => el("button", { type: "button", value: v, "aria-pressed": String(gedr(v)), onclick: () => { tu(v); mal(); } }, t, zahl ? el("small", null, String(zahl(v))) : null)));
      if (f !== null) [...box.children].find(b => b.value === f)?.focus(); };
    reihe("#f-art", Object.entries(R.ART), v => an.art === v, v => { an.art = an.art === v ? "" : v; }, v => l.filter(k => passt(k, v, an.ja)).length);
    reihe("#f-ja", Object.entries(R.JA), v => an.ja.has(v), v => { an.ja.has(v) ? an.ja.delete(v) : an.ja.add(v); }, v => l.filter(k => passt(k, an.art, new Set([...an.ja, v]))).length);
    reihe("#f-sort", [["jung", L("Junge zuerst", "Сначала молодые")]], () => !!an.sort, () => { an.sort = an.sort ? "" : "jung"; });
  }
  mal(); addEventListener("storage", mal); addEventListener("pageshow", e => e.persisted && mal());
})();
