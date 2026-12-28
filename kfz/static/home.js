/* Startseite: Das Rad rollt beim Scrollen durch die Halle. Jeder Halt ist eine Arbeit mit Preis. */
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const halle = $("halle"), auf = document.querySelector(".auf"), steps = [...document.querySelectorAll(".schritt")];
let cv = $("rad"), R = null, low = 0, P = 0, pin = false, raf = 0, last = 0, dirty = true;
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = v => v * v * (3 - 2 * v), ramp = (a, b, p = P) => ease(cl((p - a) / (b - a)));

/* Haltepunkte: Anteil der Strecke, dann Ort (Anteil der halben Bildbreite), Drehung, Größe */
const WEIT = [[.04, .47, -.50, 1.04], [.23, -.46, .80, 1.04], [.41, -.46, .80, 1.04], [.56, .42, -1.02, .84], [.74, .42, -1.02, .84], [.88, -.44, .30, 1.2], [1, -.44, .16, 1.2]];
const HOCH = [[.04, .10, -.46, .98], [.23, -.06, .74, 1], [.41, -.06, .74, 1], [.56, .10, -1.02, .64], [.74, .10, -1.02, .64], [.88, 0, .30, 1.06], [1, 0, .14, 1.06]];
const SHOW = [[.17, .23, .39, .44], [.50, .57, .72, .77], [.83, .89, 2, 3]];
function pose(p, asp, free = 1) {
  const tall = asp < .85, mid = !tall && asp < 1.35, K = tall ? HOCH : WEIT;
  const hh = tall ? 1.22 / asp : mid ? 1.95 : 1.58, hw = Math.min(hh * asp, 3.5);
  let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
  const fit = k => tall && k === K[0] ? [k[0], k[1], k[2], Math.max(.5, Math.min(k[3], (free - .13) * hh * .93))] : k, [a, b] = [fit(K[i]), fit(K[i + 1])], t = ease(cl((p - a[0]) / (b[0] - a[0]))), v = [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t), x = v[0] * hw;
  return { x, yaw: v[1], s: v[2], roll: .32 - (x - K[0][1] * hw) / v[2] - ramp(.24, .44, p) * .5, line: !tall && innerHeight < 620 ? .72 : 1.35,
    open: ramp(.50, .61, p) * (1 - ramp(.75, .83, p)), spread: tall ? .80 : 1, winter: ramp(.16, .36, p), wear: 1 - ramp(.59, .655, p), clean: ramp(.85, .97, p),
    view: { hh, cy: tall ? hh * .76 : mid ? 1.25 : 1.12 } };
}
function draw() { if (R) R.draw(pose(P, cv.clientWidth / cv.clientHeight, 1 - low / cv.clientHeight)); }
function size() {
  if (!R) return;
  low = auf.offsetTop + auf.offsetHeight;
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(Math.max(devicePixelRatio || 1, w < 1700 ? 1.5 : 1), 2);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d); dirty = true;
}

/* Texte folgen dem Scrollen. Unsichtbare Zettel bleiben für Tastatur und Vorleser da: Fokus holt sie her. */
function place(e, o, y) { e.style.opacity = o; e.style.transform = `translateY(${y}px)`; e.style.pointerEvents = o < .5 ? "none" : "auto"; }
function texts() {
  const o = 1 - ramp(.05, .13); place(auf, o, (o - 1) * 50);
  steps.forEach((e, i) => { const [a, b, c, d] = SHOW[i], inn = ramp(a, b), out = ramp(c, d); place(e, inn * (1 - out), (1 - inn) * 46 - out * 46); });
}
const way = () => halle.offsetHeight - innerHeight, want = () => pin ? cl(-halle.getBoundingClientRect().top / way()) : 0;
const go = p => scrollTo({ top: halle.getBoundingClientRect().top + scrollY + p * way(), behavior: "instant" });
steps.forEach((e, i) => e.addEventListener("focusin", () => { if (pin && e.style.opacity < .9) go([.31, .66, .95][i]); }));
auf.addEventListener("focusin", () => { if (pin && auf.style.opacity < .9) go(0); });

function setPin() {
  pin = !!R && !calm && innerHeight >= 560;
  root.classList.toggle("pin", pin);
  if (!pin) { P = 0; [auf, ...steps].forEach(e => e.removeAttribute("style")); }
}
function step(ts) {
  const dt = Math.min(200, last ? ts - last : 16), d = want() - P; last = ts; let more = false;
  if (Math.abs(d) > .0003) { P += d * (1 - Math.exp(-dt / 85)); more = dirty = true; } else if (d) { P += d; dirty = true; }
  if (dirty) { if (halle.getBoundingClientRect().bottom > 0) draw(); if (pin) texts(); dirty = false; }
  bar();
  raf = more ? requestAnimationFrame(step) : 0; if (!more) last = 0;
}
function kick() { if (!raf) raf = requestAnimationFrame(step); }

/* Am Handy ist immer ein Weg zum Termin sichtbar */
function bar() { const r = $("go").getBoundingClientRect(); document.body.classList.toggle("s-bar", r.bottom < 0 || r.top > innerHeight - 20 || pin && P > .1); }

/* Ohne WebGL2 zeigt die Seite fertige Bilder statt der Bühne */
function photo() { R = null; root.classList.add("foto"); setPin(); }
function begin() {
  R = { draw() {}, letter() {} }; setPin(); size(); P = want(); if (pin) texts(); bar(); /* Texte laufen schon, das Rad kommt gleich */
  rad.vorab(cv, zeigen);
}
function zeigen() {
  R = rad(cv);
  if (!R || R.broken) return photo();
  cv.addEventListener("webglcontextlost", photo);
  setPin(); size(); P = want(); draw(); if (pin) texts(); dirty = false; bar(); cv.classList.add("da");
  new ResizeObserver(() => { if (!R) return; setPin(); size(); P = want(); draw(); if (pin) texts(); dirty = false; bar(); }).observe(cv);
  if (document.fonts) document.fonts.load('800 60px "Schild"').then(() => { if (R) { R.letter(); dirty = true; kick(); } }).catch(() => {});
}
if (!calm && innerHeight >= 560) root.classList.add("pin");
requestAnimationFrame(() => setTimeout(begin, 0));
addEventListener("scroll", kick, { passive: true });
const float = document.querySelector(".k-float"); if (float) document.body.append(float);
bar();

/* Preise und freie Tage aus dem Stand der Werkstatt, gesucht über den Schlüssel aus firma.toml */
let S = null;
const el = K.el, svc = k => S && S.services.find(s => s.key === k), book = s => `termin.html?l=${s.id}`;
const posten = s => [el("p", { class: "preis" }, K.price(s)), el("p", { class: "zeit" }, `Arbeitszeit etwa ${K.dur(s.min)}`), el("a", { class: "k-btn", href: book(s) }, "Tag aussuchen", el("span", { class: "k-sr" }, " für " + s.name))];
function answer() {
  const c = document.querySelector("#fragen input:checked"), s = c && svc(c.value);
  $("antwort").replaceChildren(...s ? [el("h3", null, s.name), el("p", null, c.dataset.t), el("div", { class: "posten" }, posten(s))]
    : [el("h3", null, "Das klären wir direkt"), el("p", null, "Schreiben Sie uns kurz, was los ist: ", S ? K.mailUs(S.firma.email) : "")]);
}
function days() {
  const s = svc("inspektion") || S.services[0], at = (S.sites || [])[0], until = S.dropoff ? S.dropoff.until : 1440;
  const list = S.days.filter(d => K.slots(d, [s.id], at ? at.team : 0).some(m => m <= until)).slice(0, 6);
  if (at && S.sites.length > 1) $("frei-h").textContent = `Hier ist morgens Platz in ${at.name}`;
  $("next").replaceChildren(list.length ? el("ul", null, list.map(d => { const x = K.date(d); return el("li", null, el("a", { href: `termin.html?d=${d.date}${at ? "&o=" + at.id : ""}` }, el("b", null, `${x.getDate()}.`), el("span", null, K.DN[x.getDay()]), el("span", null, K.MN[x.getMonth()]))); }))
    : el("p", null, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
}
async function fill() {
  $("next").replaceChildren(K.skeleton(2)); $("antwort").replaceChildren(K.skeleton(3));
  try { S = await K.load(); } catch (e) { $("antwort").replaceChildren(); return K.loadError($("next"), e, fill); }
  steps.forEach(e => { const s = svc(e.dataset.key); if (s) e.querySelector(".posten").replaceChildren(...posten(s)); });
  answer();
  if (!S.services.length) return $("next").replaceChildren(el("p", null, "Zurzeit kann online nichts gebucht werden."));
  days();
}
$("fragen").addEventListener("change", answer);
$("fragen").addEventListener("submit", e => e.preventDefault());
fill();
