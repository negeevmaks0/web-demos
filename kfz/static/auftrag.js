/* Buchung: Kennzeichen sieht aus wie ein Kennzeichen, dazu ein Satz, wie lange das Auto bleibt */
(() => {
  "use strict";
  const hint = K.el("p", { class: "bleibt", role: "status" });
  const text = d => {
    if (!d.minutes) return "";
    const t = `Etwa ${K.dur(d.minutes)} Arbeitszeit. `;
    if (d.dropoff) return t + (d.minutes > 180 ? "Planen Sie den ganzen Tag ohne Auto ein." : "Wir melden uns, sobald Sie es abholen können.");
    return t + (d.minutes <= 60 ? "Sie können hier warten." : "Lassen Sie das Auto am besten hier.");
  };
  document.addEventListener("kern:change", e => {
    const step = document.getElementById("k-time"), S = K.state;
    if (step && hint.parentNode !== step) step.append(hint);
    hint.textContent = text(e.detail);
    const f = (S.fields || []).find(x => x.id === "kennzeichen");
    if (!f) return;
    const label = [...document.querySelectorAll(".k-extras label")].find(l => l.firstChild && l.firstChild.textContent === f.label), box = label && label.parentNode;
    if (!box || box.classList.contains("schild")) return;
    const input = box.querySelector("input");
    box.classList.add("schild");
    input.setAttribute("autocapitalize", "characters"); input.setAttribute("spellcheck", "false"); input.maxLength = 12;
    input.addEventListener("change", () => { input.value = input.value.toUpperCase().trim(); });
  });
})();
