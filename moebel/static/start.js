/* Startseite: Der leere Raum richtet sich beim Scrollen ein. Sofa von rechts, Regal an die Wand, Tisch von oben. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), buehne = $(".buehne"), szene = $(".szene"), raum = $(".raum"), tafeln = [...document.querySelectorAll(".tafel")], letzte = tafeln.length - 1;
  const E = Object.fromEntries(["sofa", "regal", "teppich", "tisch"].map(n => [n, $(".e-" + n)])), S = Object.fromEntries(["sofa", "regal", "tisch"].map(n => [n, $(".s-" + n)]));
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), niedrig = matchMedia("(max-height: 460px)"), schmal = matchMedia("(max-width: 820px)"), NR = { sofa: 1, regal: 2, tisch: 3 }, BLICK = [.42, .66, .2, .53, .46];
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), aus = t => 1 - (1 - t) ** 3, weich = t => t * t * (3 - 2 * t), teil = (p, von, bis) => klemm((p - von) / (bis - von));
  let raf = 0, p = 0, zeit = 0, akt = 0;
  function stelle(p) {
    const W = szene.clientWidth, H = szene.clientHeight, w = Math.max(W, H * 1.5), h = w / 1.5, i = Math.min(letzte - 1, Math.floor(p)), q = weich(klemm((p - i - .15) / .7));
    const blick = BLICK[i] + (BLICK[i + 1] - BLICK[i]) * q;
    raum.style.width = w + "px"; raum.style.height = h + "px";
    raum.style.transform = `translate3d(${klemm(W / 2 - blick * w, W - w, 0)}px,${(H - h) * .72}px,0)`;
    const so = aus(teil(p, .3, .95)), re = aus(teil(p, 1.3, 1.85)), ti = aus(teil(p, 2.3, 2.85));
    E.teppich.style.opacity = weich(teil(p, .15, .5));
    E.sofa.style.transform = `translate3d(${(1 - so) * 74}%,0,0)`; E.sofa.style.opacity = so > 0 ? 1 : 0;
    E.regal.style.transform = `translate3d(0,${(1 - re) * -7}%,0)`; E.regal.style.opacity = klemm(re * 1.6);
    E.tisch.style.transform = `translate3d(0,${(1 - ti) * -26}%,0)`; E.tisch.style.opacity = klemm(ti * 2);
    for (const [n, v] of [["sofa", so], ["regal", re], ["tisch", ti]]) { const da = v > .97 && (!schmal.matches || NR[n] === Math.round(p)); S[n].classList.toggle("an", da); S[n].inert = !da; }
  }
  function malen(ts) {
    const dt = Math.min(60, zeit ? ts - zeit : 16); zeit = ts;
    const soll = klemm(-buehne.getBoundingClientRect().top / Math.max(1, buehne.offsetHeight - innerHeight)) * letzte;
    p += (soll - p) * (1 - Math.exp(-dt / 80)); if (Math.abs(soll - p) < .001) p = soll;
    stelle(p);
    const n = Math.round(p); if (n !== akt) { akt = n; tafeln.forEach((t, j) => { t.classList.toggle("an", j === n); t.inert = j !== n; }); }
    raf = p !== soll ? requestAnimationFrame(malen) : 0; if (!raf) zeit = 0;
  }
  const bitte = () => { if (buehne.classList.contains("fest")) stelle(letzte); else if (!raf) raf = requestAnimationFrame(malen); };
  function art() {
    const fest = ruhig.matches || niedrig.matches; buehne.classList.toggle("fest", fest); tafeln.forEach((t, j) => { t.inert = !fest && j !== akt; });
    if (fest) { cancelAnimationFrame(raf); raf = 0; } bitte();
  }
  ruhig.addEventListener("change", art); niedrig.addEventListener("change", art); addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); art();
})();
