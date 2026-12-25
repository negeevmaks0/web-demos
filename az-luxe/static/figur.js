/* Figur: ein Netz mit gebackenem Licht, gezeichnet mit WebGL2, nur wenn sich etwas ändert. Daten: figur-frau.js, figur-mann.js (werkzeug/figur.py).
   Die Zonen rechnet der Shader aus der Lage am Körper, darum sind ihre Ränder glatt. */
function figur(cv, beiZone) {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return null;
  const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 h; layout(location=3) in vec3 m;
uniform vec4 blick, bild; uniform vec4 lupe; uniform vec2 mitte; out vec3 N, O, B; out vec4 L; out vec3 M;
void main(){ float c=blick.x,s=blick.y,D=blick.z; O=p*blick.w; N=n; L=h*127./64.; M=m*vec3(.02,.01,.02);
 vec3 q=vec3(O.x*c+O.z*s,O.y,-O.x*s+O.z*c); B=q; float d=D-q.z; vec2 xy=vec2((q.x-mitte.x)*bild.x,(q.y-mitte.y)*bild.y)+bild.zw*d; xy=(xy-lupe.xy*d)*lupe.zw;
 gl_Position=vec4(xy,3.*d-12.,d); }`;
  const FS = `#version 300 es
precision highp float; in vec3 N, O, B; in vec4 L; in vec3 M; uniform vec4 blick; uniform float Z[17], Y[17], H, wer; uniform int modus; out vec4 o; float w[17];
float s(float x){ return smoothstep(-.0035,.0035,x); }
float g(float x,float b){ x/=b; return exp(-x*x); }
float F1; float linie(float x,float b){ float f=F1; return clamp((b-abs(x))/f+.5,0.,1.)*min(1.,b*2./f); }
vec3 kopf(){ return (O-vec3(0.,mix(1.702,1.605,wer),.02))/mix(1.05,1.,wer); }
void zonen(vec3 u){
 float x=abs(O.x),y=O.y,z=O.z,f=s(z+.012),haar=smoothstep(-.001,.001,M.y); for(int i=0;i<17;i++) w[i]=0.;
 float arm=s(M.z);
 float hals=s(y-1.452-H+.35*max(x-.05,0.)), ges=s(u.y+.104-(.078-u.z)*.80)*s(u.z-.006); w[1]=hals*ges*(1.-haar); w[2]=hals*(1.-ges)*(1.-haar);
 float r=1.-hals, a=r*arm, t=r*(1.-arm);
 float el=s(y-mix(1.150,1.104,wer)), ha=s(mix(.900,.866,wer)-y); w[6]=a*el; w[7]=a*(1.-el)*(1.-ha); w[8]=a*(1.-el)*ha;
 float leiste=.735+max(x-.012,0.)*1.55; float unten=s(mix(.92,.905,wer)+.7*x*x-y), bik=s(y-leiste)*unten*f, bein=f*unten*(1.-s(y-leiste))+(1.-f)*s(.802-y);
 float knie=s(mix(.52,.49,wer)-y), fuss=s(mix(.098,.088,wer)-y); w[12]=t*bik; w[14]=t*bein*(1.-knie); w[15]=t*bein*knie*(1.-fuss); w[16]=t*bein*knie*fuss;
 float v=t*f*(1.-unten), de=s(y-1.324-H-.5*x*x), br=s(y-1.172-H); w[3]=v*de; w[4]=v*(1.-de)*br; w[9]=v*(1.-br);
 float b=t*(1.-f)*(1.-s(.802-y)), or=s(y-1.17-H), po=s(.962-y); w[10]=b*or; w[11]=b*(1.-or)*(1.-po); w[13]=b*po;
 vec2 q=vec2(x-mix(.190,.150,wer),y-mix(1.372,1.312,wer)); float ac=s(.043*mix(1.15,1.,wer)-length(q*vec2(1.05,.92))); for(int i=0;i<17;i++) w[i]*=1.-ac; w[5]=ac; }
vec3 aufObj(vec3 l){ float c=blick.x,k=blick.y; return vec3(l.x*c-l.z*k,l.y,l.x*k+l.z*c); }
float frei(vec3 l){ return clamp(L.x+dot(L.yzw,l),0.,1.); }
float rausch(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(fract(sin(i*12.9898)*43758.5),fract(sin((i+1.)*12.9898)*43758.5),f); }
void main(){
 vec3 u=kopf(); F1=length(fwidth(O))*.7; zonen(u);
 if(modus==1){ int k=0; float b=.3; for(int i=1;i<17;i++) if(w[i]>b){ b=w[i]; k=i; } o=vec4(float(k)/255.,0.,0.,1.); return; }
 float z1=0.,z2=0.; for(int i=1;i<17;i++){ z1+=w[i]*Z[i]; z2+=w[i]*Y[i]; }
 vec3 n=normalize(N), e=aufObj(vec3(-B.x,mix(.95,B.y,.0)-B.y,blick.z-B.z)); e=normalize(e);
 float haar=smoothstep(mix(-.0016,-.0009,wer),mix(mix(.0050,.0012,smoothstep(.0,.045,u.y)),.0009,wer),M.y), stoff=smoothstep(-.0007,.0007,M.x)*(1.-haar), vorn=smoothstep(.035,.045,u.z)*smoothstep(-.12,-.10,u.y);
 vec3 T=vec3(0.); float faser=0.;
 if(haar>.01){ vec3 b=mix(vec3(0.,.125,-.035),vec3(0.,.046,-.112),wer); float dut=wer*smoothstep(.052,.034,length(u-b)); T=normalize(b-u+1e-4); float ph=atan(u.x,(u.y-.010)*.95+(u.z+.01)*.35); vec3 k=u-b; if(wer<.5){ float ob=smoothstep(.030,.088,u.y+.25*u.z); ph=mix(atan(u.x,u.z+.035),(u.x+.30*u.z+.006*sin(u.z*55.))*14.,ob); T=normalize(mix(T,vec3(.29,-.1,-.95),ob)); } ph=mix(ph*46.,length(k.xy)*900.+atan(k.x,k.y)*3.,dut);
  faser=rausch(ph)*.6+rausch(ph*2.7)*.4; n=normalize(n+aufObj(vec3(1.,0.,0.))*(faser-.5)*.22*haar); if(dut>.5) T=normalize(cross(normalize(k),vec3(0.,0.,1.))+1e-4); }
 float nv=max(dot(n,e),0.), rand=pow(1.-nv,3.);
 vec3 haut=vec3(.80,.575,.455); float rot=.30*g(length(vec2(abs(u.x)-.043,u.y+.026)),.020)*step(.02,u.z)+.22*g(length(vec2(abs(O.x)-.08,O.y-mix(.53,.50,wer))),.035)+.35*smoothstep(mix(.80,.77,wer),mix(.72,.70,wer),O.y)*step(.24,abs(O.x))+.25*smoothstep(.04,.0,O.y);
 haut=mix(haut,vec3(.72,.40,.31),rot);
 { vec3 ohne=haut; float x=abs(u.x), t=(x-.0305)/.0150, i=smoothstep(1.05,.9,abs(t));
  vec2 m=vec2(u.x/.0215,(u.y+.0620)/(.0088-.0016*g(u.x,.004)*step(-.062,u.y))); haut=mix(haut,mix(vec3(.50,.20,.16),vec3(.66,.34,.28),.25*wer),smoothstep(1.12,.86,dot(m,m))*mix(.38,.72,wer));
  haut*=1.-.72*linie(u.y+.0624+.0010*g(u.x,.005)-.10*abs(u.x)*abs(u.x)/.02,.0006)*smoothstep(.022,.018,x);
  haut=mix(haut,vec3(.46,.25,.18),.30*i*smoothstep(-.009,-.002,u.y)*smoothstep(.016,.006,u.y));
  haut=mix(haut,vec3(.045,.022,.014),.86*linie(u.y+.0072-.0050*t*t,.0010*(1.25-.7*t*t)*mix(.7,1.,wer))*i);
  float tb=(x-.030)/.0185, yb=.0222+.0020*tb-.0042*tb*tb; haut=mix(haut,vec3(.10,.050,.030),mix(.72,.60,wer)*smoothstep(1.,.35,abs(u.y-yb)/(.0031*mix(1.35,1.,wer)*(1.12-.5*tb)))*smoothstep(1.,.80,abs(tb))); haut=mix(ohne,haut,vorn); }
 vec3 tuch=vec3(.120,.054,.029)*(1.-.45*(1.-smoothstep(.0,.0012,abs(M.x-.0045)))); vec3 alb=mix(haut,tuch,stoff); alb=mix(alb,mix(vec3(.040,.019,.011),vec3(.105,.052,.028),faser),haar);
 vec3 gold=vec3(.88,.46,.15); float zg=clamp(z1+z2*(1.-z1),0.,1.); alb=mix(alb,gold,zg*.80*(1.-.18*stoff));
 vec3 k=aufObj(normalize(vec3(-.58,.60,.56))), f=aufObj(normalize(vec3(.80,.10,.60))), r1=aufObj(normalize(vec3(.78,.34,-.52))), r2=aufObj(normalize(vec3(-.86,.10,-.50)));
 float vk=smoothstep(.0,1.,frei(k)), dk=dot(n,k); vec3 W=mix(vec3(.38,.17,.11),vec3(.12),max(stoff,haar)), dif=clamp((dk+W)/(1.+W),0.,1.); dif*=dif*.35+.65;
 float ao=clamp(L.x+dot(L.yzw,n)*.55,0.,1.); vec3 aof=pow(vec3(max(ao,.02)),mix(vec3(.85,1.25,1.45),vec3(1.3),max(stoff,haar)));
 vec3 c=alb*dif*pow(vec3(vk),vec3(.75,1.,1.1))*vec3(1.,.88,.75)*1.26;
 c+=alb*clamp((dot(n,f)+.35)/1.35,0.,1.)*frei(f)*vec3(.72,.52,.42)*.40;
 c+=alb*mix(vec3(.120,.068,.046),vec3(.40,.315,.265),n.y*.5+.5)*aof*.62;
 float d1=max(dot(n,r1),0.), d2=max(dot(n,r2),0.); c+=(alb*.8+.06)*(d1*frei(r1)*vec3(1.,.70,.44)*1.9+d2*frei(r2)*vec3(1.,.80,.62)*.75);
 c+=vec3(.62,.20,.095)*rand*(.10+.30*dif)*ao*(1.-haar)*(1.-stoff);
 vec3 hv=normalize(k+e), hf=normalize(f+e); float hn=max(dot(n,hv),0.), fr=.035+.6*pow(1.-max(dot(e,hv),0.),5.);
 float gl=(pow(hn,26.)*.55+pow(hn,110.)*.75)*(1.-stoff)*(1.-haar); c+=vec3(1.,.93,.84)*gl*fr*vk*3.6*(1.+zg*1.6)+vec3(1.,.85,.7)*pow(max(dot(n,hf),0.),34.)*.035*(1.-stoff)*(1.-haar)*ao;
 c+=vec3(.55,.36,.25)*stoff*rand*.35*ao;
 if(haar>.01){ float th=dot(T,hv), sp=pow(max(1.-th*th,0.),46.)*(.35+faser), t2=dot(T,normalize(r1+e)); c+=haar*(vec3(.62,.40,.25)*sp*vk*.34+vec3(1.,.62,.36)*pow(max(1.-t2*t2,0.),20.)*.10*faser*frei(r1)); }
 c+=gold*zg*(.10+.10*dif.g); float kante=4.*z1*(1.-z1); c+=vec3(1.,.78,.42)*kante*kante*.30*(1.-z2);
 c*=1.05; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c,1.); }`;
  const BS = `#version 300 es
precision highp float; in vec3 O; uniform vec4 fuss; out vec4 o;
void main(){ float r=length(O.xz), a=0.; for(float q=-1.;q<2.;q+=2.){ vec2 d=O.xz-vec2(q*fuss.x,fuss.y+(q<0.?.012:0.)); d.x-=q*d.y*.2; d/=vec2(.043,.118)*fuss.z; a=max(a,exp(-dot(d,d)*.9)); }
 float l=exp(-r*r*7.)*smoothstep(.62,.30,r); a=clamp(a*.86+.40*exp(-r*r*16.),0.,.94)*smoothstep(.62,.2,r); o=vec4(vec3(.36,.215,.13)*l*(1.-a),a*.9+l*.25*(1.-a)); }`;
  const BV = VS.replace("O=p*blick.w; N=n;", "O=p; N=n;");
  const prog = (v, f) => {
    const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("Figur:", gl.getProgramInfoLog(p) || gl.getError()); return null; }
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const haupt = prog(VS, FS), boden = haupt && prog(BV, BS); if (!boden) return null;
  const D = 4.6, ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches, netze = {}, V0 = .36;
  let M = null, frau = true, raf = 0, sicht = true, zuletzt = 0, inset = 0, nahe = null, oben = 0, unten = 0, rechts = 0, fein = 2, traege = 0, ziel = V0, schwung = 0;
  const S = { w: ruhig ? V0 : V0 + .9, f: 0, y: .9, o: 0 }, Z = new Float32Array(17), Zs = new Float32Array(17), Y = new Float32Array(17), Ys = new Float32Array(17); let hell = 0;

  const flaeche = gl.createVertexArray(); gl.bindVertexArray(flaeche); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.7, 0, -.7, .7, 0, -.7, -.7, 0, .7, .7, 0, .7]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  /* kleine Leinwand für die Frage: welche Zone liegt unter dem Finger */
  const K = 15, tb = gl.createFramebuffer(); { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, K, K); const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, K, K);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function lesen(name) {
    if (netze[name]) return netze[name];
    const b = Uint8Array.from(atob(window.FIGUR[name]), c => c.charCodeAt(0)), d = new DataView(b.buffer), nv = d.getUint32(4, true), nq = d.getUint32(8, true), top = d.getFloat32(12, true);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); let o = 16;
    const attr = (i, n, typ, groesse, schritt) => { const roh = b.subarray(o, o + nv * n * groesse); o += nv * n * groesse; let x = roh; if (schritt !== n * groesse) { x = new Uint8Array(nv * schritt); for (let k = 0; k < nv; k++) for (let j = 0; j < n * groesse; j++) x[k * schritt + j] = roh[k * n * groesse + j]; }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, x, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, typ, true, schritt, 0); };
    attr(0, 3, gl.SHORT, 2, 8); attr(1, 3, gl.BYTE, 1, 4); attr(2, 4, gl.BYTE, 1, 4);
    const m = new Uint8Array(nv * 4); for (let k = 0; k < nv; k++) for (let j = 0; j < 3; j++) m[k * 4 + j] = b[o + nv * j + k]; o += nv * 3; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m, gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.BYTE, true, 4, 0);
    const ix = new Uint16Array(nq * 6), zahl = () => { let x = 0, s = 0, c; do { c = b[o++]; x |= (c & 127) << s; s += 7; } while (c & 128); return x & 1 ? -(x + 1) / 2 : x / 2; };
    for (let k = 0, a = 0; k < nq; k++) { a += zahl(); const p = a + zahl(), q = a + zahl(), r = a + zahl(); ix.set([a, p, q, a, q, r], k * 6); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); delete window.FIGUR[name];
    return netze[name] = { vao, n: nq * 6, top };
  }
  /* Bildausschnitt: ganze Figur, oder näher an der offenen Körperstelle, immer im freien Teil über der Tafel */
  function rahmen() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return null; const zu = inset || unten, r = Math.max(.25, 1 - (zu + oben) / h), hoch = (M.top + .11) / 2, voll = Math.min(D * (1 - (oben + unten) / h) / hoch, D * w / h / .43), o = (zu - oben) / h;
    if (!nahe) return { f: Math.min(voll, D * r / hoch), y: M.top / 2 - .01, o };
    const [a, b] = nahe, halb = Math.max(.2, (b - a) / 2 * 1.3); return { f: Math.min(voll * (inset ? 2 : 1.4), Math.max(D * r / halb, D * r / hoch)), y: inset ? (a + b) / 2 : M.top / 2 + ((a + b) / 2 - M.top / 2) * .75, o };
  }
  function setze(P, lupe) {
    const h = cv.clientHeight, w = cv.clientWidth, u = P.u; gl.useProgram(P.p); gl.uniform4f(u.blick, Math.cos(S.w), Math.sin(S.w), D, 65534 / 32767 / 1); gl.uniform4f(u.bild, S.f * h / w, S.f, rechts, S.o); gl.uniform2f(u.mitte, 0, S.y); gl.uniform4f(u.lupe, ...lupe);
  }
  function koerper(lupe, modus) {
    setze(haupt, lupe); const u = haupt.u; gl.uniform1fv(u.Z, Z); gl.uniform1fv(u.Y, Y); gl.uniform1f(u.H, frau ? 0 : .072); gl.uniform1f(u.wer, frau ? 1 : 0); gl.uniform1i(u.modus, modus);
    gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(M.vao); gl.drawElements(gl.TRIANGLES, M.n, gl.UNSIGNED_SHORT, 0);
  }
  function draw(t) {
    if (!M) return false; const R = rahmen(); if (!R) return false; const d = Math.min(devicePixelRatio || 1, fein), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    /* schafft das Handy keine 60 Bilder, wird erst die Auflösung kleiner */
    if (zuletzt && t - zuletzt < 200) { traege = traege * .9 + (t - zuletzt) * .1; if (traege > 22 && fein > 1.25) { fein -= .25; traege = 0; } }
    const dt = Math.min(50, t - zuletzt || 16); zuletzt = t; const k = ruhig ? 1 : 1 - Math.exp(-dt / 150), kz = ruhig ? 1 : 1 - Math.exp(-dt / 90); let mehr = false; if (!S.f) Object.assign(S, R);
    const zu = (o, n, z, k, eps) => { const f = z - o[n]; if (Math.abs(f) < eps) o[n] = z; else { o[n] += f * k; mehr = true; } };
    if (Math.abs(schwung) > .0002 && !zug) { ziel += schwung * dt; schwung *= Math.exp(-dt / 220); mehr = true; }
    zu(S, "w", ziel, zug ? Math.max(k, .5) : k, .0008); zu(S, "f", R.f, k, .004); zu(S, "y", R.y, k, .0004); zu(S, "o", R.o, k, .0008); for (let i = 1; i < 17; i++) { zu(Z, i, Zs[i], kz, .004); zu(Y, i, Ys[i], kz, .004); }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const ganz = [0, 0, 1, 1];
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); setze(boden, ganz); gl.uniform4f(boden.u.fuss, frau ? .088 : .121, .042, frau ? 1 : 1.08, 0); gl.bindVertexArray(flaeche); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
    koerper(ganz, 0); return mehr;
  }
  function lauf(t) { raf = 0; if (sicht && draw(t)) kick(); else zuletzt = 0; }
  function kick() { if (!raf) raf = requestAnimationFrame(lauf); }
  function treffer(x, y) {
    if (!M || !S.f) return 0; const b = cv.getBoundingClientRect(), X = (x - b.left) / b.width * 2 - 1, Y1 = 1 - (y - b.top) / b.height * 2, px = 26; // Fenster von 26 Pixeln
    gl.bindFramebuffer(gl.FRAMEBUFFER, tb); gl.viewport(0, 0, K, K); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); koerper([X, Y1, b.width / px, b.height / px], 1);
    const a = new Uint8Array(K * K * 4); gl.readPixels(0, 0, K, K, gl.RGBA, gl.UNSIGNED_BYTE, a); gl.bindFramebuffer(gl.FRAMEBUFFER, null); kick();
    let best = 1e9, z = 0; for (let i = 0; i < K * K; i++) if (a[i * 4]) { const u = i % K - 7, v = (i / K | 0) - 7, d = u * u + v * v; if (d < best) { best = d; z = a[i * 4]; } } return z;
  }
  let zug = null, maus = 0;
  const zeige = z => { if (z !== hell) { hell = z; beiZone(z, false); } cv.style.cursor = z ? "pointer" : "grab"; };
  cv.addEventListener("pointerdown", e => { if (e.button) return; zug = { x: e.clientX, y: e.clientY, w: ziel, da: false, lx: e.clientX, t: e.timeStamp }; gezogen = false; schwung = 0; });
  addEventListener("pointermove", e => {
    if (zug) {
      const dx = e.clientX - zug.x; if (!zug.da && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - zug.y)) { zug.da = gezogen = true; zug.x = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch {} cv.style.cursor = "grabbing"; return; }
      if (zug.da) { const v = (e.clientX - zug.lx) * .0095 / Math.max(6, e.timeStamp - zug.t); schwung = schwung * .5 + v * .5; zug.lx = e.clientX; zug.t = e.timeStamp; ziel = zug.w + (e.clientX - zug.x) * .0095; kick(); } return;
    }
    if (e.pointerType === "mouse" && e.target === cv && !maus) { const { clientX, clientY } = e; maus = requestAnimationFrame(() => { maus = 0; if (!zug) zeige(treffer(clientX, clientY)); }); }
  }, { passive: true });
  addEventListener("pointerup", e => { if (!zug) return; const z = zug; zug = null; if (z.da) { if (ruhig || e.timeStamp - z.t > 80) schwung = 0; cv.style.cursor = "grab"; kick(); beiZone(-1, false); } });
  /* erst beim Klick antworten, sonst trifft derselbe Finger gleich die Tafel, die aufgeht */
  let gezogen = false; cv.addEventListener("click", e => { if (!gezogen) beiZone(treffer(e.clientX, e.clientY), true); });
  addEventListener("pointercancel", () => { zug = null; schwung = 0; });
  cv.addEventListener("pointerleave", () => { if (!zug) zeige(0); });
  cv.addEventListener("webglcontextlost", () => { M = null; beiZone(-2, false); });
  new IntersectionObserver(l => { sicht = l[0].isIntersecting; if (sicht) kick(); }).observe(cv);
  new ResizeObserver(kick).observe(cv);
  return {
    laden(name) { frau = name === "frau"; M = lesen(name); kick(); },
    /* gewählt: volles Gold; offen: zarter Schimmer */
    zonen(gewaehlt, offen) { for (let i = 1; i < 17; i++) { Zs[i] = gewaehlt.has(i) ? 1 : 0; Ys[i] = offen.has(i) ? .55 : 0; } kick(); },
    rand(o, u, r) { oben = o; unten = u; rechts = r; kick(); },
    nah(bereich, unten) { nahe = bereich && bereich.map(y => frau ? y : y + .06); inset = unten || 0; kick(); },
    drehe(w) { schwung = 0; ziel = w + Math.round((ziel - w) / (2 * Math.PI)) * 2 * Math.PI; kick(); },
    hinten: () => Math.cos(ziel) < 0,
    bild(w, z, breite, hoehe, f, y) { Object.assign(S, { w, f, y, o: 0 }); Z.fill(0); Y.fill(0); z.forEach(i => { Z[i] = 1; }); const c = cv.style; c.width = breite + "px"; c.height = hoehe + "px"; const r = rahmen; rahmen = () => ({ f, y, o: 0 }); ziel = w; Zs.set(Z); Ys.fill(0); draw(performance.now()); const u = cv.toDataURL("image/png"); rahmen = r; return u; }
  };
}
