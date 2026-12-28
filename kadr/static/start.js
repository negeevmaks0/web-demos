/* Startseite: Sucher. Beim Scrollen stellt die Kamera scharf, blitzt, und das Foto wird zum Abzug im Album. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), buehne = $(".buehne"), halt = $(".klebt"), teile = [...document.querySelectorAll(".bildteil")], tafeln = [...document.querySelectorAll(".tafel")], sucher = $(".sucher"), blitz = $(".blitz"), verlauf = $(".verlauf"), leer = $(".leer-p");
  const N = teile.length, cl = v => v < 0 ? 0 : v > 1 ? 1 : v, weich = v => v * v * (3 - 2 * v), ramp = (a, b, p) => weich(cl((p - a) / (b - a))), mix = (a, b, f) => a + (b - a) * f;
  const DREH = [-3.2, 2.1, -1.4, 2.8, -2.2, 1.6]; let W = 0, H = 0, P = 0, raf = 0, last = 0, start = B.ruhig ? 1 : 0, fest = false;
  /* Plätze im Album: breit 3x2 rechts vom Text, schmal 2x3 über dem Text */
  function platz(i) {
    const schmal = W < 820, sp = schmal ? 2 : 3, ze = schmal ? 3 : 2, x0 = schmal ? W * .06 : W * .35, y0 = H * (schmal ? .035 : .06), bw = W * (schmal ? .88 : .62), bh = schmal ? tafeln[N].offsetTop - y0 - 14 : H * .88, zw = bw / sp, zh = bh / ze;
    const w = Math.min(zw * .92, zh * .84 * 1.26), h = w / 1.26; return { x: x0 + zw * (i % sp) + (zw - w) / 2, y: y0 + zh * Math.floor(i / sp) + (zh - h) / 2 + (i % sp === 1 ? H * .016 : 0), w, h };
  }
  function legen(e, r, dreh, rand) { Object.assign(e.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", transform: `rotate(${dreh}deg)`, padding: rand + "px" }); }
  function malen() {
    const n = P * (N + .62), i = Math.min(N, Math.floor(n)), q = n - i, voll = { x: 0, y: 0, w: W, h: H };
    teile.forEach((t, j) => {
      const s = platz(j), rand = Math.max(5, s.w * .035), da = j < i || j === i && i < N; t.style.visibility = da ? "visible" : "hidden"; if (!da) return;
      const e = j < i ? 1 : ramp(.74, .97, q), rein = j === i && j ? ramp(0, .1, q) : 1, scharf = j < i ? 1 : j ? ramp(.1, .36, q) : start;
      legen(t, { x: mix(0, s.x, e), y: mix(0, s.y, e), w: mix(W, s.w, e), h: mix(H, s.h, e) }, DREH[j] * e, rand * Math.min(1, e * 4)); t.style.opacity = rein; t.style.zIndex = j === i ? 3 : 2; t.classList.toggle("flach", e === 0);
      const [im, un] = t.children, fx = +t.dataset.fx, fy = +t.dataset.fy, b = t.clientWidth, h = t.clientHeight, k = Math.max(b / im.naturalWidth || 0, h / im.naturalHeight || 0), bw = im.naturalWidth * k, bh = im.naturalHeight * k, ox = bw - b > 1 ? cl((fx * bw - b / 2) / (bw - b)) : .5, oy = bh - h > 1 ? cl((fy * bh - h / 2) / (bh - h)) : .5;
      if (bw) im.style.objectPosition = un.style.objectPosition = `${ox * 100}% ${oy * 100}%`; un.style.opacity = 1 - scharf; un.style.visibility = scharf === 1 ? "hidden" : "visible";
      if (j === i) {
        /* Rahmen des Suchers zieht sich um die Gesichter zusammen */
        const gx = (b - bw) * ox + fx * bw, gy = (h - bh) * oy + fy * bh, g = Math.min(W * .62, H * .52), f = scharf, sw = mix(W * .9, g * 1.06, f), sh = mix(H * .86, g * .8, f), sx = mix(W / 2, gx, f), sy = mix(H / 2, gy, f);
        Object.assign(sucher.style, { left: sx - sw / 2 + "px", top: sy - sh / 2 + "px", width: sw + "px", height: sh + "px", opacity: rein * (1 - ramp(.64, .7, q)) }); sucher.classList.toggle("scharf", f > .97);
      }
    });
    const zeig = i < N ? 1 - ramp(.68, .74, q) : 0; verlauf.style.opacity = i < N ? zeig * (i ? ramp(0, .1, q) : 1) : 0; if (i === N) sucher.style.opacity = 0;
    blitz.style.opacity = i < N ? .92 * ramp(.67, .7, q) * (1 - ramp(.71, .8, q)) : 0; Object.assign(leer.style, { opacity: i === N ? ramp(0, .2, q) : i === N - 1 ? ramp(.8, 1, q) : 0 }); { const s = platz(N); legen(leer, s, DREH[N], 0); }
    verlauf.classList.toggle('links', i > 2); const an = i === N ? N : (i === 0 || q > .2) && q < .66 ? i : -1; tafeln.forEach((t, j) => t.classList.toggle("an", j === an));
  }
  const soll = () => fest ? 0 : cl((68 - buehne.getBoundingClientRect().top) / (buehne.offsetHeight - halt.offsetHeight));
  function schritt(ts) {
    const dt = Math.min(120, last ? ts - last : 16), d = soll() - P; last = ts; let mehr = false;
    if (start < 1) { start = Math.min(1, start + dt / 1300); mehr = true; }
    if (Math.abs(d) > .0002) { P += d * (1 - Math.exp(-dt / 80)); mehr = true; } else P += d;
    malen(); raf = mehr ? requestAnimationFrame(schritt) : 0; if (!mehr) last = 0;
  }
  const los = () => { if (!raf) raf = requestAnimationFrame(schritt); };
  function messen() { fest = B.ruhig || innerHeight < 520; buehne.classList.toggle("fest", fest); W = halt.clientWidth; H = halt.clientHeight; P = soll(); los(); }
  new ResizeObserver(messen).observe(halt); teile.forEach(t => t.firstChild.addEventListener("load", los)); addEventListener("scroll", los, { passive: true }); messen();
  tafeln.forEach((t, i) => t.addEventListener("focusin", () => { if (!t.classList.contains("an") && !fest) scrollTo({ top: buehne.offsetTop - 68 + (buehne.offsetHeight - halt.offsetHeight) * (i + .45) / (N + .62), behavior: "instant" }); }));
  /* Licht heute, nach dem Sonnenuntergang schon für morgen */
  const jetzt = new Date(), min = jetzt.getHours() * 60 + jetzt.getMinutes(), heute = SEITE.sonne(B.today()).unter > min + 60, s = SEITE.sonne(heute ? B.today() : B.plus(B.today(), 1)), u = $("[data-heute]"), { el } = B;
  if (!heute) $(".licht-k h2").textContent = "Самый красивый свет завтра"; u.append(el("b", null, `${SEITE.uhr(s.unter - 60)}`), el("span", null, `до заката в ${SEITE.uhr(s.unter)}`));
})();
