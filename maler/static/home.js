/* Startseite: Beim Scrollen wird das Zimmer neu. Wand, Boden, Tür, dann wohnt jemand darin und Sie wählen die Farbe. */
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const halle = $("halle"), auf = document.querySelector(".auf"), steps = [...document.querySelectorAll(".schritt")];
let cv = $("zimmer"), R = null, P = 0, pin = false, raf = 0, last = 0, dirty = true;
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = v => v * v * (3 - 2 * v), ramp = (a, b, p = P) => ease(cl((p - a) / (b - a))), lin = (a, b, p = P) => cl((p - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;

/* Töne mit deutscher Alltagsbezeichnung. Beim echten Betrieb: Namen und Nummern des Herstellers. */
const TOENE = [["Blau", "#1f4a7a"], ["Tanne", "#2f5b4c"], ["Ziegel", "#a34a2e"], ["Senf", "#c8952c"], ["Salbei", "#a3b09a"], ["Lehm", "#c3a183"], ["Kreide", "#efece4"]];
const hell = h => { const [r, g, b] = rgb(h); return .2126 * r + .7152 * g + .0722 * b; };
const rgb = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
let ton = 0, farbe = rgb(TOENE[0][1]), vorher = farbe, wechsel = 1, start = 0;

const SHOW = [[.13, .19, .30, .35], [.42, .48, .56, .61], [.67, .72, .78, .82], [.88, .93, 2, 3]], HALT = [.25, .52, .75, 1];
function pose(p, asp) {
  const tall = asp < .85, r = R.rect, wand = mix(15.45, 28, lin(.03, .31, p)), k = Math.floor(wand), f = wand - k;
  let sicht;
  if (tall) {
    const h = 5, w = Math.min(5, h * asp), y0 = mix(-.62, -2.3, ramp(.04, .17, p));
    const cx = [[0, .42], [.17, .85], [.32, 1.6], [.42, .35], [.58, .35], [.66, 1.6], [.80, 1.6], [.90, -.4], [1, -.4]];
    let i = 0; while (i < cx.length - 2 && p > cx[i + 1][0]) i++;
    const m = Math.max(r[0] + w / 2, Math.min(r[2] - w / 2, mix(cx[i][1], cx[i + 1][1], ramp(cx[i][0], cx[i + 1][0], p))));
    sicht = [m - w / 2, y0, m + w / 2, y0 + h];
  } else {
    const W = r[2] - r[0], H = r[3] - r[1], w = Math.min(W, H * asp), h = w / asp, m = Math.min(r[2] - w / 2, mix(.0, .9, asp < 1.5 ? 1 : 0));
    const y1 = r[3] - (H - h) * .25;
    sicht = [m - w / 2, y1 - h, m + w / 2, y1];
  }
  const y = k % 2 ? mix(2.7, .12, f) : mix(.12, 2.7, f), weg = ramp(.305, .36, p);
  return { sicht, wand, boden: lin(.34, .56, p), tuer: lin(.60, .725, p), wohn: ramp(.82, .91, p), farbe, vorher, wechsel, rolle: [-3.5 + (k + .5) * .25 + .02, y - weg * 4.2, wand >= 28 && weg >= 1 ? 0 : 1] };
}
function draw() { if (R) R.draw(pose(P, cv.clientWidth / cv.clientHeight)); }
function size() {
  if (!R) return;
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d); dirty = true;
}

/* Texte folgen dem Scrollen. Unsichtbare Zettel bleiben für Tastatur und Vorleser da: Fokus holt sie her. */
function place(e, o, y) { e.style.opacity = o; e.style.transform = `translateY(${y}px)`; e.style.pointerEvents = o < .5 ? "none" : "auto"; }
function texts() {
  const o = 1 - ramp(.05, .12); place(auf, o, (o - 1) * 50); root.style.setProperty("--schleier", o);
  steps.forEach((e, i) => { const [a, b, c, d] = SHOW[i], inn = ramp(a, b), out = ramp(c, d); place(e, inn * (1 - out), (1 - inn) * 46 - out * 46); });
}
const way = () => halle.offsetHeight - innerHeight, want = () => pin ? cl(-halle.getBoundingClientRect().top / way()) : 0;
const go = p => scrollTo({ top: halle.getBoundingClientRect().top + scrollY + p * way(), behavior: "instant" });
steps.forEach((e, i) => e.addEventListener("focusin", () => { if (pin && e.style.opacity < .9) go(HALT[i]); }));
auf.addEventListener("focusin", () => { if (pin && auf.style.opacity < .9) go(0); });

function setPin() {
  pin = !!R && !calm && innerHeight >= 560;
  root.classList.toggle("pin", pin);
  if (!pin) { P = 0; root.style.removeProperty("--schleier"); [auf, ...steps].forEach(e => e.removeAttribute("style")); }
}
function step(ts) {
  const dt = Math.min(200, last ? ts - last : 16), d = want() - P; last = ts; let more = false;
  if (Math.abs(d) > .0003) { P += d * (1 - Math.exp(-dt / 85)); more = dirty = true; } else if (d) { P += d; dirty = true; }
  if (wechsel < 1) { wechsel = calm ? 1 : cl((ts - start) / 1100); more = dirty = true; }
  if (dirty) { if (halle.getBoundingClientRect().bottom > 0) draw(); if (pin) texts(); dirty = false; }
  bar();
  raf = more ? requestAnimationFrame(step) : 0; if (!more) last = 0;
}
function kick() { if (!raf) raf = requestAnimationFrame(step); }

/* Am Handy ist immer ein Weg zur Anfrage sichtbar, aber nie zwei gleiche Knöpfe übereinander */
function bar() { const r = $("go").getBoundingClientRect(), eigen = pin && SHOW.some(([a, , , d]) => P > a && P < d) && halle.getBoundingClientRect().bottom > innerHeight * .6; document.body.classList.toggle("s-bar", !eigen && (r.bottom < 0 || pin && P > .1)); }

/* Ohne WebGL2 zeigt die Seite fertige Bilder statt der Bühne */
function photo() { R = null; root.classList.add("foto"); setPin(); }
const art = () => cv.clientWidth / cv.clientHeight < .85 ? "hoch" : "quer";
const spaeter = () => { dirty = true; kick(); };
async function begin() {
  const z = zimmer(cv);
  if (!z) return photo();
  /* Hängt eine Datei im schlechten Netz, bleibt die Seite nicht leer */
  try { await Promise.race([z.bilder(art(), spaeter), new Promise((_, no) => setTimeout(no, 10000))]); } catch { return photo(); }
  R = z;
  cv.addEventListener("webglcontextlost", photo);
  const alles = () => { setPin(); size(); P = want(); draw(); if (pin) texts(); dirty = false; bar(); };
  alles(); cv.classList.add("da");
  new ResizeObserver(() => { if (!R) return; alles(); R.bilder(art(), spaeter).then(spaeter).catch(photo); }).observe(cv);
}
if (!calm && innerHeight >= 560) root.classList.add("pin");
requestAnimationFrame(() => setTimeout(begin, 0));
addEventListener("scroll", kick, { passive: true });
const float = document.querySelector(".k-float"); if (float) document.body.append(float);
bar();

/* ---------- Farbe wählen ---------- */
const el = K.el;
function waehle(i) {
  vorher = wechsel < .5 ? vorher : farbe; ton = i; farbe = rgb(TOENE[i][1]); wechsel = 0; start = performance.now();
  root.classList.toggle("helle-wand", hell(TOENE[i][1]) > .25);
  $("farben").querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  $("farbe-go").href = "anfrage.html?f.farbe=" + encodeURIComponent(TOENE[i][0]) + (svc("wand") ? "&l=" + svc("wand").id : "");
  kick();
}
$("farben").append(...TOENE.map(([name, h], i) => el("button", { type: "button", "aria-pressed": i === 0, onclick: () => waehle(i) }, el("span", { css: { "background-color": h } }), name)));

/* ---------- Preise, Rechner, Gebiet ---------- */
let S = null;
const svc = k => S && S.services.find(s => s.key === k), m2 = v => v.toLocaleString("de-DE", { maximumFractionDigits: 1 });
const mass = { l: 5, b: 4 }, an = new Set(["wand", "decke"]);
const TEILE = [["wand", "Wände streichen"], ["decke", "Decke streichen"], ["tapete-ab", "Alte Tapete entfernen"], ["vinyl", "Vinyl oder Laminat verlegen"]];
const flaeche = k => k === "wand" || k === "tapete-ab" ? 2 * (mass.l + mass.b) * 2.5 : mass.l * mass.b;
function rechne() {
  const list = TEILE.filter(([k]) => an.has(k) && svc(k)).map(([k]) => ({ s: svc(k), a: flaeche(k) })), sum = list.reduce((n, x) => n + x.s.price * x.a, 0);
  const text = `Zimmer ${m2(mass.l)} mal ${m2(mass.b)} Meter, etwa 2,50 Meter hoch.`;
  $("plan").replaceChildren(el("div", { css: { width: mass.l / 8 * 100 + "%", "aspect-ratio": `${mass.l} / ${mass.b}` } }, el("span", null, m2(mass.l) + " m"), el("span", null, m2(mass.b) + " m"), el("b", null, m2(mass.l * mass.b) + " m²")));
  $("summe").replaceChildren(...!list.length ? [el("p", null, "Bitte wählen Sie mindestens eine Arbeit.")] : [
    el("p", { class: "preis" }, "ab\u00a0" + K.euro(Math.round(sum / 100) * 100)),
    el("ul", null, list.map(x => el("li", null, el("span", null, x.s.name), el("span", null, `${m2(x.a)} m² zu ${K.euro(x.s.price)}`)))),
    el("p", { class: "zeit" }, "Das ist ein Richtwert. Den festen Preis bekommen Sie nach den Fotos."),
    el("a", { class: "k-btn", href: `anfrage.html?l=${list.map(x => x.s.id).join(",")}&f.flaeche=${encodeURIComponent(text)}` }, "Mit diesen Maßen anfragen")]);
}
function regler() {
  const range = (k, name) => { const out = el("output", null, m2(mass[k]) + " m"), i = el("input", { type: "range", min: 2, max: 8, step: .5, id: "r-" + k, "aria-valuetext": m2(mass[k]) + " Meter" }); i.value = mass[k];
    i.addEventListener("input", () => { mass[k] = +i.value; out.textContent = m2(mass[k]) + " m"; i.setAttribute("aria-valuetext", m2(mass[k]) + " Meter"); rechne(); });
    return el("div", { class: "regler" }, el("label", { for: "r-" + k }, name), out, i); };
  $("regler").replaceChildren(range("l", "Länge"), range("b", "Breite"), el("fieldset", null, el("legend", null, "Was soll gemacht werden?"),
    TEILE.filter(([k]) => svc(k)).map(([k, name]) => { const c = el("input", { type: "checkbox", checked: an.has(k) }); c.addEventListener("change", () => { c.checked ? an.add(k) : an.delete(k); rechne(); }); return el("label", null, c, el("span", null, name), el("small", null, K.price(svc(k)))); })));
  rechne();
}
async function fill() {
  $("regler").replaceChildren(K.skeleton(4));
  try { S = await K.load(); } catch (e) { return K.loadError($("regler"), e, fill); }
  steps.forEach(e => { const s = svc(e.dataset.key); if (s) e.querySelector(".posten").replaceChildren(el("p", { class: "preis" }, K.price(s)), el("a", { class: "k-btn", href: `anfrage.html?l=${s.id}` }, "Preis anfragen", el("span", { class: "k-sr" }, " für " + s.name))); });
  regler(); waehle(ton); wechsel = 1;
}
fill();
