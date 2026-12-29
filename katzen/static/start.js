/* Startseite: Das Bild wächst mit dem Kätzchen, darunter die Waage. Danach Liste und Warteliste. */
(() => {
  "use strict";
  const { L, W, el } = R, $ = s => document.querySelector(s), buehne = $(".buehne"), rahmen = $(".rahmen"), bilder = [...rahmen.querySelectorAll("img")], tafeln = [...document.querySelectorAll(".tafel")];
  const gramm = $(".gramm"), woche = $(".woche"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const G = [95, 172, 255, 345, 450, 560, 690, 830, 980, 1130, 1290, 1440, 1590];
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = t => t * t * (3 - 2 * t), misch = (a, b, t) => a + (b - a) * t;
  let raf = 0, p = 0, letzte = 0, akt = 0;
  /* Vier Halte: Scrollstück 0..3, dazwischen blendet das nächste Bild über */
  function malen(ts) {
    const dt = Math.min(60, letzte ? ts - letzte : 16); letzte = ts;
    const soll = ruhig.matches ? 0 : klemm(-buehne.getBoundingClientRect().top / (buehne.offsetHeight - innerHeight)) * 3;
    p += (soll - p) * (1 - Math.exp(-dt / 80)); if (Math.abs(soll - p) < .001) p = soll;
    const i = Math.min(2, Math.floor(p)), q = p >= 3 ? 3 : i + weich(klemm((p - i - .22) / .56)), w = q * 4;
    const da = j => j === 0 ? 1 : weich(klemm((q - j + .62) / .3));
    bilder.forEach((im, j) => { im.style.opacity = j < 3 && da(j + 1) === 1 ? 0 : da(j); im.style.transform = `scale(${1 + Math.abs(j - q) * .05})`; });
    const g = Math.min(11, Math.floor(w)); gramm.textContent = R.gewicht(misch(G[g], G[g + 1], w - g));
    woche.textContent = w < .15 ? L("Tag 1", "День 1") : L(`Woche ${Math.max(1, Math.round(w))}`, `${Math.max(1, Math.round(w))}-я неделя`);
    const n = Math.round(q); if (n !== akt) { akt = n; tafeln.forEach((t, j) => { t.classList.toggle("an", j === n); t.inert = j !== n; }); }
    raf = p !== soll ? requestAnimationFrame(malen) : 0; if (!raf) letzte = 0;
  }
  const bitte = () => { if (!raf) raf = requestAnimationFrame(malen); };
  buehne.classList.toggle("fest", ruhig.matches); ruhig.addEventListener("change", () => { buehne.classList.toggle("fest", ruhig.matches); bitte(); });
  tafeln.forEach((t, j) => { t.inert = j > 0; });
  addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); bitte();
})();
