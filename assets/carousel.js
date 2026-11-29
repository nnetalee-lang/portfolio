/* Simple carousel: tabs + arrows + swipe (native horizontal scroll with snap). Works without JS as a swipeable strip. */
(() => {
  document.querySelectorAll("[data-carousel]").forEach(root => {
    const track = root.querySelector(".car-track");
    const slides = [...root.querySelectorAll(".car-slide")];
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const prev = root.querySelector(".car-prev"), next = root.querySelector(".car-next");
    let current = 0;
    const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const mark = i => {
      current = i;
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
    };
    const go = i => { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: smooth }); mark(i); };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => go(i));
      t.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const j = Math.max(0, Math.min(tabs.length - 1, i + (e.key === "ArrowRight" ? 1 : -1))); go(j); tabs[j].focus(); }
      });
    });
    prev.addEventListener("click", () => go(current - 1));
    next.addEventListener("click", () => go(current + 1));
    let t = 0;
    track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => mark(Math.round(track.scrollLeft / track.clientWidth)), 60); }, { passive: true });
    mark(0);
  });
})();
