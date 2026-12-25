(() => {
  "use strict";
  /* Film im Kopf: lädt sofort, sobald die Seite steht, und läuft dann ohne Ende. Wer am Gerät Bewegung oder Datenverbrauch reduziert hat, sieht das Bild. */
  function film() {
    const v = document.querySelector(".k-film video");
    if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection && navigator.connection.saveData) return;
    const run = () => v.play().catch(() => {});
    v.addEventListener("playing", () => v.classList.add("k-on"), { once: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { if (es[0].isIntersecting) run(); else v.pause(); }).observe(v);
    v.src = v.dataset.src; run();
  }
  if (document.readyState !== "loading") film(); else addEventListener("DOMContentLoaded", film);
})();
