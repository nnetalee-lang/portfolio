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

  /* ---------- 2. Dot cursor (mouse and trackpad only) ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  if (!fine.matches) return;
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);
  document.documentElement.classList.add("has-dot");

  const INTERACTIVE = "a, button, [role='button'], label, summary, select, .project";
  let x = -100, y = -100, raf = 0;
  const paint = () => { raf = 0; dot.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    dot.classList.add("on");
    dot.classList.toggle("big", !!e.target.closest(INTERACTIVE));
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => dot.classList.remove("on"));
  addEventListener("pointerdown", () => dot.classList.add("press"), { passive: true });
  addEventListener("pointerup", () => dot.classList.remove("press"), { passive: true });
})();
