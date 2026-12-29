(() => {
  "use strict";
  const { el, wahl } = B, box = document.querySelector("[data-rechner]"), sum = el("b", { class: "preis", "aria-live": "polite" }), link = el("a", { class: "knopf" }, "Записаться");
  const w = wahl("Сколько зон делаем?", [[1, "Одна"], [2, "Две"], [3, "Все три"]], 1, zeig);
  function zeig() { sum.textContent = `${w.wert() * B.D.preis} €`; link.href = "zapis.html" + ["?t=brovi", "?t=brovi,guby", "?t=brovi,guby,resnitsy"][w.wert() - 1]; }
  box.append(w.wrap, sum, link); zeig();
})();
