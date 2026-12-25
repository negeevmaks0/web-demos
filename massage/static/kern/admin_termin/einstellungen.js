/* Regeln für Online-Buchungen und Tabelle */
import { S, absences, acts, api, base, btn, check, date, el, empty, errBox, ext, field, fill, group, input, longY, need, plus, run, select, ui, wday } from "./basis.js?e125699853";
import { pull } from "./rahmen.js?e125699853";

/* ================= Einstellungen ================= */
function settings() {
  if (!S.settings) return fill(ui.body, el("h2", { class: "at-title" }, "Einstellungen für Termine"),
    empty(el("p", {}, "Diese Einstellungen kann dieser Server noch nicht ändern. Sie stehen in der Datei firma.toml.")));
  const c = { raster: S.raster, horizon: 60, lead: 30, cancel_hours: S.cancel_hours, remind: true, notify: true, open_days: [], ...S.settings };
  const raster = select([5, 10, 15, 20, 30, 60].map(n => [n, n + " Minuten"]), c.raster);
  const num = (v, min, max) => input({ type: "number", inputmode: "numeric", min, max, step: 1, value: String(v ?? "") });
  const horizon = num(c.horizon, 7, 180), lead = num(c.lead, 0, 2880), cancel = num(c.cancel_hours, 0, 168);
  const remind = check("Erinnerung per E-Mail 24 Stunden vor dem Termin", c.remind);
  const notify = check("E-Mail an mich bei neuer Online-Buchung und bei Absage", c.notify);
  /* Feiertage und feste Schließtage, die der Betrieb trotzdem öffnen kann. Eigene Abwesenheiten stehen beim Team. */
  const own = absences().filter(a => a.who === null), old = c.open_days.filter(d => d < S.today);
  const shut = (S.closed || []).filter(x => x.from === x.to && !own.some(a => a.from <= x.from && x.from <= a.to)).map(x => x.from);
  const days = [...new Set([...c.open_days.filter(d => d >= S.today), ...shut])].sort().filter(d => c.open_days.includes(d) || d <= plus(S.today, 366)).filter(d => (S.hours[wday(d)] || []).length)
    .map(d => ({ d, ...check(longY(d), c.open_days.includes(d)) }));
  const err = errBox(), ok = el("p", { class: "at-saved", role: "status" });
  const main = btn("Speichern", null, "pri", { type: "submit", "data-f": "save" });
  const whole = (f, text) => { const n = Number(f.value); need(f.value !== "" && Number.isInteger(n) && n >= Number(f.min) && n <= Number(f.max), f, text); return n; };
  const form = el("form", { class: "at-card", novalidate: true }, el("h3", {}, "Online-Buchung"),
    field("Zeiten im Abstand von", raster, "In diesem Abstand werden Anfangszeiten angeboten."),
    field("Buchbar im Voraus, in Tagen", horizon, "Von 7 bis 180 Tagen."),
    field("Mindestens so viele Minuten vorher", lead, "Von 0 bis 2880 Minuten. 120 sind zwei Stunden."),
    field("Kostenlos absagen bis so viele Stunden vorher", cancel, "Von 0 bis 168. Bei 0 geht es bis zum Beginn."),
    days.length ? group("Feiertage und feste Schließtage: trotzdem öffnen", ...days.map(x => x.row)) : null,
    el("h3", {}, "E-Mails"), remind.row, notify.row, el("p", { class: "at-help" }, `Die E-Mails an Sie gehen an ${S.firma.email}.`), err, ok, acts(main));
  form.addEventListener("input", () => { ok.textContent = ""; });
  form.addEventListener("submit", e => {
    e.preventDefault();
    run(async () => {
      const body = {
        raster: Number(raster.value),
        horizon: whole(horizon, "Bitte geben Sie eine ganze Zahl von 7 bis 180 ein."),
        lead: whole(lead, "Bitte geben Sie eine ganze Zahl von 0 bis 2880 ein."),
        cancel_hours: whole(cancel, "Bitte geben Sie eine ganze Zahl von 0 bis 168 ein."),
        remind: remind.box.checked, notify: notify.box.checked, open_days: [...old, ...days.filter(x => x.box.checked).map(x => x.d)]
      };
      await api("termin/settings", "PUT", body);
      await pull(); ok.textContent = "Gespeichert.";
    }, err)({ currentTarget: main });
  });

  const from = input({ type: "date", value: S.today.slice(0, 8) + "01" }), until = input({ type: "date", value: S.today });
  const link = el("a", { class: "at-btn", download: "termine.csv", "data-f": "csv" }, "CSV herunterladen");
  if (window.KLOKAL) link.addEventListener("click", run(async () => {
    const text = await api(`bookings.csv?from=${from.value}&to=${until.value}`), url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    el("a", { href: url, download: "termine.csv" }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }));
  if (window.KLOKAL) link.addEventListener("click", e => e.preventDefault());
  const hint = el("p", { class: "at-err", role: "alert" });
  const sync = () => {
    const days = from.value && until.value ? Math.round((date(until.value) - date(from.value)) / 86400000) + 1 : 0;
    const bad = days < 1 ? "Bitte wählen Sie zwei Tage. Der letzte darf nicht vor dem ersten liegen." : days > 62 ? "Bitte wählen Sie höchstens 62 Tage auf einmal." : "";
    hint.textContent = bad;
    if (bad) { link.removeAttribute("href"); link.setAttribute("aria-disabled", "true"); }
    else { link.href = `${base()}api/admin/bookings.csv?from=${from.value}&to=${until.value}`; link.removeAttribute("aria-disabled"); }
  };
  from.addEventListener("change", sync); until.addEventListener("change", sync); sync();
  const csv = el("section", { class: "at-card" }, el("h3", {}, "Termine als Tabelle"),
    el("p", { class: "at-help" }, "Eine CSV-Datei für Excel. Das ist keine Kasse und keine Buchhaltung."),
    el("div", { class: "at-two" }, field("Von", from), field("Bis", until)), hint, acts(link));
  fill(ui.body, el("h2", { class: "at-title" }, "Einstellungen für Termine"), el("div", { class: "at-cols" }, form, ext() ? csv : null));
}

export { settings };
