/* Scroll-driven carousel. On wide screens the decision pins while you scroll and the page scroll moves through
   the screens, resting on each one. Phones and reduced motion get a plain swipe strip with dots. */
(() => {
  const wide = matchMedia("(min-width: 881px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-carousel]").forEach(root => {
    const track = root.querySelector(".car-track");
    const n = root.querySelectorAll(".car-slide").length;
    const dots = [...root.querySelectorAll(".car-dots span")];
    const scrolly = root.closest("[data-scrolly]");
    const pinned = () => scrolly && wide.matches && !reduce.matches;
    const slides = [...root.querySelectorAll(".car-slide")], label = root.querySelector(".car-label");
    const mark = i => { dots.forEach((d, k) => d.classList.toggle("on", k === i)); if (label && slides[i]) label.textContent = slides[i].dataset.label; };

    let st = 0;
    track.addEventListener("scroll", () => { if (pinned()) return; clearTimeout(st); st = setTimeout(() => mark(Math.round(track.scrollLeft / track.clientWidth)), 60); }, { passive: true });

    const hold = t => t < 0.3 ? 0 : t > 0.7 ? 1 : (u => u * u * (3 - 2 * u))((t - 0.3) / 0.4);
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!pinned()) return;
      const r = scrolly.getBoundingClientRect(), run = scrolly.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / run));
      const x = p * (n - 1), k = Math.min(n - 2, Math.floor(x));
      const pos = k + hold(x - k);
      track.scrollLeft = pos * track.clientWidth;
      mark(Math.round(pos));
    };
    const setMode = () => { if (scrolly) scrolly.classList.toggle("is-pinned", pinned()); update(); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener("resize", setMode);
    wide.addEventListener?.("change", setMode); reduce.addEventListener?.("change", setMode);
    mark(0); setMode();
  });
})();
