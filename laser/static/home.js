/* Startseite: Preis in der Szene, Gesichtspflege und die nächsten freien Zeiten. */
const $ = id => document.getElementById(id), el = K.el;
async function start() {
  $("next").replaceChildren(K.skeleton(2)); let S;
  try { S = await K.load(); } catch (e) { return K.loadError($("next"), e, start); }
  const svc = k => S.services.find(s => s.key === k), buche = l => "termin.html?l=" + l.map(s => s.id).join(",");
  const guenstigste = svc("f-achseln"); if (guenstigste) $("ab1").textContent = ` Achseln kosten ${K.price(guenstigste)}, der Termin dauert etwa ${K.dur(guenstigste.min)}`;
  const pflege = S.services.filter(s => s.key.startsWith("g-"));
  $("pflege").replaceChildren(...pflege.map(s => el("li", null, el("h3", null, s.name), el("p", null, s.text), el("p", { class: "preis" }, K.price(s)), el("p", { class: "zeit" }, "etwa " + K.dur(s.min)), el("a", { class: "k-link", href: buche([s]) }, "Zeit aussuchen"))));
  const erst = svc("f-achseln") || S.services[0], tage = S.days.map(d => [d.date, K.slots(d, [erst.id])]).filter(x => x[1].length).slice(0, 3);
  $("next").replaceChildren(...tage.map(([k, sl]) => { const n = Math.max(1, Math.floor(sl.length / 4)); return el("div", null, el("h3", null, K.long(k)), el("div", { class: "k-chips" }, sl.filter((_, i) => i % n === 0).slice(0, 4).map(m => el("a", { href: `termin.html?d=${k}&t=${m}` }, K.hm(m))))); }));
  if (!tage.length) $("next").replaceChildren(el("p", null, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
}
start();
