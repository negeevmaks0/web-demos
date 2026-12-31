/* Sprache des Geräts: läuft im Kopf vor dem ersten Bild. Eigene Wahl über DE/RU/UA/EN gilt danach immer. */
(() => {
  "use strict";
  const wurzel = new URL("..", document.currentScript.src).href, key = "sprache:" + new URL(wurzel).pathname, kurz = s => String(s).toLowerCase().split("-")[0];
  const hier = kurz(document.documentElement.lang), da = { [hier]: "" };
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(l => { da[kurz(l.hreflang)] = l.href; });
  let wahl = ""; try { wahl = localStorage.getItem(key) || ""; } catch { /* gesperrt */ }
  // Fehlt Ukrainisch, liegt Russisch näher als Deutsch, außer das Gerät nennt eine andere vorhandene Sprache.
  const geraet = [...(navigator.languages || [navigator.language])].map(kurz), nah = geraet.some(s => ["uk", "be", "kk"].includes(s)) ? "ru" : "";
  const ziel = [wahl, ...geraet, nah].find(s => s && s in da);
  if (ziel && ziel !== hier && !document.referrer.startsWith(wurzel)) location.replace(da[ziel] + location.search + location.hash);
  addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[hreflang]"); if (a) try { localStorage.setItem(key, kurz(a.hreflang)); } catch { /* gesperrt */ } }, true);
})();
