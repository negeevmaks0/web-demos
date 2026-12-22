/* Eigene Seite für die Bestätigung, zu öffnen über ?id= */
const id=new URLSearchParams(location.search).get("id")||"-",path="bookings/"+encodeURIComponent(id);let looks=0;
async function get(){
  try{show(await api(path))}
  catch(e){const lost=e.status===404;$("wait").hidden=true;$("ok").hidden=true;$("none").hidden=false;$("nh").textContent=lost?"Termin nicht gefunden":"Keine Verbindung";$("nt").textContent=lost?"Diesen Termin gibt es nicht oder er ist schon lange vorbei.":e.message;$("retry").hidden=lost}}
$("retry").onclick=get;
function show(b){
  $("wait").hidden=$("none").hidden=true;$("ok").hidden=false;
  const d=day(b.date),off=b.status==="abgesagt",who=["Jana","Elif"][b.who],what=b.items.join(", ");
  $("h").replaceChildren(el("span",{},off?"Termin abgesagt":long(d).replace(". ",".\u00a0")),...(off?[]:[el("span",{},hm(b.start)+" Uhr")]));
  $("sub").textContent=off?`Ihr Termin am ${long(d)} um ${hm(b.start)} Uhr ist abgesagt.`:`${b.name}, Ihr Termin ist gebucht. ${who} freut sich auf Sie.`;
  $("mail").textContent=b.email&&b.mail==="gesendet"?`Wir haben Ihnen eine E-Mail an ${b.email} geschickt.`:"";
  const row=(a,c)=>c?[el("dt",{},a),el("dd",{},c)]:[];
  $("dl").replaceChildren(...row("Leistung",what),...row("Ton",b.tone),...row("Dauer",dur(b.len)),...row("Bei",who),...row("Telefon",b.tel),...row("E-Mail",b.email),...row("Adresse","Lindenhof 12, Musterstadt"),...row("Preis",b.price+" €, zahlbar im Salon"));
  $("live").hidden=b.status!=="gebucht";$("again").hidden=!off;
  $("cal").onclick=()=>{const t=m=>b.date.replace(/-/g,"")+"T"+hm(m).replace(":","")+"00",ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Haarwerk Lindenhof//DE","BEGIN:VEVENT","UID:"+id.slice(0,16)+"@haarwerk","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+t(b.start),"DTEND:"+t(b.start+b.len),"SUMMARY:Friseur: "+what.replace(/[,;]/g,"\\$&"),"LOCATION:Lindenhof 12\\, 12345 Musterstadt","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const u=URL.createObjectURL(new Blob([ics],{type:"text/calendar"})),a=el("a",{href:u,download:"termin.ics"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
  if(b.mail==="wartet"&&looks++<5)setTimeout(get,4000)}
$("cancel").onclick=()=>{$("cerr").textContent="";$("ask").hidden=false;$("yes").focus()};
$("no").onclick=()=>{$("ask").hidden=true;$("cancel").focus()};
$("yes").onclick=async()=>{$("yes").disabled=true;try{await api(path+"/cancel","POST");looks=0;$("ask").hidden=true;await get();scrollTo(0,0)}catch(e){$("cerr").textContent=e.message}$("yes").disabled=false};
get();
