/* Das Rad: Reifen, Felge, Bremsscheibe, Sattel und Nabe als echte Körper, gezeichnet mit WebGL2.
   rad(canvas) gibt null zurück, wenn WebGL2 fehlt. draw(pose) zeichnet genau ein Bild. */
const rad = (() => {
  "use strict";
  const TAU = Math.PI * 2;

  /* ---------- Körper: je Punkt Ort(3), Normale(3), uv(2) ---------- */
  const mesh = () => ({ v: [], i: [] });
  function quad(m, a, b, c, d) { m.i.push(a, b, c, a, c, d); }
  /* Profil [r, z] um die Achse drehen. Scharfe Kanten bleiben scharf. */
  function lathe(m, prof, seg = 96, from = 0, arc = TAU, at = [0, 0, 0]) {
    const nrm = prof.slice(1).map((p, i) => { const r = p[0] - prof[i][0], z = p[1] - prof[i][1], l = Math.hypot(r, z) || 1; return [-z / l, r / l]; });
    const mix = (a, b) => { if (!b || a[0] * b[0] + a[1] * b[1] < .72) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    let len = 0; const run = prof.map((p, i) => i ? len += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0);
    for (let k = 0; k < nrm.length; k++) {
      const base = m.v.length / 8;
      for (let s = 0; s <= seg; s++) {
        const u = s / seg, a = from + u * arc, c = Math.cos(a), n = Math.sin(a);
        for (const [p, q, w] of [[prof[k], mix(nrm[k], nrm[k - 1]), run[k]], [prof[k + 1], mix(nrm[k], nrm[k + 1]), run[k + 1]]])
          m.v.push(at[0] + p[0] * c, at[1] + p[0] * n, at[2] + p[1], q[0] * c, q[0] * n, q[1], u, w / len);
        if (s < seg) { const b = base + s * 2; quad(m, b, b + 1, b + 3, b + 2); }
      }
    }
    return m;
  }
  /* Fläche aus einem Gitter f(u, v) mit gerechneten Normalen */
  function grid(m, f, nu, nv) {
    const base = m.v.length / 8, e = 1e-3;
    for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
      const u = a / nu, v = b / nv, p = f(u, v), q = f(u + e, v), r = f(u, v + e), x = q.map((t, i) => t - p[i]), y = r.map((t, i) => t - p[i]);
      const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1;
      m.v.push(...p, n[0] / l, n[1] / l, n[2] / l, u, v);
      if (a < nu && b < nv) { const k = base + a * (nv + 1) + b; quad(m, k, k + 1, k + nv + 2, k + nv + 1); }
    }
    return m;
  }
  const PCD = .172, five = i => i / 5 * TAU + Math.PI / 2;

  function tyre() {
    const half = [[.69, .29], [.70, .325], [.74, .352], [.80, .362], [.86, .358], [.91, .343], [.945, .318], [.972, .288], [.988, .25], [.996, .19], [1, .1]];
    return lathe(mesh(), [...half, [1, 0], ...half.slice().reverse().map(([r, z]) => [r, -z])], 160);
  }
  function rim() {
    const m = mesh();
    lathe(m, [[.655, .262], [.668, .30], [.69, .318], [.706, .322], [.712, .312], [.70, .29]], 128);
    lathe(m, [[.655, .262], [.64, .2], [.615, .1], [.61, -.2], [.64, -.27], [.70, -.31]], 128);
    /* fünf Doppelspeichen: ebene Front, Fase, schräge Flanken. Jede Fläche einzeln, damit die Kanten scharf bleiben */
    const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
      const a0 = five(i) + TAU / 10, c = Math.cos(a0), s = Math.sin(a0);
      const cross = u => {
        const f = .134 + .020 * st(0, .22, u) + .018 * u + .112 * u ** 3.2, w = .031 + .016 * (1 - u) ** 3 + .026 * st(.55, 1.05, u) ** 2, t = .058 + .022 * u;
        return [[-w, f], [w, f], [w + .009, f - .010], [w + .019, f - t], [-w - .019, f - t], [-w - .009, f - .010]];
      };
      for (let k = 0; k < 6; k++) grid(m, (u, v) => {
        const r = .20 + u * .463, q = cross(u), a = q[k], b = q[(k + 1) % 6], o = side * (.040 + .092 * Math.max(0, u) ** 1.2);
        const y = o + a[0] + (b[0] - a[0]) * v, z = a[1] + (b[1] - a[1]) * v;
        return [r * c - y * s, r * s + y * c, z];
      }, 26, k ? 1 : 4);
    }
    /* Mitte mit Vertiefung und Kappe */
    lathe(m, [[.272, .06], [.270, .128], [.262, .146], [.246, .157], [.222, .16], [.205, .152], [.14, .150], [.13, .158], [.108, .162], [.099, .15]], 80);
    lathe(m, [[.098, .13], [.098, .158], [.09, .168], [.05, .172], [0, .173]], 48);
    lathe(m, [[.012, 0], [.012, .07], [0, .07]], 12, 0, TAU, [Math.cos(-.95) * .632, Math.sin(-.95) * .632, .2]);
    return m;
  }
  function wells() { const m = mesh(); for (let i = 0; i < 5; i++) lathe(m, [[.041, .1575], [.033, .152], [0, .1515]], 24, 0, TAU, [Math.cos(five(i)) * PCD, Math.sin(five(i)) * PCD, .002]); return m; }
  function nuts() {
    const m = mesh();
    for (let i = 0; i < 5; i++) {
      const at = [Math.cos(five(i)) * PCD, Math.sin(five(i)) * PCD, .145];
      /* sechs Flächen: 6 Ecken mit eigenen Normalen */
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU, b = (k + 1) / 6 * TAU, n = (a + b) / 2, h = m.v.length / 8, R = .031;
        for (const [q, z] of [[a, 0], [b, 0], [b, .05], [a, .05]]) m.v.push(at[0] + R * Math.cos(q), at[1] + R * Math.sin(q), at[2] + z, Math.cos(n), Math.sin(n), 0, 0, 0);
        quad(m, h, h + 1, h + 2, h + 3);
      }
      lathe(m, [[.031, .05], [.024, .06], [.012, .064], [0, .064]], 18, 0, TAU, at);
      lathe(m, [[.036, -.012], [.036, 0], [.03, .004]], 18, 0, TAU, at);
    }
    return m;
  }
  function disc() {
    const m = mesh();
    lathe(m, [[.27, .036], [.468, .036], [.474, .03], [.474, .012]], 128);
    lathe(m, [[.474, -.012], [.474, -.03], [.468, -.036], [.27, -.036]], 128);
    lathe(m, [[.455, .012], [.455, -.012]], 96);
    lathe(m, [[.275, -.03], [.262, .03], [.255, .085], [.245, .096], [.1, .096], [.095, .08], [.095, -.02]], 96);
    return m;
  }
  const CA = [Math.PI * .80, Math.PI * .44];
  function caliper() {
    const m = mesh(), p = [[.335, .06], [.335, .100], [.343, .112], [.360, .119], [.50, .119], [.535, .112], [.555, .096], [.560, .075], [.562, -.13], [.555, -.16], [.535, -.18], [.36, -.185], [.34, -.175], [.335, -.16], [.335, -.06], [.495, -.055], [.495, .055], [.335, .06]];
    lathe(m, p.slice().map(x => x), 40, CA[0], CA[1]);
    for (const [a, s] of [[CA[0], -1], [CA[0] + CA[1], 1]]) {
      const c = Math.cos(a), n = Math.sin(a), N = [-n * s, c * s, 0];
      for (const [r0, r1, z0, z1] of [[.335, .56, .055, .117], [.495, .56, -.055, .055], [.335, .558, -.18, -.055]]) {
        const h = m.v.length / 8;
        for (const [r, z] of [[r0, z0], [r1, z0], [r1, z1], [r0, z1]]) m.v.push(r * c, r * n, z, ...N, 0, 0);
        quad(m, h, h + 1, h + 2, h + 3);
      }
    }
    for (const f of [.3, .7]) { const a = CA[0] + CA[1] * f; lathe(m, [[.066, .112], [.066, .124], [.06, .129], [.05, .129], [.045, .124], [0, .124]], 36, 0, TAU, [Math.cos(a) * .432, Math.sin(a) * .432, 0]); }
    return m;
  }
  function bolts() {
    const m = mesh();
    for (const f of [.06, .94]) { const a = CA[0] + CA[1] * f; lathe(m, [[.024, .11], [.024, .132], [.019, .138], [0, .138]], 6, 0, TAU, [Math.cos(a) * .525, Math.sin(a) * .525, 0]); }
    lathe(m, [[.012, .11], [.012, .142], [.008, .146], [0, .146]], 12, 0, TAU, [Math.cos(CA[0] + CA[1] * .5) * .53, Math.sin(CA[0] + CA[1] * .5) * .53, 0]);
    return m;
  }
  function pads() {
    const m = mesh();
    for (const z of [.038, -.056]) lathe(m, [[.30, z], [.30, z + .018], [.468, z + .018], [.468, z], [.30, z]], 30, CA[0] + .12, CA[1] - .24);
    return m;
  }
  function hub() {
    const m = mesh();
    lathe(m, [[.092, .10], [.092, .02], [.225, .015], [.235, .005], [.235, -.03], [.16, -.045], [.15, -.12], [.2, -.14], [.21, -.2], [.2, -.3], [.12, -.33], [.07, -.36], [.07, -.5], [.1, -.52], [.1, -.62], [.05, -.66], [0, -.66]], 72);
    lathe(m, [[.092, .10], [.08, .108], [.05, .108], [.045, .09], [0, .09]], 40);
    lathe(m, [[.2, -.06], [.40, -.065], [.485, -.05], [.492, -.03]], 80, CA[0] + CA[1] + .1, TAU - CA[1] - .2);
    return m;
  }
  function studs() { const m = mesh(); for (let i = 0; i < 5; i++) lathe(m, [[.019, 0], [.019, .19], [.013, .2], [0, .2]], 14, 0, TAU, [Math.cos(five(i)) * PCD, Math.sin(five(i)) * PCD, 0]); return m; }
  const plane = (...p) => { const m = mesh(), n = p.pop(); p.forEach((q, i) => m.v.push(...q, ...n, i & 1, i >> 1)); quad(m, 0, 1, 2, 3); return m; };

  /* Schrift auf der Reifenflanke */
  function label() {
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 4096; c.height = 160;
    x.fillStyle = "#000"; x.fillRect(0, 0, 4096, 160); x.fillStyle = "#fff"; x.textBaseline = "middle";
    const put = (t, u, size, gap) => { x.font = `900 ${size}px Schild,"Arial Narrow",Arial,sans-serif`; let p = u * 4096 - ([...t].reduce((n, ch) => n + x.measureText(ch).width + gap, -gap)) / 2; for (const ch of t) { x.fillText(ch, p, 84); p += x.measureText(ch).width + gap; } };
    put("225/45 R17", .115, 96, 12); put("RABENLOHE", .365, 104, 34); put("225/45 R17", .615, 96, 12); put("RABENLOHE", .865, 104, 34);
    x.fillRect(0, 6, 4096, 5); x.fillRect(0, 150, 4096, 4);
    return c;
  }

  const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;
uniform mat4 M,VP,L;out vec3 lp,wp,wn,ln,wr;out vec2 uv;out vec4 sh;
void main(){vec4 w=M*vec4(p,1.);lp=p;ln=n;wp=w.xyz;wn=mat3(M)*n;wr=mat3(M)*vec3(p.xy+vec2(1e-5,0.),0.);uv=t;sh=L*w;gl_Position=VP*w;}`;
  const SVS = `#version 300 es
layout(location=0)in vec3 p;uniform mat4 M,L;void main(){gl_Position=L*M*vec4(p,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 lp,wp,wn,ln,wr;in vec2 uv;in vec4 sh;out vec4 o;
uniform int mat;uniform vec3 eye,sun;uniform sampler2DShadow map;uniform sampler2D txt;
uniform float winter,wear,clean,inside,mirror,lift,line;uniform vec3 at;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*9.1)*.08;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
/* Filmkurve und eine Spur Korn gegen Streifen in dunklen Flächen */
vec3 tone(vec3 c){c*=1.12;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);return pow(c,vec3(1./2.2))+(h1(gl_FragCoord.xy*.37)-.5)*.012;}
/* Ausstellungsraum als Spiegelbild: dunkle Decke, schmale Lichtbänder oben, eine große Lichtwand links, ein Streifen rechts */
float box(vec2 q,vec2 h,float s){vec2 a=smoothstep(h+s,h-s,abs(q));return a.x*a.y;}
vec3 room(vec3 d,float r){
  float k=1./(1.+r*4.5);
  vec3 c=mix(mix(vec3(.30,.305,.315),vec3(.075,.076,.08),smoothstep(-.02,-.75,d.y))*(.35+.65*smoothstep(-.3,.9,d.z)),mix(vec3(.17,.175,.185),vec3(.055,.058,.064),smoothstep(-.1,.75+r*.3,d.y)),smoothstep(-.10-r*.5,.03+r*.5,d.y));
  if(d.y>.02){vec2 q=d.xz/d.y;float s=.02+r*1.1;
    c+=vec3(5.4,5.5,5.7)*k*(box(q-vec2(-.2,.62),vec2(1.9,.10),s)+.8*box(q-vec2(.1,1.75),vec2(2.6,.16),s)+.55*box(q-vec2(0.,3.9),vec2(4.4,.5),s*1.6));}
  if(d.x<-.02){vec2 q=d.yz/-d.x;float s=.03+r*.8;c+=vec3(1.15,1.2,1.27)*k*box(q-vec2(.62,.75),vec2(.50,.62),s);}
  if(d.x>.02){vec2 q=d.yz/d.x;float s=.03+r*.8;c+=vec3(2.1,1.95,1.75)*k*box(q-vec2(.55,.45),vec2(.75,.10),s);}
  if(d.z>.02){vec2 q=d.xy/d.z;float s=.05+r*.8;c+=vec3(.95,.97,1.)*k*box(q-vec2(-.55,.55),vec2(.42,.20),s);}
  return c;}
/* Drehriefen ziehen den Glanz quer auseinander: mehrere leicht gekippte Spiegelungen */
vec3 turned(vec3 v,vec3 n,vec3 t,float w,float r){vec3 c=vec3(0.);for(int i=0;i<7;i++){float k=(float(i)-3.)/3.;c+=room(reflect(-v,normalize(n+t*k*w)),r)*(1.-.55*abs(k));}return c/4.8;}
float shade(vec3 n){
  vec3 q=sh.xyz/sh.w*.5+.5;if(q.z>1.||mirror>.5)return 1.;float b=.0012+.003*(1.-max(dot(n,sun),0.)),s=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(map,vec3(q.xy+vec2(x,y)*(mat>=20?2.2:1.1)/2048.,q.z-b));
  return s/9.;}
vec3 bump(vec3 n,float h,float k){
  vec3 x=dFdx(wp),y=dFdy(wp),a=cross(y,n),b=cross(n,x);float d=dot(x,a);
  vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-k*g);}
float gr(float x,float w,float e){return smoothstep(w+e,w-e,abs(x));}
/* Tiefe der Rillen: 0 = Oberfläche, 1 = Grund */
float tread(float a,float z,float w){
  float az=abs(z),e=.004,cut=0.;
  float s=max(max(gr(az-.075,.017,e),gr(az-.205,.015,e)),0.);
  float t=fract(a*44.+z*3.6*sign(z));s=max(s,gr(t-.5,.10,.05)*smoothstep(.222,.232,az));
  float t2=fract(a*44.+z*7.);s=max(s,gr(t2-.5,.07,.05)*smoothstep(.115,.108,az)*smoothstep(.04,.05,az)*.7);
  float v=a*30.+az*5.5;float wi=max(gr(z,.014,e),gr(az-.16+.012*sin(v*6.283),.013,e));
  float f=fract(v);wi=max(wi,gr(f-.5,.11,.04));
  float zz=fract(a*240.+abs(fract(z*26.)-.5)*.9);wi=max(wi,gr(zz-.5,.10,.08)*.55*(1.-gr(f-.5,.2,.04)));
  return mix(s,wi,w);}
void main(){
  vec3 n=normalize(wn),v=normalize(eye-wp);if(dot(n,v)<0.&&mat<20)n=-n;
  float ang=atan(lp.y,lp.x)/6.28318+.5,r=length(lp.xy);
  vec3 base=vec3(.5);float rough=.5,metal=0.,ao=1.,coat=0.,aniso=0.;
  float deep=mix(1.,mix(.22,1.,smoothstep(-.28,.24,lp.z)),1.);
  if(mat==0){ /* Reifen */
    base=vec3(.0105,.0107,.011);rough=.56;float w=smoothstep(-.02,.02,winter*1.08-ang);
    float top=smoothstep(.962,.985,r)*step(abs(lp.z),.30);
    float d=tread(ang,lp.z,w)*top;n=bump(n,-d,.022);ao*=1.-.78*d;base*=mix(1.,1.35,top*(1.-d));
    float side=step(.05,abs(ln.z))*step(r,.955);
    float th=0.;if(side>.5){float s=lp.z>0.?1.-ang:ang;th=texture(txt,vec2(s*1.,1.-(r-.745)/.17)).r*step(.745,r)*step(r,.915);
      float rib=.5+.5*sin(ang*6.283*260.);th=max(th,rib*.35*gr(r-.932,.010,.003));th=max(th,gr(r-.728,.004,.002));}
    n=bump(n,th,.006);base+=th*.006;rough+=th*.06;
    float dust=fb(vec2(ang*40.,r*9.));base=mix(base,vec3(.075,.070,.062),.20*dust*(1.-clean));rough+=.10*(dust-.5);
  }else if(mat==1){ /* Felge: Front glanzgedreht, Tiefe lackiert */
    float ring=gr(r-.0915,.004,.0015)*step(.12,lp.z),face=max(smoothstep(.72,.90,ln.z)*smoothstep(.10,.13,lp.z)*smoothstep(.262,.276,r),ring);metal=1.;
    base=mix(vec3(.060,.062,.066),vec3(.70,.705,.715),face);rough=mix(.30,.13,face);aniso=face;
    ao=mix(.30,1.,smoothstep(-.3,.2,lp.z));
    float g=fb(lp.xy*7.+lp.z*5.),low=smoothstep(.8,.2,fb(lp.xy*3.+4.));
    float dirt=clamp(.42+g*.85-face*.12+(1.-ln.z)*.25,0.,1.)*(.55+.45*low);
    float edge=dot(lp.xy,vec2(.62,-.78))/.72*.5+.5,wipe=smoothstep(0.,.05,edge-clean*1.12+.06+(ns(lp.xy*9.)-.5)*.05);dirt*=wipe;aniso*=1.-dirt;
    base=mix(base,vec3(.040,.034,.029)*(.7+.6*g),dirt*.86);metal=1.-dirt*.85;rough=mix(rough,.82,dirt);
    coat=(1.-dirt)*.5;
  }else if(mat==2){ /* Bremsscheibe */
    float ring=smoothstep(.268,.272,r)*step(.5,abs(ln.z));metal=1.;base=vec3(.62,.615,.605);rough=.24;aniso=ring;
    float cut=ns(vec2(r*190.,1.))*.5+ns(vec2(r*80.,4.))*.5;
    float old=wear;n=bump(n,sin(r*2200.)*.5,.00004*ring);n=bump(n,cut,.0028*old*ring);
    float hole=0.;for(int k=0;k<3;k++){float q=float(k),rr=.315+q*.055,c=30.;float a2=fract((ang+q*.0105)*c)-.5;hole=max(hole,smoothstep(.0125,.0095,length(vec2(a2*6.283/c*rr,r-rr))));}
    base*=1.-.93*hole*ring;metal*=1.-hole*ring;
    float ru=fb(lp.xy*11.)*1.15,lipr=smoothstep(.448,.462,r);
    vec3 rust=mix(vec3(.10,.042,.018),vec3(.23,.10,.038),fb(lp.xy*34.));
    float am=old*clamp(ring*(smoothstep(.42,.70,ru)*.55+lipr*.9)+(1.-ring)*.95,0.,1.);
    base=mix(base,rust,am);metal*=1.-am*.95;rough=mix(rough,.85,am);aniso*=1.-am;
    base*=mix(1.,.62+.45*cut,old*ring*.8);
    if(ring<.5&&old<.99){base=mix(base,vec3(.33),1.-old);}
    if(r>.452&&abs(lp.z)<.0125){float f=fract(ang*36.);base=mix(vec3(.02),vec3(.25),gr(f-.5,.14,.05));metal=.3;}
    ao=mix(1.,mix(.5,1.,smoothstep(.1,.45,r)),inside);
  }else if(mat==3){base=lin(vec3(.56,.045,.04));rough=.34;coat=1.;float g=fb(lp.xy*16.);base*=.92+.12*g;ao=mix(1.,.8,inside);
    float e=smoothstep(.55,.9,g)*.2*wear;base=mix(base,vec3(.10,.07,.05),e+.18*wear);
  }else if(mat==4){metal=.75;base=vec3(.13,.13,.128);rough=.5;n=bump(n,fb(uv*vec2(200.,60.)),.0015);
    float g=fb(lp.xy*14.+lp.z*9.);base=mix(base,vec3(.15,.08,.045),smoothstep(.5,.75,g)*.55);
  }else if(mat==5){metal=1.;base=vec3(.72,.71,.68);rough=.2;
  }else if(mat==6){base=vec3(.045,.042,.04);rough=.9;n=bump(n,fb(lp.xy*90.),.003);
  }else if(mat==7){base=vec3(.012);rough=.7;}
  if(mat>=20){ /* Raum: Ölfarbe unten, heller Putz oben, Betonboden */
    vec3 c;float s=shade(n),soft=1.;
    if(mat==20){ /* Sichtbeton mit Fugen und Ankerlöchern, Lichtkegel von oben */
      vec2 q=wp.xy-vec2(.6,.42),cell=vec2(2.4,1.5),g=(fract(q/cell)-.5)*cell,e=cell*.5-abs(g);
      float big=fb(wp.xy*.9+3.),fine=fb(wp.xy*vec2(23.,29.)),id=h1(floor(q/cell));
      c=lin(vec3(.36,.365,.375))*(.74+.36*big+.12*fine+.08*id);
      float joint=min(e.x,e.y);c*=mix(.55,1.,smoothstep(.003,.012,joint));c*=1.+.10*(smoothstep(.030,.014,joint)-smoothstep(.014,.008,joint));
      vec2 hq=abs(g)-cell*vec2(.29,.26);float hd=length(hq);c*=mix(.30,1.,smoothstep(.020,.028,hd));
      float cone=exp(-pow((wp.x-at.x*.75)/2.5,2.))*smoothstep(-.6,3.4,wp.y);c*=.26+1.35*cone;
      c*=mix(.60,1.,s);c*=mix(.45,1.,smoothstep(0.,.45,wp.y));
    }else{ /* geschliffener, versiegelter Boden */
      float g=fb(wp.xz*1.3),f=fb(wp.xz*29.);c=lin(vec3(.30,.305,.315))*(.72+.45*g+.16*f);
      vec2 j=abs(fract((wp.xz-vec2(.6,.9))/vec2(4.,3.2))-.5)*vec2(4.,3.2);float jo=min(2.-j.x,1.6-j.y);c*=mix(.45,1.,smoothstep(.004,.012,jo));
      vec3 d=reflect(-v,normalize(vec3((g-.5)*.02,1.,(f-.5)*.02)));float fr=.04+.96*pow(1.-max(v.y,0.),5.);
      c*=.42+.75*exp(-pow((wp.x-at.x)/2.8,2.));c*=mix(.34,1.,s);
      vec2 q=(wp.xz-at.xz);float q2=length(q*vec2(cos(at.y),1.)*vec2(1.,1.6));c*=mix(.22,1.,smoothstep(.0,.95,q2+lift*1.5));
      c+=room(d,.16)*fr*.55;c*=mix(.62,1.,smoothstep(-2.3,-1.4,wp.z));o=vec4(tone(c),.70-.12*g+.16*smoothstep(1.,4.,wp.z));return;}
    o=vec4(tone(c),1.);return;}
  float s=shade(n),nl=max(dot(n,sun),0.),nv=max(dot(n,v),.02);vec3 rf=reflect(-v,n),hv=normalize(v+sun);
  vec3 f0=mix(vec3(.04),base,metal),F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
  vec3 amb=mix(vec3(.09,.09,.092),vec3(.60,.61,.63),n.y*.5+.5);amb+=vec3(.24,.25,.27)*max(-n.x,0.)+vec3(.17,.155,.135)*max(n.x,0.)+vec3(.13)*max(n.z,0.);
  float a2=pow(rough,4.),nh=max(dot(n,hv),0.),dd=nh*nh*(a2-1.)+1.,D=min(a2/(3.14159*dd*dd),14.);
  float sh2=mix(.45,1.,s);
  vec3 c=base*(1.-metal)*(amb*ao*sh2+nl*s*vec3(2.5,2.45,2.35));
  if(mat==0)F*=.8;
  vec3 rad=normalize(wr),mir=aniso>.02?mix(room(rf,rough),turned(v,n,rad,mat==2?.30:.10,rough),aniso):room(rf,rough);
  c+=mir*F*ao*mix(.42,1.,s);
  c+=F*D*.25*nl*s*vec3(2.4);
  if(coat>0.){float cf=.04+.96*pow(1.-nv,5.);c+=room(rf,.05)*cf*coat*ao;}
  c*=mix(.42,1.,smoothstep(-.05,.55,wp.y));
  o=vec4(tone(c),1.);}`;

  /* ---------- Matrizen, spaltenweise ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const place = (x, y, z, yaw, roll, s, flip = 1) => { const c = Math.cos(yaw), n = Math.sin(yaw), a = Math.cos(roll), b = Math.sin(roll); return new Float32Array([s * c * a, s * b * flip, -s * n * a, 0, -s * c * b, s * a * flip, s * n * b, 0, s * n, 0, s * c, 0, x, y * flip, z, 1]); };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  function look(e, t) { const z = norm(e.map((x, i) => x - t[i])), x = norm([z[2], 0, -z[0]]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]; }

  const kontext = cv => cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" }), LEER = "#version 300 es\nprecision mediump float;void main(){}", vorab = new Map();
  const starten = (gl, vs, fs) => { const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); return p; };
  function rad(cv) {
    const gl = kontext(cv);
    if (!gl) return null;
    const prog = (vs, fs) => {
      const p = vorab.get(vs) || starten(gl, vs, fs); vorab.delete(vs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(p)); return null; }
      const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
      return { p, u };
    };
    const main = prog(VS, FS), dark = prog(SVS, LEER);
    if (!main || !dark) return { broken: true };
    const load = m => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), gl.STATIC_DRAW); [[3, 0], [3, 12], [2, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); return { a, n: m.i.length }; };
    const WALL = -2.3;
    /* [Körper, Material, Gruppe] */
    const parts = [[tyre(), 0, "wheel"], [rim(), 1, "wheel"], [wells(), 7, "wheel"], [nuts(), 5, "nuts"], [disc(), 2, "disc"], [caliper(), 3, "cal"], [bolts(), 5, "cal"], [pads(), 6, "cal"], [hub(), 4, "hub"], [studs(), 5, "hub"]].map(([m, k, g]) => ({ ...load(m), k, g }));
    const wall = load(plane([-14, 0, WALL], [14, 0, WALL], [14, 9, WALL], [-14, 9, WALL], [0, 0, 1])), floor = load(plane([-14, 0, WALL], [14, 0, WALL], [14, 0, 7], [-14, 0, 7], [0, 1, 0]));
    const SM = 2048, depth = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const txt = gl.createTexture();
    function letter() { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, txt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, label()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension("EXT_texture_filter_anisotropic"); if (e) gl.texParameteri(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    letter();
    const SUN = norm([-.55, .95, .85]), OFF = { nuts: 1, wheel: 1, disc: 1, cal: 1, hub: 1 };

    /* pose: x, yaw, roll, s Größe, open 0..1, winter, wear, clean, view {hh, cy} */
    function draw(o) {
      const W = cv.width, H = cv.height, asp = W / H, { hh, cy } = o.view, s = o.s, dist = 9, e = [0, 1.55, dist];
      const near = 2, far = 24, t = hh / dist, V = look(e, [0, 1.05, 0]);
      const sy = (cy - 1.05) / hh, P = [1 / (t * asp), 0, 0, 0, 0, 1 / t, 0, 0, 0, sy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0];
      const VP = mul(P, V), k = o.open, spread = o.spread || 1;
      const st = (a, b) => { const t = Math.min(1, Math.max(0, (k - a) / (b - a))); return t * t * (3 - 2 * t); }, off = st(.36, .62), back = st(.62, 1);
      const z = { nuts: k * 2.25 * spread, wheel: k * 1.42 * spread, disc: -.055 + back * .19 * spread, cal: -.055 - back * .23 * spread, hub: -.06 - k * 1.05 * spread }, up = { cal: back * .24 }, sideways = { cal: -off * .24 };
      const at = (g, flip) => { const d = z[g] * s, l = (up[g] || 0) * s, w = (sideways[g] || 0) * s; return place(o.x + Math.sin(o.yaw) * d + Math.cos(o.yaw) * w, s + l, Math.cos(o.yaw) * d - Math.sin(o.yaw) * w, o.yaw, g === "wheel" || g === "nuts" ? o.roll : 0, s, flip); };
      const c = [o.x * .8, .8, -.6], LV = look(c.map((v, i) => v + SUN[i] * 8), c), R = 4.4, LP = [1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -2 / 15, 0, 0, 0, -17 / 15, 1], L = mul(LP, LV);
      gl.enable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dark.p); gl.uniformMatrix4fv(dark.u.L, false, L);
      for (const p of parts) { if (p.k === 7) continue; gl.uniformMatrix4fv(dark.u.M, false, at(p.g)); gl.bindVertexArray(p.a); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(.1, .1, .11, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = main.u, I = place(0, 0, 0, 0, 0, 1); gl.useProgram(main.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, depth); gl.uniform1i(u.map, 0); gl.uniform1i(u.txt, 1);
      gl.uniformMatrix4fv(u.VP, false, VP); gl.uniformMatrix4fv(u.L, false, L); gl.uniform3fv(u.eye, e); gl.uniform3fv(u.sun, SUN);
      gl.uniform1f(u.winter, o.winter); gl.uniform1f(u.wear, o.wear); gl.uniform1f(u.clean, o.clean); gl.uniform1f(u.inside, 1 - k); gl.uniform1f(u.lift, 0); gl.uniform1f(u.line, o.line);
      gl.uniform3f(u.at, o.x + Math.sin(o.yaw) * z.wheel * s, o.yaw, Math.cos(o.yaw) * z.wheel * s);
      const put = (p, M) => { gl.uniform1i(u.mat, p.k); gl.uniformMatrix4fv(u.M, false, M); gl.bindVertexArray(p.a); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); };
      gl.uniform1f(u.mirror, 0); put({ ...wall, k: 20 }, I);
      /* Spiegelung im Boden: dasselbe Rad auf dem Kopf, darüber der fast deckende Boden */
      gl.uniform1f(u.mirror, 1); for (const p of parts) put(p, at(p.g, -1));
      gl.uniform1f(u.mirror, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); put({ ...floor, k: 21 }, I); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      for (const p of parts) put(p, at(p.g));
    }
    return { draw, letter, lost: () => gl.isContextLost() };
  }
  /* Vorab auf der Grafikkarte übersetzen, ohne zu warten. Danach ruft es weiter() auf. Bis dahin bleibt die Seite bedienbar. */
  rad.vorab = (cv, weiter) => {
    const gl = kontext(cv), ext = gl && gl.getExtension("KHR_parallel_shader_compile"); if (!ext) return weiter();
    const alle = [[VS, FS], [SVS, LEER]].map(([v, f]) => { const p = starten(gl, v, f); vorab.set(v, p); return p; });
    (function schau() { if (gl.isContextLost() || alle.every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) weiter(); else setTimeout(schau, 60); })();
  };
  return rad;
})();
