/* Eigene Seite für die Bestätigung, zu öffnen über ?id= */
const id=new URLSearchParams(location.search).get("id");
function show(){
  DB.read();const b=DB.get(id);
  $("none").hidden=!!b;$("ok").hidden=!b;if(!b)return;
  const d=day(b.date),off=b.status==="abgesagt";
  $("h").replaceChildren(el("span",{},off?"Termin abgesagt":long(d).replace(". ",".\u00a0")),...(off?[]:[el("span",{},hm(b.start)+" Uhr")]));
  $("sub").textContent=off?`Ihr Termin am ${long(d)} um ${hm(b.start)} Uhr ist abgesagt.`:`${b.name}, Ihr Termin ist gebucht. ${TEAM[b.who]} freut sich auf Sie.`;
  const row=(a,c)=>c?[el("dt",{},a),el("dd",{},c)]:[];
  $("dl").replaceChildren(...row("Leistung",names(b.sv)),...row("Ton",b.tone),...row("Dauer",dur(b.len)),...row("Bei",TEAM[b.who]),...row("Telefon",b.tel),...row("Adresse","Lindenhof 12, Musterstadt"),...row("Preis",b.price+" €, zahlbar im Salon"));
  $("live").hidden=off;$("again").hidden=!off;
  $("cal").onclick=()=>{const t=m=>b.date.replace(/-/g,"")+"T"+hm(m).replace(":","")+"00",ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Haarwerk Lindenhof//Demo//DE","BEGIN:VEVENT","UID:"+b.id+"@haarwerk.demo","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+t(b.start),"DTEND:"+t(b.start+b.len),"SUMMARY:Friseur: "+names(b.sv).replace(/,/g,"\\,"),"LOCATION:Lindenhof 12\\, 12345 Musterstadt","END:VEVENT","END:VCALENDAR"].join("\r\n");
    const u=URL.createObjectURL(new Blob([ics],{type:"text/calendar"})),a=el("a",{href:u,download:"termin.ics"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
  $("cancel").onclick=()=>{$("ask").hidden=false;$("yes").focus()};
  $("no").onclick=()=>{$("ask").hidden=true;$("cancel").focus()};
  $("yes").onclick=()=>{DB.read();const x=DB.get(id);x.status="abgesagt";x.seen=false;DB.save();$("ask").hidden=true;show();scrollTo(0,0)}}
show();addEventListener("storage",show);
