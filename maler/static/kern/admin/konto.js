/* Passwort und E-Mail */
import { D, ask, btn, call, el, errorLine, head, input, label, select, send } from "./basis.js?cc96821aad";

/* ---------- Konto und E-Mail ---------- */
function account() {
  const m = D.mail || {}, merr = errorLine(), perr = errorLine(), pok = el("p", { class: "sub", role: "status" });
  const addr = input({ type: "email", maxlength: 120, value: m.address || "", autocomplete: "off", "data-f": "maddr" });
  const pw = input({ type: "password", maxlength: 100, autocomplete: "off", "data-f": "mpw" });
  const host = input({ maxlength: 120, value: m.host || "smtp.gmail.com", autocomplete: "off", "data-f": "mhost" });
  const port = select([[587, "587"], [465, "465"]], m.port || 587, { "data-f": "mport" });
  const old = input({ type: "password", autocomplete: "current-password", maxlength: 200, "data-f": "old" });
  const neu = input({ type: "password", autocomplete: "new-password", maxlength: 200, "data-f": "npw" });
  const save = el("button", { class: "pri", "data-f": "msave" }, "Testen und speichern");
  const mf = el("form", { class: "card", novalidate: true }, el("h2", null, "E-Mails an Kunden"),
    el("p", { class: "sub" }, m.address ? `Verbunden mit ${m.address}.${m.error ? " Letzter Versand hat nicht geklappt: " + m.error : ""}` : "Noch nicht verbunden. Kunden bekommen keine E-Mail."),
    label("E-Mail-Adresse", addr), label("Passwort für E-Mail-Programme (App-Passwort)", pw), el("div", { class: "two" }, label("Postausgangsserver", host), label("Port", port)),
    el("p", { class: "help" }, "Die Angaben finden Sie bei Ihrem E-Mail-Anbieter. Bei Gmail brauchen Sie ein App-Passwort, nicht Ihr normales Passwort. Beim Speichern schicken wir eine Testmail."), merr,
    el("div", { class: "acts" }, save, m.address ? btn("dan", "Verbindung trennen", () => ask("Verbindung trennen?", "Kunden bekommen dann keine E-Mails mehr.", "Ja, trennen", () => send("mail", "DELETE")), { "data-f": "moff" }) : null));
  mf.addEventListener("submit", async e => {
    e.preventDefault(); if (save.disabled) return;
    merr.textContent = "";
    if (!K.isMail(addr.value.trim())) { merr.textContent = "Bitte geben Sie Ihre E-Mail-Adresse ein."; return addr.focus(); }
    if (!pw.value) { merr.textContent = "Bitte geben Sie das Passwort ein."; return pw.focus(); }
    save.disabled = true; save.textContent = "Testmail wird geschickt";
    try { await send("mail", "POST", { email: addr.value.trim(), password: pw.value, host: host.value.trim(), port: +port.value }, "Die Testmail ist raus."); }
    catch (x) { merr.textContent = x.message; save.disabled = false; save.textContent = "Testen und speichern"; }
  });
  const pf = el("form", { class: "card", novalidate: true }, el("h2", null, "Passwort ändern"), el("p", { class: "sub" }, D.user ? "Angemeldet als " + D.user : ""),
    label("Altes Passwort", old), label("Neues Passwort", neu), el("p", { class: "help" }, "Mindestens 10 Zeichen. Alle anderen Geräte werden abgemeldet."), perr, pok,
    el("div", { class: "acts" }, el("button", { class: "pri", "data-f": "psave" }, "Passwort speichern"), btn("sec", "Abmelden", logout)));
  pf.addEventListener("submit", async e => {
    e.preventDefault(); perr.textContent = ""; pok.textContent = "";
    if (neu.value.length < 10) { perr.textContent = "Das neue Passwort braucht mindestens 10 Zeichen."; return neu.focus(); }
    try { await call("password", "POST", { old: old.value, password: neu.value }); pf.reset(); pok.textContent = "Das neue Passwort gilt ab jetzt."; }
    catch (x) { perr.textContent = x.message; }
  });
  return [head("Konto"), el("div", { class: "cards" }, mf, pf)];
}

async function logout() {
  await K.api("logout", "POST").catch(() => {});
  location.replace("login.html");
}

export { account, logout };
