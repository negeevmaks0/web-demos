/* Figur aus Lichtlinien: ein Netz mit Zonen, gezeichnet mit WebGL2. Daten in figur-frau.js und figur-mann.js (werkzeug/figur.py). */
function figur(cv, beiZone) {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const VS = `#version 300 es
in vec3 p; in vec3 n; in vec2 an; uniform vec4 blick; uniform vec4 raum; out vec3 N; out vec3 P; out vec2 A;
void main(){ float c=blick.x,s=blick.y; vec3 q=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); N=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c); P=vec3(q.x,p.y,q.z); A=an;
 float w=1.-q.z*.16; gl_Position=vec4((q.x*raum.x+raum.z)*1.,(q.y*raum.y+raum.w),-q.z*.9*w,1.); gl_Position.xy*=1.; }`;
  const FS = `#version 300 es
precision highp float; in vec3 N; in vec3 P; in vec2 A; uniform float zeit; uniform float fein; out vec4 o;
float linie(float h,float dicke){ float f=fwidth(h); float d=abs(fract(h)-.5); return 1.-smoothstep(dicke*f,(dicke+1.)*f,.5-d); }
void main(){ vec3 n=normalize(N); float steil=1.-abs(n.y); float rand=pow(1.-max(n.z,0.),2.6);
 float licht=max(dot(n,normalize(vec3(-.55,.45,.62))),0.); float gegen=max(dot(n,normalize(vec3(.85,.15,-.1))),0.);
 vec3 c=vec3(.105,.066,.045)+vec3(.20,.115,.07)*licht*licht+vec3(.30,.17,.095)*gegen*gegen*.7+vec3(.62,.40,.22)*rand*.42;
 float h=P.y*fein; float l=linie(h,.55);
 float kante=max(fwidth(A.x),.03); float a=smoothstep(.5-kante,.5+kante,A.x); float zeig=smoothstep(.42,.58,A.y)*(1.-a);
 c+=vec3(.86,.60,.36)*l*(.16+.62*licht+.45*gegen+.35*rand)*(1.-a*.6);
 float scan=exp(-pow((fract(P.y*.9-zeit*.16)-.5)*9.,2.));
 float m=linie(h*2.,.7);
 vec3 warm=vec3(.74,.46,.27)*(.36+.62*licht+.26*gegen)+vec3(.95,.74,.50)*m*(.14+.30*licht)+vec3(1.,.78,.50)*rand*.34+vec3(.9,.66,.40)*scan*.20;
 c=mix(c,warm,a)+vec3(.30,.19,.10)*zeig*(.5+licht); c+=vec3(1.,.74,.42)*exp(-pow((A.x-.5)*7.,2.))*.35;
 float fuss=smoothstep(-.02,.10,P.y); o=vec4(c*mix(.55,1.,fuss),1.); }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  ["p", "n", "an"].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); const U = Object.fromEntries(["blick", "raum", "zeit", "fein"].map(u => [u, gl.getUniformLocation(pr, u)]));
  gl.enable(gl.DEPTH_TEST);
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, netze = {};
  let M = null, an = new Set(), zeigt = 0, winkel = .42, ziel = .42, frei = !calm, raf = 0, t0 = 0, R = [1, 1, 0, 0], sicht = true;

  function lesen(name) {
    if (netze[name]) return netze[name];
    const b = Uint8Array.from(atob(window.FIGUR[name]), c => c.charCodeAt(0)), d = new DataView(b.buffer), nv = d.getUint32(4, true), nf = d.getUint32(8, true);
    const q = new Int16Array(b.buffer, 12, nv * 3), nor = new Int8Array(b.buffer, 12 + nv * 6, nv * 3), zo = new Uint8Array(b.buffer, 12 + nv * 9, nv);
    let o = 12 + nv * 10; o += (4 - o % 4) % 4; const ix = new Uint16Array(b.buffer, o, nf * 3);
    const v = new Float32Array(nv * 3); let top = 0; for (let i = 0; i < nv * 3; i++) v[i] = q[i] / 32767 * 2; for (let i = 1; i < nv * 3; i += 3) top = Math.max(top, v[i]);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = (i, x, size, typ, norm, mode) => { const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, x, mode || gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, typ, norm, 0, 0); return B; };
    const w = new Float32Array(nv * 2);
    buf(0, v, 3, gl.FLOAT, false); const nn = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) nn.set(nor.subarray(i * 3, i * 3 + 3), i * 4);
    { const B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, nn, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0); }
    const wb = buf(2, w, 2, gl.FLOAT, false, gl.DYNAMIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    return netze[name] = { vao, v, nor, zo, w, wb, ix: ix.slice(), soll: new Float32Array(nv * 2), n: nf * 3, nv, top };
  }
  function groesse() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return false;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
    const s = Math.min(1.86 / M.top, 2 * (w / h) / .74); R = [s * h / w * .97, s, 0, -s * M.top / 2]; return true;
  }
  /* Zielwerte je Punkt, über die Nachbarn geglättet, damit die Ränder der Zonen rund werden */
  function ziele() {
    if (!M) return; const n = M.nv, I = M.ix; let a = new Float32Array(n * 2), z = new Float32Array(n);
    for (let i = 0; i < n; i++) { const o = M.zo[i]; a[i * 2] = an.has(o) ? 1 : 0; a[i * 2 + 1] = o && o === zeigt ? 1 : 0; }
    for (let r = 0; r < 5; r++) {
      const b = a.slice(); z.fill(1);
      for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const p = I[i + k], q = I[i + (k + 1) % 3]; b[p * 2] += a[q * 2]; b[p * 2 + 1] += a[q * 2 + 1]; z[p]++; }
      for (let i = 0; i < n; i++) { b[i * 2] /= z[i]; b[i * 2 + 1] /= z[i]; } a = b;
    }
    M.soll = a;
  }
  function draw(t) {
    if (!M || !groesse()) return false; let mehr = false;
    for (let i = 0; i < M.w.length; i++) { const s = M.soll[i], x = M.w[i]; if (x !== s) { const y = calm ? s : x + (s - x) * .16; M.w[i] = Math.abs(y - s) < .004 ? s : y; mehr = true; } }
    gl.bindVertexArray(M.vao); if (mehr) { gl.bindBuffer(gl.ARRAY_BUFFER, M.wb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, M.w); }
    if (frei) ziel = .42 + Math.sin(t / 2600) * .34;
    const f = ziel - winkel; winkel += calm ? f : f * .09; if (Math.abs(f) > .001) mehr = true;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(U.blick, Math.cos(winkel), Math.sin(winkel), 0, 0); gl.uniform4f(U.raum, ...R); gl.uniform1f(U.zeit, calm ? 0 : t / 1000); gl.uniform1f(U.fein, cv.clientHeight > 560 ? 64 : 46);
    gl.drawElements(gl.TRIANGLES, M.n, gl.UNSIGNED_SHORT, 0);
    return mehr || frei || an.size && !calm;
  }
  function lauf(t) { raf = 0; if (sicht && draw(t)) kick(); }
  function kick() { if (!raf) raf = requestAnimationFrame(lauf); }
  /* Welche Zone liegt unter dem Finger: nächster sichtbarer Punkt des Netzes */
  function treffer(x, y) {
    if (!M) return 0; const b = cv.getBoundingClientRect(), X = (x - b.left) / b.width * 2 - 1, Y = 1 - (y - b.top) / b.height * 2, c = Math.cos(winkel), s = Math.sin(winkel);
    const rx = 15 / b.width * 2, ry = 15 / b.height * 2; let best = 9, zone = 0, tief = -9; const nah = [];
    for (let i = 0; i < M.nv; i++) {
      const px = M.v[i * 3], py = M.v[i * 3 + 1], pz = M.v[i * 3 + 2], nz = -M.nor[i * 3] * s + M.nor[i * 3 + 2] * c; if (nz < 0) continue;
      const dx = ((px * c + pz * s) * R[0] + R[2] - X) / rx, dy = (py * R[1] + R[3] - Y) / ry, d = dx * dx + dy * dy; if (d > 1) continue;
      const z = -px * s + pz * c; nah.push([d, z, M.zo[i]]); if (z > tief) tief = z;
    }
    for (const [d, z, o] of nah) if (z > tief - .07 && d < best) { best = d; zone = o; } return zone;
  }
  let zug = null;
  cv.addEventListener("pointerdown", e => { zug = [e.clientX, e.clientY, winkel, false]; });
  addEventListener("pointermove", e => {
    if (zug) { const dx = e.clientX - zug[0]; if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - zug[1])) { if (!zug[3]) cv.setPointerCapture(e.pointerId); zug[3] = true; } if (zug[3]) { frei = false; ziel = zug[2] + dx * .011; kick(); } return; }
    if (e.pointerType === "mouse" && e.target === cv) { const z = treffer(e.clientX, e.clientY); if (z !== zeigt) { zeigt = z; ziele(); beiZone(z, false); kick(); } cv.style.cursor = z ? "pointer" : "grab"; }
  }, { passive: true });
  addEventListener("pointerup", e => { if (zug && !zug[3] && e.target === cv) { const z = treffer(e.clientX, e.clientY); if (z) { frei = false; ziel = winkel; beiZone(z, true); } } zug = null; });
  addEventListener("pointercancel", () => { zug = null; });
  cv.addEventListener("pointerleave", () => { if (zeigt) { zeigt = 0; ziele(); beiZone(0, false); kick(); } });
  new IntersectionObserver(l => { sicht = l[0].isIntersecting; if (sicht) kick(); }).observe(cv);
  new ResizeObserver(kick).observe(cv);
  return {
    laden(name) { M = lesen(name); M.w.fill(0); ziele(); if (!draw(performance.now())) return; kick(); },
    waehle(z) { an = new Set(z); ziele(); kick(); },
    wende(hinten) { frei = false; const basis = hinten ? Math.PI + .42 : .42, runden = Math.round((winkel - basis) / (2 * Math.PI)); ziel = basis + runden * 2 * Math.PI; kick(); },
    hinten: () => Math.cos(ziel) < 0
  };
}
