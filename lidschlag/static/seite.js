/* Verbindung zum Server, Fehlertexte und kleine Helfer. Läuft auf jeder Seite, auch im Kabinett. */
(() => {
  "use strict";
  const { D } = window.B, T = (de, ru) => D.lang === "de" ? de : ru, basis = D.api || D.vor;
  const zuf = (n, abc) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => abc[x % abc.length]).join("");
  let probe = "";
  if (D.probe) { try { probe = localStorage.getItem("meister-probe") || ""; } catch { /* gesperrt */ } if (!/^[a-z0-9]{24,40}$/.test(probe)) { probe = zuf(32, "abcdefghijklmnopqrstuvwxyz012345"); try { localStorage.setItem("meister-probe", probe); } catch { /* gilt bis zum Schließen */ } } }
  const F = {
    netz: T("Der Kalender ist gerade nicht erreichbar. Bitte versuchen Sie es in ein paar Minuten noch einmal.", "Календарь сейчас недоступен. Попробуйте, пожалуйста, через несколько минут."),
    zeit_weg: T("Diese Zeit ist gerade vergeben worden. Bitte wählen Sie eine andere.", "Это время только что заняли. Выберите, пожалуйста, другое."), preis_neu: T("Der Preis hat sich geändert. Bitte laden Sie die Seite neu.", "Цена изменилась. Обновите, пожалуйста, страницу."),
    leistung_weg: T("Diese Behandlung gibt es nicht mehr. Bitte wählen Sie eine andere.", "Этой процедуры больше нет. Выберите, пожалуйста, другую."), zu_spaet: T("Bis zum Termin sind es weniger als 24 Stunden. Bitte rufen Sie an.", "До записи меньше 24 часов. Пожалуйста, позвоните."),
    kurs_weg: T("Dieser Kurs ist nicht mehr offen.", "Запись на этот курс закрыта."), kurs_voll: T("Der letzte Platz ist gerade vergeben worden.", "Последнее место только что заняли."), schon_dabei: T("Mit dieser Nummer sind Sie schon angemeldet.", "С этим номером вы уже записаны."),
    nicht_da: T("Das gibt es nicht mehr.", "Этого больше нет."), zu_viel: T("Das waren zu viele Versuche. Bitte warten Sie eine Viertelstunde.", "Слишком много попыток. Подождите, пожалуйста, 15 минут."), eingabe: T("Bitte prüfen Sie Ihre Angaben.", "Проверьте, пожалуйста, данные."),
    name: T("Bitte prüfen Sie den Namen.", "Проверьте, пожалуйста, имя."), tel: T("Bitte prüfen Sie die Telefonnummer.", "Проверьте, пожалуйста, номер телефона."), email: T("Bitte prüfen Sie die E-Mail-Adresse.", "Проверьте, пожалуйста, почту."), amount: T("Möglich sind 20 bis 500 €.", "Можно от 20 до 500 €."),
    anmelden: T("Bitte melden Sie sich an.", "Войдите, пожалуйста."), falsch: T("E-Mail oder Passwort stimmt nicht.", "Почта или пароль не подходят."), link_alt: T("Dieser Link ist abgelaufen oder wurde schon benutzt.", "Ссылка устарела или уже использована."), password: T("Das Passwort braucht mindestens 10 Zeichen.", "Пароль должен быть не короче 10 знаков."), fremd: T("Bitte öffnen Sie das Kabinett neu.", "Откройте кабинет заново."),
    nur_gebucht: T("Nur kommende Termine lassen sich verschieben.", "Перенести можно только будущую запись."), bleibt_abgesagt: T("Abgesagt bleibt abgesagt. Bitte neu eintragen.", "Отменённое не вернуть. Создайте новую запись."), noch_nicht: T("Der Termin hat noch nicht begonnen.", "Запись ещё не началась."), nummer_vergeben: T("Diese Nummer gehört schon einer anderen Kundin.", "Этот номер уже у другой клиентки."), hat_termin: T("Sie hat noch einen Termin. Bitte zuerst absagen.", "У неё есть запись. Сначала отмените её."),
    name_vergeben: T("Diesen Namen gibt es schon.", "Такое название уже есть."), zu_viele: T("Mehr geht hier nicht. Bitte erst etwas löschen.", "Больше добавить нельзя. Сначала удалите лишнее."), letzte: T("Die letzte Behandlung muss bleiben.", "Последнюю процедуру удалить нельзя."), zeiten: T("Das Ende muss nach dem Anfang liegen.", "Конец должен быть позже начала."), plaetze: T("Es sind schon mehr Plätze vergeben.", "Занято уже больше мест."), kurs_belegt: T("Es gibt noch Anmeldungen. Bitte zuerst absagen.", "На курс уже записаны. Сначала отмените записи."),
    gutschein_fest: T("Dieser Gutschein ist schon bezahlt.", "Сертификат уже оплачен."), gutschein_offen: T("Der Gutschein ist noch nicht bezahlt.", "Сертификат ещё не оплачен."), gutschein_neu: T("Der Rest hat sich gerade geändert. Bitte noch einmal prüfen.", "Остаток только что изменился. Проверьте ещё раз."), gutschein_rest: T("So viel ist nicht mehr drauf.", "Столько на нём уже нет."),
    kein_bild: T("Diese Datei ist kein Foto. Möglich sind JPG, PNG und WebP.", "Это не фото. Подойдут JPG, PNG и WebP."), bild_gross: T("Das Foto ist größer als 12 MB.", "Фото больше 12 МБ."), nur_echt: T("Das wird erst mit Ihren eigenen Zugangsdaten eingerichtet.", "Это подключается уже с вашими данными."), telegram: T("Telegram antwortet nicht. Bitte prüfen Sie den Schlüssel.", "Telegram не отвечает. Проверьте ключ."),
    mail_anmeldung: T("Anmeldung abgelehnt. Bitte prüfen Sie Adresse und App-Passwort.", "Вход отклонён. Проверьте адрес и пароль приложения."), mail_empfaenger: T("Empfänger nicht angenommen.", "Адрес не принят."), mail_server: T("Der Mailserver ist nicht erreichbar.", "Почтовый сервер недоступен."),
  };
  async function api(weg, art = "GET", daten, roh) {
    const h = { "ngrok-skip-browser-warning": "1" }; if (probe) h["X-Probe"] = probe; if (daten) h["Content-Type"] = "application/json";
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), roh ? 60000 : 15000); let r;
    try { r = await fetch(basis + "api/" + weg, { method: art, headers: h, body: roh || (daten ? JSON.stringify(daten) : undefined), signal: ab.signal, cache: "no-store" }); }
    catch { throw Object.assign(new Error(F.netz), { code: "netz" }); } finally { clearTimeout(uhr); }
    if ((r.headers.get("content-type") || "").match(/webp|csv/) && r.ok) return r.blob();
    let j; try { j = await r.json(); } catch { throw Object.assign(new Error(F.netz), { code: "netz" }); }
    if (!r.ok) throw Object.assign(new Error(F[j.field] && j.error === "eingabe" ? F[j.field] : F[j.error] || F.eingabe), { code: j.error, field: j.field });
    return j;
  }
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const dauer = m => { const h = Math.floor(m / 60), r = m % 60; return [h && `${h} ${T("Std.", "ч")}`, r && `${r} ${T("Min.", "мин")}`].filter(Boolean).join(" "); };
  /* Fotos der Website liegen dabei, hochgeladene kommen vom Server */
  function bild(p, alt) {
    const i = window.B.el("img", { alt: alt || "", width: 960, height: 720, loading: "lazy" });
    if (p.file.startsWith("static:")) i.src = `${D.vor}static/${p.file.slice(7)}-k.webp`; else api("photos/" + p.id).then(b => { i.src = URL.createObjectURL(b); }).catch(() => i.remove());
    return i;
  }
  /* Formular: Doppelklick unmöglich, Fehler am richtigen Feld */
  function sende(form, knopf, felder, tun) {
    const err = window.B.el("p", { class: "err gross", role: "alert" }); knopf.before(err);
    form.addEventListener("submit", async e => {
      e.preventDefault(); if (knopf.disabled) return; err.textContent = ""; let erst = null;
      for (const f of Object.values(felder)) if (f.pruef) { const t = f.pruef(f.wert()); f.set(t || ""); if (t && !erst) erst = f; }
      if (erst) { erst.input.focus(); return; }
      knopf.disabled = true;
      try { await tun(); } catch (x) { const f = felder[x.field]; if (f) { f.set(x.message); f.input.focus(); } else err.textContent = x.message; form.dispatchEvent(new CustomEvent("abgelehnt", { detail: x })); }
      knopf.disabled = false;
    });
  }
  window.M = { T, api, hm, dauer, bild, sende, F, ref: () => zuf(32, "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789_-abcdefg"), leis: s => s[D.lang], text: s => s["text_" + D.lang] };
  document.querySelectorAll("a[hreflang]").forEach(a => { const ziel = a.href, mit = () => { a.href = ziel + location.search + location.hash; }; mit(); a.addEventListener("click", mit); });
})();
