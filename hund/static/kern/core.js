/* Gemeinsame Teile aller Seiten. Text kommt immer als Text in die Seite, nie als HTML. */
const K = (() => {
  "use strict";
  const DN = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const MN = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const meta = document.querySelector('meta[name="k-api"]'), base = meta ? meta.content : "";
  const DOWN = "Der Server ist gerade nicht erreichbar. Bitte versuchen Sie es gleich noch einmal.";
  const p2 = n => String(n).padStart(2, "0");
  const hm = m => p2(Math.floor(m / 60)) + ":" + p2(m % 60);
  const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const date = v => { if (v instanceof Date) return v; const [y, m, d] = String(v.date || v).split("-").map(Number); return new Date(y, m - 1, d); };
  const long = v => { const d = date(v); return `${DN[d.getDay()]}, ${d.getDate()}. ${MN[d.getMonth()]}`; };
  const short = v => { const d = date(v); return `${d.getDate()}. ${MN[d.getMonth()]}`; };
  const dur = m => m < 60 ? m + "\u00a0Min." : Math.floor(m / 60) + "\u00a0Std." + (m % 60 ? " " + m % 60 + "\u00a0Min." : "");
  const euro = c => new Intl.NumberFormat("de-DE", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(c / 100) + "\u00a0€";
  const price = s => s.price_type === "anfrage" ? "Preis auf Anfrage" : s.price_type === "fix" && !s.price ? "kostenlos" : (s.price_type === "ab" ? "ab\u00a0" : "") + euro(s.price) + (s.unit ? " je\u00a0" + s.unit : "");
  /* Summe mehrerer Leistungen */
  function total(list) {
    const known = list.filter(s => s.price_type !== "anfrage"), cents = known.reduce((a, s) => a + s.price, 0);
    if (!list.length) return { cents, text: euro(0) };
    if (!known.length) return { cents, text: "Preis auf Anfrage" };
    if (!cents && known.every(s => s.price_type === "fix")) return { cents, text: "kostenlos" };
    const text = (known.some(s => s.price_type === "ab") ? "ab\u00a0" : "") + euro(cents);
    return { cents, text: known.length < list.length ? text + " plus Preis auf Anfrage" : text };
  }

  function el(tag, attr, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attr || {})) {
      if (v === false || v == null) continue;
      if (k === "css") for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
      else if (k.startsWith("on") || k === "value" || k === "checked" || k === "selected") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...kids.flat(Infinity).filter(x => x != null && x !== false && x !== ""));
    return e;
  }

  async function api(path, method = "GET", body) {
    /* Fassung ohne Server (lokal.js): alles bleibt im Browser. Sonst gibt es KLOKAL nicht. */
    if (window.KLOKAL) return window.KLOKAL(path, method, body);
    const raw = typeof Blob !== "undefined" && body instanceof Blob, headers = {};
    if (body !== undefined) headers["content-type"] = raw ? body.type : "application/json";
    if (base.includes("ngrok")) headers["ngrok-skip-browser-warning"] = "1";
    let r;
    try {
      r = await fetch(base + "api/" + path, { method, headers, body: body === undefined ? undefined : raw ? body : JSON.stringify(body), signal: AbortSignal.timeout ? AbortSignal.timeout(raw ? 90000 : 20000) : undefined });
    } catch { throw Object.assign(Error(DOWN), { status: 0 }); }
    const d = await r.json().catch(() => null);
    if (!r.ok || d === null) throw Object.assign(Error(d && d.error || DOWN), { status: r.status, field: d && d.field });
    return d;
  }

  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
  let state = null, pending = null, ready = false;
  function load(force) {
    if (!pending || force) pending = api("state").then(d => {
      state = d;
      if (!ready) { ready = true; emit("kern:ready", d); }
      return d;
    }).catch(e => { pending = null; throw e; });
    return pending;
  }

  /* Freie Anfangszeiten nach SCHNITTSTELLE.md Abschnitt 7. free = [person, von, bis, bis mit Puffer]; team 0 = egal, Liste = Team eines Standorts. */
  function slots(date, serviceIds, team) {
    const other = who => Array.isArray(team) ? !team.includes(who) : team && who !== team;
    const want = date && (date.date || date), day = ((state && state.days) || []).find(d => d.date === want);
    const chosen = ((state && state.services) || []).filter(s => (serviceIds || []).includes(s.id));
    if (!day || !chosen.length) return [];
    const len = chosen.reduce((n, s) => n + s.min, 0), buffer = Math.max(...chosen.map(s => s.buffer || 0));
    const raster = state.raster || 30, out = new Set();
    for (const [who, from, to, until = to] of day.free) {
      if (other(who) || !chosen.every(s => !s.team || s.team.includes(who))) continue;
      for (let m = Math.ceil(from / raster) * raster; m + len <= to && m + len + buffer <= until; m += raster) out.add(m);
    }
    return [...out].sort((a, b) => a - b);
  }

  /* ---------- Bausteine für Formulare ---------- */
  let uid = 0;
  function field(o) {
    const id = "k-f" + (++uid);
    const input = o.options ? el("select", { id }, el("option", { value: "" }, "Bitte wählen"), o.options.map(v => el("option", { value: v }, v)))
      : el(o.multiline ? "textarea" : "input", { id, ...(o.attr || {}) });
    const help = o.help ? el("p", { class: "k-help", id: id + "h" }, o.help) : null;
    const error = el("p", { class: "k-ferr", id: id + "e", role: "alert" });
    const wrap = el("div", { class: "k-field" }, el("label", { for: id }, o.label, o.optional ? el("span", { class: "k-opt" }, " (freiwillig)") : null), input, help, error);
    const describe = () => { const d = [help && help.id, error.textContent && error.id].filter(Boolean).join(" "); d ? input.setAttribute("aria-describedby", d) : input.removeAttribute("aria-describedby"); };
    const f = {
      wrap, input,
      get value() { return input.value.trim(); },
      set(msg) { error.textContent = msg || ""; msg ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid"); describe(); },
      fail(msg) { f.set(msg); input.focus(); return false; }
    };
    input.addEventListener("input", () => f.set(""));
    describe();
    return f;
  }

  const isMail = v => /^\S+@\S+\.\S{2,}$/.test(v);
  function contact() {
    const name = field({ label: "Name", attr: { autocomplete: "name", maxlength: 60, required: true } });
    const tel = field({ label: "Telefon", attr: { type: "tel", autocomplete: "tel", maxlength: 30, required: true } });
    const email = field({ label: "E-Mail", optional: true, help: window.KLOKAL ? "" : "Dann schicken wir Ihnen eine Bestätigung.", attr: { type: "email", autocomplete: "email", maxlength: 120 } });
    return {
      name, tel, email, nodes: [name.wrap, tel.wrap, email.wrap],
      check() {
        if (!name.value) return name.fail("Bitte geben Sie Ihren Namen ein.");
        if (tel.value.replace(/\D/g, "").length < 6) return tel.fail("Bitte geben Sie eine Telefonnummer mit mindestens 6 Ziffern ein.");
        if (email.value && !isMail(email.value)) return email.fail("Diese E-Mail-Adresse stimmt noch nicht. Beispiel: name@mail.de. Sie können das Feld auch leer lassen.");
        return true;
      },
      values: () => ({ name: name.value, tel: tel.value, email: email.value })
    };
  }

  /* Zusatzfelder aus firma.toml. Markierte Felder erscheinen nur bei passenden Leistungen. */
  function extras(fields, preset) {
    const box = el("div", { class: "k-extras" });
    const all = (fields || []).map(d => {
      const f = field({ label: d.label, optional: !d.required, help: d.help, options: d.values && d.values.length ? d.values : null, attr: { maxlength: 200, required: d.required } });
      const v = preset && preset.get("f." + d.id);
      if (v && (!d.values || !d.values.length || d.values.includes(v))) f.input.value = v;
      return { d, f };
    });
    let shown = [];
    return {
      box,
      show(picked) {
        const next = all.filter(({ d }) => !d.marked || picked.some(s => (s.fields || []).includes(d.id)));
        if (next.length === shown.length && next.every((x, i) => x === shown[i])) return;
        shown = next; box.replaceChildren(...shown.map(x => x.f.wrap));
      },
      check() { for (const { d, f } of shown) if (d.required && !f.value) return f.fail(d.values && d.values.length ? `Bitte wählen Sie bei „${d.label}“ etwas aus.` : `Bitte füllen Sie das Feld „${d.label}“ aus.`); return true; },
      values: () => Object.fromEntries(shown.filter(x => x.f.value).map(x => [x.d.id, x.f.value])),
      find: id => (shown.find(x => x.d.id === id) || {}).f
    };
  }

  /* Leistungen ankreuzen. Unpassende Paare (clash) sind gedämpft, Antippen tauscht sie. */
  function picker(services, set, onChange, describe) {
    const byId = id => services.find(s => s.id === id);
    const clash = id => (byId(id).clash || []).filter(x => set.has(x));
    const choose = (id, on) => { if (on) { clash(id).forEach(x => set.delete(x)); set.add(id); } else set.delete(id); };
    const rows = services.map(s => {
      const id = "k-s" + (++uid);
      const input = el("input", { type: "checkbox", id, "aria-describedby": id + "d", onchange: e => { choose(s.id, e.target.checked); sync(); onChange(); } });
      const note = el("span", { class: "k-note", id: id + "d" });
      return { s, input, note, row: el("label", { class: "k-svc", for: id, "data-key": s.key || "" }, input, el("span", { class: "k-svc-name" }, s.name), el("span", { class: "k-svc-price" }, price(s)), note) };
    });
    function sync() {
      for (const { s, input, note, row } of rows) {
        const no = set.has(s.id) ? [] : clash(s.id);
        input.checked = set.has(s.id);
        row.classList.toggle("k-no", no.length > 0);
        const g = row.closest("details");
        if (g && input.checked) g.open = true;
        note.textContent = no.length ? `Nicht zusammen mit ${no.map(x => byId(x).name).join(" und ")}. Antippen zum Tauschen.` : describe ? describe(s) : s.text || "";
      }
    }
    /* Lange Listen mit Gruppen: zugeklappt, offen ist die Gruppe mit der Auswahl */
    const groups = [...new Set(services.map(s => s.group || ""))], many = groups.length > 1 && services.length > 8;
    const list = !many ? rows.map(r => r.row) : groups.map(g => {
      const inside = rows.filter(r => (r.s.group || "") === g);
      return el("details", { class: "k-group" }, el("summary", null, el("span", null, g || "Weitere"), el("span", { class: "k-count" }, String(inside.length))), el("div", { class: "k-reihe" }, inside.map(r => r.row)));
    });
    return {
      box: el("div", { class: "k-svcs" }, list), sync, choose,
      picked: () => services.filter(s => set.has(s.id))
    };
  }

  /* Ein Schlüssel je Inhalt: ein zweiter Versuch mit denselben Angaben legt nichts doppelt an */
  function keyer() {
    let last = "", k = "";
    return {
      for(payload) {
        const s = JSON.stringify(payload);
        if (s !== last) { last = s; k = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); }
        return k;
      },
      reset() { last = ""; }
    };
  }

  /* Senden-Knopf mit Wartezustand; ein zweiter Klick tut nichts */
  function once(button, fn) {
    let busy = false;
    return async () => {
      if (busy) return;
      busy = true;
      const old = button.textContent;
      button.textContent = "Wird gesendet"; button.setAttribute("aria-busy", "true");
      try { await fn(); } finally { busy = false; button.textContent = old; button.removeAttribute("aria-busy"); }
    };
  }

  const alertBox = () => el("p", { class: "k-err", role: "alert", tabindex: -1 });
  const skeleton = (n, size) => el("div", { class: "k-loading", "aria-busy": "true" }, el("span", { class: "k-sr", role: "status" }, "Wird geladen"), Array.from({ length: n }, () => el("div", { class: "k-skel" + (size ? " " + size : ""), "aria-hidden": "true" })));
  function loadError(box, e, retry) {
    box.replaceChildren(el("div", { class: "k-empty" }, el("p", { role: "alert" }, e.message), el("button", { type: "button", class: "k-btn k-ghost", onclick: retry }, "Noch einmal laden")));
  }
  const privacy = () => el("p", { class: "k-help" }, "Wie wir Ihre Daten nutzen: ", el("a", { href: "datenschutz.html" }, "Datenschutz"), ".");
  const cancelText = () => state.cancel_hours ? `bis ${state.cancel_hours} Stunden vorher` : "bis zum Beginn";
  const mailUs = text => el("a", { href: "mailto:" + state.firma.email }, text);
  const root = () => document.querySelector('[data-k="formular"]');

  document.documentElement.classList.add("js");
  document.addEventListener("DOMContentLoaded", () => {
    const menu = document.querySelector(".k-menu");
    if (!menu) return;
    menu.addEventListener("click", e => { if (e.target.closest("a")) menu.open = false; });
    menu.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
  });

  return {
    load, api, el, euro, price, total, slots, long, short, dur, hm, key, date, emit, DN, MN,
    field, contact, extras, picker, keyer, once, alertBox, skeleton, loadError, privacy, cancelText, mailUs, isMail, root,
    get state() { return state; }
  };
})();
window.K = K;
