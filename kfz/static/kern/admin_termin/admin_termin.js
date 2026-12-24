/* Admin-Bereich für den Modus "termin". Alle Regeln prüft der Server, hier steht die Anzeige.
   Einstieg: AdminTermin.mount(root, K, {nav, view}); AdminTermin.refresh(); AdminTermin.show(name).
   Der Server nach SCHNITTSTELLE.md Abschnitt 7 ist an state.absences erkennbar (ext). Ohne das fehlen
   Zeitraum, Notiz, Puffer, Personen je Leistung und CSV, statt Abwesenheiten gibt es ganze freie Tage. */
import { VIEWS } from "./basis.js?36e7fdc667";
import { mount, refresh, show } from "./rahmen.js?36e7fdc667";

window.AdminTermin = { mount, refresh, show, views: VIEWS.map(([id, label]) => ({ id, label })) };
