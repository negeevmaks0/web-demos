/* Kunden suchen, ausgeben, löschen */
import { $, action, ask, btn, call, el, empty, errorLine, head, input, label, long, need, pull } from "./basis.js?cc96821aad";

let found = null, query = "";

function customers() {
  const q = input({ type: "search", value: query, maxlength: 80, "data-f": "q", autocomplete: "off" }), err = errorLine(), out = el("div");
  const search = async () => {
    query = q.value.trim();
    if (query.length < 3) need(q, "Bitte geben Sie mindestens 3 Zeichen ein.");
    found = await call("customers?q=" + encodeURIComponent(query));
    show();
  };
  const show = () => {
    if (!found) return out.replaceChildren();
    if (!found.length) return out.replaceChildren(empty("Nichts gefunden. Prüfen Sie die Schreibweise oder suchen Sie mit Telefon oder E-Mail."));
    const boxes = found.map(() => input({ type: "checkbox", checked: true }));
    const refs = () => found.filter((_, i) => boxes[i].checked).map(x => ({ kind: x.kind, id: x.id }));
    out.replaceChildren(
      el("p", { class: "sub", role: "status" }, found.length === 1 ? "1 Eintrag" : found.length + " Einträge"),
      el("ul", { class: "plain" }, found.map((x, i) => el("li", null, el("label", { class: "tick" }, boxes[i], el("span", null, [x.name, x.tel, x.email, x.date ? long(x.date) : "", x.what].filter(Boolean).join(", ")))))),
      el("div", { class: "acts" },
        action("sec", "Daten herunterladen", async () => {
          const data = await call("customers/export?q=" + encodeURIComponent(query));
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), a = el("a", { href: url, download: "kunde.json" });
          document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
        }, err),
        btn("dan", "Ausgewählte löschen", () => {
          const r = refs();
          if (!r.length) { err.textContent = "Bitte kreuzen Sie mindestens einen Eintrag an."; return; }
          ask("Endgültig löschen?", `${r.length === 1 ? "1 Eintrag wird" : r.length + " Einträge werden"} mit allen Angaben gelöscht. Das kann man nicht zurückholen.`, "Ja, endgültig löschen", async () => {
            await call("customers/erase", "POST", { refs: r });
            found = null; await pull(); $("saved").textContent = "Gelöscht.";
          });
        }, { "data-f": "erase" })));
  };
  const form = el("form", { class: "search", role: "search", novalidate: true }, label("Name, Telefon oder E-Mail", q), el("button", { class: "pri", "data-f": "find" }, "Suchen"));
  form.addEventListener("submit", e => { e.preventDefault(); err.textContent = ""; search().catch(x => { err.textContent = x.message; }); });
  show();
  return [head("Kunden"), el("p", { class: "sub" }, "Wenn jemand wissen will, was gespeichert ist, oder die Löschung verlangt."), form, err, out];
}

export { customers };
