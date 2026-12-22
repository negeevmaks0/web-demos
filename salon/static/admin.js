/* Admin-Bereich. Alle Regeln prüft der Server, hier steht nur die Anzeige. */
const PX=1.2;let cur=null,view="",BOOK=[],MAIL={};
const byId=id=>BOOK.find(b=>b.id===id),names=b=>b.items.join(", ");
/* Anfrage an den Server. Ohne gültige Anmeldung geht es zur Anmeldeseite. */
async function call(path,method,body){try{return await api("admin/"+path,method,body)}catch(e){if(e.status===401)location.replace("login.html");throw e}}
async function pull(){const d=take(await call("state"));BOOK=d.bookings;MAIL=d.mail;BUSY=BOOK.filter(b=>b.status!=="abgesagt");$("who").textContent="Angemeldet als "+d.user;
  cur=DAYS.find(x=>cur&&key(x)===key(cur))||DAYS[0];$("net").textContent="";return d}
const news=()=>BOOK.filter(b=>b.src==="online"&&!b.seen).sort((a,b)=>b.made-a.made);
const whenT=b=>`${long(day(b.date))}, ${hm(b.start)} bis ${hm(b.start+b.len)} Uhr`;
function go(v){view=v;["tag","neu","leist","konto"].forEach(x=>$("v-"+x).hidden=x!==v);document.querySelectorAll("[data-v]").forEach(b=>b.dataset.v===v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));render();if(v==="konto")account();if(v==="leist"){$("saved").textContent="";serviceList()}scrollTo(0,0)}
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>go(b.dataset.v));

function render(){
  const n=news();$("count").hidden=!n.length;$("count").textContent=n.length;
  if(view==="tag")calendar();if(view==="neu")inbox(n)}
function calendar(){
  const k=key(cur),[o,c]=opening(cur),all=BUSY.filter(b=>b.date===k).sort((a,b)=>a.start-b.start),work=all.reduce((a,b)=>a+b.len,0),isToday=k===TODAY;
  $("dt").textContent=(isToday?"Heute, ":"")+long(cur);
  $("days").replaceChildren(...DAYS.map(d=>el("button",{type:"button","aria-pressed":String(d===cur),"aria-label":long(d),onclick:()=>{cur=d;render()}},DN[d.getDay()].slice(0,2),el("b",{},String(d.getDate())),MN[d.getMonth()].slice(0,3))));
  const st=(a,b)=>el("div",{},el("dt",{},a),el("dd",{},b));
  $("stats").replaceChildren(st("Termine",String(all.length)),st("Umsatz geplant",all.filter(b=>b.status!=="fehlt").reduce((a,b)=>a+b.price,0)+" €"),st("Ausgelastet",Math.round(work/((c-o)*60*TEAM.length)*100)+" %"));
  const H=(c-o)*60*PX,hrs=el("div",{class:"hrs",style:`height:${H}px`});for(let h=o;h<c;h++)hrs.append(el("span",{style:`top:${(h-o)*60*PX}px`},p2(h)+":00"));
  const nm=NOW;
  const lanes=TEAM.map((_,w)=>{const l=el("div",{class:"lane",style:`height:${H}px;--hour:${60*PX}px`});
    all.filter(b=>b.who===w).forEach(b=>{const ti=TONES.findIndex(t=>t[0]===b.tone),isNew=b.src==="online"&&!b.seen;
      const a=el("button",{type:"button",class:"apt"+(ti>=0?" tone":"")+(isNew?" new":"")+(b.status!=="gebucht"?" done":""),style:`top:${(b.start-o*60)*PX+2}px;height:${b.len*PX-3}px`,"aria-label":`${hm(b.start)} Uhr, ${b.name}, ${names(b)}${isNew?", neu":""}`,onclick:()=>detail(b.id)},
        el("b",{},(b.len<=30?hm(b.start)+" ":"")+b.name),b.len>30?el("span",{},hm(b.start)+(isNew?", neu":"")):null,b.len>30?el("span",{},names(b)):null);
      if(ti>=0)a.style.setProperty("--lock",strand(ti,14,120,60));l.append(a)});
    if(isToday&&nm>o*60&&nm<c*60)l.append(el("div",{class:"now",style:`top:${(nm-o*60)*PX}px`}));return l});
  $("cal").replaceChildren(el("div",{class:"hd"}),...TEAM.map(t=>el("div",{class:"hd"},t)),hrs,...lanes)}
function inbox(n){
  $("list").replaceChildren(...(n.length?n.map(b=>el("button",{type:"button",class:"item",onclick:()=>detail(b.id)},el("b",{},b.name),el("span",{},whenT(b)+", "+names(b)),el("em",{},b.status==="abgesagt"?"Abgesagt":"Neu"))):
    [el("p",{class:"empty"},"Keine neuen Termine. Buchen Sie zum Testen selbst einen: ",el("a",{href:"termin.html"},"Termin buchen"))]))}

const dlg=$("dlg"),close=()=>dlg.close();dlg.onclose=render;
dlg.onclick=e=>{if(e.target===dlg)close()};
const open_=(...k)=>{dlg.replaceChildren(...k);if(!dlg.open)dlg.showModal()};
const label=(t,f)=>el("label",{},t,f);
/* Knopf mit Wartezustand, Fehler erscheinen im Dialog */
const run=(fn,err)=>async e=>{const b=e&&e.currentTarget;if(b)b.disabled=true;if(err)err.textContent="";try{await fn()}catch(x){if(err)err.textContent=x.message;else $("net").textContent=x.message}if(b)b.disabled=false};
async function change(id,o){const b=await call("bookings/"+id,"PATCH",o);BOOK=BOOK.map(x=>x.id===id?b:x);BUSY=BOOK.filter(x=>x.status!=="abgesagt");return b}
function detail(id){
  const b=byId(id),err=el("p",{class:"err",role:"alert"});if(!b.seen)change(id,{seen:true}).then(render,()=>{});const row=(a,c)=>c?[el("dt",{},a),el("dd",{},c)]:[],S={gebucht:"Gebucht",erledigt:"Erledigt",fehlt:"Nicht gekommen",abgesagt:"Abgesagt"};
  const set=s=>run(async()=>{await change(id,{status:s});close()},err);
  open_(el("h2",{id:"dlgh"},b.name),
    el("dl",{},...row("Termin",whenT(b)),...row("Leistung",names(b)),...row("Ton",b.tone),...row("Bei",TEAM[b.who]),...row("Preis",b.price+" €"),...row("Telefon",b.tel&&el("a",{href:"tel:"+b.tel.replace(/[^\d+]/g,"")},b.tel)),...row("E-Mail",b.email&&el("a",{href:"mailto:"+b.email},b.email)),...row("Gebucht über",b.src==="online"?"Website":"Salon"),...row("Status",S[b.status])),
    b.status==="gebucht"?el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:set("erledigt")},"Erledigt"),el("button",{type:"button",class:"sec",onclick:()=>move(id)},"Verschieben"),el("button",{type:"button",class:"sec",onclick:set("fehlt")},"Nicht gekommen"),el("button",{type:"button",class:"dan",onclick:()=>ask("Termin absagen?",`${b.name}, ${whenT(b)}. Die Zeit ist danach wieder frei.${b.email&&MAIL.address?" Der Kunde bekommt eine E-Mail.":""}`,"Ja, absagen",()=>change(id,{status:"abgesagt"}))},"Absagen")):null,
    err,el("div",{class:"acts"},el("button",{type:"button",class:"sec",onclick:close},"Schließen"),b.status==="erledigt"||b.status==="fehlt"?el("button",{type:"button",class:"sec",onclick:set("gebucht")},"Status zurücknehmen"):null))}
function ask(t,x,yes,fn){const err=el("p",{class:"err",role:"alert"});open_(el("h2",{id:"dlgh"},t),el("p",{class:"sub",style:"margin-top:12px"},x),err,el("div",{class:"acts"},el("button",{type:"button",class:"dan",onclick:run(async()=>{await fn();close()},err)},yes),el("button",{type:"button",class:"sec",onclick:close},"Nein, zurück")))}
/* Tag und freie Uhrzeit wählen */
function picker(len,skip){
  const d=el("select",{},...DAYS.map((x,i)=>el("option",{value:String(i),selected:x===cur},long(x)))),t=el("select",{});
  const fill=()=>{const o=slots(DAYS[+d.value],len(),-31,skip);t.replaceChildren(...(o.length?o.map(m=>el("option",{value:String(m)},hm(m)+" Uhr")):[el("option",{value:""},"Nichts frei")]))};
  d.onchange=fill;fill();return{d,t,fill}}
function move(id){const b=byId(id),p=picker(()=>b.len,id),err=el("p",{class:"err",role:"alert"});
  open_(el("h2",{id:"dlgh"},b.name+" verschieben"),el("p",{class:"sub",style:"margin:8px 0 0"},"Bisher: "+whenT(b)),label("Neuer Tag",p.d),label("Neue Uhrzeit",p.t),err,
    el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:run(async()=>{if(p.t.value==="")throw Error("An diesem Tag ist nichts frei. Bitte wählen Sie einen anderen Tag.");
      const to=DAYS[+p.d.value];await change(id,{date:key(to),start:+p.t.value});cur=to;close()},err)},"Verschieben"),el("button",{type:"button",class:"sec",onclick:()=>detail(id)},"Zurück")))}
const services=(set,small,none)=>{ /* Liste zum Ankreuzen, unpassende werden getauscht */
  const box=el("fieldset",{class:"svs"},el("legend",{},"Leistungen"),...SERVICES.map(x=>el("label",{},el("input",{type:"checkbox",onchange:e=>{choose(set,x.id,e.target.checked);sync()}}),el("span",{},x.name),el("small",{}))));
  const sync=()=>{[...box.querySelectorAll("label")].forEach((l,i)=>{const x=SERVICES[i],no=set.has(x.id)?[]:clash(x.id,set);l.firstChild.checked=set.has(x.id);l.classList.toggle("no",no.length>0);l.lastChild.textContent=no.length?"statt "+no.map(y=>svc(y).name).join(" und "):x.price+" €"});small()};
  return{box,sync}};
$("new").onclick=()=>{
  if(!SERVICES.length)return;
  const set=new Set([SERVICES[0].id]),tot=el("p",{class:"sub",style:"margin:8px 0 0",role:"status"}),p=picker(()=>sumOf(set,"min"));
  const s=services(set,()=>{tot.textContent=set.size?`${sumOf(set,"price")} €, ${dur(sumOf(set,"min"))}`:"Noch nichts gewählt";p.fill()});s.sync();
  const n=el("input",{maxlength:"60",autocomplete:"off"}),t=el("input",{type:"tel",maxlength:"30",autocomplete:"off"}),m=el("input",{type:"email",maxlength:"120",autocomplete:"off"}),err=el("p",{class:"err",role:"alert"});
  open_(el("h2",{id:"dlgh"},"Termin eintragen"),el("p",{class:"sub",style:"margin:8px 0 0"},"Für Kunden, die anrufen oder vorbeikommen."),label("Name",n),label("Telefon",t),label("E-Mail (freiwillig)",m),s.box,tot,el("div",{class:"two"},label("Tag",p.d),label("Uhrzeit",p.t)),err,
    el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:run(async()=>{
      if(!n.value.trim()){n.focus();throw Error("Bitte geben Sie einen Namen ein.")}
      if(!set.size)throw Error("Bitte wählen Sie mindestens eine Leistung.");
      if(p.t.value==="")throw Error("An diesem Tag ist nichts frei. Bitte wählen Sie einen anderen Tag.");
      const to=DAYS[+p.d.value];await call("bookings","POST",{services:[...set],date:key(to),start:+p.t.value,name:n.value,tel:t.value,email:m.value});await pull();cur=to;close()},err)},"Eintragen"),el("button",{type:"button",class:"sec",onclick:close},"Abbrechen")));n.focus()};

/* Leistungen: anlegen, ändern, ordnen, löschen */
function serviceList(){
  $("slist").replaceChildren(...SERVICES.map((s,i)=>{
    const mv=(to,label,sign)=>el("button",{type:"button",class:"mv",disabled:to<0||to>=SERVICES.length,"aria-label":`${s.name} ${label}`,onclick:run(async()=>{const ids=SERVICES.map(x=>x.id);ids.splice(to,0,ids.splice(i,1)[0]);SERVICES=await call("services/order","POST",{ids});serviceList()})},sign);
    return el("li",{},el("button",{type:"button",class:"item",onclick:()=>edit(s)},el("b",{},s.name),el("span",{},[s.text,s.clash.length?"Nicht mit "+s.clash.map(x=>svc(x).name).join(", "):""].filter(Boolean).join(". ")),el("strong",{},`${s.price} €, ${dur(s.min)}`)),mv(i-1,"nach oben","↑"),mv(i+1,"nach unten","↓"))}))}
function edit(s){
  const v=(k,d)=>s?s[k]:d,n=el("input",{maxlength:"60",value:v("name","")}),pr=el("input",{type:"number",inputmode:"numeric",min:"1",max:"9999",step:"1",value:String(v("price",""))}),x=el("input",{maxlength:"120",value:v("text","")}),
    mins=[...new Set([...Array.from({length:16},(_,i)=>(i+1)*15),270,300,360,420,480,v("min",60)])].sort((a,b)=>a-b),du=el("select",{},...mins.map(m=>el("option",{value:String(m),selected:m===v("min",60)},dur(m)))),
    tone=el("input",{type:"checkbox",checked:v("tone",false)}),err=el("p",{class:"err",role:"alert"}),others=SERVICES.filter(o=>!s||o.id!==s.id),
    cl=others.map(o=>el("input",{type:"checkbox",checked:v("clash",[]).includes(o.id)}));
  open_(el("h2",{id:"dlgh"},s?"Leistung ändern":"Neue Leistung"),label("Name",n),el("div",{class:"two"},label("Preis in €",pr),label("Dauer",du)),label("Kurze Beschreibung (freiwillig)",x),
    el("fieldset",{class:"svs"},el("legend",{},"Farbkarte"),el("label",{},tone,el("span",{},"Kunde bringt seinen Farbton von der Startseite mit"))),
    others.length?el("fieldset",{class:"svs"},el("legend",{},"Geht nicht zusammen mit"),...others.map((o,i)=>el("label",{},cl[i],el("span",{},o.name)))):null,err,
    el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:run(async()=>{
      const price=Number(pr.value);if(!n.value.trim()){n.focus();throw Error("Bitte geben Sie einen Namen ein.")}
      if(!Number.isInteger(price)||price<1||price>9999){pr.focus();throw Error("Bitte geben Sie einen Preis in ganzen Euro ein, von 1 bis 9999.")}
      SERVICES=await call(s?"services/"+s.id:"services",s?"PUT":"POST",{name:n.value,price,minutes:+du.value,text:x.value,tone:tone.checked,clash:others.filter((_,i)=>cl[i].checked).map(o=>o.id)});
      $("saved").textContent="Gespeichert: "+n.value.trim();serviceList();close()},err)},"Speichern"),el("button",{type:"button",class:"sec",onclick:close},"Abbrechen"),
      s?el("button",{type:"button",class:"dan",onclick:()=>ask(s.name+" löschen?","Kunden können diese Leistung dann nicht mehr buchen. Schon gebuchte Termine bleiben bestehen.","Ja, löschen",async()=>{SERVICES=await call("services/"+s.id,"DELETE");$("saved").textContent="Gelöscht: "+s.name;serviceList()})},"Löschen"):null));if(!s)n.focus()}
$("sadd").onclick=()=>edit(null);

/* Konto */
function account(){$("mstate").textContent=MAIL.address?`Verbunden mit ${MAIL.address}.`+(MAIL.error?" Letzter Versand hat nicht geklappt: "+MAIL.error:""):"Noch nicht verbunden. Kunden können buchen, bekommen aber keine E-Mail.";$("moff").hidden=!MAIL.address;if(!$("maddr").value)$("maddr").value=MAIL.address}
$("mf").onsubmit=async e=>{e.preventDefault();$("msave").disabled=true;$("merr").textContent="";$("mstate").textContent="Testmail wird geschickt.";
  try{MAIL=await call("mail","POST",{email:$("maddr").value.trim(),password:$("mpw").value});$("mpw").value="";account();$("mstate").textContent+=" Die Testmail ist raus."}catch(x){account();$("merr").textContent=x.field==="password"?"Ein App-Passwort hat 16 Buchstaben.":x.message}$("msave").disabled=false};
$("moff").onclick=()=>ask("Verbindung trennen?","Kunden bekommen dann keine E-Mails mehr. Das App-Passwort wird bei uns gelöscht.","Ja, trennen",async()=>{MAIL=await call("mail","DELETE");$("maddr").value="";account()});
$("pf").onsubmit=async e=>{e.preventDefault();const p=$("perr");p.textContent="";if($("npw").value.length<10)return p.textContent="Das neue Passwort braucht mindestens 10 Zeichen.";
  try{await call("password","POST",{old:$("old").value,password:$("npw").value});$("pf").reset();$("who").textContent="Das neue Passwort gilt ab jetzt."}catch(x){p.textContent=x.message}};
document.querySelectorAll(".out").forEach(b=>b.onclick=async()=>{await api("logout","POST").catch(()=>{});location.replace("login.html")});

/* alle 20 Sekunden nach neuen Terminen schauen */
setInterval(()=>{if(!document.hidden&&!dlg.open&&view)pull().then(render,e=>$("net").textContent=e.message)},20000);
const begin=()=>pull().then(()=>go(news().length?"neu":"tag"),e=>{$("net").replaceChildren(e.message+" ",el("button",{type:"button",class:"sec",onclick:begin},"Noch einmal"))});
begin();
