/* Ink intro for the home hero, once per visit (index.html decides, adds html.ink-intro).
   1. A brush writes the title: the text is revealed left to right behind the brush, wet and
      slightly bleeding, then dries crisp.
   2. The brush lifts at the end of the line, a drop gathers on its tip and flicks off.
   3. The drop falls to Mochi's spot on the right, splashes, and the puddle pulls together
      into Mochi (assets/mochi.js listens for "nla:mochi-born").
   The title stays real text throughout; this only masks and filters it while it is written. */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("ink-intro")) return;
  const hero = document.querySelector(".hero");
  const h1 = hero && hero.querySelector("h1");
  if (!h1) { root.classList.remove("ink-intro"); return; }

  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp01 = k => Math.max(0, Math.min(1, k));
  const easeInOut = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  const NS = "http://www.w3.org/2000/svg";

  // Hide the title with a mask right away, so the page can drop the pre-paint class
  const setMask = v => { h1.style.webkitMaskImage = v; h1.style.maskImage = v; };
  setMask("linear-gradient(90deg, transparent, transparent)");
  root.classList.remove("ink-intro");

  /* ---------- Layer, bleed filter, brush ---------- */
  const layer = document.createElement("div");
  layer.className = "ink-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `
    <svg width="0" height="0" style="position:absolute"><filter id="nla-bleed" x="-5%" y="-20%" width="110%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".7"/></filter></svg>
    <div class="ink-brush"><svg viewBox="0 0 30 150" width="30" height="150">
      <defs>
        <linearGradient id="nla-bamboo" x1="0" x2="1"><stop offset="0" stop-color="#ead9ad"/><stop offset=".55" stop-color="#d2b57a"/><stop offset="1" stop-color="#b08d55"/></linearGradient>
        <linearGradient id="nla-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dfc8"/><stop offset=".28" stop-color="#bfae8d"/><stop offset=".5" stop-color="#2a2622"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
        <filter id="nla-hairf" x="-30%" y="-5%" width="160%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9 .08" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
      </defs>
      <path d="M15 8 C10 8 10 1 15 1 C20 1 20 8 15 8" fill="none" stroke="#7d5f36" stroke-width="1.2"/>
      <rect x="10.6" y="7" width="8.8" height="6" rx="2" fill="#2b2420"/>
      <rect x="11.2" y="12" width="7.6" height="88" rx="3" fill="url(#nla-bamboo)"/>
      <g fill="#a98450"><rect x="10.8" y="40" width="8.4" height="2.2" rx="1.1"/><rect x="10.8" y="72" width="8.4" height="2.2" rx="1.1"/></g>
      <path d="M13 16 V38 M13 45 V70 M13 77 V96" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>
      <rect x="9.6" y="98" width="10.8" height="11" rx="2.2" fill="#3a2e26"/><rect x="11" y="100" width="1.6" height="7" rx=".8" fill="#fff" fill-opacity=".25"/>
      <g filter="url(#nla-hairf)"><path d="M9 108.5 C8.3 122 10.8 136 15 148.5 C19.2 136 21.7 122 21 108.5Z" fill="url(#nla-hair)"/>
      <path d="M12 110 C12 122 13.4 132 14.6 140 M15.5 110 C15.6 122 15.4 132 15.2 142 M18.5 110 C18.3 121 17.2 131 16 139" stroke="#000" stroke-opacity=".14" stroke-width=".7" fill="none"/></g>
    </svg></div>
    <svg width="0" height="0" style="position:absolute"><filter id="nla-rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  hero.appendChild(layer);
  const disp = layer.querySelector("feDisplacementMap");
  const blur = layer.querySelector("feGaussianBlur");
  const brush = layer.querySelector(".ink-brush");
  const bsvg = brush.querySelector("svg");

  let G = null;  // geometry, measured when the intro starts
  function measure() {
    const hr = hero.getBoundingClientRect(), br = h1.getBoundingClientRect();
    const r = document.createRange(); r.selectNodeContents(h1);
    const tr = r.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(h1).fontSize);
    const k = (fs * 2) / 150;                            // brush length ≈ 2 × the title size
    bsvg.setAttribute("width", 30 * k); bsvg.setAttribute("height", 150 * k);
    G = { bw: br.width, bh: br.height, hx: hr.left, hy: hr.top, left: tr.left - hr.left, right: tr.right - hr.left, top: tr.top - hr.top, h: tr.height, offL: br.left - hr.left, k };
  }
  // Brush tip (in hero coordinates) and tilt
  function placeBrush(x, y, rot, op) {
    const tipX = 15 * G.k, tipY = 148 * G.k;
    brush.style.transformOrigin = `${tipX}px ${tipY}px`;
    brush.style.transform = `translate3d(${(x - tipX).toFixed(1)}px, ${(y - tipY).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
    brush.style.opacity = op;
  }

  // The revealed part of the title ends in a ragged, bristly edge, like a wet brush stroke
  const JAG = Array.from({ length: 14 }, () => Math.random());
  function edgeMask(p, t) {
    const W = Math.ceil(G.bw), H = Math.ceil(G.bh), n = JAG.length - 1;
    let d = `M0 0 L${(p - 6).toFixed(1)} 0`;
    for (let i = 0; i <= n; i++) {
      const y = (i / n) * H, j = JAG[i] * 22 + Math.sin(t / 90 + i * 1.7) * 3;
      d += ` L${(p - j).toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` L0 ${H} Z`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'><path d='${d}' fill='black'/></svg>`)}")`;
  }
  const maskBox = () => { h1.style.webkitMaskSize = h1.style.maskSize = "100% 100%"; h1.style.webkitMaskRepeat = h1.style.maskRepeat = "no-repeat"; };

  /* ---------- Timeline ---------- */
  const T = { write: 1500, lift: 380, fall: 560, splash: 380, gather: 380 };
  let t0 = 0, drop = null, splat = null, dots = [], target = null, fallFrom = null, born = false;

  function mochiPoint() {
    const c = document.querySelector(".tk-peek, .mc-creature");
    if (!c) return null;
    const r = c.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    return { x: r.left + r.width / 2 - hr.left, y: r.bottom - r.height * (12 / 140) - hr.top, w: r.width };
  }

  function makeSplat(w) {
    // An irregular ink puddle, seen from the side (flattened), plus a few flying droplets
    const svg = document.createElementNS(NS, "svg");
    const R = w * .5, n = 26;
    let d = "";
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = R * (i % 6 === 0 ? 1.12 + Math.random() * .12 : .9 + Math.random() * .1);
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i ? " Q" : "M" + ((pts[n - 1][0] + p[0]) / 2).toFixed(1) + " " + ((pts[n - 1][1] + p[1]) / 2).toFixed(1) + " Q") + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + m[0].toFixed(1) + " " + m[1].toFixed(1);
    });
    svg.setAttribute("viewBox", `${-R * 1.6} ${-R * 1.6} ${R * 3.2} ${R * 3.2}`);
    svg.setAttribute("width", R * 3.2); svg.setAttribute("height", R * 3.2);
    svg.setAttribute("class", "ink-splat");
    svg.innerHTML = `<path d="${d} Z" fill="#121316" filter="url(#nla-rough)"/>`;
    svg.style.marginLeft = svg.style.marginTop = -R * 1.6 + "px";
    layer.appendChild(svg);
    for (let i = 0; i < 9; i++) {
      const el = document.createElement("i");
      el.className = "ink-dot";
      const a = Math.PI * (1.05 + .9 * (i / 8)) + (Math.random() - .5) * .25;   // fan upward
      const s = rand(.5, 1.1);
      el.style.width = el.style.height = (4 + Math.random() * 5).toFixed(1) + "px";
      layer.appendChild(el);
      dots.push({ el, vx: Math.cos(a) * w * 2.4 * s, vy: Math.sin(a) * w * 3.2 * s, x: target.x, y: target.y - 2 });
    }
    return svg;
  }
  const rand = (a, b) => a + Math.random() * (b - a);

  function frame(now) {
    const t = now - t0;

    // 1. Writing
    if (t <= T.write + 40) {
      const k = clamp01(t / T.write), e = easeInOut(k);
      const x = lerp(G.left - 8, G.right + 6, e);
      const wob = Math.sin(t / 1000 * Math.PI * 2 * 6.5);
      const y = G.top + G.h * (.52 + .3 * wob);
      placeBrush(x, y, 22 + wob * 6, k < .04 ? k / .04 : 1);
      setMask(edgeMask(x - G.offL, t));
      disp.setAttribute("scale", (6 * (1 - easeOut(k)) + .3).toFixed(2));
      blur.setAttribute("stdDeviation", (.7 * (1 - k)).toFixed(2));
    }
    // Dry: drop the filter and mask once the last letters have settled
    if (t > T.write + 260 && h1.style.filter) {
      h1.style.filter = ""; setMask("");
      h1.style.webkitMaskSize = h1.style.maskSize = h1.style.webkitMaskRepeat = h1.style.maskRepeat = "";
      layer.querySelector("#nla-bleed").remove();
    }

    // 2. Lift: brush rises above the end of the line, a drop gathers and flicks off
    const tl = t - T.write;
    if (tl > 0 && tl <= T.lift) {
      const k = easeOut(clamp01(tl / T.lift));
      const x = G.right + 6 + 18 * k, y = G.top + G.h * (.82 - .7 * k);
      placeBrush(x, y, 22 + 14 * k, 1);
      if (!drop) { drop = document.createElement("i"); drop.className = "ink-drop"; layer.appendChild(drop); }
      const s = .3 + .7 * k;
      drop.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + 4 * k).toFixed(1)}px, 0) scale(${s.toFixed(2)}, ${(s * 1.25).toFixed(2)})`;
      fallFrom = { x, y: y + 4 * k };
    }

    // 3. Fall: an arc from the brush tip to Mochi's spot
    const tf = tl - T.lift;
    if (tf > 0 && tf <= T.fall) {
      if (!target) target = mochiPoint() || { x: G.right + 200, y: G.top + G.h * 3, w: 100 };
      const k = clamp01(tf / T.fall);
      const x = lerp(fallFrom.x, target.x, k);
      const apex = Math.min(70, Math.max(30, (target.y - fallFrom.y) * .25));
      const y = lerp(fallFrom.y, target.y, k * k) - Math.sin(Math.PI * Math.min(1, k * 1.4)) * apex * (1 - k);
      const vx = target.x - fallFrom.x, vy = (target.y - fallFrom.y) * 2 * k + .01;
      const ang = Math.atan2(vy, vx) * 180 / Math.PI;
      const st = 1 + Math.min(.9, k * 1.2);
      drop.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${ang.toFixed(1)}deg) scale(${st.toFixed(2)}, ${(1 / Math.sqrt(st)).toFixed(2)})`;
      // the brush drifts off and fades
      const bk = clamp01(tf / (T.fall * .7));
      placeBrush(fallFrom.x + 30 * bk, fallFrom.y - 10 - 26 * bk, 36 + 10 * bk, (1 - bk).toFixed(2));
    }

    // 4. Splash, then the puddle gathers into Mochi
    const ts = tf - T.fall;
    if (ts > 0) {
      if (drop) {
        drop.remove(); drop = null; brush.remove();
        const ink = window.nlaInk;
        if (ink && ink.ok) {
          // the drop lands in the water and blooms; Mochi gathers out of the middle of it
          const hr = hero.getBoundingClientRect();
          const w = Math.min(target.w, 120);
          ink.drop(target.x + hr.left, target.y + hr.top - w * .6, w * 2);
          setTimeout(() => dispatchEvent(new Event("nla:mochi-born")), 520);
          born = true; dots = []; splat = null;
        } else splat = makeSplat(target.w);
      }
      if (!splat) { if (ts > 1.2 * (T.splash + T.gather)) { layer.remove(); return; } requestAnimationFrame(frame); return; }
      const k1 = clamp01(ts / T.splash);
      const sx = .25 + .75 * easeOut(Math.min(1, k1 * 1.6));
      const k2 = clamp01((ts - T.splash * .55) / T.gather);
      const gx = lerp(sx, .5, easeInOut(k2)), gy = lerp(.32 * sx, .16, easeInOut(k2));
      splat.style.transform = `translate3d(${target.x.toFixed(1)}px, ${(target.y - 2).toFixed(1)}px, 0) scale(${gx.toFixed(3)}, ${gy.toFixed(3)})`;
      splat.style.opacity = (1 - clamp01((k2 - .3) / .5)).toFixed(2);
      if (!born && k2 > .22) { born = true; dispatchEvent(new Event("nla:mochi-born")); }
    }
    // droplets: up, out and back down to the floor line, then fade
    const dt = 1 / 60;
    dots.forEach(d => {
      if (d.done) return;
      d.vy += 2600 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.y >= target.y) { d.y = target.y; d.vx *= .3; d.vy = 0; d.rest = (d.rest || 0) + dt; }
      d.el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px, 0) scale(1, ${d.rest ? .55 : 1})`;
      d.el.style.opacity = d.rest ? Math.max(0, 1 - d.rest / .35).toFixed(2) : 1;
      if (d.rest > .35) { d.el.remove(); d.done = true; }
    });

    if (ts > T.splash + T.gather + 500 && dots.every(d => d.done)) { layer.remove(); return; }
    requestAnimationFrame(frame);
  }

  function start() {
    measure(); maskBox();
    h1.style.filter = "url(#nla-bleed)";
    t0 = performance.now();
    requestAnimationFrame(frame);
  }
  // Wait for the title font (so the brush follows the real line), but never more than a second
  const go = (() => { let done = false; return () => { if (!done) { done = true; requestAnimationFrame(start); } }; })();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  setTimeout(go, 1000);
})();
