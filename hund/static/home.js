/* Startseite: Beim Scrollen läuft der lange Dackel vorbei. Danach Preise nach Größe und freie Zeiten. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), buehne = $("#buehne"), hund = $("#dackel"), gruss = $(".gruss"), boden = $(".boden"), mass = $(".mass");
  const kopf = hund.querySelector(".kopfteil"), ende = hund.querySelector(".endteil"), ohr = kopf.querySelector(".ohr"), schwanz = ende.querySelector(".schwanz"), stuecke = [...hund.querySelectorAll(".stueck")];
  const beine = [...hund.querySelectorAll(".bein")], leise = matchMedia("(prefers-reduced-motion: reduce)");
  let weg = 0, u = 1, hoch = 0, x = 0, raf = 0, letzte = 0, wedelt = 0, ruhig = false, schmal = false;
  const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = t => t * t * (3 - 2 * t);

  function messen() {
    ruhig = leise.matches || innerHeight < 420;
    buehne.classList.toggle("ruhig", ruhig);
    if (ruhig) { buehne.style.height = ""; for (const e of [hund, gruss, boden, ohr, schwanz, ...beine]) e.style.transform = ""; gruss.style.opacity = ""; return; }
    schmal = innerWidth < 900; hoch = innerHeight; u = kopf.getBoundingClientRect().height / 720;
    weg = Math.max(1, hund.scrollWidth - innerWidth);
    buehne.style.height = Math.round(weg * (schmal ? 1.05 : .9) + hoch) + "px";
    x = soll(); bitte();
  }
  const soll = () => klemm(-buehne.getBoundingClientRect().top / Math.max(1, buehne.offsetHeight - hoch)) * weg;
  function malen(ts) {
    const dt = Math.min(60, letzte ? ts - letzte : 16), s = soll(); letzte = ts;
    x += (s - x) * (1 - Math.exp(-dt / 70)); if (Math.abs(s - x) < .3) x = s;
    const sicht = buehne.getBoundingClientRect().bottom > 0, gang = x / (u * 95), los = weich(klemm(x / (innerWidth * (schmal ? .55 : .4))));
    /* Auf dem Handy steht der Kopf zuerst tiefer, damit die Überschrift Platz hat */
    const tief = schmal ? (1 - los) * hoch * .3 : 0, hops = Math.abs(Math.sin(gang)) * -7 * u;
    hund.style.transform = `translate3d(${-x}px,${tief + hops}px,0)`;
    boden.style.transform = `translate3d(${-x * 1.18}px,0,0)`;
    gruss.style.opacity = 1 - klemm(x / (innerWidth * .26)); gruss.style.visibility = x > innerWidth * .27 ? "hidden" : "visible";
    if (!schmal) gruss.style.transform = `translate(${-x * .5}px,-50%)`;
    beine.forEach((b, i) => { b.style.transform = `rotate(${Math.sin(gang + (i % 2 ? Math.PI : 0)) * 17}deg)`; });
    ohr.style.transform = `rotate(${Math.sin(gang * 2) * 4 + klemm((s - x) / 60, -14, 14)}deg)`;
    const da = x > weg - innerWidth * .7;
    if (da) wedelt += dt; schwanz.style.transform = `rotate(${da ? 9 + Math.sin(wedelt / 85) * 9 : 9 + Math.sin(gang) * 4}deg)`;
    raf = sicht && (x !== s || da && !document.hidden) ? requestAnimationFrame(malen) : 0; if (!raf) letzte = 0;
    document.body.classList.toggle("s-bar", scrollY > buehne.offsetHeight - hoch * .7);
    const cm = Math.round((weg - x) / u / 5) * 5; if (x > innerWidth * .42 && x < weg - innerWidth * .62) mass.textContent = `Noch ${(cm / 100).toFixed(1).replace(".", ",")} m bis zum Schwanz`;
    mass.classList.toggle("an", x > innerWidth * (schmal ? 1.5 : .62) && x < weg - innerWidth * (schmal ? 1.1 : .72));
  }
  const bitte = () => { if (!raf && !ruhig) raf = requestAnimationFrame(malen); };
  addEventListener("scroll", () => ruhig ? document.body.classList.toggle("s-bar", scrollY > innerHeight * .6) : bitte(), { passive: true });
  let breite = 0; addEventListener("resize", () => { if (innerWidth !== breite || Math.abs(innerHeight - hoch) > 140) { breite = innerWidth; messen(); } });
  leise.addEventListener("change", messen); document.addEventListener("visibilitychange", bitte); addEventListener("load", messen);
  breite = innerWidth; messen();
  /* Mit der Tastatur: der Dackel läuft zum gewählten Link */
  hund.addEventListener("focusin", e => {
    if (ruhig) return; const k = $(".klebt"); k.scrollLeft = 0;
    const r = e.target.getBoundingClientRect(); if (r.left > 0 && r.right < innerWidth) return;
    const ziel = klemm(r.left + x - innerWidth * .4, 0, weg); scrollTo({ top: buehne.offsetTop + ziel / weg * (buehne.offsetHeight - hoch), behavior: "instant" });
  });
  setInterval(() => { if (!ruhig && x < 700 && !document.hidden) { kopf.classList.add("zwinkert"); setTimeout(() => kopf.classList.remove("zwinkert"), 130); } }, 4200);

  /* ---------- Preise nach Größe ---------- */
  const el = K.el, waage = $(".waage"), NS = "http://www.w3.org/2000/svg";
  /* Drei Umrisse: Dackel, Mischling, großer Hund */
  const FORM = {
    klein: ["0 0 200 104", "M6 40c0-5 5-8 11-9l22-6c4-9 12-15 22-14 10 0 16 7 19 16 4 8 12 9 22 9h52c14 0 22 6 24 14 8 2 14-6 18-18 1-4 6-3 5 2-2 18-8 30-20 32 0 8-3 13-6 18v12c0 4-2 6-6 6h-10c-4 0-4-5 0-6l4-2V80H92v14c0 4-2 6-6 6H75c-4 0-4-5 0-6l5-2V80c-10-4-16-12-17-24-1-6-5-9-12-9l-34-1C10 46 6 44 6 40z"],
    mittel: ["0 0 200 150", "M8 44c0-5 4-9 10-10l22-6c5-12 14-18 26-18l6-8c3-3 7-1 7 3l2 14c6 7 8 14 9 22 14 6 30 8 48 8 18 0 28 6 32 16 8 0 14-10 16-24 1-5 7-4 7 1 0 22-7 36-20 40-1 10-4 16-6 22l4 34c0 6-2 9-7 9h-10c-4 0-4-6 0-7l3-2-7-32c-16 4-34 4-52 0l2 32c0 6-2 9-7 9H83c-4 0-4-6 0-7l4-2-4-38c-10-8-15-20-16-34-1-8-6-12-14-12l-34-2C12 52 8 49 8 44z"],
    gross: ["0 0 200 190", "M8 42c0-6 5-9 11-10l20-6c6-12 15-18 27-18 14 0 23 8 27 22 3 12 10 18 22 21 14 3 30 2 42 6 12 4 18 12 19 22 7 2 11 12 11 30 0 12-3 24-7 30-3 3-7 1-6-3 3-12 4-24 0-34-1 10-3 18-5 26l3 44c0 7-3 10-8 10h-11c-5 0-5-6 0-8l3-2-7-42c-14 6-32 7-48 3l1 40c0 7-3 10-8 10H83c-5 0-5-6 0-8l4-2-5-46c-10-10-14-24-15-42-1-12-6-18-16-19l-32-2C12 52 8 48 8 42z"]
  };
  const G = [["klein", "Klein", "bis 10 kg", "Zum Beispiel Yorkshire Terrier, Malteser oder Zwergdackel."], ["mittel", "Mittel", "10 bis 25 kg", "Zum Beispiel Cocker Spaniel, Beagle oder Kleinpudel."], ["groß", "Groß", "über 25 kg", "Zum Beispiel Golden Retriever, Schäferhund oder Königspudel."]];
  let wahl = "klein", st = null;
  function bild(g) { const [v, d] = FORM[g === "groß" ? "gross" : g], s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", v); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; }
  function groesse() {
    const fokus = waage.contains(document.activeElement);
    waage.replaceChildren(...G.map(([k, n, t]) => el("button", { type: "button", "aria-pressed": String(k === wahl), onclick: () => { wahl = k; groesse(); } }, bild(k), el("b", {}, n), el("small", {}, t))));
    if (fokus) waage.querySelector("[aria-pressed=true]").focus();
    $(".gsatz").textContent = G.find(g => g[0] === wahl)[3];
    if (!st) return;
    const l = ["Komplettpflege " + wahl, "Baden und Föhnen " + wahl, "Trimmen von Hand", "Krallen"].map(n => st.services.find(s => s.name === n)).filter(Boolean);
    $(".gpreise").replaceChildren(...l.map(s => el("li", {}, el("a", { href: "termin.html?l=" + s.id }, el("b", {}, s.name.replace(" " + wahl, "")), el("b", {}, K.price(s)), el("span", {}, `${K.dur(s.min)}, ${s.text || ""}`)))));
  }
  groesse();
  async function laden() {
    const kasten = $("#next"); kasten.replaceChildren(K.skeleton(3));
    try { st = await K.load(); } catch (e) { K.loadError(kasten, e, laden); return; }
    document.querySelectorAll("[data-preis]").forEach(n => { const s = st.services.find(v => v.name === n.dataset.preis); if (s) n.textContent = s.name.endsWith("klein") ? "ab " + K.price(s).replace(/^ab\s/, "") : K.price(s); });
    groesse();
    const erste = st.services.find(s => s.name === "Baden und Föhnen klein") || st.services[0];
    if (!erste) { kasten.replaceChildren(el("p", {}, "Zurzeit kann online nichts gebucht werden.")); return; }
    const t = K.date(st.today); t.setDate(t.getDate() + 1); const morgen = K.key(t);
    const frei = st.days.map(d => [d.date, K.slots(d, [erste.id])]).filter(d => d[1].length).slice(0, 3);
    kasten.replaceChildren(...frei.map(([d, z]) => { const n = Math.max(1, Math.floor(z.length / 4)), l = z.filter((_, i) => i % n === 0).slice(0, 4);
      return el("div", {}, el("h3", {}, (d === st.today ? "Heute, " : d === morgen ? "Morgen, " : "") + K.long(d)), el("div", { class: "k-chips" }, l.map(m => el("a", { href: `termin.html?l=${erste.id}&d=${d}&t=${m}` }, K.hm(m))))); }));
    if (!frei.length) kasten.replaceChildren(el("p", {}, "In den nächsten Wochen ist online nichts frei. ", K.mailUs("Schreiben Sie uns"), "."));
  }
  laden();
})();
