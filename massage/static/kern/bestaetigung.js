/* Bestätigung. Das Token steht hinter #, damit es nicht in Server-Logs landet. */
(() => {
  "use strict";
  const { el, hm, long } = K, root = K.root();
  if (!root) return;
  const KIND = { termin: "bookings", anfrage: "requests", gruppe: "groups", hotel: "stays" };
  let kind, token, path, looks = 0, timer, S;

  function route() {
    clearTimeout(timer);
    [kind, token] = location.hash.slice(1).split("=");
    token = token || ""; looks = 0;
    path = KIND[kind] && token ? `${KIND[kind]}/${encodeURIComponent(decodeURIComponent(token))}` : "";
    root.replaceChildren(K.skeleton(1, "k-big"));
    get();
  }

  async function get() {
    let b;
    try {
      if (!path) throw Object.assign(Error(), { status: 404 });
      [S, b] = await Promise.all([K.load(), K.api(path)]);
    } catch (e) {
      const lost = e.status === 404;
      root.replaceChildren(el("h1", null, lost ? "Nicht gefunden" : "Keine Verbindung"),
        el("p", { class: "k-lead", role: "alert" }, lost ? "Zu diesem Link gibt es nichts, oder der Eintrag ist schon lange vorbei. Bitte prüfen Sie den ganzen Link aus der E-Mail." : e.message),
        el("p", { class: "k-row" }, el("a", { class: "k-btn", href: "index.html" }, "Zur Startseite"), lost ? null : el("button", { type: "button", class: "k-btn k-ghost", onclick: get }, "Noch einmal laden")));
      return;
    }
    show(b);
  }

  const itemName = i => typeof i === "string" ? i : i.name;
  const teamName = v => typeof v === "number" ? ((S.team || []).find(t => t.id === v) || {}).name : v;
  const stamp = v => {
    const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(v || "");
    return m ? `${long(m[1])}, ${m[2]} Uhr` : "";
  };

  function texts(b) {
    const off = b.status === "abgesagt", w = S.worte, hello = b.name ? b.name + ", " : "";
    if (kind === "termin") return off ? [`${w.termin} abgesagt`, `Der Eintrag am ${long(b.date)} um ${hm(b.start)} Uhr ist abgesagt.`]
      : b.status === "gebucht" ? ["Gebucht", hello ? `${hello}wir freuen uns auf Sie.` : "Wir freuen uns auf Sie."]
        : [`${long(b.date)}, ${hm(b.start)} Uhr`, "Dieser Eintrag ist abgeschlossen."];
    if (kind === "anfrage") return off ? ["Anfrage zurückgezogen", "Wir melden uns nicht mehr dazu."]
      : b.status === "abgelehnt" ? ["Anfrage abgelehnt", "Diesen Auftrag können wir leider nicht annehmen."]
        : b.status === "zusage" ? ["Danke für Ihr Ja", hello + "wir melden uns und machen den Termin mit Ihnen fest."]
          : b.status === "erledigt" ? ["Auftrag erledigt", "Vielen Dank für Ihr Vertrauen."]
            : b.offer ? ["Ihr Preis ist da", hello + (b.can_accept ? "sagen Sie Ja, dann melden wir uns wegen des Termins." : "dieser Preis ist nicht mehr gültig. Bitte melden Sie sich kurz bei uns.")]
              : ["Anfrage angekommen", hello + ((S.requests && S.requests.answer) || "wir melden uns bei Ihnen.")];
    if (kind === "hotel" && b.status === "angefragt") return ["Platz ist vorgemerkt", hello + "wir sehen uns die Tage an und melden uns mit der Bestätigung."];
    if (kind === "hotel" && b.status === "bestaetigt") return [`Bestätigt: ab ${long(b.date)}`, hello + "wir freuen uns auf Ihr Tier. Bitte bringen Sie Impfpass, Futter und eine Decke von zu Hause mit."];
    if (kind === "hotel" && off) return ["Aufenthalt abgesagt", "Der Platz ist wieder frei."];
    if (off) return ["Anfrage abgesagt", "Die Plätze sind wieder frei."];
    if (b.status === "abgelehnt") return ["Leider nicht möglich", "Diesen Termin können wir nicht bestätigen. Bitte wählen Sie einen anderen."];
    return b.status === "bestaetigt" ? ["Bestätigt", hello + "Ihr Termin steht fest."]
      : ["Anfrage angekommen", hello + "wir prüfen den Termin und melden uns. Er ist noch nicht bestätigt."];
  }

  /* Was man unterwegs braucht, steht zuerst und groß: Tag, Uhrzeit, Ort */
  const hasTime = b => kind !== "hotel" && !!b.date && b.start != null && !["abgesagt", "abgelehnt"].includes(b.status);
  function first(b) {
    const stay = kind === "hotel" && b.date && b.nights && !["abgesagt", "abgelehnt"].includes(b.status);
    if (!hasTime(b) && !stay) return null;
    const firm = b.site || S.firma, [tag, datum] = long(b.date).split(", ");
    return el("div", { class: "k-jetzt" }, el("div", { class: "k-jetzt-o" }, el("div", null, el("small", null, stay ? "Bringen, " + tag : tag), el("b", null, datum)), el("div", { class: "k-jetzt-z" }, el("small", null, stay ? "Nächte" : S.dropoff && kind === "termin" ? "Abgabe" : "Uhrzeit"), el("b", null, stay ? b.nights : hm(b.start)))),
      el("p", null, el("small", null, "Adresse"), el("strong", null, `${firm.strasse}, ${firm.plz} ${firm.ort}`)));
  }

  function rows(b) {
    const firm = b.site || S.firma, address = `${firm.strasse}, ${firm.plz} ${firm.ort}`;
    const extra = Object.entries(b.extra || {}).map(([id, v]) => [((S.fields || []).find(f => f.id === id) || { label: id }).label, v]);
    const offer = kind === "gruppe" ? (typeof b.offer === "number" ? ((S.offers || []).find(o => o.id === b.offer) || {}).name : b.offer && (b.offer.name || b.offer)) : null;
    let price = null;
    if (b.price != null && kind === "termin") price = b.price_type === "anfrage" && !b.price ? "Preis auf Anfrage" : K.price(b) + (b.price ? ", " + S.worte.zahlung : "");
    else if (b.price != null && (kind === "gruppe" || kind === "hotel")) price = K.euro(b.price);
    return [
      ["Angebot", offer], [S.worte.leistung, (b.items || []).map(itemName).join(", ")], ["Beschreibung", kind === "anfrage" ? b.text : null],
      ["Zimmer", b.room], ["Tier", b.animal], ["Bringen", kind === "hotel" && !first(b) ? long(b.date) : null], ["Abholen", b.to ? long(b.to) : null], ["Nächte", b.nights], ["Tiere", b.pets > 1 ? b.pets : null],
      ["Datum", b.date && kind !== "hotel" && !hasTime(b) ? long(b.date) : null], ["Uhrzeit", b.start != null && !hasTime(b) ? `${hm(b.start)}${b.len && !(S.dropoff && kind === "termin") ? " bis " + hm(b.start + b.len) : ""} Uhr` : null],
      ["Dauer", b.len ? K.dur(b.len) : null], [S.worte.person || "Bei", S.worte.person ? teamName(b.team) : null], ["Personen", b.people],
      ["Wunschtag", b.wish_date ? long(b.wish_date) : null], ["Postleitzahl", b.plz], ["Fotos", b.photos || null], ...extra,
      ["Nachricht", kind === "gruppe" || kind === "hotel" ? b.text : null], ["Name", b.name], ["Telefon", b.tel], ["E-Mail", b.email],
      ["Adresse", kind === "anfrage" || first(b) ? null : address], ["Preis", price]
    ].filter(r => r[1] !== null && r[1] !== undefined && r[1] !== "");
  }

  function show(b) {
    const [h, sub] = texts(b), off = ["abgesagt", "abgelehnt"].includes(b.status);
    const canCancel = b.can_cancel !== undefined ? b.can_cancel : ["gebucht", "neu", "angefragt", "bestaetigt"].includes(b.status);
    const again = { termin: ["termin.html", "Noch einmal buchen"], anfrage: ["anfrage.html", "Neue Anfrage"], gruppe: ["gruppe.html", "Neue Anfrage"], hotel: ["hotel.html", "Andere Tage wählen"] }[kind];
    const ask = el("div", { class: "k-confirm", hidden: true }), err = K.alertBox();
    const cancel = el("button", { type: "button", class: "k-btn k-ghost", onclick: () => { ask.hidden = false; yes.focus(); } }, kind === "anfrage" ? "Anfrage zurückziehen" : "Absagen");
    const yes = el("button", { type: "button", class: "k-btn" }, kind === "anfrage" ? "Ja, zurückziehen" : "Ja, absagen");
    const send = K.once(yes, async () => {
      err.textContent = "";
      try { await K.api(path + "/cancel", "POST"); looks = 0; await get(); scrollTo(0, 0); const t = root.querySelector("h1"); if (t) t.focus(); }
      catch (e) { err.textContent = e.message; }
    });
    yes.addEventListener("click", send);
    ask.append(el("p", null, el("strong", null, "Möchten Sie wirklich absagen?"), kind === "anfrage" ? "" : " Das wird dann wieder frei."),
      el("div", { class: "k-row" }, yes, el("button", { type: "button", class: "k-btn k-ghost", onclick: () => { ask.hidden = true; cancel.focus(); } }, "Nein, behalten")), err);
    const yesErr = K.alertBox(), accept = b.can_accept ? el("button", { type: "button", class: "k-btn" }, "Ja, das passt") : null;
    if (accept) accept.addEventListener("click", K.once(accept, async () => {
      yesErr.textContent = "";
      try { await K.api(path + "/accept", "POST", { n: b.offer.n }); looks = 0; await get(); scrollTo(0, 0); const t = root.querySelector("h1"); if (t) t.focus(); }
      catch (e) { yesErr.textContent = e.message; yesErr.focus(); }
    }));
    const offer = kind === "anfrage" && b.offer ? el("section", { class: "k-offer" }, el("p", { class: "k-offer-price" }, K.price(b.offer)),
      b.offer.text ? el("p", { class: "k-offer-text" }, b.offer.text) : null, b.offer.until ? el("p", { class: "k-help" }, `Der Preis gilt bis ${long(b.offer.until)}.`) : null,
      accept ? [el("div", { class: "k-row" }, accept), el("p", { class: "k-help" }, "Ihr Ja ist noch kein Auftrag. Wir rufen Sie an und besprechen Termin und Ablauf."), yesErr] : null) : null;
    const until = canCancel ? stamp(b.cancel_until) : "";
    const tooLate = !canCancel && !off && ["gebucht", "bestaetigt"].includes(b.status);
    const calendar = (kind === "termin" && b.status === "gebucht") || ((kind === "gruppe" || kind === "hotel") && b.status === "bestaetigt");
    const mail = b.email && b.mail === "gesendet" ? `Wir haben eine E-Mail an ${b.email} geschickt.` : b.email && ["fehler", "entfallen"].includes(b.mail) ? "Die E-Mail konnte nicht geschickt werden. Bitte speichern Sie diese Seite als Lesezeichen." : "";
    /* Eine Hauptsache, darunter zwei gleich große Nebenwege */
    const link = el("button", { type: "button", class: "k-btn", "aria-live": "polite", onclick: async () => {
      let ok = true; try { await navigator.clipboard.writeText(location.href); } catch { ok = false; }
      link.textContent = ok ? "Link kopiert" : "Bitte die Adresse oben im Browser kopieren"; setTimeout(() => { link.textContent = "Link kopieren"; }, 2500);
    } }, "Link kopieren");
    const write = K.mailUs("Nachricht schreiben"); write.className = "k-btn k-ghost";
    const main = off ? el("a", { class: "k-btn", href: again[0] }, again[1]) : calendar ? el("button", { type: "button", class: "k-btn", onclick: () => ics(b) }, "In den Kalender") : canCancel && !accept ? link : null;
    const taten = el("div", { class: "k-taten" }, main, canCancel ? el("div", null, write, cancel) : null);
    root.replaceChildren(...[
      el("div", { class: "k-ok" },
        el("div", null, el("h1", { tabindex: -1 }, h), el("p", { class: "k-lead", role: "status" }, sub), el("p", { role: "status" }, mail), offer),
        el("div", null, first(b), taten, el("div", { class: "k-ticket" }, el("dl", null, rows(b).map(([a, v]) => [el("dt", null, a), el("dd", null, String(v))]))))),
      until ? el("p", { class: "k-help" }, `Online absagen geht bis ${until}.`) : null,
      tooLate ? el("p", { class: "k-help" }, "Online absagen geht nicht mehr. Bitte ", K.mailUs("schreiben Sie uns"), ".") : null,
      ask].filter(Boolean));
    if (b.mail === "wartet" && looks++ < 5) timer = setTimeout(() => { if (ask.hidden) get(); }, 4000);
  }

  function ics(b) {
    const f = S.firma, esc = s => String(s).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
    const len = b.len || ((S.offers || []).find(o => o.name === b.offer || o.id === b.offer) || {}).minutes || 60;
    const day = v => `${v.getFullYear()}${String(v.getMonth() + 1).padStart(2, "0")}${String(v.getDate()).padStart(2, "0")}`;
    const t = m => { const d = K.date(b.date); d.setMinutes(m); return `${day(d)}T${hm(d.getHours() * 60 + d.getMinutes()).replace(":", "")}00`; };
    const what = (b.items || []).map(itemName).join(", ") || (b.room || typeof b.offer === "string" ? b.room || b.offer : S.worte.termin);
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kern//DE", "BEGIN:VEVENT", "UID:" + token.slice(0, 16) + "@kern",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), ...(b.to ? ["DTSTART;VALUE=DATE:" + day(K.date(b.date)), "DTEND;VALUE=DATE:" + day(new Date(+K.date(b.to) + 90000000))] : ["DTSTART:" + t(b.start), "DTEND:" + t(b.start + len)]),
      "SUMMARY:" + esc(f.name + ": " + what), "LOCATION:" + esc(`${f.strasse}, ${f.plz} ${f.ort}`), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" })), a = el("a", { href: url, download: "termin.ics" });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  addEventListener("hashchange", route);
  route();
})();
