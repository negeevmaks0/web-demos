(() => {
  "use strict";
  /* Film im Kopf: lädt erst nach der Seite. Nicht bei reduzierter Bewegung oder Datensparen, und immer anzuhalten. */
  function film() {
    const v = document.querySelector(".k-film video"), stop = document.querySelector(".k-film-stop");
    if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection && navigator.connection.saveData) return;
    let off = false;
    const run = () => v.play().catch(() => {});
    v.addEventListener("playing", () => { v.classList.add("k-on"); stop.hidden = false; }, { once: true });
    stop.addEventListener("click", () => { off = !off; if (off) v.pause(); else run(); stop.textContent = off ? "Video abspielen" : "Video anhalten"; });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { if (es[0].isIntersecting) { if (!off) run(); } else v.pause(); }).observe(v);
    v.src = v.dataset.src; run();
  }
  if (document.readyState === "complete") film(); else addEventListener("load", film);
})();
