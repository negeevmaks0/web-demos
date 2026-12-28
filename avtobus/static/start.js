/* Головна: дорога вздовж вікон автобуса, від Києва до Франкфурта. */
(() => {
  "use strict";
  const buehne = document.querySelector(".buehne"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const reihe = buehne.querySelector(".fenster"), zellen = [...reihe.children], bilder = zellen.map(z => z.querySelector("img")), tafeln = [...buehne.querySelectorAll(".tafel")], sitze = buehne.querySelector(".sitze"), linie = buehne.querySelector(".linie"), halte = [...linie.children];
  let breite = 1, akt = -1, wartet = false;
  function zeigen(i) {
    if (i === akt) return;
    akt = i;
    tafeln.forEach((t, k) => { t.classList.toggle("an", k === i); t.inert = k !== i; });
    halte.forEach((h, k) => h.classList.toggle("da", k <= Math.max(0, i - 1)));
    for (const k of [i, i + 1]) if (bilder[k] && bilder[k].loading === "lazy") bilder[k].loading = "eager";
  }
  function malen() {
    wartet = false;
    const h = buehne.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -buehne.getBoundingClientRect().top / h)) * (tafeln.length - 1);
    const i = Math.floor(p), t = Math.max(0, Math.min(1, (p - i - .3) / .5)), q = i + t * t * (3 - 2 * t), x = Math.max(0, q - 1);
    reihe.style.transform = `translate3d(${-x * breite}px,0,0)`;
    sitze.style.transform = `translate3d(${-x * breite * 1.16}px,0,0)`;
    bilder.forEach((b, k) => { const o = Math.max(-1.2, Math.min(1.2, k - x)); b.style.transform = `translate3d(${-o * 16}%,0,0)`; });
    linie.style.setProperty("--p", x / (halte.length - 1));
    zeigen(Math.round(q));
  }
  const bitte = () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } };
  function an() {
    const r = ruhig.matches;
    buehne.classList.toggle("fest", r);
    if (r) { zeigen(0); return; }
    breite = zellen[1].getBoundingClientRect().left - zellen[0].getBoundingClientRect().left;
    [...sitze.children].forEach((s, k) => { s.style.left = `${(k - .5) * breite * 1.16 + reihe.parentElement.clientWidth / 2 - s.getBoundingClientRect().width / 2}px`; });
    bitte();
  }
  addEventListener("scroll", () => ruhig.matches || bitte(), { passive: true });
  addEventListener("resize", an);
  ruhig.addEventListener("change", an);
  an();
})();
