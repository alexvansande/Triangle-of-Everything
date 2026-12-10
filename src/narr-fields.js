// =============================================================
// The thermometer's fields (short-10-thermometer, the take of 2026-12-10)
// =============================================================
// The author, 2026-12-10: every force is a field of little circles filling the bottom half of the frame. The
// electromagnetic field runs free; the strong and the weak are thick like molasses, and heat thins them; the Higgs is
// frozen, and a hard hit leaves a dent in it. Two waves colliding throw up a droplet and leave a hole: the electron
// and the anti-electron.
// After the storyboard (the author's notes in the take, video/sources/2026-12-10/NOTES.md): ONE set of circles, the
// same ones all through. "Instead of having them animate, we just make attraction points … and we just let the balls
// go to the new place": a scene only says where each circle should be (its target, and its colour, size and glow);
// the circles are pulled there by a spring each, a little out of step with each other, so the ocean's own circles come
// together into the square, the square into the person, and so on. Ice is the real crystal, hexagons with the middle
// missing (which is why it takes more room than the water); the fire's bottom is nearly solid, its middle shakes, its
// centre flows up, glowing, and fades to grey; the electron and the hole have no ring round them.
// A scene is a function of its own time, so a still can be drawn alone (`drawField`, the storyboard page); the video
// (`createFields`) steps the springs from the last cue, so a frame depends on the time it shows and a few seconds
// before it. All in a 720 × 1280 frame.

const TAU = Math.PI * 2, SP = 28, COLS = 30, ROWS = 29, N = COLS * ROWS, R0 = SP * 0.36;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * clamp(u);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const gauss = (d, s) => Math.exp(-d * d / (2 * s * s));
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// an option that changes over a scene's time: a number, or [from, to, seconds]
const val = (v, t, d) => v == null ? d : Array.isArray(v) ? lerp(v[0], v[1], ease(t / (v[2] || 1.5))) : v;
const WATER = [111, 182, 255], ICE = [200, 228, 255], WARM = [255, 170, 90], GOLD = [255, 214, 102], ANTI = [255, 120, 200],
  EM = [70, 130, 255], WEAK = [255, 200, 40], STRONG = [125, 255, 176], HIGGS = [205, 195, 235], GREY = [130, 135, 150];

function dot(ctx, x, y, r, rgb, a = 1, glow = 0) {
  if (a <= 0.01) return;
  const c = `${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0}`;
  if (glow > 0.02) { ctx.fillStyle = `rgba(${c},${0.13 * glow * a})`; ctx.beginPath(); ctx.arc(x, y, r * 2.7, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = `rgba(${c},${(0.26 + 0.3 * Math.min(1, glow)) * a})`; ctx.fill();
  ctx.strokeStyle = `rgba(${c},${0.9 * a})`; ctx.lineWidth = 1.5; ctx.stroke();
}
const label = (ctx, text, x, y, rgb, align = "left", a = 1) => { ctx.font = "600 30px Inter, sans-serif"; ctx.textAlign = align; ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillText(text, x, y); };

// the circles' own places: a field from y0 down. `surf(x)` lifts the surface (less with depth), `mod(p, x, y, i, j)`
// changes a circle (p: x, y, a alpha, g glow, l how strongly it is linked, rgb, r, gr its grain, snap: jump there)
function layer(o) {
  const P = new Array(N);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const x = (i - 1 + (j % 2) * 0.5) * SP + (o.ox || 0), y = o.y0 + SP * 0.5 + j * SP * 0.866 + (o.oy || 0), f = Math.exp(-j / (o.depth || 9));
    const p = { x: x + (o.sway ? o.sway(x) * f : 0), y: y + (o.surf ? o.surf(x) * f : 0), a: o.alpha ?? 1, g: o.glow || 0, l: 1, rgb: o.rgb, r: o.r || R0, f, gr: 0 };
    if (o.mod) o.mod(p, x, y, i, j);
    P[j * COLS + i] = p;
  }
  return P;
}
// which circles are neighbours on the grid (the links of a thing that holds together)
const GRID_PAIRS = (() => { const L = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const n = j * COLS + i;
  if (i + 1 < COLS) L.push([n, n + 1]);
  if (j + 1 < ROWS) { const k = j % 2 ? i : i - 1; if (k >= 0) L.push([n, (j + 1) * COLS + k]); if (k + 1 < COLS) L.push([n, (j + 1) * COLS + k + 1]); } } return L; })();
const near = (pts, d) => { const L = []; for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) { const dy = pts[b][1] - pts[a][1]; if (dy > d) break;
  if (Math.abs(pts[b][0] - pts[a][0]) <= d && Math.hypot(pts[b][0] - pts[a][0], dy) <= d) L.push([a, b]); } return L; };

// ---- water (waves), ice (the real crystal: hexagons with the middle missing), boiling (the top ones get away)
const swell = (t) => (x) => -22 * Math.sin(x * 0.012 - t * 1.4) - 9 * Math.sin(x * 0.027 + t * 2.1);
// honeycomb, bond 23 px: 9% more room for each circle than in the water, so the crystal stands higher
const HONEY = (() => { const b = 23.1, pts = [], bottom = 640 + SP * 0.5 + (ROWS - 1) * SP * 0.866;
  for (let v = 0; pts.length < N + 60; v++) for (let u = -40; u < 60; u++) { if ((((u - v) % 3) + 3) % 3 === 0) continue;
    const x = u * b + v * b / 2 - 10, y = bottom - v * b * 0.866; if (x > -30 && x < 760) pts.push([x, y]); }
  const top = pts.slice(0, N).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  return { pts: top, pairs: near(top, b * 1.08) }; })();
function water(t, o) {
  const ph = o.phase || "water";
  if (ph === "ice") return { P: HONEY.pts.map(([x, y], n) => ({ x: x + 1.1 * Math.sin(t * 3 + hash(n, 1) * TAU), y: y + 1.1 * Math.cos(t * 2.6 + hash(n, 2) * TAU), a: 1, g: 0, l: 1, rgb: ICE, r: R0 * 0.82, gr: 0 })),
    pairs: HONEY.pairs, link: 1, reach: 23.1 };
  const P = layer({ y0: 640, rgb: WATER, surf: swell(t), sway: (x) => 14 * Math.cos(x * 0.012 - t * 1.4),
    mod: (p, x, y, i, j) => { p.x += 6 * Math.sin(t * 0.9 + hash(i, j) * TAU) + (hash(i + 5, j) - 0.5) * 8; p.y += 6 * Math.cos(t * 1.1 + hash(j, i) * TAU);
      if (ph === "boil" && j < 5 && hash(i, j + 77) < 0.55) { const h1 = hash(i, j + 3), h2 = hash(i + 9, j), up = (t * (50 + 90 * h1) + h2 * 760) % 760;
        p.x += 26 * Math.sin(t * (1 + h1) + h2 * TAU); p.y = 650 - up; p.a = clamp(up / 40) * clamp((760 - up) / 60) * (0.55 + 0.45 * h1); p.snap = up < 30; } } });
  return { P, pairs: GRID_PAIRS, link: o.bonds ? 0.5 : 0, reach: SP };
}

// ---- the circles come together into a shape in the middle, and it gives off waves ("we are luminous beings")
const seg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, u = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)); return Math.hypot(px - ax - u * vx, py - ay - u * vy); };
const SHAPES = {
  square: (x, y) => Math.abs(x) < 165 && Math.abs(y) < 165,
  person: (x, y) => Math.hypot(x, y + 250) < 58 || (Math.abs(x) < 52 && y > -170 && y < 50) || seg(x, y, -215, -150, 215, -150) < 25
    || seg(x, y, -26, 40, -100, 275) < 27 || seg(x, y, 26, 40, 100, 275) < 27,
};
const targets = {};
function shapeTargets(name) {
  if (targets[name]) return targets[name];
  let lo = 4, hi = 30, T = [];
  const fill = (sp) => { const o = []; for (let j = -40; j <= 40; j++) for (let i = -40; i <= 40; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * sp, y = j * sp * 0.866; if (SHAPES[name](x, y)) o.push([360 + x, 590 + y]); } return o; };
  for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (fill(mid).length >= N) lo = mid; else hi = mid; }
  // a few places fewer than circles (no holes in the shape): the circles left over share a place with another
  const F = fill(hi), extra = N - F.length, at = new Set(Array.from({ length: extra }, (_, n) => Math.floor((n + 0.5) * F.length / extra)));
  F.forEach((q, n) => { T.push(q); if (at.has(n)) T.push(q); });
  return targets[name] = { T: T.slice(0, N), sp: hi };   // (in rows from the top, as the grid's own circles are)
}
function shape(t, o) {
  const { T, sp } = shapeTargets(o.shape || "square"), w = (n) => 1.2 * Math.sin(t * 2.4 + n);
  return { P: T.map(([x, y], n) => ({ x: x + w(n), y: y + 0.6 * w(n + 2), a: 1, g: 0.8, l: 0, rgb: WARM, r: sp * 0.4, gr: 0 })), pairs: [], link: 0,
    under: (ctx, a) => { for (let k = 0; k < 9; k++) { const r = (t * 95 + k * 78) % 700, al = a * 0.5 * (1 - r / 700) * clamp((r - 150) / 60);   // the light it gives off
      if (al > 0.01) { ctx.strokeStyle = `rgba(${WARM},${al})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(360, 590, r, 0, TAU); ctx.stroke(); } } } };
}

// ---- fire: the bottom third nearly solid, the middle shaking, the centre flowing up, glowing, then grey and gone
function fire(t) {
  const y0 = 850;
  return { pairs: GRID_PAIRS, link: 0.25, reach: SP, P: layer({ y0, rgb: GREY, mod: (p, x, y, i, j) => {
    const mid = gauss(x - 360, 190) * Math.exp(-j / 5), h1 = hash(i, j + 21), h2 = hash(i + 22, j), h3 = hash(i, j + 23);
    p.x += (1 + 6 * mid) * Math.sin(t * (2 + 5 * mid) + h1 * TAU); p.y += (1 + 6 * mid) * Math.cos(t * (1.7 + 5 * mid) + h2 * TAU);
    p.rgb = mix(GREY, [224, 86, 74], mid); p.g = mid * 0.7; p.l = 1 - mid; p.a = 0.75;
    if (j < 12 && Math.abs(x - 360) < 240 && h3 < 0.42) {   // the flame: some of the top ones, from all over the middle
      const ph = (t * (0.3 + 0.28 * h1) + h2) % 1;
      p.x = 360 + (hash(i + 3, j + 5) - 0.5) * 230 * (1 - ph) ** 0.9 + 18 * Math.sin(t * 5 + h1 * TAU) * ph; p.y = y0 + 10 - ph * 560;
      p.rgb = ph < 0.3 ? mix([255, 246, 214], [255, 196, 80], ph / 0.3) : ph < 0.65 ? mix([255, 196, 80], [224, 86, 74], (ph - 0.3) / 0.35) : mix([224, 86, 74], GREY, (ph - 0.65) / 0.25);
      p.r = lerp(R0, R0 * 0.55, ph); p.a = (1 - ph ** 3) * clamp(ph / 0.04); p.g = 1.4 * (1 - ph / 0.7); p.l = 0; p.snap = ph < 0.03; } } }) };
}

// ---- two waves collide (at 2.5 s): a droplet goes up, a hole of the same size goes down. No ring round either.
const DROP = (() => { const d = []; for (let n = 0; n < N; n++) { const j = Math.floor(n / COLS), i = n % COLS; d.push([Math.hypot((i - 1 + (j % 2) * 0.5) * SP - 360, j * SP * 0.866 * 1.6), n]); }
  return d.sort((a, b) => a[0] - b[0]).slice(0, 19).map(q => q[1]); })();
function pair(t, o) {
  const tc = 2.5, v = 150, d = Math.max(0, t - tc), y0 = 740;
  const A = d ? 34 * (1 - ease(d / 3)) : 64, x1 = 360 - v * (tc - t), x2 = 360 + v * (tc - t);
  const up = 190 * ease(d / 2.4), R = 56 * ease(d / 0.45), hx = 360, hy = y0 + 80 + 200 * ease(d / 2.4), spout = d ? 120 * (1 - ease(d / 0.7)) : 0;
  const surf = (x) => -A * (gauss(x - x1, 58) + gauss(x - x2, 58)) - spout * gauss(x - 360, 40) - 7 * Math.sin(x * 0.02 - t * 1.6);
  const P = layer({ y0, rgb: WATER, surf, depth: 7, mod: (p) => { const dx = p.x - hx, dy = p.y - hy, r = Math.hypot(dx, dy) || 1;
    if (R > 1 && r < R + 14) { const k = (R + 14) / r; p.x = hx + dx * k; p.y = hy + dy * k; p.rgb = mix(WATER, ANTI, 0.75 * clamp((R + 14 - r) / 30 + 0.5)); p.g = 0.7; } } });
  if (d) { const cx = 360, cy = y0 - 130 - up, u = ease(d / 1.6), rgb = mix(WATER, GOLD, u), pinch = ease(d / 0.45);
    DROP.forEach((n, k) => { const ring = k === 0 ? 0 : k < 7 ? 1 : 2, m = ring === 1 ? 6 : 12, a = ring ? (k - (ring === 1 ? 1 : 7)) * TAU / m + ring * 0.26 + t * 0.5 : 0, q = P[n];
      q.x = lerp(q.x, cx + Math.cos(a) * ring * 20, pinch); q.y = lerp(q.y, cy + Math.sin(a) * ring * 20, pinch); q.r = 8; q.rgb = rgb; q.g = 0.4 + u; }); }
  return { P, pairs: [], link: 0, over: (ctx, a) => { const u = ease(d / 1.6); if (o.labels && u > 0.6) { label(ctx, "electron", 436, y0 - 122 - up, GOLD, "left", a); label(ctx, "anti-electron", hx + 84, hy + 10, ANTI, "left", a); } } };
}

// ---- a push in the middle of a field: free, it crosses the frame; thick, it dies out near where it began
function thick(t, o) {
  const th = val(o.thick, t, 1), rgb = o.rgb || STRONG, reach = lerp(52, 2400, (1 - th) ** 2.2), w = lerp(1.1, 3.4, 1 - th), kx = lerp(0.03, 0.017, 1 - th);
  const surf = (x) => { const d = Math.abs(x - 360); return -lerp(58, 40, 1 - th) * Math.sin(kx * d - w * t) * Math.exp(-d / reach) * clamp(d / 20 + 0.6); };
  return { P: layer({ y0: 700, rgb, surf, depth: 8, mod: (p) => { p.g = 0.9 * Math.exp(-Math.abs(p.x - 360) / reach) * p.f; } }), pairs: GRID_PAIRS, link: th, reach: SP,
    over: (ctx, a) => { if (o.name) label(ctx, o.name, 360, 560, rgb, "center", a); } };
}

// ---- two fields, one screened over the other: light's runs free, the weak one is stiff; hot (u = 1) they flow as one
function drawLayer(ctx, S, a = 1) {
  ctx.lineWidth = 1.2;
  if (S.link > 0.02) for (const [m, n] of S.pairs) { const p = S.P[m], q = S.P[n], al = S.link * Math.min(p.l, q.l) * Math.min(p.a, q.a) * 0.55 * a; if (al < 0.02 || p.gr !== q.gr) continue;
    if (Math.hypot(p.x - q.x, p.y - q.y) > (S.reach || SP) * 1.7) continue;
    ctx.strokeStyle = `rgba(${p.rgb[0] | 0},${p.rgb[1] | 0},${p.rgb[2] | 0},${al})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
  for (const p of S.P) dot(ctx, p.x, p.y, p.r, p.rgb, p.a * a, p.g);
}
function electroweak(t, o) {
  const u = val(o.u, t, 0), free = (x) => -36 * Math.sin(x * 0.014 - t * 2.3), sway = (x) => 12 * Math.cos(x * 0.014 - t * 2.3);
  const weak = { pairs: GRID_PAIRS, link: 1 - u, reach: SP, P: layer({ y0: 700, rgb: WEAK, ox: lerp(SP / 2, 5, u), oy: lerp(SP * 0.29, 3, u), glow: 0.5 * u, r: lerp(SP * 0.24, R0, u),
    surf: (x) => lerp(-7 * Math.sin(x * 0.03 - t * 0.5), free(x), u), sway: (x) => u * sway(x) }) };
  return { P: layer({ y0: 700, rgb: EM, surf: free, sway, glow: 0.5 }), pairs: [], link: 0, screen: true,
    over: (ctx, a) => { ctx.globalCompositeOperation = "screen"; drawLayer(ctx, weak, a); ctx.globalCompositeOperation = "source-over";
      if (o.labels) { label(ctx, "electromagnetic", 190, 560, [120, 165, 255], "left", a * (1 - u)); label(ctx, "weak", 560, 560, WEAK, "right", a * (1 - u)); label(ctx, "electroweak", 360, 560, [255, 255, 255], "center", a * u); } } };
}

// ---- the Higgs field: frozen stiff; a hard hit (at `hit` s) leaves a dent where, for `hold` s, the circles flow
const GRAINS = Array.from({ length: 22 }, (_, n) => [hash(n, 41) * 760 - 20, 690 + hash(n, 42) * 620, (hash(n, 43) - 0.5) * 0.7]);
function higgs(t, o) {
  const melt = val(o.u, t, 0), th = o.hit ?? 1e9, d = t - th, hold = o.hold ?? 1.3;
  const D = d > 0 ? ease(d / 0.22) * (1 - ease((d - hold) / 1.6)) : 0;
  const m = (x, y) => Math.max(melt, D * gauss(Math.hypot(x - 360, y - 730), 150));
  const rough = (x) => 44 * (hash(Math.floor(x / 60), 5) - 0.5) + 16 * (hash(Math.floor(x / 24), 6) - 0.5);
  const surf = (x) => rough(x) * (1 - m(x, 700)) - m(x, 700) * 20 * Math.sin(x * 0.014 - t * 2.3) * melt + D * (130 * gauss(x - 360, 80) - 34 * gauss(Math.abs(x - 360) - 150, 36));
  const P = layer({ y0: 700, rgb: HIGGS, surf, depth: 7, mod: (p, x, y) => { const k = m(p.x, p.y), r = Math.hypot(p.x - 360, p.y - 730);
    let gr = 0, best = 1e9; GRAINS.forEach(([gx, gy], n) => { const q = Math.hypot(x - gx, y - gy); if (q < best) { best = q; gr = n; } });
    const [gx, gy, ga] = GRAINS[gr], c = Math.cos(ga * (1 - k)), sn = Math.sin(ga * (1 - k)), ox = p.x - gx, oy = p.y - gy;
    p.gr = k > 0.5 ? -1 : gr; p.x = gx + ox * c - oy * sn; p.y = gy + ox * sn + oy * c + (D > 0 ? k * 9 * Math.sin(0.06 * r - 9 * d) : 0);
    p.l = 1 - k; p.rgb = mix(HIGGS, GOLD, k); p.g = k; } });
  return { P, pairs: GRID_PAIRS, link: 1, reach: SP, over: (ctx, a) => {
    if (d > -0.5 && d <= 0) { const y = lerp(60, 690, (d + 0.5) / 0.5); for (let k = 0; k < 6; k++) dot(ctx, 360, y - k * 26, 8 - k, [255, 255, 255], (1 - k / 6) * a, 1.5); }
    if (D > 0.05 && o.labels) label(ctx, "Higgs boson", 360, 520, GOLD, "center", a * D); } };
}

const SCENES = { water, shape, fire, pair, thick, electroweak, higgs };
/** One frame of a scene at t seconds of its own time, with every circle at its place (a still: no springs). */
export function drawField(ctx, w, h, scene, t, o = {}) {
  ctx.save(); ctx.scale(w / 720, w / 720);
  const S = SCENES[scene](t, o);
  S.under?.(ctx, 1); if (S.screen) ctx.globalCompositeOperation = "screen"; drawLayer(ctx, S); ctx.globalCompositeOperation = "source-over"; S.over?.(ctx, 1);
  ctx.restore();
}

/** The video's circles: `draw(ctx, w, h, t, cues)`, cues [{ time, scene, o }] in order. Each circle is pulled to the
 *  place the scene of the moment gives it, so a change of scene is the circles travelling. */
export function createFields() {
  let S = null;
  const DT = 1 / 30, at = (c, t) => SCENES[c.scene](t - c.time + (c.o.t0 || 0), c.o);
  const set = (T) => T.P.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0, r: p.r, a: p.a, g: p.g, l: p.l, rgb: [...p.rgb], gr: p.gr }));
  function step(T, dt) {
    for (let n = 0; n < N; n++) { const q = S.Q[n], p = T.P[n], k = 26 * (0.55 + 0.9 * hash(n, 9)), c = 2 * Math.sqrt(k) * 0.8;
      if (p.snap) { q.x = p.x; q.y = p.y; q.vx = q.vy = 0; } else { q.vx += (k * (p.x - q.x) - c * q.vx) * dt; q.vy += (k * (p.y - q.y) - c * q.vy) * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      const u = Math.min(1, dt * 5); q.r += (p.r - q.r) * u; q.a += (p.a - q.a) * (p.snap ? 1 : u); q.g += (p.g - q.g) * u; q.l += (p.l - q.l) * u; q.gr = p.gr;
      for (let i = 0; i < 3; i++) q.rgb[i] += (p.rgb[i] - q.rgb[i]) * u; }
  }
  return { draw(ctx, w, h, t, cues) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    let k = -1; for (let i = 0; i < cues.length; i++) if (cues[i].time <= t) k = i;
    if (k < 0 || !cues[k].scene) { S = null; return false; }
    const c = cues[k];
    if (!S || S.k !== k || t < S.t || t - S.t > 1) {   // a seek: from the scene before (settled), or a few seconds back
      const prev = k > 0 && cues[k - 1].scene ? cues[k - 1] : null, from = Math.max(c.time, t - 6);
      S = { k, t: from, Q: set(prev && from === c.time ? at(prev, c.time) : at(c, from)) };
    }
    let T = at(c, t);
    while (S.t < t - 1e-6) { const dt = Math.min(DT, t - S.t); S.t += dt; step(S.t >= t - 1e-6 ? T : at(c, S.t), dt); }
    const u = ease((t - c.time) / 0.8);   // the scene's own extras (rings, names, the second field) come in with it
    ctx.save(); ctx.scale(w / 720, w / 720);
    T.under?.(ctx, u); if (T.screen) ctx.globalCompositeOperation = "screen";
    drawLayer(ctx, { P: S.Q, pairs: T.pairs, link: T.link, reach: T.reach }); ctx.globalCompositeOperation = "source-over"; T.over?.(ctx, u);
    ctx.restore(); return true;
  } };
}
