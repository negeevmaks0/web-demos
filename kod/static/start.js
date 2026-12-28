/* Startseite: jeder Schritt ist eine Zeile Code. Erst schreiben, dann führt der Roboter sie aus. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), buehne = $(".buehne"), halt = $(".klebt"), tafeln = [...document.querySelectorAll(".tafel")], cv = $("#heft"), H = heft(cv), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const TEILE = [["Привіт!", "winken"], ["step(10)", "gehen"], ["jump(5)", "springen"], ["color: red", "farbe"], ["print(7*8)", "sagen"], ["led = 1;", "lampe"]], N = TEILE.length;
  let P = 0, raf = 0, last = 0, start = B.ruhig ? 1 : 0, fest = false;
  function malen() {
    const n = Math.min(N - .0001, P * (N - .15)), i = Math.floor(n), q = n - i, [wort, akt] = TEILE[i], ende = i === N - 1 ? .85 : 1; let teil, geht, lauf;
    if (!i) { teil = cl(start / .5); geht = cl((start - .5) / .2); lauf = cl((start - .58) / .42); } else { teil = cl((q - .06) / .34); geht = cl((q - .4) / .12); lauf = cl((q - .44) / (i === N - 1 ? .34 : .42)); }
    H.male({ wort, akt, teil, geht, lauf, seite: i + cl(q / .06) - 1, zart: ende === 1 && P > 0 ? 1 - cl((q - .93) / .07) : 1, rot: i > 3, led: false }); tafeln.forEach((t, j) => t.classList.toggle("an", j === i));
  }
  const weg = () => buehne.offsetHeight - halt.offsetHeight, soll = () => fest ? 0 : cl((68 - buehne.getBoundingClientRect().top) / weg());
  function schritt(ts) {
    const dt = Math.min(120, last ? ts - last : 16), d = soll() - P; last = ts; let mehr = false;
    if (start < 1) { start = Math.min(1, start + dt / 3400); mehr = true; } if (Math.abs(d) > .0002) { P += d * (1 - Math.exp(-dt / 90)); mehr = true; } else P += d;
    if (buehne.getBoundingClientRect().bottom > 0) malen(); raf = mehr ? requestAnimationFrame(schritt) : 0; if (!mehr) last = 0;
  }
  const los = () => { if (!raf) raf = requestAnimationFrame(schritt); };
  function messen() { fest = B.ruhig || innerHeight < 540; buehne.classList.toggle("fest", fest); H.groesse(); P = soll(); los(); }
  new ResizeObserver(messen).observe(halt); addEventListener("scroll", los, { passive: true }); messen(); if (P > 0) start = 1;
  tafeln.forEach((t, i) => t.addEventListener("focusin", () => { if (!t.classList.contains("an") && !fest) scrollTo({ top: buehne.offsetTop - 68 + weg() * (i + .8) / (N - .15), behavior: "instant" }); }));
})();
