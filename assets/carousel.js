/* Carousel: tabs + arrows + swipe (native horizontal scroll with snap).
   Inside [data-scrolly] on wide screens, the section pins while you scroll and the page scroll moves the carousel,
   resting on each screen. Phones and reduced motion keep the plain swipe carousel. */
(() => {
  const wide = matchMedia("(min-width: 881px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-carousel]").forEach(root => {
    const track = root.querySelector(".car-track");
    const slides = [...root.querySelectorAll(".car-slide")];
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const prev = root.querySelector(".car-prev"), next = root.querySelector(".car-next");
    const scrolly = root.closest("[data-scrolly]");
    const n = slides.length;
    let current = 0;
    const pinned = () => scrolly && wide.matches && !reduce.matches;

    const mark = i => {
      if (i === current && tabs[i].getAttribute("aria-selected") === "true") return;
      current = i;
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
      prev.disabled = i === 0; next.disabled = i === n - 1;
    };

    // Page position (scrollY) that shows slide i while pinned.
    const posFor = i => {
      const top = scrolly.getBoundingClientRect().top + scrollY;
      const run = scrolly.offsetHeight - innerHeight;
      return top + run * (i / (n - 1));
    };
    const go = i => {
      i = Math.max(0, Math.min(n - 1, i));
      if (pinned()) { scrollTo({ top: posFor(i) + 1, behavior: "smooth" }); return; }
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce.matches ? "auto" : "smooth" });
      mark(i);
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => go(i));
      t.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const j = Math.max(0, Math.min(n - 1, i + (e.key === "ArrowRight" ? 1 : -1))); go(j); tabs[j].focus(); }
      });
    });
    prev.addEventListener("click", () => go(current - 1));
    next.addEventListener("click", () => go(current + 1));

    // Swipe mode: follow the strip's own scroll.
    let st = 0;
    track.addEventListener("scroll", () => { if (pinned()) return; clearTimeout(st); st = setTimeout(() => mark(Math.round(track.scrollLeft / track.clientWidth)), 60); }, { passive: true });

    // Pinned mode: page scroll drives the strip, with a pause on each screen.
    const hold = t => t < 0.3 ? 0 : t > 0.7 ? 1 : (u => u * u * (3 - 2 * u))((t - 0.3) / 0.4);
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!pinned()) return;
      const r = scrolly.getBoundingClientRect();
      const run = scrolly.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / run));
      const x = p * (n - 1), k = Math.min(n - 2, Math.floor(x));
      const pos = k + hold(x - k);
      track.scrollLeft = pos * track.clientWidth;
      mark(Math.round(pos));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const setMode = () => {
      if (!scrolly) return;
      scrolly.classList.toggle("is-pinned", pinned());
      if (pinned()) update(); else track.scrollLeft = current * track.clientWidth;
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { setMode(); onScroll(); });
    wide.addEventListener?.("change", setMode); reduce.addEventListener?.("change", setMode);
    mark(0); prev.disabled = true; setMode();
  });
})();
