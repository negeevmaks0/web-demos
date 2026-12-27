// Der Becher: zeichnet jedes Getränk aus seinen Zutaten. Einheiten 200 x 320, Boden bei y=300.
(() => {
const RUHIG = matchMedia("(prefers-reduced-motion: reduce)").matches, B = 298, X = 100;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const WEISS = [255, 255, 255], MILCH = rgb("#fff4e4"), DUNKEL = rgb("#2a1512");
const marke = new Image(), sticker = document.createElement("canvas"), klein = document.createElement("canvas"), wartet = []; let bereit = false; sticker.width = sticker.height = 420; klein.width = klein.height = 84; marke.src = document.body.dataset.static + "marke.svg";
marke.onload = () => { sticker.getContext("2d").drawImage(marke, 0, 0, 420, 420); klein.getContext("2d").drawImage(marke, 0, 0, 84, 84); schreibe(); bereit = true; wartet.splice(0).forEach(f => f()); };
function schreibe() { const d = sticker.getContext("2d"), tx = [..."Marktstr. 6-8 | 65428 Rüsselsheim"]; d.drawImage(marke, 0, 0, 420, 420); d.fillStyle = "#6b4536"; d.font = "600 27px Figtree, sans-serif"; d.textAlign = "center"; d.textBaseline = "middle"; tx.forEach((b, i) => { const w = Math.PI / 2 + ((tx.length - 1) / 2 - i) * .083; d.save(); d.translate(210 + Math.cos(w) * 190, 210 + Math.sin(w) * 190); d.rotate(w - Math.PI / 2); d.fillText(b, 0, 0); d.restore(); }); }
document.fonts?.ready.then(() => bereit && schreibe());
const ebenen = {}; // unveränderliche Schichten: einmal malen, dann nur noch auflegen
function ebene(key, malen, k = 2) { let e = ebenen[key]; if (!e) { e = ebenen[key] = document.createElement("canvas"); e.width = 200 * k; e.height = 320 * k; const d = e.getContext("2d"); d.scale(k, k); malen(d); } return e; }
let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
const hoehe = z => z.gross ? 252 : 212, K = 17, halb = (y, h) => { const d = Math.max(0, B - y), w = 49 + 17 * Math.min(1, d / (h - K)); return d >= 36 ? w : w - 24 * (1 - Math.sqrt(Math.max(0, 1 - ((36 - d) / 36) ** 2))); }, rand = h => halb(B - h, h) + 7;

function farben(z) { // drei Stufen: oben, Mitte, unten
  let f = z.farben.map(rgb); if (f.length === 1) f = [f[0], f[0], f[0]]; if (f.length === 2) f = [f[0], mix(f[0], f[1], .5), f[1]];
  if (z.kokos) f = f.map(c => mix(c, WEISS, .22)); return f;
}
function perlen(z) { // Sorten gleichmäßig mischen
  const n = [0, 36, 44, 50][Math.min(3, z.tops.length)], l = [];
  for (let i = 0; i < n; i++) { const t = z.tops[i % z.tops.length]; l.push({ t, r: t.art === "tapioka" ? 7.6 : t.art === "jelly" ? 6.6 : 6.7, x: X + (zufall() - .5) * 60, y: 0, vx: 0, vy: 0, w: zufall() * 3, warte: i * .7 }); }
  return l;
}
function schritt(ps, h, spiegel) {
  for (const p of ps) { if (p.warte > 0) { p.warte--; p.y = B - h - 34; continue; } const nass = p.y > spiegel; p.vy = (p.vy + (nass ? .3 : .8)) * (nass ? .93 : .99); p.vx *= nass ? .92 : .985; p.x += p.vx; p.y += p.vy; p.w += p.vx * .04; }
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
  for (const q of SCHLIEREN.slice(0, n)) for (const [breit, a] of n > 20 ? [[2.600, .3], [1.500, .4], [.6, .6]] : [[2, .5], [.8, .6]]) { const y = sp + 2 + q.y * h * .6, l = q.l * h * 1.500, w = Math.sin(T * .22 + q.x) * 3, d = (1.600 + q.d) * breit, x3 = q.x + q.b * .5 + w; c.beginPath(); c.moveTo(q.x, y); c.bezierCurveTo(q.x + q.a + w - d, y + l * .3, q.x - q.b * .5 - d, y + l * .66, x3, y + l); c.bezierCurveTo(q.x - q.b * .5 + d, y + l * .66, q.x + q.a + w + d, y + l * .3, q.x, y); c.fillStyle = css(farbe, q.h * kraft * a); c.fill(); } }
const stempel = {};
function perle(c, p) { const i = p.t.id, k = 4; let b = stempel[i]; if (!b) { b = stempel[i] = document.createElement("canvas"); b.width = b.height = 24 * k; const d = b.getContext("2d"); d.scale(k, k); male1(d, { t: p.t, r: p.r, x: 12, y: 12, w: 0 }); } c.save(); c.translate(p.x, p.y); if (p.t.art === "jelly") c.rotate(p.w); c.drawImage(b, -12, -12, 24, 24); c.restore(); }
function male1(c, p) {
  const f = rgb(p.t.farbe); c.save(); c.translate(p.x, p.y);
  if (p.t.art === "jelly") { c.rotate(p.w); c.fillStyle = css(f, .78); c.beginPath(); c.roundRect(-10, -4.500, 20, 9, 2.500); c.fill(); c.strokeStyle = css(mix(f, DUNKEL, .22), .7); c.lineWidth = .8; c.stroke(); c.fillStyle = css(WEISS, .6); c.fillRect(-7, -2.800, 9, 1.800); }
  else if (p.t.art === "tapioka") { const g = c.createRadialGradient(-2.500, -3, .5, 0, 0, p.r); g.addColorStop(0, "#5f3627"); g.addColorStop(.35, "#2c1510"); g.addColorStop(1, "#140807"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.fillStyle = "rgba(255,235,215,.6)"; c.beginPath(); c.ellipse(-2.600, -3.200, 1.900, 1.100, -.6, 0, 7); c.fill(); }
  else { const g = c.createRadialGradient(-2, -2.500, .5, 0, 0, p.r); g.addColorStop(0, css(mix(f, WEISS, .7), .95)); g.addColorStop(.5, css(f, .85)); g.addColorStop(1, css(mix(f, DUNKEL, .28), .95)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(-2.300, -2.600, 1.300, 0, 7); c.fill(); }
  c.restore();
}
const EIS = [[-30, 12, .2], [4, 9, -.25], [34, 15, .4], [-16, 34, -.5], [22, 38, .15], [-38, 44, .6], [2, 60, .35], [38, 62, -.3]];
const TROPFEN = (() => { saat = 5; return Array.from({ length: 26 }, () => [zufall() * 2 - 1, zufall(), .5 + zufall() * 1.300]); })();
function male(c, z, s) { // s: {f, pegel, perlen, eis, deckel, zeit, gross}
  const h = s.h, oben = B - h, sp = B - (h - K - 3) * s.pegel, T = s.zeit, R = rand(h), hals = oben + K, dunkelPerlen = (s.anteil ?? 1) > .02 && z.tops.some(t => t.art === "tapioka");
  c.drawImage(ebene("schatten", d => { const sch = d.createRadialGradient(X + 6, 0, 4, X + 6, 0, 70); sch.addColorStop(0, "rgba(62,32,32,.5)"); sch.addColorStop(.45, "rgba(62,32,32,.22)"); sch.addColorStop(1, "rgba(62,32,32,0)"); d.save(); d.translate(0, B + 2); d.scale(1, .13); d.fillStyle = sch; d.fillRect(0, -90, 200, 180); d.restore(); }, 1), 0, 0, 200, 320);
  form(c, hals, h); c.closePath(); c.fillStyle = "rgba(255,255,255,.34)"; c.fill();
  const halm = () => { c.beginPath(); c.moveTo(X + 23, oben - 48); c.lineTo(X + 3, B - 12); }, strohhalm = a => { halm(); c.lineCap = "butt"; c.lineWidth = 12.500; c.strokeStyle = `rgba(214,118,116,${a})`; c.stroke(); halm(); c.lineWidth = 8; c.strokeStyle = `rgba(240,163,156,${a})`; c.stroke(); c.save(); c.translate(-2.500, 0); halm(); c.lineWidth = 1.800; c.strokeStyle = `rgba(255,235,230,${a * .8})`; c.stroke(); c.restore(); };
  if (s.deckel > .02) { c.globalAlpha = s.deckel; strohhalm(.95); c.globalAlpha = 1; }
  if (s.pegel > .01) {
    c.save(); const r = halb(sp, h) - 2; form(c, sp, h, B, 2); c.ellipse(X, sp, r, 6.500, 0, 0, Math.PI, true); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, sp - 8, 0, B); s.f.forEach((f, i) => g.addColorStop(i / 2, css(f, .985 - .165 * (z.klar || 0)))); c.fillStyle = g; c.fillRect(X - 70, sp - 8, 140, B - sp + 12);
    const milchig = z.milch && !z.schicht;
    if (milchig) { c.globalAlpha = z.milch; c.drawImage(ebene("wolken", d => { for (let i = 0; i < 8; i++) { const x = X + Math.sin(i * 3.400) * 44, y = 14 + i * 20 + Math.sin(i * 1.700) * 8, q = 24 + (i % 3) * 10, w = d.createRadialGradient(x, y, 1, x, y, q); w.addColorStop(0, css(MILCH, .4 - i * .03)); w.addColorStop(1, css(MILCH, 0)); d.fillStyle = w; d.fillRect(x - q, y - q, q * 2, q * 2); } }, .5), Math.sin(T * .35) * 5, sp + Math.sin(T * .5) * 3, 200, 320 * h / 250); c.globalAlpha = 1; }
    if (z.streifen) { c.globalAlpha = z.streifen; c.drawImage(ebene("zucker", d => schlieren(d, 0, 232, 0, rgb("#a85f1c"), 30, 1.900)), Math.sin(T * .3) * 1.500, sp, 200, 320 * h / 232); c.globalAlpha = 1; } else if (milchig) schlieren(c, sp, h, T, mix(s.f[2], DUNKEL, .2), 14, .55);
    if (z.schicht) schlieren(c, sp, h * .8, T, mix(s.f[0], WEISS, .55), 12, .7);
    if (z.kerne) for (let i = 0; i < 16; i++) { c.fillStyle = "rgba(44,24,20,.75)"; c.beginPath(); c.ellipse(X + Math.sin(i * 5.100) * 48, sp + 20 + (i * 47 % (h * .6)), 1.600, 2.500, i, 0, 7); c.fill(); }
    if (z.blasen) for (let i = 0; i < 30; i++) { const y = B - 10 - ((i * 37 + T * (14 + i % 5 * 5)) % (B - sp - 12)); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = .8; c.beginPath(); c.arc(X + Math.sin(i * 7.300) * 50 * (.75 + .25 * (B - y) / h), y, .9 + i % 3 * .6, 0, 7); c.stroke(); }
    if (dunkelPerlen) { const d = c.createLinearGradient(0, B - 92, 0, B); d.addColorStop(0, "rgba(52,24,14,0)"); d.addColorStop(.45, `rgba(52,24,14,${.34 * (s.anteil ?? 1)})`); d.addColorStop(1, `rgba(30,13,9,${.9 * (s.anteil ?? 1)})`); c.fillStyle = d; c.fillRect(X - 62, B - 92, 124, 96); }
    EIS.forEach(([x, y, w], i) => { const a = Math.max(0, Math.min(1, s.eis - i)); if (!a) return; c.save(); c.translate(X + x * .92, sp + y + 6 + Math.sin(T * 1.100 + i * 2) * 1.200 - (1 - a) * 40); c.rotate(w + Math.sin(T * .7 + i) * .04); c.globalAlpha = a * (z.klar ? .95 : .6); const g2 = c.createLinearGradient(-13, -13, 13, 13); g2.addColorStop(0, "rgba(255,255,255,.62)"); g2.addColorStop(.45, "rgba(255,255,255,.1)"); g2.addColorStop(1, "rgba(255,250,235,.42)"); c.fillStyle = g2; c.beginPath(); c.roundRect(-13, -13, 26, 26, 7); c.fill(); if (z.klar) { c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1; c.stroke(); } c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-5, -7, 4.500, 1.800, -.3, 0, 7); c.fill(); c.restore(); });
    s.perlen.forEach(p => p.y > sp - 8 && perle(c, p));
    if (!z.klar && s.perlen.length) { c.globalAlpha = .16; c.fillStyle = css(s.f[2]); c.fillRect(X - 62, B - 92, 124, 96); c.globalAlpha = 1; }
    if (dunkelPerlen) { const d = c.createLinearGradient(0, B - 60, 0, B); d.addColorStop(0, "rgba(28,12,8,0)"); d.addColorStop(1, `rgba(22,9,6,${.62 * (s.anteil ?? 1)})`); c.fillStyle = d; c.fillRect(X - 60, B - 60, 120, 64); }
    const k = c.createLinearGradient(X - 66, 0, X + 66, 0); k.addColorStop(0, "rgba(50,18,16,.42)"); k.addColorStop(.09, "rgba(50,18,16,.13)"); k.addColorStop(.26, "rgba(50,18,16,0)"); k.addColorStop(.72, "rgba(50,18,16,0)"); k.addColorStop(.92, "rgba(50,18,16,.15)"); k.addColorStop(1, "rgba(50,18,16,.4)"); c.fillStyle = k; c.fillRect(X - 70, sp - 8, 140, B - sp + 12); c.restore();
    c.fillStyle = css(mix(s.f[0], WEISS, .38), .96); c.beginPath(); c.ellipse(X, sp, r, 6.500, 0, 0, 7); c.fill();
    if (!z.sahne && s.pegel > .9) for (let i = 0; i < 22; i++) { const a = i * .7, q = r - 3 - (i % 3) * 2; c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = .6; c.beginPath(); c.arc(X + Math.cos(a) * q, sp + Math.sin(a) * 5.200, .8 + i % 3 * .5, 0, 7); c.stroke(); }
    if (z.sahne) { c.fillStyle = "#fff8ec"; for (const [x, y, q] of [[-32, 2, 20], [32, 2, 20], [0, 3, 26], [-16, -7, 19], [17, -8, 18], [1, -13, 15]]) { c.beginPath(); c.ellipse(X + x, sp + y, q, q * .55, 0, 0, 7); c.fill(); } c.fillStyle = z.sahne; for (let i = 0; i < 24; i++) { c.save(); c.translate(X + Math.sin(i * 3.700) * 40, sp - 6 + Math.cos(i * 2.300) * 7); c.rotate(i); c.fillRect(-2.200, -1.300, 4.400, 2.600); c.restore(); } }
  }
  s.perlen.forEach(p => p.warte <= 0 && p.y <= sp - 8 && perle(c, p));
  // Kunststoff: Kanten, Lichtstreifen, Kondenswasser
  const glas = d => {
    form(d, hals, h); const gl = d.createLinearGradient(X - 66, 0, X + 66, 0); gl.addColorStop(0, "rgba(255,255,255,.1)"); gl.addColorStop(.05, "rgba(255,255,255,.5)"); gl.addColorStop(.085, "rgba(255,255,255,.08)"); gl.addColorStop(.16, "rgba(255,255,255,.3)"); gl.addColorStop(.23, "rgba(255,255,255,.04)"); gl.addColorStop(.9, "rgba(255,255,255,0)"); gl.addColorStop(.95, "rgba(255,255,255,.42)"); gl.addColorStop(1, "rgba(255,255,255,.08)"); d.fillStyle = gl; d.fill(); d.strokeStyle = "rgba(96,66,62,.5)"; d.lineWidth = 1; d.stroke();
  d.strokeStyle = "rgba(255,255,255,.45)"; d.lineWidth = 1.600; d.beginPath(); d.ellipse(X, B - 7, halb(B - 7, h) - 5, 5, 0, .25, Math.PI - .25); d.stroke();
  }; if (h === hoehe(z)) c.drawImage(ebene("glas" + h, glas), 0, 0, 200, 320); else glas(c);
  if (s.gross && s.pegel > .5) c.drawImage(ebene("tropfen", d => { for (const [a, b, q] of TROPFEN) { const y = 80 + b * 165, x = X + a * 54; d.fillStyle = "rgba(255,255,255,.34)"; d.beginPath(); d.ellipse(x, y, q, q * 1.250, 0, 0, 7); d.fill(); d.fillStyle = "rgba(255,255,255,.85)"; d.beginPath(); d.arc(x - q * .3, y - q * .4, q * .3, 0, 7); d.fill(); } }), 0, 0, 200, 320);
  if (s.deckel > .02) { const q = h > 230 ? 39 : 35, ry = B - h * .46; c.save(); c.globalAlpha = s.deckel; c.fillStyle = "rgba(60,25,20,.2)"; c.beginPath(); c.arc(X + .6, ry + 1.300, q, 0, 7); c.fill(); if (bereit) c.drawImage(s.gross ? sticker : klein, X - q, ry - q, q * 2, q * 2); const l = c.createLinearGradient(X - q, 0, X + q, 0); l.addColorStop(0, "rgba(50,18,16,.16)"); l.addColorStop(.2, "rgba(255,255,255,.18)"); l.addColorStop(.35, "rgba(255,255,255,0)"); l.addColorStop(.8, "rgba(50,18,16,0)"); l.addColorStop(1, "rgba(50,18,16,.16)"); c.fillStyle = l; c.beginPath(); c.arc(X, ry, q, 0, 7); c.fill(); c.restore(); }
  // Kragen und Rand
  const w1 = halb(hals, h) + 1.500; c.beginPath(); c.moveTo(X - R, oben); c.lineTo(X - R + 2.500, hals - 4); c.quadraticCurveTo(X - R + 3, hals, X - w1, hals + 1); c.quadraticCurveTo(X, hals + 11, X + w1, hals + 1); c.quadraticCurveTo(X + R - 3, hals, X + R - 2.500, hals - 4); c.lineTo(X + R, oben); c.ellipse(X, oben, R, 7, 0, 0, Math.PI, false); c.closePath(); const kr = c.createLinearGradient(X - R, 0, X + R, 0); kr.addColorStop(0, "rgba(255,255,255,.75)"); kr.addColorStop(.1, "rgba(236,226,220,.4)"); kr.addColorStop(.2, "rgba(255,255,255,.72)"); kr.addColorStop(.32, "rgba(240,232,226,.3)"); kr.addColorStop(.85, "rgba(240,232,226,.35)"); kr.addColorStop(.94, "rgba(255,255,255,.8)"); kr.addColorStop(1, "rgba(225,212,206,.5)"); c.fillStyle = kr; c.fill(); c.strokeStyle = "rgba(96,66,62,.32)"; c.lineWidth = .8; c.stroke();
  const e = (a, b) => { c.beginPath(); c.ellipse(X, oben, a, b, 0, 0, 7); }; if (s.deckel > .02) { c.globalAlpha = s.deckel; const f = c.createLinearGradient(X - R, oben - 7, X + R, oben + 7); f.addColorStop(0, "rgba(255,255,255,.8)"); f.addColorStop(.4, "rgba(246,236,230,.5)"); f.addColorStop(.55, "rgba(255,255,255,.85)"); f.addColorStop(1, "rgba(240,228,222,.6)"); e(R - 2, 6.200); c.fillStyle = f; c.fill(); c.globalAlpha = 1; }
  e(R, 7); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.92)"; c.stroke(); e(R + 1.500, 8.300); c.lineWidth = .8; c.strokeStyle = "rgba(96,66,62,.42)"; c.stroke();
  if (s.deckel > .02) { c.globalAlpha = s.deckel; c.fillStyle = "rgba(120,52,52,.55)"; c.beginPath(); c.ellipse(X + 19, oben + .5, 8, 2.600, 0, 0, 7); c.fill(); c.save(); c.beginPath(); c.rect(0, -80, 200, oben + 80.500); c.clip(); strohhalm(1); c.restore(); c.fillStyle = "#b45f5f"; c.beginPath(); c.ellipse(X + 23, oben - 48, 6.200, 2, -.08, 0, 7); c.fill(); c.globalAlpha = 1; }
}
let fein = 1.750; // Auflösung, sinkt auf langsamen Handys von selbst
function vorbereiten(cv, eng) { const d = Math.min(eng ? 2 : fein, devicePixelRatio || 1), w = cv.clientWidth || 100, hh = cv.clientHeight || 160; cv.width = w * d; cv.height = hh * d; const c = cv.getContext("2d"), k = Math.min(cv.width / (eng ? 160 : 190), cv.height / 316); c.setTransform(k, 0, 0, k, cv.width / 2 - X * k, cv.height - 312 * k); return c; }
const cache = {};
function fest(z) { const key = [z.gross, ...z.tops.map(t => t.id)].join(); if (!cache[key]) { saat = 7; const h = hoehe(z), ps = perlen(z); for (let i = 0; i < 260; i++) schritt(ps, h, B - h + K + 3); cache[key] = ps; } return cache[key]; }
function bild(cv, z) { const los = () => { const c = vorbereiten(cv, true); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore(); male(c, z, { f: farben(z), h: hoehe(z), pegel: 1, perlen: fest(z), eis: z.eis, deckel: 1, zeit: 2 }); }; bereit ? los() : wartet.push(los); }

class Becher {
  constructor(cv, z) { this.cv = cv; this.z = z; this.f = farben(z); this.h = hoehe(z); this.pegel = z.pegel ?? 1; this.eis = z.eis; this.deckel = z.offen ? 0 : 1; this.ps = z.tops.length ? fest(z).map(p => ({ ...p })) : []; this.key = z.tops.map(t => t.id).join(); this.zeit = 0; this.c = vorbereiten(cv);
    new ResizeObserver(() => { this.c = vorbereiten(cv); this.zeichne(); }).observe(cv); new IntersectionObserver(e => { this.da = e[0].isIntersecting; if (this.da) this.los(); }).observe(cv); document.addEventListener("visibilitychange", () => this.los()); wartet.push(() => this.zeichne()); }
  setze(z) { const key = z.tops.map(t => t.id).join(); if (key !== this.key) { const alt = this.key; this.key = key; if (!alt || !key || RUHIG) this.ps = key ? RUHIG ? fest(z).map(p => ({ ...p })) : perlen(z) : []; else { const neu = perlen(z); this.ps = neu.map((p, i) => { const q = this.ps[i]; return q && q.t.id === p.t.id ? q : p; }); } let n = 0; this.ps.forEach(p => { if (p.warte > 0) p.warte = 1 + n++ * .7; }); } this.z = z; if (RUHIG) { this.f = farben(z); this.h = hoehe(z); this.pegel = z.pegel ?? 1; this.eis = z.eis; this.deckel = z.offen ? 0 : 1; this.zeichne(); } this.los(); }
  fahre(z, deckel, anteil, von, bis, q) { // Zustand genau setzen, ohne Nachlauf (Startseite)
    this.fest = true; this.z = z; this.h = hoehe(z); this.pegel = z.pegel; this.eis = z.eis; this.deckel = deckel; this.anteil = anteil; this.f = von.map((f, i) => mix(rgb(f), rgb(bis[i]), q));
    if (anteil !== this.alt) { this.alt = anteil; this.reihe ||= [...fest(z)].sort((a, b) => b.y - a.y); const n = this.reihe.length; this.ps = []; this.reihe.forEach((p, i) => { const t = Math.min(1, (anteil - i / n * .6) / .4); if (t > 0) this.ps.push({ ...p, warte: 0, vx: 0, vy: 0, x: X + (p.x - X) * (.35 + .65 * t), y: -24 + (p.y + 24) * t * t }); }); }
    this.zeichne(); this.frisch = true; this.los(); }
  ruehren() { this.fest = false; this.alt = null;  this.ps.forEach(p => { p.vy -= 4 + Math.random() * 5; p.vx += (Math.random() - .5) * 9; }); this.los(); }
  zeichne() { const c = this.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.restore(); male(c, this.z, { f: this.f, h: this.h, pegel: this.pegel, perlen: this.ps, eis: this.eis, deckel: this.deckel, zeit: this.zeit, gross: true, anteil: this.anteil ?? 1 }); }
  los() { if (this.laeuft || !this.da || document.hidden) return; if (RUHIG) return this.zeichne(); this.laeuft = true; let alt = 0, rest = 0; const takt = t => { if (!this.da || document.hidden) { this.laeuft = false; return; } const dt = Math.min(50, alt ? t - alt : 16); alt = t; this.mittel = (this.mittel || 16) * .94 + dt * .06; if (this.mittel > 27 && fein > 1) { fein = Math.max(1, fein - .375); this.mittel = 16; this.c = vorbereiten(this.cv); this.zeichne(); } this.zeit += dt / 1000; if (this.fest) { if (!this.frisch && (this.halb = !this.halb)) this.zeichne(); this.frisch = false; return requestAnimationFrame(takt); } const e = 1 - Math.exp(-dt / 95), zf = farben(this.z); this.f = this.f.map((f, i) => mix(f, zf[i], e)); this.h += (hoehe(this.z) - this.h) * e; this.pegel += ((this.z.pegel ?? 1) - this.pegel) * e * .8; this.eis += (this.z.eis - this.eis) * e; this.deckel += ((this.z.offen ? 0 : 1) - this.deckel) * e; rest += dt; while (rest >= 16) { schritt(this.ps, this.h, B - (this.h - K - 3) * this.pegel); rest -= 16; } this.zeichne(); requestAnimationFrame(takt); }; requestAnimationFrame(takt); }
}
function einzeln(cv, x) { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 40; cv.width = cv.height = w * d; const c = cv.getContext("2d"), k = cv.width / (x.art === "jelly" ? 27 : 19); c.scale(k, k); const m = cv.width / k / 2; male1(c, { t: x, r: 7.6, x: m, y: m, w: -.5 }); }
Object.assign(window, { Becher, becherBild: bild, becherPerle: einzeln });
})();
