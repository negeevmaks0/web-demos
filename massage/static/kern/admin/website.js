/* Website: Aktion auf der Startseite und Fotos der Leistungen */
import { D, action, btn, call, el, errorLine, head, input, label, need, pull, send } from "./basis.js?e125699853";

const KB = 1024, SEITE = 1280, ZIEL = 250 * KB;
const site = () => window.KWEBSITE || { knopf: "Termin buchen", kacheln: [] };
const meta = document.querySelector('meta[name="k-api"]'), base = meta ? meta.content : "";

/* ---------- Aktion ---------- */
let done = ""; // steht nach dem Speichern beim Knopf, die Zeile unten auf der Seite sieht man dort nicht
function offer() {
  const a = D.website.aktion, err = errorLine();
  const on = input({ type: "checkbox", checked: a.an, "data-f": "wan" }), title = input({ maxlength: 60, value: a.titel, "data-f": "wtitel" });
  const text = el("textarea", { maxlength: 200, rows: 3, value: a.text, "data-f": "wtext" }), until = input({ type: "date", min: D.today, value: a.bis || "", "data-f": "wbis" });
  const state = el("p", { class: "ws-stand" }), show = el("div", { class: "ws-vorschau" }), saved = el("p", { class: "ws-stand" }, done);
  done = "";
  function preview() {
    const over = until.value && until.value < D.today, t = title.value.trim(), x = text.value.trim();
    state.textContent = !on.checked ? "Ausgeschaltet. Auf der Website ist nichts zu sehen." : over ? "Der Tag ist vorbei. Auf der Website ist nichts mehr zu sehen." : "So sieht es auf der Startseite aus, sobald Sie speichern.";
    show.classList.toggle("ws-aus", !on.checked || !!over);
    show.replaceChildren(el("div", null, el("p", { class: "ws-titel" }, t || "Ihre Überschrift"), x ? el("p", null, x) : "", until.value ? el("p", { class: "ws-bis" }, `Gültig bis ${K.short(until.value)}`) : ""), el("span", { class: "ws-knopf" }, site().knopf));
  }
  [on, title, text, until].forEach(c => c.addEventListener("input", () => { saved.textContent = ""; preview(); }));
  preview();
  return el("section", { class: "card ws-aktion" }, el("h2", null, "Aktion"),
    el("div", { class: "ws-zwei" },
      el("div", null,
        el("label", { class: "tick" }, on, el("span", null, "Aktion auf der Startseite zeigen")),
        label("Überschrift", title, "Höchstens 60 Zeichen."), label("Text", text, "Höchstens 200 Zeichen."), label("Gültig bis (freiwillig)", until, "Nach diesem Tag verschwindet die Aktion von selbst."), err,
        el("div", { class: "acts" }, action("pri", "Speichern", async () => {
          const body = { an: on.checked, titel: title.value.trim(), text: text.value.trim(), bis: until.value || null };
          if (until.validity.badInput) need(until, "Bitte geben Sie den Tag ganz ein.");
          if (body.an && !body.titel) need(title, "Bitte geben Sie eine Überschrift ein.");
          if (body.an && body.bis && body.bis < D.today) need(until, "Dieser Tag ist vorbei.");
          done = body.an ? "Gespeichert. Die Aktion ist jetzt auf der Startseite." : "Gespeichert. Die Aktion ist ausgeschaltet.";
          try { await send("website/aktion", "PUT", body, done); } catch (e) { done = ""; throw e; }
        }, err, { "data-f": "wsave" })), saved),
      el("div", null, el("h3", { class: "ws-h3" }, "Vorschau"), show, state)));
}

/* ---------- Fotos ---------- */
/* Der Browser verkleinert selbst: höchstens 1280 px, etwa 250 KB, ohne Ort und Kamera */
async function shrink(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw Error("Möglich sind JPG, PNG und WebP.");
  if (file.size > 40 * KB * KB) throw Error("Dieses Foto ist zu groß. Bitte nehmen Sie eins unter 40 MB.");
  let b;
  try { b = await createImageBitmap(file); } catch { throw Error("Dieses Foto können wir nicht lesen. Möglich sind JPG, PNG und WebP."); }
  const c = document.createElement("canvas"), blob = (type, q) => new Promise(ok => c.toBlob(ok, type, q));
  let out = null;
  for (let size = SEITE; size > 500; size *= .8) {
    const k = Math.min(1, size / Math.max(b.width, b.height)), g = c.getContext("2d");
    c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    for (const q of [.84, .74, .62]) {
      out = await blob("image/webp", q);
      if (!out || out.type !== "image/webp") out = await blob("image/jpeg", q); // ältere Safari
      if (out && out.size <= ZIEL) { b.close(); return out; }
    }
  }
  b.close();
  if (!out) throw Error("Dieses Foto können wir nicht verkleinern. Bitte nehmen Sie ein anderes.");
  return out;
}

function tile(k) {
  const err = errorLine(), box = el("div", { class: "ws-bild" }), note = el("p", { class: "ws-stand", role: "status" });
  const file = input({ type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true, "aria-label": `Foto für ${k.name}` });
  const change = btn("sec", "Foto ändern", () => file.click(), { "aria-label": `${k.name}: Foto ändern`, "data-f": "wf" + k.slug });
  const back = action("sec", "Original zurück", async () => { await call("website/fotos/" + k.slug, "DELETE"); await pull(); draw("Das Original ist wieder da."); change.focus(); }, err, { "aria-label": `${k.name}: Original zurück` });
  function draw(text) {
    const own = D.website.fotos[k.slug], src = own ? (own.startsWith("data:") ? own : base + own) : k.bild;
    box.replaceChildren(src ? el("img", { src, alt: "", loading: "lazy" }) : el("span", null, "Noch kein Foto"));
    back.hidden = !own;
    note.textContent = text || (own ? "Ihr eigenes Foto" : "");
  }
  file.onchange = async () => {
    const f = file.files[0];
    file.value = "";
    if (!f || change.disabled) return;
    change.disabled = back.disabled = true; err.textContent = ""; note.textContent = "Wird gespeichert";
    try { await call("website/fotos/" + k.slug, "PUT", await shrink(f)); await pull(); draw("Gespeichert. Das Foto ist jetzt auf der Website."); }
    catch (e) { draw(); err.textContent = e.message; }
    change.disabled = back.disabled = false;
  };
  draw();
  return el("li", { class: "ws-kachel" }, box, el("h3", { class: "ws-h3" }, k.name), note, err, el("div", { class: "acts" }, change, back), file);
}

function website() {
  const tiles = site().kacheln;
  return [
    head("Website"),
    el("p", { class: "sub" }, "Änderungen erscheinen sofort auf der Website.", window.KLOKAL ? " In diesem Beispiel sehen nur Sie sie, in diesem Browser." : ""),
    offer(),
    tiles.length ? el("section", { class: "card ws-fotos" }, el("h2", null, "Fotos"),
      el("p", { class: "ws-hinweis" }, "Personen auf Fotos nur mit ihrer Zustimmung. Am besten passen Fotos im Querformat."),
      el("ul", { class: "ws-liste" }, tiles.map(tile))) : null
  ];
}

export { website };
