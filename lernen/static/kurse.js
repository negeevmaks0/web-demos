/* Kurse mit freien Plätzen, aus dem Stand der Lernstube */
(() => {
  "use strict"; const { el } = K, kasten = document.getElementById("kurse");
  async function laden() {
    kasten.replaceChildren(K.skeleton(3)); let S; try { S = await K.load(); } catch (e) { return K.loadError(kasten, e, laden); }
    const kurse = S.offers || []; if (!kurse.length) return kasten.replaceChildren(el("p", null, "Zurzeit gibt es keine Kurse. ", K.mailUs("Schreiben Sie uns"), "."));
    kasten.replaceChildren(...kurse.map(o => { const tage = o.dates.filter(d => d.left >= o.min).slice(0, 3);
      return el("article", null, el("h3", null, o.name), el("p", null, o.text), el("p", { class: "preis" }, K.euro(o.price), el("small", null, ` je Kind, ${K.dur(o.minutes)}`)),
        tage.length ? el("ul", null, tage.map(d => el("li", null, el("a", { href: `gruppe.html?o=${o.id}&d=${d.date}&t=${d.start}` }, el("b", null, `${K.long(d.date)}, ${K.hm(d.start)} Uhr`), el("span", null, d.left === 1 ? "1 Platz frei" : `${d.left} Plätze frei`))))) : el("p", null, "Gerade ausgebucht. ", K.mailUs("Schreiben Sie uns"), ", wir melden uns beim nächsten freien Platz.")); }));
  }
  laden();
})();
