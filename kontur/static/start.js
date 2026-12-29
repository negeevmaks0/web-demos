/* Startseite: Die Kamera fährt über ein Gesicht, beim Scrollen erscheint Pigment auf Brauen, Lid und Lippen. */
(() => {
  "use strict";
  const buehne = document.querySelector(".buehne"), halt = buehne.querySelector(".klebt"), cv = buehne.querySelector("canvas"), tafeln = [...buehne.querySelectorAll(".tafel")], N = tafeln.length, V = Litso.BLICK, FB = Litso.FARBE;
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ramp = (a, b, p) => { const v = cl((p - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, f) => a + (b - a) * f;
  let P = 0, raf = 0, last = 0, fest = false; const L = Litso(cv, () => los()); L.anfang(Math.max(innerWidth, innerHeight) * Math.min(2, devicePixelRatio || 1) > 1500);
  const ZIEL = ["alles", "brovi", "resnitsy", "guby", "alles"];
  function kamera(i) {
    const [x, y, b] = V[ZIEL[i]], { W, H } = L, schmal = W < 900, voll = ZIEL[i] === "alles";
    if (schmal) return { x, y: voll ? y + 60 : y, k: voll ? Math.max(W / b, H * .6 / 2700) : Math.max(W / b * .98, 0), ax: W / 2, ay: H * (voll ? .33 : .3) };
    return { x, y, k: voll ? Math.max(H / 3250, W * .3 / b) : W * .56 / b, ax: W * (voll ? .7 : .69), ay: H * .5 };
  }
  const SZENEN = N - 1 + .8;
  function malen() {
    const n = fest ? 0 : P * SZENEN, i = Math.min(N - 1, Math.floor(n)), q = n - i, f = i < N - 1 ? ramp(.72, 1, q) : 0, a = kamera(i), b = kamera(Math.min(N - 1, i + 1)), auf = j => i > j ? 1 : i === j ? ramp(.1, .55, q) : 0, k = Math.exp(mix(Math.log(a.k), Math.log(b.k), f));
    L.malen({ x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), k, ax: mix(a.ax, b.ax, f), ay: mix(a.ay, b.ay, f) }, [{ m: Litso.LAGE("brovi"), farbe: FB.brovi.kashtan[1], st: .82, auf: auf(1) }, { m: Litso.LAGE("resnitsy"), farbe: FB.resnitsy.cherny[1], st: .9, auf: auf(2) }, { m: Litso.LAGE("guby"), farbe: FB.guby.roza[1], st: .85, auf: auf(3) }]);
    const an = i === N - 1 ? N - 1 : q < .76 ? i : -1; tafeln.forEach((t, j) => t.classList.toggle("an", j === an));
  }
  const soll = () => fest ? 0 : cl((68 - buehne.getBoundingClientRect().top) / (buehne.offsetHeight - halt.offsetHeight));
  function schritt(ts) { const dt = Math.min(120, last ? ts - last : 16), d = soll() - P; last = ts; const mehr = Math.abs(d) > .0002; P += mehr ? d * (1 - Math.exp(-dt / 85)) : d; malen(); raf = mehr ? requestAnimationFrame(schritt) : 0; if (!mehr) last = 0; }
  const los = () => { if (!raf) raf = requestAnimationFrame(schritt); };
  function messen() { fest = B.ruhig || innerHeight < 480; buehne.classList.toggle("fest", fest); L.mess(); P = soll(); malen(); }
  new ResizeObserver(messen).observe(halt); addEventListener("scroll", los, { passive: true });
  tafeln.forEach((t, i) => t.addEventListener("focusin", () => { if (!t.classList.contains("an") && !fest) scrollTo({ top: buehne.offsetTop - 68 + (buehne.offsetHeight - halt.offsetHeight) * (i + .5) / SZENEN, behavior: "instant" }); }));
})();
