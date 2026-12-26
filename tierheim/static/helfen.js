/* Spende: Betrag wählen, sehen, was er bewirkt, Überweisungsdaten kopieren. Darunter die Wunschliste. */
(() => {
  "use strict";
  const { L, W, el } = R, box = document.querySelector("#spende"), liste = document.querySelector("#bedarf"), IBAN = "DE00 1234 5678 0000 0000 00";
  const WIRKT = [[5, L("Eine Woche Heu für Pfeffer.", "Неделя сена для Перчика.")], [15, L("Ein Tag Futter für alle Katzen.", "День корма для всех кошек.")], [30, L("Impfung und Chip für eine Fundkatze.", "Прививка и чип для найденной кошки.")], [60, L("Einen Monat Tabletten und Futter für Balu.", "Месяц таблеток и корма для Балу.")], [120, L("Die Kastration eines Katers.", "Кастрация одного кота.")]];
  const frei = R.feld(L("Anderer Betrag in Euro", "Другая сумма в евро"), { inputmode: "numeric", maxlength: 5 }, { frei: true }), w = R.wahl(L("Betrag", "Сумма"), WIRKT.map(([b]) => [String(b), R.eur(b)])), aus = el("div", { class: "wirkt", "aria-live": "polite" });
  const zeile = (t, v) => { const b = el("button", { type: "button", class: "kopie", onclick: async () => { try { await navigator.clipboard.writeText(v); b.textContent = L("Kopiert", "Готово"); } catch { b.textContent = L("Bitte markieren", "Выделите текст"); } setTimeout(() => { b.textContent = L("Kopieren", "Копировать"); }, 1800); } }, L("Kopieren", "Копировать")); return el("div", null, el("dt", null, t), el("dd", null, v), b); };
  function mal() {
    const b = Number(frei.v) || Number(w.v) || 0, x = WIRKT.filter(y => y[0] <= b).at(-1);
    aus.replaceChildren(...(b ? [el("p", { class: "summe" }, R.eur(b)), el("p", null, x ? x[1] : L("Ein paar Leckerli für die Runde am Nachmittag.", "Немного лакомств для дневной прогулки.")), el("dl", null, zeile(L("Empfänger", "Получатель"), "Tierheim Lindenhof e. V."), zeile("IBAN", IBAN), zeile(L("Zweck", "Назначение"), "Spende"))] : [el("p", null, L("Wählen Sie einen Betrag. Dann sehen Sie, was er hier bewirkt.", "Выберите сумму, и вы увидите, на что она пойдёт."))]));
  }
  w.neu = () => { frei.input.value = ""; mal(); };
  frei.input.addEventListener("input", () => { frei.input.value = frei.input.value.replace(/\D/g, ""); if (w.v && frei.v) w.wrap.querySelector('[aria-pressed="true"]').click(); mal(); });
  /* Der Klick oben leert das Feld nicht, wenn es gerade benutzt wird */
  const leeren = w.neu; w.neu = () => { if (document.activeElement !== frei.input && w.v) leeren(); else mal(); };
  box.replaceChildren(el("div", null, w.wrap, frei.wrap), aus); mal();
  const bedarf = () => liste.replaceChildren(...R.lesen().bedarf.map(b => { const f = Math.max(0, b.soll - b.da); return el("li", null, el("h3", null, W(b.name)), el("div", { class: "balken", role: "img", "aria-label": `${b.da} / ${b.soll}` }, el("i", { style: null })), el("p", null, f ? L(`noch ${f} ${W(b.einheit)}`, `нужно ещё ${f} ${W(b.einheit)}`) : L("Danke, das reicht erst einmal", "Спасибо, пока хватает"))); }));
  const breiten = () => { bedarf(); R.lesen().bedarf.forEach((b, i) => { liste.children[i].querySelector("i").style.width = Math.min(100, b.da / b.soll * 100) + "%"; }); };
  breiten(); addEventListener("storage", breiten);
})();
