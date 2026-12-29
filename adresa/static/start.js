/* Startseite: Fassade bei Nacht. Beim Scrollen gehen die Fenster aus, bis eines übrig ist. */
(() => {
  "use strict";
  const buehne = document.querySelector(".buehne"), halt = buehne.querySelector(".klebt"), cv = buehne.querySelector("canvas"), cx = cv.getContext("2d"), tafeln = [...buehne.querySelectorAll(".tafel")], N = tafeln.length, SZ = N - 1 + .7, F = B.D.haus, Z = F.z;
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ramp = (a, b, p) => { const v = cl((p - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, f) => a + (b - a) * f;
  let nacht, licht, nah = null, P = 0, raf = 0, last = 0, fest = false, W = 0, H = 0, dpr = 1;
  const lade = q => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = q; });
  /* Wann geht welches Fenster aus? Feste Mischung, das Ziel bleibt an */
  const misch = Z.map((_, i) => (i * 37 + 11) % Z.length / Z.length), aus = Z.map((_, i) => i === F.ziel ? 9 : misch[i] < .16 ? 1.75 + misch[i] * 3.4 : .55 + misch[i] * .85);
  const zx = Z[F.ziel][0] + Z[F.ziel][2] / 2, zy = Z[F.ziel][1] + 55;
  function kamera(i) {
    if (W < 900) { const k = Math.max(H * .66 / F.h, W / 1150) * 1.05; return [{ ax: .5, ay: .3, k, x: 1500, y: 640 }, { ax: .5, ay: .3, k, x: 1580, y: 620 }, { ax: .5, ay: .32, k: k * 1.25, x: 1700, y: 580 }, { ax: .5, ay: .34, k: Math.max(W * .62 / Z[F.ziel][2], k * 1.6), x: zx, y: zy }][i]; }
    const k = Math.max(W / F.b, H / F.h); return [{ ax: .5, ay: .5, k: k * 1.02, x: F.b / 2, y: F.h * .46 }, { ax: .5, ay: .5, k: k * 1.08, x: F.b * .53, y: F.h * .44 }, { ax: .66, ay: .48, k: k * 1.35, x: zx, y: zy + 60 }, { ax: .7, ay: .47, k: Math.min(W * .3 / Z[F.ziel][2], k * 2.9), x: zx, y: zy }][i];
  }
  function malen() {
    if (!licht) return; const n = fest ? 0 : P * SZ, i = Math.min(N - 1, Math.floor(n)), q = n - i, f = i < N - 1 ? ramp(.6, 1, q) : 0, a = kamera(i), b = kamera(Math.min(N - 1, i + 1)), m = s => mix(a[s], b[s], f), k = m("k");
    const x0 = Math.max(W - F.b * k, Math.min(0, m("ax") * W - m("x") * k)), y0 = Math.max(W < 900 ? -1e5 : H - F.h * k, Math.min(0, m("ay") * H - m("y") * k)), s = nacht.naturalWidth / F.b;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.fillStyle = "#0e1022"; cx.fillRect(0, 0, W, H); cx.drawImage(nacht, x0, y0, F.b * k, F.h * k);
    const scharf = nah && k * dpr > s * 1.15, [nx, ny, nw, nh] = F.nah; if (scharf) cx.drawImage(nah[0], x0 + nx * k, y0 + ny * k, nw * k, nh * k);
    Z.forEach(([x, y, w, h], j) => {
      const d = 1 - cl((n - aus[j]) / .1); if (d <= 0) return;
      /* Auf dem Rechner bleibt es hinter der Schrift dunkel */
      const px = x0 + x * k, py = y0 + y * k; if (W >= 900 && px < W * .47 && py > H * .16 && py < H * .84) return; if (px > W || py > H || px + w * k < 0) return;
      const X = x - 36, Y = y - 36, BW = w + 72, BH = Math.min(h, 125) + 78; cx.globalAlpha = d;
      if (scharf && X >= nx && Y >= ny && X + BW <= nx + nw && Y + BH <= ny + nh) { const g = nah[1].naturalWidth / nw; cx.drawImage(nah[1], (X - nx) * g, (Y - ny) * g, BW * g, BH * g, x0 + X * k, y0 + Y * k, BW * k, BH * k); }
      else { const sx = Math.max(0, X), sy = Math.max(0, Y); cx.drawImage(licht, sx * s, sy * s, (X + BW - sx) * s, (Y + BH - sy) * s, x0 + sx * k, y0 + sy * k, (X + BW - sx) * k, (Y + BH - sy) * k); }
    });
    cx.globalAlpha = 1; const an = i === N - 1 ? N - 1 : q < .7 ? i : -1; tafeln.forEach((t, j) => t.classList.toggle("an", j === an));
  }
  const soll = () => fest ? 0 : cl((68 - buehne.getBoundingClientRect().top) / (buehne.offsetHeight - halt.offsetHeight));
  function schritt(ts) { const dt = Math.min(120, last ? ts - last : 16), d = soll() - P; last = ts; const mehr = Math.abs(d) > .0002; P += mehr ? d * (1 - Math.exp(-dt / 85)) : d; malen(); raf = mehr ? requestAnimationFrame(schritt) : 0; if (!mehr) last = 0; }
  const los = () => { if (!raf) raf = requestAnimationFrame(schritt); };
  function messen() { fest = B.ruhig || innerHeight < 480; buehne.classList.toggle("fest", fest); dpr = Math.min(2, devicePixelRatio || 1); W = halt.clientWidth; H = halt.clientHeight; cv.width = W * dpr; cv.height = H * dpr; P = soll(); malen(); }
  new ResizeObserver(messen).observe(halt); addEventListener("scroll", los, { passive: true });
  const g = Math.max(innerWidth, innerHeight) * Math.min(2, devicePixelRatio || 1) > 1700 ? "" : "-m", st = B.D.st;
  Promise.all([lade(`${st}haus-nacht${g}.webp`), lade(`${st}haus-licht${g}.webp`)]).then(([a, b]) => { nacht = a; licht = b; malen(); cv.dataset.fertig = "1"; return Promise.all([lade(st + "haus-nah-nacht.webp"), lade(st + "haus-nah-licht.webp")]); }).then(x => { nah = x; malen(); }).catch(() => { /* Hintergrundbild bleibt stehen */ });
  tafeln.forEach((t, i) => t.addEventListener("focusin", () => { if (!t.classList.contains("an") && !fest) scrollTo({ top: buehne.offsetTop - 68 + (buehne.offsetHeight - halt.offsetHeight) * (i + .4) / SZ, behavior: "instant" }); }));
})();
