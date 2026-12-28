/* Startseite: Der Stift schreibt beim Scrollen, und die Schrift wird mit jedem Schritt sicherer. */
const $ = s => document.querySelector(s), el = K.el, cv = $("#heft"), halle = $("#halle"), auf = $(".auf"), steps = [...document.querySelectorAll(".schritt")], root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, weich = v => v * v * (3 - 2 * v), ramp = (a, b, p) => weich(cl((p - a) / (b - a)));
/* Abschnitt: von, bis, Wort, wie unsicher */
const TEILE = [[0, .13, "Mia", 1], [.13, .36, "Mia", .42], [.36, .58, "Mia liest", .2], [.58, .8, "8 + 7 = 15", .1], [.8, 1.001, "Geschafft!", .03]], HALT = [.29, .52, .74, .95];
const H = heft(cv); let P = 0, pin = false, raf = 0, last = 0, dirty = true, start = calm ? 1 : 0;
function bild() {
  const i = Math.max(0, TEILE.findIndex(([a, b]) => P >= a && P < b)), [a, b, wort, g] = TEILE[i], q = (P - a) / (b - a);
  const rein = i ? ramp(0, .1, q) : 1, teil = i ? cl((q - .1) / .5) : start;
  H.male({ wort, teil, wackeln: g, seite: i - 1 + rein, zart: i < 4 ? 1 - ramp(.92, 1, q) : 1, vorher: i && !teil ? [TEILE[i - 1][2], TEILE[i - 1][3]] : null, weg: rein });
}
function place(e, o, y) { e.style.opacity = o; e.style.transform = `translateY(${y}px)`; e.style.pointerEvents = o < .5 ? "none" : "auto"; }
function texts() {
  const o = 1 - ramp(.06, .13, P); place(auf, o, (o - 1) * 40);
  steps.forEach((e, i) => { const [a, b] = TEILE[i + 1], n = b - a, inn = ramp(a + n * .06, a + n * .24, P), out = i < 3 ? ramp(b - n * .1, b, P) : 0; place(e, inn * (1 - out), (1 - inn) * 36 - out * 36); });
}
const way = () => halle.offsetHeight - innerHeight, want = () => pin ? cl(-halle.getBoundingClientRect().top / way()) : 0;
const go = p => scrollTo({ top: halle.getBoundingClientRect().top + scrollY + p * way(), behavior: "instant" });
steps.forEach((e, i) => e.addEventListener("focusin", () => { if (pin && e.style.opacity < .9) go(HALT[i]); }));
auf.addEventListener("focusin", () => { if (pin && auf.style.opacity < .9) go(0); });
function setPin() { pin = !calm && innerHeight >= 560; root.classList.toggle("pin", pin); if (!pin) { P = 0; [auf, ...steps].forEach(e => e.removeAttribute("style")); } }
function step(ts) {
  const dt = Math.min(200, last ? ts - last : 16), d = want() - P; last = ts; let more = false;
  if (start < 1) { start = Math.min(1, start + dt / 1700); more = dirty = true; }
  if (Math.abs(d) > .0003) { P += d * (1 - Math.exp(-dt / 95)); more = dirty = true; } else if (d) { P += d; dirty = true; }
  if (dirty) { if (halle.getBoundingClientRect().bottom > 0) bild(); if (pin) texts(); dirty = false; }
  bar(); raf = more ? requestAnimationFrame(step) : 0; if (!more) last = 0;
}
const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
function bar() { const r = $("#go").getBoundingClientRect(); document.body.classList.toggle("s-bar", halle.getBoundingClientRect().bottom < innerHeight * .6 || !pin && r.bottom < 0); }
setPin(); new ResizeObserver(() => { setPin(); if (H.groesse()) { P = want(); dirty = true; kick(); } }).observe(cv);
addEventListener("scroll", kick, { passive: true }); const float = $(".k-float"); if (float) document.body.append(float);
P = want(); if (P > 0) start = 1; kick();

/* Kleines Beispiel für das Übungsblatt */
{ const m = $("#mini"), NS = "http://www.w3.org/2000/svg", neu = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); m.append(e); return e; };
  [0, 1].forEach(r => { const y = 150 + r * 180; neu("rect", { x: 0, y: y - 55, width: 640, height: 55, class: "band" }); [-110, -55, 0, 50].forEach(z => neu("line", { x1: 0, x2: 640, y1: y + z, y2: y + z, class: "linie" }));
    let x0 = 26; ["Emil", "Emil"].forEach((w, i) => { SCHRIFT.striche(w).forEach(s => neu("path", { d: s.d, transform: `translate(${x0 + s.x * 1.1} ${y}) scale(1.1)`, class: r || i ? "spur" : "voll" })); x0 += SCHRIFT.breite(w) * 1.1 + 60; }); }); }

/* ---------- Preise und freie Zeiten ---------- */
async function laden() {
  const kasten = $("#next"); kasten.replaceChildren(K.skeleton(3)); let S;
  try { S = await K.load(); } catch (e) { return K.loadError(kasten, e, laden); }
  steps.forEach(e => { const s = S.services.find(v => v.key === e.dataset.key); if (s) e.querySelector(".posten").replaceChildren(el("p", { class: "preis" }, s.price ? K.price(s) : "Kostenlos"), el("p", { class: "zeit" }, K.dur(s.min)), el("a", { class: "k-btn", href: `termin.html?l=${s.id}` }, "Freie Zeiten ansehen")); });
  const erste = S.services.find(s => s.key === "kennen") || S.services[0]; if (!erste) return kasten.replaceChildren(el("p", null, "Zurzeit kann online nichts gebucht werden."));
  const t = K.date(S.today); t.setDate(t.getDate() + 1); const morgen = K.key(t), frei = S.days.map(d => [d.date, K.slots(d, [erste.id])]).filter(d => d[1].length).slice(0, 3);
  kasten.replaceChildren(...frei.map(([d, z]) => { const n = Math.max(1, Math.floor(z.length / 4)), l = z.filter((_, i) => i % n === 0).slice(0, 4);
    return el("div", null, el("h3", null, (d === S.today ? "Heute, " : d === morgen ? "Morgen, " : "") + K.long(d)), el("div", { class: "k-chips" }, l.map(m => el("a", { href: `termin.html?l=${erste.id}&d=${d}&t=${m}` }, K.hm(m))))); }));
  if (!frei.length) kasten.replaceChildren(el("p", null, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
}
laden();
