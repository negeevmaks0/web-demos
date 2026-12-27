/* Startseite: Die drei Türen des Logos laufen beim Scrollen wie bei einem Schiebeschrank auf und zeigen je ein Angebot. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), buehne = $(".buehne"), schrank = $(".schrank"), tafeln = [...document.querySelectorAll(".tafel")], tueren = [...document.querySelectorAll(".tuer")], faecher = [...document.querySelectorAll(".fach")];
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), niedrig = matchMedia("(max-height: 460px)"), letzte = tafeln.length - 1, RAND = .07;
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = t => t * t * (3 - 2 * t);
  let raf = 0, p = 0, zeit = 0, akt = 0;
  /* Stellung der Tür k bei Halt n, in Türbreiten: 0 zu, ungerade links gestapelt, gerade rechts gestapelt */
  const lage = (k, n) => n === 0 ? k : k * RAND + (n % 2 ? 0 : 2 - 2 * RAND);
  function malen(ts) {
    const dt = Math.min(60, zeit ? ts - zeit : 16); zeit = ts;
    const soll = klemm(-buehne.getBoundingClientRect().top / Math.max(1, buehne.offsetHeight - innerHeight)) * letzte;
    p += (soll - p) * (1 - Math.exp(-dt / 70)); if (Math.abs(soll - p) < .001) p = soll;
    const i = Math.min(letzte - 1, Math.floor(p)), q = weich(klemm((p - i - .25) / .5)), B = schrank.clientWidth, T = B / 3;
    const x = tueren.map((_, k) => lage(k, i) + (lage(k, i + 1) - lage(k, i)) * q);
    tueren.forEach((t, k) => { t.style.transform = `translate3d(${x[k] * T}px,0,0)`; });
    schrank.style.setProperty("--u", klemm(1 - p));
    /* links vom Stapel liegt das eine Foto, rechts das andere */
    const links = x[0] * T, rechts = (x[2] + 1) * T;
    faecher.forEach((f, j) => {
      const n = j + 1, da = n === i || n === i + 1; f.style.visibility = da ? "visible" : "hidden"; if (!da) return;
      if (i === 0) { f.style.clipPath = "none"; return; }
      const l = f.offsetLeft, b = f.offsetWidth;
      f.style.clipPath = n % 2 ? `inset(0 0 0 ${klemm(links - l, 0, b)}px)` : `inset(0 ${klemm(l + b - rechts, 0, b)}px 0 0)`;
    });
    const n = Math.round(p); if (n !== akt) { akt = n; tafeln.forEach((t, j) => { t.classList.toggle("an", j === n); t.inert = j !== n; }); }
    raf = p !== soll ? requestAnimationFrame(malen) : 0; if (!raf) zeit = 0;
  }
  const bitte = () => { if (!raf && !buehne.classList.contains("fest")) raf = requestAnimationFrame(malen); };
  function art() {
    const fest = ruhig.matches || niedrig.matches; buehne.classList.toggle("fest", fest); tafeln.forEach((t, j) => { t.inert = !fest && j !== akt; });
    if (fest) { cancelAnimationFrame(raf); raf = 0; tueren.forEach((t, k) => { t.style.transform = `translate3d(${k * 100}%,0,0)`; }); } else bitte();
  }
  ruhig.addEventListener("change", art); niedrig.addEventListener("change", art); addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); art();
})();
