/* Mappe: Haken bleiben im Browser */
(() => {
  "use strict";
  const l = [...document.querySelectorAll(".mappe input")], z = document.querySelector("#fertig"), t = SEITE.t, an = new Set(B.merk("mappe") || []);
  const mal = () => { const n = l.filter(i => i.checked).length; z.textContent = n === l.length ? t("Папка собрана, можно идти на просмотр", "Папку зібрано, можна йти на перегляд", "Die Mappe ist fertig für die Besichtigung") : t(`Собрано ${n} из ${l.length}`, `Зібрано ${n} з ${l.length}`, `${n} von ${l.length} fertig`); };
  l.forEach(i => { i.checked = an.has(i.value); i.addEventListener("change", () => { B.merk("mappe", l.filter(x => x.checked).map(x => x.value)); mal(); }); }); mal();
})();
