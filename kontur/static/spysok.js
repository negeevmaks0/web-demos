(() => {
  "use strict";
  const k = [...document.querySelectorAll(".spysok input")], hat = B.merk("spysok") || [];
  k.forEach((x, i) => { x.checked = hat.includes(i); x.addEventListener("change", () => B.merk("spysok", k.flatMap((y, j) => y.checked ? [j] : []))); });
})();
