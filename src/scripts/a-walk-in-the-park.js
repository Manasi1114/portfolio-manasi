// A Walk in the Park: the guidebook beside the words, drawn with WebGL. Its pages turn as the reader scrolls;
// a click on the right or left page goes on or back. With reduced motion the pages change without turning.
(() => {
  // the pages the book shows for each part of the story: [left, right, page number]
  const SPREADS = [['front', '', 0], ['p14', 'p15', 14], ['p92', 'p93', 92], ['p18', 'p19', 18], ['p26', 'p27', 26], ['p50', 'p51', 50], ['p52', 'p53', 52], ['p76', 'p77', 76], ['p78', 'p79', 78], ['p58', 'p59', 58], ['p86', 'p87', 86], ['back', '', 108]];
  const DIR = '/web/a-walk-in-the-park/book/', TIME = 1150, H = 1.4; // a page is 1 wide and 1.4 tall
  const book = document.querySelector('.book'), canvas = book.querySelector('canvas'), secs = [document.querySelector('.intro'), ...document.querySelectorAll('.words section')], still = matchMedia('(prefers-reduced-motion: reduce)');
  const VERT = `#version 300 es
in vec2 a; out vec2 v; void main() { v = a; gl_Position = vec4(a, 0., 1.); }`;
  // One page rolls over a cylinder that lies at a slant and travels from the bottom corner to the spine.
  const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D tL, tR, tF, tB; uniform vec2 area; uniform vec4 line; // line: x at the bottom, x at the top, radius, progress
uniform float shift, px, lod, left, leaf, stackL, stackR, hard, right, shut; // right: how much of the right side still has paper under it; shut: 1 when the back cover is on top
const float H = 1.4, PI = 3.14159265;
float sd(vec2 q, vec2 a, vec2 b) { vec2 m = (a + b) * .5, c = abs(q - m) - (b - a) * .5; return length(max(c, 0.)) + min(max(c.x, c.y), 0.); }
float page(vec2 q) { return sd(q, vec2(0.), vec2(1., H)); }
float cov(float d) { return clamp(.5 - d / px, 0., 1.); } // soft edge, one pixel wide
float gut(float x) { return 1. - .26 * exp(-x / .028) - .10 * exp(-x / .13); } // the pages dip into the spine
vec3 tex(sampler2D t, vec2 q) { return textureLod(t, vec2(q.x, q.y / H), lod).rgb; }
void put(inout vec4 c, vec3 k, float a) { c = vec4(k * a, a) + c * (1. - a); }
void main() {
  vec2 p = vec2(v.x * area.x * .5 - shift, H * .5 - v.y * area.y * .5); // where on the book this pixel is
  vec4 c = vec4(0.);
  vec2 A = vec2(-left - stackL, 0.), B = vec2(right + stackR, H);
  // the book's shadow on the page
  float d = max(sd(p - vec2(0., .012), A + .012, B - .012), 0.);
  put(c, vec3(.10, .10, .04), .20 * exp(-d / .055) + .24 * exp(-d / .016));
  // edges of the other pages, on both sides
  float e = p.x > 0. ? p.x - 1. : -p.x - 1.; float n1 = .80 + .20 * step(.5, fract(e / .0052));
  if (right > .99 && shut < .5 && p.x > .5) put(c, vec3(.93, .92, .87) * n1, cov(sd(p, vec2(.99, .004), B - vec2(0., .004))));
  if (left > .5 && p.x < -.5) put(c, vec3(.93, .92, .87) * n1, cov(sd(p, A + vec2(0., .004), vec2(-.99, H - .004))));
  // the pages lying open
  if (left > .5) put(c, tex(tL, vec2(1. + p.x, p.y)) * mix(gut(max(-p.x, 0.)), 1., shut * (1. - leaf)), cov(sd(p, vec2(-1., 0.), vec2(0., H))));
  if (shut < .5 && p.x > -px) put(c, tex(tR, p) * mix(gut(max(p.x, 0.)), 1., hard * (1. - leaf)), cov(page(p)));
  if (leaf > .5) {
    float r = max(line.z, 1e-4), t = line.w; vec2 dir = vec2(line.y - line.x, H), n = normalize(vec2(dir.y, dir.x)); float s = dot(p - vec2(line.x, H), n);
    // shadow the roll throws ahead of itself
    if (s > 0.) { float k = smoothstep(.10, -.03, page(p - n * s)), f = .46 * exp(-max(s - r, 0.) / (r * 1.25 + .004)) * k * smoothstep(0., .05, r) * cov(sd(p, vec2(0., 0.), B)); put(c, vec3(.08, .08, .03), f); }
    float arc = asin(clamp(s / r, 0., 1.)); vec2 qf = s < 0. ? p : p + n * (r * arc - s);
    // the part of the turning page that still faces up
    float af = cov(page(qf)) * cov(s - r) * step(-px, p.x);
    put(c, tex(tF, qf) * mix(mix(gut(max(qf.x, 0.)), 1., hard), 1., t * .3) * (1. - .30 * pow(clamp(s / r, 0., 1.), 2.)), af);
    // the part that has rolled over
    vec2 qb = s < 0. ? p + n * (PI * r - 2. * s) : p + n * (r * (PI - arc) - s); float out_ = max(page(qb), 0.), on = step(sd(p, A, vec2(1. + stackR, H)), 0.); // on: over paper, not the table
    if (s < r) put(c, vec3(.08, .08, .03), .34 * exp(-out_ / (r * .55 + .010)) * smoothstep(0., .06, r) * on);
    if (s < r) put(c, vec3(.08, .08, .03), .20 * exp(-out_ / (r * .3 + .010)) * smoothstep(0., .06, r) * (1. - smoothstep(-r, r * .6, s)) * (1. - on));
    float up = s < 0. ? 1. : cos(arc), lit = mix(.74, 1., pow(up, .8)) - .17 * exp(-pow((s + r * .95) / (r * .75), 2.)) * smoothstep(0., .03, r);
    put(c, tex(tB, vec2(1. - qb.x, qb.y)) * lit * mix(1., gut(max(qb.x, 0.)), t * t * (1. - shut)), cov(page(qb)) * cov(s - r));
  }
  o = c;
}`;
  let gl, U, cache = new Map(), shown = 0, want = 0, anim = null, raf = 0;
  const names = i => i < 0 || i >= SPREADS.length ? [] : SPREADS[i].slice(0, 2).filter(Boolean);
  function start() {
    gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return false;
    const mk = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(pr, k) }); ['tL', 'tR', 'tF', 'tB'].forEach((k, i) => gl.uniform1i(U[k], i)); cache = new Map(); return true;
  }
  function load(n) { // pictures become textures only when they are about to be needed
    if (!cache.has(n)) cache.set(n, new Promise(ok => { const im = new Image(); im.onload = () => im.decode().catch(() => 0).then(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = cache.get(n); if (e) e.tex = t; ok(t); }); im.onerror = () => ok(null); im.src = DIR + n + '.webp'; }));
    return cache.get(n);
  }
  function tidy() { const keep = new Set([shown - 1, shown, shown + 1, want].flatMap(names)); keep.forEach(load); for (const [n, e] of cache) if (!keep.has(n) && e.tex && !anim) { gl.deleteTexture(e.tex); cache.delete(n); } }
  const T = n => cache.get(n)?.tex || null, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  function draw(a, b, t) { // a: the spread with the lower page number, b: the higher, t: how far the page between them has turned
    const A = SPREADS[a], B = SPREADS[b], cover = a === 0, end = b === SPREADS.length - 1, open = cover ? t : 1, w = book.clientWidth / 2, dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } gl.viewport(0, 0, cw, ch);
    const rest = t <= 0 || t >= 1, s = t >= 1 ? B : A, at = (A[2] + (B[2] - A[2]) * t) / 108, sc = 1 / (w * dpr), front = rest && s === SPREADS[0], shut = end && (!rest || t >= 1);
    bind(0, T(rest ? s[0] : A[0])); bind(1, T(rest ? front ? 'front' : s[1] : B[1])); bind(2, T(cover ? 'front' : A[1])); bind(3, T(B[0]));
    gl.uniform2f(U.area, cw * sc, ch * sc); gl.uniform1f(U.px, sc); gl.uniform1f(U.lod, Math.max(0, Math.log2(1000 * sc) - 0.35)); gl.uniform1f(U.shift, -0.5 * (1 - open) + (end ? 0.5 * slide(t) : 0));
    gl.uniform1f(U.left, rest ? +!front : +!cover); gl.uniform1f(U.leaf, +!rest); gl.uniform1f(U.hard, +cover); gl.uniform1f(U.stackL, 0.021 * at); gl.uniform1f(U.stackR, shut ? 0 : 0.004 + 0.021 * (1 - at)); gl.uniform1f(U.shut, +shut); gl.uniform1f(U.right, shut ? Math.max(0, 1 - 1.4 * t) : 1);
    const u = 1 - t; gl.uniform4f(U.line, u, u + 0.5 * u ** 1.25, (cover ? 0.13 : 0.105) * Math.sin(Math.PI * t) ** 0.75, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const slide = t => { const x = Math.min(1, Math.max(0, (t - 0.3) / 0.7)); return x * x * (3 - 2 * x); }; // the closed book drifts to the middle once its last page is up
  const ease = x => x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
  function rest() { if (shown === SPREADS.length - 1) draw(shown - 1, shown, 1); else draw(shown, shown + 1, 0); }
  function frame(now) {
    raf = 0; if (!anim) return; anim.from ??= now; const x = Math.min(1, (now - anim.from) / TIME), fw = SPREADS[anim.to][2] > SPREADS[shown][2], t = ease(x);
    if (x >= 1) { shown = anim.to; anim = null; rest(); tidy(); next(); return; }
    fw ? draw(shown, anim.to, t) : draw(anim.to, shown, 1 - t); raf = requestAnimationFrame(frame);
  }
  async function next() { // turn towards the part being read; a long jump is still a single turn
    if (anim || want === shown) return; const to = want; anim = { to }; await Promise.all([...names(shown), ...names(to)].map(load));
    if (still.matches) { shown = to; anim = null; rest(); tidy(); next(); return; } raf = requestAnimationFrame(frame);
  }
  function aim() { const y = innerHeight * (innerWidth <= 700 ? 0.72 : 0.6); let w = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < y) w = i; }); if (w !== want) { want = w; next(); } }
  const boot = async () => { if (!start()) { canvas.remove(); book.style.background = `url(${DIR}front.webp) center / contain no-repeat`; return; } aim(); shown = want; anim = null; await Promise.all(names(shown).concat('front').map(load)); rest(); tidy(); };
  const [back, on] = book.querySelectorAll('button'), go = i => secs[Math.min(secs.length - 1, Math.max(0, i))].scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
  back.onclick = () => want ? go(want - 1) : 0; on.onclick = () => go(want + 1);
  addEventListener('scroll', aim, { passive: true }); addEventListener('resize', () => { aim(); if (gl && !anim) rest(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); anim = null; }); canvas.addEventListener('webglcontextrestored', boot);
  boot();
})();
