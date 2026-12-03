/* Blot: a small ink-drop creature that lives at the bottom of the home hero.
   It hops around, notices small UI objects, inhales them, and reacts:
   a chart gives it reading glasses, a component makes it split into variants for a moment.
   Click it and it lets out a burst of tiny UI pieces. When idle it blinks, breathes, looks around, or dozes off.

   Self-contained: builds its own DOM inside [data-blot]. No libraries.
   Absolutely positioned, so it never shifts layout; only the creature itself takes clicks.
   Pauses when the hero is off screen or the tab is hidden. Reduced motion: a still creature that only blinks. */
(() => {
  const host = document.querySelector("[data-blot]");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * (3 - 2 * t);

  /* ---------- Creature SVG (original character: an ink drop) ---------- */
  const BODY = "M32 3 C35 12 55 21 57 37 C59 50 48 57 32 57 C16 57 5 50 7 37 C9 21 29 12 32 3 Z";
  const creatureSVG = `
    <svg class="ik-svg" viewBox="0 0 64 64" aria-hidden="true">
      <ellipse class="ik-shadow" cx="32" cy="61" rx="20" ry="2.6"/>
      <g class="ik-body">
        <path class="ik-fill" d="${BODY}"/>
        <path class="ik-shine" d="M17 30 C19 24 23 20 26 18"/>
        <g class="ik-face">
          <g class="ik-eye ik-eye-l"><ellipse class="ik-white" cx="25" cy="36" rx="4.2" ry="5"/><circle class="ik-pupil" cx="25" cy="36.5" r="2.2"/></g>
          <g class="ik-eye ik-eye-r"><ellipse class="ik-white" cx="40" cy="36" rx="4.2" ry="5"/><circle class="ik-pupil" cx="40" cy="36.5" r="2.2"/></g>
          <path class="ik-lid ik-lid-l" d="M21 36.5 Q25 39 29 36.5"/>
          <path class="ik-lid ik-lid-r" d="M36 36.5 Q40 39 44 36.5"/>
          <path class="ik-smile" d="M29.5 45 Q32.5 47.2 35.5 45"/>
          <ellipse class="ik-mouth" cx="32.5" cy="46" rx="4.4" ry="4.6"/>
          <g class="ik-glasses"><circle cx="25" cy="36" r="6.6"/><circle cx="40" cy="36" r="6.6"/><path d="M31.6 35.4 Q32.5 34.4 33.4 35.4 M18.4 34.8 L14 33 M46.6 34.8 L51 33"/></g>
        </g>
      </g>
    </svg>`;

  const stage = document.createElement("div");
  stage.className = "ik-stage";
  stage.setAttribute("aria-hidden", "false");
  stage.innerHTML = `
    <div class="ik-ghosts" aria-hidden="true"></div>
    <button type="button" class="ik-creature" aria-label="Ink creature. Click it to release the UI it ate.">${creatureSVG}<span class="ik-z" aria-hidden="true">z</span></button>
    <p class="ik-cap">Hungry for complex problems.</p>`;
  host.appendChild(stage);

  const creature = stage.querySelector(".ik-creature");
  const svg = creature.querySelector(".ik-svg");
  const body = svg.querySelector(".ik-body");
  const pupils = [...svg.querySelectorAll(".ik-pupil")];
  const ghosts = stage.querySelector(".ik-ghosts");

  /* ---------- Small UI objects, drawn in the site's own language ---------- */
  const OBJECTS = {
    chart: { effect: "glasses", html: `<div class="ik-obj ik-chart"><i style="height:40%"></i><i style="height:70%"></i><i style="height:52%"></i><i class="hi" style="height:92%"></i></div>` },
    button: { effect: "variants", html: `<div class="ik-obj ik-button">Save</div>` },
    toggle: { effect: "variants", html: `<div class="ik-obj ik-variant"><span class="t on"></span><span class="t"></span></div>` },
    cursor: { effect: "none", html: `<div class="ik-obj ik-cursor"><svg viewBox="0 0 16 18" width="13" height="15"><path d="M1 1 L14 8 L8 9.5 L5 16 Z"/></svg><span>Design</span></div>` },
    sticky: { effect: "none", html: `<div class="ik-obj ik-sticky"><b></b><b></b><b class="s"></b></div>` },
    input: { effect: "variants", html: `<div class="ik-obj ik-input"><span></span></div>` },
  };
  const ORDER = ["chart", "button", "sticky", "toggle", "cursor", "chart", "input"];
  let nextKind = 0;

  /* ---------- State ---------- */
  const S = {
    w: 0, h: 0, size: 56,
    x: 0, y: 0, vx: 0, dir: 1, target: 0,
    mode: "walk",            // walk | idle | notice | inhale | gulp | sleep
    t: 0, modeT: 0, hop: 0,
    sx: 1, sy: 1,
    look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 },
    blinkT: rand(2, 5), blinking: 0,
    mouth: 0, mouthT: 0,
    glasses: 0, sleepZ: 0,
    obj: null, eaten: [], lastSpawn: 0, nextSpawn: rand(3, 5),
  };

  function measure() {
    const r = stage.getBoundingClientRect();
    S.w = r.width; S.h = r.height;
    S.size = S.w < 520 ? 46 : 56;
    creature.style.width = creature.style.height = S.size + "px";
    if (!S.x) S.x = S.w * 0.18;
    S.x = clamp(S.x, 0, Math.max(0, S.w - S.size - (stage.querySelector(".ik-cap")?.offsetWidth || 0) - 16));
  }

  /* ---------- Rendering helpers ---------- */
  const setMode = m => { S.mode = m; S.modeT = 0; stage.dataset.mode = m; };
  function drawCreature() {
    const lift = S.y;
    creature.style.transform = `translate3d(${S.x}px, ${-lift}px, 0)`;
    body.setAttribute("transform", `translate(32 57) scale(${S.sx.toFixed(3)} ${S.sy.toFixed(3)}) translate(-32 -57)`);
    const sh = svg.querySelector(".ik-shadow");
    sh.setAttribute("transform", `translate(32 61) scale(${(1 - lift / 90).toFixed(3)} 1) translate(-32 -61)`);
    sh.style.opacity = (0.16 - lift / 500).toFixed(3);
    const lx = S.look.x * 2.2, ly = S.look.y * 1.6;
    pupils.forEach(p => p.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`));
    svg.style.setProperty("--blink", S.blinking > 0 || S.mode === "sleep" ? 1 : 0);
    svg.style.setProperty("--mouth", S.mouth.toFixed(3));
    svg.style.setProperty("--glasses", S.glasses > 0 ? 1 : 0);
  }

  /* ---------- Objects ---------- */
  function spawn() {
    const kind = ORDER[nextKind++ % ORDER.length];
    const el = document.createElement("div");
    el.className = "ik-float";
    el.innerHTML = OBJECTS[kind].html;
    stage.appendChild(el);
    const r = el.getBoundingClientRect();
    const side = S.x < S.w / 2 ? 1 : -1;
    let x = S.x + S.size / 2 + side * rand(90, 170) - r.width / 2;
    x = clamp(x, 0, S.w - r.width);
    const y = rand(26, Math.max(30, S.h - S.size - 4));   // distance above the ground
    S.obj = { el, kind, x, y, w: r.width, h: r.height, t: 0, p: 0, rot: rand(-6, 6), seen: false };
    el.style.transform = `translate3d(${x}px, ${-y}px, 0) rotate(${S.obj.rot}deg)`;
    requestAnimationFrame(() => el.classList.add("in"));
  }

  function mouthPoint() {
    return { x: S.x + S.size * (32.5 / 64), y: S.y + S.size * ((64 - 46) / 64) };
  }

  /* ---------- Effects ---------- */
  function glasses() { S.glasses = 4.5; }
  function variants() {
    ghosts.innerHTML = "";
    const frame = document.createElement("div");
    frame.className = "ik-variant-frame";
    const pad = 8, n = 3, gap = 8;
    frame.style.width = n * S.size + (n - 1) * gap + pad * 2 + "px";
    frame.style.height = S.size + pad * 2 + "px";
    const left = clamp(S.x - S.size - gap - pad, 0, S.w - parseFloat(frame.style.width));
    frame.style.transform = `translate3d(${left}px, ${pad}px, 0)`;
    for (let i = 0; i < n; i++) {
      const g = document.createElement("div");
      g.className = "ik-ghost" + (i === 1 ? " main" : "");
      g.innerHTML = creatureSVG;
      g.style.width = g.style.height = S.size + "px";
      g.style.left = pad + i * (S.size + gap) + "px";
      g.style.setProperty("--d", i * 60 + "ms");
      if (i === 0) g.querySelector(".ik-fill").style.fill = "#3b3e47";
      if (i === 2) g.querySelector(".ik-fill").style.fill = "var(--accent)";
      frame.appendChild(g);
    }
    const tag = document.createElement("span");
    tag.className = "ik-variant-tag"; tag.textContent = "Blot / Variants";
    frame.appendChild(tag);
    ghosts.appendChild(frame);
    creature.classList.add("is-split");
    requestAnimationFrame(() => frame.classList.add("in"));
    setTimeout(() => frame.classList.remove("in"), 1500);
    setTimeout(() => { creature.classList.remove("is-split"); ghosts.innerHTML = ""; }, 1900);
  }

  const BURST = [
    `<i class="ik-mini bar"><b style="height:50%"></b><b style="height:90%"></b><b style="height:65%"></b></i>`,
    `<i class="ik-mini pill"></i>`, `<i class="ik-mini dot"></i>`, `<i class="ik-mini sq"></i>`,
    `<i class="ik-mini line"></i>`, `<i class="ik-mini tog"></i>`, `<i class="ik-mini dot hi"></i>`,
  ];
  const parts = [];
  function burst() {
    const m = mouthPoint();
    const n = 9 + Math.min(6, S.eaten.length);
    for (let i = 0; i < n; i++) {
      const el = document.createElement("div");
      el.className = "ik-part";
      el.innerHTML = pick(BURST);
      stage.appendChild(el);
      const a = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const sp = rand(140, 300);
      parts.push({ el, x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: -Math.sin(a) * sp, r: rand(-30, 30), vr: rand(-260, 260), life: 0, max: rand(1.1, 1.6) });
    }
    S.eaten = [];
  }

  /* ---------- Behaviour ---------- */
  const cap = stage.querySelector(".ik-cap");
  const walkSpan = () => Math.max(40, S.w - S.size - (cap ? cap.offsetWidth + 16 : 0));
  function chooseTarget() {
    const span = walkSpan();
    let t = rand(0, span);
    if (Math.abs(t - S.x) < 80) t = clamp(S.x + (S.x > span / 2 ? -1 : 1) * rand(90, 200), 0, span);
    S.target = t; S.dir = t > S.x ? 1 : -1;
  }

  function step(dt) {
    S.t += dt; S.modeT += dt;
    const breathe = Math.sin(S.t * 2.2) * 0.018;

    // Blink
    S.blinkT -= dt;
    if (S.blinkT <= 0 && S.mode !== "sleep") { S.blinking = 0.13; S.blinkT = rand(2.4, 5.5); if (Math.random() < 0.2) S.blinkT = 0.22; }
    if (S.blinking > 0) S.blinking -= dt;
    if (S.glasses > 0) S.glasses -= dt;

    // Objects appear now and then (not while it is busy or asleep)
    if (!S.obj && S.mode !== "sleep" && S.mode !== "gulp") {
      S.nextSpawn -= dt;
      if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = rand(6, 10); }
    }
    const o = S.obj;
    if (o) {
      o.t += dt;
      if (S.mode === "inhale") {
        // Suction: slow start, then a fast pull into the mouth, stretching along the way
        o.p = Math.min(1, o.p + dt * (0.6 + o.p * 4.2));
        const m = mouthPoint();
        const k = ease(o.p) * o.p;
        const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        const px = cx + (m.x - cx) * k, py = cy + (m.y - cy) * k;
        const ang = Math.atan2(-(m.y - cy), m.x - cx) * 180 / Math.PI;
        const s = 1 - 0.85 * k;
        const stretch = 1 + Math.sin(Math.PI * Math.min(1, o.p * 1.1)) * 0.6;
        const wob = Math.sin(o.t * 40) * (1 - o.p) * 1.5;
        o.el.style.transform = `translate3d(${px - o.w / 2}px, ${-(py - o.h / 2) - o.h + wob}px, 0) rotate(${ang}deg) scale(${(s * stretch).toFixed(3)}, ${(s / stretch).toFixed(3)}) rotate(${-ang}deg)`;
        o.el.style.opacity = (1 - Math.max(0, o.p - 0.85) * 6).toFixed(2);
        stage.style.setProperty("--pull", o.p.toFixed(2));
        if (o.p >= 1) {
          o.el.remove(); S.eaten.push(o.kind); S.obj = null;
          stage.style.setProperty("--pull", 0);
          setMode("gulp");
          const fx = OBJECTS[o.kind].effect;
          if (fx === "glasses") setTimeout(glasses, 420);
          if (fx === "variants") setTimeout(variants, 360);
        }
      } else {
        // Floating while waiting
        const bob = Math.sin(o.t * 2.4) * 3;
        o.el.style.transform = `translate3d(${o.x}px, ${-o.y - o.h + bob}px, 0) rotate(${o.rot + Math.sin(o.t * 1.7) * 2}deg)`;
        if (!o.seen && o.t > 0.9 && S.mode !== "sleep" && S.y < 1) { o.seen = true; setMode("notice"); }
      }
    }

    // Look target
    if (o && S.mode !== "sleep") {
      const cx = o.x + o.w / 2 - (S.x + S.size / 2), cy = (o.y + o.h / 2) - S.size * 0.55;
      const d = Math.hypot(cx, cy) || 1;
      S.lookT.x = cx / d; S.lookT.y = -cy / d;
    }
    S.look.x += (S.lookT.x - S.look.x) * Math.min(1, dt * 10);
    S.look.y += (S.lookT.y - S.look.y) * Math.min(1, dt * 10);

    let sx = 1 + breathe * 0.4, sy = 1 - breathe;
    let mouthT = 0;

    switch (S.mode) {
      case "walk": {
        // Hops: squash on the ground, stretch in the air, travel only while airborne
        S.hop += dt / 0.56;
        const ph = S.hop % 1;
        const air = ph > 0.18;
        const a = air ? (ph - 0.18) / 0.82 : 0;
        S.y = air ? Math.sin(Math.PI * a) * 13 : 0;
        if (air) {
          S.x += S.dir * dt * 92;
          sx = 0.93; sy = 1.08 - Math.abs(0.5 - a) * 0.1;
        } else {
          const q = Math.sin(Math.PI * (ph / 0.18));
          sx = 1 + q * 0.14; sy = 1 - q * 0.13;
        }
        S.lookT.x = S.dir * 0.7; S.lookT.y = 0.1;
        if ((S.dir > 0 && S.x >= S.target) || (S.dir < 0 && S.x <= S.target)) {
          if (!air || ph > 0.95) { S.y = 0; setMode(S.t > 20 && Math.random() < 0.16 ? "sleep" : "idle"); S.idleFor = rand(1.8, 3.6); S.hop = 0; }
        }
        break;
      }
      case "idle": {
        S.y = 0;
        if (S.modeT > 0.4 && Math.random() < dt * 0.8) { S.lookT.x = rand(-1, 1); S.lookT.y = rand(-0.4, 0.8); }
        if (S.modeT > S.idleFor) { chooseTarget(); setMode("walk"); }
        break;
      }
      case "notice": {
        S.y = 0;
        // A quick surprised stretch, then it turns to face the object
        const k = Math.min(1, S.modeT / 0.25);
        sx = 1 - Math.sin(Math.PI * k) * 0.06; sy = 1 + Math.sin(Math.PI * k) * 0.1;
        mouthT = S.modeT > 0.45 ? 0.5 : 0;
        if (S.modeT > 0.7) setMode("inhale");
        break;
      }
      case "inhale": {
        S.y = 0;
        mouthT = 1;
        const p = o ? o.p : 1;
        sx = 1 + 0.06 + p * 0.06; sy = 1 - 0.02 - p * 0.04;
        break;
      }
      case "gulp": {
        S.y = 0;
        const k = Math.min(1, S.modeT / 0.5);
        const q = Math.sin(Math.PI * k);
        sx = 1 + q * 0.22 * (1 - k * 0.4); sy = 1 - q * 0.18;
        if (k > 0.5) { sy += Math.sin(Math.PI * (k - 0.5) * 2) * 0.05; }
        if (S.modeT > 0.75) { setMode("idle"); S.idleFor = rand(1, 2); }
        break;
      }
      case "sleep": {
        S.y = 0;
        const deep = Math.sin(S.t * 1.3) * 0.035;
        sx = 1 + deep * 0.6; sy = 1 - deep;
        S.lookT.x = 0; S.lookT.y = -0.2;
        if (S.modeT > S.sleepFor) { setMode("idle"); S.idleFor = 0.8; S.blinking = 0.15; }
        break;
      }
      case "burst": {
        S.y = 0;
        const k = Math.min(1, S.modeT / 0.55);
        const q = Math.sin(Math.PI * k);
        sx = 1 - q * 0.08 + (k > .6 ? Math.sin((k - .6) * 12) * 0.05 * (1 - k) : 0);
        sy = 1 + q * 0.16;
        mouthT = k < 0.6 ? 1 : 0;
        if (S.modeT > 0.8) { setMode("idle"); S.idleFor = rand(1, 2); }
        break;
      }
    }
    if (S.mode === "sleep" && !S.sleepFor) S.sleepFor = rand(5, 8);
    if (S.mode !== "sleep") S.sleepFor = 0;

    S.mouth += (mouthT - S.mouth) * Math.min(1, dt * 14);
    S.sx += (sx - S.sx) * Math.min(1, dt * 18);
    S.sy += (sy - S.sy) * Math.min(1, dt * 18);

    // Burst particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt; p.vy -= 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.y < 0) { p.y = 0; p.vy *= -0.35; p.vx *= 0.7; }
      const f = 1 - clamp((p.life - p.max * 0.6) / (p.max * 0.4), 0, 1);
      p.el.style.transform = `translate3d(${p.x}px, ${-p.y}px, 0) rotate(${p.r}deg)`;
      p.el.style.opacity = f.toFixed(2);
      if (p.life > p.max) { p.el.remove(); parts.splice(i, 1); }
    }
    drawCreature();
  }

  /* ---------- Click ---------- */
  creature.addEventListener("click", () => {
    if (reduce) return;
    if (S.mode === "sleep") { setMode("notice"); S.modeT = 0.3; S.blinking = 0.2; return; }
    if (S.obj && S.mode === "inhale") return;
    setMode("burst");
    setTimeout(burst, 220);
  });

  /* ---------- Loop: only while visible ---------- */
  let raf = 0, last = 0, visible = false;
  const frame = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    step(dt);
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  measure();
  addEventListener("resize", () => { measure(); drawCreature(); });

  if (reduce) {
    // Still creature; a gentle blink every few seconds.
    setMode("idle"); drawCreature();
    setInterval(() => { S.blinking = 0.15; drawCreature(); setTimeout(() => { S.blinking = 0; drawCreature(); }, 150); }, 4500);
    return;
  }
  chooseTarget(); setMode("walk"); drawCreature();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", run);
})();
