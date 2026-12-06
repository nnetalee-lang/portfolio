/* Mochi: a small black ink dumpling that lives in the empty right side of the home hero,
   beside the intro paragraph. Design objects drift in from different directions; Mochi inhales
   each one and for a few seconds becomes its shape, with a matching expression:
     puzzle piece   -> a puzzle piece (problem solving)
     messy info     -> a tidy outline of rows (information architecture)
     bar chart      -> three bars
     hierarchy tree -> a tree of nodes
     component      -> a component diamond that splits into three variants
     warning        -> a warning triangle (edge case)
     auto layout    -> three boxes with even spacing
   Mochi stands on the right; objects always arrive from the left, each on its own arc.
   You can pick Mochi up and shake it: what it ate falls out and lines up on the floor.
   Self-contained: builds its own DOM inside [data-mochi]. No libraries. Absolutely positioned,
   so it never shifts layout. Runs only while visible. Reduced motion: Mochi sits still and blinks. */
(() => {
  const host = document.querySelector("[data-mochi]");
  const hero = host && host.closest(".hero");
  if (!host || !hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Forms Mochi can take (viewBox 0 0 140 140, ground at y≈128). a = face anchor ---------- */
  const INK = 'fill="url(#mc-ink)"';
  const RIM = 'fill="url(#mc-ink)" stroke="url(#mc-ink)" stroke-linejoin="round"';
  const FORMS = {
    mochi: { a: [70, 96], svg: `<ellipse cx="54" cy="130" rx="9" ry="3.6" fill="#0a0a0b"/><ellipse cx="86" cy="130" rx="9" ry="3.6" fill="#0a0a0b"/>
      <path d="M68 59 C66 51 70 45 77 46 C72 48 71 53 73 58" fill="#111"/>
      <path d="M70 58 C98 58 114 76 114 100 C114 116 102 128 70 128 C38 128 26 116 26 100 C26 76 42 58 70 58Z" ${INK}/>
      <path d="M38 82 C44 72 54 66 62 65" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4.5" stroke-linecap="round"/>` },
    puzzle: { a: [70, 90], svg: `<path d="M38 56 H60 C58 48 62 42 70 42 C78 42 82 48 80 56 H102 C106 56 106 58 106 62 V80 C114 78 120 82 120 90 C120 98 114 102 106 100 V120 C106 124 104 126 100 126 H40 C36 126 34 124 34 120 V100 C40 102 46 98 46 90 C46 82 40 78 34 80 V62 C34 58 36 56 38 56Z" ${INK}/>` },
    outline: { a: [70, 72], svg: `<rect x="28" y="52" width="84" height="40" rx="12" ${INK}/><rect x="44" y="98" width="68" height="13" rx="6.5" ${INK}/><rect x="60" y="116" width="52" height="12" rx="6" ${INK}/>
      <circle cx="36" cy="104.5" r="3.4" fill="#16171b"/><circle cx="52" cy="122" r="3.4" fill="#16171b"/>` },
    chart: { a: [70, 76], svg: `<rect x="22" y="94" width="26" height="34" rx="6" ${INK}/><rect x="52" y="52" width="36" height="76" rx="8" ${INK}/><rect x="92" y="74" width="26" height="54" rx="6" ${INK}/><rect x="16" y="127" width="108" height="3" rx="1.5" fill="#16171b"/>` },
    tree: { a: [70, 59], svg: `<path d="M70 76 V88 M42 88 H98 M42 88 V100 M98 88 V100" fill="none" stroke="#16171b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="40" y="40" width="60" height="38" rx="12" ${INK}/><rect x="20" y="100" width="44" height="28" rx="9" ${INK}/><rect x="76" y="100" width="44" height="28" rx="9" ${INK}/>` },
    diamond: { a: [70, 88], svg: `<path d="M70 52 L106 90 L70 126 L34 90Z" ${RIM} stroke-width="10"/>` },
    warning: { a: [70, 110], svg: `<path d="M70 46 L116 124 L24 124Z" ${RIM} stroke-width="11"/><rect x="66" y="66" width="8" height="24" rx="4" fill="#fff"/><circle cx="70" cy="98" r="4.4" fill="#fff"/>` },
    autolayout: { a: [70, 94], svg: `<rect x="12" y="72" width="30" height="54" rx="10" ${INK}/><rect x="50" y="64" width="40" height="62" rx="12" ${INK}/><rect x="98" y="72" width="30" height="54" rx="10" ${INK}/>
      <rect x="44" y="92" width="4" height="12" rx="1" fill="var(--accent)"/><rect x="92" y="92" width="4" height="12" rx="1" fill="var(--accent)"/>` },
  };

  /* ---------- Faces, drawn around the anchor (0,0): eyes at ±12, mouth at +12 ---------- */
  const W = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const OPEN = `<g class="mc-eye"><ellipse cx="-12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mc-pupil" cx="-11.2" cy="1" r="2.4" fill="#0b0b0c"/></g><g class="mc-eye"><ellipse cx="12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mc-pupil" cx="12.8" cy="1" r="2.4" fill="#0b0b0c"/></g>`;
  const BLUSH = `<ellipse cx="-22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/><ellipse cx="22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/>`;
  const FACES = {
    idle: OPEN + BLUSH + `<path d="M-3 12 Q0 15 3 12" ${W}/>`,
    curious: OPEN + `<ellipse cx="0" cy="13" rx="2.4" ry="2.8" fill="#2a0c0a" stroke="#fff" stroke-width="1.4"/>`,
    inhale: `<path d="M-16 -3 L-9 0 L-16 3 M16 -3 L9 0 L16 3" ${W}/><ellipse cx="0" cy="16" rx="8" ry="9" fill="#2a0c0a" stroke="#fff" stroke-width="1.6"/><ellipse cx="0" cy="21" rx="4" ry="2.2" fill="#d33a2c"/>`,
    full: `<path d="M-16 1 Q-12 -3 -8 1 M8 1 Q12 -3 16 1" ${W}/>` + BLUSH + `<path d="M-4 13 L4 13" ${W}/>`,
    happy: `<path d="M-16 1 Q-12 -4 -8 1 M8 1 Q12 -4 16 1" ${W}/>` + BLUSH + `<path d="M-5 11 Q0 19 5 11Z" fill="#2a0c0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`,
    proud: `<path d="M-16 0 L-8 0 M8 0 L16 0" ${W}/>` + BLUSH + `<path d="M-4 11 Q1 15 5 10" ${W}/>`,
    think: OPEN + `<path d="M-19 -10 Q-13 -13 -7 -10" ${W}/><path d="M-4 13 Q0 11.5 4 14" ${W}/>`,
    worried: OPEN + `<path d="M-19 -9 Q-14 -12 -8 -8 M8 -8 Q14 -12 19 -9" ${W}/><path d="M-6 15 Q-3 11 0 14 Q3 17 6 13" ${W}/><path class="mc-sweat" d="M24 -18 q4 6 0 9 q-4 -3 0 -9z" fill="#9ec9e8"/>`,
    held: OPEN + `<ellipse cx="0" cy="14" rx="3.4" ry="4" fill="#2a0c0a" stroke="#fff" stroke-width="1.4"/>`,
    dizzy: `<path d="M-16 0 a4 4 0 1 1 4 4 a2.4 2.4 0 1 1 -2.4 -2.4 M8 0 a4 4 0 1 1 4 4 a2.4 2.4 0 1 1 -2.4 -2.4" ${W} stroke-width="1.8"/><path d="M-7 14 Q-3.5 10 0 14 Q3.5 18 7 14" ${W}/>`,
    sleep: `<path d="M-16 0 Q-12 4 -8 0 M8 0 Q12 4 16 0" ${W}/>` + BLUSH + `<ellipse cx="0" cy="12" rx="2" ry="1.6" fill="#fff"/>`,
  };

  /* ---------- Objects (literal, no cards) and what they turn Mochi into ---------- */
  /* Soft, tinted palette: peach (the site accent, softened), sky, mint, lavender, butter.
     § is replaced with a unique id per instance so gradients never clash. */
  const LG = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const OBJECTS = {
    puzzle: { form: "puzzle", face: "happy", svg: `<svg viewBox="0 0 120 120"><defs>${LG("§p", "#ffe6d8", "#f7b493")}</defs>
      <g transform="rotate(-8 60 60)"><path d="M27 30 H47 C44 18 51 10 60 10 C69 10 76 18 73 30 H93 V50 C105 47 111 54 111 63 C111 72 105 79 93 76 V99 H27 V76 C37 79 43 72 43 63 C43 54 37 47 27 50Z" fill="url(#§p)" stroke="#ef9c76" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M34 40 V36 Q34 34 36 34 H44" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/></g></svg>` },
    info: { form: "outline", face: "proud", svg: `<svg viewBox="0 0 120 120"><g stroke="#c4d3e6" stroke-width="2.2">
      <g transform="rotate(-24 32 38)"><rect x="12" y="30" width="40" height="16" rx="5" fill="#fff"/><rect x="18" y="36" width="20" height="4" rx="2" fill="#dce6f2" stroke="none"/></g>
      <g transform="rotate(16 77 42)"><rect x="52" y="34" width="50" height="17" rx="5" fill="#fff"/><rect x="59" y="40.5" width="28" height="4" rx="2" fill="#dce6f2" stroke="none"/></g>
      <g transform="rotate(-14 34 80)"><rect x="10" y="72" width="48" height="17" rx="5" fill="#eef4fb"/><rect x="17" y="78.5" width="24" height="4" rx="2" fill="#cddbec" stroke="none"/></g>
      <g transform="rotate(8 84 88)"><rect x="58" y="80" width="52" height="17" rx="5" fill="#fff"/><rect x="65" y="86.5" width="30" height="4" rx="2" fill="#dce6f2" stroke="none"/></g></g>
      <g transform="rotate(-5 60 63)"><rect x="34" y="54" width="52" height="18" rx="5.5" fill="#ffe2d3" stroke="#f1a581" stroke-width="2.2"/><rect x="41" y="61" width="30" height="4" rx="2" fill="#f4b393"/></g></svg>` },
    chart: { form: "chart", face: "think", svg: `<svg viewBox="0 0 120 120"><defs>${LG("§s", "#e3eefa", "#b7d1ee")}${LG("§t", "#ffe0cf", "#f4a682")}</defs>
      <path d="M12 40 H108 M12 70 H108" stroke="#dfe7f1" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>
      <rect x="18" y="62" width="22" height="38" rx="6" fill="url(#§s)" stroke="#a9c6e8" stroke-width="2"/>
      <rect x="49" y="24" width="22" height="76" rx="6" fill="url(#§t)" stroke="#ef9c76" stroke-width="2"/>
      <rect x="80" y="46" width="22" height="54" rx="6" fill="url(#§s)" stroke="#a9c6e8" stroke-width="2"/>
      <rect x="10" y="100" width="100" height="3.4" rx="1.7" fill="#c4d3e6"/></svg>` },
    tree: { form: "tree", face: "proud", svg: `<svg viewBox="0 0 120 120"><defs>${LG("§m", "#e4f6ee", "#bfe6d3")}</defs>
      <path d="M60 46 V60 M32 60 H88 M32 60 V74 M88 60 V74" fill="none" stroke="#92d0b4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="34" y="16" width="52" height="30" rx="9" fill="#fff" stroke="#92d0b4" stroke-width="2.5"/><rect x="44" y="28" width="32" height="5" rx="2.5" fill="#cdeadc"/>
      <rect x="10" y="74" width="44" height="28" rx="8" fill="url(#§m)" stroke="#8acbae" stroke-width="2.5"/><rect x="18" y="85.5" width="22" height="5" rx="2.5" fill="#fff" fill-opacity=".85"/>
      <rect x="66" y="74" width="44" height="28" rx="8" fill="#fff" stroke="#92d0b4" stroke-width="2.5"/><rect x="74" y="85.5" width="22" height="5" rx="2.5" fill="#cdeadc"/></svg>` },
    component: { form: "diamond", face: "happy", variants: true, svg: `<svg viewBox="0 0 120 120"><defs>${LG("§l", "#efe9fe", "#c4b1f5")}</defs>
      <g fill="url(#§l)" stroke="#b9a3f0" stroke-width="2.5" stroke-linejoin="round">
      <path d="M60 11 L76 27 L60 43 L44 27Z"/><path d="M27 44 L43 60 L27 76 L11 60Z"/><path d="M93 44 L109 60 L93 76 L77 60Z"/><path d="M60 77 L76 93 L60 109 L44 93Z"/></g>
      <path d="M53 24 L58 19" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".9"/></svg>` },
    warning: { form: "warning", face: "worried", shiver: true, svg: `<svg viewBox="0 0 120 120"><defs>${LG("§y", "#fff5d6", "#f8d983")}</defs>
      <path d="M60 16 L105 96 H15Z" fill="url(#§y)" stroke="#eec35c" stroke-width="7" stroke-linejoin="round"/>
      <rect x="55.5" y="44" width="9" height="30" rx="4.5" fill="#b98a2e"/><circle cx="60" cy="85" r="5.5" fill="#b98a2e"/></svg>` },
    autolayout: { form: "autolayout", face: "proud", svg: `<svg viewBox="0 0 120 120"><defs>${LG("§k", "#e3eefa", "#bcd4ef")}</defs>
      <rect x="8" y="28" width="104" height="66" rx="12" fill="#faf8ff" stroke="#c6b6f4" stroke-width="2.2"/>
      <rect x="18" y="39" width="22" height="44" rx="7" fill="url(#§k)" stroke="#a9c6e8" stroke-width="2"/>
      <rect x="49" y="39" width="22" height="44" rx="7" fill="url(#§k)" stroke="#a9c6e8" stroke-width="2"/>
      <rect x="80" y="39" width="22" height="44" rx="7" fill="url(#§k)" stroke="#a9c6e8" stroke-width="2"/>
      <rect x="41.5" y="53" width="6" height="16" rx="3" fill="#f7b8a0"/><rect x="72.5" y="53" width="6" height="16" rx="3" fill="#f7b8a0"/>
      <rect x="8" y="16" width="34" height="7" rx="3.5" fill="#e2d9fb"/></svg>` },
  };
  let uid = 0;
  function objEl(kind, size, cls) {
    const el = document.createElement("div");
    el.className = cls;
    el.innerHTML = OBJECTS[kind].svg.replace(/§/g, "mo" + uid++);
    const sv = el.querySelector("svg");
    sv.setAttribute("width", size); sv.setAttribute("height", size);
    return el;
  }
  const ORDER = ["puzzle", "chart", "info", "warning", "tree", "component", "autolayout"];
  let nextKind = 0;

  /* ---------- DOM ---------- */
  const stage = document.createElement("div");
  stage.className = "mc-stage";
  stage.innerHTML = `
    <div class="mc-ghosts" aria-hidden="true"></div>
    <button type="button" class="mc-creature" aria-label="Mochi, an ink creature. Drag to pick it up and shake it.">
      <svg class="mc-svg" viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <radialGradient id="mc-ink" cx="34%" cy="26%" r="82%"><stop offset="0" stop-color="#3c3d42"/><stop offset=".45" stop-color="#18191c"/><stop offset="1" stop-color="#060607"/></radialGradient>
          <radialGradient id="mc-sh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0f172b" stop-opacity=".22"/><stop offset="1" stop-color="#0f172b" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse class="mc-shadow" cx="70" cy="134" rx="44" ry="4.6" fill="url(#mc-sh)"/>
        <g class="mc-body"><g class="mc-form"></g><g class="mc-face"></g></g>
      </svg>
      <span class="mc-z" aria-hidden="true">z</span>
    </button>
    <div class="mc-wind" aria-hidden="true"><i></i><i></i><i></i></div>`;
  host.appendChild(stage);

  const creature = stage.querySelector(".mc-creature");
  const svg = creature.querySelector(".mc-svg");
  const body = svg.querySelector(".mc-body");
  const formG = svg.querySelector(".mc-form");
  const faceG = svg.querySelector(".mc-face");
  const shadow = svg.querySelector(".mc-shadow");
  const wind = stage.querySelector(".mc-wind");
  const ghosts = stage.querySelector(".mc-ghosts");

  const S = {
    w: 0, h: 0, W: 110, k: 110 / 140, wide: true,
    x: 0, y: 60, tx: 0, ty: 60, vx: 0, vy: 0,
    mode: "wander", t: 0, modeT: 0, idleFor: 2, sleepFor: 0, hopY: 0, hopPh: 0,
    sx: 1, sy: 1, rot: 0, pop: 1,
    look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 },
    blinkT: rand(2, 5), blinking: 0,
    form: "mochi", faceName: "", lastFace: "idle", power: null, powerT: 0,
    obj: null, eaten: [], nextSpawn: rand(2, 3.5),
    held: null, shake: 0, dizzy: 0,
  };

  /* ---------- Layout: beside the intro, from the subtitle line down to the tools line ---------- */
  const textRight = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right; };
  const yMin = () => (S.wide ? 64 : 46);                 // keeps Mochi above the row of spilled items
  const yMax = () => Math.max(yMin(), S.h - S.W * .95);
  function place() {
    const q = s => hero.querySelector(s);
    const sub = q(".sub"), intro = q(".intro"), tools = q(".tools"), wrap = q(".wrap");
    if (!sub || !intro || !tools || !wrap) return;
    const hr = hero.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), cs = getComputedStyle(wrap);
    const cRight = wr.right - parseFloat(cs.paddingRight), cLeft = wr.left + parseFloat(cs.paddingLeft);
    const lastTool = tools.lastElementChild || tools;
    const left = Math.max(textRight(sub), textRight(intro), lastTool.getBoundingClientRect().right) + 56;
    S.wide = cRight - left >= 300;
    if (S.wide) {
      const top = sub.getBoundingClientRect().top - hr.top, bottom = tools.getBoundingClientRect().bottom - hr.top;
      Object.assign(host.style, { left: left - hr.left + "px", width: cRight - left + "px", top: top + "px", height: bottom - top + "px" });
    } else {
      const top = (q(".hobbies-slot") || tools).getBoundingClientRect().bottom - hr.top + 24;
      Object.assign(host.style, { left: cLeft - hr.left + "px", width: cRight - cLeft + "px", top: top + "px", height: Math.max(150, hr.height - top - 28) + "px" });
    }
    const r = stage.getBoundingClientRect();
    S.w = r.width; S.h = r.height;
    S.W = S.wide ? 110 : 84; S.k = S.W / 140;
    creature.style.width = creature.style.height = S.W + "px";
    S.homeX = S.w - S.W - 6;
    S.homeY = yMin() + Math.min(12, (yMax() - yMin()) * .3);
    S.x = clamp(S.x || S.homeX, 0, S.w - S.W);
    S.y = clamp(S.y, yMin(), yMax());
  }

  /* ---------- Rendering ---------- */
  function setFace(name) {
    S.lastFace = name;
    if (S.faceName === name) return;
    S.faceName = name;
    faceG.innerHTML = FACES[name];
  }
  function setForm(name) {
    S.form = name;
    formG.innerHTML = FORMS[name].svg;
    const f = S.lastFace; S.faceName = ""; setFace(f);
    S.pop = 0;
  }
  const setMode = m => { S.mode = m; S.modeT = 0; stage.dataset.mode = m; };

  function draw() {
    const [ax, ay] = FORMS[S.form].a;
    faceG.setAttribute("transform", `translate(${ax} ${ay})`);
    const p = S.pop < 1 ? 1 + Math.sin(S.pop * Math.PI) * .16 * (1 - S.pop) - (1 - S.pop) * .12 : 1;
    body.setAttribute("transform", `translate(70 130) rotate(${S.rot.toFixed(2)}) scale(${(S.sx * p).toFixed(3)} ${(S.sy * (2 - p)).toFixed(3)}) translate(-70 -130)`);
    creature.style.transform = `translate3d(${S.x.toFixed(1)}px, ${(-(S.y + S.hopY)).toFixed(1)}px, 0)`;
    shadow.style.opacity = S.mode === "held" || S.mode === "fall" ? .25 : 1;
    shadow.setAttribute("transform", `translate(70 134) scale(${(1 - S.hopY / 40).toFixed(3)} 1) translate(-70 -134)`);
    const lx = S.look.x * 2, ly = S.look.y * 1.5;
    faceG.querySelectorAll(".mc-pupil").forEach(e => e.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`));
    faceG.querySelectorAll(".mc-eye").forEach(e => { e.style.transform = `scaleY(${S.blinking > 0 ? .1 : 1})`; });
  }
  function mouthPoint() {
    const [ax, ay] = FORMS[S.form].a;
    return { x: S.x + ax * S.k, y: S.y + S.hopY + (140 - (ay + 14)) * S.k };
  }

  /* ---------- Objects drift in from a different side each time ---------- */
  let lane = 0;
  function spawn() {
    const kind = ORDER[nextKind++ % ORDER.length];
    const el = objEl(kind, Math.round(S.W * .85), "mc-float");
    stage.appendChild(el);
    const r = el.getBoundingClientRect();
    const l = lane++ % 3;                                        // high, middle, low arc
    const restX = clamp(S.x - r.width - rand(36, 70), 0, S.w - r.width);
    const restY = clamp(S.y + [S.W * .55, S.W * .2, -S.W * .05][l] + rand(-6, 6), 0, S.h - r.height);
    const fromY = clamp(restY + [-30, 20, 50][l] + rand(-10, 10), 0, S.h - r.height);
    S.obj = { el, kind, w: r.width, h: r.height, fx: -24, fy: fromY, x: -24, y: fromY, rx: restX, ry: restY,
      arc: [26, -18, 34][l] * (Math.random() < .5 ? -1 : 1) * .6 + [26, -18, 34][l] * .4, t: 0, p: 0, rot: rand(-8, 8), seen: false };
  }

  /* ---------- Powers: Mochi becomes what it ate ---------- */
  function startPower(kind) {
    const o = OBJECTS[kind];
    S.power = kind; S.powerT = 3.4;
    S.lastFace = o.face; setForm(o.form);
    puff();
    if (o.variants) setTimeout(variants, 450);
  }
  function endPower() {
    if (!S.power) return;
    S.power = null; S.lastFace = "idle"; setForm("mochi"); puff();
  }
  function puff() {
    const c = { x: S.x + S.W / 2, y: S.y + S.W * .35 };
    for (let i = 0; i < 7; i++) {
      const d = document.createElement("i");
      d.className = "mc-puff";
      const a = (i / 7) * Math.PI * 2 + rand(-.3, .3), r = S.W * rand(.5, .65);
      d.style.left = c.x + "px"; d.style.bottom = c.y + "px";
      d.style.setProperty("--dx", (Math.cos(a) * r).toFixed(1) + "px");
      d.style.setProperty("--dy", (-Math.sin(a) * r * .7).toFixed(1) + "px");
      stage.appendChild(d);
      setTimeout(() => d.remove(), 650);
    }
  }
  function variants() {
    if (S.mode === "held") return;
    ghosts.innerHTML = "";
    const pad = 8, n = 3, gap = 6, fw = n * S.W + (n - 1) * gap + pad * 2;
    const frame = document.createElement("div");
    frame.className = "mc-variant-frame";
    frame.style.width = fw + "px"; frame.style.height = S.W + pad * 2 + "px";
    frame.style.transform = `translate3d(${clamp(S.x - S.W - gap - pad, -20, S.w - fw + 20)}px, ${(-(S.y - pad)).toFixed(1)}px, 0)`;
    const tints = ["#5a5c64", null, "var(--accent)"];
    for (let i = 0; i < n; i++) {
      const g = document.createElement("div");
      g.className = "mc-ghost";
      g.innerHTML = svg.outerHTML.replace(/mc-ink/g, "mc-ink-g" + i).replace(/mc-sh(?=["\)])/g, "mc-sh-g" + i);
      g.style.width = g.style.height = S.W + "px"; g.style.left = pad + i * (S.W + gap) + "px";
      g.style.setProperty("--d", i * 70 + "ms");
      if (tints[i]) g.querySelectorAll('[fill^="url(#mc-ink-g"]').forEach(e => { e.setAttribute("fill", tints[i]); if (e.getAttribute("stroke")) e.setAttribute("stroke", tints[i]); });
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

  /* ---------- Spilled items: out of the mouth, onto the floor, into a tidy row ---------- */
  const spilled = [];
  function slotX(i, w) {
    const gap = S.wide ? 72 : 58, n = spilled.length;
    const start = clamp(S.homeX + S.W / 2 - ((n - 1) * gap) / 2 - w / 2, 4, Math.max(4, S.w - (n - 1) * gap - w - 4));
    return start + i * gap;
  }
  function spill() {
    const kind = S.eaten.pop();
    if (!kind) return;
    const m = mouthPoint();
    const el = objEl(kind, S.wide ? 50 : 42, "mc-spilled");
    stage.appendChild(el);
    const r = el.getBoundingClientRect();
    spilled.push({ el, w: r.width, h: r.height, x: m.x - r.width / 2, y: m.y - r.height / 2, vx: rand(-200, 200) + S.vx * .2, vy: rand(60, 200), r: 0, vr: rand(-420, 420), settled: false });
    S.sx = .84; S.sy = 1.2;
  }
  function stepSpilled(dt) {
    spilled.forEach((it, i) => {
      if (!it.settled) {
        it.vy -= 900 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt;
        if (it.x < 0) { it.x = 0; it.vx *= -.5; } if (it.x > S.w - it.w) { it.x = S.w - it.w; it.vx *= -.5; }
        if (it.y <= 0) { it.y = 0; it.vy *= -.38; it.vx *= .7; it.vr *= .5; if (Math.abs(it.vy) < 40) { it.settled = true; it.vy = 0; } }
      } else {
        it.x += (slotX(i, it.w) - it.x) * Math.min(1, dt * 6);
        const nr = ((it.r % 360) + 540) % 360 - 180;
        it.r = nr * (1 - Math.min(1, dt * 8));
      }
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${(-(it.y + it.h)).toFixed(1)}px, 0) rotate(${it.r.toFixed(1)}deg)`;
    });
  }

  /* ---------- Picking Mochi up ---------- */
  const local = e => { const sr = stage.getBoundingClientRect(); return [e.clientX - sr.left, sr.bottom - e.clientY]; };
  creature.addEventListener("pointerdown", e => {
    if (reduce || e.button > 0) return;
    e.preventDefault();
    creature.setPointerCapture(e.pointerId);
    const [px, py] = local(e);
    S.held = { id: e.pointerId, ox: px - S.x, oy: py - S.y, lx: px, lt: performance.now(), dirX: 0 };
    S.vx = 0; S.shake = 0; S.dizzy = 0; S.hopY = 0;
    if (S.obj && S.mode === "inhale") { S.obj.p = 0; S.obj.seen = false; stage.classList.remove("sucking"); }
    setMode("held"); setFace("held");
    creature.classList.add("is-held");
  });
  creature.addEventListener("pointermove", e => {
    const h = S.held;
    if (!h || e.pointerId !== h.id) return;
    const [px, py] = local(e);
    const now = performance.now(), dt = Math.max(8, now - h.lt) / 1000;
    const vx = (px - h.lx) / dt;
    S.vx = S.vx * .6 + vx * .4;
    const d = Math.sign(vx);
    if (Math.abs(vx) > 420 && d && d !== h.dirX) { h.dirX = d; S.shake += 1; S.dizzy += .5; }
    h.lx = px; h.lt = now;
    S.x = clamp(px - h.ox, -S.W * .4, S.w - S.W * .6);
    S.y = clamp(py - h.oy, 0, S.h + S.W * .4);
    if (S.shake >= 3) {
      S.shake = 1;
      if (S.power) endPower();
      spill();
    }
  });
  const release = e => {
    if (!S.held || (e && e.pointerId !== S.held.id)) return;
    S.held = null; S.vy = 0;
    creature.classList.remove("is-held");
    setMode("fall");
  };
  creature.addEventListener("pointerup", release);
  creature.addEventListener("pointercancel", release);
  creature.addEventListener("keydown", e => {
    // Keyboard: Enter or Space gives Mochi a shake
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (S.power) endPower();
    spill(); S.dizzy = 1.5; setMode("idle"); S.idleFor = 1.5;
  });

  /* ---------- Behaviour ---------- */
  function newTarget() {
    // Stays at his spot on the right: a step or two around it, never a walk across
    S.tx = clamp(S.homeX - rand(0, 36), 0, S.w - S.W);
    S.ty = clamp(S.homeY + rand(-4, 14), yMin(), yMax());
  }

  function step(dt) {
    S.t += dt; S.modeT += dt; S.pop = Math.min(1, S.pop + dt / .45);
    const breathe = Math.sin(S.t * 2.1) * .02;
    S.blinkT -= dt;
    if (S.blinkT <= 0) { S.blinking = .12; S.blinkT = rand(2.2, 5.5); if (Math.random() < .2) S.blinkT = .25; }
    if (S.blinking > 0) S.blinking -= dt;
    if (S.power && S.mode !== "held") { S.powerT -= dt; if (S.powerT <= 0) endPower(); }

    const busy = S.mode === "held" || S.mode === "fall" || S.mode === "full" || S.mode === "sleep";
    if (!S.obj && !S.power && !busy) {
      S.nextSpawn -= dt;
      if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = rand(2.2, 3.4); }
    }

    const o = S.obj;
    if (o) {
      o.t += dt;
      if (S.mode === "inhale") {
        o.p = Math.min(1, o.p + dt * (.55 + o.p * 4.4));
        const m = mouthPoint(), k = o.p * o.p * (3 - 2 * o.p) * o.p;
        const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        const px = cx + (m.x - cx) * k, py = cy + (m.y - cy) * k;
        const ang = Math.atan2(-(m.y - cy), m.x - cx) * 180 / Math.PI;
        const s = 1 - .85 * k, st = 1 + Math.sin(Math.PI * Math.min(1, o.p * 1.1)) * .7;
        o.el.style.transform = `translate3d(${(px - o.w / 2).toFixed(1)}px, ${(-(py + o.h / 2)).toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg) scale(${(s * st).toFixed(3)}, ${(s / st).toFixed(3)}) rotate(${(-ang).toFixed(1)}deg)`;
        o.el.style.opacity = (1 - Math.max(0, o.p - .86) * 7).toFixed(2);
        wind.style.transform = `translate3d(${m.x.toFixed(1)}px, ${(-m.y).toFixed(1)}px, 0) rotate(${(-Math.atan2(cy - m.y, cx - m.x) * 180 / Math.PI).toFixed(1)}deg)`;
        if (o.p >= 1) { o.el.remove(); S.eaten.push(o.kind); S.obj = null; stage.classList.remove("sucking"); setMode("full"); setFace("full"); }
      } else {
        // Drift in from the left on its own arc, then float gently in place
        const a = Math.min(1, o.t / 1.8), e = 1 - Math.pow(1 - a, 3);
        o.x = o.fx + (o.rx - o.fx) * e; o.y = o.fy + (o.ry - o.fy) * e + Math.sin(Math.PI * e) * o.arc;
        const bob = Math.sin(o.t * 2.4) * 3 * a;
        o.el.style.opacity = Math.min(1, o.t * 2).toFixed(2);
        o.el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${(-(o.y + o.h) + bob).toFixed(1)}px, 0) rotate(${(o.rot * (1 - e * .5) + Math.sin(o.t * 1.7) * 2).toFixed(2)}deg)`;
        if (!o.seen && a >= 1 && (S.mode === "wander" || S.mode === "idle")) { o.seen = true; setMode("notice"); }
      }
    }

    if (o && S.mode !== "sleep" && S.mode !== "held") {
      const cx = o.x + o.w / 2 - (S.x + S.W / 2), cy = (o.y + o.h / 2) - (S.y + S.W * .45);
      const d = Math.hypot(cx, cy) || 1;
      S.lookT.x = cx / d; S.lookT.y = -cy / d;
    }
    S.look.x += (S.lookT.x - S.look.x) * Math.min(1, dt * 10);
    S.look.y += (S.lookT.y - S.look.y) * Math.min(1, dt * 10);

    let sx = 1 + breathe * .5, sy = 1 - breathe, rot = 0;
    S.hopY = 0;
    const powerFace = S.power ? OBJECTS[S.power].face : "idle";

    switch (S.mode) {
      case "wander": {
        // Small calm hops toward a point in the empty area
        const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy);
        S.hopPh += dt * 2.6;
        const ph = S.hopPh % 1;
        S.hopY = Math.sin(Math.PI * ph) * 6;
        sx = 1 + Math.cos(Math.PI * 2 * ph) * .03; sy = 1 - Math.cos(Math.PI * 2 * ph) * .03;
        rot = (dx > 0 ? 1 : -1) * 3;
        if (d > 2) { const sp = Math.min(42 * dt, d); S.x += dx / d * sp; S.y += dy / d * sp; }
        if (!o) { S.lookT.x = Math.sign(dx) * .7; S.lookT.y = dy > 0 ? .3 : -.1; }
        setFace(S.power ? powerFace : "idle");
        if (d <= 2) {
          S.hopPh = 0;
          if (!S.power && S.t > 20 && Math.random() < .15) { setMode("sleep"); S.sleepFor = rand(5, 8); setFace("sleep"); }
          else { setMode("idle"); S.idleFor = rand(2, 4); }
        }
        break;
      }
      case "idle": {
        setFace(S.dizzy > 0 ? "dizzy" : S.power ? powerFace : "idle");
        if (!o && S.modeT > .4 && Math.random() < dt * .7) { S.lookT.x = rand(-1, 1); S.lookT.y = rand(-.4, .8); }
        if (S.modeT > S.idleFor && !S.power) { newTarget(); setMode("wander"); }
        break;
      }
      case "notice": {
        const k = Math.min(1, S.modeT / .3);
        S.hopY = Math.sin(Math.PI * k) * 8;
        setFace("curious");
        sx = 1 - Math.sin(Math.PI * k) * .08; sy = 1 + Math.sin(Math.PI * k) * .12;
        if (S.modeT > .7) { setMode("inhale"); setFace("inhale"); stage.classList.add("sucking"); }
        break;
      }
      case "inhale": {
        const p = o ? o.p : 1;
        sx = 1.08 + p * .08; sy = .96 - p * .05;
        rot = (o && o.x + o.w / 2 > S.x + S.W / 2 ? 1 : -1) * 5 * (1 - p);
        if (!o) setMode("idle");
        break;
      }
      case "full": {
        const k = Math.min(1, S.modeT / .7);
        sx = 1.18 - k * .1 + Math.sin(S.modeT * 22) * .03 * (1 - k); sy = .9 + k * .06;
        if (S.modeT > .75) { setMode("idle"); S.idleFor = 3.4; startPower(S.eaten[S.eaten.length - 1]); }
        break;
      }
      case "held": {
        // Dangling from the hand: stretched, swinging with the movement
        sx = .9; sy = 1.14;
        rot = clamp(-S.vx * .035, -28, 28);
        S.vx *= .9;
        setFace(S.dizzy > 1 ? "dizzy" : "held");
        S.lookT.x = 0; S.lookT.y = -.6;
        break;
      }
      case "fall": {
        const floor = clamp(S.y, yMin(), yMax());
        if (S.y > floor + .5) { S.vy -= 1400 * dt; S.y = Math.max(floor, S.y + S.vy * dt); sx = .92; sy = 1.1; }
        else {
          S.y = floor; S.sx = 1.25; S.sy = .78;
          setMode("idle"); S.idleFor = S.dizzy > 0 ? 2.2 : 1.2;
          if (S.dizzy > 0) S.dizzy = 2.2;
          if (S.y < yMin()) S.y = yMin();
        }
        break;
      }
      case "sleep": {
        const deep = Math.sin(S.t * 1.3) * .04;
        sx = 1 + deep * .6; sy = 1 - deep;
        S.lookT.x = 0; S.lookT.y = 0;
        if (S.modeT > S.sleepFor) { setMode("idle"); S.idleFor = 1; S.blinking = .15; }
        break;
      }
    }
    if (S.mode !== "held" && S.dizzy > 0) { S.dizzy -= dt; rot += Math.sin(S.t * 9) * 4; }
    if (S.power && OBJECTS[S.power].shiver && S.mode !== "held") { rot += Math.sin(S.t * 55) * 2; S.x += Math.sin(S.t * 70) * .5; }

    S.sx += (sx - S.sx) * Math.min(1, dt * 14);
    S.sy += (sy - S.sy) * Math.min(1, dt * 14);
    S.rot += (rot - S.rot) * Math.min(1, dt * (S.mode === "held" ? 8 : 12));
    stepSpilled(dt);
    draw();
  }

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

  setForm("mochi");
  place(); draw();
  addEventListener("resize", () => { place(); draw(); });
  if (document.fonts) document.fonts.ready.then(() => { place(); draw(); });

  if (reduce) {
    setMode("idle");
    setInterval(() => { S.blinking = .15; draw(); setTimeout(() => { S.blinking = 0; draw(); }, 150); }, 4500);
    return;
  }
  newTarget(); setMode("wander");
  new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", run);
})();
