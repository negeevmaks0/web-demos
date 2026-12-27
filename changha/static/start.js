// Startseite: Becher füllt sich beim Scrollen
(() => {
// Der Becher hängt direkt an der Scrollposition: jeder Pixel bewegt ihn, vor und zurück
const b = $("[data-buehne]"), akte = $$(".akt", b), v = optik({ id: "milch-zucker", g: true, zucker: 100, eis: 2, milch: "n", tops: ["tapioka"] });
const TEE = ["#c98a4c", "#b3733a", "#9c5a2a"], MIT = ["#f3dfc6", "#d3a173", "#a9703f"], ZIEL = [v.farben[0], "#e5c6a5", v.farben[1]];
const FAHRT = [ // Stelle, Füllung, Eis, Deckel, Perlen, Schlieren, Milch, klar, Farben
  [0, 1, 4, 1, 1, 1, 1, 0, ZIEL], [.13, .1, 0, 0, 0, 0, 0, 1, TEE], [.32, .52, 0, 0, 0, 0, 0, 1, TEE], [.36, .55, 0, 0, 0, 0, .3, .6, TEE], [.52, .86, 0, 0, 0, .3, 1, 0, MIT], [.72, 1, 4, 0, 0, 1, 1, 0, ZIEL], [.92, 1, 4, 0, 1, 1, 1, 0, ZIEL], [.98, 1, 4, 1, 1, 1, 1, 0, ZIEL], [1, 1, 4, 1, 1, 1, 1, 0, ZIEL]], TEXT = [.07, .33, .53, .73, 2];
const k = new Becher($("canvas.gross", b), v); let ziel = 0, ist = 0, akt = 0, laeuft = false, vor = 0;
function stelle(p) { const i = Math.max(1, FAHRT.findIndex(f => f[0] >= p)), a = FAHRT[i - 1], e = FAHRT[i], q = (p - a[0]) / (e[0] - a[0]), l = n => a[n] + (e[n] - a[n]) * q; k.fahre({ ...v, pegel: l(1), eis: l(2), offen: l(3) < .5, streifen: l(5), milch: l(6), klar: l(7) }, l(3), l(4), a[8], e[8], q);
  const n = TEXT.findIndex(x => p < x); if (n !== akt) { akt = n; akte.forEach((x, m) => x.classList.toggle("an", m === n)); } }
function takt(z) { const dt = Math.min(50, z - vor); vor = z; ist += (ziel - ist) * (1 - Math.exp(-dt / 45)); if (Math.abs(ziel - ist) < .0004) ist = ziel; stelle(ist); if (ist !== ziel) requestAnimationFrame(takt); else laeuft = false; }
const rolle = () => { const r = b.getBoundingClientRect(), w = r.height - $(".szene", b).offsetHeight; ziel = w > 50 ? Math.max(0, Math.min(1, (70 - r.top) / w)) : 0; if (ziel !== ist && !laeuft) { laeuft = true; vor = performance.now() - 16; requestAnimationFrame(takt); } };
addEventListener("scroll", rolle, { passive: true }); addEventListener("resize", rolle); rolle(); $("canvas.gross", b).onclick = () => (ist < .01 || ist > .93) && k.ruehren();
let x = tagestee(); const tag = () => { $("[data-tages-bild]").innerHTML = `<canvas data-becher="${packe(x)}" aria-hidden="true"></canvas>`; $("[data-tages-name]").textContent = voll(sorte(x.id)); $("[data-tages-rezept]").textContent = rezept(x); $("[data-tages-preis]").textContent = euro(preis(x)); $("[data-tages-link]").href = "mischen.html#" + packe(x); becher($("[data-tages-bild]")); };
$("[data-tages-rein]").onclick = () => inTuete(packe(x)); $("[data-tages-neu]").onclick = () => { let l = SORTEN.filter(s => s.id !== x.id && !SET().aus.includes(s.id)); x = standard(l[Math.random() * l.length | 0].id); tag(); }; tag();
const fav = lies("fav", []).filter(f => entpacke(f)), w = $("[data-wieder]"); if (fav.length) { w.hidden = false; w.innerHTML = `<h2>${t("Wie immer?", "The usual?")}</h2><ul class="wiederliste">${fav.slice(0, 3).map(f => { const z = entpacke(f); return `<li><canvas data-becher="${f}" aria-hidden="true"></canvas><div><b>${esc(voll(sorte(z.id)))}</b><span>${esc(rezept(z))}</span></div><strong>${euro(preis(z))}</strong><button class="knopf" type="button" data-x="${f}" ${aus(z) ? "disabled" : ""}>${aus(z) ? t("Heute aus", "Sold out") : t("In die Tüte", "Add")}</button></li>`; }).join("")}</ul>`; w.onclick = e => { const q = e.target.closest("[data-x]"); if (q) inTuete(q.dataset.x); }; becher(w); }
stempelBild($("[data-stempel]"));
})();
