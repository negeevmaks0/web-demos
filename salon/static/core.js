/* Gemeinsame Daten für Website und Admin-Bereich.
   Demo: Alles liegt nur im Browser (localStorage). Für echten Betrieb wird nur "DB" durch eine Server-API ersetzt. */
const $=id=>document.getElementById(id);
/* Name, Haarfarbe, Partner in der Geschichte, Grund, Schrift, Text */
const TONES=[["Kupfer",[176,84,38],1,[240,174,130],[53,17,10],"Warm und leuchtend. Passt gut zu heller Haut."],
["Kirschrot",[128,24,42],4,[240,160,166],[54,6,16],"Kräftig und kühl. Passt gut zu dunklen Augen."],
["Kastanie",[98,52,32],0,[216,171,138],[42,16,9],"Warmes Braun. Der Ansatz fällt kaum auf."],
["Espresso",[48,33,28],5,[197,173,160],[31,19,16],"Tiefes Braun, fast schwarz. Glänzt besonders stark."],
["Honigblond",[196,136,58],2,[246,214,132],[58,34,2],"Warmes Blond. Macht das Gesicht weich."],
["Aschblond",[150,138,116],3,[205,213,212],[26,36,38],"Kühles Blond ohne Gelbstich."]];
const SERVICES=[["Schnitt lang",48,60,"Waschen, schneiden, föhnen"],["Schnitt kurz",29,30,"Waschen, schneiden, stylen"],["Farbe Ansatz",55,90,"Nachfärben bis 3 cm"],["Farbe komplett",79,120,"Ein Ton von Ansatz bis Spitze"],["Strähnen",95,150,"Folientechnik mit Tönung"],["Pflegekur",22,30,"Für trockenes oder gefärbtes Haar"],["Bart",18,30,"Form und Kontur"]];
/* Diese Paare gehen nicht in einem Termin. Alles andere lässt sich kombinieren.
   Schnitt lang/kurz, Farbe Ansatz/komplett, Farbe komplett/Strähnen */
const CLASH=[[0,1],[2,3],[3,4]];
const clash=(i,set)=>CLASH.filter(g=>g.includes(i)).map(g=>g[0]===i?g[1]:g[0]).filter(x=>set.has(x));
const choose=(set,i,on)=>{if(on){clash(i,set).forEach(x=>set.delete(x));set.add(i)}else set.delete(i)};
const TEAM=["Jana","Elif"];
const HOURS={2:[9,18],3:[9,18],4:[9,20],5:[9,18],6:[9,14]},OFF=["12-24","12-25","12-26","12-31","01-01"];
const DN=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],MN=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const p2=n=>String(n).padStart(2,"0"),hm=m=>p2(m/60|0)+":"+p2(m%60);
const key=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,day=k=>{const[y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const opening=d=>OFF.includes(key(d).slice(5))?null:HOURS[d.getDay()]||null;
const dur=m=>m<60?m+" Min.":(m/60|0)+" Std."+(m%60?" "+m%60+" Min.":"");
const long=d=>`${DN[d.getDay()]}, ${d.getDate()}. ${MN[d.getMonth()]}`;
const names=l=>l.map(i=>SERVICES[i][0]).join(", ");
/* Element bauen. Text kommt immer als Text hinein, nie als HTML. */
function el(tag,attr={},...kids){const e=document.createElement(tag);
  for(const k in attr){const v=attr[k];if(k.startsWith("on"))e[k]=v;else if(k in e&&typeof v!=="string")e[k]=v;else if(v!==false&&v!=null)e.setAttribute(k,v)}
  e.append(...kids.filter(k=>k!=null));return e}

/* Speicher */
const DB={
  k:"haarwerk-demo-1",
  read(){try{this.d=JSON.parse(localStorage.getItem(this.k))}catch{}
    if(!this.d||!Array.isArray(this.d.bookings))this.d={tone:0,prices:SERVICES.map(s=>[s[1],s[2]]),bookings:[],seeded:[]};
    this.d.prices.forEach((p,i)=>{SERVICES[i][1]=p[0];SERVICES[i][2]=p[1]});this.seed();return this.d},
  save(){try{localStorage.setItem(this.k,JSON.stringify(this.d));return true}catch{return false}},
  reset(){try{localStorage.removeItem(this.k)}catch{}location.reload()},
  id:()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4),
  add(b){b={id:this.id(),status:"gebucht",seen:false,src:"online",tone:"",made:Date.now(),...b};this.d.bookings.push(b);this.save();return b},
  get(id){return this.d.bookings.find(b=>b.id===id)},
  on(k){return this.d.bookings.filter(b=>b.date===k&&b.status!=="abgesagt").sort((a,b)=>a.start-b.start)},
  /* wer hat zu dieser Zeit frei? -1 = niemand */
  free(k,start,len,skip){return TEAM.findIndex((_,w)=>!this.d.bookings.some(b=>b.id!==skip&&b.date===k&&b.who===w&&b.status!=="abgesagt"&&b.start<start+len&&start<b.start+b.len))},
  /* erfundene Termine, damit die Demo wie ein normaler Tag aussieht */
  seed(){const N=["Sabine Krämer","Tobias Lenz","Aylin Demir","Petra Vogt","Jonas Reuter","Marta Nowak","Heike Baum","Lukas Winter","Nina Hartmann","Oleg Martens","Claudia Roth","Emre Aksoy","Birgit Sommer","Lea Pohl"],M=[[0],[1],[2],[1,6],[3],[0,5],[1],[4],[0]];let ch=false;
    for(const d of openDays(10)){const k=key(d);if(this.d.seeded.includes(k))continue;ch=true;this.d.seeded.push(k);
      let s=d.getDate()*37+d.getMonth()*101+5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)r();
      const[o,c]=opening(d);let ni=r()*N.length|0;
      TEAM.forEach((_,w)=>{for(let m=o*60+(r()*3|0)*30;m<c*60;){const sv=M[r()*M.length|0],len=sv.reduce((a,i)=>a+SERVICES[i][2],0);
        if(m+len<=c*60&&r()<.48&&DB.d.bookings.every(b=>b.date!==k||b.who!==w||b.start>=m+len||m>=b.start+b.len)){const n=ni++%N.length;
          this.d.bookings.push({id:"demo"+k.slice(5)+w+m,date:k,start:m,len,who:w,sv,price:sv.reduce((a,i)=>a+SERVICES[i][1],0),name:N[n],tel:"0151 000000"+p2(n),tone:sv.includes(3)?TONES[r()*6|0][0]:"",src:"salon",status:"gebucht",seen:true,made:0})}
        m+=len+(r()*3|0)*30}})}
    if(ch)this.save()}
};
function openDays(n){const out=[],d=new Date;for(let i=0;out.length<n&&i<60;i++){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i),h=opening(x);if(h&&(i||d.getHours()<h[1]-1))out.push(x)}return out}
function slots(d,len){const h=opening(d),out=[],n=new Date,k=key(d);if(!h||!len)return out;
  for(let m=h[0]*60;m+len<=h[1]*60;m+=30){if(k===key(n)&&m<=n.getHours()*60+n.getMinutes()+30)continue;if(DB.free(k,m,len)>=0)out.push(m)}
  return out}

/* Der Haarton färbt jede Seite */
const mixc=(x,y,t)=>`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t))})`;
function theme(g,k){const st=document.documentElement.style;
  st.setProperty("--g",mixc(g,g,0));st.setProperty("--ink",mixc(k,k,0));st.setProperty("--soft",mixc(k,g,.18));st.setProperty("--line",mixc(g,k,.16));st.setProperty("--panel",mixc(g,[255,255,255],.8));st.setProperty("--chip",mixc(g,[255,255,255],.5))}
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* Kleine Haarbilder: jedes Haar in kurzen Stücken, Glanz wie auf der Startseite */
function shine(c,l,z,x,y,u,ph){ /* c Farbe, l Helligkeit, z Tiefe, x/y Richtung */
  const q=Math.hypot(x,y)||1,tz=.72*Math.cos(u*6.6+ph+2.2),r=Math.sqrt(1-tz*tz);x=x/q*r;y=y/q*r;
  const dl=-.35*x-.6*y+.72*tz,h=-.18*x-.34*y+.92*tz+(l-.5)*.2,dif=Math.max(0,1-dl*dl),s1=Math.pow(Math.max(0,1-h*h),60),s2=Math.pow(Math.max(0,1-(h-.14)*(h-.14)),12),o=z*(.45+.55*Math.min(1,u*6)),c2=c.map(v=>v*v/65025),lu=Math.sqrt(c2[0]*.3+c2[1]*.6+c2[2]*.1);
  return`rgb(${c2.map((v,i)=>{const k=(v*(.3+1.05*dif)*(.55+l*.8)+v*s2*1.3*(.5+l*.7)+(v*.45+[1,.95,.88][i]*.55)*s1*(.1+.34*lu)*(.35+l)*o)*o;return Math.sqrt(k/(1+k*.25))*255|0})})`}
function hairs(x,c,n,seg,locks,w,path){
  const L=Array.from({length:locks},(_,i)=>({t:(i+.5+(rnd()-.5)*1.3)/locks,z:rnd(),p:rnd()*6.28,h:(.7+rnd())/locks,e:rnd()})).sort((a,b)=>a.z-b.z);x.lineCap="round";
  /* ein Haar = eine Linie mit weichem Verlauf von oben nach unten */
  const one=(t,off,z,p,e)=>{const l=rnd(),o=rnd(),P=[],ph=p*.12+(rnd()-.5)*.7;for(let i=0;i<=seg;i++)P.push(path(t,off,i/seg,p,e,o));
    const y0=P[0][1],y1=P[seg][1],g=x.createLinearGradient(0,y0,0,y1);for(let i=0;i<=9;i++){const u=i/9,q=Math.min(seg-1,u*seg|0);g.addColorStop(u,shine(c,l,z,P[q+1][0]-P[q][0],P[q+1][1]-P[q][1],u,ph))}
    x.strokeStyle=g;x.lineWidth=w*(.6+rnd()*.7);x.beginPath();x.moveTo(P[0][0],y0);for(let i=1;i<seg;i++)x.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);x.lineTo(P[seg][0],y1);x.stroke()};
  for(let i=0;i<n*.4;i++)one(rnd(),0,.3,rnd()*6,rnd());
  for(const k of L)for(let i=0;i<n*.75/locks;i++){const q=(rnd()+rnd()+rnd())/1.5-1;one(k.t,q*k.h*1.25,(.45+k.z*.55)*(1-.5*q*q),k.p,k.e)}}
const strandCache={};
function strand(i,w,h,n){const id=[i,w,h,n].join();if(strandCache[id])return strandCache[id];
  const k=document.createElement("canvas"),x=k.getContext("2d");k.width=w*2;k.height=h*2;x.scale(2,2);sd=31+i;
  hairs(x,TONES[i][1],n,h>200?22:12,w>90?15:w>30?7:3,w>90?.95:.8,(t,off,u,p,e,o)=>{const s=t+off*(1-.35*u);return[w*(.09+Math.min(1,Math.max(0,s))*.82)+Math.sin(u*6.6+t*1.1)*w*.06*u+Math.sin(u*9+p)*w*.02*u,-4+u*(h*(.97-e*.05-o*.03-Math.abs(t-.5)*.06)+4)]});
  return strandCache[id]=`url(${k.toDataURL()})`}
/* Gebogene Strähne für die Knöpfe */
function curl(i){const id="c"+i;if(strandCache[id])return strandCache[id];
  const c=TONES[i][1],k=document.createElement("canvas"),x=k.getContext("2d");k.width=k.height=112;x.fillStyle=`rgb(${c.map(v=>v*.45|0)})`;x.fillRect(0,0,112,112);sd=5;
  hairs(x,c,420,12,8,1.5,(t,off,u,p)=>{const s=(t+off*(1-.3*u))*1.5-.25,v=1-u;return[112*(v*v*v*(s-.15)+3*v*v*u*(s+.35)+3*v*u*u*(s-.35)+u*u*u*(s+.15)),-6+u*124]});
  return strandCache[id]=`url(${k.toDataURL()})`}
const accent=i=>document.documentElement.style.setProperty("--curl",curl(i));
/* Pony: Haarkante unter der Schiene */
function fringe(cv,i){const w=cv.clientWidth,h=cv.clientHeight,q=Math.min(2,devicePixelRatio||1),x=cv.getContext("2d");if(!w)return;cv.width=w*q;cv.height=h*q;x.scale(q,q);sd=11;
  hairs(x,TONES[i][1],w*2.2,8,Math.round(w/17),1,(t,off,u,p,e,o)=>{const a=(t+off*(1-.55*u))*(w+60)-30,f=a/w*4.2+.6;return[a+Math.cos(f)*26*u*u+Math.sin(p)*7*u*u,-3+u*h*(.5+.3*Math.pow(Math.abs(Math.sin(f)),1.4)+e*.12+o*.06)]})}

DB.read();
if(!document.documentElement.classList.contains("admin")){theme(TONES[DB.d.tone][3],TONES[DB.d.tone][4]);accent(DB.d.tone)}
document.documentElement.classList.add("js");
addEventListener("DOMContentLoaded",()=>{const f=$("fringe");if(f){const go=()=>fringe(f,DB.d.tone);go();addEventListener("resize",go)}
  document.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>$("note").textContent=b.dataset.n)});
