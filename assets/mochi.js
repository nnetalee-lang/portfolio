/* Mochi: a small black ink dumpling that lives in the right side of the home hero.
   It waddles around, notices small product-design objects, inhales them, and for a few seconds
   takes on their shape and reacts to what it ate: a button makes it a happy pill, a sticky note
   turns it into a square note, a cursor turns it into a pointer with a name tag, a chart gives it
   glasses and bars, a component splits it into variants, a bug makes it spit, a deadline makes it sweat.
   Click it and it lets out a burst of tiny UI pieces. When idle it blinks, breathes, looks around or dozes.

   Self-contained: builds its own DOM inside [data-mochi]. No libraries.
   Absolutely positioned, so it never shifts layout; only Mochi itself takes clicks.
   Runs only while visible. Reduced motion: Mochi sits still and blinks. */
(() => {
  const host = document.querySelector("[data-mochi]");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutBack = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* ---------- Body shapes (same structure, so they can morph): p0 then 4 × (c1, c2, p) ---------- */
  const SHAPES = {
    mochi:  [[60,28],[86,28],[104,46],[104,68],[104,82],[92,88],[60,88],[28,88],[16,82],[16,68],[16,46],[34,28],[60,28]],
    pill:   [[60,48],[94,48],[108,52],[108,68],[108,84],[94,88],[60,88],[26,88],[12,84],[12,68],[12,52],[26,48],[60,48]],
    note:   [[60,30],[95,29],[101,31],[100,52],[99,84],[100,88],[60,88],[20,88],[21,85],[20,52],[19,31],[25,29],[60,30]],
    pointer:[[30,20],[54,34],[80,50],[98,60],[84,64],[72,66],[66,70],[62,77],[58,84],[54,90],[46,70],[36,44],[30,20]],
    chart:  [[60,24],[88,24],[102,44],[102,68],[102,82],[92,88],[60,88],[28,88],[18,82],[18,68],[18,44],[32,24],[60,24]],
  };
  const FACE_AT = { mochi: [0, 0], pill: [0, 2], note: [0, 2], pointer: [-6, 2], chart: [0, 0] };
  const toPath = p => `M${p[0]} ${p.slice(1).reduce((s, q, i) => s + (i % 3 === 0 ? " C" : " ") + q[0].toFixed(1) + " " + q[1].toFixed(1), "")}Z`;

  /* ---------- Faces ---------- */
  const W = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const BLUSH = `<ellipse class="mc-blush" cx="38" cy="65" rx="3.8" ry="2.1"/><ellipse class="mc-blush" cx="82" cy="65" rx="3.8" ry="2.1"/>`;
  const OPEN_EYES = `<g class="mc-eye"><ellipse cx="48" cy="56" rx="4.2" ry="5.4" fill="#fff"/><circle class="mc-pupil" cx="48.8" cy="57" r="2.4" fill="#0b0b0c"/></g><g class="mc-eye"><ellipse cx="72" cy="56" rx="4.2" ry="5.4" fill="#fff"/><circle class="mc-pupil" cx="72.8" cy="57" r="2.4" fill="#0b0b0c"/></g>`;
  const FACES = {
    idle:    { eyes: OPEN_EYES, mouth: `<path d="M57 68 Q60 71 63 68" ${W}/>`, blush: 1 },
    curious: { eyes: OPEN_EYES, mouth: `<ellipse cx="60" cy="69" rx="2.4" ry="2.8" fill="#2a0c0a" stroke="#fff" stroke-width="1.4"/>` },
    inhale:  { eyes: `<path d="M44 53 L51 56 L44 59 M76 53 L69 56 L76 59" ${W}/>`, mouth: `<ellipse cx="60" cy="72" rx="8" ry="9" fill="#2a0c0a" stroke="#fff" stroke-width="1.6"/><ellipse cx="60" cy="77" rx="4" ry="2.2" fill="#d33a2c"/>` },
    full:    { eyes: `<path d="M44 57 Q48 53 52 57 M68 57 Q72 53 76 57" ${W}/>`, mouth: `<path d="M56 69 L64 69" ${W}/>`, blush: 1 },
    happy:   { eyes: `<path d="M44 57 Q48 52 52 57 M68 57 Q72 52 76 57" ${W}/>`, mouth: `<path d="M55 67 Q60 75 65 67Z" fill="#2a0c0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`, blush: 1 },
    proud:   { eyes: `<path d="M44 56 L52 56 M68 56 L76 56" ${W}/>`, mouth: `<path d="M56 67 Q61 71 65 66" ${W}/>`, blush: 1 },
    think:   { eyes: OPEN_EYES, mouth: `<path d="M56 69 Q60 67.5 64 70" ${W}/>`, extra: `<path d="M41 46 Q47 43 53 46" ${W}/>` },
    yuck:    { eyes: `<path d="M45 53 L51 59 M51 53 L45 59 M69 53 L75 59 M75 53 L69 59" ${W}/>`, mouth: `<path d="M53 70 Q56.5 66 60 70 Q63.5 66 67 70" ${W}/><path d="M63 71 q3 6 -1 9 q-4 -3 1 -9z" fill="#7cb342"/>` },
    worried: { eyes: OPEN_EYES, mouth: `<path d="M54 71 Q57 67 60 70 Q63 73 66 69" ${W}/>`, extra: `<path d="M41 47 Q46 44 52 48 M68 48 Q74 44 79 47" ${W}/><path class="mc-sweat" d="M88 40 q4 6 0 9 q-4 -3 0 -9z" fill="#9ec9e8"/>` },
    sleep:   { eyes: `<path d="M44 56 Q48 60 52 56 M68 56 Q72 60 76 56" ${W}/>`, mouth: `<ellipse cx="60" cy="68" rx="2" ry="1.6" fill="#fff"/>`, blush: 1 },
  };

  /* ---------- What each object does to Mochi ---------- */
  const OBJECTS = {
    button:   { html: `<div class="mc-obj mc-button">Save</div>`, shape: "pill", face: "happy", acc: `<text x="60" y="85.5" text-anchor="middle" class="mc-label">Save</text>`, ms: 3200 },
    note:     { html: `<div class="mc-obj mc-note"><b></b><b></b><b class="s"></b></div>`, shape: "note", face: "proud", acc: `<path d="M86 29 L100 29 L100 43 Z" fill="#f6e7a6"/><path d="M30 78 H52 M30 83 H44" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>`, ms: 3200 },
    cursor:   { html: `<div class="mc-obj mc-cursor"><svg viewBox="0 0 16 18" width="14" height="16"><path d="M1 1 L14 8 L8 9.5 L5 16 Z"/></svg><span>Design</span></div>`, shape: "pointer", face: "proud", tag: "Mochi", ms: 3400 },
    chart:    { html: `<div class="mc-obj mc-chart"><i style="height:40%"></i><i style="height:70%"></i><i style="height:52%"></i><i class="hi" style="height:92%"></i></div>`, shape: "chart", face: "think",
                acc: `<g class="mc-bars"><rect x="46" y="12" width="6" height="12" rx="1.5"/><rect x="56" y="5" width="6" height="19" rx="1.5"/><rect x="66" y="9" width="6" height="15" rx="1.5" class="hi"/></g><g class="mc-glasses"><circle cx="48" cy="56" r="8.2"/><circle cx="72" cy="56" r="8.2"/><path d="M56.2 55 Q60 52.5 63.8 55 M39.8 54 L33 52 M80.2 54 L87 52"/></g>`, ms: 3800 },
    component:{ html: `<div class="mc-obj mc-comp"><svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 1 L11 4 L8 7 L5 4Z M4 5 L7 8 L4 11 L1 8Z M12 5 L15 8 L12 11 L9 8Z M8 9 L11 12 L8 15 L5 12Z"/></svg><span>Variant</span></div>`, shape: "mochi", face: "happy", variants: true, ms: 2200 },
    bug:      { html: `<div class="mc-obj mc-bug"><svg viewBox="0 0 20 20" width="18" height="18"><ellipse cx="10" cy="11.5" rx="5" ry="6"/><circle cx="10" cy="5" r="2.6"/><path d="M5 9 L1.5 7.5 M5 12 L1.5 12 M5 15 L2 16.5 M15 9 L18.5 7.5 M15 12 L18.5 12 M15 15 L18 16.5 M9 3 L7.5 1 M11 3 L12.5 1"/><path class="l" d="M10 6.5 V17"/></svg></div>`, shape: "mochi", face: "yuck", spit: true, ms: 1500 },
    deadline: { html: `<div class="mc-obj mc-cal"><span class="top">Fri</span><span class="d">5pm</span></div>`, shape: "mochi", face: "worried", shiver: true, ms: 2600 },
  };
  const ORDER = ["button", "chart", "note", "bug", "cursor", "component", "deadline"];
  let nextKind = 0;

  /* ---------- DOM ---------- */
  const stage = document.createElement("div");
  stage.className = "mc-stage";
  stage.innerHTML = `
    <div class="mc-ghosts" aria-hidden="true"></div>
    <button type="button" class="mc-creature" aria-label="Mochi, an ink creature. Click it to let out what it ate.">
      <svg class="mc-svg" viewBox="0 0 120 100" aria-hidden="true">
        <defs>
          <radialGradient id="mc-ink" cx="34%" cy="26%" r="82%"><stop offset="0" stop-color="#3c3d42"/><stop offset=".45" stop-color="#18191c"/><stop offset="1" stop-color="#060607"/></radialGradient>
          <radialGradient id="mc-sh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0f172b" stop-opacity=".22"/><stop offset="1" stop-color="#0f172b" stop-opacity="0"/></radialGradient>
          <filter id="mc-edge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>
        </defs>
        <ellipse class="mc-shadow" cx="60" cy="94" rx="40" ry="4.4" fill="url(#mc-sh)"/>
        <g class="mc-body">
          <g class="mc-feet"><ellipse class="mc-foot mc-foot-l" cx="44" cy="90" rx="8" ry="3.4" fill="#0a0a0b"/><ellipse class="mc-foot mc-foot-r" cx="76" cy="90" rx="8" ry="3.4" fill="#0a0a0b"/></g>
          <path class="mc-curl" d="M58 29 C56 22 60 16 66 17 C62 19 61 23 63 28" fill="#111" filter="url(#mc-edge)"/>
          <path class="mc-fill" d="" fill="url(#mc-ink)" filter="url(#mc-edge)"/>
          <path class="mc-shine" d="M30 50 C36 40 46 35 54 34" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>
          <g class="mc-acc"></g>
          <g class="mc-face"><g class="mc-cheeks"></g><g class="mc-eyes"></g><g class="mc-extra"></g><g class="mc-mouth"></g></g>
        </g>
      </svg>
      <span class="mc-tag" aria-hidden="true"></span>
      <span class="mc-z" aria-hidden="true">z</span>
    </button>
    <div class="mc-wind" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="mc-cap">Hungry for complex problems.</p>`;
  host.appendChild(stage);

  const creature = stage.querySelector(".mc-creature");
  const svg = creature.querySelector(".mc-svg");
  const body = svg.querySelector(".mc-body");
  const fill = svg.querySelector(".mc-fill");
  const curl = svg.querySelector(".mc-curl");
  const shine = svg.querySelector(".mc-shine");
  const face = svg.querySelector(".mc-face");
  const eyesG = svg.querySelector(".mc-eyes"), mouthG = svg.querySelector(".mc-mouth"), extraG = svg.querySelector(".mc-extra"), cheeksG = svg.querySelector(".mc-cheeks");
  const accG = svg.querySelector(".mc-acc");
  const shadow = svg.querySelector(".mc-shadow");
  const tag = creature.querySelector(".mc-tag");
  const wind = stage.querySelector(".mc-wind");
  const ghosts = stage.querySelector(".mc-ghosts");
  const cap = stage.querySelector(".mc-cap");

  /* ---------- State ---------- */
  const S = {
    w: 0, h: 0, W: 84, k: .7,
    x: 0, y: 0, dir: -1, target: 0,
    mode: "walk", t: 0, modeT: 0, step: 0,
    sx: 1, sy: 1, rot: 0,
    look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 },
    blinkT: rand(2, 5), blinking: 0,
    faceName: "", shapeFrom: SHAPES.mochi, shapeTo: SHAPES.mochi, shapeName: "mochi", morphT: 1, faceOff: [0, 0], faceOffT: [0, 0],
    power: null, powerT: 0,
    obj: null, eaten: [], nextSpawn: rand(2.5, 4), sleepFor: 0, idleFor: 2,
  };

  function measure() {
    const r = stage.getBoundingClientRect();
    S.w = r.width; S.h = r.height;
    S.W = S.w < 420 ? 76 : 104;
    S.k = S.W / 120;
    creature.style.width = S.W + "px"; creature.style.height = S.W * 100 / 120 + "px";
    if (!S.x) S.x = S.w - S.W - 40;
    S.x = clamp(S.x, 0, S.w - S.W);
  }
  const span = () => Math.max(40, S.w - S.W);

  /* ---------- Rendering ---------- */
  function setFace(name) {
    if (S.faceName === name) return;
    S.faceName = name;
    const f = FACES[name];
    eyesG.innerHTML = f.eyes; mouthG.innerHTML = f.mouth; extraG.innerHTML = f.extra || ""; cheeksG.innerHTML = f.blush ? BLUSH : "";
  }
  function morphTo(name) {
    const cur = currentShape();
    S.shapeFrom = cur; S.shapeTo = SHAPES[name]; S.shapeName = name; S.morphT = 0;
    S.faceOffT = FACE_AT[name];
  }
  function currentShape() {
    const t = easeOutBack(clamp(S.morphT, 0, 1));
    return S.shapeFrom.map((p, i) => [lerp(p[0], S.shapeTo[i][0], t), lerp(p[1], S.shapeTo[i][1], t)]);
  }
  const setMode = m => { S.mode = m; S.modeT = 0; stage.dataset.mode = m; };

  function draw() {
    const shp = currentShape();
    fill.setAttribute("d", toPath(shp));
    const top = shp[0];
    curl.setAttribute("transform", `translate(${(top[0] - 60).toFixed(1)} ${(top[1] - 28).toFixed(1)})`);
    curl.style.opacity = S.shapeName === "pointer" || S.shapeName === "chart" ? 0 : 1;
    shine.style.opacity = S.shapeName === "pointer" ? 0 : 1;
    S.faceOff[0] += (S.faceOffT[0] - S.faceOff[0]) * .25; S.faceOff[1] += (S.faceOffT[1] - S.faceOff[1]) * .25;
    face.setAttribute("transform", `translate(${S.faceOff[0].toFixed(2)} ${S.faceOff[1].toFixed(2)})`);
    body.setAttribute("transform", `translate(60 92) rotate(${S.rot.toFixed(2)}) scale(${S.sx.toFixed(3)} ${S.sy.toFixed(3)}) translate(-60 -92)`);
    creature.style.transform = `translate3d(${S.x.toFixed(1)}px, ${(-S.y).toFixed(1)}px, 0)`;
    shadow.setAttribute("transform", `translate(60 94) scale(${(1 - S.y / 60).toFixed(3)} 1) translate(-60 -94)`);
    const lx = S.look.x * 2, ly = S.look.y * 1.5;
    svg.querySelectorAll(".mc-pupil").forEach(p => p.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`));
    svg.querySelectorAll(".mc-eye").forEach(e => { e.style.transform = `scaleY(${S.blinking > 0 ? .1 : 1})`; });
  }

  /* ---------- Objects ---------- */
  function spawn() {
    const kind = ORDER[nextKind++ % ORDER.length];
    const el = document.createElement("div");
    el.className = "mc-float";
    el.innerHTML = OBJECTS[kind].html;
    stage.appendChild(el);
    const r = el.getBoundingClientRect();
    const toward = S.x > span() / 2 ? -1 : 1;
    const x = clamp(S.x + S.W / 2 + toward * rand(110, 190) - r.width / 2, 0, S.w - r.width);
    const y = rand(S.W * .55, Math.max(S.W * .6, S.h - r.height - 30));
    S.obj = { el, kind, x, y, w: r.width, h: r.height, t: 0, p: 0, rot: rand(-6, 6), seen: false };
    requestAnimationFrame(() => el.classList.add("in"));
  }
  function mouthPoint() {
    return { x: S.x + (60 + S.faceOff[0]) * S.k, y: S.y + (100 - (70 + S.faceOff[1])) * S.k };
  }

  /* ---------- Powers ---------- */
  function startPower(kind) {
    const o = OBJECTS[kind];
    S.power = kind; S.powerT = o.ms / 1000;
    morphTo(o.shape); setFace(o.face);
    accG.innerHTML = o.acc || "";
    stage.dataset.power = kind;
    if (o.tag) { tag.textContent = o.tag; tag.classList.add("on"); }
    if (o.variants) variants();
    if (o.spit) setTimeout(spitBug, 650);
    poof();
  }
  function endPower() {
    S.power = null; accG.innerHTML = ""; tag.classList.remove("on");
    delete stage.dataset.power;
    morphTo("mochi"); setFace("idle"); poof();
  }
  function poof() {
    const m = { x: S.x + S.W / 2, y: S.W * .45 };
    for (let i = 0; i < 6; i++) {
      const d = document.createElement("i");
      d.className = "mc-puff";
      const a = (i / 6) * Math.PI * 2 + rand(-.3, .3), r = S.W * rand(.55, .7);
      d.style.left = m.x + "px"; d.style.bottom = m.y + "px";
      d.style.setProperty("--dx", (Math.cos(a) * r).toFixed(1) + "px");
      d.style.setProperty("--dy", (-Math.sin(a) * r * .7).toFixed(1) + "px");
      stage.appendChild(d);
      setTimeout(() => d.remove(), 650);
    }
  }
  function variants() {
    ghosts.innerHTML = "";
    const frame = document.createElement("div");
    frame.className = "mc-variant-frame";
    const pad = 8, n = 3, gap = 8, h = S.W * 100 / 120;
    const fw = n * S.W + (n - 1) * gap + pad * 2;
    frame.style.width = fw + "px"; frame.style.height = h + pad * 2 + "px";
    frame.style.transform = `translate3d(${clamp(S.x - S.W - gap - pad, 0, S.w - fw)}px, ${pad}px, 0)`;
    const fills = ["#5a5c64", null, "var(--accent)"];
    for (let i = 0; i < n; i++) {
      const g = document.createElement("div");
      g.className = "mc-ghost";
      g.innerHTML = svg.outerHTML.replace(/mc-ink/g, "mc-ink-g" + i).replace(/mc-sh"/g, "mc-sh-g" + i + '"').replace(/mc-edge/g, "mc-edge-g" + i);
      g.style.width = S.W + "px"; g.style.height = h + "px"; g.style.left = pad + i * (S.W + gap) + "px";
      g.style.setProperty("--d", i * 70 + "ms");
      if (fills[i]) g.querySelector(".mc-fill").setAttribute("fill", fills[i]);
      frame.appendChild(g);
    }
    const label = document.createElement("span");
    label.className = "mc-variant-tag"; label.textContent = "Mochi / Variants";
    frame.appendChild(label);
    ghosts.appendChild(frame);
    creature.classList.add("is-split");
    requestAnimationFrame(() => frame.classList.add("in"));
    setTimeout(() => frame.classList.remove("in"), 1700);
    setTimeout(() => { creature.classList.remove("is-split"); ghosts.innerHTML = ""; }, 2100);
  }
  const parts = [];
  function spitBug() {
    const m = mouthPoint();
    const el = document.createElement("div");
    el.className = "mc-part mc-spit";
    el.innerHTML = OBJECTS.bug.html;
    stage.appendChild(el);
    S.sx = .9; S.sy = 1.12;
    parts.push({ el, x: m.x, y: m.y, vx: -S.dir * rand(160, 220), vy: rand(150, 220), r: 0, vr: rand(-400, 400), life: 0, max: 1.5, fly: true });
  }
  const MINI = [`<i class="mc-mini bar"><b style="height:50%"></b><b style="height:90%"></b><b style="height:65%"></b></i>`,
    `<i class="mc-mini pill"></i>`, `<i class="mc-mini dot"></i>`, `<i class="mc-mini note"></i>`, `<i class="mc-mini line"></i>`, `<i class="mc-mini tog"></i>`, `<i class="mc-mini dot hi"></i>`];
  function burst() {
    const m = mouthPoint();
    const n = 10 + Math.min(6, S.eaten.length * 2);
    for (let i = 0; i < n; i++) {
      const el = document.createElement("div");
      el.className = "mc-part";
      el.innerHTML = MINI[Math.floor(Math.random() * MINI.length)];
      stage.appendChild(el);
      const a = rand(Math.PI * .1, Math.PI * .9), sp = rand(150, 320);
      parts.push({ el, x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(-30, 30), vr: rand(-300, 300), life: 0, max: rand(1.1, 1.6) });
    }
    S.eaten = [];
  }

  /* ---------- Behaviour ---------- */
  function chooseTarget() {
    let t = rand(0, span());
    if (Math.abs(t - S.x) < 70) t = clamp(S.x + (S.x > span() / 2 ? -1 : 1) * rand(80, 180), 0, span());
    S.target = t; S.dir = t > S.x ? 1 : -1;
  }

  function step(dt) {
    S.t += dt; S.modeT += dt; S.morphT += dt / .42;
    const breathe = Math.sin(S.t * 2.1) * .02;

    S.blinkT -= dt;
    if (S.blinkT <= 0) { S.blinking = .12; S.blinkT = rand(2.2, 5.5); if (Math.random() < .2) S.blinkT = .25; }
    if (S.blinking > 0) S.blinking -= dt;

    if (S.power) { S.powerT -= dt; if (S.powerT <= 0 && S.mode !== "inhale") endPower(); }

    if (!S.obj && !S.power && S.mode !== "sleep" && S.mode !== "full") {
      S.nextSpawn -= dt;
      if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = rand(5, 8); }
    }

    const o = S.obj;
    if (o) {
      o.t += dt;
      if (S.mode === "inhale") {
        o.p = Math.min(1, o.p + dt * (.55 + o.p * 4.4));
        const m = mouthPoint();
        const k = o.p * o.p * (3 - 2 * o.p) * o.p;
        const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        const px = cx + (m.x - cx) * k, py = cy + (m.y - cy) * k;
        const ang = Math.atan2(-(m.y - cy), m.x - cx) * 180 / Math.PI;
        const s = 1 - .85 * k, st = 1 + Math.sin(Math.PI * Math.min(1, o.p * 1.1)) * .7;
        const wob = Math.sin(o.t * 42) * (1 - o.p) * 1.6;
        o.el.style.transform = `translate3d(${(px - o.w / 2).toFixed(1)}px, ${(-(py - o.h / 2) - o.h + wob).toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg) scale(${(s * st).toFixed(3)}, ${(s / st).toFixed(3)}) rotate(${(-ang).toFixed(1)}deg)`;
        o.el.style.opacity = (1 - Math.max(0, o.p - .86) * 7).toFixed(2);
        wind.style.transform = `translate3d(${m.x.toFixed(1)}px, ${(-m.y).toFixed(1)}px, 0) rotate(${(-Math.atan2(cy - m.y, cx - m.x) * 180 / Math.PI).toFixed(1)}deg)`;
        if (o.p >= 1) { o.el.remove(); S.eaten.push(o.kind); S.obj = null; stage.classList.remove("sucking"); setMode("full"); setFace("full"); }
      } else {
        const bob = Math.sin(o.t * 2.4) * 3;
        o.el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${(-o.y - o.h + bob).toFixed(1)}px, 0) rotate(${(o.rot + Math.sin(o.t * 1.7) * 2).toFixed(2)}deg)`;
        if (!o.seen && o.t > .9 && S.mode !== "sleep" && S.y < 1 && !S.power) { o.seen = true; setMode("notice"); }
      }
    }

    if (o && S.mode !== "sleep") {
      const cx = o.x + o.w / 2 - (S.x + S.W / 2), cy = (o.y + o.h / 2) - S.W * .45;
      const d = Math.hypot(cx, cy) || 1;
      S.lookT.x = cx / d; S.lookT.y = -cy / d;
    }
    S.look.x += (S.lookT.x - S.look.x) * Math.min(1, dt * 10);
    S.look.y += (S.lookT.y - S.look.y) * Math.min(1, dt * 10);

    let sx = 1 + breathe * .5, sy = 1 - breathe, rot = 0;
    const powerFace = S.power ? OBJECTS[S.power].face : "idle";

    switch (S.mode) {
      case "walk": {
        // Waddle: lean from foot to foot with a small bounce
        S.step += dt * 4.2;
        const ph = S.step % 1, b = Math.abs(Math.sin(Math.PI * ph));
        S.y = b * 4;
        rot = Math.sin(S.step * Math.PI) * 5;
        sx = 1 + (1 - b) * .06; sy = 1 - (1 - b) * .06 + b * .02;
        S.x += S.dir * dt * 46;
        if (!o) { S.lookT.x = S.dir * .7; S.lookT.y = 0; }
        if (!S.power) setFace("idle"); else setFace(powerFace);
        if ((S.dir > 0 && S.x >= S.target) || (S.dir < 0 && S.x <= S.target)) {
          S.y = 0; S.x = clamp(S.x, 0, span());
          if (!S.power && S.t > 18 && Math.random() < .16) { setMode("sleep"); S.sleepFor = rand(5, 8); setFace("sleep"); }
          else { setMode("idle"); S.idleFor = rand(1.6, 3.4); }
        }
        break;
      }
      case "idle": {
        S.y = 0;
        if (!S.power) setFace("idle"); else setFace(powerFace);
        if (!o && S.modeT > .4 && Math.random() < dt * .8) { S.lookT.x = rand(-1, 1); S.lookT.y = rand(-.4, .8); }
        if (S.modeT > S.idleFor) { chooseTarget(); setMode("walk"); }
        break;
      }
      case "notice": {
        S.y = Math.sin(Math.PI * Math.min(1, S.modeT / .3)) * 7;
        setFace("curious");
        const k = Math.min(1, S.modeT / .3);
        sx = 1 - Math.sin(Math.PI * k) * .08; sy = 1 + Math.sin(Math.PI * k) * .12;
        if (S.modeT > .75) { setMode("inhale"); setFace("inhale"); stage.classList.add("sucking"); }
        break;
      }
      case "inhale": {
        S.y = 0;
        const p = o ? o.p : 1;
        sx = 1.08 + p * .08; sy = .96 - p * .05;
        rot = (o && o.x + o.w / 2 > S.x + S.W / 2 ? 1 : -1) * 4 * (1 - p);
        break;
      }
      case "full": {
        // Cheeks puffed, a chew, a gulp, then the transformation
        S.y = 0;
        const k = Math.min(1, S.modeT / .7);
        sx = 1.18 - k * .1 + Math.sin(S.modeT * 22) * .03 * (1 - k); sy = .9 + k * .06;
        if (S.modeT > .75) { const kind = S.eaten[S.eaten.length - 1]; setMode("idle"); S.idleFor = rand(1.4, 2.4); startPower(kind); }
        break;
      }
      case "sleep": {
        S.y = 0;
        const deep = Math.sin(S.t * 1.3) * .04;
        sx = 1 + deep * .6; sy = 1 - deep;
        S.lookT.x = 0; S.lookT.y = 0;
        if (S.modeT > S.sleepFor) { setMode("idle"); S.idleFor = 1; S.blinking = .15; setFace("idle"); }
        break;
      }
      case "burst": {
        S.y = 0;
        const k = Math.min(1, S.modeT / .5), q = Math.sin(Math.PI * k);
        sx = 1 - q * .1; sy = 1 + q * .18;
        setFace(k < .6 ? "inhale" : "happy");
        if (S.modeT > .9) { setMode("idle"); S.idleFor = rand(1, 2); }
        break;
      }
    }
    if (S.power && OBJECTS[S.power].shiver) { S.x += Math.sin(S.t * 70) * .6; rot += Math.sin(S.t * 55) * 1.5; }

    S.sx += (sx - S.sx) * Math.min(1, dt * 16);
    S.sy += (sy - S.sy) * Math.min(1, dt * 16);
    S.rot += (rot - S.rot) * Math.min(1, dt * 14);

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.fly) { p.vy -= 60 * dt; p.vx *= .995; p.y += Math.sin(p.life * 18) * .8; }
      else p.vy -= 560 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (!p.fly && p.y < 0) { p.y = 0; p.vy *= -.35; p.vx *= .65; }
      const f = 1 - clamp((p.life - p.max * .6) / (p.max * .4), 0, 1);
      p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(-p.y).toFixed(1)}px, 0) rotate(${p.r.toFixed(1)}deg)`;
      p.el.style.opacity = f.toFixed(2);
      if (p.life > p.max) { p.el.remove(); parts.splice(i, 1); }
    }
    draw();
  }

  /* ---------- Click ---------- */
  creature.addEventListener("click", () => {
    if (reduce) return;
    if (S.mode === "sleep") { setMode("notice"); S.modeT = .3; return; }
    if (S.mode === "inhale" || S.mode === "full") return;
    if (S.power) endPower();
    setMode("burst");
    setTimeout(burst, 230);
  });

  /* ---------- Loop: only while visible ---------- */
  let raf = 0, last = 0, visible = false;
  const frame = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000);
    last = now;
    step(dt);
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  measure(); setFace("idle"); draw();
  addEventListener("resize", () => { measure(); draw(); });

  if (reduce) {
    setMode("idle");
    setInterval(() => { S.blinking = .15; draw(); setTimeout(() => { S.blinking = 0; draw(); }, 150); }, 4500);
    return;
  }
  chooseTarget(); setMode("walk");
  new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", run);
})();
