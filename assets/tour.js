/* Building Onboarding: "Try it yourself".
   Opens the live prototype in a large window with a guided tour beside it.
   The prototype loads only when someone opens it. Each step watches the prototype's
   state and moves on by itself; an orange ring inside the prototype shows where to click. */
(function () {
  var dlg = document.querySelector('dialog.tour');
  var openBtn = document.querySelector('[data-tour-open]');
  if (!dlg || !openBtn || typeof dlg.showModal !== 'function') { if (openBtn) openBtn.closest('.try-row').hidden = true; return; }
  var win = dlg.querySelector('.tour-win'), frame = dlg.querySelector('iframe');
  var list = dlg.querySelector('.tour-steps'), count = dlg.querySelector('.tour-count'), doneBox = dlg.querySelector('.tour-done');
  var video = document.querySelector('.proto-video video');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name) { try { if (window.clarity) window.clarity('event', name); } catch (e) {} };

  var STEPS = [
    { t: 'Open the drop with a warning', d: 'Drop 6 has an amber “!” under it. Click the drop to open it.' },
    { t: 'Fix the typo in one click', d: 'The window width says 12 m. The check guesses 1.2 m was meant. Click “Use 1.2 m”.' },
    { t: 'Change the window sequence', d: 'Type a new sequence, like A-B-B-C, and watch the drop change on the facade.' },
    { t: 'Save the drop', d: 'Click Save.' },
    { t: 'Copy the facade to a shorter side', d: 'Click Duplicate Facade, tick Facade 2 (6 drops), then Copy Drops. The drops at both ends stay and the middle shrinks.' },
    { t: 'Open Facade 2', d: 'Click the Facade 2 tab to see the copy.' }
  ];
  list.innerHTML = STEPS.map(function (s, i) { return '<li><span class="n">' + (i + 1) + '</span><div><b>' + s.t + '</b><p>' + s.d + '</p></div></li>'; }).join('');
  var items = list.children;

  var P, doc, ring, done, cur, start, raf, lastScrolled;
  function reset() { done = STEPS.map(function () { return false; }); cur = -1; start = null; lastScrolled = -1; }
  reset();

  /* ---------- reading the prototype ---------- */
  function drop6() { var ds = P.S.facades[0].drops; for (var i = 0; i < ds.length; i++) if (ds[i].id === start.id) return { d: ds[i], i: i }; return null; }
  function liveDrop6() { var r = drop6(); if (!r) return null; return (P.S.draft && P.S.sel === r.d.id) ? P.S.draft : r.d; }
  function wFixed(d) { return d && !P.checks(d).some(function (c) { return c.field === 'w'; }); }
  function seqChanged(d) { return d && P.seq(d.pattern).join('-') !== start.seq; }
  var CHECKS = [
    function () { var r = drop6(); return P.S.active === 0 && r && P.S.sel === r.d.id; },
    function () { return wFixed(liveDrop6()); },
    function () { return seqChanged(liveDrop6()); },
    function () { var r = drop6(); return r && P.S.sel !== r.d.id && (wFixed(r.d) || seqChanged(r.d)); },
    function () { return P.S.facades[1].drops !== start.f2; },
    function () { return done[4] && P.S.active === 1; }
  ];
  function q(sel) { return doc.querySelector(sel); }
  function target(i) {
    if (q('#dlgSave')) return q('#dlgSave');               // "unsaved changes" dialog is in the way
    var r = drop6();
    var openDrop = function () { return P.S.active !== 0 ? q('#tabs .tab[data-i="0"]') : r && q('#schem g.col[data-i="' + r.i + '"] rect.hit'); };
    switch (i) {
      case 0: return openDrop();
      case 1: return r && P.S.sel === r.d.id ? q('[data-fix="w"]') : openDrop();
      case 2: return r && P.S.sel === r.d.id ? q('#e-pattern') : openDrop();
      case 3: return q('#scGo') || (r && P.S.sel === r.d.id ? q('#saveEd') : null);
      case 4:
        if (q('#dfGo')) { var cb = q('[data-t="1"]'); return cb && !cb.checked ? cb.closest('.dfrow') : q('#dfGo'); }
        return P.S.active !== 0 ? q('#tabs .tab[data-i="0"]') : q('#dupFacade');
      case 5: return q('#tabs .tab[data-i="1"]');
    }
  }

  /* ---------- the ring inside the prototype ---------- */
  function addRing() {
    var st = doc.createElement('style');
    st.textContent = '#tourRing{position:fixed;z-index:2147483000;pointer-events:none;border:2px solid #F4672E;border-radius:10px;opacity:0;transition:opacity .2s ease;box-shadow:0 0 0 0 rgba(244,103,46,.45)}' +
      '#tourRing.on{opacity:1;animation:tourPulse 1.6s ease-out infinite}' +
      '@keyframes tourPulse{0%{box-shadow:0 0 0 0 rgba(244,103,46,.45)}70%{box-shadow:0 0 0 10px rgba(244,103,46,0)}100%{box-shadow:0 0 0 0 rgba(244,103,46,0)}}' +
      '@media (prefers-reduced-motion: reduce){#tourRing.on{animation:none}}';
    doc.head.appendChild(st);
    ring = doc.createElement('div'); ring.id = 'tourRing'; doc.body.appendChild(ring);
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!P || !doc || !doc.body) return;
    var k; while ((k = done.indexOf(false)) >= 0 && CHECKS[k]()) { done[k] = true; track('tour_step_' + (k + 1)); }  // steps finish in order
    var next = done.indexOf(false);
    if (next !== cur) show(next);
    var el = next < 0 ? null : target(next);
    if (!el || !el.getClientRects().length) { ring.classList.remove('on'); return; }
    var r = el.getBoundingClientRect(), vh = doc.documentElement.clientHeight, pad = 5;
    var off = r.bottom < 40 || r.top > vh - 30 || (r.height < vh / 2 && r.bottom > vh);
    if (off && lastScrolled !== next) { lastScrolled = next; el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
    var top = Math.max(4, r.top - pad), bottom = Math.min(vh - 4, r.bottom + pad);
    ring.style.left = (r.left - pad) + 'px'; ring.style.top = top + 'px';
    ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = Math.max(0, bottom - top) + 'px';
    ring.classList.add('on');
  }
  function show(n) {
    cur = n;
    for (var i = 0; i < items.length; i++) { items[i].className = done[i] ? 'ok' : (i === n ? 'now' : ''); if (i === n) items[i].setAttribute('aria-current', 'step'); else items[i].removeAttribute('aria-current'); }
    var all = n < 0;
    doneBox.hidden = !all;
    count.textContent = all ? 'All steps done' : 'Step ' + (n + 1) + ' of ' + STEPS.length;
    if (all) track('tour_done');
  }

  /* ---------- fit: the prototype needs about 1180px to keep its side panel, so narrower windows scale it down ---------- */
  var stage = dlg.querySelector('.tour-stage'), MIN_W = 1180;
  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
    var s = Math.min(1, w / MIN_W);
    frame.style.width = (w / s) + 'px'; frame.style.height = (h / s) + 'px';
    frame.style.transform = s < 1 ? 'scale(' + s + ')' : '';
  }
  try { new ResizeObserver(fit).observe(stage); } catch (e) { addEventListener('resize', fit); }

  /* ---------- loading ---------- */
  function load() {
    P = doc = null; reset(); show(0);
    frame.onload = function () {
      try {
        doc = frame.contentDocument; P = frame.contentWindow.PROTO;
        var d = P.S.facades[0].drops[5];
        start = { id: d.id, seq: P.seq(d.pattern).join('-'), f2: P.S.facades[1].drops };
        var t = doc.querySelector('#tglDetails'); if (t && P.S.detailsOpen) t.click();  // more room for the facade
        addRing();
      } catch (e) { P = null; }
    };
    frame.src = frame.dataset.src + '?tour=' + Date.now();
  }

  /* ---------- open / close, growing out of the video ---------- */
  function fromVideo() {
    var a = video.getBoundingClientRect(), b = win.getBoundingClientRect();
    if (a.bottom < 0 || a.top > innerHeight) return null;
    return 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')';
  }
  openBtn.addEventListener('click', function () {
    dlg.showModal(); document.documentElement.classList.add('tour-open'); fit();
    if (!frame.getAttribute('src')) load();
    var from = reduce ? null : fromVideo();
    if (from) {
      win.animate([{ transform: from, borderRadius: '24px' }, { transform: 'none', borderRadius: '12px' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      dlg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    }
    if (video) video.pause();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    track('tour_open');
  });
  function close() {
    var finish = function () { dlg.close(); };
    var to = reduce ? null : fromVideo();
    if (to) {
      dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      win.animate([{ transform: 'none' }, { transform: to }], { duration: 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = finish;
    } else finish();
  }
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('tour-open'); cancelAnimationFrame(raf);
    dlg.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    if (video && !reduce) video.play().catch(function () {});
    openBtn.focus();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.querySelectorAll('[data-tour-close]').forEach(function (b) { b.addEventListener('click', close); });
  dlg.querySelector('[data-tour-restart]').addEventListener('click', function () { track('tour_restart'); load(); });
})();
