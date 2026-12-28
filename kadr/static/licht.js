/* Jahr mit Sonnenaufgang und Sonnenuntergang. Der Streifen vor dem Untergang ist die schönste Stunde. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), svg = $(".kurve svg"), r = $(".regler input"), NS = "http://www.w3.org/2000/svg", jahr = new Date().getFullYear(), tage = Array.from({ length: 365 }, (_, i) => B.iso(new Date(jahr, 0, 1 + i))), so = tage.map(SEITE.sonne);
  const X = i => i / 364 * 1000, Y = m => 440 - (m - 240) / (1380 - 240) * 420, neu = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; svg.append(e); return e; };
  const linie = f => so.map((s, i) => `${X(i).toFixed(1)},${Y(f(s)).toFixed(1)}`), unter = linie(s => s.unter), gold = linie(s => s.unter - 60), auf = linie(s => s.auf);
  neu("polygon", { points: [...gold, ...[...auf].reverse()].join(" "), class: "tag-f" }); neu("polygon", { points: [...unter, ...[...gold].reverse()].join(" "), class: "gold-f" });
  [360, 720, 1080, 1320].forEach(m => { neu("line", { x1: 0, x2: 1000, y1: Y(m), y2: Y(m), class: "st" }); neu("text", { x: 6, y: Y(m) - 6 }, `${m / 60}:00`); });
  "янв апр июл окт".split(" ").forEach((t, i) => neu("text", { x: X([0, 90, 181, 273][i]) + 6, y: 470 }, t));
  const strich = neu("line", { y1: 14, y2: 446, class: "zeiger" }), punkt = neu("circle", { r: 11, class: "punkt" });
  function zeig() {
    const i = +r.value, s = so[i], d = tage[i] < B.today() ? B.iso(new Date(jahr + 1, 0, 1 + i)) : tage[i]; strich.setAttribute("x1", X(i)); strich.setAttribute("x2", X(i)); punkt.setAttribute("cx", X(i)); punkt.setAttribute("cy", Y(s.unter - 30));
    $(".jd").textContent = B.datum(d); $(".jz").textContent = `${SEITE.uhr(s.unter - 60)}`; $(".jt").textContent = `Лучшее время начать. Закат в ${SEITE.uhr(s.unter)}, восход в ${SEITE.uhr(s.auf)}.`; $(".jahr .knopf").href = `zapis.html?m=ulica&z=zakat&d=${d}`; r.setAttribute("aria-valuetext", `${B.datum(d)}, лучшее время с ${SEITE.uhr(s.unter - 60)}`);
  }
  r.value = Math.max(0, tage.indexOf(B.plus(B.today(), 7))) || 3; r.addEventListener("input", zeig); zeig();
})();
