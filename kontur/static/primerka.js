/* Anprobe: Farbton, Technik und Dichte am Foto, mit Schieber "до и после". Auswahl wandert in die Anfrage. */
(() => {
  "use strict";
  const { el } = B, box = document.querySelector("[data-primerka]"), nur = box.dataset.primerka.split(","), F = Litso.FARBE, V = Litso.BLICK, NAME = { brovi: "Брови", resnitsy: "Межресничка", guby: "Губы" };
  const g = B.merk("primerka") || {}, ist = { brovi: { an: true, art: "volos", ton: "kashtan", st: 80 }, resnitsy: { an: true, ton: "cherny", st: 80 }, guby: { an: true, ton: "roza", st: 75 } }; for (const z in ist) if (g[z] && F[z][g[z].ton]) Object.assign(ist[z], g[z]); if (nur.length < 3) nur.forEach(z => { ist[z].an = true; });
  let zone = nur[0], teil = 1, cam = null, raf = 0; const cv = el("canvas", { role: "img", "aria-label": "Лицо с выбранным оттенком" }), griff = el("input", { type: "range", min: 0, max: 100, value: 100, "aria-label": "Сравнить до и после", class: "griff" }), linie = el("i", { class: "trenn", "aria-hidden": "true" }), schilder = el("div", { class: "vn", "aria-hidden": "true" }, el("span", null, "После"), el("span", null, "До"));
  const rechts = el("div", { class: "pr-r" }), buehne = el("div", { class: "pr-l" }, cv, linie, schilder, el("div", { class: "griff-b" }, el("span", null, "До"), griff, el("span", null, "После"))); box.append(buehne, rechts);
  const L = Litso(cv, () => los());
  function ziel() { const [x, y, b] = V[zone === "resnitsy" ? "glaza" : nur.length > 1 && zone === "alles" ? "alles" : zone], { W, H } = L; return { x, y, k: Math.max(W / b, H / (zone === "guby" ? 900 : 1500)), ax: W / 2, ay: H * .47 }; }
  function malen() {
    raf = 0; const z = ziel(); let mehr = false; if (!cam || B.ruhig) cam = z; else for (const k in z) { const d = z[k] - cam[k]; if (Math.abs(d) > Math.abs(z[k]) * .0008) { cam[k] += d * .16; mehr = true; } else cam[k] = z[k]; }
    const lagen = Object.keys(ist).filter(n => ist[n].an && nur.includes(n)).map(n => ({ m: Litso.LAGE(n, ist[n].art), farbe: F[n][ist[n].ton][1], st: ist[n].st / 100, auf: 1 }));
    L.malen(cam, lagen, teil < 1 ? L.W * teil : undefined); linie.style.left = teil * 100 + "%"; linie.hidden = schilder.hidden = teil >= 1 || teil <= 0; schilder.style.left = teil * 100 + "%"; if (mehr) los();
  }
  const los = () => { if (!raf) raf = requestAnimationFrame(malen); };
  griff.addEventListener("input", () => { teil = griff.value / 100; los(); });
  const sag = () => nur.filter(z => ist[z].an).map(z => `${NAME[z].toLowerCase()}: ${F[z][ist[z].ton][0].toLowerCase()}${z === "brovi" ? ist[z].art === "pudra" ? ", пудра" : ", волоски" : ""}`).join("; ");
  function regler() {
    const s = ist[zone], merk = fokus => { B.merk("primerka", ist); regler(); los(); const n = fokus && rechts.querySelector(fokus); if (n) n.focus(); };
    const st = el("input", { type: "range", min: 35, max: 100, value: s.st, id: "dicht", disabled: !s.an, oninput: e => { s.st = +e.target.value; B.merk("primerka", ist); los(); } });
    rechts.replaceChildren(...[nur.length > 1 ? el("div", { class: "wahl zonen", role: "group", "aria-label": "Зона" }, nur.map(z => el("button", { type: "button", "data-z": z, "aria-pressed": String(z === zone), onclick: () => { zone = z; regler(); los(); rechts.querySelector(`[data-z=${z}]`).focus(); } }, NAME[z]))) : null,
      zone === "brovi" ? el("div", { class: "feld" }, el("p", { class: "titel-f" }, "Техника"), el("div", { class: "wahl" }, [["volos", "Волоски", "тонкие штрихи"], ["pudra", "Пудра", "мягкая тень"]].map(([v, t, u]) => el("button", { type: "button", "data-a": v, "aria-pressed": String(s.art === v), onclick: () => { s.art = v; s.an = true; merk(`[data-a=${v}]`); } }, t, el("small", null, u))))) : null,
      el("div", { class: "feld" }, el("p", { class: "titel-f" }, "Оттенок"), el("div", { class: "toene" }, Object.entries(F[zone]).map(([k, [n, f]]) => { const p = el("i"); p.style.background = f; return el("button", { type: "button", "data-t": k, "aria-pressed": String(s.an && s.ton === k), onclick: () => { s.ton = k; s.an = true; merk(`[data-t=${k}]`); } }, p, n); }))),
      el("div", { class: "feld" }, el("label", { for: "dicht" }, "Насыщенность"), st), nur.length > 1 ? el("button", { type: "button", class: "knopf leer aus-k", onclick: () => { s.an = !s.an; merk(".aus-k"); } }, s.an ? `Убрать: ${NAME[zone].toLowerCase()}` : `Вернуть: ${NAME[zone].toLowerCase()}`) : null,
      el("p", { class: "stand-p", role: "status" }, sag() || "Пока без цвета"), el("a", { class: "knopf", href: "zapis.html?p=" + nur.join(",") }, "Записаться с этим оттенком")].filter(Boolean));
  }
  new ResizeObserver(() => { L.mess(); cam = null; malen(); }).observe(buehne); regler(); L.anfang(innerWidth * Math.min(2, devicePixelRatio || 1) > 1500);
})();
