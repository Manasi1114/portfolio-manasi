// The page's one motion: the pile sorts itself into the four folders, once, when they come into view.
// With reduced motion, the pieces are already in their folders.
const top_ = document.getElementById("top");
const pile = top_.querySelector(".pile");
const pieces = [...top_.querySelectorAll(".pc")];
const folds = [...top_.querySelectorAll(".fold")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let sorted = false;

// Works out where each piece ends up, with the folders in their final place.
function sort() {
  top_.classList.add("sorted");
  const from = pile.getBoundingClientRect();
  const phone = matchMedia("(max-width: 900px)").matches;
  const unit = innerWidth / (phone ? 390 : 1440);
  // pieces in the pile are drawn at 86% (47% on phones), so they shrink less on the way in
  const grow = phone ? 1.12 : 1.16;
  const reach = phone ? 0.56 : 1;
  const ends = pieces.map((el) => {
    const [dx, dy, r, s] = el.dataset.s.split(",").map(Number);
    const f = folds[el.dataset.f - 1].getBoundingClientRect();
    const x = f.left + f.width / 2 + dx * unit * reach - from.left - (el.offsetLeft + el.offsetWidth / 2);
    const y = f.top + f.height * 0.62 + dy * unit * reach - from.top - (el.offsetTop + el.offsetHeight / 2);
    return `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s * grow})`;
  });
  if (!sorted && !still) {
    // go back to the pile, then let everything move from there
    top_.classList.remove("sorted");
    top_.getBoundingClientRect();
    top_.classList.add("moving", "sorted");
  }
  pieces.forEach((el, i) => (el.style.transform = ends[i]));
  sorted = true;
}

if (still) {
  sort();
} else {
  const check = () => {
    // the highest folder: the third in one row, the first when they sit two by two
    const first = Math.min(...folds.map((f) => f.getBoundingClientRect().top));
    if (first > innerHeight * 0.74) return;
    removeEventListener("scroll", check);
    // Let the folders rise on screen. If the reader is already past them, the browser keeps their place instead.
    const root = document.documentElement.style;
    if (folds[3].getBoundingClientRect().bottom > 0) root.overflowAnchor = "none";
    sort();
    setTimeout(() => {
      top_.classList.remove("moving");
      root.overflowAnchor = "";
    }, 2400);
  };
  addEventListener("scroll", check, { passive: true });
}
addEventListener("resize", () => sorted && sort());
document.fonts.ready.then(() => sorted && sort()); // late fonts can move the folders a little
