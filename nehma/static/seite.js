"use strict";
/* Menü */
(() => {
  const h = document.querySelector("header"), b = h.querySelector(".streifen");
  const zu = () => { h.classList.remove("offen"); b.setAttribute("aria-expanded", "false"); };
  b.addEventListener("click", () => b.setAttribute("aria-expanded", String(h.classList.toggle("offen"))));
  addEventListener("keydown", e => { if (e.key === "Escape" && h.classList.contains("offen")) { zu(); b.focus(); } });
  addEventListener("click", e => { if (!h.contains(e.target)) zu(); });
})();
/* Startszene: Fortschritt 0 bis 1 über die Höhe von #pin */
(() => {
  const pin = document.getElementById("pin");
  if (!pin) return;
  const b = pin.firstElementChild, saetze = [...pin.querySelectorAll(".satz")], bilder = [...pin.querySelectorAll(".hinten>*")], handy = pin.querySelector(".handy"), feld = pin.querySelector(".name"), zeilen = [...pin.querySelectorAll("tbody tr")];
  const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const rampe = (p, a, z) => { const t = Math.min(1, Math.max(0, (p - a) / (z - a))); return t * t * (3 - 2 * t); };
  let da = false, plan = 0;
  const los = () => {
    plan = 0;
    const p = Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / (pin.offsetHeight - innerHeight)));
    let f = rampe(p, .05, .36), h = Math.max(rampe(p, .38, .48) * (1 - rampe(p, .58, .65)), rampe(p, .84, .94));
    if (ruhig) { f = Math.round(f); h = Math.round(h); }
    b.style.setProperty("--f", f.toFixed(4)); b.style.setProperty("--h", h.toFixed(4)); b.style.setProperty("--b", Math.sin(f * Math.PI).toFixed(4));
    const s = p < .18 ? 0 : p < .65 ? 1 : 2, i = p < .65 ? 0 : 1;
    zeilen.forEach((z, n) => z.classList.toggle("leer", p < .67 + n * .025)); handy.classList.toggle("bot", p > .66);
    saetze.forEach((e, n) => e.classList.toggle("an", n === s));
    bilder.forEach((e, n) => e.classList.toggle("an", n === i));
    handy.classList.toggle("da", h > .001); feld.classList.toggle("weg", f > .15);
  };
  const ruf = () => { if (!plan) plan = requestAnimationFrame(los); };
  addEventListener("scroll", ruf, { passive: true }); addEventListener("resize", ruf); los();
  const name = document.getElementById("kname"), ein = document.getElementById("fname");
  ein.addEventListener("input", () => { name.textContent = ein.value.trim() || "Ihr Betrieb"; });
})();
/* Automatisierung: die Tabelle schreibt sich beim Start neu */
(() => {
  const start = document.getElementById("start");
  if (!start) return;
  const z = [...document.querySelectorAll(".lauf tbody tr")], s = document.getElementById("laufstand"), ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;
  start.addEventListener("click", () => {
    start.disabled = true; z.forEach(t => t.classList.add("leer"));
    z.forEach((t, n) => setTimeout(() => {
      t.classList.remove("leer"); s.textContent = `${t.cells[0].textContent}: ${t.cells[1].textContent}`;
      if (n === z.length - 1) { s.textContent = `Fertig: ${z.length} Angebote, günstigste markiert.`; start.disabled = false; start.textContent = "Noch einmal"; }
    }, ruhig ? 0 : 350 + n * 420));
  });
})();
/* Beispiele: zuerst sechs, auf Wunsch alle. Filter: zweiter Tipp hebt auf */
(() => {
  const k = [...document.querySelectorAll(".filter button")], w = [...document.querySelectorAll(".werke li")], s = document.getElementById("stand"), m = document.getElementById("mehr");
  if (!m) return;
  let alle = false;
  const zeig = () => {
    const f = k.find(x => x.getAttribute("aria-pressed") === "true");
    w.forEach((l, n) => { l.hidden = f ? !l.dataset.a.split(" ").includes(f.dataset.f) : !alle && n > 5; });
    m.hidden = Boolean(f) || alle; s.textContent = f ? `${w.filter(l => !l.hidden).length} von ${w.length} Arbeiten` : "";
  };
  k.forEach(b => b.addEventListener("click", () => { const an = b.getAttribute("aria-pressed") !== "true"; k.forEach(x => x.setAttribute("aria-pressed", String(x === b && an))); zeig(); }));
  m.addEventListener("click", () => { alle = true; zeig(); w[6].querySelector("a").focus({ preventScroll: true }); });
  zeig();
})();
/* Kontakt: aus den Antworten wird eine E-Mail */
(() => {
  const f = document.getElementById("bauer");
  if (!f) return;
  const text = document.getElementById("text"), senden = document.getElementById("senden"), kopie = document.getElementById("kopie"), betrieb = document.getElementById("betrieb"), notiz = document.getElementById("notiz"), an = senden.href;
  const neu = () => {
    const z = ["Guten Tag,", "", "ich möchte etwas entwickeln lassen."];
    if (betrieb.value.trim()) z.push("Betrieb: " + betrieb.value.trim());
    f.querySelectorAll("fieldset").forEach(s => { const g = [...s.querySelectorAll("[aria-pressed=true]")].map(b => b.textContent); if (g.length) z.push((s.dataset.t === "Betrieb" ? "Bereich" : s.dataset.t) + ": " + g.join(", ")); });
    if (notiz.value.trim()) z.push("", notiz.value.trim());
    z.push("", "Bitte melden Sie sich per E-Mail.");
    text.textContent = z.join("\n");
    senden.href = `${an}?subject=${encodeURIComponent("Anfrage" + (betrieb.value.trim() ? ", " + betrieb.value.trim() : ""))}&body=${encodeURIComponent(z.join("\r\n"))}`;
  };
  f.addEventListener("submit", e => e.preventDefault());
  f.querySelectorAll("fieldset button").forEach(b => { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => {
    const s = b.closest("fieldset"), war = b.getAttribute("aria-pressed") === "true";
    if (!("viele" in s.dataset)) s.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", String(!war)); neu();
  }); });
  f.addEventListener("input", neu);
  kopie.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text.textContent); kopie.textContent = "Kopiert"; }
    catch { getSelection().selectAllChildren(text); kopie.textContent = "Markiert, bitte kopieren"; }
    setTimeout(() => { kopie.textContent = "Text kopieren"; }, 2500);
  });
  neu();
})();
/* Kopf bleibt oben: über der Szene durchsichtig, danach mit Grund. Weiter: zum nächsten Bild, dann zum Inhalt */
(() => {
  const h = document.querySelector("header"), pin = document.getElementById("pin"), k = document.getElementById("weiterknopf");
  const los = () => { h.classList.toggle("fest", scrollY > (pin ? pin.offsetHeight - innerHeight - 8 : 12)); if (k) k.classList.toggle("da", scrollY > innerHeight * .15); };
  addEventListener("scroll", los, { passive: true }); addEventListener("resize", los); los();
  if (!k) return;
  k.addEventListener("click", () => {
    const weg = pin.offsetHeight - innerHeight, p = scrollY / weg, art = matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
    if (p < .8) scrollTo({ top: weg * .96, behavior: art }); else document.getElementById("weiter").scrollIntoView({ behavior: art });
  });
})();
