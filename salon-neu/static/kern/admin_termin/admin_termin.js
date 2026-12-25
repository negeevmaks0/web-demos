/* Admin-Bereich für den Modus "termin". Alle Regeln prüft der Server, hier steht die Anzeige.
   Einstieg: AdminTermin.mount(root, K, {nav, view}); AdminTermin.refresh(); AdminTermin.show(name).
   Der Server nach SCHNITTSTELLE.md Abschnitt 7 ist an state.absences erkennbar (ext). Ohne das fehlen
   Zeitraum, Notiz, Puffer, Personen je Leistung und CSV, statt Abwesenheiten gibt es ganze freie Tage. */
import { VIEWS, booking, say } from "./basis.js?e125699853";
import { go } from "./kalender.js?e125699853";
import { mount, pull, refresh, show } from "./rahmen.js?e125699853";
import { detail, newBooking } from "./termin.js?e125699853";
import { marks, plan } from "./verlauf.js?e125699853";

/* Für die Übersicht: Dialoge öffnen, ohne dass der Kalender zu sehen ist. Danach meldet der Kasten "at-zu". */
const frisch = fn => async (...a) => { say(""); await pull(); return fn(...a); };
const karte = frisch(b => detail(booking(b))), neu = frisch(newBooking), plane = frisch(b => plan(booking(b), 6)), tag = frisch(d => go(d, "tag"));

window.AdminTermin = { karte, neu, plane, tag, marks, mount, refresh, show, views: VIEWS.map(([id, label]) => ({ id, label })) };
