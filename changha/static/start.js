// Startseite: Becher füllt sich beim Scrollen
(() => {
const b = $("[data-buehne]"), akte = $$(".akt", b), T = { id: "milch-zucker", g: true, zucker: 100, eis: 2, milch: "n", tops: ["tapioka"] }, v = optik(T);
const szenen = [v, { ...v, farben: ["#c98a4c", "#9c5a2a"], klar: 1, milch: 0, streifen: 0, tops: [], eis: 0, pegel: .5, offen: 1 }, { ...v, streifen: 0, farben: ["#f3dfc6", "#d3a173", "#a9703f"], tops: [], eis: 0, pegel: .82, offen: 1 }, { ...v, tops: [], eis: 5, pegel: 1, offen: 1 }, { ...v, offen: 0 }];
const k = new Becher($("canvas.gross", b), szenen[0]); let alt = 0;
const rolle = () => { const r = b.getBoundingClientRect(), w = r.height - innerHeight, p = w > 50 ? Math.max(0, Math.min(.999, -r.top / w)) : 0, i = Math.floor(p * 5); if (i !== alt) { alt = i; k.setze(szenen[i]); akte.forEach((a, n) => a.classList.toggle("an", n === i)); b.dataset.akt = i; } };
addEventListener("scroll", rolle, { passive: true }); addEventListener("resize", rolle); rolle(); $("canvas.gross", b).onclick = () => k.ruehren();
let x = tagestee(); const tag = () => { $("[data-tages-bild]").innerHTML = `<canvas data-becher="${packe(x)}" aria-hidden="true"></canvas>`; $("[data-tages-name]").textContent = voll(sorte(x.id)); $("[data-tages-rezept]").textContent = rezept(x) + ", " + euro(preis(x)); $("[data-tages-link]").href = "mischen.html#" + packe(x); becher($("[data-tages-bild]")); };
$("[data-tages-neu]").onclick = () => { let l = SORTEN.filter(s => s.id !== x.id && !SET().aus.includes(s.id)); x = standard(l[Math.random() * l.length | 0].id); tag(); }; tag();
const fav = lies("fav", []).filter(f => entpacke(f)), w = $("[data-wieder]"); if (fav.length) { w.hidden = false; w.innerHTML = `<h2>${t("Wie immer?", "The usual?")}</h2><ul class="wiederliste">${fav.slice(0, 3).map(f => { const z = entpacke(f); return `<li><canvas data-becher="${f}" aria-hidden="true"></canvas><div><b>${esc(voll(sorte(z.id)))}</b><span>${esc(rezept(z))}</span></div><button class="knopf" type="button" data-x="${f}" ${aus(z) ? "disabled" : ""}>${aus(z) ? t("Heute aus", "Sold out today") : euro(preis(z)) + " " + t("in die Tüte", "add")}</button></li>`; }).join("")}</ul>`; w.onclick = e => { const q = e.target.closest("[data-x]"); if (q) inTuete(q.dataset.x); }; becher(w); }
stempelBild($("[data-stempel]"));
})();
