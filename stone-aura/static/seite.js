(() => {
  "use strict";
  const { D, t, el, lesen, aendern, geld, preis } = B, $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
  const name = document.body.dataset.seite;

  /* ---------- Kopf ---------- */
  const menue = $(".menue"), nav = $("#nav"), zu = () => { menue.setAttribute("aria-expanded", "false"); document.body.classList.remove("offen"); };
  menue.addEventListener("click", () => { const o = menue.getAttribute("aria-expanded") !== "true"; menue.setAttribute("aria-expanded", String(o)); document.body.classList.toggle("offen", o); });
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("offen")) { zu(); menue.focus(); } });
  nav.addEventListener("click", e => { if (e.target.closest("a")) zu(); });
  const zaehl = () => { const n = lesen().merk.length, z = $("#anzahl"); z.hidden = !n; z.textContent = n; };

  /* ---------- Merken ---------- */
  function merken() {
    const m = lesen().merk;
    $$("[data-merk]").forEach(b => {
      const an = m.includes("p" + b.dataset.merk), aus = lesen().weg.includes(+b.dataset.merk);
      if ("weiter" in b.dataset) { b.disabled = aus; if (aus) b.textContent = t("vergriffen"); return; }
      b.setAttribute("aria-pressed", String(an)); b.setAttribute("aria-label", `${t(an ? "gemerkt" : "merken")}: ${D.s[b.dataset.merk][0]}`); b.title = t(an ? "gemerkt" : "merken"); b.hidden = aus;
    });
    zaehl();
  }
  addEventListener("click", e => {
    const b = e.target.closest("[data-merk]"); if (!b) return; const k = "p" + b.dataset.merk;
    if ("weiter" in b.dataset) { aendern(s => { if (!s.merk.includes(k)) s.merk.push(k); }); location.href = "auswahl.html"; return; }
    aendern(s => { s.merk = s.merk.includes(k) ? s.merk.filter(x => x !== k) : [...s.merk, k]; }); merken();
  });
  /* Preise und Bestand aus der Verwaltung */
  $$("[data-id]").forEach(k => { const i = +k.dataset.id, p = $(".preis", k), aus = lesen().weg.includes(i); k.dataset.preis = preis(i); if (p) p.textContent = aus ? t("vergriffen") : geld(preis(i)); k.classList.toggle("aus", aus); });

  /* ---------- Schaufenster ---------- */
  const schau = $("#schau");
  if (schau) {
    const f = { stein: "", art: "", preis: "", herren: "", silber: "", farbe: "" }, start = +schau.dataset.start || 12, karten = $$(".karte", schau), voll = schau.classList.contains("voll"); let zeig = voll ? 99 : start;
    for (const e of location.hash.slice(1).split("&")) { const [a, b] = e.split("="); if (a in f && b && /^[\w-]+$/.test(b)) f[a] = b; }
    const passt = k => (!f.stein || k.dataset.stein === f.stein) && (!f.art || k.dataset.art === f.art) && (!f.herren || "herren" in k.dataset) && (!f.silber || "silber" in k.dataset) && (!f.farbe || k.dataset.farbe === f.farbe) && (!f.preis || (([a, b]) => k.dataset.preis > a && k.dataset.preis <= b)(f.preis.split("-").map(Number)));
    const malen = () => {
      const l = karten.filter(passt); karten.forEach(k => { k.hidden = true; }); l.slice(0, zeig).forEach(k => { k.hidden = false; });
      $("#zahl").textContent = l.length === 1 ? t("eins") : t("stuecke", { n: l.length }); $("#leer").hidden = l.length > 0; $("#leeren").hidden = !Object.values(f).some(Boolean); const m = $("#mehr"); if (m) m.hidden = l.length <= zeig;
      $$("[data-perle]", schau).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.perle === f.stein))); $$("[data-f]", schau).forEach(b => b.setAttribute("aria-pressed", String(f[b.dataset.f] === b.dataset.w)));
      schau.style.setProperty("--ton", f.stein ? D.stein[f.stein][1] : f.farbe ? D.farben[f.farbe] : "transparent"); schau.classList.toggle("getoent", !!(f.stein || f.farbe));
    };
    const um = (a, w) => { f[a] = f[a] === w ? "" : w; if (!voll) zeig = start; malen(); if (voll) history.replaceState(null, "", "#" + Object.entries(f).filter(x => x[1]).map(x => x.join("=")).join("&")); };
    schau.addEventListener("click", e => { const p = e.target.closest("[data-perle]"), k = e.target.closest("[data-f]"); if (p) um("stein", p.dataset.perle); else if (k) { um(k.dataset.f, k.dataset.w); if (k.closest(".farben") && f.farbe) $("#treffer").scrollIntoView({ block: "start" }); } else if (e.target.id === "mehr") { zeig += start; malen(); } else if (e.target.id === "leeren") { for (const a in f) f[a] = ""; malen(); if (voll) history.replaceState(null, "", location.pathname); } });
    malen(); if (f.farbe && $("#treffer")) requestAnimationFrame(() => $("#treffer").scrollIntoView({ block: "start", behavior: "instant" }));
    if (voll) addEventListener("hashchange", () => location.reload());
  }

  /* ---------- Kleine Ringe ---------- */
  $$("[data-ring]").forEach(z => { const a = B.lies(z.dataset.ring); if (a) B.ring(z, a); });
  $$("[data-ringpreis]").forEach(z => { z.textContent = geld(B.armpreis(B.lies(z.dataset.ringpreis))); });

  /* ---------- Bilder am Stück ---------- */
  $$("[data-bild]").forEach(b => b.addEventListener("click", () => { const g = $(".gross"); g.removeAttribute("srcset"); g.src = b.dataset.bild; $$("[data-bild]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));

  /* ---------- Öffnungszeit ---------- */
  const { tag, std } = B.jetzt(); let txt;
  if (B.auf(tag) && B.kurz(tag)) txt = t("kurzt"); else if (B.auf(tag) && std >= 10 && std < 20) txt = t("offen"); else if (B.auf(tag) && std < 10) txt = t("zu1"); else { let n = 1; while (!B.auf(B.plus(tag, n))) n++; txt = t("zu2", { t: n === 1 ? t("morgen") : B.fmt(B.plus(tag, n), { weekday: "long" }) }); }
  $$("[data-offen]").forEach(p => { p.textContent = txt; p.classList.toggle("ja", txt === t("offen")); });

  /* ---------- Armband gestalten ---------- */
  if ($("#ring")) {
    const start = () => ({ w: 17, s: 8, metall: "g", muster: 3, st: "bko", x: {} }); let a = B.lies(location.hash.slice(1)) || start(), platz = 0, perle = -1, alt = null, dran = new Set(B.lies(location.hash.slice(1)) ? [0, 1, 2] : []); const offen = () => { for (let i = 0; i < plaetze().length; i++) if (!dran.has(i)) return i; return -1; };
    const gruppe = (id, l, wert, fn) => $(id).replaceChildren(...l.map(([v, x]) => el("button", { type: "button", "aria-pressed": String(wert === v), onclick: () => { fn(v); malen(); $(id).children[l.findIndex(y => y[0] === v)].focus({ preventScroll: true }); } }, x)));
    const plaetze = () => ({ 1: ["platz1"], 2: ["platz1", "platz2"], 3: ["platz1", "platz2", "platz3"], 4: ["platz1", "platzA"] })[a.muster];
    const name = b => D.perlen[B.ABC.indexOf(b)];
    function malen(merk = true) {
      const p = plaetze(); if (platz >= p.length) platz = 0; if (perle >= B.anzahl(a)) perle = -1;
      B.ring($("#ring"), a, perle, i => { perle = perle === i ? -1 : i; malen(false); const z = $$("#ring .p")[i]; z && z.focus({ preventScroll: true }); });
      $("#plaetze").replaceChildren(...p.map((x, i) => el("button", { type: "button", "aria-pressed": String(perle < 0 && platz === i), onclick: () => { platz = i; perle = -1; malen(false); $("#plaetze").children[i].focus({ preventScroll: true }); } }, el("img", { src: name(a.st[i])[3], alt: "", width: 320, height: 320 }), el("span", null, el("small", null, t(x)), name(a.st[i])[2]))));
      const jetzt = perle >= 0 ? B.perlen(a)[perle] : a.st[platz]; $$("#palette button").forEach((b, i) => b.setAttribute("aria-pressed", String(B.ABC[i] === jetzt)));
      gruppe("#muster", [[1, t("m1")], [2, t("m2")], [3, t("m3")], [4, t("m4")]], a.muster, v => { a.muster = v; a.x = {}; const n = { 1: 1, 2: 2, 3: 3, 4: 2 }[v]; for (const c of "bikocg") if (a.st.length < n && !a.st.includes(c)) a.st += c; a.st = a.st.slice(0, 3); platz = Math.max(0, offen()); });
      gruppe("#laenge", [15, 16, 17, 18, 19, 20, 21].map(v => [v, `${v} ${t("cm")}`]), a.w, v => { a.w = v; });
      gruppe("#groesse", [6, 8, 10].map(v => [v, `${v} ${t("mm")}`]), a.s, v => { a.s = v; a.x = {}; perle = -1; });
      gruppe("#metall", [["0", t("ohne")], ["s", t("silber")], ["g", t("gold")]], a.metall, v => { a.metall = v; });
      const n = B.anzahl(a), c = B.code(a); for (const k in a.x) if (+k >= n) delete a.x[k];
      $("#hinweis").textContent = perle >= 0 ? t("tausch", { n: perle + 1 }) : t("tippen"); $("#kurz").textContent = `${a.w} ${t("cm")}, ${n} ${t("perlen")}`; $("#preis").textContent = geld(B.armpreis(a));
      const drin = lesen().merk.includes("a" + c); $("#rein").textContent = t(drin ? "drin" : "rein"); $("#rein").dataset.drin = drin ? "1" : "";
      if (merk) history.replaceState(null, "", "#" + c);
    }
    $$("#palette button").forEach((b, i) => b.addEventListener("click", () => { const c = B.ABC[i]; if (perle >= 0) { a.x[perle] = c; perle = -1; } else { a.st = a.st.slice(0, platz) + c + a.st.slice(platz + 1); const neu = !dran.has(platz); dran.add(platz); if (neu && offen() >= 0) platz = offen(); } malen(); }));
    $("#neu").addEventListener("click", () => { a = start(); dran.clear(); platz = 0; perle = -1; malen(); });
    $("#zufall").addEventListener("click", () => { const z = [...B.ABC].sort(() => Math.random() - .5).slice(0, 3).join(""); a = { ...a, muster: 2 + Math.floor(Math.random() * 3), st: z, x: {} }; dran = new Set([0, 1, 2]); platz = 0; perle = -1; malen(); });
    $("#teilen").addEventListener("click", async e => { const b = e.currentTarget; b.textContent = t(await B.kopie(location.href) ? "kopiert" : "nichtk"); clearTimeout(alt); alt = setTimeout(() => { b.textContent = t("link"); }, 2400); });
    $("#rein").addEventListener("click", e => { if (e.currentTarget.dataset.drin) { location.href = "auswahl.html"; return; } aendern(s => { s.merk.push("a" + B.code(a)); }); malen(); zaehl(); });
    addEventListener("hashchange", () => { const n = B.lies(location.hash.slice(1)); if (n) { a = n; dran = new Set([0, 1, 2]); platz = 0; perle = -1; malen(); scrollTo({ top: 0, behavior: "smooth" }); } });
    malen();
  }

  /* ---------- Schmuck finden ---------- */
  if ($("#finder")) {
    const F = { blau: ["lapis"], gruen: ["malachit", "amazonit"], violett: ["amethyst"], rot: ["granat", "rosenquarz"], gelb: ["citrin", "bernstein", "karneol"], braun: ["tigerauge"], hell: ["mondstein"], dunkel: ["onyx", "labradorit"] }, w = { art: "", farbe: "", preis: "" }, karten = $$(".finder .karte");
    const l = { art: Object.entries(D.art), farbe: Object.keys(F).map(k => [k, t(k)]), preis: [["20", t("p1")], ["50", t("p2")], ["100", t("p3")]] };
    const malen = () => {
      $("#finder").replaceChildren(...[["art", "f1"], ["farbe", "f2"], ["preis", "f3"]].map(([k, h]) => el("fieldset", null, el("legend", null, t(h)), el("div", { class: "wahl" }, l[k].map(([v, x], i) => el("button", { type: "button", "aria-pressed": String(w[k] === v), onclick: () => { w[k] = w[k] === v ? "" : v; malen(); $$(`#finder fieldset`)[["art", "farbe", "preis"].indexOf(k)].querySelectorAll("button")[i].focus({ preventScroll: true }); } }, k === "farbe" ? el("img", { src: D.perlen.find(p => p[0] === F[v][0])[3], alt: "", width: 320, height: 320 }) : null, x))))));
      const punkte = k => (!w.art || k.dataset.art === w.art) * 3 + (!w.farbe || k.dataset.farbe === w.farbe) * 4 + (!w.preis || +k.dataset.preis <= +w.preis) * 2, frei = karten.filter(k => !k.classList.contains("aus")), s = frei.map(k => [punkte(k), k]).sort((a, b) => b[0] - a[0]), n = s.filter(x => x[0] === 9).length, z = n ? s.slice(0, Math.min(6, n)) : s.slice(0, 6);
      karten.forEach(k => { k.hidden = true; }); z.forEach(([, k]) => { k.hidden = false; }); $("#fstand").textContent = n > 6 ? t("fst", { n }) : n ? t("fst2", { n }) : t("fst0");
    };
    malen();
  }

  /* ---------- Auswahl und Anfrage ---------- */
  const stueck = k => { if (k[0] === "p") { const i = +k.slice(1); return D.s[i] && { titel: D.s[i][0], preis: preis(i), bild: el("img", { src: D.s[i][2], alt: "", width: 560, height: 560 }), href: `stueck-${i + 1}.html`, aus: lesen().weg.includes(i) }; } const a = B.lies(k.slice(1)); if (!a) return null; const r = el("span", { class: "ring" }); B.ring(r, a); return { titel: t("eigenes"), text: B.beschreibung(a), preis: B.armpreis(a), bild: r, href: "armband.html#" + k.slice(1), eigen: true }; };
  const root = $("#auswahl");
  if (root) {
    const w = { laden: D.laeden[0][0], tag: "", zeit: "", name: "", kontakt: "", notiz: "" };
    const malen = () => {
      const l = lesen().merk.map(k => [k, stueck(k)]).filter(x => x[1]);
      if (!l.length) { root.replaceChildren(el("div", { class: "leer" }, el("h2", null, t("nix")), el("p", null, t("nixt")), el("div", { class: "knoepfe" }, el("a", { class: "knopf", href: "armband.html" }, t("gestalten")), el("a", { class: "knopf leer", href: "schmuck.html" }, t("zumschmuck"))))); return; }
      const eigen = l.some(x => x[1].eigen), tage = []; let d = B.jetzt().tag, n = 0; const min = eigen ? 3 : 1;
      while (tage.length < 10) { d = B.plus(d, 1); if (!B.auf(d) || B.kurz(d)) continue; if (++n >= min) tage.push(d); }
      if (!tage.some(x => B.iso(x) === w.tag)) w.tag = "";
      const wahl = (k, liste, h, extra) => { const e = el("p", { class: "err", id: "e-" + k }), f = el("fieldset", { "aria-describedby": "e-" + k }, el("legend", null, h), el("div", { class: "wahl" + (k === "tag" ? " tage" : "") }, liste.map(([v, x, u]) => el("button", { type: "button", "aria-pressed": String(w[k] === v), onclick: ev => { w[k] = v; $$("button", f).forEach(b => b.setAttribute("aria-pressed", String(b === ev.currentTarget))); e.textContent = ""; } }, x, u ? el("small", null, u) : null))), extra || null, e); return f; };
      const feld = (k, attr, art = "input", hilfe) => { const e = el("p", { class: "err", id: "e-" + k }), i = el(art, { id: "i-" + k, "aria-describedby": "e-" + k, value: w[k], ...attr, oninput: ev => { w[k] = ev.target.value; e.textContent = ""; ev.target.removeAttribute("aria-invalid"); } }); return el("div", { class: "feld" }, el("label", { for: "i-" + k }, t(k), k === "notiz" ? el("small", null, t("frei")) : null), i, hilfe ? el("p", { class: "klein" }, hilfe) : null, e); };
      const pruefen = ev => {
        ev.preventDefault(); const f = [], k = w.kontakt.trim();
        if (!w.tag) f.push("tag"); if (!w.zeit) f.push("zeit"); if (w.name.trim().length < 2) f.push("name"); if (!/^\S+@\S+\.\S{2,}$/.test(k) && !(/^[\d\s+()/-]+$/.test(k) && k.replace(/\D/g, "").length > 6)) f.push("kontakt");
        f.forEach(x => { $("#e-" + x).textContent = t("e_" + x); const i = $("#i-" + x); if (i) i.setAttribute("aria-invalid", "true"); });
        if (f.length) { const z = $("#i-" + f[0]) || $("#e-" + f[0]).parentElement.querySelector("button"); z.focus(); return; }
        const token = [...crypto.getRandomValues(new Uint8Array(9))].map(v => v.toString(36).padStart(2, "0")).join("");
        aendern(s => { s.anfragen.push({ token, nr: 101 + s.anfragen.length, status: "neu", made: Date.now(), ...w, stuecke: l.map(([c, x]) => ({ k: c, titel: x.titel, text: x.text || "", preis: x.preis })) }); s.merk = []; }); location.href = "beleg.html#" + token;
      };
      root.replaceChildren(el("ul", { class: "liste" }, l.map(([k, x]) => el("li", { class: x.aus ? "aus" : null }, el("a", { href: x.href, class: "bild", "aria-label": x.titel }, x.bild), el("div", null, el("b", null, x.titel), x.text ? el("p", { class: "klein" }, x.text) : null, x.eigen ? el("a", { href: x.href }, t("aendern")) : null, el("button", { type: "button", class: "text", onclick: () => { aendern(s => { s.merk = s.merk.filter(y => y !== k); }); malen(); zaehl(); } }, t("weg"))), el("span", { class: "preis" }, x.aus ? t("vergriffen") : geld(x.preis), x.eigen ? el("small", null, t("richt")) : null))), el("li", { class: "summe" }, el("b", null, t("summe")), el("span", { class: "preis" }, geld(l.reduce((s, x) => s + x[1].preis, 0))))),
        el("form", { novalidate: true, onsubmit: pruefen }, el("h2", null, t("fh")), wahl("laden", D.laeden.map(x => [x[0], x[1], x[2]]), t("laden")), wahl("tag", tage.map(x => [B.iso(x), B.fmt(x, { weekday: "short" }).replace(".", ""), B.fmt(x, { day: "numeric", month: "short" }).replace(".", ". ").trim()]), t("tag"), eigen ? el("p", { class: "klein" }, t("eigenfrist")) : null), wahl("zeit", ["z1", "z2", "z3"].map(z => [z, t(z)]), t("zeit")), feld("name", { autocomplete: "name", maxlength: 80 }), feld("kontakt", { autocomplete: "email", maxlength: 100 }, "input", t("kontakth")), feld("notiz", { rows: 3, maxlength: 500 }, "textarea"), el("button", { class: "knopf" }, t("senden"))));
    };
    malen();
  }

  /* ---------- Beleg ---------- */
  const beleg = $("#beleg");
  if (beleg) {
    const malen = () => {
      const a = lesen().anfragen.find(x => x.token === location.hash.slice(1));
      if (!a) { beleg.replaceChildren(el("h1", null, t("fehlt")), el("p", null, t("fehltt")), el("a", { class: "knopf", href: "schmuck.html" }, t("zumschmuck"))); return; }
      const o = D.laeden.find(x => x[0] === a.laden), d = B.tag(a.tag), lebt = ["neu", "ok"].includes(a.status);
      const kal = () => { const h = { z1: ["10", "13"], z2: ["13", "17"], z3: ["17", "20"] }[a.zeit], z = a.tag.replace(/-/g, ""), esc = v => v.replace(/[\\;,]/g, "\\$&"), l = el("a", { download: "stone-aura.ics", href: URL.createObjectURL(new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Stone Aura//DE", "BEGIN:VEVENT", "UID:" + a.token + "@stone-aura", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), `DTSTART;TZID=Europe/Berlin:${z}T${h[0]}0000`, `DTEND;TZID=Europe/Berlin:${z}T${h[1]}0000`, "SUMMARY:Stone Aura", "LOCATION:" + esc(`${o[1]}, ${o[2]}, ${o[3]}`), "END:VEVENT", "END:VCALENDAR", ""].join("\r\n")], { type: "text/calendar" })) }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); };
      const frage = el("dialog", { "aria-labelledby": "fr" }, el("h2", { id: "fr" }, t("absagenf")), el("div", { class: "knoepfe" }, el("button", { type: "button", class: "knopf rot", onclick: () => { aendern(s => { s.anfragen.find(x => x.token === a.token).status = "ab"; }); frage.close(); malen(); } }, t("ja")), el("button", { type: "button", class: "knopf leer", onclick: () => frage.close() }, t("nein"))));
      beleg.replaceChildren(el("p", { class: "nr" }, "№ " + a.nr), el("h1", null, t("s_" + a.status)), el("p", { class: "lead" }, t(`s_${a.status}t`)),
        lebt ? el("div", { class: "schein" }, el("div", null, el("small", null, B.fmt(d, { weekday: "long" })), el("b", null, B.fmt(d, { day: "numeric", month: "long" }))), el("div", { class: "zeit" }, el("b", null, t(a.zeit))), el("p", null, el("small", null, t("wo")), el("b", null, o[1]), `${o[2]}, ${o[3]}`)) : "",
        lebt ? el("div", { class: "taten" }, el("button", { type: "button", class: "knopf", onclick: kal }, t("kal")), el("div", null, el("a", { class: "knopf leer", href: o[4], rel: "noopener noreferrer" }, t("route")), el("button", { type: "button", class: "knopf leer", onclick: () => frage.showModal() }, t("absagen")))) : el("a", { class: "knopf", href: "schmuck.html" }, t("weiter")),
        el("ul", { class: "liste" }, a.stuecke.map(s => { const x = stueck(s.k); return el("li", null, el("span", { class: "bild" }, x && x.bild), el("div", null, el("b", null, s.titel), s.text ? el("p", { class: "klein" }, s.text) : null), el("span", { class: "preis" }, geld(s.preis))); }), el("li", { class: "summe" }, el("b", null, t("summe")), el("span", { class: "preis" }, geld(a.stuecke.reduce((s, x) => s + x.preis, 0))))), frage);
    };
    malen(); addEventListener("hashchange", malen); addEventListener("storage", malen);
  }
  merken(); addEventListener("storage", merken); addEventListener("pageshow", e => { if (e.persisted) merken(); });
})();
