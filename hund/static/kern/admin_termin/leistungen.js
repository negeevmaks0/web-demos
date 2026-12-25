/* Leistungen, Puffer und wer was macht */
import { S, acts, api, ask, btn, check, close, dur, el, empty, errBox, ext, field, fill, group, input, key, need, open, run, say, select, svcById, teamById, ui } from "./basis.js?e125699853";
import { reload } from "./rahmen.js?e125699853";

/* ================= Leistungen ================= */
const mover = (path, list, i, to, name, up) => btn(up ? "↑" : "↓", run(async () => {
  const ids = list.map(x => x.id); ids.splice(to, 0, ids.splice(i, 1)[0]);
  await api(path, "POST", { ids }); await reload();
}), "icon", { disabled: to < 0 || to >= list.length, "data-f": path + list[i].id + (up ? "u" : "d"), "aria-label": `${name} nach ${up ? "oben" : "unten"}` });

const who = s => !s.team || s.team.length === S.team.length ? "" : s.team.length ? "Nur bei " + s.team.map(id => (teamById(id) || {}).name).filter(Boolean).join(", ") : "Macht zurzeit niemand";

let such = "";
function services() {
  const L = S.services, groups = [...new Set(L.map(s => s.group || ""))], many = L.length > 12;
  const row = s => {
    const i = L.indexOf(s), of = L.filter(x => (x.group || "") === (s.group || "")), k = of.indexOf(s);
    /* Die Pfeile tauschen mit dem Nachbarn derselben Gruppe */
    const move = up => { const to = of[k + (up ? -1 : 1)]; return mover("services/order", L, i, to ? L.indexOf(to) : -1, s.name, up); };
    return el("li", { "data-name": s.name.toLowerCase() },
      el("button", { type: "button", class: "at-item at-svc", "data-f": "v" + s.id, onclick: () => editService(s) },
        el("b", {}, s.name),
        el("span", {}, [s.text, who(s), s.clash && s.clash.length ? "Nicht mit " + s.clash.map(x => (svcById(x) || {}).name).filter(Boolean).join(", ") : ""].filter(Boolean).join(". ")),
        el("strong", {}, `${K.price(s)}, ${dur(s.min)}` + (s.buffer ? `, ${s.buffer} Min. Puffer` : ""))),
      move(true), move(false));
  };
  const parts = groups.map(g => [groups.length > 1 ? el("h3", { class: "at-gruppe" }, g || "Weitere") : null, el("ul", { class: "at-rows" }, L.filter(s => (s.group || "") === g).map(row))]);
  const none = el("p", { class: "at-hint", role: "status", hidden: true }, "Keine Leistung mit diesem Namen.");
  const find = input({ type: "search", value: such, maxlength: 60, "data-f": "ssuch", autocomplete: "off", oninput: () => { such = find.value; filter(); } });
  const filter = () => {
    const q = such.trim().toLowerCase();
    let n = 0;
    for (const [h, ul] of parts) {
      let hit = 0;
      for (const li of ul.children) { li.hidden = !li.dataset.name.includes(q); if (!li.hidden) hit++; }
      ul.hidden = !hit; if (h) h.hidden = !hit; n += hit;
    }
    none.hidden = !!n;
  };
  if (!many) such = "";
  fill(ui.body, el("div", { class: "at-head" }, el("h2", { class: "at-title" }, "Leistungen"), btn("Neue Leistung", () => editService(null), "pri", { "data-f": "sadd" })),
    many ? el("div", { class: "at-find" }, field("Leistung suchen", find)) : null, none,
    ...(L.length ? parts.flat().filter(Boolean)
      : [empty(el("p", {}, "Noch keine Leistung. Legen Sie mit „Neue Leistung“ die erste an, dann kann gebucht werden."))]));
  filter();
}

function cents(text) {
  const m = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(text.replace(/[\s€]/g, ""));
  return m ? Number(m[1]) * 100 + Number((m[2] || "").padEnd(2, "0")) : null;
}

function editService(s) {
  const v = (k, d) => s && s[k] != null ? s[k] : d;
  const name = input({ maxlength: 60, value: v("name", "") });
  const type = select([["fix", "Fester Preis"], ["ab", "Ab-Preis (ab …)"], ["anfrage", "Auf Anfrage"]], v("price_type", "fix"));
  const c = v("price", null);
  const price = input({ inputmode: "decimal", maxlength: 10, value: c === null || v("price_type") === "anfrage" ? "" : (c / 100).toFixed(c % 100 ? 2 : 0).replace(".", ",") });
  const priceBox = field("Preis in Euro", price, "Zum Beispiel 48 oder 48,50.");
  const sync = () => { priceBox.hidden = type.value === "anfrage"; };
  type.addEventListener("change", sync); sync();
  const min = input({ type: "number", min: 5, max: 480, step: 5, inputmode: "numeric", value: String(v("min", 60)) });
  const buf = input({ type: "number", min: 0, max: 240, step: 5, inputmode: "numeric", value: String(v("buffer", 0)) });
  const text = input({ maxlength: 120, value: v("text", "") });
  const marked = (S.fields || []).filter(f => f.marked).map(f => ({ id: f.id, ...check(f.label, v("fields", []).includes(f.id)) }));
  const mine = v("team", S.team.map(t => t.id)), others = S.services.filter(o => !s || o.id !== s.id), clash = v("clash", []);
  const people = S.team.map(t => ({ id: t.id, ...check(t.name, mine.includes(t.id)) }));
  const no = others.map(o => ({ id: o.id, ...check(o.name, clash.includes(o.id)) }));
  const err = errBox();
  const save = async () => {
    need(name.value.trim(), name, "Bitte geben Sie einen Namen ein.");
    const p = type.value === "anfrage" ? 0 : cents(price.value);
    need(p !== null && (type.value === "anfrage" || p > 0), price, "Bitte geben Sie den Preis so ein: 48 oder 48,50. Ohne Punkt für Tausender.");
    const minutes = Number(min.value), buffer = Number(buf.value || 0);
    need(Number.isInteger(minutes) && minutes >= 5 && minutes <= 480 && minutes % 5 === 0, min, "Bitte geben Sie die Dauer in Minuten ein, von 5 bis 480, in 5er-Schritten.");
    need(Number.isInteger(buffer) && buffer >= 0 && buffer <= 240, buf, "Bitte geben Sie den Puffer in Minuten ein, von 0 bis 240.");
    const team = people.filter(x => x.box.checked).map(x => x.id);
    need(!ext() || !people.length || team.length, people[0] && people[0].box, "Bitte wählen Sie mindestens eine Person, die diese Leistung macht.");
    const body = { name: name.value.trim(), price: p, price_type: type.value, min: minutes, text: text.value.trim(), fields: marked.filter(x => x.box.checked).map(x => x.id), clash: no.filter(x => x.box.checked).map(x => x.id) };
    if (ext()) Object.assign(body, { buffer, key: v("key", ""), team });
    await api("termin/services" + (s ? "/" + s.id : ""), s ? "PUT" : "POST", body);
    await reload(); say("Gespeichert: " + body.name); close();
  };
  const form = el("form", { novalidate: true }, field("Name", name), field("Art des Preises", type), priceBox,
    el("div", { class: "at-two" }, field("Dauer in Minuten", min), ext() ? field("Puffer danach in Minuten", buf) : null),
    ext() ? el("p", { class: "at-help" }, "Der Puffer ist Zeit zum Aufräumen. Kunden sehen ihn nicht.") : null,
    field("Kurze Beschreibung (freiwillig)", text),
    ext() && people.length ? group("Wer macht das?", ...people.map(x => x.row)) : null,
    marked.length ? group("Zusätzliche Fragen", ...marked.map(x => x.row)) : null,
    no.length ? group("Geht nicht zusammen mit", ...no.map(x => x.row)) : null, err);
  const main = btn("Speichern", null, "pri", { type: "submit" });
  form.addEventListener("submit", e => { e.preventDefault(); run(save, err)({ currentTarget: main }); });
  form.append(acts(main, btn("Abbrechen", close),
    s ? btn("Löschen", () => ask(s.name + " löschen?", "Kunden können diese Leistung dann nicht mehr buchen. Schon gebuchte Termine bleiben bestehen.", "Ja, löschen",
      async () => { await api("services/" + s.id, "DELETE"); await reload(); say("Gelöscht: " + s.name); close(); }, () => editService(s)), "dan") : null));
  open(s ? "Leistung ändern" : "Neue Leistung", form);
  if (!s) name.focus();
}

export { mover, services };
