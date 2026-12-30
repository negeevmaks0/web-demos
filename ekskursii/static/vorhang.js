/* Первый экран экскурсий: театральный занавес закрывается и открывает следующий город. */
(() => {
  "use strict";
  const s = document.querySelector(".buehne"), bilder = [...s.querySelectorAll(".szene")], teile = [...s.querySelectorAll(".akt")], [l, r] = s.querySelectorAll(".tuch"), N = bilder.length;
  if (B.ruhig) { s.classList.add("fest"); return; }
  let wartet = false, war = -1;
  function malen() {
    wartet = false;
    const p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / (s.offsetHeight - innerHeight))) * (N - 1), i = Math.min(N - 2, Math.floor(p)), t = p - i;
    const zu = t < .34 ? 0 : t < .56 ? (t - .34) / .22 : t < .62 ? 1 : t < .86 ? 1 - (t - .62) / .24 : 0, w = zu * zu * (3 - 2 * zu), a = t < .59 ? i : i + 1;
    l.style.transform = `translateX(${(w - 1) * 100}%)`; r.style.transform = `translateX(${(1 - w) * 100}%)`;
    if (a !== war) { war = a; bilder.forEach((b, k) => b.classList.toggle("an", k === a)); teile.forEach((x, k) => { x.classList.toggle("an", k === a); x.inert = k !== a; }); }
  }
  const bitte = () => { if (!wartet) { wartet = true; requestAnimationFrame(malen); } };
  addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); malen();
})();
