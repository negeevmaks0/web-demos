/* Anfrage mit Beschreibung, Wunschtag und Fotos. Den Preis nennt die Firma später. */
(() => {
  "use strict";
  const { el } = K, root = K.root();
  if (!root) return;
  const q = new URLSearchParams(location.search), set = new Set(), keys = K.keyer();
  const MAX = 5 * 1024 * 1024, TYPES = ["image/jpeg", "image/png", "image/webp"];
  let S, ui, photos = [];

  async function start() {
    root.replaceChildren(K.skeleton(4));
    try { S = await K.load(); } catch (e) { return K.loadError(root, e, start); }
    build();
  }

  function build() {
    const w = S.worte, u = ui = {};
    const limit = (S.requests && S.requests.photos) || 0;
    u.pick = (S.services || []).length ? K.picker(S.services, set, () => { u.extras.show(u.pick.picked()); changed(); }, s => s.text) : null;
    u.extras = K.extras(S.fields, q);
    u.text = K.field({ label: "Was soll gemacht werden?", multiline: true, help: "Kurz in Ihren Worten: was, wo, wie groß. Bitte keine Angaben zur Gesundheit.", attr: { rows: 5, maxlength: 2000, required: true } });
    if (q.get("t")) u.text.input.value = q.get("t").slice(0, 2000);
    const area = S.requests && S.requests.area, near = el("p", { class: "k-near", role: "status" });
    u.plz = K.field({ label: "Postleitzahl, wo wir arbeiten sollen", attr: { inputmode: "numeric", autocomplete: "postal-code", maxlength: 5, required: true } });
    u.plz.input.addEventListener("input", () => {
      const v = u.plz.value, ok = area && /^\d{5}$/.test(v) && area.plz.some(p => v.startsWith(p));
      near.textContent = !area || !/^\d{5}$/.test(v) ? "" : ok ? "Ja, dorthin kommen wir." : `Das ist weiter weg. Wir arbeiten ${area.text}. Schreiben Sie trotzdem, wir sagen Ihnen, ob es geht.`;
      near.classList.toggle("k-yes", !!ok);
    });
    u.plz.wrap.append(near);
    if (/^\d{5}$/.test(q.get("plz") || "")) { u.plz.input.value = q.get("plz"); u.plz.input.dispatchEvent(new Event("input")); }
    u.wish = K.field({ label: "Wunschtag", optional: true, attr: { type: "date", min: S.today } });
    u.contact = K.contact();
    u.err = K.alertBox();
    u.send = el("button", { class: "k-btn k-wide", type: "submit" }, "Anfrage senden");
    if (limit) {
      u.files = K.field({ label: `Fotos, höchstens ${limit}`, optional: true, help: "JPG, PNG oder WebP, je Foto höchstens 5 MB.", attr: { type: "file", multiple: true, accept: TYPES.join(",") } });
      u.previews = el("ul", { class: "k-photos" });
      u.files.input.addEventListener("change", () => {
        const bad = [];
        for (const file of u.files.input.files) {
          if (!TYPES.includes(file.type)) bad.push(`„${file.name}“ ist kein JPG, PNG oder WebP.`);
          else if (file.size > MAX) bad.push(`„${file.name}“ ist größer als 5 MB.`);
          else if (photos.length >= limit) { bad.push(`Es sind höchstens ${limit} Fotos möglich.`); break; }
          else add(file);
        }
        u.files.input.value = "";
        u.files.set(bad.join(" "));
      });
    }
    const form = el("form", { class: "k-form", novalidate: true },
      el("div", { class: "k-step" },
        u.pick ? el("fieldset", { class: "k-set" }, el("legend", null, w.leistungen), u.pick.box) : null,
        u.text.wrap, u.extras.box, el("div", { class: "k-two" }, u.plz.wrap, u.wish.wrap),
        u.files ? [u.files.wrap, u.previews] : null),
      el("div", { class: "k-step" }, u.contact.nodes, u.err, u.send,
        el("p", { class: "k-help" }, [S.requests && S.requests.answer, "Die Anfrage ist kostenlos und unverbindlich."].filter(Boolean).join(" ")), K.privacy()));
    const submit = K.once(u.send, sendRequest);
    form.addEventListener("submit", e => { e.preventDefault(); submit(); });
    if (u.pick) {
      (q.get("l") || "").split(",").map(Number).filter(id => S.services.some(s => s.id === id)).forEach(id => u.pick.choose(id, true));
      u.pick.sync();
    }
    u.extras.show(u.pick ? u.pick.picked() : []);
    root.replaceChildren(form);
  }

  const changed = () => K.emit("kern:change", { services: [...set], photos: photos.length });

  /* Vorschau als data:-Adresse, weil die CSP blob: nicht erlaubt */
  function add(file) {
    const img = el("img", { alt: "Vorschau: " + file.name, width: 96, height: 96 });
    const item = { file };
    const reader = new FileReader();
    reader.onload = () => { img.src = reader.result; };
    reader.readAsDataURL(file);
    item.node = el("li", null, img, el("button", { type: "button", class: "k-link", "aria-label": `Foto ${file.name} entfernen`, onclick: () => { photos = photos.filter(x => x !== item); item.node.remove(); ui.files.set(""); ui.files.input.focus(); changed(); } }, "Entfernen"));
    photos.push(item);
    ui.previews.append(item.node);
    changed();
  }

  async function sendRequest() {
    const u = ui;
    if (!u.text.value) return u.text.fail("Bitte beschreiben Sie kurz, was gemacht werden soll.");
    if (!u.extras.check()) return;
    if (!/^\d{5}$/.test(u.plz.value)) return u.plz.fail("Bitte geben Sie die Postleitzahl mit 5 Ziffern ein.");
    if (u.wish.input.validity && u.wish.input.validity.badInput) return u.wish.fail("Dieses Datum ist unvollständig. Sie können das Feld auch leer lassen.");
    if (u.wish.value && u.wish.value < S.today) return u.wish.fail("Dieser Tag ist vorbei. Bitte wählen Sie einen späteren Tag.");
    if (!u.contact.check()) return;
    u.err.textContent = "";
    const body = { services: [...set], text: u.text.value, plz: u.plz.value, ...u.contact.values(), extra: u.extras.values() };
    if (u.wish.value) body.wish_date = u.wish.value;
    let r;
    try { r = await K.api("requests", "POST", { key: keys.for(body), ...body }); }
    catch (x) {
      const id = String(x.field || "").replace(/^extra\./, ""), f = u.contact[id] || u.extras.find(id) || { text: u.text, plz: u.plz, wish_date: u.wish }[id];
      if (f) return f.fail(x.message);
      u.err.textContent = x.message; u.err.focus(); return;
    }
    keys.reset();
    await upload(r.id, photos.slice());
  }

  const done = token => { location.href = "bestaetigung.html#anfrage=" + encodeURIComponent(token); };

  /* Die Anfrage ist schon da. Fotos einzeln nachladen; Fehler blockieren nichts. */
  async function upload(token, list) {
    const box = el("div", { class: "k-empty" }, el("p", { role: "status" }, "Ihre Anfrage ist angekommen."));
    if (list.length) root.replaceChildren(box);
    for (let i = 0; i < list.length; i++) {
      box.firstChild.textContent = `Ihre Anfrage ist angekommen. Foto ${i + 1} von ${list.length} wird hochgeladen.`;
      try { await K.api(`requests/${encodeURIComponent(token)}/photos`, "PUT", list[i].file); }
      catch (e) {
        const rest = list.slice(i);
        const again = el("button", { type: "button", class: "k-btn", onclick: () => upload(token, rest) }, "Noch einmal versuchen");
        const skip = el("button", { type: "button", class: "k-btn k-ghost", onclick: () => upload(token, rest.slice(1)) }, "Ohne dieses Foto weiter");
        box.replaceChildren(el("p", { role: "status" }, "Ihre Anfrage ist angekommen."), el("p", { role: "alert", class: "k-err" }, `Das Foto „${rest[0].file.name}“ wurde nicht hochgeladen: ${e.message}`), el("div", { class: "k-row" }, again, skip));
        again.focus();
        return;
      }
    }
    done(token);
  }

  start();
})();
