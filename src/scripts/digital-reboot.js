// The page's one motion: the pile sorts itself into the four folders as the reader scrolls down,
// and comes back out when they scroll up. Only the position and tilt of a piece change, never its size.
// With reduced motion, the pieces are already in their folders.
const top_ = document.getElementById("top");
const pieces = [...top_.querySelectorAll(".pc")];
const folds = [...top_.querySelectorAll(".fold")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t) => t * t * (3 - 2 * t);
const part = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

let from, to; // where on the page the sorting starts and ends, as scroll positions
let paths = [];
let now = -1; // how much is sorted on screen, 0 to 1. It follows the scroll with a little softness.
let running = false;
let last = 0;

function measure() {
  const pile = pieces[0].offsetParent.getBoundingClientRect();
  paths = pieces.map((el, i) => {
    const [dx, dy, tilt] = el.dataset.s.split(",").map(Number);
    const f = folds[el.dataset.f - 1].getBoundingClientRect();
    const unit = f.width / 327;
    return {
      x: f.left + f.width / 2 + dx * unit - pile.left - (el.offsetLeft + el.offsetWidth / 2),
      y: f.top + f.height * 0.62 + dy * unit - pile.top - (el.offsetTop + el.offsetHeight / 2),
      r: Number(el.dataset.r),
      turn: tilt - el.dataset.r,
      start: (i / (pieces.length - 1)) * 0.35, // one after the other
    };
  });
  const first = Math.min(...folds.map((f) => f.getBoundingClientRect().top)) + scrollY;
  from = Math.max(0, first - innerHeight * 0.82);
  to = Math.max(from + 320, first - innerHeight * 0.36);
}

function draw(t) {
  pieces.forEach((el, i) => {
    const p = paths[i];
    // across first, then down into the folder
    const across = part(t, p.start, p.start + 0.48);
    const down = part(t, p.start + 0.12, p.start + 0.65);
    el.style.transform = `translate3d(${p.x * across}px, ${p.y * down}px, 0) rotate(${p.r + p.turn * across}deg)`;
  });
}

const goal = () => (still ? 1 : Math.min(1, Math.max(0, (scrollY - from) / (to - from))));

function step(time) {
  const gap = goal() - now;
  const ms = Math.min(34, time - last);
  const most = ms / 900; // a quick flick still takes almost a second to sort everything
  const move = gap * (1 - Math.exp(-ms / 120));
  now = Math.abs(gap) < 0.0005 ? goal() : now + Math.max(-most, Math.min(most, move));
  last = time;
  draw(now);
  running = now !== goal();
  if (running) requestAnimationFrame(step);
}

// Starts the movement, unless it is already going or there is nothing to move.
function follow() {
  if (running || now === goal()) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(step);
}

measure();
now = goal();
draw(now);
if (!still) addEventListener("scroll", follow, { passive: true });

// Only a change of width moves the folders. A phone's address bar changes the height all the time, so that is ignored.
let width = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === width) return;
  width = innerWidth;
  again();
});
document.fonts.ready.then(again); // late fonts can move the folders a little
function again() {
  measure();
  draw(now);
  follow();
}
