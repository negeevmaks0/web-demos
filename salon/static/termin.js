/* Terminseite. Die Adresse kann Leistung, Tag, Zeit und Ton mitbringen. */
const q=new URLSearchParams(location.search),DAYS=openDays(10);
const pick=new Set((q.get("l")||"0").split(",").map(Number).filter(i=>SERVICES[i]));
let day0=DAYS.find(d=>key(d)===q.get("d"))||DAYS[0],time=q.has("t")?+q.get("t"):null;
let wish=q.has("ton")&&TONES[+q.get("ton")]?TONES[+q.get("ton")][0]:"";
const total=k=>[...pick].reduce((a,i)=>a+SERVICES[i][k],0),list=()=>[...pick].sort((a,b)=>a-b);
SERVICES.forEach((s,i)=>$("svcs").append(el("label",{class:"svc"},el("input",{type:"checkbox",checked:pick.has(i),onchange:e=>{e.target.checked?pick.add(i):pick.delete(i);$("err").hidden=true;render()}}),el("span",{class:"n"},s[0]),el("span",{class:"p"},s[1]+" €"),el("span",{class:"d"},`${s[3]}, ${dur(s[2])}`))));
function render(){
  const f=document.activeElement,box=f&&f.parentNode,idx=box&&(box.id==="days"||box.id==="times")?[box.id,[...box.children].indexOf(f)]:null;
  $("days").replaceChildren(...DAYS.map(d=>el("button",{type:"button","aria-pressed":String(d===day0),"aria-label":long(d),onclick:()=>{day0=d;render()}},DN[d.getDay()].slice(0,2),el("b",{},String(d.getDate())),MN[d.getMonth()].slice(0,3))));
  const sl=slots(day0,total(2));if(!sl.includes(time))time=null;
  $("times").replaceChildren(...sl.map(m=>el("button",{type:"button","aria-pressed":String(m===time),onclick:()=>{time=m;$("err").hidden=true;render()}},hm(m))));
  $("thint").textContent=!pick.size?"Bitte wählen Sie zuerst eine Leistung.":sl.length?"":"An diesem Tag ist leider nichts mehr frei. Bitte wählen Sie einen anderen Tag.";
  $("sprice").textContent=total(1)+" €";
  $("swhat").textContent=pick.size?names(list())+", "+dur(total(2)):"Noch keine Leistung gewählt";
  $("swhen").textContent=time===null?long(day0)+", noch ohne Uhrzeit":`${long(day0)}, ${hm(time)} bis ${hm(time+total(2))} Uhr`;
  $("ston").hidden=!(wish&&pick.has(3));$("ston").textContent="Ton: "+wish;
  bar();if(idx&&$(idx[0]).children[idx[1]])$(idx[0]).children[idx[1]].focus({preventScroll:true})}
function bar(){const r=$("right").getBoundingClientRect(),s=$("form").getBoundingClientRect(),inR=r.top<innerHeight*.6;
  $("btext").textContent=pick.size?`${total(1)} €, ${dur(total(2))}`:"Nichts gewählt";
  $("bgo").textContent=inR?"Weiter":"Zeit wählen";$("bgo").href=inR?"#form":"#right";
  $("bar").classList.toggle("on",s.top>innerHeight*.8&&(!inR||time!==null))}
addEventListener("scroll",bar,{passive:true});
function fail(m,at,focus){const e=$("err");e.textContent=m;e.hidden=false;at.after(e);["name","tel"].forEach(i=>$(i).toggleAttribute("aria-invalid",$(i)===focus));if(focus)focus.focus();else e.scrollIntoView({block:"center"})}
$("form").onsubmit=e=>{e.preventDefault();
  const n=$("name").value.trim(),t=$("tel").value.trim(),k=key(day0),len=total(2);
  if(!pick.size)return fail("Bitte wählen Sie mindestens eine Leistung.",$("svcs"));
  if(time===null)return fail("Bitte wählen Sie eine Uhrzeit.",$("times"));
  if(!n)return fail("Bitte geben Sie Ihren Namen ein.",$("name").parentNode,$("name"));
  if(t.replace(/\D/g,"").length<6)return fail("Bitte geben Sie eine Telefonnummer mit mindestens 6 Ziffern ein.",$("tel").parentNode,$("tel"));
  DB.read();const who=DB.free(k,time,len); /* noch einmal prüfen, ob die Zeit wirklich frei ist */
  if(who<0){render();return fail("Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.",$("times"))}
  const b=DB.add({date:k,start:time,len,who,sv:list(),price:total(1),name:n.slice(0,60),tel:t.slice(0,30),tone:wish&&pick.has(3)?wish:""});
  location.href="bestaetigung.html?id="+b.id};
/* zurück aus der Bestätigung: Zeiten neu laden */
addEventListener("pageshow",e=>{if(e.persisted){DB.read();render()}});
render();
