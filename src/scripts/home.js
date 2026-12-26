// The x-ray box on the homepage.
// A second copy of the page lies on top of the finished one, drawn as outlines, with each picture swapped for the sketch
// or wireframe behind it (data-under), or for the field studies with the words of the report (data-report).
// Only the part inside the box is visible.
// With a mouse, the box follows it. Without one, or before it moves, the box rests on the nearest detail (data-at).
// With "reduce motion" on, it stays on the project picture and never moves by itself.

const stack = document.querySelector(".stack");
const finished = stack.querySelector(".finished");
const button = document.querySelector(".xray-all");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const small = () => innerWidth < 700;
const size = () => (small() ? [108, 76] : [156, 108]);
const limit = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));

/* ---- the copy underneath ---- */
const under = finished.cloneNode(true);
under.className = "under";
under.inert = true;
under.setAttribute("aria-hidden", "true");
under.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
const originals = finished.querySelectorAll("img");
const near = new IntersectionObserver(
  (seen) => {
    for (const { target, isIntersecting } of seen) {
      if (!isIntersecting) continue;
      const copy = copies.get(target);
      copy.src = copy.dataset.src;
      near.unobserve(target);
    }
  },
  { rootMargin: "600px" },
);
const copies = new Map();
under.querySelectorAll("img").forEach((copy, i) => {
  const hidden = originals[i].closest("[data-under]");
  copy.alt = "";
  copy.removeAttribute("srcset");
  copy.removeAttribute("loading");
  copy.removeAttribute("fetchpriority");
  copy.dataset.src = hidden ? hidden.dataset.under : copy.getAttribute("src");
  copy.classList.toggle("swapped", Boolean(hidden));
  copy.removeAttribute("src");
  copies.set(originals[i], copy);
});
// The field studies: the report in narrow columns, about as wide as the box, so it always shows whole lines.
const pictures = [...finished.querySelectorAll(".pic")];
const keys = new Map(); // a photo and the sentence under it that the box rests on
const reports = new Map(); // a photo and all the words under it
under.querySelectorAll(".pic").forEach((copy, i) => {
  if (!copy.dataset.report) return;
  const { before, key, short, after } = JSON.parse(copy.dataset.report);
  const text = document.createElement("span");
  text.className = "report";
  for (const [kind, words] of [...before.map((p) => ["before", p]), ["key", key], ["key short", short], ...after.map((p) => ["", p])]) {
    const p = text.appendChild(document.createElement("span"));
    p.className = kind;
    p.textContent = words;
  }
  reports.set(pictures[i], text);
  copy.replaceChildren(text);
  keys.set(pictures[i], text.querySelectorAll(".key")); // only one of the two is on the page at a time
});
const box = document.createElement("div");
box.className = "box";
box.setAttribute("aria-hidden", "true");
const label = box.appendChild(document.createElement("span"));
under.style.clipPath = "inset(50%)";
box.style.opacity = 0;
stack.append(under, box);
originals.forEach((img) => near.observe(img)); // the sketches load when their pictures come near

// Over a report, the box lines up with the nearest column, so no word is cut in half.
const column = (text, x) => {
  const { left, width } = text.getBoundingClientRect();
  const look = getComputedStyle(text);
  const [n, gap] = [look.columnCount, look.columnGap].map(parseFloat);
  const w = (width - gap * (n - 1)) / n;
  const nearest = limit(Math.round((x - left - w / 2) / (w + gap)), 0, n - 1);
  return [left + nearest * (w + gap) - 9, w + 18];
};

/* ---- where the box can rest ---- */
const spots = finished.querySelectorAll(".gap, .pic:not(.me), .steps h3 span"); // not her photo: the box would cover her face
let current = 0; // which project is showing under the tagline
let mouse = null; // [x, y] on the screen, once a mouse has moved
let all = false; // the whole page x-rayed

// The place for the box on a given spot, measured from the corner of the stack: [left, top, width, height].
const place = (spot) => {
  const s = stack.getBoundingClientRect();
  const b = spot.getBoundingClientRect();
  if (!spot.matches(".pic")) {
    const pad = small() || spot.matches(".gap") ? 1 : 4;
    return [b.left - s.left - pad, b.top - s.top + 1, b.width + pad * 2, b.height - 2];
  }
  if (keys.has(spot)) {
    const k = [...keys.get(spot)].find((e) => e.offsetWidth).getBoundingClientRect();
    return [k.left - s.left - 9, k.top - s.top - 7, k.width + 18, k.height + 14];
  }
  const [across, down] = (spot.dataset.at || "50,50").split(",").map(Number);
  const w = Math.min(size()[0], b.width * 0.6);
  const h = Math.min(size()[1], b.height * 0.5);
  const left = limit(b.left + (b.width * across) / 100 - w / 2, b.left + 9, b.right - w - 9);
  return [left - s.left, b.top - s.top + (b.height * down) / 100 - h / 2, w, h];
};
// Is there no room for the label below the box, inside this picture?
const crowded = (spot, [, y, , h]) => {
  const pic = spot?.closest(".pic");
  return Boolean(pic) && y + h + 38 > pic.getBoundingClientRect().bottom - stack.getBoundingClientRect().top;
};
const nameOf = (spot) => {
  const pic = spot?.closest(".pic");
  if (!pic) return "";
  if (small() && pic.closest(".cases")) return ""; // no room for a label on the small pictures
  return pic.dataset.sees || "negative";
};
const draw = ([x, y, w, h], opacity, word, up) => {
  under.style.visibility = all || w > 1 ? "" : "hidden";
  under.style.clipPath = all ? "none" : `polygon(${[[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((p) => p.map((n) => `${n.toFixed(1)}px`).join(" ")).join()})`;
  box.style.width = `${w.toFixed(1)}px`;
  box.style.height = `${h.toFixed(1)}px`;
  box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  box.style.opacity = all ? 0 : opacity.toFixed(3);
  box.classList.toggle("up", up);
  if (label.textContent !== word) label.textContent = word;
};

/* ---- moving ---- */
let at = null; // [left, top, width, height] now
let shown = 0; // how far the box has faded in, 0 to 1
let before = 0;
let top0 = 0;
let frame = 0;

const goal = () => {
  const s = stack.getBoundingClientRect();
  const shut = [at[0] + at[2] / 2, at[1], 0, at[3]];
  if (document.querySelector(".bar [open]")) return [shut, "", false]; // out of the way of an open menu
  if (mouse) {
    const over = document.elementFromPoint(...mouse);
    if (!over || over.closest(".bar, .xray-all")) return [shut, "", false];
    const [w, h] = size();
    const text = reports.get(over.closest(".pic"));
    const [left, wide] = text ? column(text, mouse[0]) : [mouse[0] - w / 2, w];
    const spot = [left - s.left, mouse[1] - s.top - h / 2, wide, h];
    return [spot, nameOf(over), crowded(over, spot)];
  }
  let best = Infinity;
  let spot;
  for (const e of spots) {
    if (e.dataset.slide && +e.dataset.slide !== current) continue;
    const p = place(e);
    const middle = p[1] + p[3] / 2 + s.top;
    if (middle < 110 || middle > innerHeight - 70) continue;
    const words = e.matches(".gap");
    const far = Math.abs(middle - innerHeight * 0.46) + (e.matches(".pic") ? 0 : 60) - (words && scrollY < 40 ? 400 : 0);
    if (far < best) [best, spot] = [far, e];
  }
  return spot ? [place(spot), nameOf(spot), crowded(spot, place(spot))] : [shut, "", false];
};
const step = (now) => {
  frame = 0;
  const passed = limit((now - (before || now - 16.7)) / 16.7, 0.2, 6); // same speed on slow and fast screens
  before = now;
  const top = stack.getBoundingClientRect().top;
  if (mouse) at[1] += top0 - top; // stay under the mouse while the page scrolls
  top0 = top;
  const [to, word, up] = goal();
  const speed = [mouse ? 0.22 : 0.1, mouse ? 0.22 : 0.14, to[2] ? 0.14 : 0.3, 0.14];
  let left = 0;
  at = at.map((n, i) => {
    const next = n + (to[i] - n) * (1 - (1 - speed[i]) ** passed);
    left = Math.max(left, Math.abs(to[i] - next));
    return next;
  });
  const fade = to[2] ? 1 : 0;
  shown = limit(shown + (fade ? 0.06 : -0.14) * passed);
  draw(at, Math.min(shown, limit((at[2] - 8) / 40)), word, up);
  if (left > 0.1 || shown !== fade) wake(); // otherwise rest until something changes
};
const wake = () => {
  if (!frame && !calm.matches) frame = requestAnimationFrame(step);
};
const nudge = () => {
  if (frame) return;
  before = 0;
  wake();
};
const settle = () => {
  // the still version: one box, on the project that is showing
  const spot = finished.querySelector(".slides .on");
  at = place(spot);
  draw(at, 1, nameOf(spot), crowded(spot, at));
};
const update = () => (calm.matches ? settle() : nudge());
const start = () => {
  const first = place(finished.querySelector(".gap"));
  at = [first[0], first[1], 20, first[3]];
  shown = 0;
  top0 = stack.getBoundingClientRect().top;
  update();
};

addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  mouse = [e.clientX, e.clientY];
  nudge();
});
document.documentElement.addEventListener("mouseleave", () => {
  mouse = null;
  nudge();
});
addEventListener("scroll", nudge, { passive: true });
document.querySelectorAll(".bar details").forEach((menu) => menu.addEventListener("toggle", nudge));
new ResizeObserver(update).observe(stack); // also when the typeface arrives late
addEventListener("resize", update);
calm.addEventListener("change", start);

/* ---- the five names, and the whole-page x-ray ---- */
const show = (i) => {
  current = i;
  stack.querySelectorAll("[data-slide]").forEach((e) => e.classList.toggle("on", +e.dataset.slide === i));
  stack.querySelectorAll("[data-go]").forEach((e) => e.setAttribute("aria-pressed", +e.dataset.go === i));
  update();
};
finished.querySelectorAll("[data-go]").forEach((tab) => {
  tab.addEventListener("click", () => show(+tab.dataset.go));
  tab.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show(+tab.dataset.go));
});
button.hidden = false;
button.addEventListener("click", () => {
  all = !all;
  button.setAttribute("aria-pressed", all);
  button.textContent = all ? "[Show it finished]" : "[X-ray the page]";
  update();
});

start();
