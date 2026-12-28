/* Putzwand mit Fensterlicht, das mit der Uhrzeit wandert, davor eine Tischplatte. Ein Schattenprogramm (WebGL2), Einheit Zentimeter.
   Auf dem Tisch: Vase mit Zweig, dazu Tasse, Schüssel, Kuchen oder Glas und Kerze. Was dort steht, wirft Schatten auf die Wand. */
function wand(cv) {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) return null;
  const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 gr; uniform vec3 bl; uniform float uhr, nacht, zeit; uniform vec4 da; uniform float kabel;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
float st(float a,float b,float x){ return smoothstep(a,b,x); }
float kasten(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
/* Radien der gedrehten Körper über der Höhe */
float vase(float y){ if(y<0.||y>21.) return -1.; float t=y/21.; return 3.6+3.9*sin(pow(t,.72)*3.14159)*(1.-.25*t)-1.4*st(.72,.92,t)+1.0*st(.93,1.,t); }
float tasse(float y){ if(y<0.||y>8.6) return -1.; if(y<1.2) return 4.+4.2*st(0.,1.1,y); if(y<2.) return 2.6; return 3.1+1.8*sqrt((y-2.)/6.6); }
float schale(float y){ if(y<0.||y>8.) return -1.; if(y<1.1) return 3.6; return 3.6+6.6*pow((y-1.1)/6.9,.48); }
float kuchen(float y){ if(y<0.||y>17.4) return -1.; if(y<1.) return 5.6-1.*y; if(y<7.6) return 1.3+.9*st(5.,7.6,y)+1.6*(1.-st(1.,2.6,y)); if(y<8.8) return 13.4; return 10.8-.35*st(16.6,17.4,y)*2.; }
float glas(float y){ if(y<0.||y>21.) return -1.; if(y<.7) return 3.8; if(y<9.) return .42+.5*(1.-st(.7,2.,y))+.9*st(8.,9.,y); float t=(y-9.)/12.; return .9+3.9*pow(sin(min(t*1.9+.12,2.05)),.8); }
float kerze(float y){ if(y<0.||y>15.) return -1.; if(y<1.2) return 4.6; return 1.25; }
float k(vec2 p,float r,float w){ return r<0.?0.:1.-st(-w,w,abs(p.x)-r); }
/* Zweig: Stiel und Blätter als Ellipsen. Rückgabe: Deckung und Schattierung */
vec2 zweig(vec2 p,float w){ float s=0.,l=0.; for(int z=0;z<3;z++){ float f=float(z)-1.; vec2 a=vec2(f*.8,19.5); float len=21.+4.*f*f*(-.6)+f*3.; vec2 r=normalize(vec2(f*.46+.10,1.)); vec2 q=p-a; float t=clamp(dot(q,r),0.,len); vec2 m=vec2(-r.y,r.x); float bieg=.022*t*t*(f*.55+.12)+.35*sin(zeit*.5+f*2.)*t/len; float qx=dot(q,m)+bieg; s=max(s,(1.-st(.16,.16+w,abs(qx)))*step(0.,dot(q,r))*step(dot(q,r),len));
    for(int b=0;b<8;b++){ float tb=4.+float(b)*2.45; if(tb>len+.5) break; float se=mod(float(b)+f+4.,2.)*2.-1.; vec2 e=vec2(qx+0.,dot(q,r)-tb); float wi=.72*se+.12*sin(float(b)*3.+f); vec2 d=vec2(cos(wi),sin(wi)); e=vec2(dot(e,vec2(cos(wi),-sin(wi))),dot(e,vec2(sin(wi),cos(wi)))); e.y-=2.5; float ld=length(e/vec2(.95,2.6)); float li=1.-st(1.-w*.5,1.+w*.5,ld); if(li>s*.99){ l=mix(l,.45+.35*h1(vec2(float(b),f))+.18*step(0.,e.x),li); } s=max(s,li); } } return vec2(s,l); }
float schattenriss(vec2 p,float w){ float s=k(p+vec2(-4.,0.),vase(p.y),w); s=max(s,zweig(p+vec2(-4.,0.),w).x); vec2 q=p+vec2(19.,0.); s=max(s,da.x*k(q,tasse(q.y),w)); s=max(s,da.y*k(q,schale(q.y),w)); s=max(s,da.z*k(q,kuchen(q.y),w)); s=max(s,da.w*.75*k(q+vec2(-3.,0.),glas(q.y),w)); s=max(s,da.w*k(q+vec2(8.,0.),kerze(q.y),w)); return s; }
vec3 rund(float x,float r,vec3 al,vec3 sonne,float hell,vec3 um){ float n=clamp(x/max(r,.01),-1.,1.); float z=sqrt(1.-n*n); float d=max(dot(vec3(n,0.,z),normalize(vec3(sonne.x,0.,.75))),0.); return al*(um*(.62+.38*z)+vec3(1.,.93,.82)*d*hell); }
void main(){
  vec2 p=(gl_FragCoord.xy-bl.yz)/bl.x; float px=1./bl.x; float weich=px*.8;
  /* Sonne: morgens flach von links, mittags steil, abends flach von rechts und golden */
  float t=clamp((uhr-8.)/11.,0.,1.); float hoehe=sin(3.14159*(t*.86+.09)); vec2 so=normalize(vec2(mix(-1.,1.,t),.35+hoehe)); vec3 gold=mix(vec3(1.,.95,.86),vec3(1.,.70,.42),st(.70,1.,t)); gold=mix(gold,vec3(1.,.88,.72),1.-st(0.,.2,t)); float kraft=(1.-nacht)*(1.-.25*st(.85,1.,t));
  vec3 um=mix(vec3(.80,.78,.80),vec3(.20,.15,.17),nacht);
  /* Putz: gestrichene Wand mit leichten Kellenzügen */
  float pz=fb(p*vec2(.055,.075)+3.), fe=fb(p*vec2(.42,.6)); vec3 wd=vec3(.945,.655,.535)*(.90+.15*pz+.07*fe); float rel=(fb(p*.9)-fb(p*.9+so*.35))*.55; 
  vec3 c=wd*um*1.06;
  /* Fensterlicht auf der Wand: schräg verzogenes Fenster mit Sprossen */
  float sx=-so.x*46.; vec2 f=p-vec2(-6.+sx,40.-14.*hoehe+8.*(1.-hoehe)); f.x+=f.y*so.x*.62; f/=vec2(27.,30.+8.*hoehe); float sf=.028+.02*abs(so.x); vec2 g=abs(f);
  float fen=(1.-st(1.-sf,1.+sf,g.x))*(1.-st(1.-sf,1.+sf,g.y)); fen*=st(.035-sf*.4,.035+sf,abs(f.x)); fen*=st(.03-sf*.4,.03+sf,abs(f.y-.36)); fen*=.86+.14*st(.3,.7,fb(p*.045+vec2(zeit*.02,0.)));
  vec2 ver=vec2(-so.x*15.,-so.y*9.); float sch=schattenriss(p-ver,1.3+.3*abs(so.x)); float licht=fen*(1.-.90*sch)*kraft;
  c+=wd*gold*licht*(.52+rel); c*=1.-(1.-nacht)*.16*schattenriss(p-vec2(-2.,-1.5),4.5)*(1.-fen);
  /* Abend: Lampe über dem Tisch */
  vec2 lp=p-vec2(-7.,64.); float lk=st(0.,60.,-lp.y+8.); float ke=exp(-pow(lp.x/(9.+max(-lp.y,0.)*.46),2.)*1.3)*exp(-max(-lp.y,0.)*.012)*st(3.,-3.,lp.y); vec3 lw=vec3(1.,.66,.36);
  float fl=.96+.04*sin(zeit*7.)*sin(zeit*4.3); float kz=da.w*exp(-dot(p-vec2(-27.,18.),p-vec2(-27.,18.))*.0042)*fl; c+=nacht*wd*lw*(ke*.82*(1.-.55*schattenriss(p-vec2(1.5,-3.),3.2))+kz*.42);
  /* Tisch */
  float tief=-p.y; if(tief>0.){ float mas=fb(vec2(p.x*.05,p.y*.9)+9.); float ma=sin(p.y*2.2+fb(vec2(p.x*.03,p.y*.5))*14.); vec3 ho=mix(vec3(.36,.13,.10),vec3(.50,.20,.14),mas)*(.93+.07*ma); vec3 tc=ho*um*1.15; float kan=1.-st(3.2,3.6,tief);
    vec2 tl=p+vec2(0.,0.); float glanz=kraft*(1.-st(1.,1.3,abs((p.x-sx*.35+tief*so.x*2.)/30.)))*.75; tc+=ho*gold*glanz; tc+=nacht*ho*lw*(exp(-pow((p.x+7.)/34.,2.))*1.2+da.w*exp(-pow((p.x+27.)/12.,2.))*.6*fl);
    float ks=0.; ks=max(ks,1.-st(0.,9.,abs(p.x-4.)-2.)); ks=max(ks,(1.-st(0.,9.,abs(p.x+19.)-4.))); tc*=1.-.45*ks*(1.-st(0.,2.6,tief)); vec3 vorn=tc*.62; vorn*=1.-.35*st(3.4,9.,tief); c=mix(vorn,tc,kan); c+=ho*.25*(1.-nacht*.6)*exp(-pow((tief-3.35)*4.,2.)); }
  else {
    float hell=.62*kraft*.9+.0; vec3 sv=vec3(so.x,0.,1.); vec3 ua=um+nacht*lw*.62; vec3 wi=nacht>.5?vec3(-.25,0.,1.):sv; 
    vec2 v=p-vec2(4.,0.); vec2 zw=zweig(v,weich*1.6); if(zw.x>0.){ vec3 bg=mix(vec3(.20,.27,.17),vec3(.52,.58,.38),zw.y); c=mix(c,bg*(ua+gold*kraft*.42),zw.x); }
    float r=vase(v.y); float m=k(v,r,weich); if(m>0.){ vec3 al=vec3(.93,.90,.85)*(.93+.09*fb(v*vec2(.25,1.6)))*(1.-.05*step(.62,h1(floor(v*2.4)))); vec3 q=rund(v.x,r,al,wi,hell,ua); q*=1.-.35*(1.-st(0.,3.,v.y)); q*=1.-.4*st(19.6,21.,v.y)*step(abs(v.x),r-.7)*.6; c=mix(c,q,m); }
    vec2 q=p+vec2(19.,0.);
    if(da.x>0.){ vec2 hk=q-vec2(5.3,5.4); float he=abs(length(hk*vec2(1.,.86))-2.)-.42; c=mix(c,vec3(.86,.85,.82)*(ua+gold*hell*.5),(1.-st(-weich,weich,he))*da.x); r=tasse(q.y); m=k(q,r,weich)*da.x; vec3 al=q.y<1.2?vec3(.88,.86,.83):mix(vec3(.95,.93,.90),vec3(.42,.09,.13),st(5.4,5.5,q.y)*(1.-st(6.5,6.6,q.y))); vec3 e=rund(q.x,r,al,wi,hell,ua); e*=1.-.3*st(1.2,1.4,q.y)*(1.-st(1.6,2.6,q.y)); c=mix(c,e,m); vec2 dq=q-vec2(0.,13.); float dam=fb(vec2(dq.x*.35+sin(dq.y*.4-zeit*.8),dq.y*.16-zeit*.35))*exp(-dq.x*dq.x*.10)*st(-4.,0.,dq.y)*(1.-st(4.,13.,dq.y)); c+=vec3(1.,.96,.9)*dam*.20*da.x; }
    if(da.y>0.){ vec2 bro=q-vec2(-13.,2.3); float bk=length(bro/vec2(5.4,3.)); float bm=(1.-st(1.-weich*.3,1.+weich*.3,bk))*step(0.,q.y)*da.y; c=mix(c,mix(vec3(.80,.52,.27),vec3(.55,.28,.12),st(.4,1.,bk)+.3*fb(bro*1.3))*(ua+gold*hell*.7),bm); r=schale(q.y); m=k(q,r,weich)*da.y; vec3 al=mix(vec3(.28,.38,.42),vec3(.20,.29,.34),fb(q*vec2(.3,1.4))); al=mix(al,vec3(.78,.70,.60),1.-st(1.2,2.4,q.y+.5*fb(q))); al=mix(al,vec3(.62,.60,.55),st(7.5,7.7,q.y)); c=mix(c,rund(q.x,r,al,wi,hell*1.1,ua),m); vec2 lf=q-vec2(6.5,10.6); lf=mat2(.80,.60,-.60,.80)*lf; float lo=1.-st(-weich,weich,kasten(lf,vec2(6.8,.30),.3)); c=mix(c,vec3(.75,.72,.68)*(ua+gold*hell),lo*da.y*step(7.9,q.y)); }
    if(da.z>0.){ r=kuchen(q.y); m=k(q,r,weich)*da.z; vec3 al=vec3(.90,.89,.86); float glz=0.; if(q.y>8.8){ float y=q.y-8.8; al=mix(vec3(.93,.80,.55),vec3(.97,.92,.80),st(1.6,1.9,y)); al=mix(al,vec3(.62,.32,.14),1.-st(1.1,1.5,y+.3*fb(q*2.))); al*=.94+.10*fb(q*2.4); al=mix(al,vec3(.70,.36,.13),st(7.3,8.2,y+.5*fb(q*vec2(.7,2.)))); } vec3 e=rund(q.x,r,al,wi,hell,ua); e*=1.-.35*st(7.6,6.2,q.y)*step(2.,q.y)*0.-.0; if(q.y<7.6) e*=.72; float keil=step(8.8,q.y)*(1.-st(-weich,weich,abs(q.x-3.4)-.12)); e*=1.-.5*keil; c=mix(c,e,m); for(int b=0;b<5;b++){ vec2 be=q-vec2(-6.+float(b)*2.9,17.9+.3*sin(float(b)*4.)); float bd=length(be)-1.05; float bb=(1.-st(-weich,weich,bd))*da.z; c=mix(c,rund(be.x,1.05,vec3(.62,.07,.12),wi,hell*1.2,ua)+.35*exp(-dot(be-vec2(so.x*.4,.45),be-vec2(so.x*.4,.45))*14.),bb); } }
    if(da.w>0.){ vec2 u=q-vec2(3.,0.); r=glas(u.y); m=k(u,r,weich)*da.w; float n=abs(u.x)/max(r,.01); vec3 gc=c*mix(.96,.55,st(.80,1.,n))+vec3(1.,.8,.55)*(.10+.5*exp(-pow((u.x/max(r,.01)+.62)*9.,2.))*st(9.,12.,u.y)*(1.-st(18.,20.5,u.y))); float wn=st(9.6,9.8,u.y)*(1.-st(14.6-weich,14.6+weich,u.y)); vec3 we=vec3(.42,.03,.09)*(.55+1.5*exp(-pow((u.x/max(r,.01)-.45)*2.4,2.)))*(ua*1.2); gc=mix(gc,we,wn*st(1.,.9,n)*.94); c=mix(c,gc,m);
      vec2 kq=q+vec2(8.,0.); r=kerze(kq.y); m=k(kq,r,weich)*da.w; vec3 al=kq.y<1.2?vec3(.62,.44,.24):vec3(.95,.90,.80); vec3 e=rund(kq.x,r,al,wi,hell,ua); e+=vec3(1.,.55,.22)*st(9.,15.,kq.y)*.55*step(1.2,kq.y); c=mix(c,e,m); vec2 fq=kq-vec2(.10*sin(zeit*5.),17.3); fq.x/=max(.35,1.-.22*fq.y); float fd=length(fq/vec2(.62,1.9)); c+=da.w*fl*(vec3(1.,.86,.52)*1.5*(1.-st(.4,1.1,fd))+vec3(1.,.55,.2)*.55*exp(-dot(kq-vec2(0.,17.),kq-vec2(0.,17.))*.035)); }
  }
  /* Lampenschirm hängt von oben */
  if(nacht>0.){ vec2 q=lp; float yy=-q.y; float sr=yy<0.?.22:2.2+yy*1.05; float ms=(yy<0.?1.:st(9.2,9.,yy))*(1.-st(-weich,weich,abs(q.x)-sr)); vec3 sc=yy<0.?vec3(.08,.05,.05):vec3(.36,.07,.09)*(.55+.8*sqrt(max(1.-pow(q.x/max(sr,.1),2.),0.)))*(.6+.6*st(9.,2.,yy)); sc+=yy>8.2?vec3(1.,.72,.40)*.9:vec3(0.); c=mix(c,sc,ms*nacht*st(-kabel,-kabel*.35,yy)); }
  c=c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.7); o=vec4(c+(h1(gl_FragCoord.xy)-.5)/150.,1.); }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  /* Die Grafikkarte übersetzt im Hintergrund, bis dahin steht das Startbild und die Seite bleibt bedienbar */
  const neben = gl.getExtension("KHR_parallel_shader_compile"), U = {}; let steht = false, kaputt = false;
  function bereit() {
    if (steht || kaputt) return steht; if (neben && !gl.getProgramParameter(pr, neben.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { kaputt = true; if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(pr)); return false; }
    gl.useProgram(pr); ["gr", "bl", "uhr", "nacht", "zeit", "da", "kabel"].forEach(n => U[n] = gl.getUniformLocation(pr, n)); return steht = true;
  }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let uhr = 0, soll = 10.5, nacht = 0, was = 0, da = [1, 0, 0, 0], raf = 0, sicht = true, letzt = 0, pause = 0, lahm = 0, dichte = Math.min(devicePixelRatio || 1, 1.6);
  function draw(t) {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; const X = Math.round(w * dichte), Y = Math.round(h * dichte); if (cv.width !== X || cv.height !== Y) { cv.width = X; cv.height = Y; }
    let mehr = false; const zu = (a, b, f, e) => { if (calm || Math.abs(b - a) < e) return b; mehr = true; return a + (b - a) * f; };
    if (!uhr) { uhr = soll; nacht = soll >= 18.5 ? 1 : 0; da = da.map((_, i) => i === was ? 1 : 0); }
    uhr = zu(uhr, soll, .12, .004); nacht = zu(nacht, soll >= 18.5 ? 1 : 0, .13, .01); da = da.map((v, i) => zu(v, i === was ? 1 : 0, .16, .01));
    const theke = parseFloat(getComputedStyle(cv).getPropertyValue("--theke")) || 150, schmal = w < 900, cm = schmal ? Math.min(w / 72, 5.6) : Math.min(h / 104, w / 150);
    gl.viewport(0, 0, X, Y); gl.uniform2f(U.gr, X, Y); gl.uniform3f(U.bl, cm * dichte, (schmal ? w * .60 : w * .80) * dichte, theke * dichte); gl.uniform1f(U.uhr, uhr); gl.uniform1f(U.nacht, nacht); gl.uniform1f(U.zeit, calm ? 0 : t / 1000); gl.uniform4f(U.da, ...da); gl.uniform1f(U.kabel, schmal ? 9 : 400);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return mehr;
  }
  function lauf(t) { raf = 0; if (!bereit()) { if (!kaputt) setTimeout(kick, 80); return; } if (!sicht) return; if (t - letzt < pause) return kick(); const dt = t - letzt; letzt = t; const mehr = draw(t); if (mehr && dt > 45 && dt < 400 && ++lahm > 8 && dichte > .8) { dichte *= .75; lahm = 0; } pause = mehr ? 0 : 50; if (mehr || !calm) kick(); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(lauf); };
  new IntersectionObserver(l => { sicht = l[0].isIntersecting; if (sicht) kick(); }).observe(cv); new ResizeObserver(() => { pause = 0; kick(); }).observe(cv);
  return { zeige(stunde, ding) { soll = stunde; was = ding; pause = 0; kick(); } };
}
