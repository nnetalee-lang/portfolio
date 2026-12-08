/* Ink in water, for the right side of the home hero.
   A small fluid simulation (stable fluids on the GPU, after Jos Stam and Pavel Dobryakov's
   WebGL fluid) seen from above, like suminagashi: ink dropped on still water blooms outward
   into curling tendrils, the cursor stirs it, and it slowly fades back to clear.
   Exposes window.nlaInk = { ok, drop(x, y, size), puff(x, y, size), stir(x, y, dx, dy, k) }
   with x, y in viewport pixels. Used by ink-intro.js (the drop that becomes Mochi) and mochi.js
   (shakes and hobbies). Without WebGL2 + float render targets, or with reduced motion, it does
   nothing and ok stays false. */
(() => {
  const api = { ok: false, drop() {}, puff() {}, stir() {}, blot() {}, hold() {}, rise() {} };
  window.nlaInk = api;
  const hero = document.querySelector(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "ink-water";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return;
  hero.insertBefore(canvas, hero.firstChild.nextSibling);

  const small = matchMedia("(max-width: 720px)").matches;
  const C = {
    SIM: small ? 80 : 128, DYE: small ? 384 : 768,
    DENSITY_DISS: .13, VEL_DISS: .6, PRESSURE: .8, ITER: 20, CURL: 16,
  };

  /* ---------- Shaders ---------- */
  const VS = `#version 300 es
  precision highp float; in vec2 aPos; uniform vec2 tx;
  out vec2 vUv, vL, vR, vT, vB;
  void main(){ vUv = aPos*.5+.5; vL = vUv-vec2(tx.x,0.); vR = vUv+vec2(tx.x,0.); vT = vUv+vec2(0.,tx.y); vB = vUv-vec2(0.,tx.y); gl_Position = vec4(aPos,0.,1.); }`;
  const FS = {
    splat: `uniform sampler2D uT; uniform float ar, radius, radial; uniform vec3 color; uniform vec2 point;
      void main(){ vec2 p = vUv-point; p.x *= ar; float g = exp(-dot(p,p)/radius);
        vec3 add = color*g; if (radial != 0.) add.xy += normalize(p+1e-6)*radial*g;
        o = vec4(texture(uT,vUv).xyz+add,1.); }`,
    advect: `uniform sampler2D uV, uS; uniform vec2 stx; uniform float dt, diss;
      void main(){ vec2 c = vUv - dt*texture(uV,vUv).xy*stx; o = texture(uS,c)/(1.+diss*dt); }`,
    div: `uniform sampler2D uV;
      void main(){ float L=texture(uV,vL).x, R=texture(uV,vR).x, T=texture(uV,vT).y, B=texture(uV,vB).y; vec2 C=texture(uV,vUv).xy;
        if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y; o=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    curl: `uniform sampler2D uV;
      void main(){ o = vec4(.5*(texture(uV,vR).y-texture(uV,vL).y-texture(uV,vT).x+texture(uV,vB).x),0.,0.,1.); }`,
    vort: `uniform sampler2D uV, uC; uniform float curl, dt;
      void main(){ float L=texture(uC,vL).x, R=texture(uC,vR).x, T=texture(uC,vT).x, B=texture(uC,vB).x, C=texture(uC,vUv).x;
        vec2 f = .5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f /= length(f)+1e-4; f *= curl*C; f.y *= -1.;
        vec2 v = texture(uV,vUv).xy + f*dt; o = vec4(clamp(v,-1000.,1000.),0.,1.); }`,
    pressure: `uniform sampler2D uP, uD;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
        o = vec4((L+R+B+T-texture(uD,vUv).x)*.25,0.,0.,1.); }`,
    grad: `uniform sampler2D uP, uV;
      void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
        o = vec4(texture(uV,vUv).xy-vec2(R-L,T-B),0.,1.); }`,
    scale: `uniform sampler2D uT; uniform float k; void main(){ o = k*texture(uT,vUv); }`,
    // Ink: thin wash is a cool grey, dense ink near black; soft fade at the edges of the water
    show: `uniform sampler2D uT; uniform vec4 fade;
      void main(){ float d = texture(uT,vUv).x; float a = min(.9, 1.-exp(-max(d,0.)*1.1));
        float m = smoothstep(0.,fade.x,vUv.x)*smoothstep(1.,1.-fade.y,vUv.x)*smoothstep(0.,fade.z,vUv.y)*smoothstep(1.,1.-fade.w,vUv.y);
        a *= m; vec3 wash = vec3(.42,.44,.49), ink = vec3(.09,.09,.11);
        vec3 col = mix(wash, ink, smoothstep(.18,.85,a)); o = vec4(col*a, a); }`,
  };
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const vs = sh(gl.VERTEX_SHADER, VS);
  const prog = {};
  for (const k in FS) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp sampler2D; in vec2 vUv, vL, vR, vT, vB; out vec4 o;\n${FS[k]}`));
    gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    prog[k] = { p, u };
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const ibuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);

  /* ---------- Render targets ---------- */
  function fbo(w, h, fmt, ifmt) {
    gl.activeTexture(gl.TEXTURE0);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, gl.HALF_FLOAT, null);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h, tx: [1 / w, 1 / h], bind(i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); return i; } };
  }
  const dbl = (w, h, fmt, ifmt) => { let a = fbo(w, h, fmt, ifmt), b = fbo(w, h, fmt, ifmt); return { get read() { return a; }, get write() { return b; }, swap() { [a, b] = [b, a]; }, w, h, tx: a.tx }; };
  function res(r) { const ar = W / H; return ar >= 1 ? [Math.round(r * ar), r] : [r, Math.round(r / ar)]; }

  let W = 1, H = 1, vel, dye, divg, curlT, pres;
  function size() {
    const hr = hero.getBoundingClientRect();
    const q = s => hero.querySelector(s);
    const sub = q(".sub"), intro = q(".intro"), tools = q(".tools");
    const rangeRight = el => { if (!el) return 0; const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right; };
    const textR = Math.max(rangeRight(sub), rangeRight(intro), tools ? (tools.lastElementChild || tools).getBoundingClientRect().right : 0);
    let L, T, Wd, Ht;
    if (innerWidth - textR > 340) { L = textR + 8 - hr.left; T = 0; Wd = hr.right - hr.left - L; Ht = hr.height; }
    else { const tb = tools ? tools.getBoundingClientRect().bottom - hr.top : hr.height * .5; L = 0; T = tb + 4; Wd = hr.width; Ht = hr.height - T; }
    Object.assign(canvas.style, { left: L + "px", top: T + "px", width: Wd + "px", height: Ht + "px" });
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.max(2, Math.round(Wd * dpr)); canvas.height = Math.max(2, Math.round(Ht * dpr));
    const nW = Wd, nH = Ht, changed = !vel || Math.abs(nW / nH - W / H) > .05;
    W = nW; H = nH;
    // fade: wide on the text side so ink never reaches the words
    fadeU = innerWidth - textR > 340 ? [.22, .04, .1, .08] : [.05, .05, .12, .06];
    if (changed) {
      const [sw, shh] = res(C.SIM), [dw, dh] = res(C.DYE);
      vel = dbl(sw, shh, gl.RG, gl.RG16F); dye = dbl(dw, dh, gl.RGBA, gl.RGBA16F);
      divg = fbo(sw, shh, gl.RED, gl.R16F); curlT = fbo(sw, shh, gl.RED, gl.R16F); pres = dbl(sw, shh, gl.RED, gl.R16F);
    }
  }
  let fadeU = [.2, .04, .1, .08];

  function blit(target) {
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }
  function use(name, tx) { const P = prog[name]; gl.useProgram(P.p); if (P.u.tx && tx) gl.uniform2f(P.u.tx, tx[0], tx[1]); return P.u; }

  function splatRaw(x, y, dx, dy, amount, radius, radial) {
    // x, y in 0..1 (canvas space, y up)
    let u = use("splat", vel.tx);
    gl.uniform1i(u.uT, vel.read.bind(0)); gl.uniform1f(u.ar, W / H); gl.uniform2f(u.point, x, y);
    gl.uniform3f(u.color, dx, dy, 0); gl.uniform1f(u.radius, radius); gl.uniform1f(u.radial, radial || 0);
    blit(vel.write); vel.swap();
    if (amount > 0) {
      u = use("splat", dye.tx);
      gl.uniform1i(u.uT, dye.read.bind(0)); gl.uniform1f(u.ar, W / H); gl.uniform2f(u.point, x, y);
      gl.uniform3f(u.color, amount, amount, amount); gl.uniform1f(u.radius, radius * .85); gl.uniform1f(u.radial, 0);
      blit(dye.write); dye.swap();
    }
    wake();
  }
  const toUv = (x, y) => { const r = canvas.getBoundingClientRect(); return [(x - r.left) / r.width, 1 - (y - r.top) / r.height]; };
  const R = px => { const r = canvas.getBoundingClientRect(); const k = px / Math.max(1, r.height); return k * k * .9; };   // pixel radius -> splat radius
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- Public: drop, puff, stir ---------- */
  function drop(x, y, size) {
    const [u, v] = toUv(x, y);
    // a dense core that pushes outward, then uneven arms that curl
    splatRaw(u, v, 0, 0, 1.15, R(size * .2), 520);
    const n = 7, ph = Math.random() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = ph + (i / n) * 6.28 + rnd(-.35, .35), s = rnd(.6, 1.2);
      splatRaw(u, v, Math.cos(a) * 380 * s - Math.sin(a) * 220, Math.sin(a) * 380 * s + Math.cos(a) * 220, .5 * s, R(size * rnd(.06, .1)));
    }
  }
  function puff(x, y, size) {
    const [u, v] = toUv(x, y);
    splatRaw(u, v, 0, 0, .6, R(size * .13), 280);
    const a = Math.random() * 6.28;
    splatRaw(u, v, Math.cos(a) * 300 - Math.sin(a) * 160, Math.sin(a) * 300 + Math.cos(a) * 160, .3, R(size * .07));
  }
  function stir(x, y, dx, dy, k, trail) {
    const [u, v] = toUv(x, y);
    if (u < -.05 || u > 1.05 || v < -.05 || v > 1.05) return;
    // a fast stroke leaves a faint trace of ink, like a fingertip dragged through inked water
    const sp = Math.hypot(dx, dy), trace = trail ? Math.min(.022, Math.max(0, sp - 10) * .0012) : 0;
    splatRaw(u, v, dx * (k || 1) * 9, -dy * (k || 1) * 9, trace, R(46));
  }
  // A still pool of ink (what the hobbies rise out of when Mochi is shaken)
  function blot(x, y, size) {
    const [u, v] = toUv(x, y);
    splatRaw(u, v, 0, 0, 1.7, R(size * .3), 60);
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * 6.28, d = rnd(.12, .26) * size;
      const [pu, pv] = toUv(x + Math.cos(a) * d, y + Math.sin(a) * d * .55);
      splatRaw(pu, pv, Math.cos(a) * 70, -Math.sin(a) * 40, .7, R(size * rnd(.1, .16)));
    }
  }
  // While held, ink barely fades; on release it clears quickly, then fading returns to normal
  let holdT = 0;
  function hold(on) {
    clearTimeout(holdT);
    C.DENSITY_DISS = on ? .012 : 1.4;
    C.VEL_DISS = on ? 1.8 : .6;                            // a still pool: motion dies down quickly while it is held
    if (!on) holdT = setTimeout(() => { C.DENSITY_DISS = .13; }, 2600);
    wake();
  }
  // Something lifting out of the ink: a little upward pull and a thread of ink after it
  function rise(x, y, size) {
    const [u, v] = toUv(x, y);
    splatRaw(u, v, rnd(-30, 30), 170, .12, R(size * .1));
  }
  Object.assign(api, { ok: true, drop, puff, stir, blot, hold, rise });

  // The cursor stirs the water (only moves ink that is already there)
  let last = null;
  hero.addEventListener("pointermove", e => {
    if (last && e.pointerType === "mouse" && !e.buttons) stir(e.clientX, e.clientY, e.clientX - last[0], e.clientY - last[1], 1, true);
    last = [e.clientX, e.clientY];
  });
  hero.addEventListener("pointerleave", () => { last = null; });

  /* ---------- Simulation step ---------- */
  function step(dt) {
    gl.disable(gl.BLEND);
    let u = use("curl", vel.tx); gl.uniform1i(u.uV, vel.read.bind(0)); blit(curlT);
    u = use("vort", vel.tx); gl.uniform1i(u.uV, vel.read.bind(0)); gl.uniform1i(u.uC, curlT.bind(1)); gl.uniform1f(u.curl, C.CURL); gl.uniform1f(u.dt, dt); blit(vel.write); vel.swap();
    u = use("div", vel.tx); gl.uniform1i(u.uV, vel.read.bind(0)); blit(divg);
    u = use("scale", pres.tx); gl.uniform1i(u.uT, pres.read.bind(0)); gl.uniform1f(u.k, C.PRESSURE); blit(pres.write); pres.swap();
    u = use("pressure", pres.tx); gl.uniform1i(u.uD, divg.bind(0));
    for (let i = 0; i < C.ITER; i++) { gl.uniform1i(u.uP, pres.read.bind(1)); blit(pres.write); pres.swap(); }
    u = use("grad", vel.tx); gl.uniform1i(u.uP, pres.read.bind(0)); gl.uniform1i(u.uV, vel.read.bind(1)); blit(vel.write); vel.swap();
    u = use("advect", vel.tx); gl.uniform2f(u.stx, vel.tx[0], vel.tx[1]);
    gl.uniform1i(u.uV, vel.read.bind(0)); gl.uniform1i(u.uS, vel.read.bind(0)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, C.VEL_DISS); blit(vel.write); vel.swap();
    u = use("advect", dye.tx); gl.uniform2f(u.stx, vel.tx[0], vel.tx[1]);
    gl.uniform1i(u.uV, vel.read.bind(0)); gl.uniform1i(u.uS, dye.read.bind(1)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, C.DENSITY_DISS); blit(dye.write); dye.swap();
  }
  function render() {
    const u = use("show");
    gl.uniform1i(u.uT, dye.read.bind(0)); gl.uniform4f(u.fade, fadeU[0], fadeU[1], fadeU[2], fadeU[3]);
    blit(null);
  }

  /* ---------- Loop: runs while visible and while there is ink or motion ---------- */
  let raf = 0, lastT = 0, idle = 0, visible = true;
  function frame(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(.033, (t - (lastT || t)) / 1000 || .016); lastT = t;
    step(dt); render();
    idle += dt;
    if (idle < 40) raf = requestAnimationFrame(frame);       // ink has faded by then; sleep until the next splat
  }
  function wake() { idle = 0; if (!raf && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && idle < 40) wake(); }, { threshold: 0 }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && idle < 40) wake(); });

  size();
  addEventListener("resize", () => size());
  if (document.fonts) document.fonts.ready.then(size);
})();
