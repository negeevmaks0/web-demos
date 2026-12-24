/* Startseite: Das Haar folgt dem Scrollen, die Seite färbt sich mit */
let from=LOOK.tone,to=TONES[from][2],sweep=null,P=0,dirty=true,raf=0;
const look=[...TONES[from][3],...TONES[from][4]]; /* gerade sichtbare Seitenfarben */
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
let cv=$("hair"),HAIR=hairGL(cv);
if(HAIR&&HAIR.broken){const c=cv.cloneNode();cv.replaceWith(c);cv=c;HAIR=null}
const cx=HAIR?null:cv.getContext("2d"),N=26,small=()=>innerWidth<900;
const S=Array.from({length:small()?380:600},()=>({t:rnd(),j:rnd()-.5,k:rnd()-.5,l:rnd(),w:.6+rnd()*1.9,e:rnd()})).sort((a,b)=>a.l*.4+a.e*.6-b.l*.4-b.e*.6);
const cl=v=>v<0?0:v>1?1:v,ramp=(a,b)=>{const v=cl((P-a)/(b-a));return v*v*(3-2*v)};
/* zwei weich verbundene Bézierkurven als Punktliste */
function lock(a,c1,m,c3,c4,z,k){
  const c2=[m[0]+(m[0]-c3[0])*k,m[1]+(m[1]-c3[1])*k],o=new Float32Array(N*2);
  for(let i=0;i<N;i++){let u=i/(N-1)*2,q=u<=1?[a,c1,c2,m]:[m,c3,c4,z];if(u>1)u--;const v=1-u;
    for(let d=0;d<2;d++)o[i*2+d]=v*v*v*q[0][d]+3*v*v*u*q[1][d]+3*v*u*u*q[2][d]+u*u*u*q[3][d]}
  return o}
let W=0,H=0,D=1,CUT=0;
function shape(){
  D=Math.min(devicePixelRatio||1,small()?1.75:2);W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);
  const sm=small();CUT=H*(sm?.38:.6);
  if(HAIR){HAIR.size(W,H,Math.min(devicePixelRatio||1,2),CUT,sm);dirty=true;return}
  for(const s of S){const{t,j,k,e}=s;
    if(sm){const b=H/812*1.55;
      s.A=lock([W*(.62+t*.62),-20],[W*(.54+t*.5)+j*26,70*b],[W*(.72+t*.2)+j*40,(118+t*52)*b],[W*(.52+t*.16)+k*22,(172+t*40)*b],[W*(.34+t*.1),(120+t*56)*b],[W*(.06+e*.2)+j*20,(150+t*46+k*22)*b],.9);
      s.B=lock([W*(.62+t*.62),-20],[W*(.6+t*.44)+j*26,H*.1],[W*(.42+t*.42)+j*30,H*(.23+t*.03)],[W*(.28+t*.4)+k*26,H*(.34+t*.02)],[W*(.44+t*.4)+j*26,H*.44],[W*(.3+t*.44)+k*30,H*(.49+e*.04)],.8);
      s.cx=W*(.57+t*.4)}
    else{
      s.A=lock([W*(.56+t*.5),-20],[W*(.44+t*.42)+j*46,H*.22],[W*(.79+t*.15)+j*60,H*(.46+t*.08)],[W*(.65+t*.17)+k*50,H*(.67+t*.07)],[W*(.72+t*.2)+j*40,H*.84],[W*(.56+t*.27)+k*46,H*(.93+e*.16)],1);
      s.B=s.A;s.cx=W*(.61+t*.29)}
    s.n=N-1;for(let i=1;i<N;i++)if(s.B[i*2+1]>=CUT){const y0=s.B[i*2-1];s.n=i-1+(CUT-y0)/(s.B[i*2+1]-y0);break}
  }
  dirty=true}
const X=new Float32Array(N+1),Y=new Float32Array(N+1);
function trace(a,b,dx,dy){ /* Linie von Punkt a bis b, auch zwischen Punkten */
  const at=(Q,f)=>{const i=Math.min(N-2,f|0);return Q[i]+(Q[i+1]-Q[i])*(f-i)};
  cx.beginPath();cx.moveTo(at(X,a)+dx,at(Y,a)+dy);
  for(let i=Math.floor(a)+1;i<b;i++){const n=Math.min(i+1,b);cx.quadraticCurveTo(X[i]+dx,Y[i]+dy,(X[i]+at(X,n))/2+dx,(Y[i]+at(Y,n))/2+dy)}
  cx.lineTo(at(X,b)+dx,at(Y,b)+dy);cx.stroke()}
/* Welche zwei Farben gerade im Haar sind und wie weit die neue schon ist */
function mix(){
  const dye=ramp(.2,.42);if(dye>0)sweep=null;
  const a=sweep?sweep.o:from,b=sweep?from:to;return[TONES[a][1],TONES[b][1],sweep?sweep.t:dye,a,b]}
function paint(e){ /* Seite färbt sich mit */
  const[,,d,a,b]=mix(),ta=[...TONES[a][3],...TONES[a][4]],tb=[...TONES[b][3],...TONES[b][4]];let far=0;
  for(let i=0;i<6;i++){const g=ta[i]+(tb[i]-ta[i])*d;look[i]+=(g-look[i])*e;far=Math.max(far,Math.abs(g-look[i]));if(far<.5)look[i]=g}
  theme(look.slice(0,3),look.slice(3));
  return far>=.5}
function draw(){
  if(HAIR){const[c0,c1,d]=mix();return HAIR.draw({mo:ramp(.05,.19),snip:cl((P-.52)/.22),care:ramp(.76,.92)*.9,c0,c1,d})}
  cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,H);cx.lineCap="round";cx.lineJoin="round";
  const mo=ramp(.05,.19),snip=cl((P-.52)/.22),care=ramp(.76,.92)*.74,tw=small()?.9:Math.max(1.25,W/960),[c0,c1,d]=mix();
  for(const s of S){
    const br=.55+s.l*.75+Math.sin(s.t*19)*.2*(1-care*.6),hi=s.l>.93?34:0;
    const col=c=>`rgba(${Math.min(255,c[0]*br+hi)|0},${Math.min(255,c[1]*br+hi)|0},${Math.min(255,c[2]*br+hi)|0},.88)`;
    const f=cl((snip*1.75-s.t*.75-s.e*.06)),isCut=f>0,end=isCut?s.n:N-1;
    for(let i=0;i<N;i++){
      let x=s.A[i*2]+(s.B[i*2]-s.A[i*2])*mo,y=s.A[i*2+1]+(s.B[i*2+1]-s.A[i*2+1])*mo;
      if(care){const q=i/s.n;x+=(s.cx+s.j*5-x)*care;y+=(-20+q*(CUT+20)-y)*care}
      X[i]=x;Y[i]=y}
    cx.lineWidth=s.w*tw;
    const b=cl(d*1.25-.12+s.k*.16*(d>0&&d<1?1:0))*(N-1),e=d===0?0:d===1?N-1:b,nxt=c1,cur=c0;
    if(e>0){cx.strokeStyle=col(nxt);trace(0,Math.min(e,end),0,0)}
    if(e<end){cx.strokeStyle=col(cur);trace(e,end,0,0)}
    if(isCut&&f<1){cx.strokeStyle=col(nxt);cx.globalAlpha=small()?cl(1.15-f*4):1;trace(s.n,N-1,s.j*90*f,f*f*H*.95);cx.globalAlpha=1}
    if(care>.05&&s.e>.35){cx.strokeStyle=`rgba(255,255,255,${.2*care*s.l})`;trace(s.n*(.4+s.j*.05),s.n*(.54+s.k*.07),0,0)}
  }}
/* Texte und Haar folgen dem Scrollen */
const scenes=[...document.querySelectorAll(".scene>div")],intro=document.querySelector(".intro"),story=$("story");
const SHOW=[[.2,.25,.43,.48],[.52,.57,.72,.77],[.81,.87,2,3]];
let pin=false;
function setPin(){pin=!calm&&innerHeight>=560;document.documentElement.classList.toggle("pin",pin);if(!pin){P=0;[intro,...scenes].forEach(e=>e.removeAttribute("style"))}}
function place(el,o,y){el.style.opacity=o;el.style.transform=`translateY(${y}px)`;el.style.visibility=o<.02?"hidden":"visible"}
function texts(){const o=1-ramp(.04,.14);place(intro,o,(o-1)*70);
  scenes.forEach((el,i)=>{const[a,b,c,d]=SHOW[i],inn=ramp(a,b),out=ramp(c,d);place(el,inn*(1-out),(1-inn)*60-out*60)})}
const want=()=>pin?cl(-story.getBoundingClientRect().top/(story.offsetHeight-innerHeight)):0;
let last=0;
function step(ts){
  const dt=Math.min(400,last?ts-last:16),ease=calm?1:1-Math.exp(-dt/75);last=ts;
  const w=want(),d=w-P;let more=false;
  if(Math.abs(d)>.0004){P+=d*ease;more=true;dirty=true}else if(d){P=w;dirty=true}
  if(sweep){sweep.t+=calm?1:dt/800;if(sweep.t>=1)sweep=null;more=true;dirty=true}
  if(dirty||more){if(paint(ease))more=true;if(story.getBoundingClientRect().bottom>0)draw();if(pin)texts();dirty=more;bar()}
  raf=more?requestAnimationFrame(step):0;if(!more)last=0}
function kick(){if(!raf)raf=requestAnimationFrame(step)}
/* Preise kommen aus dem Stand des Servers. Die Szenen suchen Leistungen über den Schlüssel aus firma.toml.
   Fehlt eine Leistung, bleibt der Satz ohne Preis. */
let ST=null;
const svc=k=>ST&&ST.services.find(s=>s.key===k),cost=s=>K.price(s).replace(/^a/,"A"),
  cheap=(...k)=>{const l=k.map(svc).filter(s=>s&&s.price_type!=="anfrage").sort((a,b)=>a.price-b.price)[0];return l?` Ab\u00a0${K.euro(l.price)}.`:""};
const shown=()=>pin?to:from;
function sync(){
  const i=shown(),T=TONES[i];$("tname").textContent=TONES[from][0];
  $("ftext").textContent=`Von ${TONES[from][0]} zu ${TONES[to][0]}: Wir beraten Sie und färben vom Ansatz bis in die Spitzen.${cheap("ansatz","farbe")}`;
  $("cname").textContent=T[0];const d=svc("farbe");$("ctext").textContent=T[5]+(d?` ${d.name} ${K.price(d)}, dauert ${K.dur(d.min)}`:"");$("cgo").textContent=`${T[0]} buchen`;$("cgo").href=d?`termin.html?l=${d.id}&f.ton=${T[0]}`:"termin.html";accent(P>.42?to:from);
  [...$("sw").children].forEach((b,j)=>b.setAttribute("aria-pressed",from===j));
  [...$("locks").children].forEach((b,j)=>b.setAttribute("aria-pressed",i===j));dirty=true;kick()}
function tone(i){LOOK.tone=i;if(i===from)return;sweep={o:from,t:0};from=i;to=TONES[i][2];sync()}
function card(i){if(pin){LOOK.tone=i;to=i;if(from===i)from=TONES[i][2];$("locks").classList.add("set");sync()}else{$("locks").classList.add("set");tone(i)}}
TONES.forEach(([n,c],i)=>{
  const make=(box,w,h,k,fn)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",n);b.style.setProperty("--lock",strand(i,w,h,k));b.onclick=()=>fn(i);$(box).append(b);return b};
  make("sw",64,110,260,tone);
  const b=make("locks",small()?64:200,small()?400:500,small()?300:700,card);b.style.setProperty("--o",[5,0,9,3,11,6][i]+"%");b.style.setProperty("--d",i*.07+"s")});
setPin();shape();sync();
addEventListener("scroll",kick,{passive:true});addEventListener("resize",()=>{setPin();sync();bar()});
new ResizeObserver(()=>{shape();P=want();draw();cv.classList.add("da");if(pin)texts()}).observe(cv);

/* Der Knopf unten gehört ans Ende der Seite: in der klebenden Bühne läge er unter den nächsten Abschnitten */
const float=document.querySelector(".k-float");let acc=-1;if(float)document.body.append(float);

/* Am Handy ist immer ein Weg zum Termin sichtbar */
function bar(){
  const now=P>.42?to:from;if(now!==acc){acc=now;accent(now)}
  const m=$("go").getBoundingClientRect(),gone=m.bottom<0||getComputedStyle(intro).visibility==="hidden"||pin&&+intro.style.opacity<.3,c=$("cgo").getBoundingClientRect();
  document.body.classList.toggle("s-bar",gone&&!(c.top<innerHeight&&c.bottom>0))}
addEventListener("scroll",bar,{passive:true});

/* Nächste freie Zeiten und Preise */
const say=()=>{const k=svc("pflege");
  $("stext").textContent="Kurz oder lang, immer mit Waschen und Styling."+cheap("schnitt-lang","schnitt-kurz");
  $("ptext").textContent="Eine Kur für glattes, glänzendes Haar."+(k?` ${cost(k)}, dauert ${K.dur(k.min)}`:"")};
async function prices(){
  const el=K.el;$("next").replaceChildren(K.skeleton(3));$("plist").replaceChildren(el("li",{},K.skeleton(3)));say();
  try{ST=await K.load()}catch(e){$("plist").replaceChildren();return K.loadError($("next"),e,prices)}
  say();sync();const first=ST.services[0];
  if(!first){$("plist").replaceChildren();return $("next").replaceChildren(el("p",{},"Zurzeit kann online nichts gebucht werden."))}
  const t=K.date(ST.today);t.setDate(t.getDate()+1);const next=K.key(t);
  const free=ST.days.map(d=>[d.date,K.slots(d,[first.id])]).filter(x=>x[1].length).slice(0,3);
  $("next").replaceChildren(...free.map(([k,sl])=>{
    const step=Math.max(1,Math.floor(sl.length/4)),some=sl.filter((_,i)=>i%step===0).slice(0,4);
    return el("div",{},el("h3",{},(k===ST.today?"Heute, ":k===next?"Morgen, ":"")+K.long(k)),el("div",{class:"k-chips"},some.map(m=>el("a",{href:`termin.html?l=${first.id}&d=${k}&t=${m}`},K.hm(m)))))}));
  if(!free.length)$("next").replaceChildren(el("p",{},"In den nächsten Wochen ist online nichts frei. ",K.mailUs("Schreiben Sie uns"),"."));
  $("plist").replaceChildren(...ST.services.slice(0,4).map(x=>el("li",{},el("span",{},x.name),el("span",{},K.price(x)))))}
prices();

/* Die Strähnen fallen herab, wenn die Farbkarte ins Bild kommt */
if(calm||!("IntersectionObserver"in window))$("locks").classList.add("in","set");
else{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();$("locks").classList.add("in");setTimeout(()=>$("locks").classList.add("set"),1500)}},{threshold:.25});io.observe($("locks"))}
