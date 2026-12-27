/* Ein Stück: Fotos, Preis, Maße und eine Zeichnung im Maßstab neben einer Zimmertür. */
(() => {
  "use strict";
  const { D, L, W, el } = R, ort = document.querySelector("#artikel"), a = R.artikel(new URLSearchParams(location.search).get("id"));
  const NS = "http://www.w3.org/2000/svg", sv = (t, at, ...k) => { const n = document.createElementNS(NS, t); for (const x in at) n.setAttribute(x, at[x]); n.append(...k); return n; };
  if (!a) { ort.replaceChildren(el("section", { class: "seitenkopf innen" }, el("h1", null, L("Dieses Stück ist nicht mehr da", "Этой вещи уже нет")), el("p", { class: "lead" }, L("Vielleicht passt etwas anderes.", "Возможно, подойдёт что-то другое.")), el("p", { class: "wege" }, el("a", { class: "knopf", href: "moebel.html" }, L("Zu den Möbeln", "К мебели"))))); return; }
  document.title = `${W(a.name)}, ${R.eur(a.preis)}, MebliService`;
  const gross = el("img", { src: R.bild(a.fotos[0]), alt: W(a.name), width: a.fotos[0][1], height: a.fotos[0][2] });
  const klein = a.fotos.length > 1 ? el("div", { class: "klein" }, a.fotos.map((f, i) => el("button", { type: "button", "aria-pressed": String(!i), "aria-label": L(`Foto ${i + 1}`, `Фото ${i + 1}`), onclick: e => { gross.src = R.bild(f); gross.width = f[1]; gross.height = f[2]; klein.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); } }, el("img", { src: R.bild(f), alt: "" })))) : null;
  const merk = el("button", { type: "button", class: "knopf", onclick: () => { R.merken(a.id); stand(); } }), weiter = el("a", { class: "weiter", href: "anfrage.html" }, L("Zur Merkliste und anfragen", "К списку и заявке"));
  const stand = () => { const an = R.gemerkt(a.id); merk.textContent = an ? L("Von der Merkliste nehmen", "Убрать из списка") : L("Auf die Merkliste", "Добавить в список"); merk.classList.toggle("rand", an); weiter.hidden = !an; }; stand();
  const zeile = (k, v) => v ? el("div", null, el("dt", null, k), el("dd", null, v)) : null, cm = n => n ? `${n} ${L("cm", "см")}` : "";
  const bereich = Object.keys(D.bereich).find(b => D.bereich[b].includes(a.art)), geraet = bereich === "geraete";
  const seite = bereich === "kuechen" ? "kuechen.html" : `${bereich}.html?art=${a.art}`;
  function zeichnung() {
    if (!a.h || !a.b || a.art === "bett") return null;
    const raum = Math.max(250, a.h + 15), breit = a.b + 200, g = sv("svg", { viewBox: `-14 -14 ${breit + 28} ${raum + 44}`, role: "img", "aria-label": L(`${a.b} cm breit, ${a.h} cm hoch, neben einer 2 m hohen Tür`, `Ширина ${a.b} см, высота ${a.h} см, рядом дверь высотой 2 м`) });
    g.append(sv("path", { d: `M0 0H${breit}V${raum}H0z`, class: "wand" }), sv("path", { d: `M${breit - 126} ${raum}V${raum - 200}h86V${raum}`, class: "tuerz" }), sv("circle", { cx: breit - 116, cy: raum - 102, r: 3, class: "griff" }), sv("rect", { x: 30, y: raum - a.h, width: a.b, height: a.h, class: "stueck" }));
    const t = (x, y, s, k = "", w = "middle") => { const n = sv("text", { x, y, class: k, "text-anchor": w }); n.textContent = s; g.append(n); };
    t(30 + a.b / 2, raum - a.h / 2 + 6, `${a.b} × ${a.h}`, "hell"); t(breit - 83, raum + 22, L("Tür 2 m", "Дверь 2 м")); t(30 + a.b / 2, raum + 22, raum > 250 ? "" : L("Raum 2,50 m", "Потолок 2,50 м"));
    return el("section", { class: "massstab" }, el("div", { class: "innen" }, el("div", null, el("h2", null, L("So groß ist es im Zimmer", "Как это выглядит в комнате")), el("p", { class: "lead" }, L("Im Maßstab gezeichnet, neben einer normalen Zimmertür.", "Нарисовано в масштабе рядом с обычной дверью.")), a.h > 215 ? el("p", null, L(`${a.h} cm sind hoch. Messen Sie bitte die Raumhöhe an der Stelle, wo der Schrank stehen soll.`, `${a.h} см это много. Измерьте высоту потолка там, где будет стоять шкаф.`)) : null), g));
  }
  ort.replaceChildren(el("section", { class: "innen stueck-kopf" }, el("div", { class: "fotos" }, gross, klein),
    el("div", null, el("a", { class: "weiter zurueck", href: seite }, W(D.arten[a.art])), el("h1", null, W(a.name)), el("p", { class: "preis" }, R.eur(a.preis), a.ohne ? el("small", null, L(`ohne Matratze ${R.eur(a.ohne)}`, `без матраса ${R.eur(a.ohne)}`)) : null),
      W(a.text) ? el("p", null, W(a.text)) : null,
      a.status === "frei" ? el("p", { class: "wege" }, merk, weiter) : el("p", { class: "hinweis" }, a.status === "reserviert" ? L("Gerade reserviert.", "Сейчас в резерве.") : L("Schon verkauft.", "Уже продано.")),
      el("dl", null, zeile(L("Nummer", "Номер"), a.nr), zeile(L("Breite", "Ширина"), a.art !== "bett" && cm(a.b)), zeile(L("Höhe", "Высота"), cm(a.h)), zeile(L("Tiefe", "Глубина"), cm(a.t)), zeile(L("Liegefläche", "Спальное место"), a.bett ? cm(a.bett) : ""), zeile(L("Zustand", "Состояние"), L("gebraucht", "б/у")),
        zeile(L("Lieferung", "Доставка"), geraet ? L("Bringen, hochtragen, anschließen. Keine Selbstabholung.", "Привезём, занесём, подключим. Без самовывоза.") : L("Bringen, hochtragen, aufbauen. Keine Selbstabholung.", "Привезём, занесём, соберём. Без самовывоза.")), geraet ? zeile(L("Testzeit", "Проверка"), L("14 Tage, wenn wir anschließen", "14 дней, если подключаем мы")) : null, zeile(L("Zahlung", "Оплата"), L("Mit Rechnung, auch fürs Jobcenter. Raten möglich.", "С чеком, в том числе для Jobcenter. Возможна рассрочка."))))), zeichnung() || "");
})();
