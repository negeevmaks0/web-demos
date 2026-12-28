/* Startseite: Drei feste Stellen im Tuch lösen sich beim Scrollen, eine nach der anderen. Wer über das Tuch streicht, glättet es selbst. */
const $ = id => document.getElementById(id), root = document.documentElement, el = K.el;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const halle = $("halle"), auf = document.querySelector(".auf"), steps = [...document.querySelectorAll(".schritt")], cv = $("tuch");
let R = null, P = 0, pin = false, raf = 0, last = 0, dirty = true, dichte = Math.min(devicePixelRatio || 1, 1.5), langsam = 0;
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ramp = (a, b, p = P) => { const v = cl((p - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const SHOW = [[.13, .19, .34, .39], [.44, .50, .64, .69], [.74, .80, 2, 3]], HALT = [.28, .58, .92];
const LOS = [[.17, .33], [.48, .63], [.78, .93]], ORT = [[.62, .30], [1.62, -.22], [2.55, .34]];

function pose(p) {
  const asp = cv.clientWidth / cv.clientHeight, hoch = asp < .85;
  /* Blick: am Start alle drei Stellen, danach nah an die, um die es gerade geht. Die Stelle liegt neben dem Text. */
  const nah = i => { const z = hoch ? 1.15 : .98; return hoch ? [ORT[i][0], ORT[i][1] - z * .17, z] : [ORT[i][0] - z * asp * .19, ORT[i][1], z]; };
  const W = [hoch ? [.95, -.16, 1.75] : [1.6 - .2 * Math.max(0, asp - 1.78), .03, Math.min(1.62, 3.05 / asp)], nah(0), nah(1), nah(2)], T = [[.03, .16], [.38, .47], [.68, .77]];
  let v = W[0]; T.forEach(([a, b], i) => { const t = ramp(a, b, p); v = v.map((x, n) => mix(x, W[i + 1][n], t)); });
  return [v, LOS.map(([a, b]) => 1 - ramp(a, b, p))];
}
function draw() {
  if (!R) return; const [v, s] = pose(P); R.draw(v, s, dichte > .8); schilder(v, s);
}
/* Schilder sitzen unter den festen Stellen. Glatt heißt: weggescrollt oder von Hand gestrichen. */
const schild = [...document.querySelectorAll(".knoten li")], hand = [0, 0, 0];
function schilder(v, s) {
  const w = cv.clientWidth, h = cv.clientHeight, k = h / v[2], hoch = w / h < .85, text = Math.max(...[...auf.querySelectorAll("p,a")].map(e => e.getBoundingClientRect().right)), titel = auf.querySelector("h1").getBoundingClientRect().top - cv.getBoundingClientRect().top;
  schild.forEach((e, i) => {
    const x = w / 2 + (ORT[i][0] - v[0]) * k, y = h / 2 - (ORT[i][1] - v[1]) * k, b = e.offsetWidth, start = P < .1;
    let l = cl((x - b / 2) / (w - b - 24)) * (w - b - 24) + 12, t = y + Math.min(h * .13, 110);
    if (start && hoch) t = Math.min(t, titel - 48);
    if (start && !hoch && x > text - 90) l = Math.max(l, text + 20);
    const frei = hoch ? t < h * .5 && (!start || y < titel) : start ? l > text + 16 : x > w * .5;
    const glatt = s[i] < .15 || hand[i] >= 1;
    e.classList.toggle("an", !!R && frei && t > 84 && t < h - 60 && x > 0 && x < w);
    if (e.classList.contains("glatt") !== glatt) { e.classList.toggle("glatt", glatt); e.lastElementChild.textContent = glatt ? "gelöst" : "verspannt"; }
    e.style.transform = `translate(${l}px,${t}px)`;
  });
}
function gestrichen(x, y, w, h) {
  const v = pose(P)[0], k = v[2] / h, X = v[0] + (x - w / 2) * k, Y = v[1] + (h / 2 - y) * k;
  ORT.forEach((o, i) => { if (Math.hypot(X - o[0], Y - o[1]) < .34) hand[i] += .035; });
}
function size() { if (!R) return; const w = Math.round(cv.clientWidth * dichte), h = Math.round(cv.clientHeight * dichte); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } dirty = true; }

function place(e, o, y) { e.style.opacity = o; e.style.transform = `translateY(${y}px)`; e.style.pointerEvents = o < .5 ? "none" : "auto"; }
function texts() {
  const o = 1 - ramp(.04, .11); place(auf, o, (o - 1) * 50);
  steps.forEach((e, i) => { const [a, b, c, d] = SHOW[i], inn = ramp(a, b), out = ramp(c, d); place(e, inn * (1 - out), (1 - inn) * 46 - out * 46); });
}
const way = () => halle.offsetHeight - innerHeight, want = () => pin ? cl(-halle.getBoundingClientRect().top / way()) : 0;
const go = p => scrollTo({ top: halle.getBoundingClientRect().top + scrollY + p * way(), behavior: "instant" });
steps.forEach((e, i) => e.addEventListener("focusin", () => { if (pin && e.style.opacity < .9) go(HALT[i]); }));
auf.addEventListener("focusin", () => { if (pin && auf.style.opacity < .9) go(0); });
function setPin() { pin = !!R && !calm && innerHeight >= 560; root.classList.toggle("pin", pin); if (!pin) { P = 0; [auf, ...steps].forEach(e => e.removeAttribute("style")); } }

function step(ts) {
  const dt = Math.min(200, last ? ts - last : 16), d = want() - P; let more = false;
  /* Schwaches Gerät: weniger Bildpunkte statt Ruckeln */
  if (last && dt > 42 && ++langsam > 8 && dichte > .6) { dichte = Math.max(.6, dichte * .75); langsam = 0; size(); }
  last = ts;
  if (Math.abs(d) > .0003) { P += d * (1 - Math.exp(-dt / 85)); more = dirty = true; } else if (d) { P += d; dirty = true; }
  if (dirty) { if (halle.getBoundingClientRect().bottom > 0) draw(); if (pin) texts(); dirty = false; }
  bar();
  raf = more ? requestAnimationFrame(step) : 0; if (!more) last = 0;
}
function kick() { if (!raf) raf = requestAnimationFrame(step); }
function bar() {
  const r = $("go").getBoundingClientRect(), eigen = pin && SHOW.some(([a, , , d]) => P > a && P < d) && halle.getBoundingClientRect().bottom > innerHeight * .6;
  document.body.classList.toggle("s-bar", !eigen && (r.bottom < 0 || pin && P > .1));
}

function photo() { R = null; root.classList.add("foto"); setPin(); }
async function begin() {
  R = { draw() {}, streich() {} }; setPin(); size(); P = want(); if (pin) texts(); bar(); /* Texte laufen schon, das Tuch kommt gleich */
  R = await tuch(cv); if (!R) return photo();
  cv.addEventListener("webglcontextlost", photo);
  setPin(); size(); P = want(); draw(); if (pin) texts(); dirty = false; cv.classList.add("da"); bar();
  new ResizeObserver(() => { if (!R) return; setPin(); size(); P = want(); draw(); if (pin) texts(); }).observe(cv);
  let von = null;
  $("buehne").addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" && !e.buttons) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, n = von ? Math.min(12, Math.ceil(Math.hypot(x - von[0], y - von[1]) / 24)) : 1;
    for (let i = 1; i <= n; i++) { const X = von ? mix(von[0], x, i / n) : x, Y = von ? mix(von[1], y, i / n) : y; R.streich(X, Y, b.width, b.height); gestrichen(X, Y, b.width, b.height); }
    von = [x, y]; dirty = true; kick();
  }, { passive: true });
  $("buehne").addEventListener("pointerleave", () => { von = null; });
}
if (!calm && innerHeight >= 560) root.classList.add("pin");
requestAnimationFrame(() => setTimeout(begin, 0));
addEventListener("scroll", kick, { passive: true });
const float = document.querySelector(".k-float"); if (float) document.body.append(float);
bar();

/* ---------- Passende Massage finden: Druck und Zeit ---------- */
let S = null;
const svc = k => S && S.services.find(s => s.key === k), DRUCK = ["Ganz sanft", "Sanft", "Mittel", "Fest", "Kräftig"];
const RAT = { 30: ["kopf", "fuss", "nacken", "ruecken", "ruecken"], 60: ["aroma", "aroma", "ganz", "ruecken-lang", "sport"], 90: ["hotstone", "hotstone", "ganz-lang", "ganz-lang", "ganz-lang"] };
const WARUM = { kopf: "Kaum Druck, viel Ruhe.", fuss: "Warmes Wasser, danach 25 Minuten nur für die Füße.", nacken: "Gezielt an Schultern und Nacken, auch angezogen im Sitzen.", ruecken: "Fest am Rücken, mit Pausen für Rückfragen.", aroma: "Lange, sanfte Striche mit einem Duft, den Sie aussuchen.", ganz: "Einmal alles, mit mittlerem Druck.", "ruecken-lang": "Genug Zeit für die festen Stellen am Rücken.", sport: "Fester Druck für Beine oder Rücken.", hotstone: "Wärme statt Druck, mit glatten Steinen.", "ganz-lang": "Alles ohne Eile, den Druck bestimmen Sie." };
function rat() {
  const d = +$("druck").value, z = $("finder").elements.zeit.value, s = svc(RAT[z][d]), n = d > 3 ? "Kräftig" : d < 2 ? "Sanft" : "Mittel";
  $("druck-wort").textContent = DRUCK[d]; $("druck").setAttribute("aria-valuetext", DRUCK[d]); root.style.setProperty("--druck", d);
  if (!s) return $("rat").replaceChildren(el("p", null, "Das können Sie gerade nicht online buchen. ", K.mailUs("Schreiben Sie uns"), "."));
  $("rat").replaceChildren(el("h3", null, s.name), el("p", null, WARUM[s.key]), el("p", { class: "preis" }, K.price(s)), el("p", { class: "zeit" }, `Dauert ${K.dur(s.min)}, ${S.worte.zahlung}`), el("a", { class: "k-btn", href: `termin.html?l=${s.id}&f.druck=${encodeURIComponent(n)}` }, "Freie Zeiten ansehen"));
}
$("finder").addEventListener("input", () => S && rat());
$("finder").addEventListener("submit", e => e.preventDefault());

async function fill() {
  $("rat").replaceChildren(K.skeleton(3)); $("next").replaceChildren(K.skeleton(3));
  try { S = await K.load(); } catch (e) { $("rat").replaceChildren(); return K.loadError($("next"), e, fill); }
  steps.forEach(e => { const s = svc(e.dataset.key); if (s) e.querySelector(".posten").replaceChildren(el("p", { class: "preis" }, K.price(s)), el("p", { class: "zeit" }, K.dur(s.min)), el("a", { class: "k-btn", href: `termin.html?l=${s.id}` }, "Freie Zeiten ansehen")); });
  rat();
  const first = svc("ruecken") || S.services[0];
  if (!first) return $("next").replaceChildren(el("p", null, "Zurzeit kann online nichts gebucht werden."));
  const free = S.days.map(d => [d.date, K.slots(d, [first.id])]).filter(x => x[1].length).slice(0, 4);
  $("next").replaceChildren(...free.map(([k, sl]) => { const n = Math.max(1, Math.floor(sl.length / 4)); return el("div", null, el("h3", null, K.long(k)), el("div", { class: "k-chips" }, sl.filter((_, i) => i % n === 0).slice(0, 4).map(m => el("a", { href: `termin.html?l=${first.id}&d=${k}&t=${m}` }, K.hm(m))))); }));
  if (!free.length) $("next").replaceChildren(el("p", null, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
}
fill();
