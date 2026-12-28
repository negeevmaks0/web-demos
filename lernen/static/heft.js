/* Das Heft: Papier mit Lineatur, ein Wort aus Strichen und der Stift, der es schreibt.
   heft(cv) -> male({wort, teil 0..1, wackeln 0..1, seite: Verschiebung in Zeilen, zart 0..1}) */
function heft(cv) {
  "use strict";
  const x = cv.getContext("2d"), tinte = document.createElement("canvas"), t = tinte.getContext("2d"), NS = "http://www.w3.org/2000/svg";
  let W = 0, H = 0, D = 1, papier = null, korn = null; const worte = new Map();
  /* Punkte eines Wortes, einmal berechnet */
  function punkte(wort) {
    if (worte.has(wort)) return worte.get(wort);
    const aus = []; let lang = 0;
    for (const s of SCHRIFT.striche(wort)) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", s.d); const n = p.getTotalLength(), l = []; for (let i = 0, k = Math.max(1, Math.ceil(n / 2.4)); i <= k; i++) { const q = p.getPointAtLength(n * i / k); l.push([q.x + s.x, q.y]); } aus.push({ l, von: lang, n: Math.max(n, 6) }); lang += Math.max(n, 6) + 14; }
    const w = { aus, lang, breit: SCHRIFT.breite(wort) }; worte.set(wort, w); return w;
  }
  /* Unsicher heißt: die Hand zittert, rutscht von der Zeile und macht die Buchstaben verschieden groß */
  const welle = (a, b) => Math.sin(a * .083 + b) * .5 + Math.sin(a * .031 + b * 2.3) * .8 + Math.sin(a * .19 + b * 1.7) * .22;
  const krumm = ([a, b], i, g) => { const s = 1 + .2 * g * Math.sin(a * .037 + 1.2); return [a + welle(b * 1.4 + i * 61, 1.3) * 6.2 * g, b * s + welle(a + i * 23, 4.1) * 6.8 * g + (Math.sin(a * .021 + .7) * 11 - 5) * g]; };
  function rauschen(n, a, b) { const c = document.createElement("canvas"); c.width = c.height = n; const k = c.getContext("2d"), d = k.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = a; d.data[i + 3] = v * v * b; } k.putImageData(d, 0, 0); return c; }
  function groesse() {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (w === W && h === H && d === D) return false;
    W = w; H = h; D = d; cv.width = tinte.width = Math.round(w * d); cv.height = tinte.height = Math.round(h * d);
    papier = papier || rauschen(220, 70, 26); korn = korn || rauschen(180, 0, 165); return true;
  }
  function zeilen(u, grund, dy) {
    const hoch = 210 * u; let y = grund + dy; while (y > -hoch) y -= hoch;
    for (; y < H + hoch * 1.5; y += hoch) {
      x.fillStyle = "#dce8f6"; x.fillRect(0, y - 50 * u, W, 50 * u);
      x.fillStyle = "#9dbbdf"; for (const z of [-100, -50, 0, 50]) x.fillRect(0, Math.round((y + z * u) * D) / D, W, z === 0 ? 2 : 1);
    }
  }
  function stift(px, py, u, zart) {
    /* Sechskantstift: drei sichtbare Flächen, Holzkegel mit Bogenkante, Mine, weicher Schatten auf dem Papier */
    const b = Math.max(15, Math.min(34, u * 17)), lang = Math.hypot(W, H), kegel = b * 2.5; x.save(); x.globalAlpha = zart; x.translate(px, py);
    const winkel = W < 700 ? -1.12 : -.86;
    x.save(); x.rotate(winkel + .16); x.filter = `blur(${b * .5}px)`; x.fillStyle = "rgba(28,38,70,.26)"; x.beginPath(); x.moveTo(2, 0); x.lineTo(kegel, -b * .5); x.lineTo(lang, -b * .5); x.lineTo(lang, b * .7); x.lineTo(kegel, b * .6); x.fill(); x.restore();
    x.rotate(winkel);
    const lack = [["#f7cf4a", "#ffe07a"], ["#eeb823", "#f3c434"], ["#c98a10", "#d99a1a"]], hoehe = [[-.5, -.2], [-.2, .24], [.24, .5]];
    hoehe.forEach(([a, e], i) => { const g = x.createLinearGradient(0, a * b, 0, e * b); g.addColorStop(0, lack[i][0]); g.addColorStop(1, lack[i][1]); x.fillStyle = g; x.fillRect(kegel * .86, a * b, lang, (e - a) * b + .4); });
    x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(kegel, -b * .36, lang, b * .045);
    const holz = x.createLinearGradient(0, -b / 2, 0, b / 2); holz.addColorStop(0, "#f3d9ae"); holz.addColorStop(.45, "#e6c08a"); holz.addColorStop(1, "#b98a52"); x.fillStyle = holz;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(kegel * .9, -b / 2); hoehe.forEach(([a, e]) => x.quadraticCurveTo(kegel * 1.16, (a + e) / 2 * b, kegel * .9, e * b)); x.closePath(); x.fill();
    const mine = x.createLinearGradient(0, -b * .15, 0, b * .15); mine.addColorStop(0, "#6d7484"); mine.addColorStop(1, "#23283a"); x.fillStyle = mine; x.beginPath(); x.moveTo(-1, 0); x.lineTo(kegel * .27, -b * .15); x.quadraticCurveTo(kegel * .33, 0, kegel * .27, b * .15); x.closePath(); x.fill();
    x.restore();
  }
  return {
    groesse,
    male(o) {
      if (!W) groesse(); if (!W) return;
      const w = punkte(o.wort), schmal = W < 700, rand = Math.max(20, W * (schmal ? .055 : .044));
      const u = Math.min(H * (schmal ? .0026 : .0031), (W - rand * 2) * (schmal ? .97 : .8) / w.breit), u0 = Math.min(H * .0026, W * .0024), grund = H - (schmal ? 118 : 74) - 50 * Math.max(0, u0 - 1), dy = -o.seite * 210 * u0;
      x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; x.fillStyle = "#f7f8f4"; x.fillRect(0, 0, W, H);
      zeilen(u0, grund, dy % (210 * u0)); x.fillStyle = "#e08a90"; x.fillRect(rand * .55, 0, 1.5, H);
      const p = x.createPattern(papier, "repeat"); x.fillStyle = p; x.fillRect(0, 0, W, H);
      /* Wort in der Größe der Zeile, damit die Schrift auf den Linien steht */
      const k = Math.min(u, u0), dick = Math.max(3.4, k * 5.6), ziel = o.teil * w.lang; let an = false; const start = v => rand + (schmal ? 0 : Math.max(0, Math.min(W * .4, W - rand * 2 - punkte(v).breit * u0 - W * .18)));
      const ort = (v, g, ende) => { const q = punkte(v), a = q.aus, i = ende ? a.length - 1 : 0, m = Math.min(u0, Math.min(H * (schmal ? .0026 : .0031), (W - rand * 2) * (schmal ? .97 : .8) / q.breit)), [X, Y] = krumm(a[i].l[ende ? a[i].l.length - 1 : 0], i, g); return [start(v) + X * m, grund + Y * m]; }, x0 = start(o.wort);
      let spitze = ort(o.wort, o.wackeln, false);
      if (o.vorher) { const von = ort(...o.vorher, true), f = o.weg; spitze = [von[0] + (spitze[0] - von[0]) * f, von[1] + (spitze[1] - von[1]) * f - Math.sin(f * Math.PI) * 26]; }
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "source-over"; t.clearRect(0, 0, tinte.width, tinte.height); t.setTransform(D, 0, 0, D, 0, 0); t.lineCap = t.lineJoin = "round"; t.strokeStyle = "#27304d";
      w.aus.forEach((s, i) => {
        const f = Math.min(1, (ziel - s.von) / s.n); if (f <= 0) return; an = true; const n = Math.max(2, Math.ceil(s.l.length * f)), pos = s.l.slice(0, n).map(q => { const [a, b] = krumm(q, i, o.wackeln); return [x0 + a * k, grund + b * k]; });
        t.lineWidth = dick * (1 + .22 * o.wackeln * Math.sin(i * 2.1)); t.beginPath(); pos.forEach((q, j) => j ? t.lineTo(...q) : t.moveTo(...q)); t.stroke(); spitze = pos[pos.length - 1];
      });
      t.globalCompositeOperation = "destination-out"; t.fillStyle = t.createPattern(korn, "repeat"); t.setTransform(1, 0, 0, 1, 0, 0); t.fillRect(0, 0, tinte.width, tinte.height);
      const licht = x.createLinearGradient(0, 0, W, H); licht.addColorStop(0, "rgba(255,250,232,.5)"); licht.addColorStop(.55, "rgba(255,255,255,0)"); licht.addColorStop(1, "rgba(40,60,110,.10)"); x.fillStyle = licht; x.fillRect(0, 0, W, H);
      if (an) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = .93 * o.zart; x.drawImage(tinte, 0, 0); x.restore(); }
      /* Fertig: der Stift hebt ab und gibt das Wort frei */
      if (o.teil >= 1) { spitze = [spitze[0] + u0 * 20, spitze[1] - u0 * 6]; }
      stift(spitze[0], spitze[1], u0, 1);
    }
  };
}
