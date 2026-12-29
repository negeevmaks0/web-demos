/* Startseite: Vier Bilder ziehen beim Scrollen vorbei, die Leine läuft mit. */
(() => {
  "use strict";
  const gang = document.querySelector(".gang"), spur = gang.querySelector(".spur"), leine = gang.querySelector(".leine"), ball = gang.querySelector(".ball"), weg = leine.querySelector("path"), felder = [...spur.querySelectorAll(".feldb")], ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, p = 0, letzte = 0, punkte = [];
  /* Die Leine wird für die echte Breite gezeichnet, damit sie nirgends verzerrt */
  function zeichnen() {
    const B = innerWidth, H = gang.querySelector(".klebt").clientHeight, G = spur.scrollWidth, schmal = B < 900, y = schmal ? [.95, .91, .96, .9, .95] : [.93, .86, .95, .85, .93];
    leine.setAttribute("viewBox", `0 0 ${G} ${H}`); leine.style.width = G + "px";
    let d = `M${-20} ${H * y[0]}`; const n = 4, s = G / n;
    for (let i = 0; i < n; i++) d += ` C${s * (i + .4)} ${H * y[i]} ${s * (i + .55)} ${H * y[i + 1]} ${s * (i + 1)} ${H * y[i + 1]}`;
    weg.setAttribute("d", d); const L = weg.getTotalLength(); punkte = Array.from({ length: 161 }, (_, i) => { const q = weg.getPointAtLength(L * i / 160); return [q.x, q.y]; });
  }
  const hoehe = x => { let i = punkte.findIndex(q => q[0] >= x); if (i < 1) i = i < 0 ? punkte.length - 1 : 1; const [a, b] = punkte[i - 1], [c, d] = punkte[i]; return b + (d - b) * Math.min(1, (x - a) / (c - a || 1)); };
  function malen(ts) {
    const dt = Math.min(60, letzte ? ts - letzte : 16); letzte = ts;
    const soll = ruhig.matches ? 0 : Math.max(0, Math.min(1, -gang.getBoundingClientRect().top / (gang.offsetHeight - innerHeight)));
    p += (soll - p) * (1 - Math.exp(-dt / 90)); if (Math.abs(soll - p) < .0004) p = soll;
    const B = innerWidth, G = spur.scrollWidth, weit = (G - B) * p, spitze = weit + B * (.34 + .5 * p);
    spur.style.transform = `translate3d(${-weit}px,0,0)`; leine.style.clipPath = `inset(-20px ${Math.max(0, G - spitze)}px -20px 0)`;
    ball.style.transform = `translate(${spitze}px,${hoehe(spitze)}px) translate(-50%,-50%) rotate(${spitze / 26 * 57.3}deg)`;
    felder.forEach((f, i) => { const r = i * (G / 4) - weit; f.querySelector("img").style.transform = `translate3d(${(r / B * -4).toFixed(2)}%,0,0) scale(1.1)`; });
    raf = p !== soll ? requestAnimationFrame(malen) : 0; if (!raf) letzte = 0;
  }
  const bitte = () => { if (!raf) raf = requestAnimationFrame(malen); }, neu = () => { gang.classList.toggle("fest", ruhig.matches); zeichnen(); bitte(); };
  ruhig.addEventListener("change", neu); addEventListener("resize", neu); addEventListener("scroll", bitte, { passive: true }); neu();
  /* Mit der Tabulatortaste erreichbare Knöpfe weiter hinten: hinscrollen */
  spur.addEventListener("focusin", e => { const i = felder.findIndex(f => f.contains(e.target)); if (i > 0 && !ruhig.matches) scrollTo({ top: gang.offsetTop + (gang.offsetHeight - innerHeight) * i / 3 }); gang.querySelector(".klebt").scrollLeft = 0; });
})();
