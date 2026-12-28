/* Ein Leinentuch mit drei festen Stellen. Je Stelle ein Wert von 1 (fest gezogen) bis 0 (glatt). Der Finger glättet, wo er streicht. */
async function tuch(cv) {
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 R;uniform vec3 V;uniform vec3 S;uniform sampler2D M;uniform float Q;
const vec2 K0=vec2(.62,.30),K1=vec2(1.62,-.22),K2=vec2(2.55,.34);
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float knot(vec2 p,vec2 k,float s,float o){
  vec2 d=p-k;float r=length(d);if(s<.002||r>1.5)return 0.;
  float a=atan(d.y,d.x)+o+s*2.1*exp(-r*5.);
  float w=ns(d*3.1+o*7.)*2.4;
  float f=sin(a*9.+w)*.62+sin(a*16.-w*1.7+o)*.3+sin(a*5.+w*.6)*.42;
  f=f>0.?f:f*.72;
  float env=smoothstep(.0,.16,r)*exp(-r*2.35)*(1.-smoothstep(1.05,1.5,r));
  return s*(f*env*.098-.055*exp(-r*r*150.)+.03*exp(-(r-.085)*(r-.085)*900.));}
float smth(vec2 p){return texture2D(M,vec2(p.x/3.2,.5+p.y/1.8)).r;}
float H(vec2 p){
  float g=1.-smth(p)*.96,t=max(S.x,max(S.y,S.z));
  float h=knot(p,K0,S.x*g,.3)+knot(p,K1,S.y*g,1.9)+knot(p,K2,S.z*g,4.1);
  h+=(ns(p*2.6+3.)-.5)*.05*(.25+.75*t*g)+sin(p.x*2.1+p.y*3.4+ns(p*1.3)*2.)*.03;
  h+=(ns(p*11.)-.5)*.005*(.3+t*g);
  return h;}
void main(){
  float px=V.z/R.y;vec2 p=V.xy+(gl_FragCoord.xy-.5*R)*px;
  float e=max(px*1.2,.0022),h=H(p);
  vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*1.55,1.));
  vec3 L=normalize(vec3(-.62,.56,.52));
  float sh=1.;
  if(Q>.5){float t=.012;for(int i=0;i<7;i++){float q=H(p+L.xy*t)-h-L.z*t*.62;sh=min(sh,1.-smoothstep(0.,.016+t*.1,q));t*=1.55;}}
  /* Gewebe folgt den Falten */
  vec2 q=(p+g*.028)*560.;float fine=1.-smoothstep(.22,.6,560.*px/3.14159);
  float sl=ns(vec2(q.x*.02,q.y*.36))*.5+ns(vec2(q.x*.36,q.y*.02))*.5;
  float wv=(sin(q.x)*sin(q.y)*.5+.5)*fine+(1.-fine)*.5;
  float dif=max(0.,dot(n,L)*.82+.18)*mix(.34,1.,sh),ao=clamp(.74+h*4.6,.35,1.12);
  vec3 c=mix(vec3(.026,.098,.072),vec3(.05,.165,.122),sl);
  vec3 col=c*(vec3(1.,.95,.84)*dif*2.55+vec3(.42,.6,.62)*.42*ao);
  col*=.8+.34*wv;
  float rim=pow(1.-n.z,2.2);col+=vec3(.12,.22,.17)*rim*.55*sh;
  vec3 hv=normalize(L+vec3(0,0,1));col+=vec3(.2,.24,.18)*pow(max(0.,dot(n,hv)),22.)*.2*sh;
  col=col/(1.+col*.55);
  gl_FragColor=vec4(pow(col,vec3(1./2.2))+(hs(gl_FragCoord.xy)-.5)/200.,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  /* Die Grafikkarte übersetzt im Hintergrund, die Seite bleibt solange bedienbar */
  const neben = gl.getExtension("KHR_parallel_shader_compile");
  while (neben && !gl.isContextLost() && !gl.getProgramParameter(pr, neben.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 60));
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), uR = u("R"), uV = u("V"), uS = u("S"), uQ = u("Q");
  /* Karte der geglätteten Stellen, klein und weich */
  const m = document.createElement("canvas"), x = m.getContext("2d"); m.width = 256; m.height = 144; x.fillStyle = "#000"; x.fillRect(0, 0, 256, 144);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const send = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); send();
  let view = [1.3, 0, 1.5], fresh = false;
  return {
    /* Punkt auf der Leinwand in CSS-Pixeln */
    streich(px, py, w, h) {
      const k = view[2] / h, X = (view[0] + (px - w / 2) * k) / 3.2 * 256, Y = (.5 - (view[1] + (h / 2 - py) * k) / 1.8) * 144, r = 17;
      const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); fresh = true;
    },
    draw(v, s, schatten = true) {
      view = v; if (fresh) { send(); fresh = false; }
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform3fv(uV, v); gl.uniform3fv(uS, s); gl.uniform1f(uQ, schatten ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
