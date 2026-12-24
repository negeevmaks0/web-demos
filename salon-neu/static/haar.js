/* Haarton: färbt jede Seite, zeichnet Strähnen, Knopflocken und den Pony unter dem Kopf. Text und Daten kommen aus kern/core.js. */
const $=id=>document.getElementById(id);
/* Name, Haarfarbe, Partner in der Geschichte, Grund, Schrift, Text */
const TONES=[["Kupfer",[176,84,38],1,[240,174,130],[53,17,10],"Warm und leuchtend. Passt gut zu heller Haut."],
["Kirschrot",[128,24,42],4,[240,160,166],[54,6,16],"Kräftig und kühl. Passt gut zu dunklen Augen."],
["Kastanie",[98,52,32],0,[216,171,138],[42,16,9],"Warmes Braun. Der Ansatz fällt kaum auf."],
["Espresso",[48,33,28],5,[197,173,160],[31,19,16],"Tiefes Braun, fast schwarz. Glänzt besonders stark."],
["Honigblond",[196,136,58],2,[246,214,132],[58,34,2],"Warmes Blond. Macht das Gesicht weich."],
["Aschblond",[150,138,116],3,[205,213,212],[26,36,38],"Kühles Blond ohne Gelbstich."]];
/* Nur ein angetippter Ton wird gemerkt, bis der Tab zu ist */
const LOOK={get tone(){try{return Math.min(5,Math.max(0,+sessionStorage.getItem("haarton")|0))}catch{return 0}},set tone(v){try{sessionStorage.setItem("haarton",v)}catch{}}};
/* Der Haarton färbt jede Seite */
const mixc=(x,y,t)=>`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t))})`;
function theme(g,k){const st=document.documentElement.style;
  st.setProperty("--g",mixc(g,g,0));st.setProperty("--ink",mixc(k,k,0));st.setProperty("--soft",mixc(k,g,.18));st.setProperty("--line",mixc(g,k,.16));st.setProperty("--panel",mixc(g,[255,255,255],.8));st.setProperty("--chip",mixc(g,[255,255,255],.5));st.setProperty("--k-film",k.map(Math.round).join(" "))}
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


const wear=i=>{theme(TONES[i][3],TONES[i][4]);accent(i)};
/* Neu geladene Startseite beginnt im Ton des Startbilds, sonst springt die Farbe */
if($("hair")&&performance.getEntriesByType("navigation")[0]?.type==="reload")LOOK.tone=0;
wear(LOOK.tone);
document.addEventListener("DOMContentLoaded",()=>{
  const head=document.querySelector(".k-head");
  if(!head||$("hair")||document.querySelector(".k-film-kopf"))return;
  const rail=K.el("div",{class:"rail"}),f=K.el("canvas",{id:"fringe","aria-hidden":"true"});head.after(rail,f);
  const go=()=>fringe(f,LOOK.tone);go();addEventListener("resize",go);
  /* Terminseite: der Ton aus der Adresse oder der Auswahl färbt mit */
  const set=n=>{const i=TONES.findIndex(t=>t[0]===n);if(i>=0){LOOK.tone=i;wear(i);go()}};
  set(new URLSearchParams(location.search).get("f.ton"));
  document.addEventListener("change",e=>{if(e.target.matches(".k-extras select"))set(e.target.value)})});
