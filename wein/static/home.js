/* Startseite: Probe und Zahl der Gäste wählen, die Tafel deckt sich, Preis und nächste Tage stehen daneben. */
const $ = id => document.getElementById(id), el = K.el;
/* Von hell nach dunkel; eine Probe mit n Weinen nimmt n Stufen davon */
const FARBEN = [[.93, .90, .52], [.95, .84, .40], [.93, .70, .28], [.95, .52, .42], [.74, .13, .17], [.42, .03, .12]];
const NAME = ["Riesling", "Weißburgunder", "Grauburgunder", "Spätburgunder Rosé", "Spätburgunder", "Dornfelder"];
const SAGT = ["leicht, grüner Apfel", "weich, reife Birne", "kräftig, Quitte", "frisch, Erdbeere", "Kirsche, etwas Holz", "dunkel, Brombeere"];
const kurz = d => new Date(d.date + "T12:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" });
let S, T, angebot, gaeste = 8;
const stufen = n => n >= 6 ? [0, 1, 2, 3, 4, 5] : { 1: [0], 2: [0, 4], 3: [0, 3, 4], 4: [0, 2, 3, 4], 5: [0, 1, 2, 3, 4] }[n];
const zahl = o => Math.max(1, Math.min(6, +((o.text.match(/(\d+)\s*Wein/) || [])[1] || 4)));

function plan() {
  const o = angebot, frei = o.dates.filter(d => d.left >= gaeste).slice(0, 3), i = $("plan");
  const knopf = (z, t, l) => el("button", { type: "button", "aria-label": l, "data-z": z, disabled: gaeste + z < 2 || gaeste + z > Math.max(...S.offers.map(x => x.max)), onclick: () => { gaeste += z; if (gaeste > angebot.max || gaeste < angebot.min) angebot = S.offers.find(x => gaeste >= x.min && gaeste <= x.max) || angebot; zeige(z); } }, t);
  i.replaceChildren(
    el("div", { class: "gaeste", role: "group", "aria-label": "Zahl der Gäste" }, knopf(-1, "−", "Ein Gast weniger"), el("p", { "aria-live": "polite" }, el("b", null, String(gaeste)), " Gäste"), knopf(1, "+", "Ein Gast mehr")),
    el("div", { class: "proben", role: "group", "aria-label": "Weinprobe" }, S.offers.map(x => { const geht = gaeste >= x.min && gaeste <= x.max;
      return el("button", { type: "button", "aria-pressed": String(x === o), onclick: () => { angebot = x; gaeste = Math.min(x.max, Math.max(x.min, gaeste)); zeige(0); } }, el("b", null, x.name), el("span", null, geht ? x.text : `${x.min} bis ${x.max} Gäste`), el("em", null, K.euro(x.price))); })),
    el("div", { class: "fazit" }, el("p", { class: "preis" }, K.euro(o.price * gaeste)), el("p", null, `für alle zusammen, ${K.dur(o.minutes)}`),
      el("div", { class: "tage" }, frei.map(d => el("a", { href: `gruppe.html?o=${o.id}&d=${d.date}&t=${d.start}&p=${gaeste}` }, el("b", null, kurz(d)), `${K.hm(d.start)} Uhr`)), frei.length ? "" : el("p", null, "Für so viele ist gerade kein Tag frei. ", K.mailUs("Schreiben Sie uns"), ".")),
      frei.length ? el("a", { class: "k-link", href: `gruppe.html?o=${o.id}&p=${gaeste}` }, "Alle freien Tage") : ""));
}
function zeige(z) {
  plan(); const st = stufen(zahl(angebot)); if (T) T.zeige(gaeste, st.map(i => FARBEN[i]));
  if (z) { const b = $("plan").querySelector(`[data-z="${z}"]`); (b.disabled ? $("plan").querySelector(`[data-z="${-z}"]`) : b).focus({ preventScroll: true }); }
  $("wtext").textContent = `${angebot.name}: ${angebot.text}. Zum Beispiel diese Weine, je nach Jahr und Vorrat.`;
  $("glaeser").replaceChildren(...st.map(i => { const p = el("i", { "aria-hidden": "true", css: { "--w": `rgb(${FARBEN[i].map(v => Math.round(Math.pow(v, .9) * 255)).join(" ")})` } }); return el("li", null, p, el("b", null, NAME[i]), el("span", null, SAGT[i])); }));
}
async function start() {
  $("plan").replaceChildren(K.skeleton(3));
  try { S = await K.load(); } catch (e) { return K.loadError($("plan"), e, start); }
  if (!(S.offers || []).length) return $("plan").replaceChildren(el("p", null, "Zurzeit planen wir keine Proben. ", K.mailUs("Schreiben Sie uns"), "."));
  angebot = S.offers.find(o => gaeste >= o.min && gaeste <= o.max && zahl(o) > 5) || S.offers[0]; gaeste = Math.min(angebot.max, Math.max(angebot.min, gaeste));
  T = tafel($("tafel")); if (!T) document.body.classList.add("ohne-tafel"); zeige(0);
}
start();
