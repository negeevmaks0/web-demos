"use strict";
/* Videos: laden, sobald sie zu sehen sind, und laufen ohne Ende. Bei reduzierter Bewegung bleiben die Bilder stehen. */
(() => {
  const vs = [...document.querySelectorAll(".streifen video")];
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || navigator.connection && navigator.connection.saveData || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => { if (!isIntersecting) return v.pause(); if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }));
  addEventListener("load", () => vs.forEach(v => { v.addEventListener("playing", () => v.classList.add("an"), { once: true }); io.observe(v); }));
})();
/* Nachgestellte Buchung: zweimal dieselbe Zeit zeigt, was der Server ablehnt */
(() => {
  const log = document.getElementById("log"), weg = new Set(["11:30"]);
  const zeile = (a, b, art) => { const li = document.createElement("li"), s = document.createElement("span"), t = document.createElement("div"); s.textContent = a; t.textContent = b; if (art) t.className = art; li.append(s, t); return li; };
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let lauf = 0;
  document.querySelectorAll(".zeiten button").forEach(b => b.addEventListener("click", () => {
    const z = b.textContent, frei = !weg.has(z), n = ++lauf;
    const teile = [["Anfrage", `Zeit ${z} kommt beim Server an`], ["Prüfung", "Leistung, Preis und Name sind gültig"], ["Sperre", "BEGIN IMMEDIATE, niemand schreibt dazwischen"], ["Kalender", frei ? `${z} ist frei` : `${z} ist schon vergeben`, frei ? "" : "nein"],
      ...frei ? [["Speichern", "Termin gespeichert, Preis vom Server"], ["E-Mail", "Bestätigung mit Link zum Absagen"], ["Antwort", "201, gebucht", "ja"]] : [["Antwort", "409, bitte eine andere Zeit wählen", "nein"]]];
    log.replaceChildren();
    teile.forEach((t, i) => setTimeout(() => { if (n === lauf) log.append(zeile(...t)); }, calm ? 0 : i * 230));
    if (frei) { weg.add(z); b.classList.add("weg"); b.setAttribute("aria-label", z + ", vergeben"); }
  }));
})();
