/* Verlauf: alle Termine derselben Person, und den nächsten planen */
import { S, acts, api, booking, btn, byStart, canDo, date, el, errBox, fill, longY, names, plus, priceText, run, svcById } from "./basis.js?117bbd75d7";
import { newBooking } from "./termin.js?117bbd75d7";

const digits = v => (v || "").replace(/\D/g, "").replace(/^(0049|49|0)/, ""), low = v => (v || "").trim().replace(/\s+/g, " ").toLowerCase();
/* Gleiche E-Mail oder Nummer. Nur wer keins von beiden hat, wird am genauen Namen erkannt. */
const marks = b => { const m = [low(b.email) && "e" + low(b.email), digits(b.tel) && "t" + digits(b.tel)].filter(Boolean); return m.length ? m : ["n" + low(b.name)]; };
async function course(b) {
  const by = [b.email, digits(b.tel) && b.tel].filter(Boolean), mine = marks(b), all = new Map([[b.id, b]]);
  const found = await Promise.all((by.length ? by : [b.name]).map(q => q.trim().slice(0, 100)).filter(q => q.length > 2).map(q => api("customers/export?q=" + encodeURIComponent(q))));
  for (const x of found.flat()) if (x.kind === "termin" && x.id !== b.id) { const o = booking({ ...x, ...x.data }); if (marks(o).some(m => mine.includes(m))) all.set(o.id, o); }
  return [...all.values()].filter(x => x.status !== "abgesagt").sort(byStart);
}
function history(b, back) {
  const box = el("div", {}, el("p", { class: "at-help", role: "status" }, "Wird geladen")), err = errBox();
  course(b).then(list => {
    let n = 0;
    fill(box, list.length ? el("ol", {}, list.map(x => el("li", { "aria-current": x.id === b.id ? "true" : null },
      el("span", {}, x.status === "fehlt" ? "Gefehlt" : `${++n}. Termin`), el("span", {}, longY(x.date) + (x.id === b.id ? " (dieser)" : "")), el("span", {}, `${names(x)}, ${priceText(x)}`))))
      : el("p", { class: "at-help" }, "Keine weiteren Termine."));
  }).catch(x => fill(box, el("p", { class: "at-err", role: "alert" }, x.message)));
  let weeks = 6;
  const seg = el("div", { class: "at-seg", role: "group", "aria-label": "Abstand zum nächsten Termin" }, [4, 6, 8].map(w =>
    el("button", { type: "button", "aria-pressed": String(w === weeks), onclick: e => { weeks = w; for (const o of seg.children) o.setAttribute("aria-pressed", String(o === e.currentTarget)); } }, `${w} Wochen`)));
  return el("section", { class: "at-course" }, el("h3", {}, "Verlauf"), box, seg,
    acts(btn("Nächsten Termin planen", run(() => plan(b, weeks, back), err), "pri")), err);
}
/* Offener Tag, der dem Wunsch am nächsten liegt: zuerst mit freier Zeit bei derselben Person, dann bei anderen */
async function nextDay(b, weeks) {
  const wish = [plus(b.date, weeks * 7), S.today].sort()[1], ids = b.items.map(i => i.id).filter(svcById);
  const far = d => Math.abs(date(d.date) - date(wish));
  const { days } = await api(`free?minutes=${b.len}&from=${plus(wish, -6)}&to=${plus(wish, 6)}`);
  const near = days.filter(d => d.date >= S.today).sort((x, y) => far(x) - far(y) || y.date.localeCompare(x.date));
  const fits = ok => near.find(d => d.free.some(([p, from, to]) => ok(p) && canDo(p, ids) && to - from >= b.len));
  return (fits(p => p === b.who) || fits(() => true) || near[0] || { date: wish }).date;
}
const plan = async (b, weeks, back) => newBooking({ b, back, day: await nextDay(b, weeks) });

export { history, marks, plan };
