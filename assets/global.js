/* Neta-lee Artzi portfolio: shared on every page.
   1. Cookie choice: Microsoft Clarity (the only tool that sets cookies) loads only after the visitor accepts.
   2. Dot cursor on devices with a mouse. */
(() => {
  /* ---------- 1. Cookie choice ---------- */
  const KEY = "nla-consent"; // "yes" | "no"
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const write = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  let clarityLoaded = false;
  function loadClarity() {
    // window.nlaTrack is set by the snippet in <head>: live domain only, never for the site owner.
    if (clarityLoaded || !window.nlaTrack) return;
    clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", "zadvvgbm4c");
    window.clarity("consent");
  }

  let banner = null;
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function choose(v) {
    write(v);
    hideBanner();
    if (v === "yes") loadClarity();
    else if (clarityLoaded) location.reload(); // stop a session that already started
  }
  function showBanner() {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "cookie-banner";
    banner.setAttribute("aria-label", "Cookie choice");
    banner.innerHTML =
      '<p>I use cookies from Microsoft Clarity to see how visitors use this site, like which projects they open and how far they read. <a href="/privacy">Privacy policy</a></p>' +
      '<div class="cb-actions"><button type="button" class="cb-no">Decline</button><button type="button" class="cb-yes">Accept</button></div>';
    banner.querySelector(".cb-yes").addEventListener("click", () => choose("yes"));
    banner.querySelector(".cb-no").addEventListener("click", () => choose("no"));
    document.body.appendChild(banner);
  }

  const choice = read();
  if (choice === "yes") loadClarity();
  else if (choice !== "no") showBanner();
  document.addEventListener("click", e => {
    if (e.target.closest(".cookie-settings")) { e.preventDefault(); showBanner(); banner.querySelector(".cb-yes").focus(); }
  });

  /* ---------- 2. Cursor: a small dot plus a ring that follows with a soft delay (mouse and trackpad only) ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  if (!fine.matches) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const dot = document.createElement("div"), ring = document.createElement("div");
  dot.className = "cursor-dot"; ring.className = "cursor-ring";
  dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
  document.body.append(ring, dot);
  document.documentElement.classList.add("has-dot");

  const INTERACTIVE = "a, button, [role='button'], label, summary, select";
  // A project card is one big link (its button covers the card), so only the button itself counts as a target.
  const isTarget = (el, x, y) => {
    const t = el && el.closest(INTERACTIVE);
    if (!t) return false;
    if (t.matches(".project .btn")) { const r = t.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
    return true;
  };
  let x = -100, y = -100, rx = -100, ry = -100, raf = 0, shown = false;
  const tick = () => {
    const k = reduce.matches ? 1 : 0.2;
    rx += (x - rx) * k; ry += (y - ry) * k;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(tick) : 0;
  };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    if (!shown) { rx = x; ry = y; shown = true; }
    dot.classList.add("on"); ring.classList.add("on");
    const big = isTarget(e.target, x, y);
    dot.classList.toggle("big", big); ring.classList.toggle("big", big);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => { dot.classList.remove("on"); ring.classList.remove("on"); });
  addEventListener("pointerdown", () => ring.classList.add("press"), { passive: true });
  addEventListener("pointerup", () => ring.classList.remove("press"), { passive: true });
})();
