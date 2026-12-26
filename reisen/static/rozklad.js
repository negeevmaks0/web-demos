/* Розклад, найближчий виїзд, схеми автобусів і підрахунок. Кожна сторінка бере те, що на ній є. */
(() => {
  "use strict";
  const { D, el } = R;
  /* Розклад */
  const liste = document.querySelector("#rozklad-liste"), filter = document.querySelector(".filter");
  let nur = "";
  function punkte(d) { const n = D.busse[d.bus].platz, f = R.frei(d); return el("span", { class: "punkte", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => el("i", { class: i < n - f ? "weg" : null }))); }
  function malListe() {
    if (!liste) return;
    const l = R.fahrten().filter(d => !nur || (R.reise(d.reise).tage === 1) === (nur === "1"));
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
  filter?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    nur = nur === b.value ? "" : b.value; filter.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.value === nur))); malListe();
  });

  /* Найближчий виїзд зі схемою */
  function malNah() {
    const kasten = document.querySelector("#nah"); if (!kasten) return;
    const d = R.fahrten().find(x => !x.zu && R.frei(x) > 2); if (!d) { kasten.hidden = true; return; }
    const r = R.reise(d.reise);
    kasten.querySelector(".nah-text").textContent = `${r.titel}, ${R.tag(d.date)}, ${R.datum(d.date)}. Вільно ${R.plaetze(R.frei(d))}. Торкніться місця, і воно перейде у вашу заявку.`;
    kasten.querySelector(".nah-plan").replaceChildren(R.plan(d, { klick: n => { location.href = `poizdka-${r.id}.html?d=${d.id}&m=${n}#mistsia`; } }));
  }
  /* Обидва автобуси: найближчий виїзд, у якому їде саме такий */
  function malBusse() {
    document.querySelectorAll("[data-bus]").forEach(n => {
      const d = R.fahrten().find(x => x.bus === n.dataset.bus && !x.zu && R.frei(x)); if (!d) return;
      const r = R.reise(d.reise);
      n.replaceChildren(R.plan(d, { klick: m => { location.href = `poizdka-${r.id}.html?d=${d.id}&m=${m}#mistsia`; } }), el("p", { class: "klein" }, `${r.titel}, ${R.span(d.date, r.tage)}. Вільно ${R.plaetze(R.frei(d))}.`));
    });
  }

  /* Скільки коштує на всіх */
  const kosten = document.querySelector("#kosten");
  function rechne() {
    if (!kosten) return;
    const r = R.reise(kosten.elements.r.value), n = Math.min(18, Math.max(1, Math.round(+kosten.elements.n.value) || 1)), p = R.preis(r), d = R.fahrten(r.id).find(x => !x.zu && R.frei(x) >= n);
    kosten.nextElementSibling.replaceChildren(el("b", null, R.eur(p * n)), el("p", null, `Завдаток після підтвердження: ${R.eur(r.anzahlung * n)}. Решту, ${R.eur((p - r.anzahlung) * n)}, можна віддати в день виїзду.`), d ? el("a", { class: "knopf", href: `poizdka-${r.id}.html?d=${d.id}#mistsia` }, `Поїхати ${R.span(d.date, r.tage)}`) : el("p", null, "Стільки вільних місць на одну дату зараз немає. Напишіть нам, і ми пошукаємо окремий виїзд."));
  }
  kosten?.addEventListener("input", rechne); kosten?.addEventListener("submit", e => e.preventDefault());

  const neu = () => { malListe(); malNah(); malBusse(); rechne(); };
  neu();
  addEventListener("storage", neu);
  addEventListener("pageshow", e => e.persisted && neu());
})();
