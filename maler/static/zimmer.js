/* Das Zimmer: fertige Bilder (alt, frisch, bewohnt) werden nach Metern an Wand und Boden überblendet.
   Rolle, Dielen und Lack folgen dem Scrollen. WebGL ohne Bibliothek, gezeichnet wird nur bei Änderung. */
function zimmer(cv) {
  "use strict";
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const FS = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D A,N,L,M,M0,Ro;uniform vec4 bild,sicht;uniform vec2 px;
uniform float wand,boden,tuer,wohn,wechsel;uniform vec3 farbe,vorher;uniform vec3 rolle;out vec4 O;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 hole(sampler2D t,vec2 uv,float hoch){return hoch>0.?textureLod(t,vec2(uv.x,.985),3.5).rgb:texture(t,uv).rgb;}
/* gestrichen: Licht der weißen Wand mal Farbe, im Schatten etwas satter */
vec3 streiche(vec3 n,vec3 f){return pow(clamp(lin(n)*f*1.42,0.,1.),vec3(1./2.2));}
void main(){
  vec2 s=gl_FragCoord.xy/px;s.y=s.y;vec2 P=mix(sicht.xy,sicht.zw,s);
  vec2 uv=(P-bild.xy)/(bild.zw-bild.xy);float hoch=max(0.,P.y-2.68);
  vec3 a=hole(A,uv,hoch),n=hole(N,uv,hoch);vec3 m=hoch>0.?vec3(1,0,0):texture(M,uv).rgb;
  float wd=clamp(m.r,0.,1.),bo=clamp(m.g,0.,1.),tu=clamp(m.b,0.,1.);
  if(abs(P.x-2.05)<.5&&P.y>1.98&&P.y<2.08){tu=max(tu,wd);wd=0.;}
  /* Wand: Bahnen von 25 cm, die Rolle fährt abwechselnd hinauf und hinunter */
  float faser=ns(P*vec2(26.,90.))*.5+ns(P*vec2(140.,30.))*.5;
  float k=floor((P.x+3.5)/.25),jetzt=floor(wand),f=fract(wand);
  float kante=(P.x+3.5)/.25-jetzt;
  float voll=smoothstep(.0,.06,-kante+.03*(ns(P.yy*vec2(9.,3.))-.5)+.14*(faser-.5));
  float yy=mod(jetzt,2.)<.5?mix(.02,2.85,f):mix(2.85,.02,f);
  float bahn=step(0.,kante)*step(kante,1.);float weit=mod(jetzt,2.)<.5?yy-P.y:P.y-yy;
  float strich=bahn*smoothstep(-.02,.03,weit+.10*(faser-.5));
  float w=max(voll,strich);if(hoch>0.||P.y>2.55+.05*ns(P.xx*vec2(5.,9.))+.03*faser)w=max(w,hoch>0.?1.:smoothstep(0.,.05,P.y-2.57));
  if(wand>=28.)w=1.;
  float wisch=smoothstep(0.,.05,(P.x+3.9)/7.8-1.06+wechsel*1.12+.012*(faser-.5)*2.);wisch=smoothstep(0.,.02,wechsel*8.2-4.1-P.x+.12*(ns(P.yy*vec2(7.,2.))-.5)+.12*(faser-.5));
  vec3 ton=mix(vorher,farbe,wisch);
  float nass=exp(-max(0.,-kante)*.9)*(wand<28.?1.:0.);
  vec3 neuW=streiche(n,ton*(1.-.16*nass));
  vec3 cW=mix(a,neuW,w);
  /* Boden: Diele für Diele, gleiche Teilung wie im Bild */
  vec3 cB=a;if(P.y<.02){float t=1.45/(1.45-P.y);vec2 q=vec2(P.x*t,9.*(1.-t));float r=floor(q.x/.15),off=h21(vec2(r,3.))*1.9,st=floor((q.y+off)/1.9);
    float teil=fract((q.y+off)/1.9);float dran=(r+27.)/54.+.05*(st+1.)/4.;float da=clamp((boden*1.12-dran)*22.,0.,1.);
    float an=da<=0.?0.:da>=1.?1.:step(teil,da*1.02);float saum=da>0.&&da<1.?smoothstep(.0,.09,abs(teil-da)):1.;
    float neben=clamp((boden*1.12-(dran-1./54.))*22.,0.,1.);
    cB=mix(a*(1.-.45*step(.99,neben)*(1.-an)*(1.-smoothstep(0.,.35,fract(q.x/.15)))*step(boden,.999)),n,an)*mix(.55,1.,saum);}
  /* Tür und Leisten: von oben nach unten lackiert */
  float g=2.16-tuer*2.25+.05*(ns(P.xx*vec2(60.,4.))-.5)+.03*sin(P.x*9.);
  vec3 cT=mix(a,n,smoothstep(-.012,.012,P.y-g));
  float rest=clamp(1.-wd-bo-tu,0.,1.);
  vec3 c=cW*wd+cB*bo+cT*tu+mix(a,n,smoothstep(.2,.9,boden))*rest;
  if(wohn>0.){vec3 l=hole(L,uv,hoch);float w0=hoch>0.?1.:texture(M0,uv).r;c=mix(c,mix(l,streiche(l,ton),w0),wohn);}
  /* Rolle mit Stiel und Schatten, der Stiel läuft nach unten aus dem Bild */
  if(rolle.z>0.){vec2 e=P-rolle.xy;vec2 q=vec2((e.x+.24)/.48,(e.y+.95)/1.097);
    vec2 z=q-vec2(.11,-.045);float sch=0.;for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++){vec2 x=z+vec2(float(i)*.028,float(j)*.014);if(x.x>0.&&x.x<1.&&x.y<1.)sch+=texture(Ro,vec2(x.x,max(x.y,.004))).a;}
    c*=1.-.036*sch*rolle.z*step(.0,P.y+.0)*1.;
    if(q.x>0.&&q.x<1.&&q.y<1.){vec4 r=texture(Ro,vec2(q.x,max(q.y,.004)));float ro=smoothstep(.80,.82,q.y)*step(.222,q.x)*step(q.x,.778);
      vec3 h=r.a>.01?r.rgb/r.a:r.rgb;h=mix(h,streiche(h*(.92+.16*ns(P*vec2(90.,160.)+wand*40.)),farbe),ro*step(.0,.5));c=mix(c,h,r.a*rolle.z);}}
  O=vec4(c,1.);
}`;
  const prog = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}"], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const U = {}, u = k => U[k] || (U[k] = gl.getUniformLocation(prog, k));
  /* Ausschnitt der Bilder an der Rückwand in Metern */
  const RECT = { quer: [-3.6, -1.35, 3.6, 2.7], hoch: [-2.25, -2.3, 2.75, 2.7] };
  let art = "", rect = RECT.quer;
  const einBild = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const tex = {};
  function lade(slot, img, mip) {
    if (tex[slot]) gl.deleteTexture(tex[slot]);
    tex[slot] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, tex[slot]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  ["A", "N", "L", "M", "M0", "Ro"].forEach((k, i) => gl.uniform1i(u(k), i));
  return {
    get rect() { return rect; },
    /* quer für breite, hoch für schmale Bildschirme. Das bewohnte Zimmer kommt nach. */
    async bilder(neu, spaeter) {
      if (neu === art) return;
      art = neu;
      const teile = [`${neu}-alt`, `${neu}-frisch`, null, `${neu}-flaechen`, null, "rolle"];
      const imgs = await Promise.all(teile.map(n => n && einBild(`static/${n}.webp`)));
      if (art !== neu) return;
      rect = RECT[neu];
      imgs.forEach((im, i) => im && lade(i, im, i < 3 || i === 5)); lade(2, imgs[1], false); lade(4, imgs[3], false);
      Promise.all([einBild(`static/${neu}-bewohnt.webp`), einBild(`static/${neu}-flaechen2.webp`)]).then(([l, m]) => { if (art === neu && !gl.isContextLost()) { lade(2, l, true); lade(4, m, false); spaeter(); } }).catch(() => {});
    },
    draw(o) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u("px"), cv.width, cv.height); gl.uniform4f(u("bild"), ...rect); gl.uniform4f(u("sicht"), ...o.sicht);
      for (const k of ["wand", "boden", "tuer", "wohn", "wechsel"]) gl.uniform1f(u(k), o[k]);
      gl.uniform3f(u("farbe"), ...o.farbe); gl.uniform3f(u("vorher"), ...o.vorher); gl.uniform3f(u("rolle"), ...o.rolle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
