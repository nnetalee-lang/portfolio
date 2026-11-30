/* Skyline decision 01: try the two entry points. Static stack until the reader clicks.
   Start as Owner -> Fleet comes forward; Start as Area Manager -> Region comes forward.
   Clicking the highlighted row moves one level down. Motion only follows a click. */
(() => {
  const root = document.querySelector("[data-hstack]");
  if (!root) return;
  const order = ["fleet", "region", "building"];
  const screens = Object.fromEntries([...root.querySelectorAll(".hs-screen")].map(el => [el.dataset.level, el]));
  const hint = root.querySelector(".hs-hint");
  const reset = root.querySelector(".hs-reset");
  const starts = [...root.querySelectorAll(".hs-start")];
  const HINTS = {
    fleet: "The owner starts with every area. Click New York to go one level down.",
    region: "This is New York. Click Bank of America Tower to open the building.",
    building: "One building, down to each window. Reset to try the other role.",
  };
  let start = null;

  const show = active => {
    root.classList.add("is-live");
    const ai = order.indexOf(active);
    order.forEach((k, i) => {
      const d = i - ai;
      screens[k].dataset.slot = d < 0 ? "past" : d === 0 ? "front" : d === 1 ? "next" : "after";
      screens[k].querySelectorAll(".hs-hl").forEach(b => { b.tabIndex = d === 0 ? 0 : -1; });
    });
    starts.forEach(b => b.setAttribute("aria-pressed", b.dataset.start === start ? "true" : "false"));
    hint.textContent = HINTS[active];
    reset.hidden = false;
  };
  const backToStack = () => {
    root.classList.remove("is-live"); start = null;
    Object.values(screens).forEach(s => { delete s.dataset.slot; s.querySelectorAll(".hs-hl").forEach(b => { b.tabIndex = 0; }); });
    starts.forEach(b => b.setAttribute("aria-pressed", "false"));
    hint.textContent = "Pick a role to see where it starts.";
    reset.hidden = true;
  };

  starts.forEach(b => b.addEventListener("click", () => { start = b.dataset.start; show(start); }));
  root.querySelectorAll(".hs-hl").forEach(b => b.addEventListener("click", () => { if (!start) start = "fleet"; show(b.dataset.go); }));
  reset.addEventListener("click", backToStack);
  starts.forEach(b => b.setAttribute("aria-pressed", "false"));
})();
