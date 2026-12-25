/* Startseite: Das Bild wächst mit dem Kätzchen, darunter die Waage. Danach Liste und Warteliste. */
(() => {
  "use strict";
  const { L, W, el } = R, $ = s => document.querySelector(s), buehne = $(".buehne"), rahmen = $(".rahmen"), waage = $(".waage"), bilder = [...rahmen.children], tafeln = [...document.querySelectorAll(".tafel")];
  const gramm = $(".gramm"), woche = $(".woche"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  const G = [95, 172, 255, 345, 450, 560, 690, 830, 980, 1130, 1290, 1440, 1590];
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = t => t * t * (3 - 2 * t), misch = (a, b, t) => a + (b - a) * t;
  let raf = 0, p = 0, letzte = 0, akt = 0;
  /* Vier Halte: Scrollstück 0..3, dazwischen wächst das Bild */
  function malen(ts) {
    const dt = Math.min(60, letzte ? ts - letzte : 16); letzte = ts;
    const soll = ruhig.matches ? 0 : klemm(-buehne.getBoundingClientRect().top / (buehne.offsetHeight - innerHeight)) * 3;
    p += (soll - p) * (1 - Math.exp(-dt / 80)); if (Math.abs(soll - p) < .001) p = soll;
    const i = Math.min(2, Math.floor(p)), q = p >= 3 ? 3 : i + weich(klemm((p - i - .22) / .56)), w = q * 4;
    const B = innerWidth, H = innerHeight, schmal = B < 900, kopf = 72;
    /* klein: Handfläche. Danach wächst die Kante mit, am Ende füllt das Bild den Schirm */
    const k = misch(schmal ? .3 : .34, schmal ? .46 : .74, klemm(q / 2)) * H, voll = weich(klemm(q - 2));
    const b0 = Math.min(k * misch(1, schmal ? 1 : 1.25, klemm(q - 1)), B * (schmal ? .88 : .46)), boden = H * (schmal ? .87 : .86);
    const mitte = schmal ? B / 2 : B * .72, ziel = schmal ? [0, H * .44, B, H * .56] : [0, 0, B, H];
    const von = [mitte - b0 / 2, boden - k, b0, k], r = von.map((v, j) => misch(v, ziel[j], voll));
    rahmen.style.transform = `translate(${r[0]}px,${r[1]}px)`; rahmen.style.width = r[2] + "px"; rahmen.style.height = r[3] + "px"; rahmen.style.borderRadius = `${misch(24, 0, voll)}px`;
    bilder.forEach((im, j) => { im.style.opacity = j === 0 ? 1 : weich(klemm((q - j + .56) / .2)); im.style.transform = `scale(${1 + Math.max(0, j - q) * .12})`; });
    waage.style.width = Math.max(Math.min(420, B * .72), b0 * 1.05) + "px"; waage.style.transform = `translate(${mitte}px,${boden}px) translateX(-50%)`; waage.style.opacity = 1 - klemm(voll * 3);
    const g = Math.min(11, Math.floor(w)); gramm.textContent = R.gewicht(misch(G[g], G[g + 1], w - g));
    woche.textContent = w < .15 ? L("Tag 1", "День 1") : L(`Woche ${Math.max(1, Math.round(w))}`, `${Math.max(1, Math.round(w))}-я неделя`);
    const n = Math.round(q); if (n !== akt) { akt = n; tafeln.forEach((t, j) => { t.classList.toggle("an", j === n); t.inert = j !== n; }); }
    raf = p !== soll ? requestAnimationFrame(malen) : 0; if (!raf) letzte = 0;
  }
  const bitte = () => { if (!raf) raf = requestAnimationFrame(malen); };
  buehne.classList.toggle("fest", ruhig.matches); ruhig.addEventListener("change", () => { buehne.classList.toggle("fest", ruhig.matches); bitte(); });
  tafeln.forEach((t, j) => { t.inert = j > 0; });
  addEventListener("scroll", bitte, { passive: true }); addEventListener("resize", bitte); bitte();

  /* ---------- Kätzchen ---------- */
  const liste = $("#liste"), filter = $(".filter"); let nur = "frei";
  function mal() {
    const l = R.lesen().katzen.filter(k => nur === "alle" ? k.status !== "weg" : k.status === "frei").sort((a, b) => a.geboren.localeCompare(b.geboren));
    liste.replaceChildren(...l.map(k => el("li", { class: k.status }, el("a", { href: `katze.html?id=${encodeURIComponent(k.id)}` }, el("img", { src: R.bild(k), alt: "", width: 1400, height: 1120, loading: "lazy" }),
      el("div", null, el("h3", null, W(k.name)), el("p", { class: "preis" }, R.eur(k.preis)), el("p", null, `${W(k.farbe)}, ${R.art(k)}, ${R.wochen(R.alter(k))}`), el("p", { class: "stand" }, k.status === "frei" ? R.bereit(k) : R.status(k)))))));
    if (!l.length) liste.append(el("li", { class: "leer" }, L("Gerade sind alle Kätzchen vergeben. ", "Сейчас все котята уже нашли дом. "), el("a", { href: "#warteliste" }, L("Auf die Warteliste", "Записаться в лист ожидания"))));
  }
  filter.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; nur = b.value; filter.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); mal(); });
  mal(); addEventListener("storage", mal); addEventListener("pageshow", e => e.persisted && mal());

  /* ---------- Warteliste ---------- */
  const pers = R.person(), o = l => l.map(([v, t]) => el("option", { value: v }, t));
  const farbe = R.feld(L("Farbe", "Окрас"), {}, { art: "select", kids: o([["", L("Egal", "Любой")], ["Blau", L("Blau", "Голубой")], ["Lilac", L("Lilac", "Лиловый")], ["Golden", L("Golden", "Золотой")]]) });
  const w = R.feld(L("Junge oder Mädchen", "Мальчик или девочка"), {}, { art: "select", kids: o([["", L("Egal", "Неважно")], ["m", L("Junge", "Мальчик")], ["w", L("Mädchen", "Девочка")]]) });
  const form = el("form", { novalidate: true, onsubmit: e => { e.preventDefault(); if (!R.pruefe(pers)) return;
    R.aendern(s => { s.warte.push({ id: R.nr(s.warte), name: pers.name.v, tel: pers.tel.v, farbe: farbe.input.value, w: w.input.value, text: "", made: Date.now() }); });
    const ok = el("div", { class: "fertig", tabindex: "-1" }, el("h3", null, L("Sie stehen auf der Liste", "Вы в списке")), el("p", null, L("Wir melden uns, sobald es Fotos gibt.", "Напишем, как только появятся фото."))); form.replaceWith(ok); ok.focus(); } },
    el("div", { class: "zwei" }, farbe.wrap, w.wrap), pers.name.wrap, pers.tel.wrap, el("button", { class: "knopf", type: "submit" }, L("Auf die Warteliste", "В лист ожидания")));
  $("#warteform").append(form);
})();
