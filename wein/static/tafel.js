/* Lange Tafel von oben im schrägen Sonnenlicht. Ein Schattenprogramm (WebGL2), Einheit Zentimeter.
   Jeder Platz: Teller, Serviette, bis zu sechs Gläser. Das Licht wirft die Farbe des Weins auf das Leinen. */
function tafel(cv) {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) return null;
  const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 gr; uniform vec4 bl; uniform float hoch, plaetze, glas, zeit; uniform vec3 wein[6];
const float S=52.; const vec2 L=vec2(.86,.51);
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
float da(float k){ float t=clamp(plaetze-k,0.,1.); return t*t*(3.-2.*t); }
vec2 ort(int g,float n){ float t=(n<1.5)?0.:(float(g)/(n-1.)-.5); return vec2(t*min(8.6*(n-1.),36.),-19.5-cos(t*2.6)*3.2); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.3)); }
/* Sonnenflecken unter Laub: viele weiche runde Bilder der Sonne, die sich überlagern */
float flecken(vec2 p,float g,float voll){ vec2 i=floor(p/g),f=p/g-i; float s=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y),r=h2(i+c); if(h1(i+c+5.1)>voll) continue; vec2 d=c+r-f+.10*vec2(sin(zeit*.6+r.x*6.),cos(zeit*.47+r.y*6.)); d.x*=.86; s+=(1.-smoothstep(.34+.26*r.x,.60+.30*r.x,length(d)))*(.55+.45*r.y); } return s; }
float laub(vec2 p){ float g=smoothstep(.30,.62,fb(p*.009+4.)); return clamp(flecken(p,17.,.62)*.75+flecken(p+90.,31.,.72)*.8+g*.55,0.,1.); }
float brett(vec2 b){ vec2 d=abs(b)-vec2(16.,5.2)+2.; return length(max(d,0.))+min(max(d.x,d.y),0.)-2.; }
vec3 kies(vec2 p){ vec2 q=p/2.6,i=floor(q),f=q-i; float a=9.,b=9.; vec2 id=i; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y); float d=length(c+h2(i+c)*.8+.1-f); if(d<a){ b=a; a=d; id=i+c; } else if(d<b) b=d; }
  float n=h1(id+3.); vec3 st=mix(vec3(.60,.575,.52),vec3(.80,.775,.71),n)*mix(vec3(1.),vec3(.93,.97,1.02),step(.7,h1(id+9.))); return mix(vec3(.70,.675,.61),st*(.80+.22*smoothstep(0.,.34,b-a)),.75)*(.94+.12*fb(p*.03)); }
void main(){
  vec2 u=(gl_FragCoord.xy-.5*gr)/bl.x; if(hoch>.5) u=vec2(-u.y,u.x); vec2 p=u+bl.yz; float px=1./bl.x;
  float spalten=ceil(plaetze*.5-.001), halb=max(bl.w,1.);
  /* Boden: Kies unter der Tafel */
  vec3 c=kies(p);
  vec2 q=vec2(max(abs(p.x)-halb,0.),max(abs(p.y)-50.,0.)); vec2 qs=p-L*17.; float sch=length(vec2(max(abs(qs.x)-halb,0.),max(abs(qs.y)-50.,0.))); c*=mix(.42,1.,smoothstep(0.,9.,sch));
  float auf=1.-smoothstep(-px,px,max(abs(p.x)-halb,abs(p.y)-50.));
  if(auf>0.){
    /* Leinen: Gewebe, Knick in der Mitte, weiche Wellen */
    float nah=smoothstep(2.2,6.,bl.x); float web=(sin(p.x*7.5)*.5+sin(p.y*7.5)*.5)*nah; float w=fb(p*vec2(.018,.05)+2.);
    float knick=exp(-abs(p.y+.8)*1.1)*.05-exp(-abs(p.y-.6)*1.1)*.06; float falz=exp(-abs(mod(p.x,156.)-78.)*.9)*.045;
    vec3 t=vec3(.955,.945,.905)*(.93+.12*w+web*.012+knick-falz)*(.985+.03*h1(floor(p*4.)));
    float rand=max(abs(p.x)-halb,abs(p.y)-50.); t*=1.-.10*smoothstep(-2.6,-2.2,rand)*(1.-smoothstep(-2.1,-1.7,rand));
    /* Bretter mit Brot in der Mitte, je eines für vier Gäste */
    float bi=floor((p.x+halb)/(2.*S)); vec3 bf=vec3(0.); float bm=0., bschatten=1.;
    if(bi>=0.&&bi*2.+1.<spalten){ float a=da(bi*4.+2.); vec2 b=p-vec2(-halb+(bi+.5)*2.*S,0.); b=mat2(.995,.10,-.10,.995)*b; float d=brett(b); bschatten=1.-.42*a*(1.-smoothstep(-1.,2.4,brett(b-L*2.6))); bm=(1.-smoothstep(-px,px,d))*a;
      if(bm>0.){ float ma=sin(b.y*3.1+fb(b*vec2(.10,.7))*9.); bf=mix(vec3(.56,.37,.21),vec3(.68,.47,.28),ma*.5+.5)*(.90+.14*fb(b*vec2(.2,1.6))); bf+=.10*(1.-smoothstep(0.,.8,abs(d+.5)))*(L.x*-sign(b.x)*.3+.4);
        for(int n=0;n<5;n++){ vec2 e=b-vec2(-9.+float(n)*4.1,sin(float(n)*2.1)*.5); e=mat2(.94,.34,-.34,.94)*e; vec2 es=e-vec2(.9,.6); bf*=1.-.45*(1.-smoothstep(.85,1.2,length(es/vec2(1.7,3.9)))); float k=length(e/vec2(1.55,3.7)); float bk=1.-smoothstep(.95,1.02,k); vec3 kr=mix(vec3(.93,.82,.62)*(.86+.24*fb(e*2.4+float(n)*7.)),vec3(.58,.33,.15),smoothstep(.74,.92,k)); bf=mix(bf,kr,bk); } } }
    float schatten=bschatten; vec3 licht=vec3(0.); vec3 farbe=bf; float deck=bm;
    float ci=floor((p.x+halb)/S), ng=glas;
    for(int dc=-1;dc<=1;dc++){ float sp=ci+float(dc); if(sp<0.||sp>=spalten) continue;
      for(int s=0;s<2;s++){ float idx=sp*2.+float(s), a=da(idx); if(a<=0.) continue;
        float r=s==0?1.:-1.; vec2 m=vec2(-halb+(sp+.5)*S,-r*50.); vec2 z=(p-m)*r; vec2 l=L*r; /* z.y zeigt zur Tischmitte */
        /* Teller */
        vec2 tp=z-vec2(0.,16.); float d=length(tp); float R=12.6*mix(.7,1.,a);
        schatten*=1.-.42*a*(1.-smoothstep(R-2.,R+1.6,length(tp-l*1.6)));
        float te=(1.-smoothstep(R-px,R+px,d))*a;
        if(te>0.){ float ring=smoothstep(R*.66,R*.70,d); float n=dot(normalize(tp+1e-4),-l); vec3 tc=vec3(.965,.962,.95)*(.93+ring*n*.07+(1.-ring)*.03);
          tc-=.10*exp(-pow((d-R*.68)*1.6,2.))*(n*.5+.5); tc+=.10*exp(-pow((d-R*.72)*1.8,2.))*(1.-(n*.5+.5)); tc-=vec3(.10,.07,.05)*exp(-pow((d-R*.94)*5.,2.)); farbe=mix(farbe,tc,te); deck=max(deck,te); }
        /* Serviette im Teller */
        vec2 sv=mat2(.97,-.24,.24,.97)*tp; float sb=max(abs(sv.x)-2.9,abs(sv.y)-8.8); float se=(1.-smoothstep(-px,px,sb))*a; schatten*=1.;
        if(se>0.){ vec3 sc=vec3(.47,.55,.40)*(.90+.14*fb(sv*vec2(.5,.2))+.05*sin(sv.y*6.)*sin(sv.x*6.)*nah); sc*=1.-.30*exp(-abs(sv.x-.9)*5.)+.10*exp(-abs(sv.x-1.4)*4.); sc*=.93+.10*smoothstep(-2.9,2.9,-sv.x); farbe=mix(farbe,sc,se); }
        else if(te>0.) farbe*=1.-.30*a*(1.-smoothstep(0.,1.6,max(abs(sv.x-l.x*.8)-2.9,abs(sv.y-l.y*.8)-8.8)));
        /* Gläser: erst Schatten und farbiges Licht, dann das Glas */
        for(int g=0;g<6;g++){ if(float(g)>=ng) break; vec2 gp=ort(g,ng); gp.y=-gp.y+14.; vec2 e=(z-gp)/.90; float an=clamp(plaetze*1.-idx,0.,1.);
          vec3 wf=wein[g]; float lang=dot(e,l), quer=abs(dot(e,vec2(-l.y,l.x)));
          float st=(1.-smoothstep(.25,.6,quer))*step(0.,lang)*(1.-smoothstep(9.,10.,lang)); schatten*=1.-.22*st*a;
          vec2 b=vec2((lang-13.5)/5.6,quer/3.7); float bd=length(b); float bs=(1.-smoothstep(.82,1.08,bd))*a;
          if(bs>0.){ float dicht=1.-.40*bs; schatten*=dicht; vec2 f=b-vec2(.36,0.); float br=exp(-dot(f,f)*7.)*1.15+exp(-pow((bd-.80)*8.,2.))*.30; licht+=(wf*wf*.9+wf*.35)*br*bs*.95+wf*bs*.30; }
          float gd=length(e); float ga=(1.-smoothstep(3.95-px,3.95+px,gd))*a;
          if(ga>0.){ float n=dot(e/max(gd,.01),l); float wd=1.-smoothstep(3.25,3.40,gd);
            vec3 unter=mix(farbe,t,1.-deck)*.93; vec3 wt=mix(unter*wf,wf*wf,.38)*(.80+.55*smoothstep(-1.,3.4,dot(e,l))*wd); wt+=wf*exp(-dot(e-l*1.7,e-l*1.7)*.55)*.55;
            vec3 gc=mix(unter,wt,wd); gc-=.22*exp(-pow((gd-3.42)*4.5,2.)); gc+=.55*exp(-pow((gd-3.72)*6.,2.))*(.35+.65*smoothstep(-.2,.9,-n)); gc+=.30*exp(-pow((gd-2.9)*5.,2.))*smoothstep(.72,1.,-n);
            vec2 sp2=e+l*2.35; gc+=.95*exp(-dot(sp2,sp2)*4.5);
            farbe=mix(farbe,gc,ga); deck=max(deck,ga); }
        }
      } }
    t=t*schatten+licht*.62*t; if(deck>0.) t=mix(t,farbe,deck); c=mix(c,t,auf);
  }
  float la=laub(p); vec3 so=mix(vec3(.70,.735,.75),vec3(1.07,1.035,.955),la); c*=so;
  vec2 v=gl_FragCoord.xy/gr-.5; c*=1.-.22*dot(v,v); c=pow(clamp(c,0.,1.),vec3(.96)); o=vec4(c+(h1(gl_FragCoord.xy)-.5)/160.,1.); }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}")); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  /* Die Grafikkarte übersetzt im Hintergrund, bis dahin steht das Startbild und die Seite bleibt bedienbar */
  const neben = gl.getExtension("KHR_parallel_shader_compile"), U = {}; let steht = false, kaputt = false;
  function bereit() {
    if (steht || kaputt) return steht; if (neben && !gl.getProgramParameter(pr, neben.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { kaputt = true; if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(pr)); return false; }
    gl.useProgram(pr); ["gr", "bl", "hoch", "plaetze", "glas", "zeit", "wein"].forEach(n => U[n] = gl.getUniformLocation(pr, n)); return steht = true;
  }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, S = 52;
  let n = 0, soll = 0, zoom = 0, halb = 0, G = 4, F = new Float32Array(18), W = F.slice(), raf = 0, sicht = true, letzt = 0, dichte = Math.min(devicePixelRatio || 1, 1.6), lahm = 0;
  function draw(t) {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false; const X = Math.round(w * dichte), Y = Math.round(h * dichte); if (cv.width !== X || cv.height !== Y) { cv.width = X; cv.height = Y; }
    const hoch = h > w * .95, lang = hoch ? h : w, breit = hoch ? w : h, spalten = Math.ceil(soll / 2);
    const zs = Math.max(Math.min(lang / (spalten * S + 34), breit / 112), breit / 330), hs = spalten * S / 2; let mehr = false;
    const zu = (a, b, f, e) => { if (calm || Math.abs(b - a) < e) return b; mehr = true; return a + (b - a) * f; };
    if (!zoom) { zoom = zs; halb = hs; } zoom = zu(zoom, zs, .10, .002); halb = zu(halb, hs, .14, .05); n = zu(n, soll, .12, .01);
    for (let i = 0; i < 18; i++) F[i] = zu(F[i], W[i], .12, .003);
    gl.viewport(0, 0, X, Y); gl.uniform2f(U.gr, X, Y); gl.uniform4f(U.bl, zoom * dichte, 0, 0, halb); gl.uniform1f(U.hoch, hoch ? 1 : 0); gl.uniform1f(U.plaetze, n); gl.uniform1f(U.glas, G); gl.uniform1f(U.zeit, calm ? 0 : t / 1000); gl.uniform3fv(U.wein, F);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return mehr;
  }
  let ruhig = 0;
  function lauf(t) {
    raf = 0; if (!bereit()) { if (!kaputt) setTimeout(kick, 80); return; } if (!sicht) return; if (t - letzt < ruhig) return kick(); const dt = t - letzt; letzt = t; const mehr = draw(t);
    if (mehr && dt > 45 && dt < 400 && ++lahm > 8 && dichte > .8) { dichte *= .75; lahm = 0; }
    ruhig = mehr ? 0 : 60; if (mehr || !calm) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(lauf); };
  new IntersectionObserver(l => { sicht = l[0].isIntersecting; if (sicht) kick(); }).observe(cv); new ResizeObserver(() => { zoom = 0; ruhig = 0; kick(); }).observe(cv);
  return { zeige(personen, farben) { soll = personen; G = farben.length; farben.forEach((f, i) => W.set(f, i * 3)); if (!F[0]) F.set(W); ruhig = 0; kick(); } };
}
