/* Ein Gesicht, auf das Pigment gelegt wird: Foto + Masken, gezeichnet im Canvas. Koordinaten im Foto 3000 x 3970. */
(() => {
  "use strict";
  const R = B.D.masken, BG = "23,13,9", W0 = 3000, H0 = 3970, cache = {};
  const lade = n => cache[n] || (cache[n] = new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = B.D.m[n]; }));
  window.Litso = function (cv, neu) {
    const g = cv.getContext("2d"), masken = {}, faerb = {}; let foto = null, W = 0, H = 0, D = 1;
    /* Foto mit weichem Rand, damit es in den dunklen Grund übergeht */
    async function anfang(gross) {
      const i = await lade(gross ? "litso" : "litso-m"), c = document.createElement("canvas"), k = i.naturalWidth / W0; c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const rand = (x0, y0, x1, y1, a, b, w, h) => { const v = x.createLinearGradient(x0 * k, y0 * k, x1 * k, y1 * k); v.addColorStop(0, `rgba(${BG},1)`); v.addColorStop(1, `rgba(${BG},0)`); x.fillStyle = v; x.fillRect(a * k, b * k, w * k, h * k); };
      rand(0, 0, 620, 0, 0, 0, 620, H0); rand(W0, 0, W0 - 560, 0, W0 - 560, 0, 560, H0); rand(0, 0, 0, 260, 0, 0, W0, 260); rand(0, H0, 0, H0 - 900, 0, H0 - 900, W0, 900); foto = c; neu();
      await Promise.all(Object.keys(R).map(async n => { masken[n] = await lade("maske-" + n); })); neu();
    }
    function mess() { D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
    /* cam: x,y im Foto, k = CSS-Pixel je Fotopunkt, ax,ay = Stelle auf der Leinwand. lagen: [{m:[Masken], farbe, st, auf}] */
    function malen(cam, lagen, teiler) {
      g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = `rgb(${BG})`; g.fillRect(0, 0, W, H); if (!foto) return;
      const { k } = cam, x = cam.ax - cam.x * k, y = cam.ay - cam.y * k; g.imageSmoothingQuality = "high"; g.drawImage(foto, x, y, W0 * k, H0 * k);
      g.globalCompositeOperation = "multiply"; if (teiler !== undefined) { g.save(); g.beginPath(); g.rect(0, 0, teiler, H); g.clip(); }
      for (const l of lagen) for (const n of l.m) {
        const m = masken[n], r = R[n]; if (!m || l.st <= 0 || l.auf <= 0) continue;
        const f = faerb[n] || (faerb[n] = document.createElement("canvas")), key = l.farbe + (l.auf >= 1 ? 1 : l.auf.toFixed(3));
        if (f.key !== key) {
          f.key = key; f.width = r[2]; f.height = r[3]; const q = f.getContext("2d"); q.drawImage(m, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = l.farbe; q.fillRect(0, 0, r[2], r[3]);
          /* Aufdecken: Brauen und Lider von innen nach außen, Lippen von links */
          if (l.auf < 1) { const links = n.endsWith("-l"), p = l.auf * 1.25, v = q.createLinearGradient(links ? r[2] : 0, 0, links ? 0 : r[2], 0); v.addColorStop(Math.max(0, Math.min(1, p - .25)), "#000"); v.addColorStop(Math.min(1, p), "rgba(0,0,0,0)"); q.globalCompositeOperation = "destination-in"; q.fillStyle = v; q.fillRect(0, 0, r[2], r[3]); }
        }
        g.globalAlpha = Math.min(1, l.st); g.drawImage(f, x + r[0] * k, y + r[1] * k, r[2] * k, r[3] * k);
        if (l.st > 1) { g.globalAlpha = Math.min(1, l.st - 1); g.drawImage(f, x + r[0] * k, y + r[1] * k, r[2] * k, r[3] * k); }
      }
      if (teiler !== undefined) g.restore();
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    }
    mess(); return { anfang, mess, malen, get W() { return W; }, get H() { return H; }, get fertig() { return !!foto && Object.keys(masken).length === Object.keys(R).length; } };
  };
  Litso.LAGE = (zone, art) => ({ brovi: art === "pudra" ? ["pudra-l", "pudra-r"] : ["volos-l", "volos-r"], resnitsy: ["resnitsy-l", "resnitsy-r"], guby: ["guby"] })[zone];
  Litso.FARBE = { brovi: { rus: ["Светло-русый", "#9a7657"], oreh: ["Орех", "#6f4b35"], kashtan: ["Каштан", "#5a3727"], grafit: ["Графит", "#463d3b"] }, guby: { nyud: ["Нюд", "#d6938a"], persik: ["Персик", "#e08a72"], roza: ["Пыльная роза", "#c8737c"], korall: ["Коралл", "#dd6258"], yagoda: ["Ягода", "#b84a5e"], vino: ["Вино", "#94323f"] }, resnitsy: { cherny: ["Чёрный", "#1d1413"], temny: ["Тёмно-коричневый", "#4a3027"] } };
  /* Ausschnitte: Mitte und Breite im Foto */
  Litso.BLICK = { alles: [1480, 1960, 2350], brovi: [1520, 1790, 1720], resnitsy: [1100, 1850, 900], guby: [1480, 2880, 1120], glaza: [1520, 1880, 1760] };
})();
