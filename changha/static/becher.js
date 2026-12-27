// Der Becher: zeichnet jedes Getränk aus seinen Zutaten. Einheiten 200 x 320, Boden bei y=300.
(() => {
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches, B = 298, X = 100;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const WEISS = [255, 255, 255], MILCH = rgb("#fff4e4"), DUNKEL = rgb("#2a1512");
const marke = new Image(), sticker = document.createElement("canvas"), klein = document.createElement("canvas"), wartet = []; let bereit = false; sticker.width = sticker.height = 420; klein.width = klein.height = 84; marke.src = document.body.dataset.static + "marke.svg";
marke.onload = () => { sticker.getContext("2d").drawImage(marke, 0, 0, 420, 420); klein.getContext("2d").drawImage(marke, 0, 0, 84, 84); bereit = true; wartet.splice(0).forEach(f => f()); };
let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
const hoehe = z => z.gross ? 252 : 212, K = 17, halb = (y, h) => { const d = Math.max(0, B - y), w = 49 + 17 * Math.min(1, d / (h - K)); return d >= 36 ? w : w - 24 * (1 - Math.sqrt(Math.max(0, 1 - ((36 - d) / 36) ** 2))); }, rand = h => halb(B - h, h) + 7;

function farben(z) { // drei Stufen: oben, Mitte, unten
  let f = z.farben.map(rgb); if (f.length === 1) f = [f[0], f[0], f[0]]; if (f.length === 2) f = [f[0], mix(f[0], f[1], .5), f[1]];
  if (z.kokos) f = f.map(c => mix(c, WEISS, .22)); return f;
}
function perlen(z) { // Sorten gleichmäßig mischen
  const n = [0, 36, 44, 50][Math.min(3, z.tops.length)], l = [];
  for (let i = 0; i < n; i++) { const t = z.tops[i % z.tops.length]; l.push({ t, r: t.art === "tapioka" ? 7.6 : t.art === "jelly" ? 6.6 : 6.7, x: X + (zufall() - .5) * 60, y: 0, vx: 0, vy: 0, w: zufall() * 3, warte: i * 1.6 }); }
  return l;
}
function schritt(ps, h, spiegel) {
  for (const p of ps) { if (p.warte > 0) { p.warte--; p.y = B - h - 34; continue; } const nass = p.y > spiegel; p.vy = (p.vy + (nass ? .16 : .55)) * (nass ? .93 : .99); p.vx *= nass ? .92 : .985; p.x += p.vx; p.y += p.vy; p.w += p.vx * .04; }
  for (let k = 0; k < 3; k++) { for (let i = 0; i < ps.length; i++) { const a = ps[i]; if (a.warte > 0) continue;
    for (let j = i + 1; j < ps.length; j++) { const b = ps[j]; if (b.warte > 0) continue; const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > 0) { const d = Math.sqrt(d2), s = (m - d) / d * .5; a.x -= dx * s; a.y -= dy * s; b.x += dx * s; b.y += dy * s; const iv = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / d2; if (iv < 0) { a.vx += dx * iv * .55; a.vy += dy * iv * .55; b.vx -= dx * iv * .55; b.vy -= dy * iv * .55; } } }
    const w = halb(a.y, h) - 4 - a.r; if (a.x < X - w) { a.x = X - w; a.vx *= -.3; } if (a.x > X + w) { a.x = X + w; a.vx *= -.3; }
    const boden = B - 2 - a.r; if (a.y > boden) { a.y = boden; a.vy *= -.2; a.vx *= .8; } } }
}
function form(c, y1, h, y2 = B, innen = 0) { // Becherwand von y1 bis zum runden Boden
  const p = []; for (let y = y1; y < y2 - 36; y += 24) p.push(y); for (let d = 36; d >= 0; d -= 3) if (y2 - d >= y1) p.push(y2 - d);
  c.beginPath(); p.forEach((y, i) => { const w = halb(y, h) - innen, yy = Math.min(y, B - innen); i ? c.lineTo(X - w, yy) : c.moveTo(X - w, yy); }); const u = halb(y2, h) - innen; c.quadraticCurveTo(X, y2 + 5 - innen, X + u, y2 - innen); p.reverse().forEach(y => c.lineTo(X + halb(y, h) - innen, Math.min(y, B - innen)));
}
// Schlieren von braunem Zucker und Milch, wie sie an der Becherwand hängen
const SCHLIEREN = (() => { saat = 31; return Array.from({ length: 30 }, (_, i) => ({ x: X - 62 + zufall() * 124, y: zufall(), l: .1 + zufall() * .3, a: (zufall() - .5) * 34, b: (zufall() - .5) * 40, d: .8 + zufall() * (i % 4 ? 2.200 : 8), h: .16 + zufall() * .3 })); })();
function schlieren(c, sp, h, T, farbe, n, kraft) { // spitz zulaufende Bänder, weich und mit dunklerem Kern
  for (const q of SCHLIEREN.slice(0, n)) for (const [breit, a] of [[2.600, .3], [1.500, .4], [.6, .6]]) { const y = sp + 2 + q.y * h * .6, l = q.l * h * 1.500, w = Math.sin(T * .22 + q.x) * 3, d = (1.600 + q.d) * breit, x3 = q.x + q.b * .5 + w; c.beginPath(); c.moveTo(q.x, y); c.bezierCurveTo(q.x + q.a + w - d, y + l * .3, q.x - q.b * .5 - d, y + l * .66, x3, y + l); c.bezierCurveTo(q.x - q.b * .5 + d, y + l * .66, q.x + q.a + w + d, y + l * .3, q.x, y); c.fillStyle = css(farbe, q.h * kraft * a); c.fill(); } }
function perle(c, p) {
  const f = rgb(p.t.farbe); c.save(); c.translate(p.x, p.y);
  if (p.t.art === "jelly") { c.rotate(p.w); c.fillStyle = css(f, .78); c.beginPath(); c.roundRect(-10, -4.500, 20, 9, 2.500); c.fill(); c.strokeStyle = css(mix(f, DUNKEL, .22), .7); c.lineWidth = .8; c.stroke(); c.fillStyle = css(WEISS, .6); c.fillRect(-7, -2.800, 9, 1.800); }
  else if (p.t.art === "tapioka") { const g = c.createRadialGradient(-2.500, -3, .5, 0, 0, p.r); g.addColorStop(0, "#5f3627"); g.addColorStop(.35, "#2c1510"); g.addColorStop(1, "#140807"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.fillStyle = "rgba(255,235,215,.6)"; c.beginPath(); c.ellipse(-2.600, -3.200, 1.900, 1.100, -.6, 0, 7); c.fill(); }
  else { const g = c.createRadialGradient(-2, -2.500, .5, 0, 0, p.r); g.addColorStop(0, css(mix(f, WEISS, .7), .95)); g.addColorStop(.5, css(f, .85)); g.addColorStop(1, css(mix(f, DUNKEL, .28), .95)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(-2.300, -2.600, 1.300, 0, 7); c.fill(); }
  c.restore();
}
const EIS = [[-30, 12, .2], [4, 9, -.25], [34, 15, .4], [-16, 34, -.5], [22, 38, .15], [-38, 44, .6], [2, 60, .35], [38, 62, -.3]];
const TROPFEN = (() => { saat = 5; return Array.from({ length: 26 }, () => [zufall() * 2 - 1, zufall(), .5 + zufall() * 1.300]); })();
function male(c, z, s) { // s: {f, pegel, perlen, eis, deckel, zeit, gross}
  const h = s.h, oben = B - h, sp = B - (h - K - 3) * s.pegel, T = s.zeit, R = rand(h), hals = oben + K, dunkelPerlen = z.tops.some(t => t.art === "tapioka");
  const sch = c.createRadialGradient(X + 6, 0, 4, X + 6, 0, 70); sch.addColorStop(0, "rgba(62,32,32,.5)"); sch.addColorStop(.45, "rgba(62,32,32,.22)"); sch.addColorStop(1, "rgba(62,32,32,0)"); c.save(); c.translate(0, B + 2); c.scale(1, .13); c.fillStyle = sch; c.fillRect(0, -90, 200, 180); c.restore();
  form(c, hals, h); c.closePath(); c.fillStyle = "rgba(255,255,255,.34)"; c.fill();
  const halm = () => { c.beginPath(); c.moveTo(X + 23, oben - 48); c.lineTo(X + 3, B - 12); }, strohhalm = a => { halm(); c.lineCap = "butt"; c.lineWidth = 12.500; c.strokeStyle = `rgba(214,118,116,${a})`; c.stroke(); halm(); c.lineWidth = 8; c.strokeStyle = `rgba(240,163,156,${a})`; c.stroke(); c.save(); c.translate(-2.500, 0); halm(); c.lineWidth = 1.800; c.strokeStyle = `rgba(255,235,230,${a * .8})`; c.stroke(); c.restore(); };
  if (s.deckel > .02) { c.globalAlpha = s.deckel; strohhalm(.95); c.globalAlpha = 1; }
  if (s.pegel > .01) {
    c.save(); const r = halb(sp, h) - 2; form(c, sp, h, B, 2); c.ellipse(X, sp, r, 6.500, 0, 0, Math.PI, true); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, sp - 8, 0, B); s.f.forEach((f, i) => g.addColorStop(i / 2, css(f, z.klar ? .82 : .985))); c.fillStyle = g; c.fillRect(0, sp - 10, 200, B);
    const milchig = z.milch && !z.schicht;
    if (milchig) for (let i = 0; i < 8; i++) { const x = X + Math.sin(i * 2.400 + T * .18 + i) * 44, y = sp + 14 + i * h * .08 + Math.sin(T * .25 + i * 1.700) * 8, q = 24 + (i % 3) * 10, w = c.createRadialGradient(x, y, 1, x, y, q); w.addColorStop(0, css(MILCH, .4 - i * .03)); w.addColorStop(1, css(MILCH, 0)); c.fillStyle = w; c.fillRect(0, y - q, 200, q * 2); }
    if (z.streifen) { schlieren(c, sp, h, T, rgb("#a85f1c"), 30, 1.900); } else if (milchig) schlieren(c, sp, h, T, mix(s.f[2], DUNKEL, .2), 14, .55);
    if (z.schicht) schlieren(c, sp, h * .8, T, mix(s.f[0], WEISS, .55), 12, .7);
    if (z.kerne) for (let i = 0; i < 16; i++) { c.fillStyle = "rgba(44,24,20,.75)"; c.beginPath(); c.ellipse(X + Math.sin(i * 5.100) * 48, sp + 20 + (i * 47 % (h * .6)), 1.600, 2.500, i, 0, 7); c.fill(); }
    if (z.blasen) for (let i = 0; i < 30; i++) { const y = B - 10 - ((i * 37 + T * (14 + i % 5 * 5)) % (B - sp - 12)); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = .8; c.beginPath(); c.arc(X + Math.sin(i * 7.300) * 50 * (.75 + .25 * (B - y) / h), y, .9 + i % 3 * .6, 0, 7); c.stroke(); }
    if (dunkelPerlen) { const d = c.createLinearGradient(0, B - 92, 0, B); d.addColorStop(0, "rgba(52,24,14,0)"); d.addColorStop(.45, "rgba(52,24,14,.34)"); d.addColorStop(1, "rgba(30,13,9,.9)"); c.fillStyle = d; c.fillRect(0, B - 92, 200, 100); }
    EIS.forEach(([x, y, w], i) => { const a = Math.max(0, Math.min(1, s.eis - i)); if (!a) return; c.save(); c.translate(X + x * .92, sp + y + 6 + Math.sin(T * 1.100 + i * 2) * 1.200 - (1 - a) * 40); c.rotate(w + Math.sin(T * .7 + i) * .04); c.globalAlpha = a * (z.klar ? .95 : .6); const g2 = c.createLinearGradient(-13, -13, 13, 13); g2.addColorStop(0, "rgba(255,255,255,.62)"); g2.addColorStop(.45, "rgba(255,255,255,.1)"); g2.addColorStop(1, "rgba(255,250,235,.42)"); c.fillStyle = g2; c.beginPath(); c.roundRect(-13, -13, 26, 26, 7); c.fill(); if (z.klar) { c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1; c.stroke(); } c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-5, -7, 4.500, 1.800, -.3, 0, 7); c.fill(); c.restore(); });
    s.perlen.forEach(p => p.y > sp - 8 && perle(c, p));
    if (!z.klar && s.perlen.length) { c.globalAlpha = .16; c.fillStyle = css(s.f[2]); c.fillRect(0, B - 92, 200, 100); c.globalAlpha = 1; }
    if (dunkelPerlen) { const d = c.createLinearGradient(0, B - 60, 0, B); d.addColorStop(0, "rgba(28,12,8,0)"); d.addColorStop(1, "rgba(22,9,6,.62)"); c.fillStyle = d; c.fillRect(0, B - 60, 200, 70); }
    const k = c.createLinearGradient(X - 66, 0, X + 66, 0); k.addColorStop(0, "rgba(50,18,16,.42)"); k.addColorStop(.09, "rgba(50,18,16,.13)"); k.addColorStop(.26, "rgba(50,18,16,0)"); k.addColorStop(.72, "rgba(50,18,16,0)"); k.addColorStop(.92, "rgba(50,18,16,.15)"); k.addColorStop(1, "rgba(50,18,16,.4)"); c.fillStyle = k; c.fillRect(0, sp - 10, 200, B); c.restore();
    c.fillStyle = css(mix(s.f[0], WEISS, .38), .96); c.beginPath(); c.ellipse(X, sp, r, 6.500, 0, 0, 7); c.fill();
    if (!z.sahne && s.pegel > .9) for (let i = 0; i < 22; i++) { const a = i * .7, q = r - 3 - (i % 3) * 2; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = .6; c.beginPath(); c.arc(X + Math.cos(a) * q, sp + Math.sin(a) * 5.200, .8 + i % 3 * .5, 0, 7); c.stroke(); }
    if (z.sahne) { c.fillStyle = "#fff8ec"; for (const [x, y, q] of [[-32, 2, 20], [32, 2, 20], [0, 3, 26], [-16, -7, 19], [17, -8, 18], [1, -13, 15]]) { c.beginPath(); c.ellipse(X + x, sp + y, q, q * .55, 0, 0, 7); c.fill(); } c.fillStyle = z.sahne; for (let i = 0; i < 24; i++) { c.save(); c.translate(X + Math.sin(i * 3.700) * 40, sp - 6 + Math.cos(i * 2.300) * 7); c.rotate(i); c.fillRect(-2.200, -1.300, 4.400, 2.600); c.restore(); } }
  }
  s.perlen.forEach(p => p.warte <= 0 && p.y <= sp - 8 && perle(c, p));
  // Kunststoff: Kanten, Lichtstreifen, Kondenswasser
  form(c, hals, h); const gl = c.createLinearGradient(X - 66, 0, X + 66, 0); gl.addColorStop(0, "rgba(255,255,255,.1)"); gl.addColorStop(.05, "rgba(255,255,255,.5)"); gl.addColorStop(.085, "rgba(255,255,255,.08)"); gl.addColorStop(.16, "rgba(255,255,255,.3)"); gl.addColorStop(.23, "rgba(255,255,255,.04)"); gl.addColorStop(.9, "rgba(255,255,255,0)"); gl.addColorStop(.95, "rgba(255,255,255,.42)"); gl.addColorStop(1, "rgba(255,255,255,.08)"); c.fillStyle = gl; c.fill(); c.strokeStyle = "rgba(96,66,62,.5)"; c.lineWidth = 1; c.stroke();
  c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1.600; c.beginPath(); c.ellipse(X, B - 7, halb(B - 7, h) - 5, 5, 0, .25, Math.PI - .25); c.stroke();
  if (s.gross && s.pegel > .5) for (const [a, b, q] of TROPFEN) { const y = sp + 14 + b * (B - sp - 50), x = X + a * (halb(y, h) - 5); c.fillStyle = "rgba(255,255,255,.34)"; c.beginPath(); c.ellipse(x, y, q, q * 1.250, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(x - q * .3, y - q * .4, q * .3, 0, 7); c.fill(); }
  if (s.deckel > .02) { const q = h > 230 ? 39 : 35, ry = B - h * .46; c.save(); c.globalAlpha = s.deckel; c.fillStyle = "rgba(60,25,20,.2)"; c.beginPath(); c.arc(X + .6, ry + 1.300, q, 0, 7); c.fill(); if (bereit) c.drawImage(s.gross ? sticker : klein, X - q, ry - q, q * 2, q * 2); if (s.gross) { c.fillStyle = "#6b4536"; c.font = "600 5px Figtree, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const tx = "Marktstr. 6-8 | 65428 Rüsselsheim", sw = .083; [...tx].forEach((b, i) => { const w = Math.PI / 2 + ((tx.length - 1) / 2 - i) * sw; c.save(); c.translate(X + Math.cos(w) * q * .905, ry + Math.sin(w) * q * .905); c.rotate(w - Math.PI / 2); c.fillText(b, 0, 0); c.restore(); }); } const l = c.createLinearGradient(X - q, 0, X + q, 0); l.addColorStop(0, "rgba(50,18,16,.16)"); l.addColorStop(.2, "rgba(255,255,255,.18)"); l.addColorStop(.35, "rgba(255,255,255,0)"); l.addColorStop(.8, "rgba(50,18,16,0)"); l.addColorStop(1, "rgba(50,18,16,.16)"); c.fillStyle = l; c.beginPath(); c.arc(X, ry, q, 0, 7); c.fill(); c.restore(); }
  // Kragen und Rand
  const w1 = halb(hals, h) + 1.500; c.beginPath(); c.moveTo(X - R, oben); c.lineTo(X - R + 2.500, hals - 4); c.quadraticCurveTo(X - R + 3, hals, X - w1, hals + 1); c.quadraticCurveTo(X, hals + 11, X + w1, hals + 1); c.quadraticCurveTo(X + R - 3, hals, X + R - 2.500, hals - 4); c.lineTo(X + R, oben); c.ellipse(X, oben, R, 7, 0, 0, Math.PI, false); c.closePath(); const kr = c.createLinearGradient(X - R, 0, X + R, 0); kr.addColorStop(0, "rgba(255,255,255,.75)"); kr.addColorStop(.1, "rgba(236,226,220,.4)"); kr.addColorStop(.2, "rgba(255,255,255,.72)"); kr.addColorStop(.32, "rgba(240,232,226,.3)"); kr.addColorStop(.85, "rgba(240,232,226,.35)"); kr.addColorStop(.94, "rgba(255,255,255,.8)"); kr.addColorStop(1, "rgba(225,212,206,.5)"); c.fillStyle = kr; c.fill(); c.strokeStyle = "rgba(96,66,62,.32)"; c.lineWidth = .8; c.stroke();
  const e = (a, b) => { c.beginPath(); c.ellipse(X, oben, a, b, 0, 0, 7); }; if (s.deckel > .02) { c.globalAlpha = s.deckel; const f = c.createLinearGradient(X - R, oben - 7, X + R, oben + 7); f.addColorStop(0, "rgba(255,255,255,.8)"); f.addColorStop(.4, "rgba(246,236,230,.5)"); f.addColorStop(.55, "rgba(255,255,255,.85)"); f.addColorStop(1, "rgba(240,228,222,.6)"); e(R - 2, 6.200); c.fillStyle = f; c.fill(); c.globalAlpha = 1; }
  e(R, 7); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.92)"; c.stroke(); e(R + 1.500, 8.300); c.lineWidth = .8; c.strokeStyle = "rgba(96,66,62,.42)"; c.stroke();
  if (s.deckel > .02) { c.globalAlpha = s.deckel; c.fillStyle = "rgba(120,52,52,.55)"; c.beginPath(); c.ellipse(X + 19, oben + .5, 8, 2.600, 0, 0, 7); c.fill(); c.save(); c.beginPath(); c.rect(0, -80, 200, oben + 80.500); c.clip(); strohhalm(1); c.restore(); c.fillStyle = "#b45f5f"; c.beginPath(); c.ellipse(X + 23, oben - 48, 6.200, 2, -.08, 0, 7); c.fill(); c.globalAlpha = 1; }
}
function vorbereiten(cv, eng) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 100, hh = cv.clientHeight || 160; cv.width = w * d; cv.height = hh * d; const c = cv.getContext("2d"), k = Math.min(cv.width / (eng ? 160 : 190), cv.height / 316); c.setTransform(k, 0, 0, k, cv.width / 2 - X * k, cv.height - 312 * k); return c; }
const cache = {};
function fest(z) { const key = [z.gross, ...z.tops.map(t => t.id)].join(); if (!cache[key]) { saat = 7; const h = hoehe(z), ps = perlen(z); for (let i = 0; i < 260; i++) schritt(ps, h, B - h + K + 3); cache[key] = ps; } return cache[key]; }
function bild(cv, z) { const los = () => { const c = vorbereiten(cv, true); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore(); male(c, z, { f: farben(z), h: hoehe(z), pegel: 1, perlen: fest(z), eis: z.eis, deckel: 1, zeit: 2 }); }; bereit ? los() : wartet.push(los); }

class Becher {
  constructor(cv, z) { this.cv = cv; this.z = z; this.f = farben(z); this.h = hoehe(z); this.pegel = z.pegel ?? 1; this.eis = z.eis; this.deckel = z.offen ? 0 : 1; this.ps = z.tops.length ? fest(z).map(p => ({ ...p })) : []; this.key = z.tops.map(t => t.id).join(); this.zeit = 0; this.c = vorbereiten(cv);
    new ResizeObserver(() => { this.c = vorbereiten(cv); this.zeichne(); }).observe(cv); new IntersectionObserver(e => { this.da = e[0].isIntersecting; if (this.da) this.los(); }).observe(cv); document.addEventListener("visibilitychange", () => this.los()); wartet.push(() => this.zeichne()); }
  setze(z) { const key = z.tops.map(t => t.id).join(); if (key !== this.key) { const alt = this.key; this.key = key; if (!alt || !key || RUHIG) this.ps = key ? RUHIG ? fest(z).map(p => ({ ...p })) : perlen(z) : []; else { const neu = perlen(z); this.ps = neu.map((p, i) => { const q = this.ps[i]; return q && q.t.id === p.t.id ? q : p; }); } let n = 0; this.ps.forEach(p => { if (p.warte > 0) p.warte = 1 + n++ * 1.600; }); } this.z = z; if (RUHIG) { this.f = farben(z); this.h = hoehe(z); this.pegel = z.pegel ?? 1; this.eis = z.eis; this.deckel = z.offen ? 0 : 1; this.zeichne(); } this.los(); }
  ruehren() { this.ps.forEach(p => { p.vy -= 4 + Math.random() * 5; p.vx += (Math.random() - .5) * 9; }); this.los(); }
  zeichne() { const c = this.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.restore(); male(c, this.z, { f: this.f, h: this.h, pegel: this.pegel, perlen: this.ps, eis: this.eis, deckel: this.deckel, zeit: this.zeit, gross: true }); }
  los() { if (this.laeuft || !this.da || document.hidden) return; if (RUHIG) return this.zeichne(); this.laeuft = true; let alt = 0, rest = 0; const takt = t => { if (!this.da || document.hidden) { this.laeuft = false; return; } const dt = Math.min(50, alt ? t - alt : 16); alt = t; this.zeit += dt / 1000; const e = 1 - Math.exp(-dt / 170), zf = farben(this.z); this.f = this.f.map((f, i) => mix(f, zf[i], e)); this.h += (hoehe(this.z) - this.h) * e; this.pegel += ((this.z.pegel ?? 1) - this.pegel) * e * .8; this.eis += (this.z.eis - this.eis) * e; this.deckel += ((this.z.offen ? 0 : 1) - this.deckel) * e; rest += dt; while (rest >= 16) { schritt(this.ps, this.h, B - (this.h - K - 3) * this.pegel); rest -= 16; } this.zeichne(); requestAnimationFrame(takt); }; requestAnimationFrame(takt); }
}
function einzeln(cv, x) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 40; cv.width = cv.height = w * d; const c = cv.getContext("2d"), k = cv.width / (x.art === "jelly" ? 27 : 19); c.scale(k, k); const m = cv.width / k / 2; perle(c, { t: x, r: 7.6, x: m, y: m, w: -.5 }); }
Object.assign(window, { Becher, becherBild: bild, becherPerle: einzeln });
})();
