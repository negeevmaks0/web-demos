/* Tierhotel: Zimmer, Anreise und Abreise im Kalender, Preis je Nacht. Der Server prüft alles noch einmal. */
(() => {
  "use strict";
  const { el, long, short } = K, root = K.root();
  if (!root) return;
  const MN = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const q = new URLSearchParams(location.search), keys = K.keyer();
  const plus = (d, n) => { const x = K.date(d); x.setDate(x.getDate() + n); return K.key(x); };
  let S, ui, room, from = "", to = "", pets = 1, known = null, month = 0;

  async function start() {
    root.replaceChildren(K.skeleton(4));
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    if (!(S.rooms || []).length) return root.replaceChildren(el("p", { class: "k-empty" }, "Zurzeit kann man hier nicht online buchen. ", K.mailUs("Schreiben Sie uns"), "."));
    room = S.rooms.find(r => String(r.id) === q.get("z")) || S.rooms[0];
    build(); render();
  }

  const shut = d => S.hotel.shut.some(c => c.from <= d && d <= c.to);
  /* An diesem Tag kann man bringen oder abholen */
  const open = d => d > S.today && d <= S.hotel.last && !shut(d) && !S.hotel.off.includes(d) && (S.hours[K.date(d).getDay()] || []).length > 0;
  const free = d => !shut(d) && (room.used[d] || 0) + pets <= room.places;
  const nights = (a, b) => { const out = []; for (let d = a; d < b; d = plus(d, 1)) out.push(d); return out; };
  const arrive = d => open(d) && free(d);
  const leave = d => from && d > from && open(d) && nights(from, d).length <= S.hotel.max_nights && nights(from, d).every(free);

  function pick(d) {
    if (from && !to && leave(d)) to = d;
    else { from = d; to = ""; }
    ui.err.textContent = "";
    render();
  }

  function monthOf(offset) {
    const t = K.date(S.today), first = new Date(t.getFullYear(), t.getMonth() + offset, 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells = Array.from({ length: (first.getDay() + 6) % 7 }, () => el("i"));
    for (let n = 1; n <= days; n++) {
      const d = K.key(new Date(first.getFullYear(), first.getMonth(), n)), end = d === from || d === to, can = arrive(d) || !to && leave(d) || end;
      cells.push(el("button", { type: "button", "data-d": d, disabled: !can, "aria-pressed": String(end), class: from && to && d > from && d < to ? "k-drin" : null,
        "aria-label": long(d) + (d === from ? ", bringen" : d === to ? ", abholen" : can ? "" : open(d) ? ", belegt" : ", geschlossen"), onclick: () => pick(d) }, String(n)));
    }
    return el("div", { class: "k-monat" }, el("h3", null, `${MN[first.getMonth()]} ${first.getFullYear()}`),
      el("div", { class: "k-days" }, ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(x => el("span", { "aria-hidden": true }, x)), cells));
  }

  const choice = (label, options, get, set) => {
    const row = el("div", { class: "k-chips", role: "group", "aria-label": label });
    row.append(...options.map(([v, t]) => el("button", { type: "button", "aria-pressed": "false", onclick: () => { set(v); [...row.children].forEach((b, i) => b.setAttribute("aria-pressed", String(options[i][0] === get()))); render(); } }, t)));
    [...row.children].forEach((b, i) => b.setAttribute("aria-pressed", String(options[i][0] === get())));
    return el("div", { class: "k-field" }, el("p", { class: "k-frage" }, label), row);
  };

  function build() {
    const u = ui = {}, most = Math.min(4, Math.max(...S.rooms.map(r => r.places)));
    u.rooms = el("fieldset", { class: "k-set" }, el("legend", null, "1. Zimmer"), S.rooms.map(r => el("label", { class: "k-svc" },
      el("input", { type: "radio", name: "k-zimmer", checked: r === room, onchange: () => { room = r; from = to = ""; render(); } }),
      el("span", { class: "k-svc-name" }, r.name), el("span", { class: "k-svc-price" }, K.euro(r.price) + " je Nacht"), el("span", { class: "k-note" }, r.text))));
    u.pets = choice("Wie viele Tiere?", Array.from({ length: most }, (_, i) => [i + 1, String(i + 1)]), () => pets, v => { pets = v; if (from && !(to ? leave(to) && arrive(from) : arrive(from))) from = to = ""; });
    u.cal = el("div", { class: "k-kal" });
    u.back = el("button", { type: "button", class: "k-btn k-ghost", onclick: () => { month--; render(); } }, "Früher");
    u.next = el("button", { type: "button", class: "k-btn k-ghost", onclick: () => { month++; render(); } }, "Später");
    u.hint = el("p", { class: "k-hint", role: "status" });
    u.animal = K.field({ label: "Name und Rasse", attr: { maxlength: 120, required: true } });
    u.known = choice("War Ihr Tier schon einmal bei uns?", [[true, "Ja"], [false, "Nein"]], () => known, v => { known = v; ui.err.textContent = ""; });
    u.first = el("p", { class: "k-hint" });
    u.contact = K.contact();
    u.text = K.field({ label: "Futter, Medikamente, Gewohnheiten", optional: true, multiline: true, attr: { rows: 3, maxlength: 500 } });
    u.total = el("p", { class: "k-total" }); u.when = el("p", { class: "k-when" });
    u.err = K.alertBox();
    u.send = el("button", { class: "k-btn k-wide", type: "submit" }, "Unverbindlich anfragen");
    u.form = el("form", { class: "k-step k-sum", novalidate: true, "aria-labelledby": "k-h3" }, el("h2", { id: "k-h3" }, "3. Ihr Tier und Sie"), el("div", { "aria-live": "polite" }, u.total, u.when),
      u.animal.wrap, u.known, u.first, u.contact.nodes, u.text.wrap, u.err, u.send,
      el("p", { class: "k-help" }, `Der Platz ist sofort vorgemerkt, wir bestätigen ihn. Absagen kostet bis ${S.hotel.cancel_days} Tage vorher nichts.`), K.privacy());
    const submit = K.once(u.send, book);
    u.form.addEventListener("submit", e => { e.preventDefault(); submit(); });
    root.replaceChildren(el("div", { class: "k-cols k-hotel" }, el("div", { class: "k-step" }, u.rooms, u.pets),
      el("section", { class: "k-step", "aria-labelledby": "k-h2" }, el("h2", { id: "k-h2" }, "2. Von wann bis wann?"), u.hint, u.cal, el("div", { class: "k-row" }, u.back, u.next)), u.form));
  }

  function render() {
    const a = document.activeElement, keep = a && a.dataset && a.dataset.d, n = to ? nights(from, to).length : 0;
    ui.cal.replaceChildren(monthOf(month));
    const t = K.date(S.today), last = K.date(S.hotel.last);
    ui.back.disabled = month <= 0;
    ui.next.disabled = (last.getFullYear() - t.getFullYear()) * 12 + last.getMonth() - t.getMonth() <= month;
    ui.hint.textContent = !from ? "Tippen Sie den Tag an, an dem Sie Ihr Tier bringen." : !to ? `Bringen am ${long(from)}. Und wann holen Sie es ab?` : `${long(from)} bis ${long(to)}`;
    ui.total.textContent = n ? K.euro(room.price * pets * n) : K.euro(room.price) + " je Nacht";
    ui.when.textContent = n ? `${room.name}, ${n === 1 ? "1 Nacht" : n + " Nächte"}${pets > 1 ? `, ${pets} Tiere` : ""}, ${short(from)} bis ${short(to)}` : room.name + ", noch ohne Tage";
    const page = S.modi.includes("termin") && S.services.find(s => s.key === "hotel");
    ui.first.replaceChildren(...(known === false ? ["Dann lernen wir uns vorher kurz kennen, das kostet nichts. ", page ? el("a", { href: "termin.html?l=" + page.id }, "Termin dafür aussuchen") : "Wir rufen Sie dafür an."] : []));
    if (keep) { const b = ui.cal.querySelector(`[data-d="${keep}"]`); if (b) b.focus({ preventScroll: true }); }
  }

  async function book() {
    if (!to) { ui.err.textContent = from ? "Bitte wählen Sie noch den Tag zum Abholen." : "Bitte wählen Sie den Tag zum Bringen und den Tag zum Abholen."; (ui.cal.querySelector("button:not(:disabled)") || ui.err).focus(); return; }
    if (ui.animal.value.length < 2) return ui.animal.fail("Bitte geben Sie Name und Rasse ein.");
    if (known === null) { ui.err.textContent = "Bitte sagen Sie uns, ob Ihr Tier schon einmal hier war."; ui.known.querySelector("button").focus(); return; }
    if (!ui.contact.check()) return;
    ui.err.textContent = "";
    const body = { room: room.id, date: from, to, pets, animal: ui.animal.value, known, ...ui.contact.values(), text: ui.text.value };
    try {
      const r = await K.api("stays", "POST", { key: keys.for(body), ...body });
      keys.reset();
      location.href = "bestaetigung.html#hotel=" + encodeURIComponent(r.id);
    } catch (x) {
      const f = ui.contact[x.field] || { animal: ui.animal, text: ui.text }[x.field];
      if (f) return f.fail(x.message);
      const msg = x.message;
      if (x.status === 409) try { S = await K.load(true); room = S.rooms.find(r => r.id === room.id) || S.rooms[0]; from = to = ""; render(); } catch { /* die Meldung steht trotzdem da */ }
      ui.err.textContent = msg; ui.err.focus();
    }
  }

  addEventListener("pageshow", e => { if (e.persisted) { keys.reset(); start(); } });
  start();
})();
