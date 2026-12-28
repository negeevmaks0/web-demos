/* Angebote für Gruppen: Termin, Zahl der Personen, die Firma bestätigt. */
(() => {
  "use strict";
  const { el, hm, long } = K, root = K.root();
  if (!root) return;
  const q = new URLSearchParams(location.search), keys = K.keyer();
  let S, ui, offer = null, slot = null, alle = false;

  async function start() {
    root.replaceChildren(K.skeleton(4));
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    if (!(S.offers || []).length) return root.replaceChildren(el("p", { class: "k-empty" }, "Zurzeit gibt es keine Angebote. ", K.mailUs("Schreiben Sie uns"), "."));
    offer = S.offers.find(o => String(o.id) === q.get("o")) || S.offers.find(o => open(o).length) || S.offers[0];
    build(); render();
  }

  const open = o => o.dates.filter(d => d.left >= o.min);

  function build() {
    const u = ui = {};
    u.offers = el("fieldset", { class: "k-set" }, el("legend", null, "1. Angebot"), S.offers.map(o => el("label", { class: "k-svc" },
      el("input", { type: "radio", name: "k-offer", checked: o === offer, onchange: () => { offer = o; slot = null; alle = false; render(); } }),
      el("span", { class: "k-svc-name" }, o.name), el("span", { class: "k-svc-price" }, K.euro(o.price) + " pro Person"),
      el("span", { class: "k-note" }, [o.text, K.dur(o.minutes), `${o.min} bis ${o.max} Personen`].filter(Boolean).join(", ")))));
    u.dates = el("div", { class: "k-chips k-dates", role: "group", "aria-label": "Termin wählen" });
    u.hint = el("p", { class: "k-hint", role: "status" });
    u.help = el("p", { class: "k-hint" });
    u.people = K.field({ label: "Personen", attr: { type: "number", inputmode: "numeric", step: 1, required: true } });
    u.people.input.addEventListener("input", sum);
    u.contact = K.contact();
    u.text = K.field({ label: "Nachricht", optional: true, multiline: true, attr: { rows: 3, maxlength: 1000 } });
    u.total = el("p", { class: "k-total" }); u.when = el("p", { class: "k-when" });
    u.err = K.alertBox();
    u.send = el("button", { class: "k-btn k-wide", type: "submit" }, "Unverbindlich anfragen");
    u.form = el("form", { class: "k-step k-sum", novalidate: true, "aria-labelledby": "k-h3" },
      el("h2", { id: "k-h3" }, "3. Ihre Angaben"), el("div", { "aria-live": "polite" }, u.total, u.when),
      u.people.wrap, u.contact.nodes, u.text.wrap, u.err, u.send,
      el("p", { class: "k-help" }, `Wir bestätigen Ihren Wunschtermin. ${S.worte.zahlung.charAt(0).toUpperCase() + S.worte.zahlung.slice(1)}. Absagen ${K.cancelText()} kostenlos.`), K.privacy());
    const submit = K.once(u.send, book);
    u.form.addEventListener("submit", e => { e.preventDefault(); submit(); });
    root.replaceChildren(el("div", { class: "k-cols" }, el("div", { class: "k-step" }, u.offers),
      el("section", { class: "k-step", "aria-labelledby": "k-h2" }, el("h2", { id: "k-h2" }, "2. Wann?"), u.dates, u.hint, u.help), u.form));
  }

  function render() {
    const list = offer.dates, free = open(offer);
    if (slot && !free.some(d => d.date === slot.date && d.start === slot.start)) slot = null;
    if (!slot && q.get("d")) slot = free.find(d => d.date === q.get("d") && (!q.has("t") || d.start === +q.get("t"))) || null;
    const a = document.activeElement, keep = a && a.dataset && a.dataset.f;
    // Lange Listen kürzen, sonst steht das Formular am Telefon weit unten
    const kurz = !alle && list.length > 10 && list.indexOf(slot) < 8;
    ui.dates.replaceChildren(...(kurz ? list.slice(0, 8) : list).map(d => el("button", { type: "button", "data-f": d.date + "-" + d.start, disabled: d.left < offer.min, "aria-pressed": String(d === slot), onclick: () => { slot = d; render(); } },
      el("b", null, long(d)), el("span", null, `${hm(d.start)} Uhr, ${d.left < offer.min ? "ausgebucht" : "noch " + d.left + " Plätze"}`))));
    if (kurz) ui.dates.append(el("button", { type: "button", class: "k-mehr", onclick: () => { alle = true; render(); const b = ui.dates.children[8]; if (b) b.focus({ preventScroll: true }); } }, `${list.length - 8} weitere Termine zeigen`));
    ui.hint.textContent = free.length ? "" : "Für dieses Angebot ist gerade kein Termin frei. Bitte wählen Sie ein anderes oder ";
    ui.help.replaceChildren(...(free.length ? [] : [K.mailUs("schreiben Sie uns"), "."]));
    const max = slot ? Math.min(offer.max, slot.left) : offer.max, p = ui.people.input;
    p.min = offer.min; p.max = max;
    if (!p.value && q.get("p")) p.value = parseInt(q.get("p"), 10) || "";
    if (!p.value || +p.value < offer.min) p.value = offer.min;
    if (+p.value > max) { p.value = max; ui.people.set(`Für diesen Termin sind höchstens ${max} Personen möglich.`); }
    ui.err.textContent = "";
    sum();
    if (keep) { const b = ui.dates.querySelector(`[data-f="${keep}"]`); if (b) b.focus({ preventScroll: true }); }
  }

  function sum() {
    const n = +ui.people.input.value;
    ui.total.textContent = Number.isInteger(n) && n > 0 ? K.euro(offer.price * n) : K.euro(offer.price) + " pro Person";
    ui.when.textContent = offer.name + (slot ? `, ${long(slot)}, ${hm(slot.start)} Uhr` : ", noch ohne Termin");
    K.emit("kern:change", { offer: offer.id, date: slot && slot.date, start: slot && slot.start, people: n });
  }

  async function book() {
    if (!slot) { ui.err.textContent = "Bitte wählen Sie einen Termin."; const b = ui.dates.querySelector("button:not(:disabled)"); (b || ui.err).focus(); return; }
    const n = Number(ui.people.input.value), max = Math.min(offer.max, slot.left);
    if (!Number.isInteger(n) || n < offer.min || n > max) return ui.people.fail(`Bitte geben Sie eine Zahl von ${offer.min} bis ${max} ein.`);
    if (!ui.contact.check()) return;
    ui.err.textContent = "";
    const body = { offer: offer.id, date: slot.date, start: slot.start, people: n, ...ui.contact.values(), text: ui.text.value };
    try {
      const r = await K.api("groups", "POST", { key: keys.for(body), ...body });
      keys.reset();
      location.href = "bestaetigung.html#gruppe=" + encodeURIComponent(r.id);
    } catch (x) {
      const f = ui.contact[x.field] || { people: ui.people, text: ui.text }[x.field];
      if (f) return f.fail(x.message);
      const msg = x.message;
      if (x.status === 409) {
        try { S = await K.load(true); offer = S.offers.find(o => o.id === offer.id) || S.offers[0]; slot = null; render(); } catch {}
      }
      ui.err.textContent = msg; ui.err.focus();
    }
  }

  addEventListener("pageshow", e => { if (e.persisted) { keys.reset(); start(); } });
  start();
})();
