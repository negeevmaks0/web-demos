/* Головна: проїзд уздовж вікон автобуса. */
(() => {
  "use strict";
  const buehne = document.querySelector(".buehne"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const fahrt = r => R.fahrten(r.id).find(d => !d.zu && R.frei(d)) || R.fahrten(r.id)[0];

  /* Дані під вікнами */
  document.querySelectorAll("[data-reise]").forEach(n => {
    const r = R.reise(n.dataset.reise), d = fahrt(r), f = d && R.frei(d);
    n.querySelector(".wann").textContent = d ? `${R.span(d.date, r.tage)}, ${f ? "вільно " + R.plaetze(f) : "місць немає"}` : "Нова дата з’явиться незабаром";
    n.querySelector(".preis").textContent = R.eur(R.preis(r));
  });

  /* Рух: прокрутка веде від вікна до вікна, краєвид за склом рухається повільніше за стіну */
  const reihe = buehne.querySelector(".fenster"), zellen = [...reihe.children], bilder = zellen.map(z => z.querySelector("img")), tafeln = [...buehne.querySelectorAll(".tafel")], sitze = buehne.querySelector(".sitze");
  let breite = 1, akt = -1, wartet = false;
  function zeigen(i) {
    if (i === akt) return;
    akt = i;
    tafeln.forEach((t, k) => { t.classList.toggle("an", k === i); t.inert = k !== i; });
    for (const k of [i, i + 1]) if (bilder[k] && bilder[k].loading === "lazy") bilder[k].loading = "eager";
  }
  function malen() {
    wartet = false;
    const h = buehne.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -buehne.getBoundingClientRect().top / h)) * (tafeln.length - 1);
    const i = Math.floor(p), t = Math.max(0, Math.min(1, (p - i - .3) / .5)), q = i + t * t * (3 - 2 * t), x = Math.max(0, q - 1);
    reihe.style.transform = `translate3d(${-x * breite}px,0,0)`;
    sitze.style.transform = `translate3d(${-x * breite * 1.16}px,0,0)`;
    bilder.forEach((b, k) => { const o = Math.max(-1.2, Math.min(1.2, k - x)); b.style.transform = `translate3d(${-o * 16}%,0,0)`; });
    zeigen(Math.round(q));
  }
  const bitte = () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } };
  function messen() {
    breite = zellen[1].offsetLeft - zellen[0].offsetLeft;
    [...sitze.children].forEach((s, k) => { s.style.left = `${(k - .5) * breite * 1.16 + reihe.parentElement.clientWidth / 2 - s.offsetWidth / 2}px`; });
    bitte();
  }
  function an() {
    const r = ruhig.matches;
    buehne.classList.toggle("fest", r);
    if (r) { zeigen(0); return; }
    messen();
  }
  addEventListener("scroll", () => ruhig.matches || bitte(), { passive: true });
  addEventListener("resize", an);
  ruhig.addEventListener("change", an);
  an();
})();
