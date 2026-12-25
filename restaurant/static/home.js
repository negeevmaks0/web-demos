/* Startseite: Uhrzeit schieben, Karte, Licht und freie Tische passen sich an. */
const $ = id => document.getElementById(id), el = K.el;
/* Welche Karte wann gilt, erkannt am Namen aus der Verwaltung. Reihenfolge = was auf dem Tisch steht */
const TEILE = [[/fr[üu]hst/i, 540, 690, "Frühstück"], [/mittag/i, 690, 870, "Mittagessen"], [/kuchen|kaffee/i, 870, 1050, "Kuchen"], [/abend/i, 1050, 1440, "Abendessen"]];
let S, W, zeit, leute = 2, was = -1;
const name = n => S.services.find(s => s.key === (n <= 2 ? "zwei" : n <= 4 ? "vier" : "acht")) || S.services[0];
function karte() {
  const i = TEILE.findIndex(([, a, b]) => zeit >= a && zeit < b), t = TEILE[i], c = (S.menu || []).find(x => t[0].test(x.name));
  $("uhr").textContent = K.hm(zeit) + " Uhr"; $("zeit").setAttribute("aria-valuetext", `${K.hm(zeit)} Uhr, ${t[3]}`);
  document.body.classList.toggle("abend", zeit >= 1110); if (W) W.zeige(zeit / 60, i);
  if (i !== was) { was = i; $("h").textContent = i === 3 ? "Abends wird warm gekocht." : ["Jetzt gibt es Frühstück.", "Jetzt ist Mittag.", "Jetzt ist Zeit für Kuchen."][i];
    $("bis").textContent = i === 3 ? "Warme Küche bis eine Stunde vor Schluss" : `${K.hm(t[1])} bis ${K.hm(t[2])} Uhr`;
    $("gerichte").replaceChildren(...(c ? c.items.filter(x => x.available !== false).slice(0, 5) : []).map(x => el("li", null, el("b", null, x.name), el("span", { class: "p" }, K.euro(x.price)), x.text ? el("small", null, x.text) : ""))); }
  tisch();
}
function tisch() {
  const s = name(leute), frei = S.days.filter(d => K.slots(d, [s.id]).includes(zeit)).slice(0, 3);
  const knopf = (z, t, l) => el("button", { type: "button", "data-z": z, "aria-label": l, disabled: leute + z < 1 || leute + z > 8, onclick: () => { leute += z; tisch(); const b = $("tisch").querySelector(`[data-z="${z}"]`); (b.disabled ? $("tisch").querySelector(`[data-z="${-z}"]`) : b).focus(); } }, t);
  $("tisch").replaceChildren(
    el("div", { class: "leute", role: "group", "aria-label": "Zahl der Gäste" }, knopf(-1, "−", "Ein Gast weniger"), el("p", { "aria-live": "polite" }, `${leute} ${leute === 1 ? "Gast" : "Gäste"}`), knopf(1, "+", "Ein Gast mehr")),
    el("div", { class: "tage" }, frei.length ? frei.map(d => el("a", { href: `termin.html?l=${s.id}&d=${d.date}&t=${zeit}` }, el("b", null, new Date(d.date + "T12:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })), " Tisch nehmen")) : el("p", null, "Um diese Uhrzeit ist online kein Tisch frei. ", el("a", { class: "k-link", href: "termin.html?l=" + s.id }, "Andere Zeiten ansehen"))));
}
async function start() {
  $("gerichte").replaceChildren(K.skeleton(4));
  try { S = await K.load(); } catch (e) { return K.loadError($("gerichte"), e, start); }
  const j = new Date(), m = Math.round((j.getHours() * 60 + j.getMinutes()) / 30) * 30, r = $("zeit"); zeit = m >= 540 && m <= 1290 ? m : 630; r.value = zeit;
  W = wand($("licht")); r.addEventListener("input", () => { zeit = +r.value; karte(); }); karte();
}
start();
