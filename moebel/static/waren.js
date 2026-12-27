/* Warenliste: Reihen gleicher Höhe, jedes Foto in seinem eigenen Format. Mit Filtern im Angebot. */
(() => {
  "use strict";
  const { D, L, W, el } = R, liste = document.querySelector("[data-waren]"), d = liste.dataset, max = +d.max || 999, filter = "filter" in d, q = new URLSearchParams(location.search);
  const wahl = { art: q.get("art") || "", platz: 0, hoechst: 0 }, fest = "aehnlich" in d ? R.artikel(q.get("id")) : null;
  if (fest) wahl.art = "";
  const ware = a => {
    const [, w, h] = a.fotos[0], v = Math.max(.62, w / h), merk = el("button", { type: "button", class: "merk", "aria-pressed": String(R.gemerkt(a.id)), "aria-label": L(`${W(a.name)} merken`, `Добавить в список: ${W(a.name)}`) });
    const text = () => { const an = R.gemerkt(a.id); merk.textContent = an ? L("Gemerkt", "В списке") : L("Merken", "В список"); merk.setAttribute("aria-pressed", String(an)); }; text();
    merk.addEventListener("click", () => { R.merken(a.id); text(); });
    return el("li", { class: a.status, style: `--v:${v.toFixed(3)}` }, el("a", { href: `artikel.html?id=${encodeURIComponent(a.id)}` }, el("img", { src: R.bild(a.fotos[0]), alt: "", width: w, height: h, loading: "lazy" }), el("strong", null, R.eur(a.preis)), el("span", { class: "name" }, W(a.name))),
      el("p", null, [a.status === "reserviert" ? R.STATUS.reserviert : "", R.masse(a), R.nummer(a)].filter(Boolean).join(", ")), a.status === "frei" ? merk : null);
  };
  const arten = D.bereich[d.bereich] || Object.keys(D.arten);
  const passt = (a, x) => (!x.art || a.art === x.art) && (!x.platz || a.b && a.b <= x.platz) && (!x.hoechst || (a.ohne || a.preis) <= x.hoechst);
  function mal() {
    let l = R.lesen().artikel.filter(a => a.status !== "verkauft" && a.fotos.length);
    if (fest) l = l.filter(a => a.id !== fest.id && a.status === "frei").sort((a, b) => (b.art === fest.art) - (a.art === fest.art) || Math.abs(a.preis - fest.preis) - Math.abs(b.preis - fest.preis));
    else l = l.filter(a => arten.includes(a.art));
    if (filter) { knoepfe(l); l = l.filter(a => passt(a, wahl)); document.querySelector(".treffer").textContent = l.length ? R.teile(l.length) : ""; }
    if (max < 999 && !fest) { const z = {}; l = l.filter(a => (z[a.art] = (z[a.art] || 0) + 1) <= 2); }
    liste.replaceChildren(...l.slice(0, max).map(ware), el("li", { class: "rest", "aria-hidden": "true" }));
    if (!l.length) liste.replaceChildren(el("li", { class: "nichts" }, el("p", null, wahl.platz ? L(`Mit höchstens ${wahl.platz} cm Breite ist gerade nichts da. Nur Stücke mit Maßangabe werden hier gezählt.`, `Вещей шириной до ${wahl.platz} см сейчас нет. Учитываются только вещи с указанными размерами.`) : L("So etwas ist gerade nicht da.", "Такого сейчас нет.")), el("p", { class: "wege" }, el("button", { type: "button", class: "knopf", onclick: leeren }, L("Filter löschen", "Сбросить фильтр")), el("a", { class: "weiter", href: "kontakt.html?thema=suche" }, L("Suchwunsch schreiben", "Написать, что ищете")))));
  }
  function leeren() { wahl.art = ""; wahl.platz = wahl.hoechst = 0; document.querySelectorAll(".mass input").forEach(i => { i.value = ""; }); mal(); document.querySelector("[data-arten] button")?.focus(); }
  function knoepfe(l) {
    const box = document.querySelector("[data-arten]"), fokus = box.contains(document.activeElement) ? document.activeElement.value : null;
    box.replaceChildren(...arten.filter(a => l.some(x => x.art === a)).map(a => el("button", { type: "button", value: a, "aria-pressed": String(wahl.art === a), onclick: () => { wahl.art = wahl.art === a ? "" : a; const u = new URL(location); wahl.art ? u.searchParams.set("art", a) : u.searchParams.delete("art"); history.replaceState(null, "", u); mal(); } }, W(D.arten[a]), el("small", null, String(l.filter(x => passt(x, { ...wahl, art: a })).length)))));
    if (fokus) [...box.children].find(b => b.value === fokus)?.focus();
  }
  for (const [id, k] of [["#platz", "platz"], ["#hoechst", "hoechst"]]) document.querySelector(id)?.addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, ""); wahl[k] = +e.target.value; mal(); });
  if (wahl.art && !arten.includes(wahl.art)) wahl.art = "";
  mal(); addEventListener("storage", mal); addEventListener("pageshow", e => e.persisted && mal());
})();
