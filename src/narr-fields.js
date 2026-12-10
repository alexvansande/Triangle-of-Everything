// =============================================================
// The thermometer's fields (short-10-thermometer, the take of 2026-12-10)
// =============================================================
// The author, 2026-12-10: every force is a field of little circles filling the bottom half of the frame. The
// electromagnetic field runs free; the strong and the weak are thick like molasses, and heat thins them; the Higgs is
// frozen, jagged like the moon, and a hard hit leaves a crater in it. Two waves colliding throw up a droplet and
// leave a hole: the electron and the anti-electron. Each scene is drawn from the time it shows alone (no state), in a
// 720 x 1280 frame. Seen in tools/thermo-storyboard.html; not wired into the video's scene yet.

const TAU = Math.PI * 2, SP = 24;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * clamp(u);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const gauss = (d, s) => Math.exp(-d * d / (2 * s * s));
const mix = (a, b, u) => a.map((v, i) => Math.round(lerp(v, b[i], u)));
const WATER = [111, 182, 255], ICE = [200, 228, 255], WARM = [255, 170, 90], GOLD = [255, 214, 102], ANTI = [255, 120, 200],
  EM = [70, 130, 255], WEAK = [255, 200, 40], STRONG = [125, 255, 176], HIGGS = [205, 195, 235];

function dot(ctx, x, y, r, rgb, a = 1, glow = 0) {
  if (a <= 0.01) return;
  if (glow > 0) { ctx.fillStyle = `rgba(${rgb},${0.13 * glow * a})`; ctx.beginPath(); ctx.arc(x, y, r * 2.7, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = `rgba(${rgb},${(0.26 + 0.3 * glow) * a})`; ctx.fill();
  ctx.strokeStyle = `rgba(${rgb},${0.9 * a})`; ctx.lineWidth = 1.5; ctx.stroke();
}
const label = (ctx, text, x, y, rgb, align = "left") => { ctx.font = "600 30px Inter, sans-serif"; ctx.textAlign = align; ctx.fillStyle = `rgb(${rgb})`; ctx.fillText(text, x, y); };

// a layer of circles from y0 down: `surf(x)` lifts the surface (less with depth), `mod(p, x, y, i, j)` changes a circle
// (p: x, y, a alpha, g glow, l link strength, rgb, r), `link`: lines between neighbours (a thing that holds together)
function layer(ctx, o) {
  const sp = o.sp || SP, rows = Math.ceil((1310 - o.y0) / (sp * 0.866)) + 1, cols = Math.ceil(760 / sp) + 2, P = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    let x = (i - 1 + (j % 2) * 0.5) * sp + (o.ox || 0), y = o.y0 + sp * 0.5 + j * sp * 0.866 + (o.oy || 0);
    const f = Math.exp(-j / (o.depth || 9));
    const p = { x: x + (o.sway ? o.sway(x) * f : 0), y: y + (o.surf ? o.surf(x) * f : 0), a: o.alpha ?? 1, g: o.glow || 0, l: 1, rgb: o.rgb, r: o.r || sp * 0.36, f };
    if (o.jag) { p.x += (hash(i, j) - 0.5) * 2 * o.jag; p.y += (hash(j + 31, i + 7) - 0.5) * 2 * o.jag; }
    if (o.mod) o.mod(p, x, y, i, j);
    P.push(p);
  }
  if (o.link > 0) {
    ctx.lineWidth = 1.2;
    const line = (p, q) => { const a = o.link * Math.min(p.l, q.l) * Math.min(p.a, q.a) * 0.55; if (a < 0.02 || p.gr !== q.gr) return;
      ctx.strokeStyle = `rgba(${p.rgb},${a})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = P[j * cols + i];
      if (i + 1 < cols) line(p, P[j * cols + i + 1]);
      if (j + 1 < rows) { const k = j % 2 ? i : i - 1; if (k >= 0) line(p, P[(j + 1) * cols + k]); if (k + 1 < cols) line(p, P[(j + 1) * cols + k + 1]); } }
  }
  for (const p of P) dot(ctx, p.x, p.y, p.r, p.rgb, p.a, p.g);
  return P;
}

// ---- water: ice (a crystal, held), liquid (waves), boiling (the top half fills with the ones that got away)
const swell = (t) => (x) => -22 * Math.sin(x * 0.012 - t * 1.4) - 9 * Math.sin(x * 0.027 + t * 2.1);
function water(ctx, t, o) {
  const ph = o.phase || "water";
  if (ph === "ice") return layer(ctx, { y0: 640, rgb: ICE, link: 1, mod: (p, x, y, i, j) => { p.x += 1.2 * Math.sin(t * 3 + hash(i, j) * TAU); p.y += 1.2 * Math.cos(t * 2.6 + hash(j, i) * TAU); } });
  layer(ctx, { y0: 640, rgb: WATER, surf: swell(t), sway: (x) => 14 * Math.cos(x * 0.012 - t * 1.4), link: o.bonds ? 1 : 0,
    mod: (p, x, y, i, j) => { p.x += 5 * Math.sin(t * 0.9 + hash(i, j) * TAU) + (hash(i + 5, j) - 0.5) * 7; p.y += 5 * Math.cos(t * 1.1 + hash(j, i) * TAU); p.l = 0.5 + 0.5 * Math.sin(t * 2 + hash(i, j + 9) * TAU); } });
  if (ph === "boil") for (let k = 0; k < 70; k++) { const h1 = hash(k, 1), h2 = hash(k, 2), h3 = hash(k, 3);
    const up = (t * (50 + 90 * h1) + h2 * 760) % 760;
    dot(ctx, h3 * 720 + 26 * Math.sin(t * (1 + h1) + h2 * TAU), 650 - up, SP * 0.36, WATER, clamp(up / 40) * (0.55 + 0.45 * h1)); }
}

// ---- the circles pack into a shape in the middle and it gives off waves ("we are luminous beings")
const seg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, u = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)); return Math.hypot(px - ax - u * vx, py - ay - u * vy); };
const SHAPES = {
  square: (x, y) => Math.abs(x) < 112 && Math.abs(y + 20) < 112,
  person: (x, y) => Math.hypot(x, y + 196) < 44 || (Math.abs(x) < 40 && y > -134 && y < 36) || seg(x, y, -168, -118, 168, -118) < 19
    || seg(x, y, -20, 30, -78, 214) < 21 || seg(x, y, 20, 30, 78, 214) < 21,
};
const targets = {};
function shapeTargets(name) {
  if (targets[name]) return targets[name];
  const T = [], sp = 19;
  for (let j = -14; j <= 14; j++) for (let i = -10; i <= 10; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * sp, y = j * sp * 0.866; if (SHAPES[name](x, y)) T.push([360 + x, 552 + y]); }
  return targets[name] = T;
}
function shape(ctx, t, o) {
  const u = ease(o.u ?? 1), T = shapeTargets(o.shape || "square"), rgb = mix(WATER, WARM, u);
  // the light it gives off: rings spreading from it
  for (let k = 0; k < 9; k++) { const r = ((t * 95 + k * 78) % 700); const a = u * 0.5 * (1 - r / 700) * clamp((r - 110) / 60);
    if (a > 0.01) { ctx.strokeStyle = `rgba(${WARM},${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(360, 552, r, 0, TAU); ctx.stroke(); } }
  const P = layer(ctx, { y0: 640, rgb: WATER, alpha: 1 - 0.8 * u, surf: swell(t) });
  T.forEach(([tx, ty], k) => { const s = P[(k * 7) % P.length]; const w = 1.4 * Math.sin(t * 2.4 + k);
    dot(ctx, lerp(s.x, tx + w, u), lerp(s.y, ty + w * 0.6, u), lerp(SP * 0.36, 7.4, u), rgb, 1, u); });
}

// ---- fire: the gas fills the frame, and its middle is hot enough to shine
function fire(ctx, t) {
  for (let k = 0; k < 260; k++) { const h1 = hash(k, 11), h2 = hash(k, 12), h3 = hash(k, 13);
    const x = (h1 * 760 + 24 * Math.sin(t * 0.5 + h3 * TAU) + t * 8 * (h2 - 0.5)) % 760 - 20, y = ((h2 * 1320 - t * (10 + 24 * h3)) % 1320 + 1320) % 1320 - 20;
    const near = gauss(Math.hypot(x - 360, (y - 760) * 0.6), 190);
    dot(ctx, x, y, SP * 0.36, mix([120, 140, 190], [224, 86, 74], near), 0.3 + 0.35 * near); }
  for (let k = 0; k < 230; k++) { const h1 = hash(k, 21), h2 = hash(k, 22), h3 = hash(k, 23);
    const ph = (t * (0.32 + 0.3 * h1) + h2) % 1, x = 360 + (h3 - 0.5) * 250 * (1 - ph) ** 0.8 + 16 * Math.sin(t * 5 + h1 * TAU) * ph, y = 930 - ph * 470;
    const c = ph < 0.35 ? mix([255, 246, 214], [255, 196, 80], ph / 0.35) : mix([255, 196, 80], [224, 86, 74], (ph - 0.35) / 0.65);
    dot(ctx, x, y, lerp(9.5, 5, ph), c, (1 - ph * ph) * clamp(ph / 0.05), 1.3 * (1 - ph)); }
}

// ---- two waves collide (at 2.5 s): a droplet goes up, a hole of the same size goes down
function pair(ctx, t, o) {
  const tc = 2.5, v = 150, d = Math.max(0, t - tc), y0 = 740;
  const A = d ? 34 : 64, x1 = 360 - v * (tc - t), x2 = 360 + v * (tc - t);
  const up = 190 * ease(d / 2.4), R = 50 * ease(d / 0.45), hx = 360, hy = y0 + 70 + 210 * ease(d / 2.4);
  const spout = d ? 120 * (1 - ease(d / 0.7)) : 0;
  const surf = (x) => -A * (gauss(x - x1, 58) + gauss(x - x2, 58)) - spout * gauss(x - 360, 40) - 7 * Math.sin(x * 0.02 - t * 1.6);
  layer(ctx, { y0, rgb: WATER, surf, depth: 7, mod: (p) => { const dx = p.x - hx, dy = p.y - hy, r = Math.hypot(dx, dy) || 1;
    if (R > 1 && r < R + 12) { const k = (R + 12) / r; p.x = hx + dx * k; p.y = hy + dy * k; p.rgb = mix(WATER, ANTI, 0.6); p.g = 0.6; } } });
  if (!d) return;
  const dx = 360, dy = y0 - 130 - up, u = ease(d / 1.6), rgb = mix(WATER, GOLD, u), pinch = ease(d / 0.45);
  for (let k = 0; k < 19; k++) { const ring = k === 0 ? 0 : k < 7 ? 1 : 2, n = ring === 1 ? 6 : 12, a = ring ? (k - (ring === 1 ? 1 : 7)) * TAU / n + ring * 0.26 + t * 0.5 : 0;
    dot(ctx, dx + Math.cos(a) * ring * 19 * pinch, dy + Math.sin(a) * ring * 19 * pinch, 7.6, rgb, pinch, 0.4 + u); }
  ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(${rgb},${0.8 * u})`; ctx.beginPath(); ctx.arc(dx, dy, 50, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(${ANTI},${0.8 * u})`; ctx.beginPath(); ctx.arc(hx, hy, R, 0, TAU); ctx.stroke();
  if (o.labels && u > 0.6) { label(ctx, "electron", dx + 66, dy + 8, GOLD); label(ctx, "anti-electron", hx + 66, hy + 8, ANTI); }
}

// ---- a push in the middle of a field: free, it crosses the frame; thick, it dies out near where it began
function thick(ctx, t, o) {
  const th = o.thick ?? 1, rgb = o.rgb || STRONG, reach = lerp(52, 2400, (1 - th) ** 2.2), w = lerp(1.1, 3.4, 1 - th), kx = lerp(0.03, 0.017, 1 - th);
  const surf = (x) => { const d = Math.abs(x - 360); return -lerp(58, 40, 1 - th) * Math.sin(kx * d - w * t) * Math.exp(-d / reach) * clamp(d / 20 + 0.6); };
  layer(ctx, { y0: 700, rgb, surf, depth: 8, link: th, mod: (p) => { p.g = 0.9 * Math.exp(-Math.abs(p.x - 360) / reach) * p.f; } });
  if (o.labels) { label(ctx, o.name || "", 360, 560, rgb, "center"); }
}

// ---- two fields, screened over each other: light's runs free, the weak one is stiff; hot (u = 1) they flow as one
function electroweak(ctx, t, o) {
  const u = ease(o.u ?? 0), free = (x) => -36 * Math.sin(x * 0.014 - t * 2.3);
  ctx.globalCompositeOperation = "screen";
  layer(ctx, { y0: 700, rgb: EM, surf: free, sway: (x) => 12 * Math.cos(x * 0.014 - t * 2.3), glow: 0.5 });
  layer(ctx, { y0: 700, rgb: WEAK, ox: lerp(SP / 2, 5, u), oy: lerp(SP * 0.29, 3, u), link: 1 - u, glow: 0.5 * u, r: lerp(SP * 0.24, SP * 0.36, u),
    surf: (x) => lerp(-7 * Math.sin(x * 0.03 - t * 0.5), free(x), u), sway: (x) => u * 12 * Math.cos(x * 0.014 - t * 2.3) });
  ctx.globalCompositeOperation = "source-over";
  if (o.labels) { if (u < 0.5) { label(ctx, "electromagnetic", 190, 560, [120, 165, 255]); label(ctx, "weak", 560, 560, WEAK, "right"); } else label(ctx, "electroweak", 360, 560, [255, 255, 255], "center"); }
}

const GRAINS = Array.from({ length: 22 }, (_, n) => [hash(n, 41) * 760 - 20, 690 + hash(n, 42) * 620, (hash(n, 43) - 0.5) * 0.7]);
// ---- the Higgs field: frozen and jagged; a hard hit (at `hit` s) leaves a crater where, for a moment, it flows
function higgs(ctx, t, o) {
  const melt = ease(o.u ?? 0), th = o.hit ?? 1e9, d = t - th;
  const D = d > 0 ? ease(d / 0.22) * (1 - ease((d - 1.3) / 1.6)) : 0;
  const m = (x, y) => Math.max(melt, D * gauss(Math.hypot(x - 360, y - 730), 150));
  const rough = (x) => 44 * (hash(Math.floor(x / 60), 5) - 0.5) + 16 * (hash(Math.floor(x / 24), 6) - 0.5);
  const surf = (x) => rough(x) * (1 - m(x, 700)) - m(x, 700) * 20 * Math.sin(x * 0.014 - t * 2.3) * melt
    + D * (130 * gauss(x - 360, 80) - 34 * gauss(Math.abs(x - 360) - 150, 36));
  layer(ctx, { y0: 700, rgb: HIGGS, surf, depth: 7, link: 1, jag: 0, mod: (p, x, y, i, j) => { const k = m(p.x, p.y), r = Math.hypot(p.x - 360, p.y - 730);
    let gr = 0, best = 1e9; GRAINS.forEach(([gx, gy], n) => { const q = Math.hypot(x - gx, y - gy); if (q < best) { best = q; gr = n; } });
    const [gx, gy, ga] = GRAINS[gr], c = Math.cos(ga * (1 - k)), sn = Math.sin(ga * (1 - k)), ox = p.x - gx, oy = p.y - gy;
    p.gr = k > 0.5 ? -1 : gr; p.x = gx + ox * c - oy * sn; p.y = gy + ox * sn + oy * c + (D > 0 ? k * 9 * Math.sin(0.06 * r - 9 * d) : 0);
    p.l = 1 - k; p.rgb = mix(HIGGS, GOLD, k); p.g = k; } });
  if (d > -0.5 && d <= 0) { const y = lerp(60, 690, (d + 0.5) / 0.5); for (let k = 0; k < 6; k++) dot(ctx, 360, y - k * 26, 8 - k, [255, 255, 255], 1 - k / 6, 1.5); }
  if (D > 0.05) { ctx.strokeStyle = `rgba(${GOLD},${0.6 * D})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(360, 730, 60 + 380 * ease(d / 1.4), Math.PI, TAU); ctx.stroke();
    if (o.labels) label(ctx, "Higgs boson", 360, 520, GOLD, "center"); }
}

const SCENES = { water, shape, fire, pair, thick, electroweak, higgs };
/** One frame of a scene (`water`, `shape`, `fire`, `pair`, `thick`, `electroweak`, `higgs`) at t seconds, in a w-wide 9:16 frame. */
export function drawField(ctx, w, h, scene, t, o = {}) {
  ctx.save(); ctx.scale(w / 720, w / 720);
  SCENES[scene](ctx, t, o);
  ctx.restore();
}
