/* Головна: проїзд уздовж вікон автобуса, розклад, найближчий виїзд. */
(() => {
  "use strict";
  const { D, el } = R, buehne = document.querySelector(".buehne"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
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

  /* Розклад */
  const liste = document.querySelector("#rozklad-liste"), filter = document.querySelector(".filter");
  let nur = "0";
  function punkte(d) { const n = D.busse[d.bus].platz, f = R.frei(d); return el("span", { class: "punkte", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => el("i", { class: i < n - f ? "weg" : null }))); }
  function malListe() {
    const l = R.fahrten().filter(d => nur === "0" || (R.reise(d.reise).tage === 1) === (nur === "1"));
    liste.replaceChildren(...l.map(d => {
      const r = R.reise(d.reise), f = d.zu ? 0 : R.frei(d);
      return el("li", { class: f ? null : "voll" }, el("a", { href: `poizdka-${r.id}.html?d=${d.id}#mistsia` },
        el("img", { src: document.querySelector(`[data-klein="${r.id}"]`).dataset.src, alt: "", width: 120, height: 90, loading: "lazy" }),
        el("span", { class: "tag" }, el("b", null, R.span(d.date, r.tage)), el("small", null, r.tage === 1 ? R.tag(d.date) : R.tage(r.tage))),
        el("span", { class: "ziel" }, el("b", null, r.titel), el("small", null, `${r.land}, виїзд з ${Object.values(r.halte)[0]}`)),
        el("span", { class: "rest" }, punkte(d), el("small", null, f ? `вільно ${R.plaetze(f)}` : "місць немає")),
        el("span", { class: "geld" }, R.eur(R.preis(r)))));
    }));
  }
  filter.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    nur = b.value; filter.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); malListe();
  });

  /* Найближчий виїзд зі схемою */
  function malNah() {
    const d = R.fahrten().find(x => !x.zu && R.frei(x) > 2), kasten = document.querySelector("#nah"); if (!d) { kasten.hidden = true; return; }
    const r = R.reise(d.reise);
    kasten.querySelector(".nah-text").textContent = `${r.titel}, ${R.tag(d.date)}, ${R.datum(d.date)}. Вільно ${R.plaetze(R.frei(d))}. Торкніться місця, і воно перейде у вашу заявку.`;
    kasten.querySelector(".nah-plan").replaceChildren(R.plan(d, { klick: n => { location.href = `poizdka-${r.id}.html?d=${d.id}&m=${n}#mistsia`; } }));
  }
  const neu = () => { malListe(); malNah(); };
  neu();
  addEventListener("storage", neu);
  addEventListener("pageshow", e => e.persisted && neu());
})();
