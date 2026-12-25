// Homepage motion: letters that come loose, and pages that turn.
// Everything stays still when "reduce motion" is on, and the page is complete without JavaScript.

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- "It's 4:20 pm here. I'm probably deep in a layout." ---------- */
function clock() {
  const now = new Date();
  const timeZone = "Asia/Kolkata";
  const time = now.toLocaleTimeString("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).toLowerCase();
  const h = Number(now.toLocaleString("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }));
  const doing =
    h < 7 || h >= 23 ? "asleep" : h < 10 ? "sketching over chai" : h < 19 ? "deep in a layout" : "reading";
  $("#now").textContent = `It’s ${time} here. I’m probably ${doing}.`;
}
clock();
setInterval(clock, 30000);

/* ---------- contents: the chapter's first letter on the left page ---------- */
const initials = $$(".ini svg");
const showInitial = (n) => initials.forEach((b, i) => b.classList.toggle("on", i === n));
$$(".toc a").forEach((a, i) => {
  for (const type of ["pointerenter", "focus"]) a.addEventListener(type, () => showInitial(i + 1));
});
$(".toc .c").addEventListener("pointerleave", () => showInitial(0));
/* phones only show the first letter, so they only download the picture inside that one */
const wide = matchMedia("(min-width: 701px)");
const pictures = () => $$(wide.matches ? ".ini image" : ".ini .on image").forEach((p) => p.setAttribute("href", p.dataset.src));
pictures();
wide.addEventListener("change", pictures);

/* ---------- pages that turn ----------
   The projects stick to the screen while you scroll past them. Scrolling far enough
   turns one whole page, at its own steady pace, so a page never stops half-way.
   A turning page ("leaf") is cut into strips that follow one another: that is the curl. */
const work = $("#work");
const spreads = $$(".spread");
const pages = $$(".spread .pg"); // left, right, left, right…
const STRIPS = 10;
const TOP_SPEED = 2.2; // pages per second, when several turn in a row
let leaves = []; // empty on phones and with reduced motion: the pages just follow one another
let open = 0; // how far the book is open: 0 = first spread, 1.5 = second page half turned
let speed = 0;
let last = 0;
let raf = 0;

function makeLeaf(front, back) {
  const leaf = document.createElement("div");
  leaf.className = "leaf";
  leaf.inert = true;
  let host = leaf;
  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("div");
    strip.className = "st";
    strip.style.cssText = i ? "left:100%;width:100%" : `left:0;width:${100 / STRIPS}%`;
    const [frontShade, backShade] = [front, back].map((source, side) => {
      const face = document.createElement("div");
      face.className = side ? "fc bk" : "fc";
      const page = source.cloneNode(true);
      /* each face is a little wider than its strip (--lap in home.css), so take that off again: the copy must match the real page exactly */
      page.style.cssText = `width:calc(${STRIPS} * (100% - var(--lap)));left:calc(${side ? STRIPS - 1 - i : i} * (var(--lap) - 100%))`;
      face.append(page, document.createElement("u"));
      strip.append(face);
      return face.lastChild;
    });
    host.append(strip);
    host = strip;
    return { strip, frontShade, backShade };
  });
  $(".stage").append(leaf);
  return { leaf, strips };
}

/* which spread the scroll position asks for; the .55 keeps a page from dithering at the tipping point */
let target = 0;
function goal() {
  const at = clamp((scrollY - work.offsetTop) / innerHeight, 0, spreads.length - 1);
  if (Math.abs(at - target) > 0.55) target = Math.round(at);
  return target;
}

function paint() {
  const n = Math.floor(open);
  const part = open - n;
  const next = part ? n + 1 : n;
  pages.forEach((page, i) => {
    const on = i === 2 * n || i === 2 * next + 1;
    page.classList.toggle("on", on);
    page.inert = !on;
  });
  leaves.forEach(({ leaf, strips }, i) => {
    const on = part > 0 && i === n;
    leaf.classList.toggle("on", on);
    if (!on) return;
    const angles = strips.map((_, j) => {
      const x = clamp(part * 1.42 - 0.42 * (1 - j / (STRIPS - 1)));
      return 180 * x * x * (3 - 2 * x);
    });
    const tilt = angles.map((a) => Math.sin((a * Math.PI) / 180));
    strips.forEach(({ strip, frontShade, backShade }, j) => {
      strip.style.transform = `rotateY(${(angles[j - 1] ?? 0) - angles[j]}deg)`;
      const [from, to] = [j - 1, j + 1].map((k) => (tilt[j] + (tilt[k] ?? tilt[j])) / 2);
      const shade = (deg, dark) =>
        `linear-gradient(${deg}deg,rgb(9 12 2/${(from * dark).toFixed(3)}),rgb(9 12 2/${(to * dark).toFixed(3)}))`;
      frontShade.style.background = shade(90, 0.2);
      backShade.style.background = shade(270, 0.13);
    });
  });
}

/* a soft spring: starts gently, slows into place, never overshoots */
function turn(now) {
  raf = 0;
  const dt = clamp((now - last) / 1000, 0.001, 0.032);
  last = now;
  const to = goal();
  const before = to - open;
  speed = clamp(speed + (25 * before - 10 * speed) * dt, -TOP_SPEED, TOP_SPEED);
  open = clamp(open + speed * dt, 0, spreads.length - 1);
  if (Math.abs(to - open) < 0.002 || before * (to - open) < 0) {
    open = to;
    speed = 0;
  }
  paint();
  if (open !== to) raf = requestAnimationFrame(turn);
}

/* open at the right spread straight away, without turning */
function settle() {
  if (!leaves.length) return;
  open = goal();
  speed = 0;
  paint();
}

function book() {
  const turning = innerWidth > 900 && innerWidth > innerHeight && innerHeight > 500 && !still; // on an upright tablet the spreads follow one another
  if (turning !== leaves.length > 0) {
    leaves.forEach((l) => l.leaf.remove());
    leaves = turning ? spreads.slice(1).map((s, n) => makeLeaf(spreads[n].children[1], s.children[0])) : [];
    work.classList.toggle("turn", turning);
    work.style.height = turning ? `${spreads.length * 100 + 50}vh` : ""; // one screen of scrolling per spread
    pages.forEach((p) => (p.inert = false));
  }
  settle();
}
book();
addEventListener("resize", book);
addEventListener(
  "scroll",
  () => {
    if (!leaves.length || raf || open === goal()) return;
    last = performance.now();
    raf = requestAnimationFrame(turn);
  },
  { passive: true },
);

/* while the pages turn, a project's place is a scroll position, not an element */
function goTo(el, behavior) {
  const n = spreads.indexOf(el);
  if (n < 0 || !leaves.length) return el.scrollIntoView({ behavior });
  scrollTo({ top: work.offsetTop + n * innerHeight, behavior });
}
$$(".toc a").forEach((a) =>
  a.addEventListener("click", (e) => {
    const el = $(a.hash);
    e.preventDefault();
    goTo(el, still ? "instant" : "smooth");
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }),
);
/* links from other pages, such as /#walk */
addEventListener("load", () => {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (el) goTo(el, "instant");
  settle();
});

/* ---------- what I bring ----------
   The words travel along hexagons around the photo, every other ring the opposite way, only while they are on screen.
   Pointing at a kind of skill, in the list or on a ring, lights it up in both. The rings can be paused. */
const rings = $(".rings");
const light = (kind) => $$(".rings [data-kind]").forEach((el) => el.classList.toggle("hot", el.dataset.kind === kind));
rings.addEventListener("pointerover", (e) => light(e.target.closest("[data-kind]")?.dataset.kind));
rings.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && light());
const stop = $(".stop");
stop.hidden = still;
stop.addEventListener("click", () => {
  held = !held;
  stop.textContent = held ? "Play" : "Pause";
});
const tracks = $$(".rings g[data-kind]").map((g, i) => {
  const words = [...g.querySelectorAll("textPath")];
  /* one lap is 50% of the path and takes about a minute and a half */
  return { words, step: 50 / words.length, at: parseFloat(words[0].getAttribute("startOffset")), speed: ((i % 2 ? 1 : -1) * 50) / (85 + i * 3) };
});
let held = false;
let visible = false;
let before = 0;
function travel(now) {
  if (!visible) return;
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  if (!held) {
    for (const t of tracks) {
      t.at = (t.at + t.speed * dt + t.step) % t.step;
      t.words.forEach((w, n) => w.setAttribute("startOffset", `${(t.at + n * t.step).toFixed(3)}%`));
    }
  }
  requestAnimationFrame(travel);
}
if (!still) {
  new IntersectionObserver(([entry]) => {
    const start = entry.isIntersecting && !visible;
    visible = entry.isIntersecting;
    if (!start) return;
    before = performance.now();
    requestAnimationFrame(travel);
  }).observe($(".rings svg"));
}

/* ---------- letters that come loose ----------
   Every letter gets a second drawing of itself in another typeface. The letters glide
   apart, drift for a moment in their other drawing, and glide home. It plays once on
   opening, and again when a mouse enters the phrase or a finger taps it.
   split() cuts a phrase into letters; looks(n) names the .f0 to .f5 drawings the nth letter gets. */
const LOOKS = [0, 1, 0, 2, 4, 3, 0, 2]; // which of the .f0 to .f4 styles each letter wears
const GLIDE = "cubic-bezier(.6, 0, .3, 1)";
const between = (a, b) => a + Math.random() * (b - a);
/* evenly spread numbers, so letters never land on the same spot */
const evenly = (i, base, f = 1 / base) => (i ? f * (i % base) + evenly(Math.floor(i / base), base, f / base) : 0);

function split(el, looks) {
  const make = (tag, className, ...inside) => {
    const node = Object.assign(document.createElement(tag), { className });
    node.append(...inside);
    return node;
  };
  const letters = [];
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const found = [];
  while (texts.nextNode()) found.push(texts.currentNode);
  for (const text of found) {
    const parts = text.data.split(/(\s+)/).filter(Boolean);
    const word = (chars) =>
      make("span", "w", ...[...chars].map((ch) => {
        const plain = make("span", "", ch);
        const others = looks(letters.length).map((k) => Object.assign(make("b", "f" + k, ch), { ariaHidden: "true" }));
        const node = make("i", "", plain, ...others);
        letters.push({ node, plain, others });
        return node;
      }));
    text.replaceWith(...parts.map((p) => (p.trim() ? word(p) : " ")));
  }
  return letters;
}

function loosen(el, area) {
  const letters = split(el, (n) => [LOOKS[n % LOOKS.length]]);
  let playing = false;
  async function play(from) {
    if (playing) return;
    playing = true;
    el.classList.add("fly");

    const box = area.getBoundingClientRect();
    const height = Math.min(box.height, innerHeight);
    const margin = Math.min(box.width * 0.06, 60);
    const shift = Math.random();
    /* letters keep their left-to-right order, so their paths don't tangle */
    const byX = (a, b) => a.x - b.x;
    const spots = letters
      .map((_, i) => ({
        x: margin + ((evenly(i + 1, 2) + shift) % 1) * (box.width - 2 * margin),
        y: margin + ((evenly(i + 1, 3) + shift) % 1) * (height - 2 * margin),
      }))
      .sort(byX);
    for (const l of letters) {
      const r = l.node.getBoundingClientRect();
      l.x = r.left + r.width / 2 - box.left;
      l.y = r.top + r.height / 2 - box.top;
      l.big = r.height > innerWidth * 0.15;
    }

    [...letters].sort(byX).forEach((l, i) => {
      const dx = (spots[i].x - l.x) * (l.big ? 0.5 : 1);
      const dy = (spots[i].y - l.y) * (l.big ? 0.4 : 1);
      const lean = l.big ? between(-24, 24) : between(-55, 55);
      const size = l.big ? between(0.62, 1) : between(0.6, 1.9);
      const away = (more) =>
        `translate(${dx + more * 1.5}px, ${dy - more}px) rotate(${lean + more / 3}deg) scale(${size})`;
      const opening = !from;
      const [out, back] = opening ? [0.36, 0.5] : [0.32, 0.52]; // when it arrives, and when it leaves again
      const timing = {
        duration: opening ? 3300 : 3000,
        delay: opening ? (i / letters.length) * 350 : (Math.hypot(from.x - l.x, from.y - l.y) / box.width) * 500,
        fill: "backwards",
      };
      const start = opening
        ? `translate(${box.width / 2 - l.x}px, ${height / 2 - l.y}px) rotate(0deg) scale(.1)` // out of the fold
        : "translate(0, 0) rotate(0deg) scale(1)";
      l.node.animate(
        [
          { transform: start, easing: opening ? "cubic-bezier(.3, .3, .2, 1)" : GLIDE },
          { transform: away(0), offset: out, easing: "ease-in-out" },
          { transform: away(10), offset: back, easing: GLIDE },
          { transform: "translate(0, 0) rotate(0deg) scale(1)" },
        ],
        timing,
      );
      const seen = (a, b) => [
        { opacity: opening ? 0 : a, offset: 0 },
        { opacity: opening ? 0 : a, offset: opening ? 0 : out * 0.35 },
        { opacity: b, offset: opening ? 0.12 : out * 0.7 },
        { opacity: b, offset: back + (1 - back) * 0.35 },
        { opacity: a, offset: back + (1 - back) * 0.65 },
        { opacity: a, offset: 1 },
      ];
      l.plain.animate(seen(1, 0), timing);
      l.others[0].animate(seen(0, 1), timing);
    });

    await Promise.allSettled(letters.map((l) => l.node.getAnimations()[0]?.finished));
    el.classList.remove("fly");
    playing = false;
  }

  const from = (e) => {
    const box = area.getBoundingClientRect();
    play({ x: e.clientX - box.left, y: e.clientY - box.top });
  };
  el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && from(e));
  el.addEventListener("click", from);
  return play;
}

/* ---------- "Hello, I'm Manasi." ----------
   Once the photo has risen (home.css), each letter flashes through three typefaces and settles.
   Again when a mouse enters the yellow page or a finger taps it. */
function flicker(el, area) {
  const STEP = 85; // how long a letter wears each typeface
  const letters = split(el, () => [5, 1, 3]);
  let busy = 0;
  const play = (wait = 0) => {
    if (performance.now() < busy) return;
    busy = performance.now() + wait + letters.length * 45 + 3 * STEP;
    letters.forEach(({ plain, others }, n) => {
      const delay = wait + ((n * 7) % letters.length) * 45; // a scattered order, the same every time
      plain.animate({ opacity: [0, 0] }, { duration: 3 * STEP, delay, fill: wait ? "backwards" : "none" });
      others.forEach((b, k) => b.animate({ opacity: [1, 1] }, { duration: STEP, delay: delay + ((k + n) % 3) * STEP }));
    });
  };
  const waiting = el.getAnimations()[0]; // home.css hides the words until the photo is up
  if (waiting) play(waiting.effect.getComputedTiming().endTime - waiting.currentTime);
  area.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && play());
  area.addEventListener("click", () => play());
}

if (!still) {
  flicker($(".hey"), $(".who"));
  /* the letters are measured, so wait for the typefaces (but never longer than 2.5s) */
  const tag = $("#tag");
  tag.style.opacity = "0";
  const fonts = ["600 80px 'Literata'", "italic 400 80px 'Literata'", "300 80px 'Literata'", "800 80px 'Bricolage Grotesque'", "80px 'DM Mono'"];
  Promise.race([
    Promise.allSettled(fonts.map((f) => document.fonts.load(f))),
    new Promise((done) => setTimeout(done, 2500)),
  ]).then(() => {
    loosen($("#bye"), $(".end"));
    loosen(tag, $(".hero"))();
    tag.style.opacity = "";
  });
}
