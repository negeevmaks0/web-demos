/* Список речей (запам’ятовується) і копіювання готового тексту. */
(() => {
  "use strict";
  const KEY = "avtobus-spysok", k = [...document.querySelectorAll(".pack input")], stand = document.querySelector(".stand-p");
  if (k.length) {
    let an = []; try { an = JSON.parse(localStorage.getItem(KEY)) || []; } catch { an = []; }
    const malen = () => { const n = k.filter(x => x.checked).length; stand.textContent = n === k.length ? "Усе зібрано. Гарної дороги" : `Зібрано ${n} з ${k.length}`; };
    k.forEach(x => { x.checked = an.includes(x.value); x.addEventListener("change", () => { malen(); try { localStorage.setItem(KEY, JSON.stringify(k.filter(y => y.checked).map(y => y.value))); } catch { /* приватний режим */ } }); });
    malen();
  }
  const b = document.querySelector("[data-kopie]");
  if (b) b.addEventListener("click", async () => { b.textContent = await B.kopie(document.querySelector("#muster").textContent) ? "Скопійовано" : "Виділіть текст і скопіюйте"; });
})();
