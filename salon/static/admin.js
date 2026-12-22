/* Admin-Bereich: liest und schreibt dieselben Daten wie die Website */
const DAYS=openDays(10),PX=1.2;let cur=DAYS[0],view="tag";
const news=()=>DB.d.bookings.filter(b=>b.src==="online"&&!b.seen).sort((a,b)=>b.made-a.made);
const whenT=b=>`${long(day(b.date))}, ${hm(b.start)} bis ${hm(b.start+b.len)} Uhr`;
function go(v){view=v;["tag","neu","preise"].forEach(x=>$("v-"+x).hidden=x!==v);document.querySelectorAll("[data-v]").forEach(b=>b.dataset.v===v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));render();scrollTo(0,0)}
document.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>go(b.dataset.v));

function render(){
  const n=news();$("count").hidden=!n.length;$("count").textContent=n.length;
  if(view==="tag")calendar();if(view==="neu")inbox(n)}
function calendar(){
  const k=key(cur),[o,c]=opening(cur),all=DB.on(k),work=all.reduce((a,b)=>a+b.len,0),isToday=k===key(new Date);
  $("dt").textContent=(isToday?"Heute, ":"")+long(cur);
  $("days").replaceChildren(...DAYS.map(d=>el("button",{type:"button","aria-pressed":String(d===cur),"aria-label":long(d),onclick:()=>{cur=d;render()}},DN[d.getDay()].slice(0,2),el("b",{},String(d.getDate())),MN[d.getMonth()].slice(0,3))));
  const st=(a,b)=>el("div",{},el("dt",{},a),el("dd",{},b));
  $("stats").replaceChildren(st("Termine",String(all.length)),st("Umsatz geplant",all.filter(b=>b.status!=="fehlt").reduce((a,b)=>a+b.price,0)+" €"),st("Ausgelastet",Math.round(work/((c-o)*60*TEAM.length)*100)+" %"));
  const H=(c-o)*60*PX,hrs=el("div",{class:"hrs",style:`height:${H}px`});for(let h=o;h<c;h++)hrs.append(el("span",{style:`top:${(h-o)*60*PX}px`},p2(h)+":00"));
  const now=new Date,nm=now.getHours()*60+now.getMinutes();
  const lanes=TEAM.map((_,w)=>{const l=el("div",{class:"lane",style:`height:${H}px;--hour:${60*PX}px`});
    all.filter(b=>b.who===w).forEach(b=>{const ti=TONES.findIndex(t=>t[0]===b.tone),isNew=b.src==="online"&&!b.seen;
      const a=el("button",{type:"button",class:"apt"+(ti>=0?" tone":"")+(isNew?" new":"")+(b.status!=="gebucht"?" done":""),style:`top:${(b.start-o*60)*PX+2}px;height:${b.len*PX-3}px`,"aria-label":`${hm(b.start)} Uhr, ${b.name}, ${names(b.sv)}${isNew?", neu":""}`,onclick:()=>detail(b.id)},
        el("b",{},(b.len<=30?hm(b.start)+" ":"")+b.name),b.len>30?el("span",{},hm(b.start)+(isNew?", neu":"")):null,b.len>30?el("span",{},names(b.sv)):null);
      if(ti>=0)a.style.setProperty("--lock",strand(ti,14,120,60));l.append(a)});
    if(isToday&&nm>o*60&&nm<c*60)l.append(el("div",{class:"now",style:`top:${(nm-o*60)*PX}px`}));return l});
  $("cal").replaceChildren(el("div",{class:"hd"}),...TEAM.map(t=>el("div",{class:"hd"},t)),hrs,...lanes)}
function inbox(n){
  $("list").replaceChildren(...(n.length?n.map(b=>el("button",{type:"button",class:"item",onclick:()=>detail(b.id)},el("b",{},b.name),el("span",{},whenT(b)+", "+names(b.sv)),el("em",{},b.status==="abgesagt"?"Abgesagt":"Neu"))):
    [el("p",{class:"empty"},"Keine neuen Termine. Buchen Sie zum Testen selbst einen: ",el("a",{href:"termin.html"},"Termin buchen"))]))}

const dlg=$("dlg"),close=()=>dlg.close();dlg.onclose=render;
dlg.onclick=e=>{if(e.target===dlg)close()};
const open_=(...k)=>{dlg.replaceChildren(...k);if(!dlg.open)dlg.showModal()};
const label=(t,f)=>el("label",{},t,f);
function change(id,o){DB.read();Object.assign(DB.get(id),o);DB.save()}
function detail(id){
  change(id,{seen:true});const b=DB.get(id),row=(a,c)=>c?[el("dt",{},a),el("dd",{},c)]:[],S={gebucht:"Gebucht",erledigt:"Erledigt",fehlt:"Nicht gekommen",abgesagt:"Abgesagt"};
  const set=s=>{change(id,{status:s});close()};
  open_(el("h2",{id:"dlgh"},b.name),
    el("dl",{},...row("Termin",whenT(b)),...row("Leistung",names(b.sv)),...row("Ton",b.tone),...row("Bei",TEAM[b.who]),...row("Preis",b.price+" €"),...row("Telefon",el("a",{href:"tel:"+b.tel.replace(/[^\d+]/g,"")},b.tel)),...row("Gebucht über",b.src==="online"?"Website":"Salon"),...row("Status",S[b.status])),
    b.status==="gebucht"?el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:()=>set("erledigt")},"Erledigt"),el("button",{type:"button",class:"sec",onclick:()=>move(id)},"Verschieben"),el("button",{type:"button",class:"sec",onclick:()=>set("fehlt")},"Nicht gekommen"),el("button",{type:"button",class:"dan",onclick:()=>ask("Termin absagen?",`${b.name}, ${whenT(b)}. Die Zeit ist danach wieder frei.`,"Ja, absagen",()=>set("abgesagt"))},"Absagen")):null,
    el("div",{class:"acts"},el("button",{type:"button",class:"sec",onclick:close},"Schließen"),b.status==="erledigt"||b.status==="fehlt"?el("button",{type:"button",class:"sec",onclick:()=>set("gebucht")},"Status zurücknehmen"):null))}
function ask(t,x,yes,fn){open_(el("h2",{id:"dlgh"},t),el("p",{class:"sub",style:"margin-top:12px"},x),el("div",{class:"acts"},el("button",{type:"button",class:"dan",onclick:fn},yes),el("button",{type:"button",class:"sec",onclick:close},"Nein, zurück")))}
/* Tag und freie Uhrzeit wählen */
function picker(len,skip){
  const d=el("select",{},...DAYS.map((x,i)=>el("option",{value:String(i),selected:x===cur},long(x)))),t=el("select",{});
  const fill=()=>{const day_=DAYS[+d.value],k=key(day_),h=opening(day_),o=[],n=new Date,past=k===key(n)?n.getHours()*60+n.getMinutes()-30:0;for(let m=h[0]*60;m+len()<=h[1]*60;m+=30)if(len()&&m>=past&&DB.free(k,m,len(),skip)>=0)o.push(m);t.replaceChildren(...(o.length?o.map(m=>el("option",{value:String(m)},hm(m)+" Uhr")):[el("option",{value:""},"Nichts frei")]))};
  d.onchange=fill;fill();return{d,t,fill}}
function move(id){const b=DB.get(id),p=picker(()=>b.len,id),err=el("p",{class:"err",role:"alert"});
  open_(el("h2",{id:"dlgh"},b.name+" verschieben"),el("p",{class:"sub",style:"margin:8px 0 0"},"Bisher: "+whenT(b)),label("Neuer Tag",p.d),label("Neue Uhrzeit",p.t),err,
    el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:()=>{if(p.t.value==="")return err.textContent="An diesem Tag ist nichts frei. Bitte wählen Sie einen anderen Tag.";
      const k=key(DAYS[+p.d.value]),m=+p.t.value;DB.read();const w=DB.free(k,m,b.len,id);if(w<0)return err.textContent="Diese Zeit ist inzwischen vergeben.";change(id,{date:k,start:m,who:w});cur=DAYS[+p.d.value];close()}},"Verschieben"),el("button",{type:"button",class:"sec",onclick:()=>detail(id)},"Zurück")))}
$("new").onclick=()=>{
  const set=new Set([0]),sum=k=>[...set].reduce((a,i)=>a+SERVICES[i][k],0),tot=el("p",{class:"sub",style:"margin:8px 0 0",role:"status"}),p=picker(()=>sum(2));
  const s=el("fieldset",{class:"svs"},el("legend",{},"Leistungen"),...SERVICES.map((x,i)=>el("label",{},el("input",{type:"checkbox",onchange:e=>{choose(set,i,e.target.checked);sync()}}),el("span",{},x[0]),el("small",{}))));
  const sync=()=>{[...s.querySelectorAll("label")].forEach((l,i)=>{const no=set.has(i)?[]:clash(i,set);l.firstChild.checked=set.has(i);l.classList.toggle("no",no.length>0);l.lastChild.textContent=no.length?"statt "+no.map(x=>SERVICES[x][0]).join(" und "):SERVICES[i][1]+" €"});
    tot.textContent=set.size?`${sum(1)} €, ${dur(sum(2))}`:"Noch nichts gewählt";p.fill()};sync();
  const n=el("input",{maxlength:"60",autocomplete:"off"}),t=el("input",{type:"tel",maxlength:"30",autocomplete:"off"}),err=el("p",{class:"err",role:"alert"});
  open_(el("h2",{id:"dlgh"},"Termin eintragen"),el("p",{class:"sub",style:"margin:8px 0 0"},"Für Kunden, die anrufen oder vorbeikommen."),label("Name",n),label("Telefon",t),s,tot,el("div",{class:"two"},label("Tag",p.d),label("Uhrzeit",p.t)),err,
    el("div",{class:"acts"},el("button",{type:"button",class:"pri",onclick:()=>{
      if(!n.value.trim()){err.textContent="Bitte geben Sie einen Namen ein.";return n.focus()}
      if(!set.size)return err.textContent="Bitte wählen Sie mindestens eine Leistung.";
      if(p.t.value==="")return err.textContent="An diesem Tag ist nichts frei. Bitte wählen Sie einen anderen Tag.";
      const k=key(DAYS[+p.d.value]),m=+p.t.value,len=sum(2);DB.read();const w=DB.free(k,m,len);if(w<0)return err.textContent="Diese Zeit ist inzwischen vergeben.";
      DB.add({date:k,start:m,len,who:w,sv:[...set].sort((a,b)=>a-b),price:sum(1),name:n.value.trim(),tel:t.value.trim()||"nicht angegeben",src:"salon",seen:true});cur=DAYS[+p.d.value];close()}},"Eintragen"),el("button",{type:"button",class:"sec",onclick:close},"Abbrechen")));n.focus()};

/* Preise */
SERVICES.forEach((s,i)=>{
  const pr=el("input",{type:"number",min:"1",max:"999",step:"1",value:String(s[1]),"aria-label":"Preis "+s[0]}),du=el("select",{"aria-label":"Dauer "+s[0]},...[30,60,90,120,150,180,210,240].map(m=>el("option",{value:String(m),selected:m===s[2]},dur(m))));
  const save=()=>{const v=Math.round(+pr.value);if(!(v>=1&&v<=999)){pr.value=SERVICES[i][1];return $("saved").textContent="Der Preis muss zwischen 1 und 999 € liegen."}
    DB.read();DB.d.prices[i]=[v,+du.value];SERVICES[i][1]=v;SERVICES[i][2]=+du.value;pr.value=v;$("saved").textContent=DB.save()?`Gespeichert: ${s[0]}, ${v} €, ${dur(+du.value)}`:"Speichern hat nicht geklappt. Der Browser erlaubt keinen Speicher."};
  pr.onchange=save;du.onchange=save;$("prices").tBodies[0].append(el("tr",{},el("td",{},s[0]),el("td",{},pr),el("td",{},du)))});
$("reset").onclick=()=>ask("Demo zurücksetzen?","Alle Termine und Preise gehen auf den Anfang zurück. Das kann man nicht rückgängig machen.","Ja, zurücksetzen",()=>DB.reset());
/* neue Buchung in einem anderen Tab erscheint sofort */
addEventListener("storage",()=>{DB.read();render()});
go(news().length?"neu":"tag");
