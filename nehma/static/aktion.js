// Neujahrspreis: nach dem Ende zeigt die Seite von selbst wieder den normalen Preis
if (Date.now() < Date.parse(document.currentScript.dataset.bis)) document.documentElement.classList.add("aktion");
