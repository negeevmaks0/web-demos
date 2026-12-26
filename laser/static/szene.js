/* Startszene: 56 gerechnete Bilder, das Scrollen blättert durch. Im Speicher liegen nur die Bilder rund um die aktuelle Stelle. */
(() => {
  const N = 56, WEIT = 9, cv = document.getElementById("haut"), cx = cv.getContext("2d", { alpha: false }), story = document.getElementById("story");
  const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches, spar = navigator.connection && navigator.connection.saveData;
  const intro = document.querySelector(".intro"), szenen = [...document.querySelectorAll(".szene>div")];
  const ZEIGE = [[.09, .16, .30, .36], [.40, .47, .62, .68], [.76, .84, 2, 3]];
  const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  let art = "", roh = [], bild = new Map(), wartet = new Set(), P = 0, raf = 0, zuletzt = 0, pin = false, lauf = 0, gemalt = "";
  const glatt = (a, b) => { const v = c01((P - a) / (b - a)); return v * v * (3 - 2 * v); };
  const adresse = i => `static/szene-${art}-${String(i).padStart(2, "0")}.webp`;

  /* Erst grob, dann fein: so läuft die Szene schon, während der Rest noch lädt */
  function reihe() { const r = [0], da = new Set(r); for (let s = 32; s >= 1; s >>= 1) for (let i = 0; i < N; i += s) if (!da.has(i)) { da.add(i); r.push(i); } if (!da.has(N - 1)) r.splice(1, 0, N - 1); return r; }
  function laden() {
    const neu = innerWidth / innerHeight < .85 ? "h" : "q"; if (neu === art) return;
    art = neu; roh = []; bild.forEach(b => b.close()); bild.clear(); wartet.clear(); gemalt = ""; const id = ++lauf, offen = reihe();
    /* Als <img> laden: die Seite erlaubt keine anderen Abrufe (CSP) */
    const eins = () => {
      if (!offen.length || id !== lauf) return; const i = offen.shift(), m = new Image();
      m.onload = () => { if (id !== lauf) return; roh[i] = m; if (i === 0 || Math.abs(i - P * (N - 1)) <= WEIT) hole(i); eins(); }; m.onerror = eins; m.src = adresse(i);
    };
    for (let k = 0; k < 5; k++) eins();
  }
  async function hole(i) {
    if (bild.has(i) || wartet.has(i) || !roh[i]) return; const id = lauf; wartet.add(i);
    try { const b = await createImageBitmap(roh[i]); if (id !== lauf) return b.close(); bild.set(i, b); gemalt = ""; kick(); } catch (e) { roh[i] = null; } finally { if (id === lauf) wartet.delete(i); }
  }
  function nah(x) { let best = -1; for (const i of bild.keys()) if (best < 0 || Math.abs(i - x) < Math.abs(best - x)) best = i; return best; }
  function male() {
    const x = P * (N - 1), a = Math.floor(x), b = Math.min(N - 1, a + 1);
    for (let i = Math.max(0, a - WEIT + 3); i <= Math.min(N - 1, a + WEIT); i++) hole(i);
    for (const [i, m] of bild) if (Math.abs(i - x) > WEIT + 4) { m.close(); bild.delete(i); }
    const erst = bild.has(a) ? a : nah(x); if (erst < 0) return; const t = bild.has(a) && bild.has(b) ? x - a : 0;
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d), merk = [erst, t.toFixed(2), W, H].join(); if (merk === gemalt || !W) return; gemalt = merk;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const setze = m => { const s = Math.max(W / m.width, H / m.height), w = m.width * s, h = m.height * s; cx.drawImage(m, (W - w) * (art === "q" ? .72 : .5), (H - h) * .5, w, h); };
    cx.imageSmoothingQuality = "high"; cx.globalAlpha = 1; setze(bild.get(erst)); if (t > .02) { cx.globalAlpha = t; setze(bild.get(b)); cx.globalAlpha = 1; }
    cv.classList.add("da");
  }
  function stelle(el, o, y) { el.style.opacity = o; el.style.transform = `translateY(${y}px)`; el.style.visibility = o < .02 ? "hidden" : "visible"; }
  function texte() {
    if (!pin) return; const o = 1 - glatt(.03, .09); stelle(intro, o, (o - 1) * 60);
    szenen.forEach((el, i) => { const [a, b, c, d] = ZEIGE[i], rein = glatt(a, b), raus = glatt(c, d); stelle(el, rein * (1 - raus), (1 - rein) * 50 - raus * 50); });
  }
  /* Ziel ist immer ein ganzes Bild: im Stand scharf, nur in der Bewegung überblendet */
  const soll = () => pin ? Math.round(c01(-story.getBoundingClientRect().top / (story.offsetHeight - innerHeight)) * (N - 1)) / (N - 1) : 0;
  function schritt(t) {
    const dt = Math.min(200, zuletzt ? t - zuletzt : 16), d = soll() - P; zuletzt = t; raf = 0;
    if (Math.abs(d) > .0004) { P += d * (1 - Math.exp(-dt / 90)); kick(); } else { P += d; zuletzt = 0; }
    if (story.getBoundingClientRect().bottom > 0) male(); texte(); leiste();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(schritt); }
  function leiste() { document.body.classList.toggle("vorbei", story.getBoundingClientRect().bottom < innerHeight * .5); }
  function neu() {
    pin = !ruhig && !spar && innerHeight >= 480; document.documentElement.classList.toggle("pin", pin);
    if (!pin) { P = 0; [intro, ...szenen].forEach(e => e.removeAttribute("style")); leiste(); return; }
    laden(); gemalt = ""; kick();
  }
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", neu); neu();
})();
