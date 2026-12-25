/* Geplante Würfe und das Formular für die Warteliste. */
(() => {
  "use strict";
  const { L, W, D, el } = R, $ = s => document.querySelector(s), monat = t => R.day(t).toLocaleDateString(R.RU ? "ru-RU" : "de-DE", { month: "long", year: "numeric" });
  $("#wuerfe").append(...D.wuerfe.map(w => { const tag = R.plus(R.heute(), w.in), wer = [w.mutter, w.vater].filter(Boolean), n = R.lesen().warte.filter(x => !x.farbe || w.farben.includes(x.farbe)).length;
    return el("li", null, el("div", { class: "paar" }, wer.map(e => el("img", { src: `${R.STATIC}${e}.webp`, alt: "", width: 900, height: 900, loading: "lazy" }))),
      el("p", { class: "dauer" }, L("Geburt: ", "Рождение: ") + monat(tag)), el("h2", null, wer.map(e => W(D.eltern[e].name)).join(L(" und ", " и "))), el("p", null, W(w.text)),
      el("p", { class: "leise" }, `${L("Umzug", "Переезд")}: ${monat(R.plus(tag, 84))}. ${L("Auf der Liste", "В списке")}: ${n}`),
      el("a", { class: "knopf leer", href: "#liste-eintrag", onclick: () => { farbe.input.value = w.farben[0]; } }, L("Vormerken lassen", "Записаться")));
  }));
  const pers = R.person(), o = l => l.map(([v, t]) => el("option", { value: v }, t));
  const farbe = R.feld(L("Farbe", "Окрас"), {}, { art: "select", kids: o([["", L("Egal", "Любой")], ["Blau", L("Blau", "Голубой")], ["Lilac", L("Lilac", "Лиловый")], ["Golden", L("Golden", "Золотой")]]) });
  const w = R.feld(L("Junge oder Mädchen", "Мальчик или девочка"), {}, { art: "select", kids: o([["", L("Egal", "Неважно")], ["m", L("Junge", "Мальчик")], ["w", L("Mädchen", "Девочка")]]) });
  const form = el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); if (!R.pruefe(pers)) return;
    R.aendern(s => { s.warte.push({ id: R.nr(s.warte), name: pers.name.v, tel: pers.tel.v, farbe: farbe.input.value, w: w.input.value, text: "", made: Date.now() }); });
    const ok = el("div", { class: "fertig", tabindex: "-1" }, el("h3", null, L("Sie stehen auf der Liste", "Вы в списке")), el("p", null, L("Wir melden uns, sobald es Fotos gibt.", "Напишем, как только появятся фото."))); form.replaceWith(ok); ok.focus(); } },
    el("div", { class: "zwei" }, farbe.wrap, w.wrap), pers.name.wrap, pers.tel.wrap, el("button", { class: "knopf", type: "submit" }, L("Auf die Warteliste", "В лист ожидания")));
  $("#warteform").append(form);
})();
