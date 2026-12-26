// The two field reports, project-1 (Ponk Nagari) and project-2 (Janatotsav): one stop is open at a time.
// Buttons, map marks (data-go), arrows (data-step) and the left and right arrow keys move between stops.

const root = document.querySelector("[data-stops]");
const all = (s) => [...root.querySelectorAll(s)];
const stops = all("[data-p]");
const count = root.querySelector(".count");
const plan = root.querySelector(".plan");
let now = 0;

// On a phone the map moves in on each stop: x, y, width and height of the part to show.
const VIEWS = [
  [36, 28, 524, 786], [36, 226, 300, 262], [92, 226, 330, 330], [132, 196, 340, 270], [92, 196, 372, 440],
  [36, 108, 330, 250], [36, 28, 340, 250], [300, 560, 260, 200], [330, 28, 230, 240], [196, 28, 300, 200],
  [36, 28, 524, 786],
];
const phone = matchMedia("(max-width: 700px)");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let view = VIEWS[0];
let frame;

function moveMap() {
  const from = view;
  const to = phone.matches ? VIEWS[now] : VIEWS[0];
  const time = phone.matches && !still.matches ? 700 : 0;
  const start = performance.now();
  cancelAnimationFrame(frame);
  const step = (t) => {
    const k = time ? Math.min(1, Math.max(0, (t - start) / time)) : 1;
    const e = k * k * (3 - 2 * k);
    view = from.map((v, i) => v + (to[i] - v) * e);
    plan.setAttribute("viewBox", view.join(" "));
    if (k < 1) frame = requestAnimationFrame(step);
  };
  step(start);
}

function showMap() {
  const people = now >= 7;
  plan.dataset.layer = people ? "live" : "work";
  plan.classList.toggle("all", now === 0 || now === stops.length - 1);
  for (const el of all(".plan [data-s]")) el.classList.toggle("on", +el.dataset.s === now);
  all(".tabs button").forEach((b, i) => b.setAttribute("aria-pressed", (i === 1) === people));
  moveMap();
}

function go(i) {
  now = (i + stops.length) % stops.length;
  stops.forEach((el, n) => el.classList.toggle("on", n === now));
  for (const b of all("[aria-expanded]")) b.setAttribute("aria-expanded", +b.dataset.go === now);
  if (count) count.textContent = `${now + 1} of ${stops.length}`;
  if (plan) showMap();
}

root.addEventListener("click", (e) => {
  const to = e.target.closest("[data-go]");
  const step = e.target.closest("[data-step]");
  if (to) {
    go(+to.dataset.go);
    // on a phone, closing the chapter above can push the opened one up under the menu
    const box = to.closest("[data-p]");
    if (box && box.getBoundingClientRect().top < 92) box.scrollIntoView();
  }
  if (step) go(now + +step.dataset.step);
});
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowRight") go(now + 1);
  if (e.key === "ArrowLeft") go(now - 1);
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-go]")) {
    e.preventDefault();
    go(+e.target.dataset.go);
  }
});
if (plan) phone.addEventListener("change", moveMap);

go(+location.hash.slice(1) || 0); // …/project-1#4 opens stop 4
