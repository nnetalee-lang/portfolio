/* Stealth case: the full flow map from Figma in a pan-and-zoom viewer. Images load only when opened. */
(function () {
  var dlg = document.querySelector('dialog.flowmap'), open = document.querySelector('[data-flowmap-open]');
  if (!dlg || !open || typeof dlg.showModal !== 'function') { if (open) open.hidden = true; return; }
  var stage = dlg.querySelector('.fm-stage'), img = stage.querySelector('img');
  var MAPS = { analytics: { src: '/img/stealth/flow/flow-analytics.webp', alt: 'Flow map of the analytics screens: Overview, Spend, Inspect, Repositories, Jira and KPIs, with their components and click actions' },
               settings: { src: '/img/stealth/flow/flow-settings.webp', alt: 'Flow map of Settings: developers, repos, groups, teams, products and integrations, with add, edit and delete flows' } };
  var s = 1, x = 0, y = 0, min = 0.1, max = 2;
  function apply() { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
  function clampPos() {
    var W = stage.clientWidth, H = stage.clientHeight, w = img.naturalWidth * s, h = img.naturalHeight * s, m = 80;
    x = w < W ? (W - w) / 2 : Math.min(m, Math.max(W - w - m, x));
    y = h < H ? (H - h) / 2 : Math.min(m, Math.max(H - h - m, y));
  }
  function fit() {
    if (!img.naturalWidth) return;
    var W = stage.clientWidth, H = stage.clientHeight;
    s = Math.min(W / img.naturalWidth, H / img.naturalHeight) * 0.96; min = s * 0.9; max = Math.max(1.5, s * 4);
    // a very wide map opens zoomed to its height so it can be read, starting at the left
    if (W / H < img.naturalWidth / img.naturalHeight / 2.2) { s = (H * 0.92) / img.naturalHeight; x = 24; y = (H - img.naturalHeight * s) / 2; apply(); return; }
    x = (W - img.naturalWidth * s) / 2; y = (H - img.naturalHeight * s) / 2; apply();
  }
  function zoomAt(f, cx, cy) { var ns = Math.min(max, Math.max(min, s * f)); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; clampPos(); apply(); }
  function show(key) {
    dlg.querySelectorAll('[data-map]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.map === key ? 'true' : 'false'); });
    img.onload = fit; img.alt = MAPS[key].alt; img.src = MAPS[key].src; if (img.complete && img.naturalWidth) fit();
  }
  open.addEventListener('click', function () { dlg.showModal(); document.documentElement.classList.add('flowmap-open'); hint.classList.remove('gone'); show(dlg.querySelector('[aria-selected="true"]').dataset.map); });
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('flowmap-open'); open.focus(); });
  dlg.querySelector('[data-flowmap-close]').addEventListener('click', function () { dlg.close(); });
  dlg.querySelectorAll('[data-map]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.map); }); });
  dlg.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () { var z = +b.dataset.z; if (!z) fit(); else zoomAt(z > 0 ? 1.4 : 1 / 1.4, stage.clientWidth / 2, stage.clientHeight / 2); }); });
  stage.addEventListener('wheel', function (e) {
    e.preventDefault(); used(); var r = stage.getBoundingClientRect();
    if (e.ctrlKey) zoomAt(Math.exp(-e.deltaY / 100), e.clientX - r.left, e.clientY - r.top);   // trackpad pinch, or ctrl + wheel
    else { x -= e.deltaX; y -= e.deltaY; clampPos(); apply(); }
  }, { passive: false });
  var pts = {}, last = null;
  var hint = dlg.querySelector('.fm-hint'); function used() { hint.classList.add('gone'); }
  stage.addEventListener('pointerdown', function (e) { used(); stage.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; stage.classList.add('drag'); last = null; });
  stage.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return;
    var p = pts[e.pointerId], ids = Object.keys(pts);
    if (ids.length === 1) { x += e.clientX - p.x; y += e.clientY - p.y; clampPos(); apply(); }
    else if (ids.length === 2) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = stage.getBoundingClientRect();
      if (last) zoomAt(d / last, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      last = d; return;
    }
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  function up(e) { delete pts[e.pointerId]; last = null; if (!Object.keys(pts).length) stage.classList.remove('drag'); }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  addEventListener('resize', function () { if (dlg.open) fit(); });
})();
