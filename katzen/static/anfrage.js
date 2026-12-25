/* Stand einer Anfrage, mit Absage. */
(() => {
  "use strict";
  const { L, W, el } = R, root = document.querySelector("#anfrage");
  const T = { neu: [L("Ihre Anfrage ist da", "Заявка получена"), L("Wir melden uns heute noch und bestätigen die Zeit.", "Свяжемся с вами сегодня и подтвердим время.")], besuch: [L("Wir freuen uns auf Sie", "Ждём вас"), L("Die Zeit ist bestätigt. Die Adresse haben wir Ihnen geschickt.", "Время подтверждено. Адрес мы вам отправили.")], reserviert: [L("Ihr Kätzchen ist reserviert", "Котёнок забронирован за вами"), L("Jede Woche bekommen Sie neue Fotos.", "Каждую неделю будем присылать новые фото.")], nein: [L("Diesmal klappt es leider nicht", "В этот раз, к сожалению, не получится"), L("Schauen Sie gern nach den anderen Kätzchen.", "Посмотрите, пожалуйста, других котят.")], ab: [L("Besuch abgesagt", "Визит отменён"), L("Die Zeit ist wieder frei.", "Время снова свободно.")] };
  function mal() {
    const a = R.lesen().anfragen.find(x => x.token === location.hash.slice(1)), k = a && R.katze(a.katze);
    if (!k) { root.replaceChildren(el("h1", null, L("Anfrage nicht gefunden", "Заявка не найдена")), el("p", null, L("Vielleicht ist der Link nicht vollständig.", "Возможно, ссылка неполная.")), el("a", { class: "knopf", href: "index.html#kaetzchen" }, L("Alle Kätzchen", "Все котята"))); return; }
    const z = (x, y) => el("div", null, el("dt", null, x), el("dd", null, y)), offen = a.status === "neu" || a.status === "besuch";
    const d = el("dialog", { "aria-labelledby": "dt" }, el("h2", { id: "dt" }, L("Besuch absagen?", "Отменить визит?")), el("div", { class: "reihe-k" }, el("button", { class: "knopf", type: "button", onclick: () => { R.aendern(s => { s.anfragen.find(x => x.id === a.id).status = "ab"; }); d.close(); mal(); } }, L("Ja, absagen", "Да, отменить")), el("button", { class: "knopf leer", type: "button", onclick: () => d.close() }, L("Behalten", "Оставить"))));
    root.replaceChildren(el("img", { class: "rund", src: R.bild(k, true), alt: "", width: 640, height: 512 }), el("h1", null, T[a.status][0]), el("p", { class: "lead" }, T[a.status][1]), el("dl", null, z(L("Kätzchen", "Котёнок"), `${W(k.name)}, ${R.eur(k.preis)}`), z(L("Besuch", "Визит"), `${R.datum(a.tag, true)}, ${a.zeit}`), z(L("Name", "Имя"), a.name), z(L("Telefon", "Телефон"), a.tel)), offen ? el("div", { class: "reihe-k" }, el("button", { class: "knopf leer", type: "button", onclick: () => d.showModal() }, L("Besuch absagen", "Отменить визит"))) : el("a", { class: "knopf", href: "index.html#kaetzchen" }, L("Alle Kätzchen", "Все котята")), d);
  }
  mal(); addEventListener("storage", mal); addEventListener("hashchange", mal);
})();
