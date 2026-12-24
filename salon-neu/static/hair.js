/* Haar auf der Grafikkarte: feine Haare, zu Strähnen gebündelt, mit Glanz nach Kajiya-Kay.
   Gibt null zurück, wenn der Browser kein WebGL2 kann. Dann zeichnet home.js die einfache Fassung. */
function hairGL(cv){
  const gl=cv.getContext("webgl2",{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl)return null;
  const SEG=44,VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 a0; /* t der Strähne, j, k, e */
layout(location=1) in vec4 a1; /* Helligkeit, Abstand zur Strähnenmitte, Ende beim Schnitt, Breite */
layout(location=2) in vec4 a2; /* Phase, Tiefe, abstehend, eigener Zufall */
uniform vec2 R;uniform float mo,care,snip,cut,sm,b,tw,falling,D;
out float vS,vU,vY,vF,vA,vW;out vec3 vT;out vec4 vI;
vec2 bz(vec2 a,vec2 c1,vec2 m,vec2 c3,vec2 c4,vec2 z,float q,float u){
  vec2 c2=m+(m-c3)*q;u*=2.;vec2 p0=a,p1=c1,p2=c2,p3=m;if(u>1.){u-=1.;p0=m;p1=c3;p2=c4;p3=z;}
  float v=1.-u;return v*v*v*p0+3.*v*v*u*p1+3.*v*u*u*p2+u*u*u*p3;}
vec2 pos(float u,out float y0){
  float j=a0.y,k=a0.z,e=a0.w,t=a0.x+a1.y*mix(1.,.42,smoothstep(.05,.95,u)),W=R.x,H=R.y;vec2 p;
  if(sm>.5){
    vec2 A=bz(vec2(W*(.62+t*.62),-20.),vec2(W*(.54+t*.5)+j*26.,70.*b),vec2(W*(.72+t*.2)+j*40.,(118.+t*52.)*b),vec2(W*(.52+t*.16)+k*22.,(172.+t*40.)*b),vec2(W*(.34+t*.1),(120.+t*56.)*b),vec2(W*(.06+e*.2)+j*20.,(150.+t*46.+k*22.)*b),.9,u);
    vec2 B=bz(vec2(W*(.68+t*.56),-20.),vec2(W*(.66+t*.4)+j*26.,H*.1),vec2(W*(.42+t*.42)+j*30.,H*(.23+t*.03)),vec2(W*(.28+t*.4)+k*26.,H*(.34+t*.02)),vec2(W*(.44+t*.4)+j*26.,H*.44),vec2(W*(.3+t*.44)+k*30.,H*(.49+e*.04)),.8,u);
    p=mix(A,B,mo);
  }else p=bz(vec2(W*(.56+t*.5),-20.),vec2(W*(.44+t*.42)+j*46.,H*.22),vec2(W*(.79+t*.15)+j*60.,H*(.46+t*.08)),vec2(W*(.65+t*.17)+k*50.,H*(.67+t*.07)),vec2(W*(.72+t*.2)+j*40.,H*.84),vec2(W*(.56+t*.27)+k*46.,H*(.93+e*.16)),1.,u);
  float am=(sm>.5?2.6:5.5)*tw*(.4+u);
  p.x+=(sin(u*8.+a2.x)*am+sin(u*17.+a2.x*2.3+a2.w*2.)*am*.22+a2.z*sin(u*5.+a2.w*9.)*am*4.*u)*(1.-care*.93);
  y0=p.y;
  float tc=a0.x+a1.y;vec2 s=vec2(sm>.5?W*(.61+tc*.37):W*(.61+tc*.29),-20.+u/a1.z*(cut+20.));s.x+=a2.w*3.+a2.z*8.*u;
  return mix(p,s,care);}
void main(){
  float u=float(gl_VertexID>>1)/${SEG}.,side=float(gl_VertexID&1)*2.-1.,y0,yy;
  vec2 p=pos(u,y0),q=pos(u+.012,yy)-pos(u-.012,yy),T=normalize(q+vec2(0.,1e-4));
  float f=clamp(snip*1.75-a0.x*.75-a0.w*.06,0.,1.);
  if(falling>.5){p+=vec2(a0.y*90.*f,f*f*R.y*.95);vA=(f>0.&&f<1.)?(sm>.5?clamp(1.15-f*4.,0.,1.):1.):0.;}else vA=1.;
  float w=a1.w*tw*mix(1.,.35,smoothstep(.78,1.,u)*(f>0.?0.:1.)),hw=w*.5+.6/D;
  p+=vec2(-T.y,T.x)*side*hw;
  vS=side*hw;vW=w*.5;vU=u;vY=y0;vF=f;vI=vec4(a1.x,a2.y,a2.w,a1.y);
  float tz=.72*cos(u*mix(10.5,7.5,care)+a2.x*mix(.35,.12,care)+a0.x*1.3+1.9);vT=vec3(T*sqrt(1.-tz*tz),tz);
  gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`,
  FS=`#version 300 es
precision highp float;
in float vS,vU,vY,vF,vA,vW;in vec3 vT;in vec4 vI;
uniform vec3 c0,c1;uniform float dye,cut,falling,D,care;out vec4 o;
void main(){
  if(vF>0.&&falling<.5&&vY>cut+vI.z*3.)discard;
  if(falling>.5&&(vY<cut||vA<=0.))discard;
  float bb=dye*1.25-.12+vI.z*.1,m=dye<=0.?0.:dye>=1.?1.:1.-smoothstep(bb-.03,bb+.03,vU);
  vec3 c=mix(c0,c1,m);c*=c; /* linear rechnen */
  vec3 T=normalize(vT),L=normalize(vec3(-.35,-.6,.72)),Hh=normalize(vec3(-.18,-.34,.92));
  float dl=dot(T,L),dif=sqrt(max(0.,1.-dl*dl)),sh=(vI.z)*.16+(vI.x-.5)*.1;
  float h1=dot(T,Hh)+.06+sh,h2=dot(T,Hh)-.1+sh*1.4,s1=pow(max(0.,1.-h1*h1),70.),s2=pow(max(0.,1.-h2*h2),14.);
  float occ=mix(.16,1.,vI.y)*mix(.45,1.,smoothstep(0.,.16,vU)),lum=dot(c,vec3(.3,.6,.1));
  vec3 col=c*(.3+1.05*dif*dif)*(.55+vI.x*.8)*occ;
  col+=c*s2*1.35*occ*(.5+vI.x*.7);
  col+=mix(c,vec3(1.,.95,.88),.55)*s1*(.1+.34*sqrt(lum))*(.35+vI.x)*occ*occ*(1.+care*.5);
  float a=clamp((vW+.6/D-abs(vS))*D*.9,0.,1.)*vA*mix(.92,.75,vI.x*.4);
  o=vec4(sqrt(col/(1.+col*.25)),1.)*a;}`;
  let P,U={},n=0,S=[],vb;
  function init(){
    const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));
    gl.useProgram(P);U={};["R","mo","care","snip","cut","sm","b","tw","falling","D","c0","c1","dye"].forEach(k=>U[k]=gl.getUniformLocation(P,k));
    vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
  /* Strähnen von hinten nach vorn: dunkle Unterlage, Bündel, einzelne abstehende Haare */
  function grow(sm){
    let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647,g=()=>(r()+r()+r())/1.5-1;S=[];
    const add=(ct,off,cj,ck,ce,z,w,ph,fly)=>S.push([ct,cj+(r()-.5)*.14,ck+(r()-.5)*.14,Math.min(1,Math.max(0,ce+(r()-.5)*.35)),r(),off,1,w,ph+(r()-.5)*.35,z,fly,r()-.5]);
    const base=sm?500:1100,locks=sm?58:104,per=sm?34:56;
    for(let i=0;i<base;i++)add(r(),(r()-.5)*.03,(r()-.5)*.7,(r()-.5)*.7,r(),.1+r()*.12,1.5+r()*1.2,r()*6,0);
    const C=Array.from({length:locks},(_,i)=>({t:(i+.5+(r()-.5)*1.4)/locks,z:r(),j:r()-.5,k:r()-.5,e:r(),p:r()*6.28,h:.016+r()*.026})).sort((a,b)=>a.z-b.z);
    for(const c of C)for(let i=0;i<per;i++){const q=g();add(c.t,q*c.h,c.j,c.k,c.e,(.3+c.z*.7)*(1-.62*q*q),.55+r()*.75,c.p,0)}
    for(let i=0;i<(sm?46:90);i++)add(r()*1.04-.02,(r()-.5)*.05,(r()-.5)*1.2,(r()-.5)*1.2,r(),.8,.5+r()*.3,r()*6,(r()-.5)*2);
    n=S.length}
  let W=1,H=1,D=1,CUT=1,sm=false,grown=null;
  const api={
    size(w,h,d,c,s){W=w;H=h;CUT=c;sm=s;D=Math.min(d,Math.sqrt(5.2e6/(w*h)));cv.width=Math.round(w*D);cv.height=Math.round(h*D);
      if(grown!==s){grow(s);grown=s}
      /* wo jedes Haar die Schnittlinie trifft */
      const bz=(q,k,u)=>{const c2=q[2]+(q[2]-q[3])*k;u*=2;const p=u<=1?[q[0],q[1],c2,q[2]]:[q[2],q[3],q[4],q[5]];if(u>1)u--;const v=1-u;return v*v*v*p[0]+3*v*v*u*p[1]+3*v*u*u*p[2]+u*u*u*p[3]};
      for(const x of S){const t=x[0]+x[5]*.7,e=x[3],q=s?[-20,H*.1,H*(.23+t*.03),H*(.34+t*.02),H*.44,H*(.49+e*.04)]:[-20,H*.22,H*(.46+t*.08),H*(.67+t*.07),H*.84,H*(.93+e*.16)];let a=0,b=1;for(let i=0;i<12;i++){const m=(a+b)/2;bz(q,s?.8:1,m)<CUT?a=m:b=m}x[6]=a}
      gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S.flat()),gl.STATIC_DRAW);gl.viewport(0,0,cv.width,cv.height)},
    draw(v){
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.R,W,H);const f={mo:v.mo,care:v.care,snip:v.snip,cut:CUT,sm:sm?1:0,b:H/812*1.55,tw:sm?1:Math.max(1.15,W/1250),D,dye:v.d,falling:0};for(const k in f)gl.uniform1f(U[k],f[k]);
      gl.uniform3fv(U.c0,v.c0.map(x=>x/255));gl.uniform3fv(U.c1,v.c1.map(x=>x/255));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,SEG*2+2,n);
      if(v.snip>0&&v.snip<1){gl.uniform1f(U.falling,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,SEG*2+2,n)}}};
  try{init()}catch(e){console.error(e);return{broken:true}}
  cv.addEventListener("webglcontextlost",e=>e.preventDefault());
  cv.addEventListener("webglcontextrestored",()=>{init();api.size(W,H,D,CUT,sm);dispatchEvent(new Event("resize"))});
  return api}
