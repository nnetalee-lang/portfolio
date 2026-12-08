/* Mochi: a small black ink dumpling that lives in the empty right side of the home hero,
   beside the intro paragraph. It replaces the hobbies drawing: Neta-lee's hobbies drift in from the
   left, Mochi inhales each one and for a few seconds becomes its shape, and the hobbies caption on
   the left names it (window.nlaHobbyCap, set up in site.js):
     controller -> video games     brick -> LEGO          pot -> cooking and hosting
     paper plane -> travel         mountain -> Japan      skis -> skiing (Mochi glides)
     die -> board games            brush -> Chinese ink painting
   You can pick Mochi up and shake it: what it ate falls out and lines up on the floor,
   then the row clears away after a few seconds and Mochi carries on.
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
    mochi: { a: [70, 96], svg: `<ellipse cx="54" cy="130" rx="9" ry="3.6" fill="#1b1c20"/><ellipse cx="86" cy="130" rx="9" ry="3.6" fill="#1b1c20"/>
      <path d="M68 59 C66 51 70 45 77 46 C72 48 71 53 73 58" fill="#1b1c20"/>
      <path d="M70 58 C98 58 114 76 114 100 C114 116 102 128 70 128 C38 128 26 116 26 100 C26 76 42 58 70 58Z" ${INK}/>
` },
    games: { a: [70, 90], svg: `<path d="M40 66 H100 C118 66 130 80 130 100 C130 118 122 128 110 128 C100 128 96 120 88 114 H52 C44 120 40 128 30 128 C18 128 10 118 10 100 C10 80 22 66 40 66Z" ${INK}/>
      <path d="M28 93 V107 M21 100 H35" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>
      <g fill="#fff" fill-opacity=".3"><circle cx="110" cy="92" r="3.2"/><circle cx="118" cy="100" r="3.2"/><circle cx="102" cy="100" r="3.2"/><circle cx="110" cy="108" r="3.2"/></g>` },
    lego: { a: [70, 98], svg: `<rect x="23" y="58" width="16" height="18" rx="4" ${INK}/><rect x="49" y="58" width="16" height="18" rx="4" ${INK}/><rect x="75" y="58" width="16" height="18" rx="4" ${INK}/><rect x="101" y="58" width="16" height="18" rx="4" ${INK}/>
      <rect x="14" y="72" width="112" height="56" rx="9" ${INK}/>` },
    pot: { a: [70, 102], svg: `<path d="M52 44 c-6 -7 6 -10 0 -18 M70 40 c-6 -7 6 -10 0 -18 M88 44 c-6 -7 6 -10 0 -18" fill="none" stroke="#9aa3b2" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
      <rect x="4" y="88" width="20" height="10" rx="5" ${INK}/><rect x="116" y="88" width="20" height="10" rx="5" ${INK}/>
      <rect x="18" y="80" width="104" height="48" rx="14" ${INK}/><path d="M18 80 Q70 50 122 80Z" ${INK}/><circle cx="70" cy="60" r="7" ${INK}/>` },
    plane: { a: [84, 84], svg: `<path d="M10 86 L132 42 L92 128 L72 100Z" ${RIM} stroke-width="5"/>` },
    fuji: { a: [70, 102], svg: `<circle cx="114" cy="40" r="11" fill="var(--seal)"/><path d="M6 128 L52 60 Q70 48 88 60 L134 128Z" ${RIM} stroke-width="5"/>
      <path d="M52 60 Q70 48 88 60 L82 70 L76 64 L70 72 L64 64 L58 70Z" fill="#fff" fill-opacity=".92" stroke="#fff" stroke-opacity=".92" stroke-width="2" stroke-linejoin="round"/>` },
    ski: { a: [70, 98], svg: `<path d="M114 90 L126 126" stroke="#16171b" stroke-width="3" stroke-linecap="round"/><path d="M120 120 h10" stroke="#16171b" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70 62 C98 62 112 80 112 100 C112 116 100 124 70 124 C40 124 28 116 28 100 C28 80 42 62 70 62Z" ${INK}/>
      <path d="M40 78 C44 60 56 52 70 52 C84 52 96 60 100 78 C88 71 52 71 40 78Z" fill="var(--seal)"/><circle cx="70" cy="47" r="6" fill="var(--seal)"/>
      <path d="M6 130 H120 C128 130 132 126 132 120" fill="none" stroke="#16171b" stroke-width="5" stroke-linecap="round"/>` },
    die: { a: [70, 88], svg: `<rect x="28" y="44" width="84" height="84" rx="18" ${INK}/>
      <g fill="#fff" fill-opacity=".9"><circle cx="45" cy="61" r="5.5"/><circle cx="95" cy="61" r="5.5"/><circle cx="45" cy="111" r="5.5"/><circle cx="95" cy="111" r="5.5"/></g>` },
    brush: { a: [70, 92], svg: `<rect x="61" y="6" width="18" height="58" rx="8" ${INK}/><rect x="56" y="60" width="28" height="14" rx="4" fill="#3a3c43"/>
      <path d="M50 74 H90 C96 92 86 114 70 128 C54 114 44 92 50 74Z" ${INK}/><ellipse cx="106" cy="127" rx="10" ry="2.6" fill="#16171b" opacity=".45"/>` },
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
  let nextKind = 0;

  /* ---------- DOM ---------- */
  const stage = document.createElement("div");
  stage.className = "mc-stage";
  stage.innerHTML = `
    <div class="mc-ghosts" aria-hidden="true"></div>
    <button type="button" class="mc-creature" aria-label="Mochi, an ink creature that turns into my hobbies. Drag to pick it up and shake it.">
      <svg class="mc-svg" viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <radialGradient id="mc-ink" cx="34%" cy="26%" r="82%"><stop offset="0" stop-color="#222327"/><stop offset="1" stop-color="#1b1c20"/></radialGradient>
          <filter id="mc-rough" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter>
          <radialGradient id="mc-sh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0f172b" stop-opacity=".22"/><stop offset="1" stop-color="#0f172b" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse class="mc-shadow" cx="70" cy="134" rx="44" ry="4.6" fill="url(#mc-sh)"/>
        <g class="mc-body"><g class="mc-form" filter="url(#mc-rough)"></g><g class="mc-face"></g></g>
      </svg>
      <span class="mc-z" aria-hidden="true">z</span>
    </button>
    <div class="mc-wind" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="mc-cap" aria-live="polite"></p>
    <div class="mc-hint" aria-hidden="true"><span>psst… pick me up<br>and give me a shake</span>
      <svg viewBox="0 0 56 40" width="56" height="40"><path d="M4 33 C20 37 38 30 49 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M41 12 L50 7 L52 17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
  host.appendChild(stage);

  const creature = stage.querySelector(".mc-creature");
  const svg = creature.querySelector(".mc-svg");
  const body = svg.querySelector(".mc-body");
  const formG = svg.querySelector(".mc-form");
  const faceG = svg.querySelector(".mc-face");
  const shadow = svg.querySelector(".mc-shadow");
  const wind = stage.querySelector(".mc-wind");
  const ghosts = stage.querySelector(".mc-ghosts");
  const hint = stage.querySelector(".mc-hint");
  const cap = stage.querySelector(".mc-cap");
  // A short line under Mochi names the hobby while Mochi wears its shape
  let capT = 0;
  function showCap(text) {
    clearTimeout(capT);
    hint.classList.remove("in");
    cap.textContent = text;
    const half = cap.offsetWidth / 2;
    cap.style.left = clamp(S.x + S.W / 2, half, S.w - half).toFixed(0) + "px";
    cap.style.bottom = Math.max(4, S.y - 26).toFixed(0) + "px";      // just under Mochi
    capT = setTimeout(() => cap.classList.add("in"), 180);
  }
  function hideCap() { clearTimeout(capT); cap.classList.remove("in"); }
  let powers = 0, hintShown = false, touched = false;
  // The note shows once per visit, after Mochi has eaten two hobbies, until it is picked up (or 14s pass)
  function maybeHint() {
    if (hintShown || touched || powers < 2 || reduce) return;
    hintShown = true;
    hint.style.right = Math.max(0, S.w - S.homeX + 2) + "px";
    hint.classList.add("in");
    S.nextSpawn = Math.max(S.nextSpawn, 3.5);            // give the note a quiet moment before the next hobby
    setTimeout(() => hint.classList.remove("in"), 14000);
  }
  creature.addEventListener("pointerenter", () => { S.hover = true; });
  creature.addEventListener("pointerleave", () => { S.hover = false; });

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
    S.power = kind; S.powerT = 2.4;
    S.lastFace = o.face; setForm(o.form);
    showCap(o.cap);
    powers++;
    puff();
    if (o.variants) setTimeout(variants, 450);
    if (o.paint) setTimeout(() => { if (S.power === kind) paintBamboo(); }, 250);
  }
  // While Mochi is the brush, a bamboo stalk is painted on the floor beside it, stroke by stroke
  let painting = null;
  function paintBamboo() {
    painting = document.createElement("div");
    painting.className = "mc-paint";
    const h = S.W * 1.05;
    painting.innerHTML = `<svg viewBox="0 0 60 100" width="${(h * .6).toFixed(0)}" height="${h.toFixed(0)}"><g filter="url(#mc-rough)" fill="none" stroke="#16171b" stroke-linecap="round">
      <path class="st" style="--d:0ms" d="M30 98 L30 72" stroke-width="5.5"/><path class="st" style="--d:260ms" d="M30.4 68 L31 44" stroke-width="5"/><path class="st" style="--d:520ms" d="M31.3 40 L32.2 16" stroke-width="4.4"/></g>
      <g fill="#16171b" filter="url(#mc-rough)"><path class="lf" style="--d:760ms" d="M31 44 C40 37 50 33 59 33 C51 40 42 44 31 46Z"/><path class="lf" style="--d:880ms;transform-origin:100% 50%" d="M30 72 C21 66 12 64 4 66 C12 71 21 74 30 74Z"/><path class="lf" style="--d:1000ms" d="M32 18 C39 11 47 8 55 8 C49 14 41 18 32 20Z"/></g></svg>`;
    painting.style.left = Math.max(0, S.x - h * .62) + "px";
    painting.style.bottom = S.y + 2 + "px";
    stage.appendChild(painting);
    requestAnimationFrame(() => painting && painting.classList.add("in"));
  }
  function clearPainting() {
    if (!painting) return;
    const p = painting; painting = null;
    p.classList.add("out"); setTimeout(() => p.remove(), 500);
  }
  function endPower() {
    if (!S.power) return;
    clearPainting(); hideCap();
    S.power = null; S.lastFace = "idle"; setForm("mochi"); puff();
    maybeHint();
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
    const n = spilled.length, gap = Math.min(S.wide ? 72 : 58, n > 1 ? (S.w - w - 8) / (n - 1) : 72);
    const start = clamp(S.homeX + S.W / 2 - ((n - 1) * gap) / 2 - w / 2, 4, Math.max(4, S.w - (n - 1) * gap - w - 4));
    return start + i * gap;
  }
  // Everything comes out, eaten or not yet: the hobbies just eaten first, then the rest
  function spillQueue() {
    const onFloor = new Set(spilled.map(it => it.kind)), q = [];
    [...S.eaten].reverse().concat(ORDER).forEach(k => { if (!onFloor.has(k) && !q.includes(k)) q.push(k); });
    return q;
  }
  function spill() {
    const kind = spillQueue()[0];
    if (!kind) return;
    S.eaten = S.eaten.filter(k => k !== kind);
    const m = mouthPoint();
    const el = objEl(kind, S.wide ? 50 : 38, "mc-spilled");
    stage.appendChild(el);
    const r = el.getBoundingClientRect();
    spilled.push({ el, kind, w: r.width, h: r.height, x: m.x - r.width / 2, y: m.y - r.height / 2, vx: rand(-200, 200) + S.vx * .2, vy: rand(60, 200), r: 0, vr: rand(-420, 420), settled: false });
    S.sx = .84; S.sy = 1.2;
  }
  let floorT = 0;
  function stepSpilled(dt) {
    // Once everything has landed and Mochi is back down, the row waits a moment, then clears away
    if (spilled.length && S.mode !== "held" && spilled.every(it => it.settled && !it.out)) {
      floorT += dt;
      if (floorT > 3) spilled.forEach((it, i) => { it.out = -i * .09; });
    } else if (!spilled.length || S.mode === "held") floorT = 0;
    for (let i = spilled.length - 1; i >= 0; i--) {
      const it = spilled[i];
      if (it.out === undefined) continue;
      it.out += dt;
      const k = clamp(it.out / .45, 0, 1);
      it.el.style.opacity = (1 - k).toFixed(2);
      it.sc = 1 - k * .6;
      if (k >= 1) { it.el.remove(); spilled.splice(i, 1); }
    }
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
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${(-(it.y + it.h)).toFixed(1)}px, 0) rotate(${it.r.toFixed(1)}deg) scale(${(it.sc || 1).toFixed(3)})`;
    });
  }

  /* ---------- The paper: shaking Mochi sends a wave across the white surface ----------
     The area to the right of the text behaves like a sheet of paper seen at an angle. Each shake
     sends a small ripple out from under Mochi; letting go sends the big one, as strong as the shake.
     At its peak the hobbies rise out of the sheet: printed flat at first, they stand up, gain a
     shadow, fly up and land with a small bounce. One lands near the cursor and leans toward it.
     Hover or tap one to read a line about Neta-lee. After a while they sink back into the paper. */
  const DETAILS = Object.fromEntries(ORDER.map(k => [k, OBJECTS[k].cap]));   // placeholder: Neta-lee will write these
  const paperEl = document.createElement("div");
  paperEl.className = "mc-paper";
  paperEl.setAttribute("aria-hidden", "true");
  paperEl.innerHTML = `<canvas></canvas><div class="mc-detail"></div>`;
  hero.appendChild(paperEl);
  const cv = paperEl.querySelector("canvas"), ctx = cv.getContext("2d");
  const detail = paperEl.querySelector(".mc-detail");
  const P = { x: 0, y: 0, w: 0, h: 0, dpr: 1 };
  const rings = [], popped = [];
  let cursor = null, popSize = 64;

  function placePaper() {
    const zl = parseFloat(host.style.left) || 0, zt = parseFloat(host.style.top) || 0, hh = hero.getBoundingClientRect().height;
    if (S.wide) { P.x = zl - 24; P.w = S.w + 40; P.y = Math.max(12, zt - 84); P.h = Math.min(hh - 12, zt + S.h + 70) - P.y; }
    else { P.x = zl - 8; P.w = S.w + 16; P.y = zt - 10; P.h = S.h + 20; }
    Object.assign(paperEl.style, { left: P.x + "px", top: P.y + "px", width: P.w + "px", height: P.h + "px" });
    P.dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(P.w * P.dpr); cv.height = Math.round(P.h * P.dpr);
    popSize = S.wide ? 64 : 50;
  }
  // Mochi's spot on the floor, in paper coordinates
  function mochiFloor() {
    const zl = parseFloat(host.style.left) || 0, zt = parseFloat(host.style.top) || 0;
    return { x: zl + S.x + S.W / 2 - P.x, y: zt + S.h - clamp(S.y, yMin(), yMax()) - S.W * (12 / 140) - P.y };
  }
  hero.addEventListener("pointermove", e => {
    const r = paperEl.getBoundingClientRect();
    cursor = { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
  });
  hero.addEventListener("pointerleave", () => { cursor = null; });

  function ripple(amp, speed) {
    const f = mochiFloor();
    rings.push({ t: 0, amp, speed, x: f.x, y: f.y, w: 26 + amp * 34 });
  }

  // Scatter spots for the hobbies: inside the sheet, clear of Mochi and of each other
  function spots(n) {
    const f = mochiFloor(), m = popSize * .55, out = [];
    // keep clear of Mochi (its box stands above its floor point) and of each other
    const clear = c => !(Math.abs(c.x - f.x) < (S.W + popSize) * .55 && c.y > f.y - S.W - 4 && c.y - popSize < f.y + 8)
      && !out.some(o => Math.abs(o.x - c.x) < popSize * 1.2 && Math.abs(o.y - c.y) < popSize * 1.1);
    if (cursor && cursor.inside) {
      const c = { x: clamp(cursor.x + popSize * .95 * (cursor.x > P.w - popSize * 1.5 ? -1 : 1), m, P.w - m), y: clamp(cursor.y + 22, popSize + 8, P.h - 10), special: true };
      if (clear(c)) out.push(c);
    }
    for (let tries = 0; out.length < n && tries < 2000; tries++) {
      const c = { x: rand(m, P.w - m), y: rand(popSize + 8, P.h - 10) };
      if (clear(c)) out.push(c);
    }
    if (!out.some(o => o.special) && out.length) out[0].special = true;
    return out;
  }

  function bigWave(I) {
    ripple(.55 + I * .45, 820);
    S.sx = 1.3; S.sy = .72;
    if (popped.length) {
      // already out: the wave makes them hop again as it passes
      popped.forEach(o => { if (o.phase === "rest") o.hopAt = Math.hypot(o.x - rings[rings.length - 1].x, (o.y - rings[rings.length - 1].y) / .42) / 820; o.hopH = 18 + 46 * I; });
      return;
    }
    if (S.obj) { const o = S.obj; S.obj = null; stage.classList.remove("sucking"); o.el.style.transition = "opacity .25s"; o.el.style.opacity = 0; setTimeout(() => o.el.remove(), 300); if (S.mode === "notice" || S.mode === "inhale") setMode("idle"); }
    const f = mochiFloor(), H = (S.wide ? 46 : 32) + (S.wide ? 70 : 46) * I;
    spots(ORDER.length).forEach((sp, i) => {
      const kind = ORDER[i];
      const el = objEl(kind, popSize, "mc-pop");
      const sh = document.createElement("i"); sh.className = "mc-pop-shadow";
      sh.style.width = popSize * .9 + "px"; sh.style.height = popSize * .24 + "px";
      paperEl.appendChild(sh); paperEl.appendChild(el);
      const dist = Math.hypot(sp.x - f.x, (sp.y - f.y) / .42);
      const o = { kind, el, sh, x: sp.x, y: sp.y, special: !!sp.special, z: 0, vz: 0, phase: "wait", t: 0,
        printAt: dist / 820, riseAt: Math.max(.42, dist / 820 + .1) + i * .015, H: H * rand(.85, 1.1),
        flat: 78, rot: 0, vr: rand(-160, 160), sq: 0, lean: 0, life: 14, hover: false, hopAt: -1, hopH: 0 };
      el.addEventListener("pointerenter", () => showDetail(o));
      el.addEventListener("pointerleave", () => hideDetail(o));
      el.addEventListener("pointerdown", ev => { ev.stopPropagation(); showDetail(o); });
      popped.push(o);
    });
  }
  function showDetail(o) {
    if (o.phase !== "rest" && o.phase !== "fly") return;
    popped.forEach(p => { p.hover = false; });
    o.hover = true; o.life = Math.max(o.life, 8);
    popped.forEach(p => { p.life = Math.max(p.life, 6); });
    detail.textContent = DETAILS[o.kind];
    detail.style.left = clamp(o.x, 90, P.w - 90) + "px";
    detail.style.top = o.y - popSize - 16 + "px";
    detail.classList.add("in");
  }
  function hideDetail(o) { o.hover = false; detail.classList.remove("in"); }
  paperEl.addEventListener("pointerdown", () => { popped.forEach(p => { p.hover = false; }); detail.classList.remove("in"); });

  const G = 2400;
  function stepPaper(dt) {
    // waves
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t * rings[i].speed > Math.hypot(P.w, P.h / .42) + 80) rings.splice(i, 1); }
    // hobbies
    for (let i = popped.length - 1; i >= 0; i--) {
      const o = popped[i];
      o.t += dt;
      if (o.phase === "wait" && o.t >= o.printAt) o.phase = "print";
      if ((o.phase === "wait" || o.phase === "print") && o.t >= o.riseAt) { o.phase = "fly"; o.vz = Math.sqrt(2 * G * o.H); o.t0 = o.t; }
      if (o.phase === "fly") {
        o.vz -= G * dt; o.z += o.vz * dt; o.rot += o.vr * dt;
        o.flat = 78 * (1 - easeOutC(clamp((o.t - o.t0) / .28, 0, 1)));
        if (o.z <= 0 && o.vz < 0) {
          o.z = 0; o.sq = Math.min(.3, -o.vz / 2600);
          if (-o.vz > 260) { o.vz = -o.vz * .32; o.vr *= .4; } else { o.vz = 0; o.phase = "rest"; }
        }
      } else if (o.phase === "rest") {
        o.rot += (0 - o.rot) * Math.min(1, dt * 8);
        if (o.hopAt >= 0) { o.hopAt -= dt; if (o.hopAt < 0) { o.phase = "fly"; o.t0 = o.t - 1; o.vz = Math.sqrt(2 * G * o.hopH); o.vr = rand(-120, 120); } }
        if (!o.hover) o.life -= dt;
        if (o.life <= 0) { o.phase = "sink"; o.t0 = o.t; if (o.hover) hideDetail(o); }
      } else if (o.phase === "sink") {
        const k = clamp((o.t - o.t0) / .55, 0, 1);
        o.flat = 78 * easeOutC(k); o.el.style.opacity = (1 - k).toFixed(2);
        if (k >= 1) { o.el.remove(); o.sh.remove(); popped.splice(i, 1); continue; }
      }
      // the one near the cursor leans toward it
      const tl = o.special && cursor && o.phase === "rest" ? clamp((cursor.x - o.x) / 7, -16, 16) : 0;
      o.lean += (tl - o.lean) * Math.min(1, dt * 6);
      o.sq *= Math.exp(-dt * 12);
      const lift = o.z + (o.hover ? 6 : 0);
      const show = o.phase === "wait" ? 0 : o.phase === "print" ? clamp((o.t - o.printAt) / .16, 0, 1) : 1;
      if (o.phase !== "sink") o.el.style.opacity = show.toFixed(2);
      o.el.style.zIndex = Math.round(o.y);
      o.el.style.transform = `translate3d(${(o.x - popSize / 2).toFixed(1)}px, ${(o.y - popSize - lift).toFixed(1)}px, 0) perspective(420px) rotateX(${o.flat.toFixed(1)}deg) rotate(${(o.rot + o.lean).toFixed(1)}deg) scale(${(1 + o.sq * .8).toFixed(3)}, ${(1 - o.sq).toFixed(3)})`;
      const stand = 1 - o.flat / 78;
      o.sh.style.zIndex = 0;
      o.sh.style.transform = `translate3d(${(o.x - popSize * .45).toFixed(1)}px, ${(o.y - popSize * .12).toFixed(1)}px, 0) scale(${(1 - Math.min(.55, lift / 260)).toFixed(3)})`;
      o.sh.style.opacity = (show * stand * (.9 - Math.min(.6, lift / 200))).toFixed(2);
    }
    drawPaper();
  }
  const easeOutC = k => 1 - Math.pow(1 - k, 3);
  function drawPaper() {
    ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
    ctx.clearRect(0, 0, P.w, P.h);
    rings.forEach(r => {
      const rad = r.t * r.speed, R = rad + r.w, maxR = Math.hypot(P.w, P.h / .42);
      const a = r.amp * Math.pow(Math.max(0, 1 - rad / maxR), 1.3) * Math.min(1, r.t * 8);
      if (a <= .01 || R <= 0) return;
      const f = v => clamp(v / R, 0, 1);
      ctx.save(); ctx.translate(r.x, r.y); ctx.scale(1, .42);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(f(rad - r.w), "rgba(255,255,255,0)");
      g.addColorStop(f(rad - r.w * .4), `rgba(255,255,255,${(.85 * a).toFixed(3)})`);
      g.addColorStop(f(rad), `rgba(214,219,228,${(.25 * a).toFixed(3)})`);
      g.addColorStop(f(rad + r.w * .45), `rgba(24,30,48,${(.16 * a).toFixed(3)})`);
      g.addColorStop(1, "rgba(24,30,48,0)");
      ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();
    });
  }

  /* ---------- Picking Mochi up ---------- */
  const local = e => { const sr = stage.getBoundingClientRect(); return [e.clientX - sr.left, sr.bottom - e.clientY]; };
  creature.addEventListener("pointerdown", e => {
    if (reduce || e.button > 0) return;
    e.preventDefault();
    touched = true; hint.classList.remove("in");
    creature.setPointerCapture(e.pointerId);
    const [px, py] = local(e);
    S.held = { id: e.pointerId, ox: px - S.x, oy: py - S.y, lx: px, lt: performance.now(), dirX: 0 };
    S.vx = 0; S.shake = 0; S.dizzy = 0; S.hopY = 0; S.shakeI = 0;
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
    if (Math.abs(vx) > 420 && d && d !== h.dirX) {
      h.dirX = d; S.shake += 1; S.dizzy += .5;
      S.shakeI = Math.min(1, S.shakeI + Math.abs(vx) / 7000);
      if (S.power) endPower();
      ripple(.18 + S.shakeI * .3, 640);
    }
    h.lx = px; h.lt = now;
    S.x = clamp(px - h.ox, -S.W * .4, S.w - S.W * .6);
    S.y = clamp(py - h.oy, 0, S.h + S.W * .4);
  });
  const release = e => {
    if (!S.held || (e && e.pointerId !== S.held.id)) return;
    S.held = null; S.vy = 0;
    creature.classList.remove("is-held");
    setMode("fall");
    if (S.shakeI > .12) bigWave(S.shakeI);
  };
  creature.addEventListener("pointerup", release);
  creature.addEventListener("pointercancel", release);
  creature.addEventListener("keydown", e => {
    // Keyboard: Enter or Space gives Mochi a shake
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (S.power) endPower();
    bigWave(.7); S.dizzy = 1.5; setMode("idle"); S.idleFor = 1.5;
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
    if (S.born && !S.obj && !S.power && !busy && !popped.length) {
      S.nextSpawn -= dt;
      if (S.nextSpawn <= 0) { spawn(); S.nextSpawn = rand(.6, 1.1); }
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
        const a = Math.min(1, o.t / 1.3), e = 1 - Math.pow(1 - a, 3);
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
          if (!S.power && nextKind >= ORDER.length && Math.random() < .15) { setMode("sleep"); S.sleepFor = rand(5, 8); setFace("sleep"); }
          else { setMode("idle"); S.idleFor = rand(2, 4); }
        }
        break;
      }
      case "idle": {
        if (S.born && S.modeT > .5 || S.dizzy > 0 || S.power) setFace(S.dizzy > 0 ? "dizzy" : S.power ? powerFace : "idle");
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
        if (S.modeT > .75) { setMode("idle"); S.idleFor = 2.4; startPower(S.eaten[S.eaten.length - 1]); }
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
        S.x += (clamp(S.x, 0, S.w - S.W) - S.x) * Math.min(1, dt * 10);   // back inside the area if dropped at an edge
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
    if (S.hover && (S.mode === "idle" || S.mode === "wander")) {
      S.hopY = Math.max(S.hopY, 5 + Math.sin(S.t * 6) * 1.5); sy *= 1.06; sx *= .97;
      if (!S.power && S.dizzy <= 0) setFace("curious");
      S.lookT.x = 0; S.lookT.y = .7;
    }
    if (S.mode !== "held" && S.dizzy > 0) { S.dizzy -= dt; rot += Math.sin(S.t * 9) * 4; }
    if (S.power && OBJECTS[S.power].paint && S.mode !== "held") rot += -10 + Math.sin(S.t * 5) * 4;
    if (S.power && OBJECTS[S.power].slide && S.mode !== "held") { rot += -7; S.x = clamp(S.x + Math.cos(S.t * 2.2) * 26 * dt, 0, S.w - S.W); S.hopY = Math.abs(Math.sin(S.t * 2.2)) * 3; }
    if (S.power && OBJECTS[S.power].shiver && S.mode !== "held") { rot += Math.sin(S.t * 55) * 2; S.x += Math.sin(S.t * 70) * .5; }

    S.sx += (sx - S.sx) * Math.min(1, dt * 14);
    S.sy += (sy - S.sy) * Math.min(1, dt * 14);
    S.rot += (rot - S.rot) * Math.min(1, dt * (S.mode === "held" ? 8 : 12));
    stepPaper(dt);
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
  place(); placePaper(); draw();
  addEventListener("resize", () => { place(); placePaper(); draw(); });
  if (document.fonts) document.fonts.ready.then(() => { place(); placePaper(); draw(); });

  if (reduce) {
    setMode("idle");
    setInterval(() => { S.blinking = .15; draw(); setTimeout(() => { S.blinking = 0; draw(); }, 150); }, 4500);
    return;
  }
  // Ink intro: Mochi waits, unseen, at its spot until the ink drop lands there (assets/ink-intro.js)
  if (window.nlaInkIntro) {
    S.born = false; stage.classList.add("is-unborn");
    setMode("idle"); S.idleFor = 99;
    const born = () => {
      if (S.born) return;
      S.born = true; stage.classList.remove("is-unborn");
      S.sx = 1.45; S.sy = .5; S.pop = .2; S.blinking = .14;
      setFace("curious"); S.lastFace = "idle";
      S.idleFor = 1.1; S.modeT = 0; S.nextSpawn = .5;
    };
    addEventListener("nla:mochi-born", born);
    setTimeout(born, 6500);
  } else { S.born = true; newTarget(); setMode("wander"); }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; run(); }, { threshold: 0 }).observe(stage);
  document.addEventListener("visibilitychange", run);
})();
