/* Startseite: Schnee von oben. Jeder Abdruck wird beim Scrollen aus dem Bild mit Spuren in das leere Feld übertragen. */
(() => {
  "use strict";
  const buehne = document.querySelector(".buehne"), halt = buehne.querySelector(".klebt"), cv = buehne.querySelector("canvas"), cx = cv.getContext("2d"), tafeln = [...buehne.querySelectorAll(".tafel")], N = tafeln.length, SZ = N - 1 + .7;
  const BW = 2800, BH = 1750, R = 64, S = B.D.spuren, D = B.D.schnee, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ramp = (a, b, p) => { const v = cl((p - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, f) => a + (b - a) * f;
  let feld = null, stempel = [], P = 0, raf = 0, last = 0, fest = false, W = 0, H = 0, dpr = 1;
  const lade = q => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = q; });
  /* Wann ein Schritt erscheint: Gruppe 0 ist da, 1 und 2 in Szene zwei, 3 in Szene drei, 4 in Szene vier */
  const zeit = (() => { const G = [[], [], [], [], []]; S.forEach((s, i) => G[s[2]].push(i)); const t = new Array(S.length).fill(-1); const lege = (l, a, b) => l.forEach((i, n) => { t[i] = a + (b - a) * n / Math.max(1, l.length - 1); }); lege(G[2], .72, .78); lege(G[1], .8, 1.34); lege([...G[3]].sort((a, b) => S[a][0] - S[b][0]), 1.72, 2.5); lege(G[4], 2.66, 3.5); return t; })();
  function schneiden(leer, spur) {
    const f = leer.naturalWidth / BW, r = Math.round(R * f); feld = document.createElement("canvas"); feld.width = leer.naturalWidth; feld.height = leer.naturalHeight; const g = feld.getContext("2d"); g.drawImage(leer, 0, 0);
    stempel = S.map(([x, y]) => { const c = document.createElement("canvas"); c.width = c.height = 2 * r; const k = c.getContext("2d"), v = k.createRadialGradient(r, r, r * .84, r, r, r); k.drawImage(spur, x * f - r, y * f - r, 2 * r, 2 * r, 0, 0, 2 * r, 2 * r); v.addColorStop(0, "#000"); v.addColorStop(1, "#0000"); k.globalCompositeOperation = "destination-in"; k.fillStyle = v; k.fillRect(0, 0, 2 * r, 2 * r); return c; });
    S.forEach((s, i) => { if (s[2] === 0) g.drawImage(stempel[i], s[0] * f - r, s[1] * f - r); });
  }
  /* Ausschnitt je Szene: Bildpunkt (x, y) liegt bei (ax, ay) des Fensters */
  function kamera(i) {
    if (W < 900) { const k = Math.max(H / BH * 1.28, W / 900); return [{ x: 1570, y: 790, ax: .5, ay: .31, k }, { x: 1600, y: 1310, ax: .5, ay: .31, k }, { x: 1930, y: 1190, ax: .5, ay: .31, k }, { x: 2330, y: 840, ax: .5, ay: .36, k }][i]; }
    const k = Math.max(W / BW, H / BH); return [{ x: 1570, y: 800, ax: .68, ay: .5, k: k * 1.2 }, { x: 1640, y: 1010, ax: .7, ay: .5, k: k * 1.42 }, { x: 1800, y: 1080, ax: .745, ay: .55, k: k * 1.32 }, { x: 2000, y: 720, ax: .745, ay: .5, k: k * 1.06 }][i];
  }
  function malen() {
    if (!feld) return; const n = fest ? 0 : P * SZ, i = Math.min(N - 1, Math.floor(n)), q = n - i, f = i < N - 1 ? ramp(.62, 1, q) : 0, a = kamera(i), b = kamera(Math.min(N - 1, i + 1)), m = s => mix(a[s], b[s], f), k = m("k");
    const x0 = Math.max(W - BW * k, Math.min(0, m("ax") * W - m("x") * k)), y0 = Math.max(W < 900 ? -1e5 : H - BH * k, Math.min(0, m("ay") * H - m("y") * k));
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.fillStyle = "#f1f5fb"; cx.fillRect(0, 0, W, H); cx.drawImage(feld, x0, y0, BW * k, BH * k);
    S.forEach((s, j) => { if (s[2] === 0) return; const d = cl((n - zeit[j]) / .07); if (d > 0) { cx.globalAlpha = d; cx.drawImage(stempel[j], x0 + (s[0] - R) * k, y0 + (s[1] - R) * k, 2 * R * k, 2 * R * k); } });
    const an = i === N - 1 ? N - 1 : q < .7 ? i : -1; tafeln.forEach((t, j) => t.classList.toggle("an", j === an));
  }
  const soll = () => fest ? 0 : cl((68 - buehne.getBoundingClientRect().top) / (buehne.offsetHeight - halt.offsetHeight));
  function schritt(ts) { const dt = Math.min(120, last ? ts - last : 16), d = soll() - P; last = ts; const mehr = Math.abs(d) > .0002; P += mehr ? d * (1 - Math.exp(-dt / 85)) : d; malen(); raf = mehr ? requestAnimationFrame(schritt) : 0; if (!mehr) last = 0; }
  const los = () => { if (!raf) raf = requestAnimationFrame(schritt); };
  function messen() { fest = B.ruhig || innerHeight < 480; buehne.classList.toggle("fest", fest); dpr = Math.min(2, devicePixelRatio || 1); W = halt.clientWidth; H = halt.clientHeight; cv.width = W * dpr; cv.height = H * dpr; P = soll(); malen(); }
  new ResizeObserver(messen).observe(halt); addEventListener("scroll", los, { passive: true });
  const gross = Math.max(innerWidth, innerHeight * .8) * Math.min(2, devicePixelRatio || 1) > 1300 ? "" : "-m";
  Promise.all([lade(D["leer" + gross]), lade(D["spur" + gross])]).then(([a, b]) => { schneiden(a, b); malen(); cv.dataset.fertig = "1"; }).catch(() => { /* Hintergrundbild bleibt stehen */ });
  tafeln.forEach((t, i) => t.addEventListener("focusin", () => { if (!t.classList.contains("an") && !fest) scrollTo({ top: buehne.offsetTop - 68 + (buehne.offsetHeight - halt.offsetHeight) * (i + .4) / SZ, behavior: "instant" }); }));
})();
