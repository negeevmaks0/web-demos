/* Fassung ohne Server: beantwortet dieselben Aufrufe wie K.api im Browser. Nichts wird übertragen.
   Gespeichert wird nur im sessionStorage, also bis der Tab geschlossen wird, Fotos nur verkleinert. Die Verwaltung dazu: lokal_betrieb.js. Startwerte: window.KSTART. */
(() => {
  "use strict";
  const STORE = "k-lokal-" + window.KSTART.firma.slug, EIGEN = STORE + "-betrieb";
  /* Was die Verwaltung in diesem Tab geändert hat, gilt vor den Startwerten */
  const eigen = () => { try { return JSON.parse(sessionStorage.getItem(EIGEN)) || {}; } catch { return {}; } };
  const C = { closures: [], absences: [], open_days: [], ...window.KSTART, ...eigen() };
  const merke = o => { try { sessionStorage.setItem(EIGEN, JSON.stringify({ ...eigen(), ...o })); } catch { /* gilt bis zum Neuladen */ } return o; };
  const id_ = (items = read()) => Math.max(0, ...Object.values(items).map(x => x.id || 0)) + 1;
  let memory = {};
  const read = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || memory; } catch { return memory; } };
  const write = items => { memory = items; try { sessionStorage.setItem(STORE, JSON.stringify(items)); } catch { /* bleibt im Speicher der Seite */ } };
  const fail = (message, status = 409, field = "") => { throw Object.assign(Error(message), { status, field }); };
  const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, "0")).join("");
  const p2 = n => String(n).padStart(2, "0");
  const key = d => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;

  /* Uhrzeit an der Wand in der Zeitzone der Firma, gerechnet wird in UTC */
  function wall() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: C.zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { today: `${p.year}-${p.month}-${p.day}`, now: +p.hour * 60 + +p.minute, at: Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) };
  }
  const stamp = (date, min) => Date.parse(date + "T00:00:00Z") + min * 60000;
  const fixed = date => (C.holidays.includes(date) || C.closed_yearly.includes(date.slice(5))) && !C.open_days.includes(date);
  const off = date => fixed(date) || C.closures.some(c => c.from <= date && date <= c.to);
  const cross = (a, b) => a.flatMap(([x, y]) => b.map(([u, v]) => [Math.max(x, u), Math.min(y, v)])).filter(([x, y]) => x < y);
  const bookings = () => Object.values(read()).filter(x => x.kind === "termin" && x.status !== "abgesagt");

  /* Aktion und eigene Fotos der Verwaltung: localStorage, damit sie auch in einem neuen Tab zu sehen sind */
  const WEB = STORE + "-website", FOTO = STORE + "-foto-";
  function website() {
    const out = { aktion: { an: false, titel: "", text: "", bis: null }, fotos: {} };
    try {
      Object.assign(out.aktion, JSON.parse(localStorage.getItem(WEB)));
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(FOTO)) out.fotos[k.slice(FOTO.length)] = localStorage.getItem(k); }
    } catch { /* Speicher gesperrt: es gilt die gebaute Seite */ }
    return out;
  }
  function gueltig(today) {
    const { aktion: { an, ...a }, fotos } = website();
    return { aktion: an && !(a.bis && a.bis < today) ? a : null, fotos };
  }

  /* freie Fenster [person, von, bis, bis mit Puffer] */
  function windows(date, earliest, skip) {
    if (off(date)) return null;
    const wd = new Date(stamp(date, 0)).getUTCDay(), shop = C.hours[wd] || [], out = [];
    let open = 0;
    for (const t of C.team) {
      const shifts = t.hours && Object.keys(t.hours).length ? cross(shop, t.hours[wd] || []) : shop;
      const away = C.absences.filter(a => (a.team === null || a.team === t.id) && a.from <= date && date <= a.to).map(a => [a.start ?? 0, a.end ?? 1440]);
      const there = away.reduce((spans, [u, v]) => spans.flatMap(([x, y]) => [[x, Math.min(y, u)], [Math.max(x, v), y]]).filter(([x, y]) => x < y), shifts);
      const busy = skip === "alle" ? [] : bookings().filter(b => b.date === date && b.team_id === t.id && b.id !== skip).map(b => [b.start, b.start + b.len + b.buffer]).sort((a, b) => a[0] - b[0]);
      for (const [a, z] of there) {
        open = Math.max(open, z);
        let at = Math.max(a, earliest);
        for (const [c, d] of [...busy, [z, z]]) {
          const end = Math.min(c, z);
          if (at < end) out.push([t.id, at, end, Math.min(1440, ...busy.map(x => x[0]).filter(x => x >= end))]);
          at = Math.max(at, d);
          if (at >= z) break;
        }
      }
    }
    return { open, free: out };
  }

  function days(lead = C.lead, skip, from = "", to = "") {
    const { today, at } = wall(), limit = new Date(at + lead * 60000), first = key(limit), cut = limit.getUTCHours() * 60 + limit.getUTCMinutes(), out = [];
    const begin = from > today ? from : today, end = to || key(new Date(stamp(today, 0) + C.horizon * 86400000));
    for (let t = stamp(begin, 0); t <= stamp(end, 0); t += 86400000) {
      const date = key(new Date(t));
      if (date < first) continue;
      const w = windows(date, date === first ? cut : 0, skip);
      if (w && w.open && !(date === first && w.open <= cut)) out.push({ date, free: w.free });
    }
    return out;
  }

  function offers() {
    const { today, at } = wall(), groups = Object.values(read()).filter(x => x.kind === "gruppe" && x.status !== "abgesagt");
    return C.offers.map(o => {
      const dates = [];
      for (let i = 0; i <= C.horizon; i++) {
        const date = key(new Date(stamp(today, 0) + i * 86400000));
        if (off(date)) continue;
        for (const start of o.times[new Date(stamp(date, 0)).getUTCDay()] || []) {
          if (stamp(date, start) <= at + C.lead * 60000) continue;
          const taken = groups.filter(g => g.offer_id === o.id && g.date === date && g.start === start).reduce((n, g) => n + g.people, 0);
          dates.push({ date, start, left: o.max - taken });
        }
      }
      const { times, ...rest } = o;
      return { ...rest, dates };
    });
  }

  /* ---------- Tierhotel: Nächte und Plätze, wie kern/app/modi/hotel.py ---------- */
  const tag = (d, n) => key(new Date(stamp(d, 0) + n * 86400000));
  const nights = (a, b) => { const out = []; for (let d = a; d < b; d = tag(d, 1)) out.push(d); return out; };
  const stays = () => Object.values(read()).filter(x => x.kind === "hotel" && ["angefragt", "bestaetigt"].includes(x.status));
  function rooms(skip) {
    return C.rooms.map(r => {
      const used = {};
      for (const b of stays()) if (b.room_id === r.id && b.id !== skip) for (const n of nights(b.date, b.to)) if (n >= wall().today) used[n] = (used[n] || 0) + b.pets;
      return { ...r, used };
    });
  }
  const urlaub = () => [...C.closures, ...C.absences.filter(a => a.team === null && a.start === null)].filter(c => c.to >= wall().today).map(c => ({ from: c.from, to: c.to }));
  const lang = d => new Date(stamp(d, 0)).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  function stay(x, betrieb, skip) {
    const { today } = wall(), r = rooms(skip).find(y => y.id === +x.room) || fail("Dieses Zimmer gibt es nicht mehr. Bitte laden Sie die Seite neu.", 404), n = nights(x.date, x.to);
    if (!n.length) fail("Die Abreise muss nach der Anreise liegen.", 422, "to");
    if (!betrieb) {
      if (x.date <= today) fail("Die Anreise geht frühestens morgen. Für heute rufen Sie bitte an.");
      if (n.length > C.hotel.max_nights) fail(`Online gehen höchstens ${C.hotel.max_nights} Nächte. Für länger schreiben Sie uns bitte.`);
      for (const d of [x.date, x.to]) if (fixed(d) || !(C.hours[new Date(stamp(d, 0)).getUTCDay()] || []).length) fail(`Am ${lang(d)} haben wir geschlossen. Bitte wählen Sie einen anderen Tag zum Bringen oder Abholen.`);
      if (urlaub().some(c => c.from <= x.to && x.date <= c.to)) fail("In dieser Zeit haben wir Betriebsurlaub.");
    }
    const voll = n.find(d => (r.used[d] || 0) + x.pets > r.places);
    if (voll) fail(`In der Nacht ab ${lang(voll)} ist nicht mehr genug Platz.`);
    return { room: r.name, room_id: r.id, date: x.date, to: x.to, rate: r.price, price: r.price * x.pets * n.length };
  }

  function state() {
    const t = wall();
    const year = +t.today.slice(0, 4), yearly = [0, 1, 2, 3].flatMap(i => C.closed_yearly.map(d => `${year + i}-${d}`));
    const closed = [...new Set([...C.holidays, ...yearly])].sort().filter(d => d >= t.today && fixed(d)).map(d => ({ from: d, to: d }));
    closed.push(...[...C.closures, ...C.absences.filter(a => a.team === null && a.start === null)].filter(c => c.to >= t.today).map(c => ({ from: c.from, to: c.to })));
    closed.sort((a, b) => a.from.localeCompare(b.from));
    const out = { firma: C.firma, worte: C.worte, modi: C.modi, today: t.today, now: t.now, raster: C.raster, cancel_hours: C.cancel_hours, max_minutes: C.max_minutes, dropoff: C.dropoff,
      hours: C.hours, closed, fields: C.fields, services: C.services, team: C.team.map(x => ({ id: x.id, name: x.name })), website: gueltig(t.today) };
    if (C.modi.includes("termin")) { out.days = days(); out.sites = C.sites; }
    if (C.modi.includes("anfrage")) out.requests = C.requests;
    if (C.modi.includes("gruppe")) out.offers = offers();
    if (C.modi.includes("hotel")) {
      const last = tag(t.today, C.hotel.horizon);
      Object.assign(out, { rooms: rooms(), hotel: { last, max_nights: C.hotel.max_nights, cancel_days: C.hotel.cancel_days, off: nights(t.today, tag(last, 1)).filter(fixed), shut: urlaub() } });
    }
    if (C.modi.includes("karte")) out.menu = C.menu;
    return out;
  }

  const chosen = ids => C.services.filter(s => (ids || []).includes(s.id));
  const person = body => ({ name: body.name, tel: body.tel, email: body.email || "", extra: body.extra || {} });

  function save(body, record) {
    const items = read(), same = Object.entries(items).find(([, x]) => x.key === body.key);
    if (same) return { id: same[0], photos_until: null };
    const nummer = id_(items), id = token();
    items[id] = { src: "online", seen: false, made: Date.now() / 1000 | 0, ...record(), id: nummer, key: body.key };
    write(items);
    return { id, photos_until: null };
  }

  const create = {
    bookings: body => save(body, () => {
      const sv = chosen(body.services), len = sv.reduce((n, s) => n + s.min, 0), buffer = Math.max(0, ...sv.map(s => s.buffer || 0));
      const day = days().find(d => d.date === body.date), at = C.sites.find(x => x.id === body.site);
      if (C.sites.length && !at) fail("Bitte wählen Sie einen Standort.", 422, "site");
      const fits = day && sv.length ? day.free.filter(([who, a, b, until]) => (!C.sites.length || at.team.includes(who)) && (!body.team || who === body.team) && sv.every(s => !s.team || s.team.includes(who)) && body.start >= a && body.start % C.raster === 0 && body.start + len <= b && body.start + len + buffer <= until) : [];
      if (!fits.length) fail("Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.");
      const load = id => bookings().filter(b => b.date === body.date && b.team_id === id).reduce((n, b) => n + b.len, 0);
      const who = fits.map(f => f[0]).sort((a, b) => load(a) - load(b) || a - b)[0];
      const kinds = [...new Set(sv.map(s => s.price_type))];
      return { kind: "termin", status: "gebucht", date: body.date, start: body.start, len, buffer, team_id: who, items: sv.map(s => s.name), price: sv.reduce((n, s) => n + s.price, 0), price_type: kinds.length === 1 ? kinds[0] : "ab", ...person(body) };
    }),
    requests: body => save(body, () => ({ kind: "anfrage", status: "neu", items: chosen(body.services).map(s => s.name), text: body.text, plz: body.plz, wish_date: body.wish_date || null, photos: 0, offer: null, ...person(body) })),
    stays: body => save(body, () => ({ kind: "hotel", status: "angefragt", ...stay(body), pets: body.pets, animal: body.animal, known: body.known, text: body.text || "", ...person(body) })),
    groups: body => save(body, () => {
      const o = offers().find(x => x.id === body.offer), d = o && o.dates.find(x => x.date === body.date && x.start === body.start);
      if (!d || body.people < o.min || body.people > d.left) fail("So viele Plätze sind nicht mehr frei. Bitte wählen Sie einen anderen Termin.");
      return { kind: "gruppe", status: "angefragt", offer: o.name, offer_id: o.id, date: body.date, start: body.start, len: o.minutes, people: body.people, price: o.price * body.people, text: body.text || "", ...person(body) };
    })
  };

  function out(r) {
    const { key: _, team_id, offer_id, buffer, id: _1, src, seen, made, note, bilder, room_id, rate, ...d } = r;
    const [a, host] = r.email.split("@");
    Object.assign(d, { tel: "…" + r.tel.slice(-4), email: r.email ? `${a[0]}…@${host}` : "", mail: "" });
    if (r.kind === "termin") d.site = C.sites.find(x => x.team.includes(team_id)) || null;
    if (r.kind === "termin") d.team = (C.team.find(t => t.id === team_id) || {}).name;
    const open = ["gebucht", "neu", "angefragt", "kontakt", "angebot", "zusage"].includes(r.status);
    if (r.kind === "anfrage") d.can_accept = r.status === "angebot" && !!r.offer && !(r.offer.until && r.offer.until < wall().today);
    d.can_cancel = open;
    if (r.kind === "hotel") d.nights = nights(r.date, r.to).length;
    if (r.date && r.kind !== "anfrage") {
      const until = r.kind === "hotel" ? stamp(r.date, 0) - C.hotel.cancel_days * 86400000 : stamp(r.date, r.start) - C.cancel_hours * 3600000;
      d.can_cancel = r.kind === "hotel" ? r.status === "angefragt" && wall().at < stamp(r.date, 0) || r.status === "bestaetigt" && wall().at < until : open && wall().at < until;
      const u = new Date(until);
      d.cancel_until = `${key(u)}T${p2(u.getUTCHours())}:${p2(u.getUTCMinutes())}`;
    }
    return d;
  }

  const KINDS = { bookings: "termin", requests: "anfrage", groups: "gruppe", stays: "hotel" };
  function answer(path, method, body) {
    if (method === "GET" && path === "state") return state();
    const [kind, id, action] = path.split("/");
    if (!KINDS[kind]) fail("Das gibt es hier nicht.", 404);
    if (method === "POST" && !id) return create[kind](body);
    const items = read(), r = items[decodeURIComponent(id || "")];
    if (!r || r.kind !== KINDS[kind]) fail("Diesen Eintrag gibt es nicht.", 404);
    if (method === "PUT" && action === "photos") {
      if (r.photos >= C.requests.photos) fail(`Es sind höchstens ${C.requests.photos} Fotos möglich.`);
      r.photos += 1; r.bilder = [...(r.bilder || []), body]; write(items);
      return { count: r.photos };
    }
    if (method === "POST" && action === "accept") {
      if (!out(r).can_accept) fail("Zu dieser Anfrage gibt es gerade keinen offenen Preis.");
      if (r.offer.n !== body.n) fail("Der Preis wurde gerade geändert. Bitte laden Sie die Seite neu.");
      r.status = "zusage"; r.seen = false; write(items);
    }
    if (method === "POST" && action === "cancel") {
      if (!out(r).can_cancel) fail("Absagen geht jetzt nicht mehr.");
      r.status = "abgesagt"; r.seen = false; write(items);
    }
    return out(r);
  }

  /* Fotos nur klein und nur in diesem Tab, neu gezeichnet und damit ohne Ort und Kamera */
  async function klein(file) {
    try {
      const b = await createImageBitmap(file), k = Math.min(1, 480 / Math.max(b.width, b.height)), c = document.createElement("canvas");
      c.width = Math.max(1, b.width * k | 0); c.height = Math.max(1, b.height * k | 0);
      c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", .7);
    } catch { fail("Dieses Foto können wir nicht lesen. Möglich sind JPG, PNG und WebP.", 422, "photos"); }
  }

  const B = window.KBETRIEB = { C, merke, read, write, id: id_, token, key, stamp, wall, windows, days, bookings, state, fail, stay, rooms, nights, tag, website, WEB, FOTO };
  window.KLOKAL = async (path, method = "GET", body) => {
    if (path.startsWith("admin/")) return B.verwaltung ? B.verwaltung(path.slice(6), method, body) : fail("Das gibt es hier nicht.", 404);
    return answer(path, method, body instanceof Blob ? await klein(body) : body);
  };
})();
