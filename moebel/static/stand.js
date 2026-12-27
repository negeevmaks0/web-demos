/* Bestätigung und Stand einer Anfrage. */
(() => {
  "use strict";
  const { D, L, W, el } = R, ort = document.querySelector("#stand");
  const TITEL = { neu: L("Ihre Anfrage ist da", "Ваша заявка принята"), zugesagt: L("Ihr Termin steht", "День согласован"), erledigt: L("Alles erledigt, danke", "Всё готово, спасибо"), nein: L("Diese Anfrage ist beendet", "Эта заявка закрыта") };
  function mal() {
    const x = R.lesen().anfragen.find(a => a.token === location.hash.slice(1));
    if (!x) { ort.replaceChildren(el("h1", null, L("Anfrage nicht gefunden", "Заявка не найдена")), el("p", { class: "lead" }, L("Öffnen Sie den Link bitte in dem Browser, in dem Sie die Anfrage geschickt haben.", "Откройте ссылку в том браузере, из которого вы отправили заявку.")), el("p", { class: "wege" }, el("a", { class: "knopf", href: "kontakt.html" }, L("Nachricht schreiben", "Написать сообщение")))); return; }
    const z = (k, v) => v ? el("div", null, el("dt", null, k), el("dd", null, v)) : null, posten = x.posten.map(p => [R.artikel(p.id), p.preis]).filter(([a]) => a);
    ort.replaceChildren(el("h1", null, TITEL[x.status]), el("p", { class: "lead" }, x.status === "neu" ? L("Wir melden uns bei Ihnen unter dem Kontakt, den Sie angegeben haben.", "Мы свяжемся с вами по указанному контакту.") : x.status === "zugesagt" ? (x.tag ? R.datum(x.tag) : L("Den Tag besprechen wir mit Ihnen.", "День обсудим с вами.")) : ""),
      el("dl", null, z(L("Name", "Имя"), x.name), z(L("Kontakt", "Контакт"), x.kontakt), z(L("Wunschtag", "Желаемый день"), x.tag && R.datum(x.tag)), posten.length ? z(L("Stücke", "Вещи"), el("ul", null, posten.map(([a, p]) => el("li", null, `${W(a.name)}, ${R.eur(p)}`)))) : null, x.auswahl.length ? z(L("Auswahl", "Выбрано"), x.auswahl.map(([k, n]) => `${n} × ${W(D.arten[k])}`).join(", ")) : null, x.umfang.length ? z(L("Umfang", "Объём"), x.umfang.map(([t, n]) => `${n} × ${t}`).join(", ")) : null, x.angaben.map(([k, v]) => z(k, v))),
      el("p", { class: "wege" }, el("a", { class: "knopf", href: "moebel.html" }, L("Weiter stöbern", "Смотреть дальше")), x.status === "neu" ? el("button", { type: "button", class: "weiter", onclick: () => { if (confirm(L("Anfrage wirklich zurückziehen?", "Точно отозвать заявку?"))) { R.aendern(s => { s.anfragen.find(a => a.token === x.token).status = "nein"; }); mal(); } } }, L("Anfrage zurückziehen", "Отозвать заявку")) : null));
  }
  mal(); addEventListener("hashchange", mal); addEventListener("storage", mal);
})();
