/* Первый экран Topalov: ночь на трассе, города по очереди, рассвет в горах. */
(() => {
  "use strict";
  const s = document.querySelector(".buehne"), uhr = s.querySelector(".uhr"), halte = [...s.querySelectorAll(".strecke li")], morgen = s.querySelector(".morgen"), linie = s.querySelector(".strecke i"), teile = [...s.querySelectorAll(".akt")];
  if (B.ruhig) { s.classList.add("fest"); return; }
  const min = halte.map(h => +h.dataset.min), glatt = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let wartet = false, war = -1;
  function malen() {
    wartet = false;
    const p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / (s.offsetHeight - innerHeight))), f = Math.max(0, Math.min(1, (p - .16) / .5)), m = min[0] + f * (min[min.length - 1] - min[0]), hell = glatt(p, .68, .86);
    uhr.textContent = `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
    halte.forEach((h, i) => h.classList.toggle("an", m >= min[i] - .5 && p > .12)); linie.style.transform = `scale(${innerWidth > 900 ? f + ",1" : "1," + f})`;
    morgen.style.opacity = hell; morgen.style.transform = `scale(${1.12 - hell * .12})`; s.querySelector(".nachtbild").style.transform = `scale(${1 + p * .16})`;
    const a = p < .12 ? 0 : p < .75 ? 1 : 2; if (a !== war) { war = a; teile.forEach((t, i) => { t.classList.toggle("an", i === a); t.inert = i !== a; }); }
  }
  const bitte = () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } };
  addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); malen();
})();
