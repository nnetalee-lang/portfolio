/* Skyline case, "The challenge": a live stream of raw engineering logs, the only place the robots' data lived.
   Decorative (aria-hidden). Pauses when off screen or in a background tab; shows a still log with reduced motion. */
(() => {
  const el = document.querySelector(".logstream");
  if (!el) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pad = (n, w = 2) => String(n).padStart(w, "0");
  const robots = ["sk-03", "sk-07", "sk-11", "sk-12", "sk-15", "sk-21"];
  const sites = ["empire-state", "432-park", "one-vanderbilt", "chrysler", "rockefeller-ctr", "hudson-yards"];
  const facades = ["N", "S", "E", "W"];
  let t = new Date(Date.UTC(2024, 2, 12, 9, 14, 7, 312));
  const stamp = () => { t = new Date(t.getTime() + int(40, 900)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}:${pad(t.getUTCSeconds())}.${pad(t.getUTCMilliseconds(), 3)}Z`; };

  const INFO = [
    () => `robot=${pick(robots)} site=${pick(sites)} facade=${pick(facades)} floor=${int(12, 88)} window=${int(1, 48)}/48 state=CLEANING`,
    () => `mission=${int(2100, 2399)} site=${pick(sites)} progress=${int(4, 97)}% eta=${int(8, 140)}m`,
    () => `telemetry robot=${pick(robots)} battery=${int(31, 99)}% water_pressure=${(Math.random() * 1.4 + 1.8).toFixed(1)}bar pump=OK`,
    () => `perception robot=${pick(robots)} frame=${int(80000, 99999)} edges=${int(120, 260)} conf=0.${int(81, 99)}`,
    () => `winch robot=${pick(robots)} cable=${int(40, 320)}m speed=0.${int(2, 9)}m/s tension=OK`,
    () => `sync site=${pick(sites)} uploaded ${int(120, 980)} records to silo_${int(1, 3)}`,
    () => `weather station=${pick(sites)} wind=${int(6, 24)}km/h gust=${int(10, 30)}km/h temp=${int(4, 22)}C`,
  ];
  const WARN = [
    () => `weather station=${pick(sites)} gust=${int(36, 52)}km/h above limit=35 -> PAUSE robot=${pick(robots)}`,
    () => `robot=${pick(robots)} window=${int(1, 48)} residue detected, rescheduling pass`,
    () => `mission=${int(2100, 2399)} behind schedule by ${int(12, 75)}m site=${pick(sites)}`,
    () => `robot=${pick(robots)} battery=${int(9, 19)}% returning to dock`,
  ];
  const ERROR = [
    () => `robot=${pick(robots)} heartbeat timeout (${int(8, 30)}s), retry ${int(1, 3)}/3`,
    () => `silo_${int(1, 3)} connection refused (user: fleet-manager) access denied`,
    () => `robot=${pick(robots)} facade=${pick(facades)} obstacle at floor ${int(12, 88)}, mission halted`,
  ];
  const line = () => {
    const r = Math.random();
    const [lvl, set] = r < 0.07 ? ["ERROR", ERROR] : r < 0.2 ? ["WARN", WARN] : ["INFO", INFO];
    return { lvl, text: `${stamp()} [${lvl}] ${pick(set)()}` };
  };

  // Several log columns side by side, so the stream fills the whole width (one column on phones).
  // Like a terminal that was just opened: each column starts empty, fills from the top, then scrolls one line at a time.
  const cols = [];
  const rowsShown = () => Math.max(1, Math.round(el.clientHeight / (parseFloat(getComputedStyle(el).lineHeight) || 22)));
  const build = () => {
    const n = Math.max(1, Math.min(4, Math.floor(el.clientWidth / 430)));
    if (n === cols.length) return;
    el.textContent = ""; cols.length = 0;
    for (let i = 0; i < n; i++) { const c = document.createElement("div"); c.className = "logcol"; el.appendChild(c); cols.push(c); }
    if (reduce) cols.forEach(c => { for (let i = 0; i < rowsShown(); i++) add(c, line(), false); });
  };
  const add = (col, l, typing) => {
    const row = document.createElement("div");
    row.className = "ll ll-" + l.lvl.toLowerCase();
    col.appendChild(row);
    if (col.children.length > rowsShown()) {
      // Full: slide the column up by one line while the oldest line fades out, then drop it.
      const first = col.firstElementChild, lh = first.offsetHeight;
      first.classList.add("gone");
      col.style.transition = "transform .32s cubic-bezier(.2,.7,.2,1)";
      col.style.transform = `translateY(-${lh}px)`;
      setTimeout(() => { col.style.transition = "none"; first.remove(); col.style.transform = "translateY(0)"; }, 330);
    }
    if (!typing) { row.textContent = l.text; return Promise.resolve(); }
    row.classList.add("typing");
    return new Promise(done => {
      let i = 0;
      const step = () => {
        i = Math.min(l.text.length, i + int(3, 7));
        row.textContent = l.text.slice(0, i);
        if (i < l.text.length) setTimeout(step, 16); else { row.classList.remove("typing"); done(); }
      };
      step();
    });
  };

  build();
  addEventListener("resize", () => { clearTimeout(build.t); build.t = setTimeout(build, 200); });
  if (reduce) return;

  let onScreen = false;
  const running = new Set();
  const loop = async col => {
    if (!onScreen || document.hidden || !cols.includes(col)) { running.delete(col); return; }
    running.add(col);
    await add(col, line(), true);
    const filling = col.children.length < rowsShown();
    setTimeout(() => loop(col), filling ? int(60, 220) : Math.random() < 0.2 ? int(900, 2000) : int(280, 900));
  };
  const kick = () => { if (onScreen && !document.hidden) cols.forEach((c, i) => { if (!running.has(c)) setTimeout(() => loop(c), i * 260); }); };
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; kick(); }, { threshold: 0.3 }).observe(el);
  document.addEventListener("visibilitychange", kick);
})();
