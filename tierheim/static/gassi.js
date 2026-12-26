/* Gassi-Runde: Hund wählen, freie Zeit wählen, eintragen. */
(() => {
  "use strict";
  const { L, W, el } = R, box = document.querySelector("#runde"), hunde = R.lesen().tiere.filter(k => k.art === "hund" && k.status === "sucht"), start = new URLSearchParams(location.search).get("tier");
  if (!hunde.length) { box.replaceChildren(el("p", null, L("Gerade sind alle Hunde vergeben.", "Сейчас все собаки уже нашли дом."))); return; }
  let id = hunde.some(k => k.id === start) ? start : null;
  const wer = el("ul", { class: "koepfe" }), wann = R.termin(() => id ? R.runden(id) : []), p = R.person(), err = el("p", { class: "err gross-e", role: "alert" }), info = el("p", { class: "hinweis", "aria-live": "polite" }), alt = el("input", { type: "checkbox", id: "alt" }), altErr = el("p", { class: "err" });
  const zeit = el("div", null, el("h3", null, L("Wann passt es Ihnen?", "Когда вам удобно?")), wann.wrap);
  function mal() {
    wer.replaceChildren(...hunde.map(k => el("li", null, el("button", { type: "button", "aria-pressed": String(k.id === id), onclick: () => { id = id === k.id ? null : k.id; err.textContent = ""; mal(); [...wer.querySelectorAll("button")][hunde.indexOf(k)].focus(); } }, el("img", { src: R.bild(k, true), alt: "", width: 640, height: 512 }), W(k.name)))));
    const k = hunde.find(x => x.id === id); info.hidden = !k; zeit.hidden = !k; wann.neu();
    if (k) info.textContent = k.ja.includes("anfaenger") ? L(`${W(k.name)} läuft ruhig und passt gut für die erste Runde.`, `${W(k.name)}: гуляет спокойно, подходит для первого раза.`) : L(`${W(k.name)} braucht eine sichere Hand. Beim ersten Mal gehen wir mit.`, `${W(k.name)}: нужна уверенная рука. В первый раз пойдём вместе.`);
  }
  mal();
  box.replaceChildren(el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); err.textContent = ""; altErr.textContent = "";
    if (!id) { err.textContent = L("Bitte wählen Sie einen Hund.", "Выберите, пожалуйста, собаку."); wer.querySelector("button").focus(); return; } if (!wann.ok() || !R.pruefe(p)) return; if (!alt.checked) { altErr.textContent = L("Allein mit dem Hund gehen darf nur, wer 18 ist.", "Гулять с собакой одному можно только с 18 лет."); alt.focus(); return; }
    try { const t = R.aendern(s => { if (!R.runden(id).some(b => b[0] === wann.tag && b[1] === wann.zeit)) throw Error(L("Diese Runde ist gerade vergeben.", "Это время только что заняли.")); const t = R.token("r"); s.runden.push({ id: R.nr(s.runden), token: t, tag: wann.tag, zeit: wann.zeit, tier: id, name: p.name.v, tel: p.tel.v, status: "neu", made: Date.now() }); return t; }); location.href = "anfrage.html#" + t; } catch (x) { err.textContent = x.message; wann.neu(); } } },
    el("h3", null, L("Mit wem möchten Sie gehen?", "С кем хотите погулять?")), wer, info, zeit, p.name.wrap, p.tel.wrap, el("div", { class: "feld" }, el("label", { class: "haekchen", for: "alt" }, alt, L("Ich bin mindestens 18 Jahre alt", "Мне есть 18 лет")), altErr), err, el("button", { class: "knopf", type: "submit" }, L("Runde anfragen", "Записаться"))));
})();
