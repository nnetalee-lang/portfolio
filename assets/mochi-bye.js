/* Mochi at the end of the home page, beside "Let's talk": the same ink dumpling that was born in the
   hero, small and quiet. It blinks and breathes; looks at whichever contact link the cursor is on;
   lifts a little when hovered; and when the section first comes into view it hops and gives a small
   bow goodbye. Self-contained, inside [data-mochi-bye]. Reduced motion: it sits still. */
(() => {
  const host = document.querySelector("[data-mochi-bye]");
  if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  const W = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const BLUSH = `<ellipse cx="-22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/><ellipse cx="22" cy="9" rx="3.8" ry="2.1" fill="#e8705a" opacity=".5"/>`;
  const OPEN = `<g class="mb-eye"><ellipse cx="-12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mb-pupil" cx="-11.2" cy="1" r="2.4" fill="#0b0b0c"/></g><g class="mb-eye"><ellipse cx="12" cy="0" rx="4.2" ry="5.4" fill="#fff"/><circle class="mb-pupil" cx="12.8" cy="1" r="2.4" fill="#0b0b0c"/></g>`;
  const FACES = {
    idle: OPEN + BLUSH + `<path d="M-3 12 Q0 15 3 12" ${W}/>`,
    curious: OPEN + BLUSH + `<ellipse cx="0" cy="13" rx="2.4" ry="2.8" fill="#2a0c0a" stroke="#fff" stroke-width="1.4"/>`,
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
      <ellipse class="mb-shadow" cx="70" cy="134" rx="44" ry="4.6" fill="url(#mb-sh)"/>
      <g class="mb-body">
        <g filter="url(#mb-rough)">
          <ellipse cx="54" cy="130" rx="9" ry="3.6" fill="#1b1c20"/><ellipse cx="86" cy="130" rx="9" ry="3.6" fill="#1b1c20"/>
          <path d="M68 59 C66 51 70 45 77 46 C72 48 71 53 73 58" fill="#1b1c20"/>
          <path d="M70 58 C98 58 114 76 114 100 C114 116 102 128 70 128 C38 128 26 116 26 100 C26 76 42 58 70 58Z" fill="url(#mb-ink)"/>
        </g>
        <g class="mb-face"></g>
      </g>
    </svg>`;
  const body = host.querySelector(".mb-body"), faceG = host.querySelector(".mb-face"), shadow = host.querySelector(".mb-shadow");
  let faceName = "";
  const setFace = n => { if (n !== faceName) { faceName = n; faceG.innerHTML = FACES[n]; } };
  setFace("idle");

  const S = { t: 0, blink: rand(2, 4), blinking: 0, look: [.6, 0], lookT: [.6, 0], hover: false, link: false, hop: 0, bowT: -1, said: false, lift: 0 };
  function draw() {
    let sx = 1 + Math.sin(S.t * 2.1) * .01, sy = 1 - Math.sin(S.t * 2.1) * .02, y = 0, fy = 0, rot = 0;
    // greeting: a hop, then a small bow, then a happy face
    if (S.bowT >= 0) {
      const t = S.bowT;
      if (t < .38) { const k = t / .38; y = -Math.sin(Math.PI * k) * 16; sy *= 1 + Math.sin(Math.PI * k) * .08; sx *= 1 - Math.sin(Math.PI * k) * .05; }
      else if (t < .5) { const k = (t - .38) / .12; sx *= 1 + .14 * Math.sin(Math.PI * k); sy *= 1 - .14 * Math.sin(Math.PI * k); }
      else if (t < 1.6) { const k = Math.sin(Math.PI * Math.min(1, (t - .5) / 1.1)); sy *= 1 - .16 * k; sx *= 1 + .04 * k; fy = 9 * k; rot = 0; }
    }
    y -= S.lift;
    body.setAttribute("transform", `translate(70 130) translate(0 ${y.toFixed(2)}) rotate(${rot}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-70 -130)`);
    faceG.setAttribute("transform", `translate(70 ${(96 + fy).toFixed(2)})`);
    shadow.setAttribute("transform", `translate(70 134) scale(${(1 + y / 60).toFixed(3)} 1) translate(-70 -134)`);
    const lx = S.look[0] * 2, ly = S.look[1] * 1.6;
    faceG.querySelectorAll(".mb-pupil").forEach(e => e.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`));
    faceG.querySelectorAll(".mb-eye").forEach(e => { e.style.transform = `scaleY(${S.blinking > 0 ? .1 : 1})`; });
  }
  function step(dt) {
    S.t += dt;
    S.blink -= dt;
    if (S.blink <= 0) { S.blinking = .12; S.blink = rand(2.4, 5.5); }
    if (S.blinking > 0) S.blinking -= dt;
    S.look[0] += (S.lookT[0] - S.look[0]) * Math.min(1, dt * 9);
    S.look[1] += (S.lookT[1] - S.look[1]) * Math.min(1, dt * 9);
    S.lift += ((S.hover ? 5 : 0) - S.lift) * Math.min(1, dt * 10);
    if (S.bowT >= 0) { S.bowT += dt; if (S.bowT > 3.2) S.bowT = -1; }
    const b = S.bowT;
    setFace(b >= .5 && b < 1.6 ? "bow" : b >= 1.6 || S.hover ? "happy" : S.link ? "curious" : "idle");
    draw();
  }

  // looks at the contact link under the cursor
  const links = host.closest(".contact") ? host.closest(".contact").querySelectorAll("a") : [];
  links.forEach(a => {
    a.addEventListener("pointerenter", () => {
      const r = a.getBoundingClientRect(), m = host.getBoundingClientRect();
      const dx = r.left + r.width / 2 - (m.left + m.width / 2), dy = r.top + r.height / 2 - (m.top + m.height * .68), d = Math.hypot(dx, dy) || 1;
      S.lookT = [dx / d, dy / d]; S.link = true;
    });
    a.addEventListener("pointerleave", () => { S.lookT = [.6, 0]; S.link = false; });
  });
  host.addEventListener("pointerenter", () => { S.hover = true; });
  host.addEventListener("pointerleave", () => { S.hover = false; });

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
