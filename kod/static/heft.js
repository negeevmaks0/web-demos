/* Kariertes Heft: der Stift schreibt eine Zeile Code, der gezeichnete Roboter führt sie aus.
   heft(cv) -> male({wort, teil, geht 0..1 (Stift verlässt das Blatt), lauf 0..1 (Ausführung), akt, seite, zart, rot, vorher, weg}) */
function heft(cv) {
  "use strict";
  const x = cv.getContext("2d"), tinte = document.createElement("canvas"), t = tinte.getContext("2d"), NS = "http://www.w3.org/2000/svg", worte = new Map(), cl = v => v < 0 ? 0 : v > 1 ? 1 : v, weich = v => v * v * (3 - 2 * v);
  let W = 0, H = 0, D = 1, papier = null, korn = null;
  function punkte(wort) {
    if (worte.has(wort)) return worte.get(wort);
    const aus = []; let lang = 0;
    for (const s of SCHRIFT.striche(wort)) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", s.d); const n = p.getTotalLength(), l = []; for (let i = 0, k = Math.max(1, Math.ceil(n / 2.4)); i <= k; i++) { const q = p.getPointAtLength(n * i / k); l.push([q.x + s.x, q.y]); } aus.push({ l, von: lang, n: Math.max(n, 6) }); lang += Math.max(n, 6) + 14; }
    const w = { aus, lang, breit: SCHRIFT.breite(wort) }; worte.set(wort, w); return w;
  }
  const welle = (a, b) => Math.sin(a * .083 + b) * .5 + Math.sin(a * .031 + b * 2.3) * .8 + Math.sin(a * .19 + b * 1.7) * .22, krumm = ([a, b], i) => [a + welle(b * 1.4 + i * 61, 1.3) * .8, b + welle(a + i * 23, 4.1) * .9];
  function rauschen(n, a, b) { const c = document.createElement("canvas"); c.width = c.height = n; const k = c.getContext("2d"), d = k.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = a; d.data[i + 3] = v * v * b; } k.putImageData(d, 0, 0); return c; }
  function groesse() {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (w === W && h === H && d === D) return false;
    W = w; H = h; D = d; cv.width = tinte.width = Math.round(w * d); cv.height = tinte.height = Math.round(h * d); papier = papier || rauschen(220, 70, 24); korn = korn || rauschen(180, 0, 165); return true;
  }
  /* Maße in Kästchen: c = ein Kästchen */
  function mass() { const schmal = W < 700, c = schmal ? W / 13.5 : Math.min(W * .036, H * .064), grund = Math.round(H - c * (schmal ? 1.7 : 1.9)); return { schmal, c, grund, x0: c * (schmal ? 1.5 : 2), boden: schmal ? grund - 3 * c : grund, r: c * (schmal ? (H < 620 ? 3.3 : 4.4) : 5.6), a: schmal ? 1.8 : (W / c - 13.1), e: schmal ? 11.8 : (W / c - 3.1) }; }
  function stift(px, py, b, schmal) {
    const lang = Math.hypot(W, H), kegel = b * 2.5, winkel = schmal ? -1.12 : -.86; x.save(); x.translate(px, py);
    x.save(); x.rotate(winkel + .16); x.filter = `blur(${b * .5}px)`; x.fillStyle = "rgba(28,38,70,.26)"; x.beginPath(); x.moveTo(2, 0); x.lineTo(kegel, -b * .5); x.lineTo(lang, -b * .5); x.lineTo(lang, b * .7); x.lineTo(kegel, b * .6); x.fill(); x.restore(); x.rotate(winkel);
    const lack = [["#f7cf4a", "#ffe07a"], ["#eeb823", "#f3c434"], ["#c98a10", "#d99a1a"]], hoehe = [[-.5, -.2], [-.2, .24], [.24, .5]];
    hoehe.forEach(([a, e], i) => { const g = x.createLinearGradient(0, a * b, 0, e * b); g.addColorStop(0, lack[i][0]); g.addColorStop(1, lack[i][1]); x.fillStyle = g; x.fillRect(kegel * .86, a * b, lang, (e - a) * b + .4); });
    x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(kegel, -b * .36, lang, b * .045);
    const holz = x.createLinearGradient(0, -b / 2, 0, b / 2); holz.addColorStop(0, "#f3d9ae"); holz.addColorStop(.45, "#e6c08a"); holz.addColorStop(1, "#b98a52"); x.fillStyle = holz; x.beginPath(); x.moveTo(0, 0); x.lineTo(kegel * .9, -b / 2); hoehe.forEach(([a, e]) => x.quadraticCurveTo(kegel * 1.16, (a + e) / 2 * b, kegel * .9, e * b)); x.closePath(); x.fill();
    const mine = x.createLinearGradient(0, -b * .15, 0, b * .15); mine.addColorStop(0, "#6d7484"); mine.addColorStop(1, "#23283a"); x.fillStyle = mine; x.beginPath(); x.moveTo(-1, 0); x.lineTo(kegel * .27, -b * .15); x.quadraticCurveTo(kegel * .33, 0, kegel * .27, b * .15); x.closePath(); x.fill(); x.restore();
  }
  /* Roboter, 100 Einheiten hoch, Füße bei 0. Umriss mit Tinte, Farbe mit Buntstift schraffiert. */
  function roboter(px, py, gr, s) {
    const u = gr / 100; x.save(); x.translate(px, py - (s.hoch || 0)); if (s.hoch !== undefined) { x.save(); x.translate(0, s.hoch); x.fillStyle = `rgba(28,38,70,${.16 - .09 * cl(s.hoch / gr)})`; x.beginPath(); x.ellipse(0, 1, gr * (.26 - .08 * cl(s.hoch / gr)), gr * .025, 0, 0, 7); x.fill(); x.restore(); }
    x.rotate(s.neig || 0); x.scale(u, u); x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.max(2.6, 2.4 / u); x.strokeStyle = "#27304d";
    const linie = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a + welle(b * 3 + i, 1) * .5, b + welle(a * 3 + i, 2) * .5) : x.moveTo(a, b)); x.stroke(); };
    const kasten = (a, b, w, h, r, farbe, teil = 1) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = "#fbfbf8"; x.fill(); if (teil > 0) { x.save(); x.clip(); x.globalAlpha = .82; x.strokeStyle = farbe; const lw = x.lineWidth; x.lineWidth = 3.4; const n = Math.ceil((w + h) / 3); for (let i = 0; i < n * teil; i++) { x.beginPath(); x.moveTo(a + i * 3 + welle(i * 9, 1), b - 1); x.lineTo(a + i * 3 - h + welle(i * 7, 2), b + h + 1); x.stroke(); } x.lineWidth = lw; x.restore(); x.beginPath(); x.roundRect(a, b, w, h, r); } x.stroke(); };
    const f = s.rot >= 1 ? "#c93a45" : "#f3c434", bl = "#8fb4e3", bein = s.bein || 0;
    for (const [k, v] of [[-10, bein], [10, -bein]]) { linie([k, -26], [k + v * 5, -14], [k + v * 11, -4 - Math.max(0, v) * 4]); kasten(k + v * 11 - 7, -7 - Math.max(0, v) * 4, 16, 7, 3, "#5b6785"); }
    const arm = (k, w) => { const a = [k * 21, -48], e = [a[0] + k * Math.cos(w) * 13, a[1] + Math.sin(w) * 13], h = [e[0] + k * Math.cos(w * 1.5) * 11, e[1] + Math.sin(w * 1.5) * 11]; linie(a, e, h); x.beginPath(); x.arc(h[0], h[1], 4, 0, 7); x.fillStyle = "#fbfbf8"; x.fill(); x.stroke(); };
    arm(-1, s.armL === undefined ? .9 : s.armL); arm(1, s.armR === undefined ? .9 : s.armR);
    kasten(-20, -57, 40, 32, 6, f, s.rot === undefined ? 1 : 1); if (s.rot > 0 && s.rot < 1) { x.save(); x.beginPath(); x.rect(-26, -100, 52 * s.rot, 90); x.clip(); kasten(-20, -57, 40, 32, 6, "#c93a45"); x.restore(); }
    /* Lampe auf der Brust */
    if (s.led) { x.save(); x.globalAlpha = .55 * s.led; const g = x.createRadialGradient(0, -41, 2, 0, -41, 30); g.addColorStop(0, "#fff3a8"); g.addColorStop(1, "rgba(255,226,92,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, -41, 30, 0, 7); x.fill(); x.restore(); }
    x.beginPath(); x.arc(0, -41, 6.5, 0, 7); x.fillStyle = s.led ? `rgb(255,${236 - 10 * s.led},${200 - 110 * s.led})` : "#fbfbf8"; x.fill(); x.stroke();
    linie([0, -57], [0, -62]); kasten(-24, -90, 48, 29, 7, bl); linie([0, -90], [0, -97]); x.beginPath(); x.arc(0, -99.5, 3, 0, 7); x.fillStyle = s.led ? "#ffd84a" : "#c93a45"; x.fill(); x.stroke();
    for (const k of [-10, 10]) { x.beginPath(); x.arc(k, -78, 5.4, 0, 7); x.fillStyle = "#fbfbf8"; x.fill(); x.stroke(); x.beginPath(); x.arc(k + (s.blick || 0) * 2.2, -78 + (s.blickY || 0) * 2, 2.2, 0, 7); x.fillStyle = "#27304d"; x.fill(); }
    x.beginPath(); if (s.mund) { x.ellipse(0, -67.5, 5, 1 + 2.6 * s.mund, 0, 0, 7); x.fillStyle = "#27304d"; x.fill(); } else { x.moveTo(-8, -69); x.quadraticCurveTo(0, -63.5, 8, -69); x.stroke(); } x.restore();
  }
  function schreibe(k2, wort, teil, X, Y, k, dick) {
    const w = punkte(wort), ziel = teil * w.lang; let spitze = null; k2.lineWidth = dick;
    w.aus.forEach((s, i) => { const f = Math.min(1, (ziel - s.von) / s.n); if (f <= 0) return; const pos = s.l.slice(0, Math.max(2, Math.ceil(s.l.length * f))).map(q => { const [a, b] = krumm(q, i); return [X + a * k, Y + b * k]; }); k2.beginPath(); pos.forEach((q, j) => j ? k2.lineTo(...q) : k2.moveTo(...q)); k2.stroke(); spitze = pos[pos.length - 1]; });
    return spitze;
  }
  function blase(px, py, c, f, text) {
    const k = c / 50 * 1.15, w = punkte(text).breit * k + c * 1.1, h = c * 3; x.save(); x.translate(px, py); x.scale(f, f); x.fillStyle = "#fff"; x.strokeStyle = "#27304d"; x.lineWidth = 2.6; x.lineJoin = "round";
    x.beginPath(); x.roundRect(-w, -h - c * .5, w, h, c * .5); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-c * 1.2, -c * .53); x.lineTo(-c * .1, c * .25); x.lineTo(-c * .5, -c * .53); x.fill(); x.beginPath(); x.moveTo(-c * 1.2, -c * .5); x.lineTo(-c * .1, c * .25); x.lineTo(-c * .5, -c * .5); x.stroke(); x.lineCap = "round"; x.strokeStyle = "#b3202f"; schreibe(x, text, 1, -w + c * .55, -c * .95, k, Math.max(3.4, k * 6)); x.restore();
  }
  return {
    groesse,
    male(o) {
      if (!W) groesse(); if (!W) return;
      const m = mass(), { c, grund, x0, schmal } = m, w = punkte(o.wort), k = Math.min(c / 50 * (schmal ? 1 : 1.35), (W - x0 - c) / w.breit), dick = Math.max(3.6, k * 6), dy = (o.seite * 4 * c) % c;
      x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; x.fillStyle = "#f7f8f4"; x.fillRect(0, 0, W, H); x.fillStyle = "#c3d5ec";
      for (let a = 0; a < W; a += c) x.fillRect(Math.round(a * D) / D, 0, 1, H); for (let y = grund % c - dy; y < H; y += c) x.fillRect(0, Math.round(y * D) / D, W, 1);
      x.fillStyle = "#e08a90"; x.fillRect(c * (schmal ? .8 : 1.2), 0, 1.6, H); x.fillStyle = x.createPattern(papier, "repeat"); x.fillRect(0, 0, W, H);
      const an = v => { const q = punkte(v).aus, [a, b] = krumm(q[0].l[0], 0); return [x0 + a * k, grund + b * k]; }; let spitze = an(o.wort);
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "source-over"; t.clearRect(0, 0, tinte.width, tinte.height); t.setTransform(D, 0, 0, D, 0, 0); t.lineCap = t.lineJoin = "round"; t.strokeStyle = "#27304d";
      const sp = schreibe(t, o.wort, o.teil, x0, grund, k, dick); if (sp) { spitze = sp; t.globalCompositeOperation = "destination-out"; t.fillStyle = t.createPattern(korn, "repeat"); t.setTransform(1, 0, 0, 1, 0, 0); t.fillRect(0, 0, tinte.width, tinte.height); }
      /* Zustand des Roboters je nach Befehl */
      const l = o.lauf, s = { blick: -1, blickY: o.teil < 1 ? .8 : 0, rot: o.rot ? 1 : 0, hoch: 0, led: o.led ? 1 : 0 }; let pos = o.akt === "winken" || o.akt === "gehen" ? m.a : m.e;
      if (o.akt === "winken") { s.armR = l > 0 && l < 1 ? -.75 + Math.sin(l * 26) * .32 : l >= 1 ? -.75 : .9; s.blick = l ? 0 : -1; s.mund = l > 0 && l < 1 ? Math.abs(Math.sin(l * 13)) : 0; }
      if (o.akt === "gehen") { const q = l * 10, i = Math.floor(q), f = weich(q - i); pos = m.a + (m.e - m.a) * (i + f) / 10; if (l > 0 && l < 1) { s.bein = Math.sin((i + f) * Math.PI) * (i % 2 ? 1 : -1); s.blick = 1; s.armL = .9 + s.bein * .5; s.armR = .9 - s.bein * .5; } x.fillStyle = "#b3202f"; for (let j = 0; j <= Math.min(10, i); j++) if (l > 0) { x.beginPath(); x.arc((m.a + (m.e - m.a) * j / 10) * c, m.boden + c * .28, c * .075, 0, 7); x.fill(); } }
      if (o.akt === "springen") { const q = Math.sin(cl((l - .12) / .7) * Math.PI); s.hoch = q * 5 * c; s.armL = s.armR = l > .05 && l < .85 ? -.9 : .9; s.blick = 0; s.mund = q; if (q > .02) { x.strokeStyle = "#b3202f"; x.lineWidth = 2; x.setLineDash([5, 6]); x.beginPath(); x.moveTo((pos + (schmal ? -1.6 : 1.7)) * c, m.boden); x.lineTo((pos + (schmal ? -1.6 : 1.7)) * c, m.boden - s.hoch); x.stroke(); x.setLineDash([]); } }
      if (o.akt === "farbe") { s.rot = l; s.blick = 0; s.blickY = l < 1 ? 1 : 0; s.armL = s.armR = l > 0 && l < 1 ? .62 : .9; }
      if (o.akt === "sagen") { s.mund = l > 0 && l < .6 ? Math.abs(Math.sin(l * 20)) : 0; s.armL = l > 0 ? -.5 : .9; }
      if (o.akt === "lampe") { s.led = l <= 0 ? 0 : l < .5 ? (Math.floor(l * 14) % 2 ? .25 : 1) : 1; s.armL = s.armR = l > .5 ? -.8 : .9; s.blick = 0; s.blickY = l > 0 && l < .5 ? 1 : 0; }
      roboter(pos * c, m.boden, m.r, s); if (o.akt === "sagen" && l > 0) blase((pos - (schmal ? 1.1 : 1.6)) * c, m.boden - m.r * .72, c * (schmal ? .8 : 1), Math.min(1, weich(cl(l / .22)) * 1.06), "56");
      if (sp) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .93 * o.zart; x.drawImage(tinte, 0, 0); x.restore(); }
      const licht = x.createLinearGradient(0, 0, W, H); licht.addColorStop(0, "rgba(255,250,232,.42)"); licht.addColorStop(.55, "rgba(255,255,255,0)"); licht.addColorStop(1, "rgba(40,60,110,.09)"); x.fillStyle = licht; x.fillRect(0, 0, W, H);
      const g = weich(o.geht); if (g < 1) stift(spitze[0] + (o.teil >= 1 ? c * .3 : 0) + g * W * .25, spitze[1] + g * (H - spitze[1] + c * 6), Math.max(15, Math.min(34, c * .5)), schmal);
    }
  };
}
