/* Tokyo: Neta-lee's poodle, peeking over a ledge on the right side of the home hero, beside the intro.
   She is the same Tokyo as in Neta-lee's presentation, with the same "Tokyo says" side notes.
   - Ink intro: the drop from the brush blooms in the water (ink-fluid.js) and Tokyo rises out of it.
   - She blinks, follows the cursor with her eyes, flicks an ear now and then.
   - Hover: she enjoys it (eyes closed, head tilt).
   - Click (or Enter): a wet-dog shake. Ink flies off her curls into the water and Neta-lee's hobbies
     tumble out and land in a row; hover one to read it. After a while they are gone again.
   Self-contained inside [data-mochi]. Absolutely positioned. Runs only while visible.
   Reduced motion: Tokyo sits still with her first note. */
(() => {
  const host = document.querySelector("[data-mochi]");
  const hero = host && host.closest(".hero");
  if (!host || !hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ink = () => (window.nlaInk && window.nlaInk.ok ? window.nlaInk : null);

  const LG = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  /* Objects in ink: flat washes of diluted ink, brush outlines with soft uneven edges (the same
     #mc-rough filter as Mochi), and red only where sumi-e would use it (a sun, a seal). */
  const K = "#1d1e22", W1 = "#e2e3e6", W2 = "#b9bbc1", W3 = "#7f828b", W4 = "#4a4c53", RED = "#d33a2c";
  const OUT = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const OBJECTS = {
    games: { form: "games", face: "happy", cap: "I play video games", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <path d="M34 38 H86 C102 38 112 50 112 68 C112 86 104 96 94 96 C86 96 82 88 76 84 H44 C38 88 34 96 26 96 C16 96 8 86 8 68 C8 50 18 38 34 38Z" fill="${W1}" ${OUT}/>
      <path d="M30 56 V74 M21 65 H39" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="88" cy="56" r="5" fill="${RED}"/><circle cx="98" cy="66" r="5" fill="${K}"/><circle cx="78" cy="66" r="5" fill="${K}"/><circle cx="88" cy="76" r="5" fill="${W3}"/>
      <path d="M50 54 h8 M62 54 h8" stroke="${W3}" stroke-width="4" stroke-linecap="round"/></g></svg>` },
    lego: { form: "lego", face: "proud", cap: "I build with LEGO", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)" fill="${W2}" ${OUT}>
      <rect x="20" y="31" width="15" height="16" rx="3.5"/><rect x="42" y="31" width="15" height="16" rx="3.5"/><rect x="64" y="31" width="15" height="16" rx="3.5"/><rect x="86" y="31" width="15" height="16" rx="3.5"/>
      <rect x="12" y="44" width="97" height="48" rx="7"/></g>
      <path d="M22 56 V80" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/></svg>` },
    cooking: { form: "pot", face: "proud", cap: "I cook and host friends", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <path d="M46 30 c-6 -7 6 -10 0 -18 M60 26 c-6 -7 6 -10 0 -18 M74 30 c-6 -7 6 -10 0 -18" fill="none" stroke="${W2}" stroke-width="3.4" stroke-linecap="round"/>
      <g fill="${W4}" ${OUT}><rect x="7" y="64" width="17" height="9" rx="4.5"/><rect x="96" y="64" width="17" height="9" rx="4.5"/>
      <rect x="20" y="58" width="80" height="42" rx="12"/><path d="M22 58 Q60 34 98 58Z"/><circle cx="60" cy="42" r="5"/></g>
      <path d="M30 72 H90" stroke="${W3}" stroke-width="5" stroke-linecap="round"/></g></svg>` },
    travel: { form: "plane", face: "happy", cap: "I travel the world", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <path d="M10 104 C26 100 30 90 42 88" fill="none" stroke="${W3}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="M14 62 L112 22 L78 100 L62 74Z" fill="#fbfaf7" ${OUT}/>
      <path d="M62 74 L64 92 L72 84Z" fill="${W2}" ${OUT}/>
      <path d="M62 74 L112 22" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/></g></svg>` },
    japan: { form: "fuji", face: "proud", cap: "Japan, especially", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <circle cx="88" cy="34" r="13" fill="${RED}"/>
      <path d="M8 100 L46 46 Q60 36 74 46 L112 100Z" fill="${W3}" ${OUT}/>
      <path d="M46 46 Q60 36 74 46 L69 55 L63 50 L57 57 L51 51Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M4 101.5 H116" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g></svg>` },
    skiing: { form: "ski", face: "happy", slide: true, cap: "I go skiing", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <path d="M2 112 C24 96 62 84 116 54 C119 82 113 104 98 112Z" fill="${W1}"/>
      <path d="M2 112 C24 96 62 84 118 52" fill="none" stroke="${W2}" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 22 L26 86 M58 18 L46 82" stroke="${W4}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="27.5" cy="80" r="4.2" fill="none" stroke="${W4}" stroke-width="2.2"/><circle cx="47.5" cy="76" r="4.2" fill="none" stroke="${W4}" stroke-width="2.2"/>
      <path d="M12 100 L90 58 Q99 53 101 61 M22 108 L100 66 Q109 61 111 69" fill="none" stroke="${K}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="47" y="70" width="12" height="9" rx="2.5" fill="${W3}" stroke="${K}" stroke-width="2" transform="rotate(-28 53 75)"/>
      <rect x="57" y="78" width="12" height="9" rx="2.5" fill="${W3}" stroke="${K}" stroke-width="2" transform="rotate(-28 63 83)"/></g></svg>` },
    boardgames: { form: "die", face: "happy", cap: "I love board games", svg: `<svg viewBox="0 0 120 120"><g filter="url(#mc-rough)">
      <g transform="rotate(-10 46 62)"><rect x="16" y="32" width="60" height="60" rx="12" fill="#fbfaf7" ${OUT}/>
      <g fill="${K}"><circle cx="31" cy="47" r="5"/><circle cx="61" cy="47" r="5"/><circle cx="46" cy="62" r="5" fill="${RED}"/><circle cx="31" cy="77" r="5"/><circle cx="61" cy="77" r="5"/></g></g>
      <g fill="${W4}" ${OUT}><path d="M84 100 C84 84 88 72 96 66 C104 72 108 84 108 100Z"/><circle cx="96" cy="56" r="9"/><rect x="80" y="98" width="32" height="7" rx="3.5"/></g></g></svg>` },
    ink: { form: "brush", face: "think", paint: true, cap: "I paint with Chinese ink", svg: `<svg viewBox="0 0 120 120">
      <g transform="rotate(-6 60 60)"><rect x="22" y="12" width="70" height="94" rx="4" fill="#fbf7ee" stroke="#e5d9c2" stroke-width="2"/>
      <g stroke="#2b2d34" stroke-linecap="round" fill="none"><path d="M50 98 L50 76 M50.5 72 L51 52 M51.5 48 L52.5 26" stroke-width="5"/>
      <path d="M48 79 h5 M48.5 55 h5 M49.5 31 h5" stroke-width="2.4"/></g>
      <g fill="#2b2d34"><path d="M52 52 C60 46 70 42 80 42 C72 49 62 53 52 55Z"/><path d="M52 50 C58 40 66 34 76 30 C70 38 62 45 52 52Z" opacity=".85"/>
      <path d="M50 76 C42 70 34 68 28 70 C35 74 42 77 50 78Z" opacity=".9"/><path d="M52.5 28 C60 22 68 20 76 21 C69 26 61 29 52.5 31Z" opacity=".8"/></g>
      <rect x="74" y="88" width="10" height="10" rx="1.5" fill="#e0745f"/></g>
      <g transform="rotate(38 98 70)"><rect x="95" y="34" width="7" height="50" rx="3.5" fill="#d9d4c6" stroke="#1d1e22" stroke-width="1.6"/>
      <rect x="94" y="82" width="9" height="6" rx="2" fill="#3a2e26"/><path d="M94.5 88 H102.5 C103 96 100 102 98.5 106 C97 102 94 96 94.5 88Z" fill="#1d1d20"/></g></svg>` },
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
  const ORDER = ["games", "lego", "cooking", "travel", "japan", "skiing", "boardgames", "ink"];

  const LINES = {
    hello: "And I'm Tokyo. I'll pop in now and then with a side note.",
    wet: "I just got out of the water. Click me.",
    shook: "Oops. Those are Neta-lee's hobbies. Hover one.",
  };

  /* ---------- Tokyo, in layers so her head and ears can move on their own ---------- */
  const CURL = 'fill="none" stroke="#3a3a48" stroke-width="2.4" stroke-linecap="round"';
  const TOKYO = `
    <svg class="tk-svg" viewBox="0 0 250 250" aria-hidden="true">
      <defs><filter id="mc-rough" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
      <g class="tk-body"><ellipse cx="125" cy="250" rx="80" ry="58" fill="#1d1d25"/></g>
      <g class="tk-head">
        <g class="tk-ear tk-ear-l" fill="#1d1d25"><circle cx="62" cy="118" r="14"/><circle cx="56" cy="140" r="14"/><circle cx="60" cy="162" r="14"/><circle cx="52" cy="184" r="14"/><circle cx="68" cy="180" r="14"/>
          <path d="M54 136a8 8 0 0 1 8-6M58 158a8 8 0 0 1 8-6" ${CURL}/></g>
        <g class="tk-ear tk-ear-r" fill="#1d1d25"><circle cx="188" cy="118" r="14"/><circle cx="194" cy="140" r="14"/><circle cx="190" cy="162" r="14"/><circle cx="198" cy="184" r="14"/><circle cx="182" cy="180" r="14"/>
          <path d="M192 136a8 8 0 0 0-8-6M188 158a8 8 0 0 0-8-6" ${CURL}/></g>
        <ellipse cx="125" cy="132" rx="58" ry="56" fill="#1d1d25"/>
        <g class="tk-knot" fill="#1d1d25"><circle cx="92" cy="76" r="14"/><circle cx="112" cy="64" r="14"/><circle cx="134" cy="62" r="14"/><circle cx="156" cy="72" r="14"/><circle cx="168" cy="92" r="14"/><circle cx="80" cy="96" r="14"/><circle cx="124" cy="82" r="14"/><circle cx="102" cy="88" r="14"/><circle cx="146" cy="88" r="14"/>
          <path d="M86 74a8 8 0 0 1 12-4M108 60a8 8 0 0 1 12-2M130 58a8 8 0 0 1 12 1M152 68a8 8 0 0 1 10 6M164 88a8 8 0 0 1 8 8M76 92a8 8 0 0 1 8-6M118 78a8 8 0 0 1 12 0" ${CURL}/></g>
        <ellipse cx="125" cy="150" rx="30" ry="24" fill="#26262f"/>
        <ellipse cx="125" cy="140" rx="11" ry="8" fill="#0b0b10"/><ellipse cx="121" cy="137" rx="3.4" ry="2" fill="#5b5b6b"/>
        <path class="tk-mouth" d="M125 148v7M115 158q10 7 20 0" stroke="#0b0b10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <g class="tk-eyes">
          <g class="tk-eye"><ellipse cx="103" cy="118" rx="6.5" ry="7" fill="#0b0b10"/><circle class="tk-glint" cx="105" cy="115.5" r="2.2" fill="#fff"/></g>
          <g class="tk-eye"><ellipse cx="147" cy="118" rx="6.5" ry="7" fill="#0b0b10"/><circle class="tk-glint" cx="149" cy="115.5" r="2.2" fill="#fff"/></g>
        </g>
        <path class="tk-happy" d="M96 120q7-8 14 0M140 120q7-8 14 0" stroke="#8b8b9b" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>
      <g class="tk-paws" fill="#1d1d25"><ellipse cx="88" cy="238" rx="24" ry="16"/><ellipse cx="162" cy="238" rx="24" ry="16"/>
        <path d="M80 236a6 6 0 0 1 8-4M154 236a6 6 0 0 1 8-4" ${CURL} stroke-width="2.2"/></g>
    </svg>`;

  /* ---------- DOM ---------- */
  const stage = document.createElement("div");
  stage.className = "mc-stage tk-stage";
  stage.innerHTML = `
    <div class="tk-card" role="status" aria-live="polite"><b>Tokyo says</b><p></p></div>
    <div class="tk-peek"><button type="button" class="tk-dog" aria-label="Tokyo, Neta-lee's dog. Press to make her shake.">${TOKYO}</button></div>
    <svg class="tk-ledge" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path d="M4 7 C60 4 120 8 180 5.5 C230 3.5 270 6 296 6" fill="none" stroke="#1d1e22" stroke-width="3.2" stroke-linecap="round" filter="url(#mc-rough)"/></svg>
    <div class="tk-tip" aria-hidden="true"></div>`;
  host.appendChild(stage);
  const peek = stage.querySelector(".tk-peek"), dog = stage.querySelector(".tk-dog");
  const svgEl = dog.querySelector("svg"), head = svgEl.querySelector(".tk-head"), earL = svgEl.querySelector(".tk-ear-l"), earR = svgEl.querySelector(".tk-ear-r");
  const knot = svgEl.querySelector(".tk-knot"), eyes = svgEl.querySelector(".tk-eyes"), glints = svgEl.querySelectorAll(".tk-glint"), body = svgEl.querySelector(".tk-body");
  const card = stage.querySelector(".tk-card"), cardText = card.querySelector("p"), ledge = stage.querySelector(".tk-ledge"), tip = stage.querySelector(".tk-tip");

  const S = { w: 0, h: 0, D: 170, wide: true, rise: 0, t: 0, blink: rand(2, 4), blinking: 0, hover: false, look: [0, 0], lookT: [0, 0],
    shakeT: -1, flickT: rand(6, 10), flick: -1, tilt: 0, born: !window.nlaInkIntro || reduce, said: {} };

  /* ---------- Layout: beside the intro, from the subtitle line down to the tools line ---------- */
  const textRight = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right; };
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
      const top = sub.getBoundingClientRect().top - hr.top - 20, bottom = tools.getBoundingClientRect().bottom - hr.top;
      Object.assign(host.style, { left: left - hr.left + "px", width: cRight - left + "px", top: top + "px", height: bottom - top + "px" });
    } else {
      const top = tools.getBoundingClientRect().bottom - hr.top + 20;
      Object.assign(host.style, { left: cLeft - hr.left + "px", width: cRight - cLeft + "px", top: top + "px", height: Math.max(170, hr.height - top - 28) + "px" });
    }
    const r = stage.getBoundingClientRect();
    S.w = r.width; S.h = r.height;
    S.D = S.wide ? Math.min(176, S.h * .86) : 128;
    Object.assign(peek.style, { width: S.D + "px", height: S.D + "px", right: (S.wide ? 8 : 0) + "px" });
    const lw = S.D * (S.wide ? 1.5 : 1.3), lr = (S.wide ? 8 : 0) - (lw - S.D) / 2;
    Object.assign(ledge.style, { width: lw + "px", right: (S.wide ? lr : Math.max(0, lr)) + "px" });
    card.style.right = S.D + (S.wide ? 20 : 8) + "px";
    card.style.maxWidth = Math.min(300, S.w - S.D - 24) + "px";
    card.style.bottom = S.D * (S.wide ? .42 : .5) + "px";
  }

  /* ---------- Notes ---------- */
  let cardTimer = 0;
  function say(key, ms) {
    clearTimeout(cardTimer);
    cardText.textContent = LINES[key];
    card.classList.add("in");
    if (ms) cardTimer = setTimeout(() => card.classList.remove("in"), ms);
  }

  /* ---------- Hobbies that fall out of her curls ---------- */
  const items = [];
  function slotX(i, w) {
    const n = items.length, room = S.w - S.D - (S.wide ? 28 : 12) - w;
    const gap = Math.min(S.wide ? 58 : 44, n > 1 ? room / (n - 1) : 0);
    return Math.max(0, room - (n - 1) * gap) + i * gap;
  }
  function headPoint() {           // in stage coordinates, y measured up from the floor
    return { x: S.w - (S.wide ? 8 : 0) - S.D / 2, y: S.D * .62 };
  }
  function spillAll() {
    items.forEach(it => it.el.remove()); items.length = 0;
    const hp = headPoint(), size = S.wide ? 46 : 36;
    ORDER.forEach((kind, i) => {
      const el = objEl(kind, size, "mc-spilled tk-item");
      el.dataset.cap = OBJECTS[kind].cap;
      stage.appendChild(el);
      const a = Math.PI * (.55 + .85 * Math.random());          // mostly up and to the left
      const sp = rand(330, 520);
      items.push({ el, kind, w: size, h: size, x: hp.x - size / 2 + rand(-S.D * .2, S.D * .2), y: hp.y + rand(-10, 20),
        vx: Math.cos(a) * sp * 1.15, vy: Math.sin(a) * sp, r: rand(-30, 30), vr: rand(-420, 420), settled: false, delay: i * .045, life: 11 });
      el.addEventListener("pointerenter", () => showTip(el));
      el.addEventListener("pointerleave", () => tip.classList.remove("in"));
    });
  }
  function showTip(el) {
    tip.textContent = el.dataset.cap;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    tip.style.left = clamp(r.left + r.width / 2 - sr.left, 70, S.w - 70) + "px";
    tip.style.bottom = sr.bottom - r.top + 8 + "px";
    tip.classList.add("in");
    items.forEach(it => { it.life = Math.max(it.life, 5); });
  }
  function stepItems(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.delay > 0) { it.delay -= dt; it.el.style.opacity = 0; continue; }
      it.el.style.opacity = it.out ? Math.max(0, 1 - it.out / .45) : 1;
      if (!it.settled) {
        it.vy -= 1100 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt;
        if (it.x < 0) { it.x = 0; it.vx *= -.5; }
        if (it.y <= 0) { it.y = 0; it.vy *= -.35; it.vx *= .6; it.vr *= .5; if (Math.abs(it.vy) < 50) { it.settled = true; it.vy = 0; } }
      } else {
        it.x += (slotX(i, it.w) - it.x) * Math.min(1, dt * 6);
        it.r = (((it.r % 360) + 540) % 360 - 180) * (1 - Math.min(1, dt * 8));
        if (!it.out) { it.life -= dt; if (it.life <= 0) it.out = 1e-6; }
      }
      if (it.out) { it.out += dt; if (it.out > .45) { it.el.remove(); items.splice(i, 1); continue; } }
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${(-(it.y + it.h)).toFixed(1)}px, 0) rotate(${it.r.toFixed(1)}deg)`;
    }
  }

  /* ---------- The shake ---------- */
  function shake() {
    if (!S.born || S.shakeT >= 0) return;
    S.shakeT = 0;
    card.classList.remove("in");
    setTimeout(spillAll, 180);
    setTimeout(() => say("shook", 6000), 1250);
    S.said.wet = true;
  }
  function splash(k) {
    // ink flung off her curls, into the water and as a few drops on the page
    const r = dog.getBoundingClientRect();
    const a = rand(0, Math.PI * 2), d = r.width * rand(.35, .55);
    const x = r.left + r.width / 2 + Math.cos(a) * d, y = r.top + r.height * .45 + Math.sin(a) * d * .6;
    const I = ink();
    if (I) I.puff(x, y, Math.min(r.width, 120) * .3 * k);
    const dot = document.createElement("i");
    dot.className = "tk-drop";
    const sr = stage.getBoundingClientRect();
    dot.style.left = x - sr.left + "px"; dot.style.top = y - sr.top + "px";
    dot.style.setProperty("--dx", Math.cos(a) * rand(40, 90) + "px");
    dot.style.setProperty("--dy", Math.sin(a) * rand(30, 60) + 30 + "px");
    stage.appendChild(dot);
    setTimeout(() => dot.remove(), 700);
  }
  dog.addEventListener("click", shake);
  dog.addEventListener("pointerenter", () => { S.hover = true; });
  dog.addEventListener("pointerleave", () => { S.hover = false; });
  hero.addEventListener("pointermove", e => {
    const r = dog.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1;
    S.lookT = [dx / d * Math.min(1, d / 200), dy / d * Math.min(1, d / 200)];
  });
  hero.addEventListener("pointerleave", () => { S.lookT = [0, 0]; });

  /* ---------- Birth (after the ink intro) ---------- */
  function born() {
    if (S.born && S.rise >= 1) return;
    S.born = true;
    setTimeout(() => say("hello", 6500), 650);
    setTimeout(() => { if (!S.said.wet) { S.said.wet = true; say("wet", 9000); S.shiver = 1; } }, 12000);
  }
  addEventListener("nla:mochi-born", born);

  /* ---------- Frame ---------- */
  const set = (el, v) => el.setAttribute("transform", v);
  function step(dt) {
    S.t += dt;
    if (S.born) S.rise = Math.min(1, S.rise + dt / .55);
    const e = S.rise < 1 ? 1 - Math.pow(1 - S.rise, 3) : 1;
    const over = S.rise < 1 ? Math.sin(S.rise * Math.PI) * .06 : 0;
    dog.style.transform = `translateY(${((1 - e) * 100 - over * 100).toFixed(2)}%)`;

    // blink
    S.blink -= dt;
    if (S.blink <= 0) { S.blinking = .13; S.blink = rand(2.5, 5.5); }
    if (S.blinking > 0) S.blinking -= dt;
    // eyes follow the cursor
    S.look[0] += (S.lookT[0] - S.look[0]) * Math.min(1, dt * 8);
    S.look[1] += (S.lookT[1] - S.look[1]) * Math.min(1, dt * 8);
    const happy = S.hover && S.shakeT < 0;
    svgEl.classList.toggle("is-happy", happy);
    set(eyes, `translate(${(S.look[0] * 3).toFixed(2)} ${(S.look[1] * 2.4).toFixed(2)})`);
    eyes.style.transform = `scaleY(${S.blinking > 0 ? .1 : 1})`;
    glints.forEach(g => set(g, `translate(${(S.look[0] * 1.2).toFixed(2)} ${(S.look[1] * 1).toFixed(2)})`));

    // head: a gentle idle sway, a tilt when petted, an ear flick now and then
    S.tilt += ((happy ? 9 : 0) - S.tilt) * Math.min(1, dt * 5);
    let hRot = Math.sin(S.t * .9) * 1.2 + S.tilt, hx = 0, eL = 0, eR = 0, ky = 0;
    S.flickT -= dt;
    if (S.flickT <= 0 && S.flick < 0) { S.flick = 0; S.flickSide = Math.random() < .5 ? -1 : 1; S.flickT = rand(7, 13); }
    if (S.flick >= 0) { S.flick += dt; const k = Math.sin(Math.min(1, S.flick / .35) * Math.PI); if (S.flickSide < 0) eL = -16 * k; else eR = 16 * k; if (S.flick > .35) S.flick = -1; }
    if (S.shiver > 0) { S.shiver -= dt * .8; hRot += Math.sin(S.t * 60) * 1.4 * S.shiver; }

    // the wet-dog shake: fast, decaying, ears flying outward a beat behind the head
    if (S.shakeT >= 0) {
      S.shakeT += dt;
      const t = S.shakeT, env = Math.min(1, t / .12) * Math.exp(-Math.max(0, t - .25) * 2.6), w = Math.PI * 2 * 7.5;
      hRot += 15 * env * Math.sin(w * t);
      hx = 7 * env * Math.sin(w * t);
      eL += -26 * env * Math.abs(Math.sin(w * t - .7)) - 6 * env;
      eR += 26 * env * Math.abs(Math.sin(w * t - .7)) + 6 * env;
      ky = -6 * env * Math.abs(Math.sin(w * t * 2));
      if (env > .25 && Math.random() < dt * 26) splash(env);
      if (t > 1.6) S.shakeT = -1;
    }
    set(head, `translate(${hx.toFixed(2)} 0) rotate(${hRot.toFixed(2)} 125 175)`);
    set(earL, `rotate(${eL.toFixed(2)} 64 112)`);
    set(earR, `rotate(${eR.toFixed(2)} 186 112)`);
    set(knot, `translate(0 ${ky.toFixed(2)})`);
    set(body, `translate(${(hx * .4).toFixed(2)} 0)`);

    stepItems(dt);
  }

  /* ---------- Loop: only while visible ---------- */
  let raf = 0, last = 0, visible = false;
  const frame = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    step(dt);
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  place();
  addEventListener("resize", place);
  if (document.fonts) document.fonts.ready.then(place);
  dog.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shake(); } });

  if (reduce) { S.rise = 1; dog.style.transform = "none"; cardText.textContent = LINES.hello; card.classList.add("in"); return; }
  if (S.born) { setTimeout(born, 300); S.born = false; }
  else setTimeout(born, 6500);                     // in case the intro never finishes
  new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", run);
})();
