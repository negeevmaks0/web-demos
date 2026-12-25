/* Startseite: Das Bild wächst mit dem Kätzchen, darunter die Waage. Danach Liste und Warteliste. */
(() => {
  "use strict";
  const { L, W, el } = R, $ = s => document.querySelector(s), buehne = $(".buehne"), rahmen = $(".rahmen"), waage = $(".waage"), bilder = [...rahmen.children], tafeln = [...document.querySelectorAll(".tafel")];
  const gramm = $(".gramm"), woche = $(".woche"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const G = [95, 172, 255, 345, 450, 560, 690, 830, 980, 1130, 1290, 1440, 1590];
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = t => t * t * (3 - 2 * t), misch = (a, b, t) => a + (b - a) * t;
  let raf = 0, p = 0, letzte = 0, akt = 0;
  /* Vier Halte: Scrollstück 0..3, dazwischen wächst das Bild */
  function malen(ts) {
    const dt = Math.min(60, letzte ? ts - letzte : 16); letzte = ts;
    const soll = ruhig.matches ? 0 : klemm(-buehne.getBoundingClientRect().top / (buehne.offsetHeight - innerHeight)) * 3;
    p += (soll - p) * (1 - Math.exp(-dt / 80)); if (Math.abs(soll - p) < .001) p = soll;
    const i = Math.min(2, Math.floor(p)), q = p >= 3 ? 3 : i + weich(klemm((p - i - .22) / .56)), w = q * 4;
    const B = innerWidth, H = innerHeight, schmal = B < 900, kopf = 72;
    /* klein: Handfläche. Danach wächst die Kante mit, am Ende füllt das Bild den Schirm */
    const k = misch(schmal ? .3 : .34, schmal ? .46 : .74, klemm(q / 2)) * H, voll = weich(klemm(q - 2));
    const b0 = Math.min(k * misch(1, schmal ? 1 : 1.25, klemm(q - 1)), B * (schmal ? .88 : .46)), boden = H * (schmal ? .87 : .86);
    const mitte = schmal ? B / 2 : B * .72, ziel = schmal ? [0, H * .44, B, H * .56] : [0, 0, B, H];
    const von = [mitte - b0 / 2, boden - k, b0, k], r = von.map((v, j) => misch(v, ziel[j], voll));
    rahmen.style.transform = `translate(${r[0]}px,${r[1]}px)`; rahmen.style.width = r[2] + "px"; rahmen.style.height = r[3] + "px"; rahmen.style.borderRadius = `${misch(24, 0, voll)}px`;
    bilder.forEach((im, j) => { im.style.opacity = j === 0 ? 1 : weich(klemm((q - j + .56) / .2)); im.style.transform = `scale(${1 + Math.max(0, j - q) * .12})`; });
    waage.style.width = Math.max(Math.min(420, B * .72), b0 * 1.05) + "px"; waage.style.transform = `translate(${mitte}px,${boden}px) translateX(-50%)`; waage.style.opacity = 1 - klemm(voll * 3);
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
