/* Einkaufsliste zum Abhaken, die Summe zählt nur, was noch fehlt. */
(() => {
  "use strict";
  const { L, el } = R, KEY = "kupferauge-einkauf", box = document.querySelector("#einkauf"), summe = document.querySelector(".summe");
  const LISTE = [[L("Schlafen und Klettern", "Сон и лазанье"), [["baum", L("Kratzbaum, stabil", "Устойчивая когтеточка"), 90], ["hoehle", L("Höhle oder Körbchen", "Домик или лежанка"), 25]]], [L("Essen", "Еда"), [["napf", L("Drei flache Näpfe", "Три плоские миски"), 15], ["futter", L("Futter für vier Wochen", "Корм на четыре недели"), 50]]], [L("Katzenklo", "Лоток"), [["klo", L("Zwei Klos mit Schaufel", "Два лотка с совком"), 40], ["streu", L("Streu, die es kennt", "Знакомый наполнитель"), 15]]], [L("Sicherheit", "Безопасность"), [["box", L("Feste Transportbox", "Жёсткая переноска"), 35], ["gitter", L("Gitter für Kippfenster", "Решётка на окно"), 20], ["netz", L("Netz für den Balkon", "Сетка на балкон"), 45]]], [L("Spielen und Pflege", "Игры и уход"), [["angel", L("Katzenangel und Bälle", "Удочка и мячики"), 12], ["buerste", L("Weiche Bürste", "Мягкая щётка"), 10]]]];
  let hat = []; try { hat = JSON.parse(localStorage.getItem(KEY)); } catch { /* ohne Speicher */ } if (!Array.isArray(hat)) hat = [];
  const alle = LISTE.flatMap(x => x[1]);
  function rechne() { const f = alle.filter(x => !hat.includes(x[0])), e = R.eur(f.reduce((a, x) => a + x[2], 0)); summe.textContent = f.length ? L(`Noch etwa ${e} für ${f.length} ${f.length === 1 ? "Ding" : "Dinge"}`, `Осталось примерно ${e}, покупок: ${f.length}`) : L("Alles da. Es kann losgehen.", "Всё есть, можно начинать."); }
  box.append(...LISTE.map(([titel, l]) => el("fieldset", null, el("legend", null, titel), l.map(([id, t, p]) => el("label", null, el("input", { type: "checkbox", checked: hat.includes(id), onchange: e => { hat = hat.filter(x => x !== id); if (e.target.checked) hat.push(id); try { localStorage.setItem(KEY, JSON.stringify(hat)); } catch { /* ohne Speicher */ } rechne(); } }), el("span", null, t), el("b", null, R.eur(p)))))));
  rechne();
})();
