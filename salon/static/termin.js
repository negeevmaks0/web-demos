/* Terminseite. Die Adresse kann Leistung, Tag, Zeit und Ton mitbringen. */
const q=new URLSearchParams(location.search),pick=new Set;
let day0=null,time=q.has("t")?+q.get("t"):null,busy=false;
const wish=q.has("ton")&&TONES[+q.get("ton")]?TONES[+q.get("ton")][0]:"";
const toned=()=>wish&&[...pick].some(id=>svc(id).tone);
async function start(){
  $("svcs").replaceChildren(...Array.from({length:7},()=>el("div",{class:"skel",style:"height:80px"})));
  try{await load()}catch(e){return $("svcs").replaceChildren(el("p",{},e.message),el("button",{type:"button",class:"text",onclick:start},"Noch einmal laden"))}
  (q.get("l")||String(SERVICES[0].id)).split(",").map(Number).filter(svc).forEach(id=>choose(pick,id,true));
  day0=DAYS.find(d=>key(d)===q.get("d"))||DAYS[0];list();render()}
function list(){$("svcs").replaceChildren(...SERVICES.map(s=>el("label",{class:"svc"},el("input",{type:"checkbox",onchange:e=>{choose(pick,s.id,e.target.checked);render()}}),el("span",{class:"n"},s.name),el("span",{class:"p"},s.price+" €"),el("span",{class:"d"}))))}
function render(){
  const f=document.activeElement,box=f&&f.parentNode,idx=box&&(box.id==="days"||box.id==="times")?[box.id,[...box.children].indexOf(f)]:null;
  $("err").hidden=true;[...$("svcs").children].forEach((r,i)=>{const s=SERVICES[i],no=pick.has(s.id)?[]:clash(s.id,pick);r.firstChild.checked=pick.has(s.id);r.classList.toggle("no",no.length>0);
    r.lastChild.textContent=no.length?`Nicht zusammen mit ${no.map(x=>svc(x).name).join(" und ")}. Antippen zum Tauschen.`:[s.text,dur(s.min)].filter(Boolean).join(", ")});
  /* Tage ohne Platz sind gesperrt. Passt der gewählte Tag nicht mehr, springt die Auswahl zum nächsten freien. */
  const len=sumOf(pick,"min"),free=DAYS.map(d=>!len||slots(d,len).length>0),none=!free.includes(true);let note="";
  if(!none&&!free[DAYS.indexOf(day0)]){const old=day0;day0=DAYS[free.indexOf(true)];note=`Am ${long(old).split(", ")[1]} ist für ${dur(len)} nichts frei. Der nächste freie Tag ist ${long(day0)}.`}
  $("days").replaceChildren(...DAYS.map((d,i)=>el("button",{type:"button",disabled:!free[i],"aria-pressed":String(d===day0),"aria-label":long(d)+(free[i]?"":", nichts frei"),onclick:()=>{day0=d;render()}},DN[d.getDay()].slice(0,2),el("b",{},String(d.getDate())),MN[d.getMonth()].slice(0,3))));
  const sl=slots(day0,len);if(!sl.includes(time))time=null;
  $("times").replaceChildren(...sl.map(m=>el("button",{type:"button","aria-pressed":String(m===time),onclick:()=>{time=m;render()}},hm(m))));
  $("thint").textContent=!pick.size?"Bitte wählen Sie zuerst eine Leistung.":none?`Für ${dur(len)} ist in den nächsten Tagen nichts frei. Bitte wählen Sie weniger Leistungen oder buchen Sie zwei Termine.`:note;
  $("sprice").textContent=sumOf(pick,"price")+" €";
  $("swhat").textContent=pick.size?namesOf(pick)+", "+dur(len):"Noch keine Leistung gewählt";
  $("swhen").textContent=none?"Noch kein freier Termin":time===null?long(day0)+", noch ohne Uhrzeit":`${long(day0)}, ${hm(time)} bis ${hm(time+len)} Uhr`;
  $("ston").hidden=!toned();$("ston").textContent="Ton: "+wish;
  bar();if(idx&&$(idx[0]).children[idx[1]])$(idx[0]).children[idx[1]].focus({preventScroll:true})}
function bar(){if(!day0)return;const r=$("right").getBoundingClientRect(),s=$("form").getBoundingClientRect(),inR=r.top<innerHeight*.6;
  $("btext").textContent=pick.size?`${sumOf(pick,"price")} €, ${dur(sumOf(pick,"min"))}`:"Nichts gewählt";
  $("bgo").textContent=inR?"Weiter":"Zeit wählen";$("bgo").href=inR?"#form":"#right";
  $("bar").classList.toggle("on",s.top>innerHeight*.8&&(!inR||time!==null))}
addEventListener("scroll",bar,{passive:true});
const F=["name","tel","email"];
function fail(m,at,focus){const e=$("err");e.textContent=m;e.hidden=false;at.after(e);F.forEach(i=>$(i).toggleAttribute("aria-invalid",$(i)===focus));if(focus)focus.focus();else e.scrollIntoView({block:"center"})}
const field=(id,m)=>fail(m,$(id).parentNode,$(id));
$("form").onsubmit=async e=>{e.preventDefault();if(busy||!day0)return;
  const[n,t,m]=F.map(i=>$(i).value.trim());
  if(!pick.size)return fail("Bitte wählen Sie mindestens eine Leistung.",$("svcs"));
  if(!$("times").firstChild)return fail("So viele Leistungen passen nicht in einen Termin. Bitte wählen Sie eine ab.",$("svcs"));
  if(time===null)return fail("Bitte wählen Sie eine Uhrzeit.",$("times"));
  if(!n)return field("name","Bitte geben Sie Ihren Namen ein.");
  if(t.replace(/\D/g,"").length<6)return field("tel","Bitte geben Sie eine Telefonnummer mit mindestens 6 Ziffern ein.");
  if(m&&!/^\S+@\S+\.\S{2,}$/.test(m))return field("email","Diese E-Mail-Adresse stimmt noch nicht. Beispiel: name@mail.de. Sie können das Feld auch leer lassen.");
  busy=true;const b=$("send"),old=b.textContent;b.textContent="Wird gebucht";b.setAttribute("aria-busy","true");
  try{const r=await api("bookings","POST",{services:[...pick],date:key(day0),start:time,name:n,tel:t,email:m,tone:toned()?wish:"",price:sumOf(pick,"price")});location.href="bestaetigung.html?id="+encodeURIComponent(r.id)}
  catch(x){
    if(F.includes(x.field))field(x.field,x.message);
    else{if(x.status===409){await load().then(()=>{[...pick].forEach(id=>svc(id)||pick.delete(id));day0=DAYS.find(d=>key(d)===key(day0))||DAYS[0];list();render()}).catch(()=>{})}fail(x.message,x.status===409?$("times"):b)}}
  finally{busy=false;b.textContent=old;b.removeAttribute("aria-busy")}};
/* zurück aus der Bestätigung: Zeiten neu laden */
addEventListener("pageshow",e=>{if(e.persisted&&day0)load().then(()=>{day0=DAYS.find(d=>key(d)===key(day0))||DAYS[0];render()}).catch(()=>{})});
start();
