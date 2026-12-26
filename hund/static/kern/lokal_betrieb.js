/* Verwaltung ohne Server: beantwortet die Aufrufe admin/... im Browser, mit denselben Regeln wie kern/app.
   Braucht lokal.js (window.KBETRIEB). Alles liegt im sessionStorage: Was hier geändert wird, sieht die Website im selben Tab,
   und was auf der Website gebucht wird, steht hier unter „Neu“. Beispiele zum Füllen: window.KBEISPIELE. */
(() => {
  "use strict";
  const B = window.KBETRIEB, { C, fail, stamp, key, days, windows } = B;
  const has = m => C.modi.includes(m);
  const own = o => Object.assign(C, o, B.merke(o));
  const today = () => B.wall().today;
  const plus = (d, n) => key(new Date(stamp(d, 0) + n * 86400000));
  const next = list => Math.max(0, ...list.map(x => x.id)) + 1;
  const clean = v => String(v || "").trim().replace(/\s+/g, " ");
  const one = (list, id) => list.find(x => x.id === +id) || fail("Diesen Eintrag gibt es nicht mehr.", 404);
  const entries = kind => Object.entries(B.read()).filter(([, x]) => x.kind === kind);
  const change = (kind, id, fn) => { const all = B.read(), r = Object.values(all).find(x => x.kind === kind && x.id === +id) || fail("Diesen Eintrag gibt es nicht mehr.", 404); fn(r); B.write(all); return r; };
  const ask = text => { throw Object.assign(Error(text), { status: 409, canForce: true }); };

  /* ---------- Ausgaben ---------- */
  const extra = r => ({ name: r.name, tel: r.tel, email: r.email, extra: r.extra || {}, status: r.status, seen: !!r.seen, made: r.made || 0, src: r.src || "online", note: r.note || "" });
  const booking = r => ({ id: r.id, date: r.date, start: r.start, len: r.len, team: r.team_id, items: r.items, price: r.price, price_type: r.price_type, buffer: r.buffer || 0, ...extra(r) });
  const outside = plz => !!C.requests.area && !C.requests.area.plz.some(p => plz.startsWith(p));
  const request = (token, r) => ({ id: r.id, items: r.items, text: r.text, plz: r.plz, wish_date: r.wish_date, photos: r.bilder && r.bilder.length ? r.bilder : r.photos, offer: r.offer, outside: outside(r.plz), link: r.offer ? `bestaetigung.html#anfrage=${token}` : "", ...extra(r) });
  const group = r => ({ id: r.id, offer: r.offer, date: r.date, start: r.start, people: r.people, price: r.price, text: r.text, ...extra(r) });
  const guest = r => ({ id: r.id, room: r.room, room_id: r.room_id, date: r.date, to: r.to, pets: r.pets, animal: r.animal, known: r.known, price: r.price, text: r.text, ...extra(r) });
  const team = () => C.team.map(t => ({ ...t, hours: t.hours || {}, services: C.services.filter(s => s.team.includes(t.id)).map(s => s.id) }));
  const settings = () => ({ raster: C.raster, horizon: C.horizon, lead: C.lead, cancel_hours: C.cancel_hours, remind: C.remind !== false, notify: C.notify !== false, open_days: C.open_days });

  function state() {
    const s = B.state(), t = today();
    const d = { ...s, services: C.services, team: team(), closures: C.closures.filter(c => c.to >= t), mail: {}, website: B.website(), user: "", bookings: [], requests: [], groups: [], stays: [] };
    if (has("termin")) Object.assign(d, { bookings: entries("termin").map(([, r]) => booking(r)).filter(b => b.date >= t || !b.seen).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), absences: C.absences.filter(a => a.to >= t), settings: settings() });
    if (has("anfrage")) Object.assign(d, { requests: entries("anfrage").map(([k, r]) => request(k, r)).sort((a, b) => b.id - a.id) });
    if (has("gruppe")) Object.assign(d, { groups: entries("gruppe").map(([, r]) => group(r)), offers: C.offers });
    if (has("hotel")) Object.assign(d, { stays: entries("hotel").map(([, r]) => guest(r)) });
    return d;
  }

  /* ---------- Termine ---------- */
  const buffer = ids => Math.max(0, ...C.services.filter(s => ids.includes(s.id)).map(s => s.buffer || 0));
  const able = (who, ids) => C.services.filter(s => ids.includes(s.id)).every(s => !s.team || s.team.includes(who));
  function place({ date, start, len, buf, ids, who, skip, prefer, force }) {
    const people = C.team.map(t => t.id).filter(i => !who || i === who), can = people.filter(i => able(i, ids));
    if (start + len > 1440) fail("Das geht über Mitternacht hinaus. Bitte wählen Sie eine frühere Zeit.", 409, "start");
    if (date > plus(today(), 365)) fail("Dieser Tag liegt zu weit weg. Möglich ist höchstens ein Jahr im Voraus.", 409, "date");
    const booked = B.bookings().filter(b => b.date === date && b.id !== skip);
    const clear = people.filter(i => !booked.some(b => b.team_id === i && b.start < start + len && start < b.start + b.len));
    const load = i => booked.filter(b => b.team_id === i).reduce((n, b) => n + b.len, 0);
    const best = list => list.includes(prefer) ? prefer : [...list].sort((a, b) => load(a) - load(b) || a - b)[0];
    if (!force) {
      if (!can.length) ask("Diese Leistung macht die gewählte Person nicht.");
      if (stamp(date, start) < B.wall().at - C.raster * 60000) ask("Diese Zeit ist schon vorbei oder zu kurzfristig. Bitte wählen Sie eine andere.");
      const fits = (w, b) => (w ? w.free : []).filter(([i, a, z, until]) => can.includes(i) && start >= a && start + len <= z && start + len + b <= until).map(x => x[0]);
      const good = fits(windows(date, 0, skip), buf);
      if (good.length) return best(good);
      if (!fits(windows(date, 0, "alle"), 0).length) ask("Diese Zeit liegt außerhalb der Arbeitszeit.");
      if (clear.some(i => can.includes(i))) ask("Danach bleibt nicht genug Zeit bis zum nächsten Eintrag.");
      fail("Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.");
    }
    if (!clear.length) fail("Zu dieser Zeit ist schon ein anderer Eintrag da. Bitte wählen Sie eine andere Zeit oder Person.");
    return best(clear);
  }

  function book(x) {
    const sv = C.services.filter(s => x.services.includes(s.id)), len = sv.reduce((n, s) => n + s.min, 0), buf = buffer(x.services), kinds = [...new Set(sv.map(s => s.price_type))];
    if (!sv.length) fail("Bitte wählen Sie mindestens eine Leistung.", 422, "services");
    const who = place({ date: x.date, start: x.start, len, buf, ids: x.services, who: x.team, force: x.force });
    const r = { id: B.id(), kind: "termin", status: "gebucht", date: x.date, start: x.start, len, buffer: buf, team_id: who, items: sv.map(s => s.name), price: sv.reduce((n, s) => n + s.price, 0), price_type: kinds.length === 1 ? kinds[0] : "ab",
      name: clean(x.name), tel: x.tel || "", email: x.email || "", extra: x.extra || {}, note: x.note || "", src: "betrieb", seen: true, made: Date.now() / 1000 | 0 };
    B.write({ ...B.read(), [B.token()]: r });
    return booking(r);
  }

  const patchBooking = (id, x) => booking(change("termin", id, r => {
    if (x.seen) r.seen = true;
    if (x.note !== undefined) r.note = x.note;
    const date = x.date || r.date, start = x.start ?? r.start;
    if (date !== r.date || start !== r.start || x.team && x.team !== r.team_id) {
      if (r.status !== "gebucht") fail("Nur gebuchte Einträge lassen sich verschieben.");
      const ids = C.services.filter(s => r.items.includes(s.name)).map(s => s.id);
      r.team_id = place({ date, start, len: r.len, buf: r.buffer || 0, ids, who: x.team, skip: r.id, prefer: r.team_id, force: x.force });
      r.date = date; r.start = start;
    }
    if (x.status && x.status !== r.status) {
      if (r.status === "abgesagt") fail("Abgesagt bleibt abgesagt. Bitte tragen Sie die Zeit neu ein.");
      if (["erledigt", "fehlt"].includes(x.status) && B.wall().at < stamp(r.date, r.start)) fail("Das geht erst, wenn der Termin begonnen hat.", 409, "status");
      r.status = x.status;
    }
  }));

  /* ---------- Leistungen, Team, Zeiten ---------- */
  const unique = (list, name, id) => list.some(x => x.name === name && x.id !== id) && fail(`„${name}“ gibt es schon.`, 409, "name");
  function service(id, x) {
    const name = clean(x.name), old = id && one(C.services, id), sid = old ? old.id : next(C.services);
    if (!name) fail("Bitte geben Sie einen Namen ein.", 422, "name");
    unique(C.services, name, sid);
    const row = { key: "", group: "", unit: "", buffer: 0, team: C.team.map(t => t.id), ...old, ...x, id: sid, name, price: x.price_type === "anfrage" ? 0 : x.price };
    if (!row.team) row.team = C.team.map(t => t.id);
    const list = old ? C.services.map(s => s.id === sid ? row : s) : [...C.services, row];
    own({ services: list.map(s => s.id === sid ? s : { ...s, clash: [...s.clash.filter(c => c !== sid), ...(row.clash.includes(s.id) ? [sid] : [])] }) });
    return C.services;
  }
  function person(id, x) {
    const name = clean(x.name), old = id && one(C.team, id), tid = old ? old.id : next(C.team);
    if (!name) fail("Bitte geben Sie einen Namen ein.", 422, "name");
    unique(C.team, name, tid);
    const row = { ...old, id: tid, name, hours: x.hours || {} };
    own({ team: old ? C.team.map(t => t.id === tid ? row : t) : [...C.team, row],
      services: C.services.map(s => ({ ...s, team: [...s.team.filter(i => i !== tid), ...(!x.services || x.services.includes(s.id) ? [tid] : [])].sort((a, b) => a - b) })) });
    if (!old && C.sites.length) own({ sites: C.sites.map((o, i) => i ? o : { ...o, team: [...o.team, tid] }) });
    return team();
  }
  const last = list => list.length === 1 && fail("Den letzten Eintrag kann man nicht löschen. Legen Sie zuerst einen neuen an.");
  const order = (list, ids) => ids.length === list.length ? ids.map(i => one(list, i)) : fail("Die Liste hat sich geändert. Bitte laden Sie die Seite neu.");
  const span = x => { if (x.from > x.to) fail("Der letzte Tag liegt vor dem ersten.", 422, "to"); if (x.to < today()) fail("Diese Tage sind schon vorbei.", 422, "to"); };
  function absence(x) {
    span(x);
    const a = { id: next(C.absences), team: x.team ?? null, from: x.from, to: x.to, start: x.start ?? null, end: x.end ?? null, reason: clean(x.reason) };
    own({ absences: [...C.absences, a] });
    return { id: a.id, conflicts: B.bookings().filter(b => b.status === "gebucht" && b.date >= today() && b.date >= a.from && b.date <= a.to && (a.team === null || b.team_id === a.team) && (a.start === null || b.start < a.end && a.start < b.start + b.len)).map(booking) };
  }

  /* ---------- Anfragen und Gruppen ---------- */
  function patchRequest(id, x) {
    change("anfrage", id, r => {
      if (x.seen) r.seen = true;
      if (x.note !== undefined) r.note = x.note.trim();
      if (x.status && x.status !== r.status) {
        if (r.status === "abgesagt") fail("Der Kunde hat diese Anfrage zurückgezogen.");
        if (x.status === "zusage" && !r.offer) fail("Bitte schicken Sie zuerst einen Preis.");
        r.status = x.status;
      }
      if (x.offer) {
        if (["abgesagt", "erledigt", "abgelehnt"].includes(r.status)) fail("Diese Anfrage ist schon abgeschlossen.");
        r.offer = { until: null, ...x.offer, n: (r.offer ? r.offer.n : 0) + 1, text: x.offer.text.trim() };
        r.status = "angebot"; r.seen = true;
      }
    });
    return state().requests.find(r => r.id === +id);
  }
  const patchGroup = (id, x) => group(change("gruppe", id, r => { if (x.seen) r.seen = true; if (x.status) r.status = x.status; }));
  /* ---------- Tierhotel ---------- */
  const patchStay = (id, x) => guest(change("hotel", id, r => {
    if (x.seen) r.seen = true;
    if (x.note !== undefined) r.note = x.note.trim();
    if (x.room || x.date || x.to) Object.assign(r, B.stay({ room: x.room || r.room_id, date: x.date || r.date, to: x.to || r.to, pets: r.pets }, true, r.id));
    if (x.status) r.status = x.status;
  }));
  function addStay(x) {
    const r = { kind: "hotel", status: "bestaetigt", ...B.stay(x, true), pets: x.pets, animal: clean(x.animal), known: true, text: x.text || "", name: clean(x.name), tel: x.tel, email: "", extra: {}, note: "", id: B.id(), src: "betrieb", seen: true, made: Date.now() / 1000 | 0 };
    B.write({ ...B.read(), [B.token()]: r });
    return guest(r);
  }
  function room(id, method, x) {
    const old = id && one(C.rooms, id), most = old ? Math.max(0, ...Object.values(B.rooms().find(r => r.id === old.id).used)) : 0;
    if (method === "DELETE") { if (most) fail(`In „${old.name}“ sind noch Tiere eingetragen. Bitte legen Sie diese zuerst um.`); return own({ rooms: C.rooms.filter(r => r !== old) }).rooms; }
    unique(C.rooms, clean(x.name), old ? old.id : 0);
    if (most > x.places) fail(`Es sind schon ${most} Plätze in einer Nacht vergeben. Weniger geht erst danach.`);
    const row = { ...x, name: clean(x.name), text: clean(x.text), id: old ? old.id : next(C.rooms) };
    return own({ rooms: old ? C.rooms.map(r => r === old ? row : r) : [...C.rooms, row] }).rooms;
  }
  const KIND = { bookings: "termin", requests: "anfrage", groups: "gruppe", stays: "hotel" };

  /* ---------- Kunden ---------- */
  const digits = v => (v || "").replace(/\D/g, "").replace(/^(0049|49|0)/, "");
  function search(q) {
    const w = q.trim().toLowerCase(), n = digits(q);
    if (w.length < 3) fail("Bitte geben Sie mindestens drei Zeichen ein.", 422, "q");
    return Object.values(B.read()).filter(r => r.name.toLowerCase().includes(w) || (r.email || "").toLowerCase().includes(w) || n.length > 3 && digits(r.tel).includes(n))
      .map(r => ({ kind: r.kind, id: r.id, name: r.name, tel: r.tel, email: r.email, date: r.date || key(new Date((r.made || 0) * 1000)), what: r.kind === "termin" ? r.items.join(", ") : r.kind === "hotel" ? `${r.room}, ${r.animal}` : (r.text || "").slice(0, 80) }));
  }
  const erase = refs => { B.write(Object.fromEntries(Object.entries(B.read()).filter(([, r]) => !refs.some(x => x.kind === r.kind && x.id === r.id)))); return { ok: true }; };

  /* ---------- Speisekarte ---------- */
  function menu(what, id, method, x) {
    const cats = C.menu.map(c => ({ ...c, items: [...c.items] }));
    if (what === "categories") {
      if (method === "DELETE") return own({ menu: cats.filter(c => c.id !== +id) });
      if (id) one(cats, id).name = clean(x.name); else cats.push({ id: next(cats), name: clean(x.name), items: [] });
      return own({ menu: cats });
    }
    const all = cats.flatMap(c => c.items), { category, ...rest } = x || {}, home = cats.find(c => c.items.some(i => i.id === +id));
    if (id && !home) fail("Diesen Eintrag gibt es nicht mehr.", 404);
    if (method === "DELETE") home.items = home.items.filter(i => i.id !== +id);
    else if (id) Object.assign(one(home.items, id), rest);
    else one(cats, category).items.push({ id: next(all), ...rest });
    return own({ menu: cats });
  }

  /* ---------- Tabelle ---------- */
  function csv(q) {
    const cell = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const hm = m => String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    const rows = range(q).map(b => [b.date.split("-").reverse().join("."), hm(b.start), hm(b.start + b.len), (C.team.find(t => t.id === b.team) || {}).name || "", b.items.join(", "), (b.price / 100).toFixed(2).replace(".", ","), b.price_type, b.status, b.name, b.tel, b.email, b.src, b.note]);
    return "\ufeff" + [["Datum", "Beginn", "Ende", C.worte.person || "Bei", C.worte.leistungen, "Preis", "Preisart", "Status", "Name", "Telefon", "E-Mail", "Gebucht über", "Notiz"], ...rows].map(r => r.map(cell).join(";")).join("\r\n");
  }
  const range = q => entries("termin").map(([, r]) => booking(r)).filter(b => b.date >= q.get("from") && b.date <= q.get("to")).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);

  /* ---------- Beispiele: einmal je Tab ---------- */
  function fill() {
    if (C.gefuellt) return;
    const X = window.KBEISPIELE || {}, all = B.read(), t = today(), now = Date.now() / 1000 | 0;
    let seed = 7;
    const rnd = n => (seed = seed * 16807 % 2147483647) % n, tel = () => "0171 39200" + String(50 + rnd(50));
    const names = X.namen || [];
    /* Jede Person nur einmal: Vor- und Nachnamen werden gemischt, die Nummern sind für Beispiele reserviert */
    const person = i => {
      const L = names.length, [vor] = names[i % L].split(" "), nach = names[(i + (i / L | 0)) % L].split(" ").slice(1).join(" "), nr = String(i % 100).padStart(2, "0");
      return { name: clean(vor + " " + nach), tel: i < 100 ? "0171 39200" + nr : i < 200 ? "0176 040690" + nr : "" };
    };
    /* Ein Kurs: gleiche Leistung, gleicher Wochentag, alle 4, 6 oder 8 Wochen, von Termin "first" bis "last" (0 = r selbst) */
    const kurs = (r, weeks, first, last) => {
      for (let k = first; k <= last; k++) {
        const date = plus(r.date, k * weeks * 7), w = k && windows(date, 0, "alle");
        if (!w || date === t || !w.free.some(([p, a, z]) => p === r.team_id && a <= r.start && r.start + r.len <= z)) continue;
        if (Object.values(all).some(o => o.date === date && o.team_id === r.team_id && o.start < r.start + r.len + r.buffer && r.start < o.start + o.len + o.buffer)) continue;
        all[B.token()] = { ...r, id: B.id(all), date, status: date < t ? "erledigt" : "gebucht", src: "betrieb", seen: true, made: r.made + Math.min(k, 0) * weeks * 604800 };
      }
    };
    const kurse = [];
    if (has("termin") && names.length) {
      const open = days(0).slice(0, 12);
      let n = 0, frisch = 0;
      open.forEach((d, tag) => d.free.forEach(([who, a, z]) => {
        const mine = C.services.filter(s => s.team.includes(who));
        for (let m = Math.ceil(a / C.raster) * C.raster + rnd(3) * C.raster; mine.length && m < z;) {
          const s = mine[rnd(mine.length)];
          if (m + s.min + (s.buffer || 0) <= z && rnd(100) < (X.dichte || 55)) {
            const neu = tag > 0 && n % 7 === 4 && frisch++ < 5, felder = Object.fromEntries(Object.entries(X.felder || {}).filter(([id]) => { const f = C.fields.find(x => x.id === id); return f && (!f.marked || s.fields.includes(id)); }).map(([id, v]) => [id, v[(n * 5 + 2) % v.length]]));
            const nr = n++, r = all[B.token()] = { id: B.id(all), kind: "termin", status: "gebucht", date: d.date, start: m, len: s.min, buffer: s.buffer || 0, team_id: who, items: [s.name], price: s.price, price_type: s.price_type, ...person(nr), email: "", extra: felder, note: "", src: n % 3 ? "online" : "betrieb", seen: !neu, made: now - n * 1700 };
            if (nr % 3 === 0) kurse.push([r, 4 + nr / 3 % 3 * 2, -1 - nr / 3 % 4, nr % 2]);
          }
          m = Math.ceil((m + s.min + (s.buffer || 0)) / C.raster) * C.raster + rnd(3) * C.raster;
        }
      }));
      /* Dazu einige, die schon da waren und noch keinen neuen Termin haben */
      const alt = kurse.filter((_, i) => i % 4 === 1).slice(0, 6).map(([r], i) => [{ ...r, ...person(n + i) }, 6 + i % 2, -2 - i % 2, -1]);
      [...kurse, ...alt].forEach(x => kurs(...x));
    }
    for (const [i, r] of (has("anfrage") && X.anfragen || []).entries()) {
      const { vor, preis, preis_text, leistungen, bilder, ...rest } = r;
      all[B.token()] = { kind: "anfrage", tel: tel(), email: "", extra: {}, note: "", wish_date: null, ...rest, id: B.id(all), items: C.services.filter(s => leistungen.includes(s.key)).map(s => s.name), bilder: bilder || [], photos: (bilder || []).length,
        offer: preis ? { n: 1, price: preis, price_type: "fix", text: preis_text || "", until: plus(t, 21) } : null, seen: r.status !== "neu", made: now - vor * 3600 - i * 60 };
    }
    /* Tierhotel: [Tier, Zimmer, ab in Tagen, Nächte, Zahl, Status, schon hier] */
    for (const [i, [animal, zimmer, ab, n, pets, status, known, text]] of (has("hotel") && X.hotel || []).entries()) {
      const r = C.rooms[zimmer], offen = d => (C.hours[new Date(stamp(d, 0)).getUTCDay()] || []).length;
      let date = plus(t, ab), to = plus(date, n);
      while (ab && !offen(date)) date = plus(date, 1);
      while (to <= date || !offen(to)) to = plus(to, 1);
      const pers = person(i + 70);
      all[B.token()] = { kind: "hotel", id: B.id(all), room: r.name, room_id: r.id, rate: r.price, price: r.price * pets * B.nights(date, to).length, date, to, pets, animal, known, text: text || "", ...pers, tel: "0171 39200" + String(50 + i), email: "", extra: {}, note: "", status, seen: status !== "angefragt", made: now - i * 7200, src: "online" };
    }
    B.write(all);
    own({ gefuellt: true });
  }

  /* ---------- Website: Aktion und Fotos ---------- */
  function keep(k, v) {
    try { localStorage.setItem(k, v); }
    catch (e) { fail(e.name === "QuotaExceededError" ? "Der Speicher in diesem Browser ist voll. Bitte setzen Sie zuerst ein anderes Foto auf das Original zurück." : "Dieser Browser erlaubt das Speichern gerade nicht.", 507); }
  }
  const dataUrl = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(Error("Dieses Foto können wir nicht lesen.")); r.readAsDataURL(blob); });
  async function website(what, slug, method, x) {
    if (what === "aktion") {
      const a = { an: !!x.an, titel: clean(x.titel), text: clean(x.text), bis: x.bis || null };
      if (a.an && !a.titel) fail("Bitte geben Sie eine Überschrift ein.", 422, "titel");
      if (a.an && a.bis && a.bis < today()) fail("Dieser Tag ist vorbei.", 422, "bis");
      keep(B.WEB, JSON.stringify(a));
    } else if (method === "DELETE") { try { localStorage.removeItem(B.FOTO + slug); } catch { /* dann war auch nichts gespeichert */ } }
    else {
      if (!(x instanceof Blob) || !["image/webp", "image/jpeg"].includes(x.type)) fail("Möglich sind JPG, PNG und WebP.", 422, "photos");
      keep(B.FOTO + slug, await dataUrl(x));
    }
    return B.website();
  }

  function answer(path, method, x) {
    fill();
    const [p, query] = path.split("?"), q = new URLSearchParams(query), [a, b, c] = p.split("/"), del = method === "DELETE";
    if (p === "state") return state();
    if (p === "bookings.csv") return csv(q);
    if (p === "bookings" && method === "GET") return { bookings: range(q) };
    if (p === "bookings") return book(x);
    if (p === "free") return { days: days(-C.raster, +q.get("skip"), q.get("from") || "", q.get("to") || "") };
    if (method === "PATCH" && KIND[a]) return { bookings: patchBooking, requests: patchRequest, groups: patchGroup, stays: patchStay }[a](b, x);
    if (p === "stays") return addStay(x);
    if (a === "rooms") return room(b, method, x);
    if (p === "customers") return search(q.get("q"));
    if (p === "customers/export") return search(q.get("q")).map(r => ({ ...r, data: Object.values(B.read()).find(y => y.kind === r.kind && y.id === r.id) }));
    if (p === "customers/erase") return erase(x.refs);
    if (p === "hours") return own({ hours: x.hours }).hours;
    if (a === "closures") { if (!del) span(x); return own({ closures: del ? C.closures.filter(y => y.id !== +b) : [...C.closures, { id: next(C.closures), team: null, ...x }] }).closures; }
    if (a === "absences") return del ? own({ absences: C.absences.filter(y => y.id !== +b) }).absences : absence(x);
    if (a === "menu") return menu(b, c, method, x);
    if (a === "website") return website(b, c, method, x);
    if (a === "offers") return own({ offers: del ? C.offers.filter(y => y.id !== +b) : b ? C.offers.map(y => y.id === +b ? { ...y, ...x } : y) : [...C.offers, { id: next(C.offers), ...x }] }).offers;
    if (p === "termin/settings") return own(x) && settings();
    if (p === "termin/team/order") return own({ team: order(C.team, x.ids) }) && team();
    if (p === "services/order" || p === "termin/services/order") return own({ services: order(C.services, x.ids) }).services;
    const [what, id] = a === "termin" ? [b, c] : [a, b];
    if (what === "services" && del) { last(C.services); return own({ services: C.services.filter(s => s.id !== +id).map(s => ({ ...s, clash: s.clash.filter(k => k !== +id) })) }).services; }
    if (what === "services") return service(id, x);
    if (what === "team" && del) {
      const t = one(C.team, id); last(C.team);
      if (B.bookings().some(r => r.team_id === t.id && r.status === "gebucht" && r.date >= today())) fail(`Für „${t.name}“ gibt es noch Buchungen. Bitte verschieben Sie diese zuerst.`);
      return own({ team: C.team.filter(y => y.id !== t.id), services: C.services.map(s => ({ ...s, team: s.team.filter(i => i !== t.id) })), sites: C.sites.map(o => ({ ...o, team: o.team.filter(i => i !== t.id) })) }) && team();
    }
    if (what === "team") return person(id, x);
    return fail("Das gibt es hier nicht.", 404);
  }
  B.verwaltung = answer;
})();
