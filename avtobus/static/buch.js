/* Заявка: форма зліва, квиток справа заповнюється одразу. */
(() => {
  "use strict";
  const { el, feld, zaehler, D } = B, q = new URLSearchParams(location.search), f = document.querySelector("#buch"), rechts = document.querySelector(".karta-h"), aus = B.lesen().aus;
  const zahl = (k, v) => q.has(k) ? Math.max(0, Math.min(20, parseInt(q.get(k), 10) || 0)) : v;
  const b = { her: q.get("her") === "1", z: B.stadt(q.get("z")) ? q.get("z") : "", zort: "", do: B.land(q.get("do")) && !aus.includes(q.get("do")) ? q.get("do") : "", ort: (q.get("ort") || "").slice(0, 60), datum: "", flex: false, zurueck: "", e: zahl("e", 1), k: zahl("k", 0), p: zahl("p", 0), alter: "", name: "", tel: "", kanal: "Telegram", text: "" };
  const wahl = (titel, l, k) => { const x = feld(titel, { name: k }, { art: "select", kids: [el("option", { value: "" }, "Оберіть"), l.map(o => el("option", { value: o.id }, o.n))] }); x.input.value = b[k]; x.input.addEventListener("change", () => { b[k] = x.input.value; malen(); }); return x; };
  const text = (titel, k, attr, opt) => { const x = feld(titel, { name: k, ...attr }, opt); x.input.addEventListener("input", () => { b[k] = x.input.value.trim(); malen(); }); return x; };
  const haken = (titel, fn) => el("label", { class: "haken" }, el("input", { type: "checkbox", onchange: e => { fn(e.target.checked); malen(); } }), el("span", null, titel));
  const z = wahl("Місто в Україні", D.stadt, "z"), zort = text("Яке саме місто?", "zort", { maxlength: 60 }), l = wahl("Країна", [...D.land].filter(x => !aus.includes(x.id)).sort((a, c) => a.n.localeCompare(c.n, "uk")), "do"), ort = text("Місто в цій країні", "ort", { maxlength: 60, placeholder: "Наприклад, Франкфурт" }, { frei: true });
  const dat = text("Коли їдете", "datum", { type: "date", min: B.today(), max: B.plus(B.today(), 365) }), zur = text("Дата повернення", "zurueck", { type: "date", min: B.today(), max: B.plus(B.today(), 365) }, { frei: true });
  const alter = text("Скільки років дітям", "alter", { maxlength: 40, placeholder: "Наприклад, 4 і 9" }), name = text("Ім’я пасажира", "name", { maxlength: 60, autocomplete: "name" }), tel = text("Телефон або нік у Telegram", "tel", { maxlength: 34, autocomplete: "tel", placeholder: "+380 або @nik" }), msg = text("Багаж і побажання", "text", { maxlength: 500, rows: 3 }, { art: "textarea", frei: true });
  const kanal = (ort.input.value = b.ort, el)("fieldset", { class: "kanal" }, el("legend", null, "Де вам відповісти"), ["Telegram", "Viber", "WhatsApp", "Дзвінок"].map(k => el("label", null, el("input", { type: "radio", name: "kanal", value: k, checked: k === b.kanal, onchange: () => { b.kanal = k; } }), el("span", null, k))));
  const richtung = el("div", { class: "filter", role: "group", "aria-label": "Напрямок" }, [["З України", false], ["В Україну", true]].map(([t, h]) => el("button", { type: "button", "aria-pressed": String(b.her === h), onclick: e => { b.her = h; [...richtung.children].forEach(x => x.setAttribute("aria-pressed", String(x === e.currentTarget))); ordnen(); malen(); } }, t)));
  const paar = el("div", { class: "paar" }), a1 = el("div", null, z.wrap, zort.wrap), a2 = el("div", null, l.wrap, ort.wrap), err = el("p", { class: "err gross", role: "alert" }), leute = el("p", { class: "err" });
  const ordnen = () => paar.replaceChildren(...(b.her ? [a2, a1] : [a1, a2]));
  const mehr = k => v => { b[k] = v; leute.textContent = ""; malen(); };
  function malen() { zort.wrap.hidden = b.z !== "inshe"; alter.wrap.hidden = !b.k; zur.wrap.hidden = !b.hin; rechts.replaceChildren(B.karta(b)); }
  f.append(el("h2", null, "Дорога"), richtung, paar, el("div", { class: "paar" }, dat.wrap, zur.wrap), haken("Можу на день раніше чи пізніше", v => { b.flex = v; }), haken("Потрібна й дорога назад", v => { b.hin = v; if (!v) { b.zurueck = ""; zur.input.value = ""; } }),
    el("h2", null, "Хто їде"), zaehler("Дорослі", b.e, 0, mehr("e")), zaehler("Діти", b.k, 0, mehr("k"), "зі знижкою"), zaehler("Пенсіонери", b.p, 0, mehr("p"), "зі знижкою"), leute, alter.wrap,
    el("h2", null, "Куди відповісти"), el("div", { class: "paar" }, name.wrap, tel.wrap), kanal, msg.wrap, err, el("button", { class: "knopf" }, "Надіслати заявку"), el("p", { class: "klein" }, "Це ще не покупка. Спершу отримаєте час і ціну."));
  f.addEventListener("submit", e => {
    e.preventDefault(); const t = B.today(), fehler = [];
    const pr = (x, ok, s) => { x.set(ok ? "" : s); if (!ok) fehler.push(x.input); };
    pr(z, b.z, "Оберіть місто."); pr(zort, b.z !== "inshe" || b.zort.length > 1, "Напишіть назву міста."); pr(l, b.do, "Оберіть країну."); pr(dat, b.datum && b.datum >= t, b.datum ? "Ця дата вже минула." : "Оберіть дату.");
    pr(zur, !b.zurueck || b.zurueck >= (b.datum || t), "Повернення має бути пізніше за виїзд."); leute.textContent = B.zahl(b) ? "" : "Додайте хоча б одного пасажира."; if (!B.zahl(b)) fehler.push(f.querySelector(".zaehler button:last-child"));
    pr(alter, !b.k || /\d/.test(b.alter), "Вкажіть вік, від нього залежить знижка."); pr(name, b.name.length > 1, "Напишіть ім’я."); pr(tel, B.kontaktOk(b.tel), "Потрібен номер телефону або нік, що починається з @.");
    err.textContent = fehler.length ? "Перевірте, будь ласка, позначені поля." : "";
    if (fehler.length) { fehler[0].focus(); return; }
    if (!b.k) b.alter = ""; if (b.z !== "inshe") b.zort = "";
    location.href = "zayavka.html#" + B.buchen(b);
  });
  ordnen(); malen();
})();
