/* Stacked screens that take turns: the front screen steps away and the next one comes forward, like a short video.
   Pauses on hover/focus, when off screen and in background tabs. Reduced motion: no autoplay, click to advance. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-deck]").forEach(root => {
    const cards = [...root.querySelectorAll(".deck-card")];
    const label = root.querySelector(".car-label");
    const dots = [...root.querySelectorAll(".car-dots span")];
    const n = cards.length;
    let front = 0, timer = 0, visible = false, hover = false, busy = false;

    const layout = () => {
      cards.forEach((c, i) => { c.dataset.pos = (i - front + n) % n; });
      label.textContent = cards[front].dataset.label;
      dots.forEach((d, k) => d.classList.toggle("on", k === front));
    };
    const advance = () => {
      if (busy) return;
      busy = true;
      const leaving = cards[front];
      leaving.classList.add("leaving");                // front steps down and fades
      setTimeout(() => {
        front = (front + 1) % n;
        leaving.classList.add("no-anim"); leaving.classList.remove("leaving");
        layout();                                       // it reappears at the back
        leaving.offsetHeight; leaving.classList.remove("no-anim");
        busy = false;
      }, 420);
    };
    const schedule = () => { clearTimeout(timer); if (!reduce && visible && !hover && !document.hidden) timer = setTimeout(() => { advance(); schedule(); }, 3200); };

    root.addEventListener("click", () => { advance(); schedule(); });
    root.addEventListener("mouseenter", () => { hover = true; clearTimeout(timer); });
    root.addEventListener("mouseleave", () => { hover = false; schedule(); });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; schedule(); }, { threshold: 0.4 }).observe(root);
    document.addEventListener("visibilitychange", schedule);
    layout();
  });
})();
