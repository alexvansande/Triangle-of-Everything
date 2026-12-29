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

// (a 16:9 video, `globalThis.__narrWide` set by narration.js before this loads: a wider field, OI columns further left, drawn at the
// frame's height and centred between the rulers: long video 4)
const WIDE = !!globalThis.__narrWide, OI = WIDE ? 12 : 1, MX = WIDE ? 1.75 : 1, YTOP = 340, YSEE = 930;
const TAU = Math.PI * 2, SP = 28, COLS = WIDE ? 52 : 30, ROWS = 29, N = COLS * ROWS, R0 = SP * 0.36;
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

function dot(ctx, x, y, r, rgb, a = 1, glow = 0, solid = 0) {   // (solid: 0…1, the disc filled, nothing seen through it)
  if (a <= 0.01) return;
  const c = `${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0}`;
  if (glow > 0.02) { ctx.fillStyle = `rgba(${c},${0.13 * glow * a})`; ctx.beginPath(); ctx.arc(x, y, r * 2.7, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  const so = Math.min(1, solid);   // (solid over 1: the disc in its full colour, short-12's fields)
  if (solid > 0.02) { const k = solid > 1 ? lerp(0.32 + 0.5 * Math.min(1, glow), 0.92, solid - 1) : 0.32 + 0.5 * Math.min(1, glow); ctx.fillStyle = `rgba(${rgb[0] * k | 0},${rgb[1] * k | 0},${rgb[2] * k | 0},${so * a})`; ctx.fill(); }
  ctx.fillStyle = `rgba(${c},${(0.26 + 0.3 * Math.min(1, glow)) * a * (1 - so)})`; ctx.fill();
  ctx.strokeStyle = `rgba(${c},${0.9 * a})`; ctx.lineWidth = 1.5; ctx.stroke();
}
const label = (ctx, text, x, y, rgb, align = "left", a = 1, px = 30) => { ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillText(text, x, y); };

// the circles' own places: a field from y0 down. `surf(x)` lifts the surface (less with depth), `mod(p, x, y, i, j)`
// changes a circle (p: x, y, a alpha, g glow, l how strongly it is linked, rgb, r, gr its grain, snap: jump there)
function layer(o) {
  const P = new Array(N);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const x = (i - OI + (j % 2) * 0.5) * SP + (o.ox || 0), y = o.y0 + SP * 0.5 + j * SP * 0.866 + (o.oy || 0), f = Math.exp(-j / (o.depth || 9));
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

// each circle takes the place nearest to where it sits in the water, so a change of state is a short shuffle and not
// everything swapping places (the author, 2026-12-10: "everything just goes into random places. Can they just go to
// the nearest ones"). Greedy, shortest moves first; returns for each circle the index of its place.
function nearestPlaces(pts) {
  const G = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) G.push([(i - OI + (j % 2) * 0.5) * SP, 640 + SP * 0.5 + j * SP * 0.866]);
  const n = Math.min(G.length, pts.length), C = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const d = (G[a][0] - pts[b][0]) ** 2 + (G[a][1] - pts[b][1]) ** 2; if (d < 200 * 200) C.push([d, a, b]); }
  C.sort((x, y) => x[0] - y[0]);
  const of = new Array(n).fill(-1), used = new Uint8Array(n);
  for (const [, a, b] of C) if (of[a] < 0 && !used[b]) { of[a] = b; used[b] = 1; }
  const free = []; for (let b = 0; b < n; b++) if (!used[b]) free.push(b);
  for (let a = 0; a < n; a++) if (of[a] < 0) { let k = 0, best = 1e18; free.forEach((b, q) => { const d = (G[a][0] - pts[b][0]) ** 2 + (G[a][1] - pts[b][1]) ** 2; if (d < best) { best = d; k = q; } }); of[a] = free.splice(k, 1)[0]; }
  return of;
}
// ---- water (waves), ice (the real crystal: hexagons with the middle missing), boiling (the top ones get away)
const swell = (t) => (x) => -22 * Math.sin(x * 0.012 - t * 1.4) - 9 * Math.sin(x * 0.027 + t * 2.1);
// honeycomb, bond 23 px: 9% more room for each circle than in the water, so the crystal stands higher
const HONEY = (() => { const b = 23.1, pts = [], bottom = 640 + SP * 0.5 + (ROWS - 1) * SP * 0.866;
  for (let v = 0; pts.length < N + 60; v++) for (let u = -40; u < 60; u++) { if ((((u - v) % 3) + 3) % 3 === 0) continue;
    const x = u * b + v * b / 2 - 10, y = bottom - v * b * 0.866; if (x > (WIDE ? -340 : -30) && x < (WIDE ? 1090 : 760)) pts.push([x, y]); }
  const top = pts.slice(0, N).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const of = nearestPlaces(top), back = []; of.forEach((b, a) => { back[b] = a; });
  return { pts: of.map(b => top[b]), pairs: near(top, b * 1.08).map(([a, c]) => [back[a], back[c]]) }; })();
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

// ---- a fish in its water (short-12-forces-melt; the author, in the take of 2026-12-11: "the little circles forming in
// the shape of a fish"): some of the water's own circles gather into a fish, which swims, wagging its tail; the water
// gives way round it. `phase: "ice"`: the water is the crystal and the fish is stuck in it; `phase: "boil"`: the water
// leaves from the top down, the fish sinks with its level, lies on the bottom, and (after `gone` s) goes grey and is gone.
const FISH = (() => { const sp = 19, inside = (x, y) => (x / 150) ** 2 + (y / 70) ** 2 < 1 || (x < -118 && x > -222 && Math.abs(y) < 8 + (-118 - x) * 0.66) || (Math.abs(x + 5) < 46 && y < -60 && y > -96 + Math.abs(x + 5) * 0.75);
  const pts = []; for (let j = -8; j <= 8; j++) for (let i = -14; i <= 10; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * sp, y = j * sp * 0.866; if (inside(x, y) && Math.hypot(x - 96, y + 16) > 15) pts.push([x, y]); }
  // each place takes the nearest circle of the water still free, so the fish is made of the water it is in
  const home = [400, 900], used = new Uint8Array(N), of = [];
  for (const [x, y] of pts) { let best = 1e18, k = 0; for (let n = 0; n < N; n++) { if (used[n]) continue; const j = Math.floor(n / COLS), i = n % COLS, d = ((i - OI + (j % 2) * 0.5) * SP - home[0] - x) ** 2 + (640 + SP * 0.5 + j * SP * 0.866 - home[1] - y) ** 2; if (d < best) { best = d; k = n; } } used[k] = 1; of.push(k); }
  return { pts, of, home, is: used }; })();
const FISH_RGB = [255, 160, 84];
function fish(t, o, T = t) {
  const ph = o.phase || "water", formed = ph === "water" ? ease((t - (o.form ?? 0)) / 1.8) : 1, gone = ph === "boil" ? ease((t - (o.gone ?? 4.6)) / 1.6) : 0;
  const level = 0;   // the water's top, going down
  const swim = ph === "water" ? 1 : 0, cx = FISH.home[0] + swim * 70 * Math.sin(T * 0.45), cy = ph === "boil" ? FISH.home[1] + 60 * ease((t - 1.4) / 2) : FISH.home[1] + swim * 14 * Math.sin(T * 0.8);
  const lying = 0, wag = swim + (ph === "boil" ? 0.5 + 0.9 * ease((t - 1.6) / 1.2) * (1 - ease((t - (o.gone ?? 4.6) + 1.6) / 1.4)) : 0);   // out of water: it flaps, then is still
  const base = ph === "ice" ? HONEY.pts.map(([x, y], n) => ({ x: x + 1.1 * Math.sin(t * 3 + hash(n, 1) * TAU), y: y + 1.1 * Math.cos(t * 2.6 + hash(n, 2) * TAU), a: 1, g: 0, l: 1, rgb: ICE, r: R0 * 0.82, gr: 0 }))
    : layer({ y0: 640, rgb: WATER, surf: swell(T), sway: (x) => 14 * Math.cos(x * 0.012 - T * 1.4), mod: (p, x, y, i, j) => { p.x += 6 * Math.sin(T * 0.9 + hash(i, j) * TAU) + (hash(i + 5, j) - 0.5) * 8; p.y += 6 * Math.cos(T * 1.1 + hash(j, i) * TAU);
      if (ph === "boil") { const h1 = hash(i, j + 3), h2 = hash(i + 9, j), d = t - 0.3 - (y - 640) / 190 - 0.5 * h1; if (d > 0) { p.x += 30 * Math.sin(T * (1 + h1) + h2 * TAU) * clamp(d); p.y -= d * (150 + 110 * h1); p.a = clamp(1 - d / 1.5); p.g = 0.3; } } } });
  // the water gives way: out of the fish's body and tail (two ellipses)
  const push = (p, ex, ey, A, B) => { const dx = p.x - ex, dy = p.y - ey, q = Math.hypot(dx / A, dy / B); if (q < 1) { const k = 1 / Math.max(q, 0.15); p.x = ex + dx * k; p.y = ey + dy * k; } };
  base.forEach((p, n) => { if (FISH.is[n] || formed < 0.02 || gone > 0.98) return; const f = formed * (1 - gone); push(p, cx, cy, 158 * f, 80 * f); push(p, cx - 172, cy, 56 * f, 66 * f); });
  FISH.of.forEach((n, k) => { const [x, y] = FISH.pts[k], p = base[n], tail = clamp(-x / 220), w = wag * 26 * tail * tail * Math.sin(T * 5.2 + x * 0.022), flat = lerp(1, 0.55, lying);
    const fx = cx + x + (ph === "boil" ? gone * 60 * (hash(k, 8) - 0.5) : 0), fy = cy + (y + w) * flat + (ph === "boil" ? gone * gone * 330 * (0.4 + hash(k, 7)) : 0);   // gone: it falls apart
    p.x = lerp(p.x, fx, formed); p.y = lerp(p.y, fy, formed); p.r = lerp(p.r, 7.4, formed); p.a = (ph === "boil" ? 1 : p.a) * (1 - gone);
    p.rgb = mix(mix(p.rgb, ph === "ice" ? mix(FISH_RGB, ICE, 0.4) : FISH_RGB, formed), GREY, ph === "boil" ? ease((t - (o.gone ?? 4.6) + 1.2) / 1.2) : 0);
    p.g = 0.7 * formed * (ph === "ice" ? 0.3 : 1) * (1 - lying); p.l = 0; p.fast = formed > 0.9; });
  return { P: base, pairs: ph === "ice" ? HONEY.pairs : GRID_PAIRS, link: ph === "ice" ? 1 : 0, reach: ph === "ice" ? 23.1 : SP,
    over: (ctx, a, Q = base) => { const e = FISH.of.reduce((m, n, k) => { const d = Math.hypot(FISH.pts[k][0] - 96, FISH.pts[k][1] + 16); return d < m[0] ? [d, n, k] : m; }, [1e9, 0, 0]), q = Q[e[1]];   // the eye, carried by the circle next to it
      const al = a * formed * (1 - gone) * 0.95; if (al > 0.02) { const ex = q.x + 96 - FISH.pts[e[2]][0], ey = q.y - 16 - FISH.pts[e[2]][1] * lerp(1, 0.55, lying); ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(10,14,30,${al})`; ctx.beginPath(); ctx.arc(ex + 1.5, ey, 3.4, 0, TAU); ctx.fill(); }
      (o.names || []).forEach(([txt, x, y, since = 0]) => label(ctx, txt, x, y, [190, 222, 255], "center", a * ease((t - since) / 0.5), 30)); } };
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
  const TT = T.slice(0, N), of = nearestPlaces(TT);
  return targets[name] = { T: of.map(b => TT[b]), sp: hi };   // (each circle to the place nearest its own in the water)
}
function shape(t, o) {
  const { T, sp } = shapeTargets(o.shape || "square"), w = (n) => 1.2 * Math.sin(t * 2.4 + n);
  return { P: T.map(([x, y], n) => ({ x: x + w(n), y: y + 0.6 * w(n + 2), a: 1, g: 0.8, l: 0, rgb: WARM, r: sp * 0.4, gr: 0 })), pairs: [], link: 0,
    under: (ctx, a) => { for (let k = 0; k < 9; k++) { const r = (t * 95 + k * 78) % 700, al = a * 0.5 * (1 - r / 700) * clamp((r - 150) / 60);   // the light it gives off
      if (al > 0.01) { ctx.strokeStyle = `rgba(${WARM},${al})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(360, 590, r, 0, TAU); ctx.stroke(); } } } };
}

// ---- fire: the matter's own circles (the author, 2026-12-10: "fire is showing as a cascade with circles fading in
// and out. Instead take the actual matter circles and shake them until they glow then fly them then cool them down to
// gray like a smoke"). Each of the hot ones shakes harder and brighter in its place, lets go, flies up glowing, and
// slows into grey smoke that drifts out of the top. None comes back: the next scene calls them in again.
const HOT = [[255, 246, 214], [255, 196, 80], [224, 86, 74]];
function fire(t) {
  const y0 = 850, heat = ease(t / 2.2);
  return { pairs: GRID_PAIRS, link: 0.25, reach: SP, P: layer({ y0, rgb: GREY, mod: (p, x, y, i, j) => {
    const mid = gauss(x - 360, 105) * Math.exp(-j / 5), h1 = hash(i, j + 21), h2 = hash(i + 22, j), h3 = hash(i, j + 23);
    const flies = j < 12 && Math.abs(x - 360) < 150 && h3 < 0.62;   // (only the middle: one stream, a flame while it glows, smoke when dark)
    const t0 = 1.4 + 8.5 * (0.6 * h1 + 0.4 * (1 - mid)), d = t - t0;
    const h = Math.max(mid * heat, flies ? clamp(1 + d / 1.6) : 0), amp = 1 + 8 * h;
    p.x += amp * Math.sin(t * (2 + 10 * h) + h1 * TAU); p.y += amp * Math.cos(t * (1.7 + 10 * h) + h2 * TAU);
    p.rgb = h < 0.5 ? mix(GREY, HOT[2], h / 0.5) : h < 0.85 ? mix(HOT[2], HOT[1], (h - 0.5) / 0.35) : mix(HOT[1], HOT[0], (h - 0.85) / 0.15);
    p.g = 1.3 * h; p.l = 1 - h; p.a = 1; p.solid = 1;   // (the author, 2026-12-11: "At the fire scene remove the transparency of the circles")
    if (flies && d > 0) { const up = 600 * (1 - Math.exp(-d / 1.9)) + 42 * d, c = clamp(d / 3.2);   // c: how far it has cooled
      p.x = 360 + (x - 360) * lerp(1, 0.22, ease(d / 1.1)) + 14 * Math.sin(t * 2.1 + h2 * TAU + up * 0.012) * clamp(d) + 34 * c * Math.sin(h1 * TAU + d * 0.7);
      p.y = y - up; p.rgb = c < 0.3 ? mix(HOT[0], HOT[1], c / 0.3) : c < 0.6 ? mix(HOT[1], HOT[2], (c - 0.3) / 0.3) : mix(HOT[2], GREY, (c - 0.6) / 0.3);
      p.g = 1.5 * (1 - clamp(c / 0.7)); p.r = lerp(R0, R0 * 0.8, c); p.l = 0; p.a = 1; p.solid = 1; } } }) };
}

// ---- matter up the thermometer, in four stages (the author, 2026-12-10): molecules (the circles gather into atoms,
// each with its letter, in the periodic table video's colours; water like Mickey ears, hexagons of carbon; blue lines
// hold them), `atoms` (the lines break into dots that spread and fade; just atoms), `atom` (closer: the circles grow
// and fade, and inside is the classic model, a clump of dots and electrons swung round on yellow strings), `plasma`
// (the strings break and the electrons go loose). 72 atoms of 12 circles each: one is the atom, seven its nucleus,
// four its electrons, so nothing is new on screen, only the same circles.
const EL = { H: [[59, 201, 219], 11], C: [[59, 201, 219], 14], O: [[59, 201, 219], 15], Na: [[255, 107, 107], 16], Cl: [[77, 171, 247], 16] };
const HEX = (cx, cy, r = 46) => Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos(k * TAU / 6 + TAU / 12), cy + r * Math.sin(k * TAU / 6 + TAU / 12)]);
const MOL = {
  water: { atoms: [["O", 0, 0], ["H", -34, -31], ["H", 34, -31]], bonds: [[0, 1], [0, 2]] },
  co2: { atoms: [["C", 0, 0], ["O", -54, 0], ["O", 54, 0]], bonds: [[0, 1], [0, 2]] },
  o2: { atoms: [["O", -27, 0], ["O", 27, 0]], bonds: [[0, 1]] },
  salt: { atoms: [["Na", -29, 0], ["Cl", 29, 0]], bonds: [[0, 1]] },
  ring: { atoms: HEX(0, 0).map(([x, y]) => ["C", x, y]), bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
  rings: (() => { const a = HEX(-39.8, 0), b = HEX(39.8, 0), pts = [...a, b[0], b[1], b[4], b[5]];   // two hexagons sharing a side
    return { atoms: pts.map(([x, y]) => ["C", x, y]), bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 7], [7, 6], [6, 9], [9, 8], [8, 5]] }; })(),
};
const MATTER = (() => {
  const order = ["water", "rings", "co2", "water", "salt", "water", "o2", "ring", "water", "co2", "rings", "water", "co2", "water", "salt", "o2", "water", "salt", "co2", "water"];
  const mols = order.map((kind, n) => ({ kind, x: 360 + MX * (150 + (n % 4) * 150 + (hash(n, 61) - 0.5) * 50 + (Math.floor(n / 4) % 2) * 30 - 360), y: 190 + Math.floor(n / 4) * 205 + (hash(n, 62) - 0.5) * 70, rot: (hash(n, 63) - 0.5) * 1.6, ph: hash(n, 64) * TAU }));
  let atoms = [], bonds = [];
  mols.forEach((m, mi) => { const base = atoms.length; MOL[m.kind].atoms.forEach(([el, x, y]) => atoms.push({ el, mi, x, y, by: m.y + y, bx: m.x + x })); MOL[m.kind].bonds.forEach(([a, b]) => bonds.push([base + a, base + b])); });
  // in rows from the top (as the grid's circles are numbered), each atom with a free place of its own for later
  const idx = atoms.map((_, n) => n).sort((a, b) => atoms[a].by - atoms[b].by), rank = [];
  for (let r = 0; r < idx.length; r += 8) idx.slice(r, r + 8).sort((a, b) => atoms[a].bx - atoms[b].bx).forEach((a, c) => { rank[a] = r + c; atoms[a].gx = 360 + MX * (50 + c * 89 + (hash(a, 65) - 0.5) * 44 + ((r / 8) % 2) * 30 - 360); atoms[a].gy = 120 + (r / 8) * 128 + (hash(a, 66) - 0.5) * 60; });
  return { mols, atoms, bonds, rank, slot: rank.map((_, n) => rank.indexOf(n)) };   // slot[k]: the atom the k-th dozen of circles makes
})();
const PXW = WIDE ? 1500 : 840, PXO = WIDE ? 390 : 60, ZC = [360, 610], ORB = [[128, 46, 0.3, 0], [128, 46, 1.35, 2.1], [128, 46, 2.4, 4.2], [74, 74, 0, 1]];   // an electron's path: a, b, tilt, phase
function matter(t, o, T = t) {
  const st = o.stage || "mol", broke = st === "mol" ? 0 : st === "atoms" ? ease(t / 2.6) : ease((t + (o.since ?? 9)) / 2.6), zu = st === "atom" ? ease(t / 2) : st === "plasma" ? 1 : 0, Z = 1 + 2.5 * zu, loose = st === "plasma" ? t : -1;
  const place = (a) => { const A = MATTER.atoms[a], m = MATTER.mols[A.mi], th = m.rot + 0.3 * Math.sin(T * 0.4 + m.ph), c = Math.cos(th), sn = Math.sin(th);
    const mx = m.x + 12 * Math.sin(T * 0.3 + m.ph) + A.x * c - A.y * sn, my = m.y + 10 * Math.cos(T * 0.27 + m.ph * 1.7) + A.x * sn + A.y * c;
    const gx = A.gx + 16 * Math.sin(T * 0.33 + a), gy = A.gy + 16 * Math.cos(T * 0.29 + a * 1.3);
    const x = lerp(mx, gx, broke), y = lerp(my, gy, broke); return [ZC[0] + (x - ZC[0]) * Z, ZC[1] + (y - ZC[1]) * Z, mx, my]; };
  const pos = MATTER.atoms.map((_, a) => place(a)), P = new Array(N);
  for (let n = 0; n < N; n++) { const k = Math.floor(n / 12), role = n % 12;
    if (k >= 72) { P[n] = { x: pos[MATTER.slot[71]][0], y: pos[MATTER.slot[71]][1], a: 0, g: 0, l: 0, rgb: WATER, r: 3, gr: 0 }; continue; }
    const a = MATTER.slot[k], [x, y] = pos[a], [rgb, r0] = EL[MATTER.atoms[a].el];
    if (role === 0) P[n] = { x, y, a: lerp(1, 0.1, zu), g: 0.12 * (1 - zu), l: 0, rgb, r: lerp(r0, r0 * 6, zu), gr: 0 };
    else if (role < 8) { const q = role - 1, ang = q * TAU / 6 + a, d = q ? 15 * zu : 0;   // the nucleus: one in the middle, six round it
      P[n] = { x: x + d * Math.cos(ang), y: y + d * Math.sin(ang), a: zu, g: 0.3, l: 0, rgb: q % 2 ? [255, 120, 110] : [205, 205, 215], r: lerp(3, 9, zu), gr: 0, fast: zu > 0.5 }; }
    else { const [ea, eb, tilt, ph0] = ORB[role - 8], w = (role === 11 ? 3.4 : 2.3) * (a % 2 ? 1 : -1), ph = w * T + ph0 + a, ex = ea * Math.cos(ph), ey = eb * Math.sin(ph), c = Math.cos(tilt + a), sn = Math.sin(tilt + a);
      let px = x + (ex * c - ey * sn) * zu, py = y + (ex * sn + ey * c) * zu, snap = false;
      if (loose > 0) { const h1 = hash(n, 71), v = 110 + 150 * hash(n, 72), fx = px + Math.cos(h1 * TAU) * v * loose * ease(loose / 0.8), fy = py + Math.sin(h1 * TAU) * v * loose * ease(loose / 0.8);
        px = ((fx + PXO) % PXW + PXW) % PXW - PXO; py = ((fy + 60) % 1400 + 1400) % 1400 - 60; snap = Math.abs(px - fx) > 1 || Math.abs(py - fy) > 1 ? "wrap" : false; }
      P[n] = { x: px, y: py, a: zu, g: 0.9, l: 0, rgb: [143, 220, 255], r: lerp(2, 7, zu), gr: 0, fast: zu > 0.5, wrap: snap === "wrap" }; }
  }
  const body = (a) => MATTER.rank[a] * 12, BLUE = "111,182,255", YEL = "255,214,102";
  return { P, pairs: [], link: 0,
    under: (ctx, al, Q = P) => {
      // the lines that hold the molecules; broken, each turns into dots that spread and fade
      const tb = st === "atoms" ? t : st === "atom" ? t + (o.since ?? 9) : 99;   // since the lines broke (`since`: how long before this stage)
      const la = st === "mol" ? al : 1 - ease(tb / 0.3), da = clamp(1 - tb / 1.5) * clamp(tb / 0.15);
      ctx.lineCap = "round";
      for (let b = 0; b < MATTER.bonds.length; b++) { const [i, j] = MATTER.bonds[b], p = Q[body(i)], q = Q[body(j)];
        if (la > 0.01) { ctx.strokeStyle = `rgba(${BLUE},${0.9 * la})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        if (da > 0.01) for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9, h1 = hash(b, k + 80), h2 = hash(b + 7, k + 81), x0 = lerp(pos[i][2], pos[j][2], u), y0 = lerp(pos[i][3], pos[j][3], u), v = (25 + 70 * h2) * tb;
          dot(ctx, x0 + Math.cos(h1 * TAU) * v, y0 + Math.sin(h1 * TAU) * v, 2.6, [111, 182, 255], da, 1); } }
      // each electron's orbit, a yellow ring round the nucleus (the author, 2026-12-10: "instead of the lines being a
      // straight line from the center to the electron, make it a yellow circle of its orbit"); at plasma the rings
      // break into dots that spread and fade
      const sa = st === "atom" ? zu : st === "plasma" ? 1 - ease(t / 0.35) : 0, sd = st === "plasma" ? clamp(1 - t / 1.3) * clamp(t / 0.12) : 0;
      if (sa > 0.01 || sd > 0.01) for (let k = 0; k < 72; k++) { const c = Q[k * 12 + 1], a = MATTER.slot[k]; if (c.x < -150 - PXO + 60 || c.x > 870 + PXO - 60 || c.y < -150 || c.y > 1430) continue;
        for (let e = 8; e < 12; e++) { const [ea, eb, tilt] = ORB[e - 8], rot = tilt + a;
          if (sa > 0.01) { ctx.strokeStyle = `rgba(${YEL},${0.7 * sa})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(c.x, c.y, Math.max(1, ea * zu), Math.max(1, eb * zu), rot, 0, TAU); ctx.stroke(); }
          if (sd > 0.01) for (let d = 0; d < 14; d++) { const ph = d * TAU / 14, h1 = hash(k * 12 + e, d + 90), v = (15 + 55 * hash(k + d, e + 91)) * t, ex = ea * Math.cos(ph), ey = eb * Math.sin(ph);
            dot(ctx, c.x + ex * Math.cos(rot) - ey * Math.sin(rot) + Math.cos(h1 * TAU) * v, c.y + ex * Math.sin(rot) + ey * Math.cos(rot) + Math.sin(h1 * TAU) * v, 2.2, [255, 214, 102], sd, 1); } } }
    },
    over: (ctx, al, Q = P) => { ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let a = 0; a < 72; a++) { const q = Q[body(a)], el = MATTER.atoms[a].el, r0 = EL[el][1]; if (q.y < -40 || q.y > 1320) continue;
        ctx.font = `700 ${Math.round(r0 * 1.15)}px Inter, sans-serif`; ctx.fillStyle = `rgba(255,255,255,${0.95 * al * lerp(1, 0.7, zu)})`; ctx.fillText(el, q.x, q.y + 1 - 44 * zu); }
      ctx.textBaseline = "alphabetic"; } };
}

// ---- two waves collide (at 2.5 s): a droplet goes up, a hole of the same size goes down. No ring round either.
const PX = 470;   // (right of the line and its names, now that the ruler stands further in)
const DROP = (() => { const d = []; for (let n = 0; n < N; n++) { const j = Math.floor(n / COLS), i = n % COLS; d.push([Math.hypot((i - OI + (j % 2) * 0.5) * SP - PX, j * SP * 0.866 * 1.6), n]); }
  return d.sort((a, b) => a[0] - b[0]).slice(0, 19).map(q => q[1]); })();
// (the two waves tall and narrow: the author, 2026-12-10, "so it's more dramatic")
function pair(t, o) {
  const tc = 2.5, v = 150, d = Math.max(0, t - tc), y0 = 740;
  const A = d ? 50 * (1 - ease(d / 3)) : 118, x1 = PX - v * (tc - t), x2 = PX + v * (tc - t);
  const up = 190 * ease(d / 2.4), R = 56 * ease(d / 0.45), hx = PX, hy = y0 + 80 + 60 * ease(d / 2.4), spout = d ? 120 * (1 - ease(d / 0.7)) : 0;
  const surf = (x) => -A * (gauss(x - x1, 30) + gauss(x - x2, 30)) - spout * gauss(x - PX, 40) - 7 * Math.sin(x * 0.02 - t * 1.6);
  const P = layer({ y0, rgb: WATER, surf, depth: 7, mod: (p) => { const dx = p.x - hx, dy = p.y - hy, r = Math.hypot(dx, dy) || 1;
    if (R > 1 && r < R + 14) { const k = (R + 14) / r; p.x = hx + dx * k; p.y = hy + dy * k; p.rgb = mix(WATER, ANTI, 0.75 * clamp((R + 14 - r) / 30 + 0.5)); p.g = 0.7; } } });
  if (d) { const cx = PX, cy = y0 - 130 - up, u = ease(d / 1.6), rgb = mix(WATER, GOLD, u), pinch = ease(d / 0.45);
    DROP.forEach((n, k) => { const ring = k === 0 ? 0 : k < 7 ? 1 : 2, m = ring === 1 ? 6 : 12, a = ring ? (k - (ring === 1 ? 1 : 7)) * TAU / m + ring * 0.26 + t * 0.5 : 0, q = P[n];
      q.x = lerp(q.x, cx + Math.cos(a) * ring * 20, pinch); q.y = lerp(q.y, cy + Math.sin(a) * ring * 20, pinch); q.r = 8; q.rgb = rgb; q.g = 0.4 + u; }); }
  return { P, pairs: [], link: 0, over: (ctx, a) => { const u = ease(d / 1.6); if (o.labels && u > 0.6) { // (the names inside the strip between the panels, one left of its circles, one under its hole, the hole clear of the captions: the
      // author, 2026-12-18, "electron and antielectron labels are cut")
      label(ctx, "electron", PX - 66, y0 - 122 - up, GOLD, "right", a); label(ctx, "anti-electron", hx + 40, hy + 100, ANTI, "right", a); } } };
}

// ---- the electron goes to its place on the chart (the author, 2026-12-10: "make a circle around the electron made of
// circles then as you zoom in move that circle to point where the electron is on the chart"), the rest fades; then
// the proton at its own place off the line, joined to it by two lines at right angles: along one its mass, along the
// other its size ("draw it accordingly on its correct placement outside the Compton line then connect it to it with
// two lines at right angles of each other"), and the other nuclei the same way. `env`: the chart's places in this
// frame (narration.js): xL the line, yK(kelvin), pt(log r, log m).
// whole atoms and a molecule, far off the line (`atoms: <scene seconds when the first appears>`; the author, 2026-12-11:
// "since we now have mass and size, we can place a lot of other things. Here's hydrogen, here's helium, here's a single
// molecule of water")
const ATOMS = [["hydrogen atom", -8.276, -23.776, -18, 36, "right"], ["helium atom", -8.51, -23.177, -18, 6, "right"], ["water molecule", -7.86, -22.524, -18, -22, "right"]];   // (name, log r, log m, its name's place)
const NUCLEI = [["proton", -13.076, -23.777], ["helium nucleus", -12.775, -23.178], ["carbon nucleus", -12.607, -22.700], ["iron nucleus", -12.427, -22.032]];
// names in the chart's own lettering (main.js' obj-label: Inter 600, a dark edge round it), at its size on a 720 canvas
const clabel = (ctx, text, x, y, rgb, align = "left", a = 1, px = 19) => { ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = 5;
  ctx.strokeStyle = `rgba(6,6,26,${0.85 * a})`; ctx.strokeText(text, x, y); ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillText(text, x, y); };
function chart(t, o, T, env) {
  const base = pair(60, {}), P = base.P, u = ease((t - 1.1) / 2.4), ex = env ? env.xL : 140, ey = env ? env.yK(5.93e9) : 640;
  const c0 = [PX, 420], cx = lerp(c0[0], ex, u), cy = lerp(c0[1], ey, u), sp = lerp(20, 3.2, u);
  const gone = o.fade ? ease((t - (o.t0 || 0)) / 2) : 0;   // `fade`: everything here leaves over 2 s
  P.forEach((p) => { p.a = 0; p.g = 0; });
  DROP.forEach((n, k) => { const ring = k === 0 ? 0 : k < 7 ? 1 : 2, m = ring === 1 ? 6 : 12, a = ring ? (k - (ring === 1 ? 1 : 7)) * TAU / m + ring * 0.26 + T * 0.5 : 0, q = P[n];
    q.x = cx + Math.cos(a) * ring * sp; q.y = cy + Math.sin(a) * ring * sp; q.r = lerp(8, 1.6, u); q.rgb = GOLD; q.g = 1.2; q.a = 1 - gone; q.fast = u > 0.85; });
  // `names: [[name, r, m, s, drop]]`: a name hung under its own place on the chart from second s on, `drop` below it (long video 4)
  const hang = (ctx, al) => { if (!env || !o.names) return; for (const [name, r, m, s, drop, rgb = [255, 255, 255]] of o.names) { const a = al * ease((t - (o.t0 || 0) - s) / 0.35) * (1 - ease((t - (o.t0 || 0) - (o.until ?? 1e9)) / 0.5)); if (a <= 0.01) continue; const p = env.pt(r, m), X = p[0] + env.xL - env.pt(-m - 37.454, m)[0], Y = p[1], k = ease((t - (o.t0 || 0) - s) / 0.5);
    ctx.strokeStyle = `rgba(${rgb},${0.75 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, lerp(34, 13, k), 0, TAU); ctx.moveTo(X, Y + 13); ctx.lineTo(X, Y + 13 + (drop - 13) * k); ctx.stroke(); clabel(ctx, name, X + 7, Y + drop + 8, rgb, "left", a, 26); } };
  return { P, pairs: [], link: 0, over: (ctx, al, Q = P) => { hang(ctx, al); al *= 1 - gone; const q = Q[DROP[0]], R = lerp(58, 10, u), ra = al * clamp(t / 0.5);
    ctx.strokeStyle = `rgba(${GOLD},${0.9 * ra})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, TAU); ctx.stroke();
    if (u < 0.5) label(ctx, "electron", q.x + 20, q.y - R - 16, GOLD, "center", ra * (1 - u * 2));   // (over it: beside it either panel cut it)
    if (!env || !o.proton) return;
    const tp = t - (o.t0 || 0);
    [...NUCLEI, ...(o.atoms != null ? ATOMS : [])].forEach(([name, r, m, lx = 20, ly = 10, la = "left"], n) => { if (n && !o.nuclei) return; const age = n >= NUCLEI.length ? t - o.atoms - (n - NUCLEI.length) * 1.1 : n ? (o.nuclei === true ? tp : 99) - (n - 1) * 0.7 : o.nuclei ? 99 : tp; if (age <= 0) return;
      const onM = env.pt(-m - 37.454, m), at = env.pt(r, m), onR = env.pt(r, -r - 37.454), dx = env.xL - onM[0];   // (the chart's line, brought onto the ruler)
      // (a whole atom is only a dot with its name, appearing where it is: no lines to the rulers, which crossed everything
      // five decades away; `atomAt: [s, s, s]` when each appears. The author, 2026-12-18: "quite confusing")
      if (n >= NUCLEI.length) { const k = n - NUCLEI.length, ag = o.atomAt ? t - (o.t0 || 0) - o.atomAt[k] : age; if (ag <= 0) return; const pt = env.pt(r, m), dx0 = env.xL - env.pt(-m - 37.454, m)[0], aa = al * ease(ag / 0.5), X0 = pt[0] + dx0, Y0 = pt[1];
        ctx.strokeStyle = `rgba(255,255,255,${0.9 * aa * (1 - ease((ag - 0.3) / 1.2))})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X0, Y0, 10 + 34 * ease(ag / 1.2), 0, TAU); ctx.stroke();
        const [la2, lx2, ly2] = [["right", -18, 8], ["right", 4, -22], ["left", -8, -22]][k] || ["left", 18, 8];   // the three sit close: one name to the left, two above, apart
        dot(ctx, X0, Y0, 10, [255, 255, 255], aa, 1.4); clabel(ctx, name, X0 + lx2, Y0 + ly2, [255, 255, 255], la2, aa, 21); return; }
      const out = ease(age / 1.1), back = ease((age - 1.1) / 0.9), X = lerp(onM[0], at[0], out) + dx, Y = lerp(onM[1], at[1], out), rgb = n ? [190, 200, 255] : [255, 170, 120], col = `${rgb}`;
      ctx.lineCap = "round"; ctx.lineWidth = n ? 2 : 3;
      ctx.strokeStyle = `rgba(${col},${0.85 * al})`; ctx.beginPath(); ctx.moveTo(onM[0] + dx, onM[1]); ctx.lineTo(X, Y); ctx.stroke();
      if (back > 0) { ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(lerp(X, onR[0] + dx, back), lerp(Y, onR[1], back)); ctx.stroke();
        const s = 11, ux = Math.sign(onM[0] - at[0]) || -1, k1 = [(onM[0] - at[0]), (onM[1] - at[1])], k2 = [(onR[0] - at[0]), (onR[1] - at[1])], n1 = Math.hypot(...k1) || 1, n2 = Math.hypot(...k2) || 1;   // the right angle's little square
        ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${col},${0.8 * al * back})`; ctx.beginPath(); ctx.moveTo(X + k1[0] / n1 * s, Y + k1[1] / n1 * s); ctx.lineTo(X + (k1[0] / n1 + k2[0] / n2) * s, Y + (k1[1] / n1 + k2[1] / n2) * s); ctx.lineTo(X + k2[0] / n2 * s, Y + k2[1] / n2 * s); ctx.stroke();
        if (!n) { clabel(ctx, "a proton's mass", (onM[0] + dx + X) / 2 + 12, (onM[1] + Y) / 2 + (onM[1] < Y ? -12 : 26), rgb, "left", 0.95 * al * back, 18);
          clabel(ctx, "a proton's size", (onR[0] + dx + X) / 2 + 12, (onR[1] + Y) / 2 + (onR[1] < Y ? -12 : 26), rgb, "left", 0.95 * al * back, 18); } }
      dot(ctx, onM[0] + dx, onM[1], 5, rgb, al, 0.5); if (back > 0.5) dot(ctx, onR[0] + dx, onR[1], 5, rgb, al * back, 0.5);
      dot(ctx, X, Y, n ? 9 : 12, rgb, al, 1.2); if (!(o.own && (!n || n >= NUCLEI.length))) clabel(ctx, name, X + lx * 0.8, Y + ly * 0.7, rgb, la, al * out); }); } };
}

// ---- a push in the middle of a field: free, it crosses the frame; thick, it dies out near where it began
const midX = (env) => env ? (env.xL + (env.xR ?? 720)) / 2 + (env.xR ? 0 : 10) : 360;
function thick(t, o, T, env) {
  const th = val(o.thick, t, 1), rgb = o.rgb || STRONG, reach = lerp(52, 2400, (1 - th) ** 2.2), w = lerp(1.1, 3.4, 1 - th), kx = lerp(0.03, 0.017, 1 - th);
  // (the author, 2026-12-10: "except during the collision or the disturbance, the waves on any field should be moving
  // horizontally like a sine wave, not outwards/inwards": a field at rest carries a wave travelling sideways, tall and
  // quick when free, barely there when thick; `push: true` is the disturbance, spreading from the middle)
  const A = lerp(34, 4, th ** 0.6), travel = (x) => -A * Math.sin(0.014 * x - lerp(2.3, 0.5, th) * t);
  // `proton: true` (short-12-forces-melt; the author, in the take of 2026-12-11: "quarks and gluons are like little
  // color balls that sit on a hole made of the field … like honey … together in a little ball and that's what makes
  // the proton … heat it … the strong force is like liquid, doesn't make that little hole anymore. So all the little
  // quarks … just melt away"): a dent in the thick field with three quarks in it, joined by gluons; as the field thins
  // the dent closes and they drift off on its waves. `proton` may be the scene seconds at which it comes.
  const pin = o.proton == null || o.proton === false ? 0 : o.proton === true ? 1 : ease((t - o.proton) / 0.9), hold = clamp((th - 0.2) / 0.5), dent = (x) => 78 * pin * hold * gauss(x - PX, 62);
  const rest = o.push ? (x) => { const d = Math.abs(x - PX); return -lerp(58, 40, 1 - th) * Math.sin(kx * d - w * t) * Math.exp(-d / reach) * clamp(d / 20 + 0.6); } : travel;
  const surf = (x) => rest(x) * (1 - 0.8 * pin * hold * gauss(x - PX, 110)) + dent(x);
  const QK = [[255, 96, 96], [110, 230, 130], [110, 160, 255]], free = 1 - hold;
  const quark = (k) => { const a = k * TAU / 3 + T * 0.9, bx = PX + 21 * Math.cos(a), by = 714 + dent(PX) - 34 + 15 * Math.sin(a), fx = PX + (k - 1) * 150 + 40 * Math.sin(T * 0.5 + k * 2), x = lerp(bx, fx, ease(free));
    return [x, lerp(by, 714 + travel(x) - 24, ease(free))]; };
  return { P: layer({ y0: 700, rgb, surf, sway: o.push ? null : (x) => A * 0.35 * Math.cos(0.014 * x - lerp(2.3, 0.5, th) * t), depth: 8, mod: (p) => { p.g = o.push ? 0.9 * Math.exp(-Math.abs(p.x - PX) / reach) * p.f : 0.35 * (1 - th) * p.f; } }), pairs: GRID_PAIRS, link: th, reach: SP,
    over: (ctx, a) => { if (o.name) label(ctx, o.name, midX(env), 560, rgb, "center", a, 36); if (o.quarks && env) meltArrows(ctx, a, t, env);
      if (pin > 0.01) { const q = [0, 1, 2].map(quark), al = a * pin;
        ctx.lineCap = "round"; ctx.lineWidth = 3;   // the gluons: springs between the quarks while they are held; loose dots after
        for (let k = 0; k < 3; k++) { const [x0, y0] = q[k], [x1, y1] = q[(k + 1) % 3], len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
          if (hold > 0.02) { ctx.strokeStyle = `rgba(255,236,150,${0.9 * al * hold})`; ctx.beginPath(); for (let v = 0; v <= 1.001; v += 0.05) { const s = 5 * Math.sin(v * TAU * 3 + T * 6) * Math.sin(v * Math.PI); ctx[v ? "lineTo" : "moveTo"](lerp(x0, x1, v) + nx * s, lerp(y0, y1, v) + ny * s); } ctx.stroke(); }
          if (free > 0.02) for (let d = 0; d < 4; d++) { const h1 = hash(k, d + 50), gx = PX + (h1 - 0.5) * 520 + 30 * Math.sin(T * 0.7 + d + k), gy = 714 + travel(gx) - 16 - 26 * hash(k + 3, d); dot(ctx, lerp((x0 + x1) / 2, gx, ease(free)), lerp((y0 + y1) / 2, gy, ease(free)), 4.5, [255, 236, 150], al * free, 1); } }
        q.forEach(([x, y], k) => dot(ctx, x, y, 15, QK[k], al, 1.1));
        const py = 714 + dent(PX) - 96; label(ctx, "proton", PX, py, [255, 255, 255], "center", al * hold, 32); label(ctx, "quarks and gluons", PX, 590, [255, 255, 255], "center", al * ease((free - 0.6) / 0.4), 32); } } };
}
// the proton comes apart (the author, in the take of 2026-12-10: "show the proton together, and then it flows into
// quarks and gluons, and we have the arrows … arrows with semicircles. I want them to connect to the things"): the
// proton at its place off the line, and a curved arrow from it to each thing it is made of, at that thing's own place
// on the line (the periodic table video's arrows, narration-elements.js). The gluons have no mass: their arrow goes to
// where they hold the proton together, some 200 MeV.
const PARTS = [["up quark", 2.5e10], ["down quark", 5.45e10], ["gluons", 2.3e12]];
function meltArrows(ctx, al, t, env) {
  const [, r, m] = NUCLEI[0], onM = env.pt(-m - 37.454, m), at = env.pt(r, m), X = at[0] + env.xL - onM[0], Y = at[1], rgb = [255, 170, 120], col = `${rgb}`;
  const here = ease(t / 0.6), gone = ease((t - 3.4) / 1.6);
  PARTS.forEach(([name, K], n) => { const u = ease((t - 0.7 - 0.45 * n) / 1.1); if (u <= 0) return;
    const x2 = env.xL + 9, y2 = env.yK(K), mx = (X + x2) / 2, my = (Y + y2) / 2, len = Math.hypot(x2 - X, y2 - Y) || 1, bow = 0.42 * len * (y2 > Y ? 1 : -1);
    const cx = mx + (y2 - Y) / len * bow + 40, cy = my - (x2 - X) / len * bow, q = (v) => [(1 - v) ** 2 * X + 2 * (1 - v) * v * cx + v * v * x2, (1 - v) ** 2 * Y + 2 * (1 - v) * v * cy + v * v * y2];
    ctx.strokeStyle = `rgba(${col},${0.9 * al})`; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X, Y);
    for (let v = 0.02; v <= u + 1e-6; v += 0.02) ctx.lineTo(...q(v)); ctx.stroke();
    const [ex, ey] = q(u), [px, py] = q(Math.max(0, u - 0.04)), ang = Math.atan2(ey - py, ex - px), hd = 14;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - hd * Math.cos(ang - 0.45), ey - hd * Math.sin(ang - 0.45)); ctx.moveTo(ex, ey); ctx.lineTo(ex - hd * Math.cos(ang + 0.45), ey - hd * Math.sin(ang + 0.45)); ctx.stroke();
    if (n === 2 && u > 0.9) label(ctx, "gluons", x2 + 16, y2 - 14, rgb, "left", al * ease((u - 0.9) / 0.1), 26); });
  dot(ctx, X, Y, 13, rgb, al * here * (1 - 0.75 * gone), 1.3); label(ctx, "proton", X + 22, Y + 10, rgb, "left", al * here * (1 - 0.75 * gone));
}

// ---- two fields, one screened over the other: light's runs free, the weak one is stiff; hot (u = 1) they flow as one
function drawLayer(ctx, S, a = 1) {
  ctx.lineWidth = 1.2;
  if (S.link > 0.02) for (const [m, n] of S.pairs) { const p = S.P[m], q = S.P[n], al = S.link * Math.min(p.l, q.l) * Math.min(p.a, q.a) * 0.55 * a; if (al < 0.02 || p.gr !== q.gr) continue;
    if (Math.hypot(p.x - q.x, p.y - q.y) > (S.reach || SP) * 1.7) continue;
    ctx.strokeStyle = `rgba(${p.rgb[0] | 0},${p.rgb[1] | 0},${p.rgb[2] | 0},${al})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
  for (const p of S.P) dot(ctx, p.x, p.y, p.r, p.rgb, p.a * a, p.g, p.solid || 0);
}
function electroweak(t, o, T, env) {
  const u = val(o.u, t, 0), free = (x) => -36 * Math.sin(x * 0.014 - t * 2.3), sway = (x) => 12 * Math.cos(x * 0.014 - t * 2.3);
  const weak = { pairs: GRID_PAIRS, link: 1 - u, reach: SP, P: layer({ y0: 700, rgb: WEAK, ox: lerp(SP / 2, 5, u), oy: lerp(SP * 0.29, 3, u), glow: 0.5 * u, r: o.solid ? R0 : lerp(SP * 0.24, R0, u),
    surf: (x) => lerp(-7 * Math.sin(x * 0.03 - t * 0.5), free(x), u), sway: (x) => u * sway(x) }) };
  return { P: layer({ y0: 700, rgb: EM, surf: free, sway, glow: 0.5 }), pairs: [], link: 0, screen: true,
    over: (ctx, a) => { ctx.globalCompositeOperation = "screen"; drawLayer(ctx, weak, a); ctx.globalCompositeOperation = "source-over";
      if (o.labels) { // (bigger, and a sum: the author, 2026-12-10, "ELECTROMAGNETIC FORCE + WEAK FORCE and then add a = ELECTROWEAK")
        const mx = midX(env); label(ctx, "electromagnetic force", mx, 462, [120, 165, 255], "center", a, 34); label(ctx, "+ weak force", mx, 512, WEAK, "center", a, 34); label(ctx, "= electroweak", mx, 566, [255, 255, 255], "center", a * ease((u - 0.45) / 0.3), 38); } } };
}

// ---- every field at once (short-12-forces-melt; the author, in the take of 2026-12-11: "they will all connect
// together and blend in white"): light's field runs free; the weak (`w`), the strong (`s`) and gravity (`g`) are each
// a stiff layer of its own colour until its number goes from 0 to 1, when it flows with the others, circle on circle,
// and the lot whitens. `rgb: { em, weak, strong, gravity }`; `names: [[text, rgb, size, since?], …]` stacked above.
function unified(t, o, T, env) {
  const C = { em: EM, weak: WEAK, strong: STRONG, gravity: [255, 171, 64], ...(o.rgb || {}) }, W = [255, 255, 255];
  const w = val(o.w, t, 1), s = val(o.s, t, 0), g = val(o.g, t, 0), one = (w + s + g) / 3, k = lerp(1, 1.5, g);
  const free = (x) => -36 * Math.sin(x * 0.014 * k - T * 2.3 * k) / lerp(1, 1.25, g), sway = (x) => 12 * Math.cos(x * 0.014 * k - T * 2.3 * k);
  const stiff = (u, n, rgb, show = 1) => ({ pairs: GRID_PAIRS, link: (1 - u) * show, reach: SP, P: layer({ y0: 700, rgb: mix(rgb, W, 0.5 * u * one * one), alpha: show, ox: lerp(SP * [0.5, 0.25, 0.75][n], 4 - 3 * n, u), oy: lerp(SP * [0.29, 0.58, 0.14][n], 3 - 2 * n, u), glow: 0.5 * u, r: o.solid ? R0 : lerp(SP * 0.24, R0, u),
    surf: (x) => lerp(-7 * Math.sin(x * (0.03 + 0.007 * n) - T * (0.5 - 0.1 * n)), free(x), u), sway: (x) => u * sway(x) }) });
  const L = [stiff(w, 0, C.weak, o.weak === false ? 0 : 1), stiff(s, 1, C.strong, val(o.strong, t, 1)), stiff(g, 2, C.gravity, val(o.grav, t, 0))];
  return { P: layer({ y0: 700, rgb: mix(C.em, W, 0.5 * one * one), surf: free, sway, glow: 0.5 }), pairs: [], link: 0, screen: true,
    over: (ctx, a) => { ctx.globalCompositeOperation = "screen"; for (const S of L) if (S.P[0].a > 0.01) { if (o.solid) for (const p of S.P) p.solid = 2; drawLayer(ctx, S, a); } ctx.globalCompositeOperation = "source-over";
      (o.names || []).forEach(([txt, rgb, px = 34, since = 0], n) => label(ctx, txt, midX(env), 420 + n * 50, rgb, "center", a * ease((t - since) / 0.6), px)); } };
}

// ---- the Higgs field: frozen stiff; a hard hit (at `hit` s) leaves a dent where, for `hold` s, the circles flow
const GRAINS = Array.from({ length: 22 }, (_, n) => [hash(n, 41) * 760 - 20, 690 + hash(n, 42) * 620, (hash(n, 43) - 0.5) * 0.7]);
function higgs(t, o, T, env) {
  const melt = val(o.u, t, 0), th = o.hit ?? 1e9, d = t - th, hold = o.hold ?? 1.3;
  const D = d > 0 ? ease(d / 0.22) * (1 - ease((d - hold) / 1.6)) : 0;
  const m = (x, y) => Math.max(melt, D * gauss(Math.hypot(x - 360, y - 730), 150));
  const rough = (x) => 44 * (hash(Math.floor(x / 60), 5) - 0.5) + 16 * (hash(Math.floor(x / 24), 6) - 0.5);
  const surf = (x) => rough(x) * (1 - m(x, 700)) - m(x, 700) * 20 * Math.sin(x * 0.014 - t * 2.3) * melt + D * (130 * gauss(x - 360, 80) - 34 * gauss(Math.abs(x - 360) - 150, 36));
  const HG = o.rgb || HIGGS;   // (`rgb`: short-12-forces-melt, where the weak force has the lavender)
  const P = layer({ y0: 700, rgb: HG, surf, depth: 7, mod: (p, x, y) => { const k = m(p.x, p.y), r = Math.hypot(p.x - 360, p.y - 730);
    let gr = 0, best = 1e9; GRAINS.forEach(([gx, gy], n) => { const q = Math.hypot(x - gx, y - gy); if (q < best) { best = q; gr = n; } });
    const [gx, gy, ga] = GRAINS[gr], c = Math.cos(ga * (1 - k)), sn = Math.sin(ga * (1 - k)), ox = p.x - gx, oy = p.y - gy;
    p.gr = k > 0.5 ? -1 : gr; p.x = gx + ox * c - oy * sn; p.y = gy + ox * sn + oy * c + (D > 0 ? k * 9 * Math.sin(0.06 * r - 9 * d) : 0);
    p.l = 1 - k; p.rgb = mix(HG, GOLD, k); p.g = k; } });
  return { P, pairs: GRID_PAIRS, link: 1, reach: SP, over: (ctx, a) => {
    if (d > -0.5 && d <= 0) { const y = lerp(60, 690, (d + 0.5) / 0.5); for (let k = 0; k < 6; k++) dot(ctx, 360, y - k * 26, 8 - k, [255, 255, 255], (1 - k / 6) * a, 1.5); }
    if (D > 0.05 && o.labels) label(ctx, "Higgs boson", midX(env), 520, GOLD, "center", a * D * ease((t - (o.labelAfter ?? 0)) / 0.5)); } };
}

// (a scene's `solid: true`, short-12-forces-melt; the author, 2026-12-11: the fields "are all made of solid circles of
// the same size that are added as screen blends in the background": every circle a full disc of its colour, the
// layer screened over what is behind it)
const solidly = (fn) => (t, o, T, env) => { const S = fn(t, o, T, env); if (o && o.solid) { for (const p of S.P) p.solid = 2; S.screen = true; } return S; };
const SCENES = { water, fish, shape, fire, matter, pair, chart, thick: solidly(thick), electroweak, unified: solidly(unified), higgs: solidly(higgs) };
/** One frame of a scene at t seconds of its own time, with every circle at its place (a still: no springs). */
export function drawField(ctx, w, h, scene, t, o = {}) {
  ctx.save(); ctx.scale(w / 720, w / 720);
  const S = SCENES[scene](t, o, o.T ?? t, o.env);
  S.under?.(ctx, 1); if (S.screen) ctx.globalCompositeOperation = "screen"; drawLayer(ctx, S); ctx.globalCompositeOperation = "source-over"; S.over?.(ctx, 1);
  ctx.restore();
}

/** The video's circles: `draw(ctx, w, h, t, cues)`, cues [{ time, scene, o }] in order. Each circle is pulled to the
 *  place the scene of the moment gives it, so a change of scene is the circles travelling. */
export function createFields() {
  let S = null;
  let ENV = null;
  const DT = 1 / 30, at = (c, t) => SCENES[c.scene](t - c.time + (c.o.t0 || 0), c.o, t, ENV);
  const set = (T) => T.P.map(p => ({ x: p.x, y: p.y, vx: 0, vy: 0, r: p.r, a: p.a, g: p.g, l: p.l, solid: p.solid || 0, rgb: [...p.rgb], gr: p.gr }));
  function step(T, dt) {
    for (let n = 0; n < N; n++) { const q = S.Q[n], p = T.P[n], k = (p.fast ? 420 : 26) * (0.55 + 0.9 * hash(n, 9)), c = 2 * Math.sqrt(k) * (p.fast ? 1 : 0.8);
      if (p.snap || (p.wrap && Math.hypot(p.x - q.x, p.y - q.y) > 400)) { q.x = p.x; q.y = p.y; q.vx = q.vy = 0; } else { q.vx += (k * (p.x - q.x) - c * q.vx) * dt; q.vy += (k * (p.y - q.y) - c * q.vy) * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      const u = Math.min(1, dt * 5); q.r += (p.r - q.r) * u; q.a += (p.a - q.a) * (p.snap ? 1 : u); q.g += (p.g - q.g) * u; q.l += (p.l - q.l) * u; q.solid += ((p.solid || 0) - q.solid) * u; q.gr = p.gr;
      for (let i = 0; i < 3; i++) q.rgb[i] += (p.rgb[i] - q.rgb[i]) * u; }
  }
  return { draw(ctx, w, h, t, cues, env) {
    // the frame of the pictures (720 wide, theirs) in the canvas: a tall video's is the canvas; a wide one's is as tall as the canvas,
    // from YTOP down, its middle between the rulers; `env` is handed over in it
    let sf = w / 720, ox = 0, oy = 0;
    if (WIDE && env) { const k = w / 720; sf = h / YSEE; ox = (env.xL + (env.xR ?? 720)) / 2 * k - 360 * sf; oy = -YTOP * sf; const X = (x) => (x * k - ox) / sf, Y = (y) => (y * k - oy) / sf, e0 = env;
      env = { ...e0, xL: X(e0.xL), xR: X(e0.xR ?? 720), yK: (K) => Y(e0.yK(K)), pt: (r, m) => { const [x, y] = e0.pt(r, m); return [X(x), Y(y)]; } }; }
    ENV = env;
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
    // the scene's own extras (rings, names, the second field) come in with it; not again when the scene only changes its options
    const u = k > 0 && cues[k - 1].scene === c.scene ? 1 : ease((t - c.time) / 0.8);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(sf, sf);
    T.under?.(ctx, u, S.Q); if (T.screen) ctx.globalCompositeOperation = "screen";
    drawLayer(ctx, { P: S.Q, pairs: T.pairs, link: T.link, reach: T.reach }); ctx.globalCompositeOperation = "source-over"; T.over?.(ctx, u, S.Q);
    ctx.restore(); return true;
  } };
}
