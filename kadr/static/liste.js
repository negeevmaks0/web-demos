/* Wunschliste der Bilder: bleibt gespeichert und wandert in die Anfrage. */
(() => {
  "use strict";
  const l = document.querySelector("[data-liste]"), id = l.dataset.liste, stand = document.querySelector(".stand-p"), hat = new Set(B.merk("liste-" + id) || []), k = [...l.querySelectorAll("input")];
  const zeig = () => { const n = k.filter(x => x.checked).length; stand.textContent = n ? `Отмечено ${n} ${B.wort(n, "кадр", "кадра", "кадров")}` : "Пока ничего не отмечено"; };
  k.forEach(x => { x.checked = hat.has(+x.value); x.addEventListener("change", () => { B.merk("liste-" + id, k.filter(y => y.checked).map(y => +y.value)); zeig(); }); }); zeig();
})();
