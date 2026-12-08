/* Skyline, decision 01 "One hierarchy, two entry points": an animated walk down the hierarchy using the
   real screens. Fleet Overview -> New York row opens into the Region screen -> the Bank of America Tower
   row opens into the Building screen -> the facade grid is revealed -> one window opens into its status card.
   Each step is a shared-element transition: the highlighted row grows into the next screen (a clip that
   expands from the row to the whole frame) while its name travels from the list to the next screen's title.
   A fixed path above (Fleet -> Region -> Building -> Window, with the two entry points) tracks the step.
   Plays once when the figure scrolls into view; Replay plays it again. The end state stays visible.
   Reduced motion: the end state, immediately. */
(() => {
  const fig = document.querySelector("[data-hpath]");
  if (!fig) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 2400, H = 1475;                                   // size of the screen images
  const R = (x, y, w, h) => ({ x, y, w, h });
  // Regions on the real screens (image pixels)
  const SPOT = {
    nyRow: R(204, 1186, 2154, 144), nyName: R(248, 1196, 178, 42), nyTitle: R(256, 108, 282, 54),
    boaRow: R(216, 900, 708, 96), boaName: R(233, 912, 286, 40), boaTitle: R(201, 118, 342, 42),
    grid: R(1214, 258, 500, 1084), win: R(1381, 728, 19, 19), card: R(1432, 600, 740, 330), cardSm: R(1424, 520, 960, 520),
  };
  const pct = r => ({ left: r.x / W * 100 + "%", top: r.y / H * 100 + "%", width: r.w / W * 100 + "%", height: r.h / H * 100 + "%" });
  const inset = r => `inset(${(r.y / H * 100).toFixed(3)}% ${((W - r.x - r.w) / W * 100).toFixed(3)}% ${((H - r.y - r.h) / H * 100).toFixed(3)}% ${(r.x / W * 100).toFixed(3)}% round 10px)`;
  const crop = (src, r) => `background-image:url(${src});background-size:${(W / r.w * 100).toFixed(3)}% ${(H / r.h * 100).toFixed(3)}%;background-position:${(r.x / (W - r.w) * 100).toFixed(3)}% ${(r.y / (H - r.h) * 100).toFixed(3)}%`;
  const IMG = { fleet: "/img/skyline/fleet.jpg", region: "/img/skyline/region.jpg", building: "/img/skyline/building.jpg" };

  fig.innerHTML = `
    <div class="hp-top">
      <ol class="hp-path" aria-label="The hierarchy">
        <li data-s="fleet"><span class="hp-entry">Owner starts here</span><b>Fleet</b></li>
        <li data-s="region"><span class="hp-entry">Area manager starts here</span><b>Region</b></li>
        <li data-s="building"><b>Building</b></li>
        <li data-s="window"><b>Window</b></li>
      </ol>
      <button type="button" class="hp-replay" aria-label="Replay the animation"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.6-3.7M3 3v3h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Replay</span></button>
    </div>
    <div class="hp-stage" role="img" aria-label="The owner starts at Fleet Overview and opens New York; the area manager starts there, at the New York region. Both open Bank of America Tower, then one window on its facade grid opens into its status card: floor 34, drop 41, in progress.">
      <img class="hp-scr hp-fleet" src="${IMG.fleet}" alt="" decoding="async">
      <img class="hp-scr hp-region" src="${IMG.region}" alt="" decoding="async">
      <div class="hp-scr hp-building"><img src="${IMG.building}" alt="" decoding="async"><div class="hp-gridcover"></div></div>
      <div class="hp-veil"></div>
      <div class="hp-hl"></div>
      <div class="hp-tag"><i class="hp-tag-a"></i><i class="hp-tag-b"></i></div>
      <div class="hp-pin"></div>
      <div class="hp-win"><div class="hp-card">
        <span class="hp-card-k">North facade · Drop 41 · Floor 34</span>
        <b class="hp-card-s"><i></i>In progress</b>
        <span class="hp-card-t">Started 12:30 · done ~15:30</span>
      </div></div>
    </div>`;
  const $ = s => fig.querySelector(s);
  const stage = $(".hp-stage"), fleet = $(".hp-fleet"), region = $(".hp-region"), building = $(".hp-building");
  const pin = $(".hp-pin");
  Object.assign(pin.style, pct(SPOT.win));
  const hl = $(".hp-hl"), tag = $(".hp-tag"), tagA = $(".hp-tag-a"), tagB = $(".hp-tag-b"), cover = $(".hp-gridcover"), win = $(".hp-win"), card = $(".hp-card");
  const steps = [...fig.querySelectorAll(".hp-path li")];
  const replay = $(".hp-replay");
  Object.assign(cover.style, pct(SPOT.grid));

  const cardR = () => (stage.clientWidth < 520 ? SPOT.cardSm : SPOT.card);
  const setStep = s => steps.forEach(li => { li.classList.toggle("is-on", li.dataset.s === s); li.classList.toggle("is-done", steps.indexOf(li) < steps.findIndex(l => l.dataset.s === s)); });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let run = 0;                                    // bumps on every (re)start so an old run stops itself
  const E = "cubic-bezier(.65,0,.25,1)";

  function reset() {
    [fleet, region, building, hl, tag, tagA, tagB, cover, win, card].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    fleet.style.opacity = 1; fleet.style.transform = "";
    region.style.clipPath = building.style.clipPath = "inset(50% 50% 50% 50%)";
    region.style.opacity = building.style.opacity = 0;
    hl.style.opacity = 0; tag.style.opacity = 0; cover.style.opacity = 0; cover.style.clipPath = "inset(0 0 0 0)";
    win.style.opacity = 0; card.style.opacity = 0; pin.style.opacity = 0;
    Object.assign(win.style, pct(SPOT.win)); win.classList.remove("is-card");
    setStep("fleet");
  }
  function endState() {
    reset();
    fleet.style.opacity = 0; region.style.opacity = 0;
    building.style.opacity = 1; building.style.clipPath = "inset(0 0 0 0 round 0)";
    cover.style.opacity = 0;
    Object.assign(win.style, pct(cardR())); win.classList.add("is-card"); win.style.opacity = 1; card.style.opacity = 1; pin.style.opacity = 1;
    setStep("window");
  }

  // Highlight a row, then let it grow into the next screen while its name flies to the new title
  async function open(id, rowR, nameR, titleR, from, to, srcImg, dstImg, step) {
    [hl, tag, tagA, tagB].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    tag.style.opacity = 0;
    Object.assign(hl.style, pct(rowR));
    hl.animate([{ opacity: 0, transform: "scale(.98)" }, { opacity: 1, transform: "scale(1)" }], { duration: 380, easing: "ease-out", fill: "forwards" });
    await wait(820); if (run !== id) return false;
    setStep(step);
    // the name, cropped from the list, travels to where the title sits on the next screen
    tagA.style.cssText = crop(srcImg, nameR); tagB.style.cssText = crop(dstImg, titleR);
    Object.assign(tag.style, pct(nameR)); tag.style.opacity = 1;
    tag.animate([pct(nameR), pct(titleR)], { duration: 900, easing: E, fill: "forwards" });
    tagA.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
    tagB.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: 900, fill: "forwards" });
    // the row grows into the next screen (the facade grid stays covered until it is revealed)
    if (to === building) cover.style.opacity = 1;     // inside the building layer, so it is clipped with it
    to.style.opacity = 1;
    to.animate([{ clipPath: inset(rowR) }, { clipPath: "inset(0% 0% 0% 0% round 0px)" }], { duration: 900, easing: E, fill: "forwards" });
    hl.animate([{ ...pct(rowR), opacity: 1 }, { left: "0%", top: "0%", width: "100%", height: "100%", opacity: 0 }], { duration: 900, easing: E, fill: "forwards" });
    from.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.97)", opacity: .35 }], { duration: 900, easing: E, fill: "forwards" });
    await wait(950); if (run !== id) return false;
    tag.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
    from.getAnimations().forEach(a => a.cancel());
    from.style.opacity = 0;
    return true;
  }

  async function play() {
    const id = ++run;
    reset();
    // wait for the screens (but never more than a few seconds)
    await Promise.race([Promise.all([fleet, region, building.querySelector("img")].map(i => (i.complete && i.naturalWidth ? Promise.resolve() : i.decode().catch(() => {})))), wait(3000)]);
    if (run !== id) return;
    replay.disabled = true;
    await wait(500); if (run !== id) return;
    if (!await open(id, SPOT.nyRow, SPOT.nyName, SPOT.nyTitle, fleet, region, IMG.fleet, IMG.region, "region")) return;
    await wait(900); if (run !== id) return;          // let the Region screen settle
    if (!await open(id, SPOT.boaRow, SPOT.boaName, SPOT.boaTitle, region, building, IMG.region, IMG.building, "building")) return;
    await wait(500); if (run !== id) return;
    // the facade grid is revealed, top to bottom
    cover.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(100% 0 0 0)" }], { duration: 900, easing: E, fill: "forwards" });
    await wait(1150); if (run !== id) return;
    // one window lights up, then opens into its status card
    setStep("window");
    win.style.opacity = 1;
    win.animate([{ transform: "scale(1)" }, { transform: "scale(1.9)" }, { transform: "scale(1)" }], { duration: 700, easing: "ease-in-out" });
    await wait(900); if (run !== id) return;
    win.classList.add("is-card");
    pin.style.opacity = 1;                           // the window stays marked on the facade
    win.animate([{ ...pct(SPOT.win), borderRadius: "2px" }, { ...pct(cardR()), borderRadius: "12px" }], { duration: 750, easing: E, fill: "forwards" });
    await wait(560); if (run !== id) return;
    card.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out", fill: "forwards" });
    await wait(400);
    replay.disabled = false;
  }

  replay.addEventListener("click", () => { replay.disabled = false; play(); });
  if (reduce) { endState(); replay.hidden = true; return; }
  reset();
  let played = false;
  new IntersectionObserver((es, io) => {
    if (es[0].isIntersecting && !played) { played = true; io.disconnect(); play(); }
  }, { threshold: .35 }).observe(stage);
})();
