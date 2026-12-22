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
/* Eine Strähne als Bild */
const strandCache={};
function strand(i,w,h,n){const id=[i,w,h,n].join();if(strandCache[id])return strandCache[id];
  const c=TONES[i][1],k=document.createElement("canvas"),x=k.getContext("2d");k.width=w*2;k.height=h*2;x.scale(2,2);x.lineCap="round";
  for(let q=0;q<n;q++){const t=(q*.618)%1,l=rnd(),br=.55+l*.75+Math.sin(t*17)*.18,hi=l>.93?34:0,a=w*(.07+t*.86),z=w*.07,ph=t*1.6,e=h*(.985-rnd()*.05-Math.abs(t-.5)*.05);
    x.strokeStyle=`rgb(${c.map(v=>Math.min(255,v*br+hi)|0)})`;x.lineWidth=.7+rnd()*1.7;x.beginPath();x.moveTo(a,-4);
    for(let y=0;y<=e;y+=6)x.lineTo(a+Math.sin(y/h*7+ph)*z*(y/h)+(rnd()-.5)*.25,y);x.stroke()}
  return strandCache[id]=`url(${k.toDataURL()})`}
/* Gebogene Strähne für die Knöpfe */
function curl(i){const id="c"+i;if(strandCache[id])return strandCache[id];
  const c=TONES[i][1],k=document.createElement("canvas"),x=k.getContext("2d");k.width=k.height=96;x.fillStyle=`rgb(${c.map(v=>v*.7|0)})`;x.fillRect(0,0,96,96);
  for(let q=0;q<60;q++){const t=q/60,l=rnd(),br=.6+l*.8;x.strokeStyle=`rgb(${c.map(v=>Math.min(255,v*br+(l>.88?44:0))|0)})`;x.lineWidth=1+rnd()*2.4;x.beginPath();x.moveTo(-10+t*70,-6);x.bezierCurveTo(t*90+20,30,t*60-20,60,t*90+16,102);x.stroke()}
  return strandCache[id]=`url(${k.toDataURL()})`}
const accent=i=>document.documentElement.style.setProperty("--curl",curl(i));
/* Pony: Haarkante unter der Schiene */
function fringe(cv,i){const w=cv.clientWidth,h=cv.clientHeight,q=Math.min(2,devicePixelRatio||1),x=cv.getContext("2d"),c=TONES[i][1];if(!w)return;cv.width=w*q;cv.height=h*q;x.scale(q,q);x.lineCap="round";sd=11;
  const n=Math.round(w/1.5);for(let j=0;j<n;j++){const t=rnd(),l=rnd(),a=t*(w+60)-30,u=a/w,e=h*(.42+.34*Math.pow(Math.abs(Math.sin(u*4.2+.6)),1.4)+rnd()*.16),br=.55+l*.75+Math.sin(t*60)*.16,hi=l>.93?34:0,s=(18+rnd()*10)*Math.cos(u*4.2+.6);
    x.strokeStyle=`rgb(${c.map(v=>Math.min(255,v*br+hi)|0)})`;x.lineWidth=.9+rnd()*1.9;x.beginPath();x.moveTo(a,-4);x.quadraticCurveTo(a-s*.2,e*.6,a+s,e);x.stroke()}}

DB.read();
if(!document.documentElement.classList.contains("admin")){theme(TONES[DB.d.tone][3],TONES[DB.d.tone][4]);accent(DB.d.tone)}
document.documentElement.classList.add("js");
addEventListener("DOMContentLoaded",()=>{const f=$("fringe");if(f){const go=()=>fringe(f,DB.d.tone);go();addEventListener("resize",go)}
  document.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>$("note").textContent=b.dataset.n)});
