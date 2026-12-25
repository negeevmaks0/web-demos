/* Termin buchen. Die Adresse kann Leistungen, Tag, Zeit und Felder mitbringen: ?l=1,2&d=...&t=600&f.id=Wert */
(() => {
  "use strict";
  const { el, long, hm, dur, slots } = K, root = K.root();
  if (!root) return;
  const q = new URLSearchParams(location.search), set = new Set(), keys = K.keyer();
  let S, ui, day = null, time = q.has("t") ? +q.get("t") : null, who = 0, site = null, mon = "", all = false, wished = time, drop = false;

  async function start() {
    root.replaceChildren(K.skeleton(5));
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    if (!S.services.length) return root.replaceChildren(el("p", { class: "k-empty" }, `Zurzeit kann online nichts gebucht werden. `, K.mailUs("Schreiben Sie uns"), "."));
    const ids = q.has("l") ? q.get("l").split(",").map(Number) : [S.services[0].id];
    drop = !!S.dropoff && time === null;
    site = (S.sites || []).find(x => x.id === q.get("o")) || (S.sites || [])[0] || null;
    build();
    ids.filter(id => S.services.some(s => s.id === id)).forEach(id => ui.pick.choose(id, true));
    day = (S.days.find(d => d.date === q.get("d")) || {}).date || null;
    ui.pick.sync();
    render();
  }

  function build() {
    const w = S.worte, u = ui = {};
    u.pick = K.picker(S.services, set, render, s => [s.text, dur(s.min)].filter(Boolean).join(", "));
    u.days = el("div", { class: "k-days", role: "group", "aria-label": "Tag" });
    /* Monatsblatt mit Pfeilen, darüber der früheste freie Termin */
    const turn = n => () => { const l = months(); mon = l[l.indexOf(mon) + n] || mon; render(); };
    u.month = el("p", { class: "k-monat", "aria-live": "polite" });
    u.back = el("button", { type: "button", "data-f": "mb", "aria-label": "Monat zurück", onclick: turn(-1) }, "‹");
    u.next = el("button", { type: "button", "data-f": "mn", "aria-label": "Monat weiter", onclick: turn(1) }, "›");
    u.first = el("button", { type: "button", class: "k-frueh", "data-f": "ff" });
    u.more = el("button", { type: "button", class: "k-link", "data-f": "tm", onclick: () => { all = true; render(); const b = u.times.querySelector("button"); if (b) b.focus(); } }, "Alle Uhrzeiten zeigen");
    u.times = el("div", { class: "k-chips", role: "group", "aria-label": "Uhrzeit", tabindex: -1 });
    u.hint = el("p", { class: "k-hint", role: "status" });
    u.help = el("p", { class: "k-hint" });
    u.team = null;
    if (w.person && S.team.length > 1) {
      const sel = u.teamSelect = el("select", { id: "k-team", onchange: e => { who = +e.target.value; render(); } },
        el("option", { value: 0 }, "Egal, wer frei ist"), S.team.map(t => el("option", { value: t.id }, t.name)));
      sel.value = who;
      u.team = el("div", { class: "k-field" }, el("label", { for: "k-team" }, w.person), sel);
    }
    /* Standort: freie Tage gelten immer nur für den gewählten */
    u.sites = !site || S.sites.length < 2 ? null : el("fieldset", { class: "k-modes k-sites" }, el("legend", { class: "k-sr" }, "Standort"),
      S.sites.map(x => el("label", null, el("input", { type: "radio", name: "k-site", checked: x === site, onchange: () => { site = x; time = null; who = 0; render(); } }), el("span", null, el("b", null, x.name), el("span", { class: "k-note" }, `${x.strasse}, ${x.ort}`)))));
    /* Abgabe am Morgen: der Beginn ist dann die letzte freie Zeit bis S.dropoff.until, gewählt wird nur der Tag */
    u.modes = !S.dropoff ? null : el("fieldset", { class: "k-modes" }, el("legend", { class: "k-sr" }, "Bringen oder Uhrzeit"),
      [[true, S.dropoff.text], [false, S.dropoff.other]].map(([on, text]) => el("label", null, el("input", { type: "radio", name: "k-mode", checked: drop === on, onchange: () => { drop = on; time = null; render(); } }), text)));
    u.total = el("p", { class: "k-total" }); u.when = el("p", { class: "k-when" }); u.what = el("p", { class: "k-what" });
    u.extras = K.extras(S.fields, q);
    u.contact = K.contact();
    u.err = K.alertBox();
    u.send = el("button", { class: "k-btn k-wide", type: "submit" }, `${w.termin} buchen`);
    u.form = el("form", { class: "k-step k-sum", id: "k-form", novalidate: true, "aria-labelledby": "k-h3" },
      el("h2", { id: "k-h3" }, "3. Ihre Angaben"),
      el("div", { class: "k-summary", "aria-live": "polite" }, u.total, u.when, u.what),
      u.extras.box, u.contact.nodes, u.err, u.send,
      el("p", { class: "k-help" }, `Ohne Anmeldung, ${w.zahlung}. Sie können ${K.cancelText()} kostenlos absagen.`), K.privacy());
    const submit = K.once(u.send, book);
    u.form.addEventListener("submit", e => { e.preventDefault(); submit(); });
    u.dockText = el("span"); u.dockGo = el("button", { type: "button", class: "k-btn" });
    u.dock = el("div", { class: "k-dockbar", hidden: true }, u.dockText, u.dockGo);
    u.s1 = el("section", { class: "k-step", id: "k-what", "aria-labelledby": "k-h1" }, el("h2", { id: "k-h1" }, `1. ${w.leistungen} wählen`), u.pick.box);
    u.s2 = el("section", { class: "k-step", id: "k-time", "aria-labelledby": "k-h2" }, el("h2", { id: "k-h2" }, site && S.sites.length > 1 ? "2. Wo und wann passt es?" : "2. Wann passt es?"), u.sites, u.modes, u.team, u.first,
      el("div", { class: "k-wann" }, el("div", { class: "k-kalender" }, el("div", { class: "k-kopf" }, u.month, u.back, u.next), u.days), el("div", null, u.times, u.more)), u.hint, u.help);
    root.replaceChildren(el("div", { class: "k-cols" }, u.s1, u.s2, u.form), u.dock);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { u.sendSeen = es[0].isIntersecting; dock(); }).observe(u.send);
  }

  const times = (date, ids) => { const l = slots(date, ids, who || (site ? site.team : 0)); return drop ? l.filter(m => m <= S.dropoff.until).slice(-1) : l; };
  const months = () => [...new Set(S.days.map(d => d.date.slice(0, 7)))];
  const free = (d, ids) => times(d.date, ids).length > 0;

  function render() {
    const a = document.activeElement, keep = a && a.dataset && a.dataset.f;
    const picked = ui.pick.picked(), ids = picked.map(s => s.id), len = picked.reduce((n, s) => n + s.min, 0), tooLong = len > S.max_minutes;
    const able = t => (!site || site.team.includes(t)) && picked.every(s => !s.team || s.team.includes(t));
    if (who && !able(who)) who = 0;
    if (ui.teamSelect) { ui.teamSelect.value = who; [...ui.teamSelect.options].forEach(o => { o.disabled = +o.value > 0 && !able(+o.value); }); }
    const nobody = picked.length > 0 && !S.team.some(t => able(t.id));
    const open = S.days.filter(d => !tooLong && (!len || free(d, ids)));
    let note = "";
    if (len && !tooLong && open.length && !open.some(d => d.date === day)) {
      const old = day;
      day = (open.find(d => d.date > (old || "")) || open[0]).date;
      if (old) note = `Am ${K.short(old)} ist für ${dur(len)} nichts frei. Der nächste freie Tag ist ${long(day)}.`;
    }
    ui.err.textContent = "";
    ui.extras.show(picked);
    if (!day && !len) day = (S.days[0] || {}).date || null;
    if (!day && open.length) day = open[0].date;
    const ms = months();
    if (day && day !== ui.lastDay) mon = day.slice(0, 7);
    ui.lastDay = day;
    if (!ms.includes(mon)) mon = ms[0] || "";
    ui.days.replaceChildren(...(mon ? sheet(ids, len, tooLong) : []));
    ui.back.disabled = ms.indexOf(mon) < 1; ui.next.disabled = ms.indexOf(mon) >= ms.length - 1;

    const list = !tooLong && day ? times(day, ids) : [];
    const early = len && open.length ? [open[0].date, times(open[0].date, ids)[0]] : null;
    ui.first.hidden = !early || drop || (day === early[0] && time === early[1]);
    if (early) { ui.first.replaceChildren("Frühester Termin: ", el("b", null, `${long(early[0])}, ${hm(early[1])} Uhr`)); ui.first.onclick = () => { [day, time] = early; render(); }; }
    if (wished !== null && len && !list.includes(wished)) note = note || `${hm(wished)} Uhr ist nicht mehr frei. Bitte wählen Sie eine andere Uhrzeit.`;
    wished = null;
    if (!list.includes(time)) time = null;
    if (drop && list.length) time = list[0];
    ui.times.hidden = drop;
    /* Viele freie Zeiten: erst volle und halbe Stunden, nach Tageszeit geordnet */
    const few = all || list.length <= 14 ? list : list.filter((m, i) => !i || m % 30 === 0 || m === time);
    ui.more.hidden = drop || few.length === list.length;
    ui.times.replaceChildren(...[["Vormittag", 0, 720], ["Nachmittag", 720, 1020], ["Abend", 1020, 1440]].flatMap(([name, a, b]) => {
      const part = few.filter(m => m >= a && m < b);
      return part.length ? [el("p", { class: "k-zeit" }, name), ...part.map(m => el("button", { type: "button", "data-f": "t" + m, "aria-pressed": String(m === time), onclick: () => { time = m; render(); } }, hm(m)))] : [];
    }));

    const w = S.worte, help = [];
    let hint = note;
    if (!picked.length) hint = `Bitte wählen Sie zuerst bei „${w.leistungen}“ etwas aus.`;
    else if (tooLong) { hint = `Online sind höchstens ${dur(S.max_minutes)} am Stück buchbar. Bitte wählen Sie etwas ab oder `; help.push(K.mailUs("schreiben Sie uns"), "."); }
    else if (nobody && site && S.sites.some(x => x.team.some(t => picked.every(s => !s.team || s.team.includes(t))))) hint = `In ${site.name} machen wir das nicht. Bitte wählen Sie einen anderen Standort.`;
    else if (nobody) { hint = "Diese Kombination passt nicht in einen Termin. Bitte wählen Sie etwas ab oder "; help.push(K.mailUs("schreiben Sie uns"), "."); }
    else if (!open.length && drop) hint = `Für „${S.dropoff.text}“ ist in den nächsten Tagen nichts frei. Bitte wählen Sie „${S.dropoff.other}“.`;
    else if (!open.length) {
      hint = `Für ${dur(len)} ist in den nächsten Tagen nichts frei. Bitte wählen Sie weniger${who ? " oder bei „" + w.person + "“ eine andere Auswahl" : ""}. Oder `;
      help.push(K.mailUs("schreiben Sie uns"), ".");
    }
    ui.hint.textContent = hint; ui.help.replaceChildren(...help);

    const sum = K.total(picked);
    ui.total.textContent = sum.text;
    ui.what.textContent = picked.length ? picked.map(s => s.name).join(", ") + ", " + dur(len) : "Noch nichts gewählt";
    ui.when.textContent = !day || (len && !open.length) ? "Noch kein freier Tag" : time === null ? long(day) + ", noch ohne Uhrzeit" : drop ? `${long(day)}, bis ${hm(time)} Uhr bringen` : S.dropoff ? `${long(day)}, ${hm(time)} Uhr` : `${long(day)}, ${hm(time)} bis ${hm(time + len)} Uhr`;
    ui.len = len; ui.sumText = sum.text;
    dock();
    if (keep) { const b = root.querySelector(`[data-f="${keep}"]`); if (b && b !== document.activeElement) b.focus({ preventScroll: true }); }
    K.emit("kern:change", { services: ids, date: day, start: time, dropoff: drop, team: who, minutes: len, price: sum.cents, extra: ui.extras.values() });
  }

  /* Ein Monat von Montag bis Sonntag. Knöpfe sind nur Tage, an denen geöffnet ist. */
  function sheet(ids, len, tooLong) {
    const [y, m] = mon.split("-").map(Number), start = (new Date(y, m - 1, 1).getDay() + 6) % 7, byDate = new Map(S.days.map(d => [d.date, d]));
    ui.month.textContent = `${K.MN[m - 1]} ${y}`;
    const cells = [1, 2, 3, 4, 5, 6, 0].map(i => el("span", { class: "k-wt", "aria-hidden": "true" }, K.DN[i].slice(0, 2)));
    for (let n = 1; n <= new Date(y, m, 0).getDate(); n++) {
      const date = `${mon}-${String(n).padStart(2, "0")}`, d = byDate.get(date), ok = d && !tooLong && (!len || free(d, ids));
      cells.push(d ? el("button", { type: "button", "data-f": "d" + date, disabled: !ok, "aria-pressed": String(date === day), "aria-label": long(date) + (ok ? "" : ", nichts frei"), onclick: () => { day = date; render(); } }, String(n)) : el("span", { class: "k-zu", "aria-hidden": "true" }, String(n)));
      if (n === 1) cells[7].classList.add("k-ab" + start);
    }
    return cells;
  }

  /* Leiste unten auf dem Telefon: immer der nächste Schritt */
  function dock() {
    if (!ui) return;
    const next = !ui.len ? [ui.s1, `${S.worte.leistung} wählen`] : time === null ? [ui.s2, "Zeit wählen"] : [ui.form, "Weiter"];
    ui.dock.hidden = !!ui.sendSeen;
    ui.dockText.textContent = ui.len ? `${ui.sumText}, ${dur(ui.len)}` : "Nichts gewählt";
    ui.dockGo.textContent = next[1];
    ui.dockGo.onclick = () => {
      next[0].scrollIntoView({ block: "start" });
      const f = next[0].querySelector(next[0] === ui.form ? "input,select" : "input:not(:disabled),button:not(:disabled)");
      if (f) f.focus({ preventScroll: true });
    };
  }

  function showError(msg, target) {
    ui.err.textContent = msg;
    (target || ui.err).focus();
  }

  async function reload() {
    S = await K.load(true);
    if (site) site = S.sites.find(x => x.id === site.id) || S.sites[0] || null;
    for (const id of [...set]) if (!S.services.some(s => s.id === id)) set.delete(id);
    build();
    if (!S.days.some(d => d.date === day)) day = null;
    ui.pick.sync(); render();
  }

  async function book() {
    const picked = ui.pick.picked(), len = ui.len;
    if (!picked.length) return showError(`Bitte wählen Sie bei „${S.worte.leistungen}“ etwas aus.`, ui.pick.box.querySelector("input"));
    if (!ui.times.firstChild) return showError(ui.hint.textContent + (ui.help.textContent ? " " + ui.help.textContent : ""), ui.days.querySelector("button:not(:disabled)"));
    if (time === null) return showError("Bitte wählen Sie eine Uhrzeit.", ui.times.querySelector("button"));
    if (!ui.extras.check() || !ui.contact.check()) return;
    ui.err.textContent = "";
    const body = { services: picked.map(s => s.id), date: day, start: time, ...ui.contact.values(), extra: ui.extras.values(), price: K.total(picked).cents };
    if (who) body.team = who;
    if (site) body.site = site.id;
    try {
      const r = await K.api("bookings", "POST", { key: keys.for(body), ...body });
      keys.reset();
      location.href = "bestaetigung.html#termin=" + encodeURIComponent(r.id);
    } catch (x) {
      const id = String(x.field || "").replace(/^extra\./, ""), f = ui.contact[id] || ui.extras.find(id);
      if (f) return f.fail(x.message);
      if (x.status === 409) {
        /* Stand hat sich geändert: neu laden, Eingaben behalten */
        const old = ui.contact.values(), extra = ui.extras.values();
        time = null;
        try {
          await reload();
          ui.contact.name.input.value = old.name; ui.contact.tel.input.value = old.tel; ui.contact.email.input.value = old.email;
          for (const k in extra) { const e = ui.extras.find(k); if (e) e.input.value = extra[k]; }
        } catch {}
        return showError(x.message + " Die Zeiten sind neu geladen, bitte wählen Sie noch einmal.", ui.times.querySelector("button"));
      }
      showError(x.message);
    }
  }

  /* zurück aus der Bestätigung: Zeiten neu laden */
  addEventListener("pageshow", e => { if (e.persisted && ui) { keys.reset(); time = null; reload().catch(() => {}); } });
  start();
})();
