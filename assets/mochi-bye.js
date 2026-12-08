/* Mochi at the end of the contact links on the home page. The same ink dumpling as in the hero,
   with the same trick: it turns into what it is near. Point at the email and it becomes an envelope,
   the phone number a phone, LinkedIn a profile card; away from the links it is Mochi again.
   On touch screens, where nothing is hovered, it moves through the three by itself and underlines
   the link it stands for. The first time the section comes into view it hops and gives a small bow.
   Self-contained, inside [data-mochi-bye]. Reduced motion: it sits still as Mochi. */
(() => {
  const host = document.querySelector("[data-mochi-bye]");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* Forms (viewBox 0 0 140 140, ground at 128); a = where the face sits */
  const INK = 'fill="url(#mb-ink)"';
  const LINE = 'fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
  const FORMS = {
    mochi: { a: [70, 96], svg: `<ellipse cx="54" cy="130" rx="9" ry="3.6" fill="#1b1c20"/><ellipse cx="86" cy="130" rx="9" ry="3.6" fill="#1b1c20"/>
      <path d="M68 59 C66 51 70 45 77 46 C72 48 71 53 73 58" fill="#1b1c20"/>
      <path d="M70 58 C98 58 114 76 114 100 C114 116 102 128 70 128 C38 128 26 116 26 100 C26 76 42 58 70 58Z" ${INK}/>` },
    mail: { a: [70, 106], svg: `<rect x="14" y="58" width="112" height="70" rx="11" ${INK}/><path d="M22 66 L70 92 L118 66" ${LINE}/>` },
    phone: { a: [70, 84], svg: `<rect x="38" y="24" width="64" height="104" rx="15" ${INK}/><rect x="46" y="38" width="48" height="76" rx="7" fill="#2b2c33"/><path d="M62 31 H78" ${LINE}/><circle cx="70" cy="121" r="2.6" fill="#fff" fill-opacity=".32"/>` },
    card: { a: [48, 96], svg: `<rect x="8" y="56" width="124" height="72" rx="11" ${INK}/><path d="M82 82 H114 M82 95 H106 M82 108 H110" ${LINE}/>` },
  };
  const W = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const BLUSH = `<ellipse cx="-22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/><ellipse cx="22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/>`;
  const OPEN = `<g class="mb-eye"><ellipse cx="-12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mb-pupil" cx="-11.2" cy="1" r="2.4" fill="#0b0b0c"/></g><g class="mb-eye"><ellipse cx="12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mb-pupil" cx="12.8" cy="1" r="2.4" fill="#0b0b0c"/></g>`;
  const FACES = {
    idle: OPEN + BLUSH + `<path d="M-3 12 Q0 15 3 12" ${W}/>`,
    proud: OPEN + BLUSH + `<path d="M-5 11 Q0 17 5 11" ${W}/>`,
    happy: `<path d="M-16 1 Q-12 -4 -8 1 M8 1 Q12 -4 16 1" ${W}/>` + BLUSH + `<path d="M-5 11 Q0 19 5 11Z" fill="#2a0c0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`,
    bow: `<path d="M-16 1 Q-12 4 -8 1 M8 1 Q12 4 16 1" ${W}/>` + BLUSH + `<path d="M-3 12 Q0 15 3 12" ${W}/>`,
  };

  host.innerHTML = `
    <svg class="mb-svg" viewBox="0 0 140 140" aria-hidden="true">
      <defs>
        <linearGradient id="mb-ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222327"/><stop offset="1" stop-color="#1b1c20"/></linearGradient>
        <filter id="mb-rough" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/></filter>
        <radialGradient id="mb-sh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0f172b" stop-opacity=".2"/><stop offset="1" stop-color="#0f172b" stop-opacity="0"/></radialGradient>
      </defs>
      <filter id="mb-smoke" filterUnits="userSpaceOnUse" x="-60" y="-80" width="560" height="240"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.6"/></filter>
      <g class="mb-smoke" filter="url(#mb-smoke)"></g>
      <ellipse class="mb-shadow" cx="70" cy="134" rx="46" ry="4.6" fill="url(#mb-sh)"/>
      <g class="mb-body"><g class="mb-form" filter="url(#mb-rough)"></g><g class="mb-face"></g></g>
    </svg>`;
  const smokeG = host.querySelector(".mb-smoke");
  const body = host.querySelector(".mb-body"), formG = host.querySelector(".mb-form"), faceG = host.querySelector(".mb-face"), shadow = host.querySelector(".mb-shadow");

  const S = { t: 0, form: "", face: "", blink: rand(2, 4), blinking: 0, look: [-.6, 0], lookT: [-.6, 0], hover: false, pop: 1, bowT: -1, said: false, lift: 0, cycle: 0 };
  function setFace(n) { if (n !== S.face) { S.face = n; faceG.innerHTML = FACES[n]; } }
  function setForm(n) {
    if (n === S.form) return;
    const first = !S.form;
    S.form = n; formG.innerHTML = FORMS[n].svg;
    const f = S.face; S.face = ""; setFace(f || "idle");
    if (!first && !reduce) { S.pop = 0; puff(); }
  }
  /* Smoke: a few grey wisps rise slowly from behind Mochi and fade; more when it changes shape */
  const wisps = [];
  function wisp(burst) {
    const NS = "http://www.w3.org/2000/svg", e = document.createElementNS(NS, "ellipse");
    // thin wisps that start around the top of the body and curl upward, past the head
    // most of it drifts right, toward the text, as it rises; some curls up on the left
    const toText = Math.random() < .62, side = toText ? 1 : -1;
    const w = toText
      ? { e, x: 70 + rand(26, 42), y: rand(70, 100), r: rand(5, 9) * (burst ? 1.3 : 1), vx: rand(18, 32), vy: -rand(3, 7), t: 0, life: rand(5, 7) * (burst ? .7 : 1), a: rand(.15, .24) }
      : { e, x: 70 + side * rand(18, 40), y: rand(70, 100), r: rand(4, 7) * (burst ? 1.3 : 1), vx: side * rand(2, 7), vy: -rand(9, 16) * (burst ? 1.6 : 1), t: 0, life: rand(3.5, 5.5) * (burst ? .7 : 1), a: rand(.1, .18) };
    e.setAttribute("fill", "#3a3c44");
    smokeG.appendChild(e); wisps.push(w);
  }
  function stepSmoke(dt) {
    S.smokeT = (S.smokeT || 0) - dt;
    if (S.smokeT <= 0) { wisp(false); S.smokeT = rand(.5, .9); }
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i]; w.t += dt;
      const k = w.t / w.life;
      if (k >= 1) { w.e.remove(); wisps.splice(i, 1); continue; }
      w.x += w.vx * dt; w.y += w.vy * dt;
      w.e.setAttribute("cx", w.x.toFixed(1)); w.e.setAttribute("cy", w.y.toFixed(1));
      const r = w.r * (1 + k * 1.4);
      const flat = w.vx > 12;     // drifting sideways: stretched along its path
      w.e.setAttribute("rx", (flat ? r * 2.2 : r).toFixed(1)); w.e.setAttribute("ry", (flat ? r * 1.1 : r * 2.2).toFixed(1));
      w.e.setAttribute("opacity", (w.a * Math.sin(Math.PI * k)).toFixed(3));
    }
  }
  function puff() {
    for (let i = 0; i < 3; i++) wisp(true);
    for (let i = 0; i < 6; i++) {
      const d = document.createElement("i");
      d.className = "mb-puff";
      const a = (i / 6) * Math.PI * 2 + rand(-.3, .3), r = host.offsetWidth * rand(.42, .55);
      d.style.left = "50%"; d.style.top = "62%";
      d.style.setProperty("--dx", (Math.cos(a) * r).toFixed(1) + "px");
      d.style.setProperty("--dy", (Math.sin(a) * r * .7).toFixed(1) + "px");
      host.appendChild(d);
      setTimeout(() => d.remove(), 600);
    }
  }
  setForm("mochi"); setFace("idle");

  function draw() {
    let sx = 1 + Math.sin(S.t * 2.1) * .01, sy = 1 - Math.sin(S.t * 2.1) * .02, y = 0, fy = 0;
    if (S.bowT >= 0) {
      const t = S.bowT;
      if (t < .38) { const k = t / .38; y = -Math.sin(Math.PI * k) * 16; sy *= 1 + Math.sin(Math.PI * k) * .08; sx *= 1 - Math.sin(Math.PI * k) * .05; }
      else if (t < .5) { const k = (t - .38) / .12; sx *= 1 + .14 * Math.sin(Math.PI * k); sy *= 1 - .14 * Math.sin(Math.PI * k); }
      else if (t < 1.6) { const k = Math.sin(Math.PI * Math.min(1, (t - .5) / 1.1)); sy *= 1 - .16 * k; sx *= 1 + .04 * k; fy = 9 * k; }
    }
    const p = S.pop < 1 ? 1 + Math.sin(S.pop * Math.PI) * .16 * (1 - S.pop) - (1 - S.pop) * .12 : 1;
    y -= S.lift;
    const [ax, ay] = FORMS[S.form].a;
    body.setAttribute("transform", `translate(70 130) translate(0 ${y.toFixed(2)}) scale(${(sx * p).toFixed(3)} ${(sy * (2 - p)).toFixed(3)}) translate(-70 -130)`);
    faceG.setAttribute("transform", `translate(${ax} ${(ay + fy).toFixed(2)})`);
    shadow.setAttribute("transform", `translate(70 134) scale(${(1 + y / 60).toFixed(3)} 1) translate(-70 -134)`);
    const lx = S.look[0] * 2, ly = S.look[1] * 1.6;
    faceG.querySelectorAll(".mb-pupil").forEach(e => e.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`));
    faceG.querySelectorAll(".mb-eye").forEach(e => { e.style.transform = `scaleY(${S.blinking > 0 ? .1 : 1})`; });
  }

  /* Which link: the one hovered, or on touch screens the next in turn */
  const links = [...document.querySelectorAll(".contact a[data-mb]")];
  let hovered = null, backT = 0;
  function lookAt(a) {
    if (!a) { S.lookT = [-.6, 0]; return; }
    const r = a.getBoundingClientRect(), m = host.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (m.left + m.width / 2), dy = r.top + r.height / 2 - (m.top + m.height * .68), d = Math.hypot(dx, dy) || 1;
    S.lookT = [dx / d, dy / d];
  }
  function point(a) {
    links.forEach(l => l.classList.toggle("is-pointed", touch && l === a));
    setForm(a ? a.dataset.mb : "mochi");
    lookAt(a);
  }
  links.forEach(a => {
    a.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; clearTimeout(backT); hovered = a; point(a); });
    a.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; hovered = null; backT = setTimeout(() => { if (!hovered) point(null); }, 260); });
  });
  host.addEventListener("pointerenter", () => { S.hover = true; });
  host.addEventListener("pointerleave", () => { S.hover = false; });

  function step(dt) {
    S.t += dt; S.pop = Math.min(1, S.pop + dt / .45);
    S.blink -= dt;
    if (S.blink <= 0) { S.blinking = .12; S.blink = rand(2.4, 5.5); }
    if (S.blinking > 0) S.blinking -= dt;
    S.look[0] += (S.lookT[0] - S.look[0]) * Math.min(1, dt * 9);
    S.look[1] += (S.lookT[1] - S.look[1]) * Math.min(1, dt * 9);
    S.lift += ((S.hover ? 5 : 0) - S.lift) * Math.min(1, dt * 10);
    if (S.bowT >= 0) { S.bowT += dt; if (S.bowT > 3) S.bowT = -1; }
    // touch screens: after the bow, go through the three channels in turn, then rest as Mochi
    if (touch && S.said && S.bowT < 0) {
      S.cycle += dt;
      const seq = [null, ...links], i = Math.floor(S.cycle / 2.4) % seq.length;
      if ((seq[i] ? seq[i].dataset.mb : "mochi") !== S.form) point(seq[i]);
    }
    stepSmoke(dt);
    const b = S.bowT;
    setFace(b >= .5 && b < 1.6 ? "bow" : (b >= 1.6 || S.hover) ? "happy" : S.form !== "mochi" ? "proud" : "idle");
    draw();
  }

  draw();
  if (reduce) return;
  let raf = 0, last = 0, visible = false;
  const frame = now => { raf = 0; if (!visible || document.hidden) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; step(dt); raf = requestAnimationFrame(frame); };
  const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => {
    const e = es[0];
    visible = e.isIntersecting; run();
    if (e.intersectionRatio > .6 && !S.said) { S.said = true; setTimeout(() => { S.bowT = 0; }, 250); }
  }, { threshold: [0, .6] }).observe(host);
  document.addEventListener("visibilitychange", run);
})();
