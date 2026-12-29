// The fields, and what comes out of them, as a simulation (the author, 2026-12-23: "a black background, and we have a
// large grid of ripples … like water, and it's dropping rain. It's 3D, but it's a grid … a strong line, 2 thin lines,
// strong line … a red, a green, and a blue line. In the beginning they will all ripple together … then the ripples each
// will act differently and will go on different speeds … I prefer to simulate instead of animating … zoom in into one of
// those crests … each of those ripples we will just simplify as a little particle … one of those pools made of balls, but
// it's only one ball deep … the red, green, and blue will clump together … maybe with the ripples in space-time … we
// never faded the fields, they're just under the little balls").
//
// Two simulations run together from the first `fs3` cue, in steps of 1/60 s, so the picture is a function of t alone (a
// jump back starts them again):
//   the sheet: three fields on one level, each a wave equation  u_tt = c²∇²u − g²u − 2b u_t + ν∇²u_t + forces.  `own` 0:
//     the same equation and the same rain for all three, and they pull each other into step, so their red, green and blue
//     lines lie together as white; 1: each has its own speed, stiffness and thickness, and its own rain.
//   the balls: soft discs in the plane of the sheet that push each other away on touching, jostled by the heat. The strong
//     force is a pull of constant strength between three (as it is between quarks), and what is bound presses a hollow
//     into the sheet; nuclei, atoms (electrons that settle into a ring) and molecules are made by forces too.
// Lengths are the frame's own: the camera draws back with the expansion, so the grid (a ruler) shrinks (`gz`, in powers
// of three), and so does everything that keeps its size (the diameters q, p, e, l), while the spaces between them stay.
//   fs3: { on, own, ab (the colours a hair apart), rain, hero, gz, pool, q, p, solid, e, l, heat, dur } and the moments pool (balls on the crests), crowd (all the others), trio, nuc, atom, free, mol: 1; `knock` two atoms that will bind bounce apart, `bind` what draws them is seen
//   (the author, 2026-12-23, on the first draft: "The animation at this point is very chaotic. Check 'Dance of forces' …
//   I like how they have arrows that bring together and push elements apart … The balls should not go up and down so much,
//   make the whole field more flat … instead of the bobbing animation just fade it as if it was the thing moving
//   underneath the layer, as if we were fading out the sheet covering it"): `flat` how tall the waves are drawn, `gain`
//   the sheet's own light, `strong`, `push`, `em` the arrows (as in src/squeeze-sim.js: yellow pull, blue push, purple attract).
//   fcam3: { x, y, d, yaw, pitch, dur }     flabel3: { of: "hero" | "helium" | "neutron", txt, sub, side } | null
import { VW } from "./narr-frame.js";
import * as THREE from "./vendor/three/three.module.min.js";
import { makeParticles } from "./narr-chart3d-look.js";
import { pathOf } from "./narr-chart3d.js";
import { tracks } from "./narr-chart3d-theater.js";
import { makeGas } from "./narr-gas.js";
import { makeSea, CYAN, DEEP } from "./narr-electron-sea.js";

const L = 48, N = 320, DX = L / N, DT = 1 / 60, TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const LIN = (rgb) => rgb.map(c => (c / 255) ** 2.2);
const QRGB = [[255, 58, 54], [48, 226, 88], [64, 116, 255]].map(LIN), PRO = LIN([255, 150, 90]), NEU = LIN([150, 175, 255]), WHITE = [1, 1, 1];
// c speed, g stiffness (a field with it keeps its ripples in trains), b how soon they die, n thickness
const SAME = { c: 3.1, g: 0.5, b: 0.34, n: 0.02 }, OWN = [{ c: 4.4, g: 0.3, b: 0.26, n: 0.006 }, { c: 1.5, g: 0.5, b: 0.3, n: 0.05 }, { c: 3.2, g: 3.4, b: 0.22, n: 0.01 }];
const CW = 1.25;   // the grid's cells, as wide as what sits in them is apart: one to each proton, later to each atom
const A0 = 0.56, BOX = [-10.5, 10.5, -7, 23];   // the balls' spacing, and where they are

export function makeFieldSim(cues) {
  const T = tracks(cues, "fs3"); if (!T.any) return null;
  const T0 = Math.min(...cues.filter(c => c.fs3).map(c => c.time)), when = (k) => cues.find(c => c.fs3?.[k])?.time ?? 1e9;
  const TS = when("crowd"), TP = when("pool"), TT = when("trio"), TN = when("nuc"), TA = when("atom"), TF = when("free"), TM = when("mol"), TH = when("hero"), TK = when("knock");
  const heroAt = (t) => { const s = Math.max(0, 2.9 - (t - TH)); return [-0.42 * s * s * 0.9, 0.30 * s * s * 0.9]; };   // the one crest that is followed: it slows, and stands at the middle
  let S = null;

  function fresh() {
    const s = { k: 0, u: [0, 1, 2].map(() => new Float32Array(N * N)), v: [0, 1, 2].map(() => new Float32Array(N * N)), pu: [0, 1, 2].map(() => new Float32Array(N * N)), w: new Float32Array(N * N), B: [], G: [], blocks: [], pairs: [], done: {} };
    let i = 0; for (let row = 0; ; row++) { const y = BOX[2] + row * A0 * 0.866; if (y > BOX[3]) break;
      for (let x = BOX[0] + (row & 1) * A0 / 2; x <= BOX[1]; x += A0) { const h = hash(i, 1), kind = h < 0.64 ? "q" : h < 0.83 ? "e" : "l"; s.B.push({ id: i, kind, f: i % 3, x: x + 0.04 * (hash(i, 2) - 0.5), y: y + 0.04 * (hash(i, 3) - 0.5), vx: 0, vy: 0, px: x, py: y, a: 0, born: 1e9, g: null, nuc: null, d: 0 }); i++; } }
    let b = s.B[0]; for (const o of s.B) if (Math.hypot(o.x, o.y) < Math.hypot(b.x, b.y)) b = o; b.x = b.y = b.px = b.py = 0; b.kind = "q"; b.f = 0; s.hero = b;
    let c = 0; for (const o of s.B) if (o.kind === "q" && o !== b) o.f = (c += 1 + (hash(o.id, 4) > 0.8 ? 1 : 0)) % 3;
    return s; }

  // ---- the sheet
  const IX = (x) => ((x + L / 2) / DX % N + N) % N;
  const stamp = (a, x, y, R, fn) => { const fx = IX(x), fy = IX(y), i0 = Math.round(fx), j0 = Math.round(fy), n = Math.ceil(R / DX); for (let j = -n; j <= n; j++) { const jj = ((j0 + j) % N + N) % N * N, dy = (j0 + j - fy) * DX; for (let i = -n; i <= n; i++) a[jj + ((i0 + i) % N + N) % N] += fn((i0 + i - fx) * DX, dy); } };
  const sample = (a, x, y) => { const fx = IX(x), fy = IX(y), i = Math.floor(fx) % N, j = Math.floor(fy) % N, p = fx - Math.floor(fx), q = fy - Math.floor(fy), i1 = (i + 1) % N, j1 = (j + 1) % N; return (a[j * N + i] * (1 - p) + a[j * N + i1] * p) * (1 - q) + (a[j1 * N + i] * (1 - p) + a[j1 * N + i1] * p) * q; };
  function drop(s, f, x, y, A, sg) { stamp(s.v[f], x, y, 3 * sg, (dx, dy) => { const q = (dx * dx + dy * dy) / (2 * sg * sg); return -A * (1 - q) * Math.exp(-q); }); }
  // a crest that runs one way: its height, and the speed that keeps it going there
  function crest(s, f, x, y, an, A, sa, sb, c) { const ca = Math.cos(an), sn = Math.sin(an), g = (dx, dy) => { const p = dx * ca + dy * sn, q = -dx * sn + dy * ca; return [p, A * Math.exp(-p * p / (2 * sa * sa) - q * q / (2 * sb * sb))]; };
    stamp(s.u[f], x, y, 3 * Math.max(sa, sb), (dx, dy) => g(dx, dy)[1]); stamp(s.v[f], x, y, 3 * Math.max(sa, sb), (dx, dy) => { const [p, h] = g(dx, dy); return c * p / (sa * sa) * h; }); }
  function stepSheet(s, t) { const own = T.at("own", t), rain = T.at("rain", t), k = s.k;
    for (let f = 0; f < 3; f++) s.pu[f].set(s.u[f]);
    // the rain: some 80 places a second over the whole sheet; `own` of it falls on one field only
    for (let n = 0; n < 3; n++) { const id = k * 3 + n; if (hash(id, 51) > 0.45 || rain < 0.01) continue; const x = (hash(id, 52) - 0.5) * L, y = (hash(id, 53) - 0.5) * L, big = 0.6 + 0.8 * hash(id, 54), run = hash(id, 55) < 0.45, an = TAU * hash(id, 56), only = hash(id, 57) < own ? Math.floor(3 * hash(id, 58)) : -1;
      for (let f = 0; f < 3; f++) { if (only >= 0 && f !== only) continue; const A = rain * big, c = lerp(SAME.c, OWN[f].c, own); if (run) crest(s, f, x, y, an, 0.62 * A, 0.42, 1.2 + 1.2 * hash(id, 59), c); else drop(s, f, x, y, 8.5 * A, 0.44); } }
    // the crest that is followed, held up as it goes by the red field alone
    const he = T.at("hero", t); if (he > 0.01) { const [hx, hy] = heroAt(t), u = s.u[0], K = 380, B = 2 * Math.sqrt(K), sg = 0.40, fx = IX(hx), fy = IX(hy), n = 9, i0 = Math.round(fx), j0 = Math.round(fy); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const dx = (i0 + i - fx) * DX, dy = (j0 + j - fy) * DX, q = (dx * dx + dy * dy) / (2 * sg * sg), w = he * Math.exp(-q * 0.7), p = ((j0 + j) % N + N) % N * N + ((i0 + i) % N + N) % N; s.v[0][p] += DT * w * (K * (0.95 * Math.exp(-q) - u[p]) - B * s.v[0][p]); } }
    // hollows under what is bound
    if (t > TT) for (const g of s.G) { const lit = clamp((t - g.t0) / 0.5) * g.live; if (lit <= 0) continue; const nu = g.block ? 1.25 : 1, sg = lerp(0.36, 0.26, T.at("solid", t)) * nu, D = 26 * lit * lerp(1, 0.75, T.at("solid", t)) * nu; for (let f = 0; f < 3; f++) stamp(s.v[f], g.x, g.y, 2.9 * sg, (dx, dy) => { const q = (dx * dx + dy * dy) / (2 * sg * sg); return -DT * D * (1 - q) * Math.exp(-q); }); }
    for (let f = 0; f < 3; f++) { const u = s.u[f], v = s.v[f], w = s.w, m = OWN[f], o = 0.03 + 0.97 * own, c2 = lerp(SAME.c, m.c, o) ** 2, nu = lerp(SAME.n, m.n, o), g2 = lerp(SAME.g, m.g, o) ** 2, da = 1 - 2 * DT * lerp(SAME.b, m.b, o), kk = DT / (DX * DX);
      for (let p = 0; p < N * N; p++) w[p] = c2 * u[p] + nu * v[p];
      for (let j = 0; j < N; j++) { const r = j * N, up = (j ? j - 1 : N - 1) * N, dn = (j < N - 1 ? j + 1 : 0) * N; for (let i = 0; i < N; i++) { const p = r + i, l = i ? p - 1 : r + N - 1, q = i < N - 1 ? p + 1 : r; v[p] = (v[p] + kk * (w[l] + w[q] + w[up + i] + w[dn + i] - 4 * w[p]) - DT * g2 * u[p]) * da; } } }
    const K = DT * 5 * (1 - own) ** 2; for (let p = 0; p < N * N; p++) { const a = (s.v[0][p] + s.v[1][p] + s.v[2][p]) / 3, b = (s.u[0][p] + s.u[1][p] + s.u[2][p]) / 3; for (let f = 0; f < 3; f++) { s.v[f][p] += (a - s.v[f][p]) * K; s.u[f][p] += (b - s.u[f][p]) * K + DT * s.v[f][p]; } } }

  // ---- the balls
  const near = (L0, x, y, n, ok) => L0.filter(ok).map(o => [Math.hypot(o.x - x, o.y - y), o]).sort((a, b) => a[0] - b[0]).slice(0, n);
  function moments(s, t) {
    if (t >= TP && !s.done.pool) { s.done.pool = 1;
      // the first ones come up on the crests themselves: a red one on each red crest, green on green, blue on blue
      let n = 0; const used = new Set([s.hero]); for (let f = 0; f < 3; f++) { const u = s.u[f], C = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * DX - L / 2, y = j * DX - L / 2, h = u[j * N + i]; if (h < 0.09 || x < BOX[0] || x > BOX[1] || y < BOX[2] || y > BOX[3] || Math.hypot(x, y) < 0.7) continue; let top = true; for (let b = -3; b <= 3 && top; b++) for (let a = -3; a <= 3; a++) if (u[((j + b + N) % N) * N + (i + a + N) % N] > h) { top = false; break; } if (top) C.push([h, x, y]); }
        C.sort((a, b) => b[0] - a[0]); for (const [, x, y] of C) { let b = null, bd = 0.8; for (const o of s.B) { if (used.has(o)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } if (!b) continue; used.add(b); b.kind = "q"; b.f = f; b.x = b.px = x; b.y = b.py = y; b.crest = 1; b.born = TP + 1.0 + 1.3 * hash(n++, 21); } }
      for (const b of s.B) if (!used.has(b)) b.born = TS + 2.0 * hash(b.id, 22); s.hero.born = TP; }
    if (t >= TT && !s.done.trio) { s.done.trio = 1; const Q = s.B.filter(b => b.kind === "q"), cells = []; for (let j = Math.ceil(BOX[2] / CW); j * CW <= BOX[3]; j++) for (let i = Math.ceil(BOX[0] / CW); i * CW <= BOX[1]; i++) cells.push([i * CW, j * CW]); cells.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      for (const [cx, cy] of cells) { const m = []; for (const f of [0, 1, 2]) { const q = !f && !cx && !cy ? [0, s.hero] : near(Q, cx, cy, 1, o => o.f === f && !o.g && !m.includes(o) && o !== s.hero)[0]; if (q && q[0] < 1.7) m.push(q[1]); } if (m.length < 3) continue; const r = m[0], jx = cx || cy ? 0.13 * CW * (hash(r.id, 91) - 0.5) : 0, jy = cx || cy ? 0.13 * CW * (hash(r.id, 92) - 0.5) : 0; const g = { id: s.G.length, m, x: 0, y: 0, vx: 0, vy: 0, t0: TT + (r === s.hero ? 0.6 : 4.2 * hash(r.id, 7)), live: 1, c: [cx, cy, jx, jy], n: false, block: null, mate: null, el: [] }; m.forEach(b => { b.g = g; }); s.G.push(g); }
      s.hg = s.hero.g; }
    if (t >= TN && !s.done.nuc) { s.done.nuc = 1; const seeds = [...s.G].sort((a, b) => hash(a.id, 8) - hash(b.id, 8)), want = Math.round(s.G.length / 16), take = (c) => { const q = near(s.G, c.x, c.y, 4, o => !o.block && o !== s.hg); if (q.length < 4 || q[3][0] > 2.4) return; const bl = { id: s.blocks.length, g: q.map(e => e[1]), c: c.c || q[0][1].c, x: 0, y: 0, vx: 0, vy: 0, t0: TN + 0.4 + 1.8 * hash(c.id, 9), el: [], mate: null }; bl.g.forEach((g, i) => { g.block = bl; g.n = i > 1; }); s.blocks.push(bl); };
      take({ id: 1, x: s.hg.x + 1.35, y: s.hg.y + 1.0 }); for (const g of seeds) if (s.blocks.length < want && !g.block && g !== s.hg && !s.blocks.some(b => Math.hypot(b.g[0].x - g.x, b.g[0].y - g.y) < 2.6)) take(g); }
    if (t >= TA && !s.done.atom) { s.done.atom = 1; const free = s.B.filter(b => b.kind === "e"), nu = s.nuclei = [...s.blocks, ...s.G.filter(g => !g.block)]; nu.sort((a, b) => (b === s.hg) - (a === s.hg) || (b.g ? 1 : 0) - (a.g ? 1 : 0));
      for (const n of nu) for (let i = 0; i < (n.g ? 2 : 1); i++) { const q = near(free, n.x, n.y, 1, o => !o.nuc)[0]; if (!q) break; q[1].nuc = n; q[1].t0 = TA + 0.3 + 1.9 * hash(q[1].id, 10); n.el.push(q[1]); }
      // who stays with whom: some of those that touch never let go of each other (they are the molecules, later on)
      const pair = (a, b) => { a.mate = b; b.mate = a; a.tm = b.tm = TA + 1; a.tb = b.tb = TM + 0.1 + 1.4 * hash(a.id, 13) * (a === s.hg ? 0 : 1); }, H = nu.filter(n => !n.g), h2 = near(H, s.hg.x, s.hg.y, 1, o => o !== s.hg)[0]; if (h2) { pair(s.hg, h2[1]); s.hhe = h2[1]; }
      for (const h of H) { if (h.mate || hash(h.id, 71) > 0.5) continue; const q = near(H, h.x, h.y, 1, o => o !== h && !o.mate)[0]; if (q && q[0] < 1.5) pair(h, q[1]); }
      s.sea = nu.map(n => ({ x: n.x, y: n.y, he: !!n.g, mate: n.mate ? nu.indexOf(n.mate) : -1 })); }
    if (t >= TM && !s.done.mol) s.done.mol = 1;
  }
  const diam = (b, t) => T.at(b.kind === "q" ? "q" : b.kind === "e" ? "e" : "l", t);
  const centre = (o, L0) => { let x = 0, y = 0, vx = 0, vy = 0; for (const b of L0) { x += b.x; y += b.y; vx += b.vx; vy += b.vy; } const n = L0.length; o.px = o.x; o.py = o.y; o.x = x / n; o.y = y / n; o.vx = vx / n; o.vy = vy / n; };
  function stepBalls(s, t) { const k = s.k, heat = T.at("heat", t), B = s.B, dq = T.at("q", t), de = T.at("e", t), dl = T.at("l", t), dp = T.at("p", t), solid = T.at("solid", t), CS = 0.75, NX = 60, cells = new Map();
    for (const b of B) { b.px = b.x; b.py = b.y; b.d = b.kind === "q" ? dq : b.kind === "e" ? de : dl; b.ax = b.ay = 0; if (t < b.born) continue; if (b.crest && t < TS + 1.2) { const u = s.u[b.f], e = 0.2, k = 30 * (1 - clamp((t - TS) / 1.2)); b.ax += k * (sample(u, b.x + e, b.y) - sample(u, b.x - e, b.y)) / (2 * e); b.ay += k * (sample(u, b.x, b.y + e) - sample(u, b.x, b.y - e)) / (2 * e); } if (b.kind === "l" && t > TF) continue; const key = Math.floor(b.y / CS) * NX + Math.floor(b.x / CS); (cells.get(key) || cells.set(key, []).get(key)).push(b); }
    // touching, they push; short of touching, the crowd still leans on them a little, so none clump by chance
    for (const [key, A] of cells) for (const o of [0, 1, NX - 1, NX, NX + 1]) { const C = cells.get(key + o); if (!C) continue; for (let i = 0; i < A.length; i++) for (let j = o ? 0 : i + 1; j < C.length; j++) { const a = A[i], b = C[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4, R = (a.d + b.d) / 2; let F = d < R ? 240 * (R - d) : 0; if (!a.g && !b.g && !a.nuc && !b.nuc && d < A0) F += 5 * (A0 - d); if (!F) continue; if (solid > 0.5 && a.g && a.g === b.g) F *= 0.3; const fx = F * dx / d, fy = F * dy / d; a.ax -= fx; a.ay -= fy; b.ax += fx; b.ay += fy; } }
    if (t > TT) { for (const g of s.G) centre(g, g.m); for (const n of s.blocks) centre(n, n.g);
      const RG = 1.02, G = s.G; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], dy = b.y - a.y; if (dy > RG || dy < -RG) continue; const dx = b.x - a.x, d = Math.hypot(dx, dy) || 1e-4, kin = a.block && a.block === b.block, mol = (a.block || a).mate === (b.block || b) && t > TA + 1; if (kin || mol || d > RG || t < a.t0 || t < b.t0) { if (kin && d < dp * 0.92) { const F = 160 * (dp * 0.92 - d); for (const m of a.m) { m.ax -= F * dx / d; m.ay -= F * dy / d; } for (const m of b.m) { m.ax += F * dx / d; m.ay += F * dy / d; } } continue; } const F = 9 * (RG - d); for (const m of a.m) { m.ax -= F * dx / d; m.ay -= F * dy / d; } for (const m of b.m) { m.ax += F * dx / d; m.ay += F * dy / d; } }
      for (const g of s.G) { const on = clamp((t - g.t0) / 1.6); if (on <= 0) continue; for (const b of g.m) { const dx = g.x - b.x, dy = g.y - b.y, d = Math.hypot(dx, dy) || 1e-4; b.ax += on * (9 * Math.min(1, d / 0.08) * dx / d - 0.9 * dy / d * Math.min(1, d / 0.1) - 5 * (b.vx - g.vx)); b.ay += on * (9 * Math.min(1, d / 0.08) * dy / d + 0.9 * dx / d * Math.min(1, d / 0.1) - 5 * (b.vy - g.vy)); }
        if (g.block) { const n = g.block, q = clamp((t - n.t0) / 1.6), dx = n.x - g.x, dy = n.y - g.y, d = Math.hypot(dx, dy) || 1e-4; for (const b of g.m) { b.ax += q * (8 * Math.min(1, d / 0.08) * dx / d - 5 * (g.vx - n.vx)); b.ay += q * (8 * Math.min(1, d / 0.08) * dy / d - 5 * (g.vy - n.vy)); } } } }
    // space opens on the cells' lines: what is in a cell keeps its place in it, and stays with the cell
    { const sp = (q) => { const v = T.at("sp", q), k = (i) => 1 - 0.5 * clamp(v - i); return [k(0) * k(1) * k(2) * k(3), v]; }, [S1, v1] = sp(t), [S0] = sp(t - DT), r = 1 - S1 / S0; if (v1 > 0 && v1 < 1 && r > 0) for (const b of B) { if (b.kind === "e" || (b.g && b.g === s.hg)) continue; const cx = b.g ? b.g.c[0] : CW * Math.round(b.x / CW), cy = b.g ? b.g.c[1] : CW * Math.round(b.y / CW); b.x -= (b.x - cx) * r; b.y -= (b.y - cy) * r; }
      if (t > TT) for (const g of s.G) { const n = g.block || g; if (g === s.hg || (n.mate && t > n.tm)) continue; const on = 7 * clamp((t - g.t0) / 2), dx = n.c[0] + n.c[2] * S1 - n.x, dy = n.c[1] + n.c[3] * S1 - n.y, d = Math.hypot(dx, dy) || 1e-4, F = on * Math.min(1, 0.6 / d); for (const b of g.m) { b.ax += F * dx; b.ay += F * dy; } } }
    const all = (n) => n.g ? n.g.flatMap(g => g.m) : n.m, RA = T.at("ring", t, 0.42);
    const kn = 1.5 * T.at("knock", t);   // two atoms that meet, and are knocked apart again
    if (s.nuclei) for (const n of s.nuclei) { if (!n.mate) continue; const o = n.mate, q = clamp((t - n.tm) / 0.8); if (q <= 0) continue; const dx = o.x - n.x, dy = o.y - n.y, d = Math.hypot(dx, dy) || 1e-4, F = q * clamp(14 * (d - RA * (lerp(2.12, 1.5, ease((t - n.tb) / 1.6)) + kn * (1 - ease((t - n.tb + 0.3) / 0.7)) * (0.5 - 0.5 * Math.cos(3.6 * (t - TK) + (n === s.hg || o === s.hg ? 0 : TAU * hash(Math.min(n.id, o.id), 74)))))), -7, 7), sw = q * 0.12; for (const b of all(n)) { b.ax += F * dx / d - sw * dy / d - 1.5 * q * n.vx; b.ay += F * dy / d + sw * dx / d - 1.5 * q * n.vy; } }
    if (s.hg) for (const b of s.hg.m) { b.ax -= 5 * s.hg.x; b.ay -= 5 * s.hg.y; } else { s.hero.ax -= 30 * s.hero.x; s.hero.ay -= 30 * s.hero.y; }
    for (const b of B) { const lite = b.kind === "l", h = heat * (lite ? 2.2 : b.kind === "e" ? 1.5 : 1) * (b.g && t > b.g.t0 + 1 ? 0.35 : 1);
      if (lite && t > TF) { if (!b.fly) { const an = TAU * hash(b.id, 15); b.fly = [Math.cos(an), Math.sin(an), TF + 1.2 * hash(b.id, 16)]; } const u = clamp((t - b.fly[2]) / 0.7), v = 3.6 * u; b.vx = lerp(b.vx, b.fly[0] * v, 0.1 * u); b.vy = lerp(b.vy, b.fly[1] * v, 0.1 * u); b.x += DT * b.vx; b.y += DT * b.vy; continue; }
      if (t < b.born) continue; let fr = 2.6, kick = 1.5 * h;
      if (b.nuc && t > b.t0) { const n = b.nuc, on = clamp((t - b.t0) / 0.7), dx = b.x - n.x, dy = b.y - n.y, r = Math.hypot(dx, dy) || 1e-4, ex = dx / r, ey = dy / r, wx = b.vx - n.vx, wy = b.vy - n.vy, vr = wx * ex + wy * ey, vt = wy * ex - wx * ey, sg = n.g && n.el[1] === b ? 1 : 1, w = 1.9 * RA * sg, ar = clamp(70 * (RA - r), -26, 40) - 9 * vr - vt * vt / Math.max(r, 0.2), at = 5 * (w - vt); b.ax = on * (ar * ex - at * ey) + (1 - on) * b.ax; b.ay = on * (ar * ey + at * ex) + (1 - on) * b.ay; fr *= 1 - on; kick *= 1 - on; }
      b.ax += kick * (Math.sin((0.7 + 0.9 * hash(b.id, 61)) * t + TAU * hash(b.id, 62)) + 0.5 * Math.sin((1.9 + hash(b.id, 63)) * t + TAU * hash(b.id, 64))); b.ay += kick * (Math.cos((0.7 + 0.9 * hash(b.id, 65)) * t + TAU * hash(b.id, 66)) + 0.5 * Math.sin((1.9 + hash(b.id, 67)) * t + TAU * hash(b.id, 68)));   // (the heat, as a slow drift each its own way: no shaking)
      if (lite && t > TT) { const on = 9 * clamp((t - TT - 1) / 2), q = Math.floor(t * 2.6 + hash(b.id, 81)), an = TAU * hash(b.id * 7 + q, 82); b.ax += on * (1.15 * Math.cos(an) - b.vx); b.ay += on * (1.15 * Math.sin(an) - b.vy); }   // (in the electrons' sea light is turned aside again and again, and gets nowhere)
      if (b.x < BOX[0]) b.ax += 30 * (BOX[0] - b.x); if (b.x > BOX[1]) b.ax -= 30 * (b.x - BOX[1]); if (b.y < BOX[2]) b.ay += 30 * (BOX[2] - b.y); if (b.y > BOX[3]) b.ay -= 30 * (b.y - BOX[3]);
      b.vx = (b.vx + DT * b.ax) * (1 - fr * DT); b.vy = (b.vy + DT * b.ay) * (1 - fr * DT); const v = Math.hypot(b.vx, b.vy), M = 3; if (v > M) { b.vx *= M / v; b.vy *= M / v; } b.x += DT * b.vx; b.y += DT * b.vy; } }

  function to(t) { const want = Math.max(0, Math.ceil((t - T0) / DT)); if (!S || S.k > want) S = fresh();
    while (S.k < want) { const tt = T0 + S.k * DT; stepSheet(S, tt); if (tt >= TP - 0.02) { moments(S, tt); stepBalls(S, tt); } S.k++; }
    S.f = clamp(1 - (S.k - (t - T0) / DT)); return S; }

  // ---- the picture
  let three = null;
  function build() { const scene = new THREE.Scene(), parts = makeParticles(3900), data = new Float32Array(N * N * 4), tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const SH = { uH: { value: tex }, uC: { value: new THREE.Vector2() }, uD: { value: 1 }, uZ: { value: 0 }, uFog: { value: 1 }, uGain: { value: 1 }, uAb: { value: 0 }, uFlat: { value: 1 }, uNew: { value: 0 }, uGa: { value: new THREE.Vector2(1, 0) }, uGb: { value: new THREE.Vector2(1, 0) }, uMix: { value: 0 }, uGlow: { value: 0 } }, geo = new THREE.PlaneGeometry(1, 1, 460, 460);
    for (let f = 0; f < 3; f++) { const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...SH, uF: { value: f } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `uniform sampler2D uH; uniform vec2 uC; uniform float uD, uAb, uFlat; uniform int uF; varying vec3 vW; varying vec2 vG; varying float vH;
        vec4 bic(vec2 p) { p = p * ${N}.0 - 0.5; vec2 f = fract(p), i = p - f; vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3; vec2 p0 = (i - 0.5 + w1 / a) / ${N}.0, p1 = (i + 1.5 + w3 / b) / ${N}.0;
          return (texture2D(uH, vec2(p0.x, p0.y) + 0.0) * a.x + texture2D(uH, vec2(p1.x, p0.y)) * b.x) * a.y + (texture2D(uH, vec2(p0.x, p1.y)) * a.x + texture2D(uH, vec2(p1.x, p1.y)) * b.x) * b.y; }
        float h(vec2 s) { vec4 v = bic(s / ${L}.0 + 0.5 + 0.5 / ${N}.0); return uFlat * (uF == 0 ? v.r : uF == 1 ? v.g : v.b); }
        void main() { vec2 q = position.xy; q *= uD * (1.6 + 26.0 * dot(q, q)); vec2 s = uC + q; float e = 0.09; vH = h(s); vG = vec2(h(s + vec2(e, 0.0)) - h(s - vec2(e, 0.0)), h(s + vec2(0.0, e)) - h(s - vec2(0.0, e))) / (2.0 * e);
          vW = vec3(s.x + float(uF - 1) * uAb, vH, -s.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `uniform int uF; uniform float uZ, uFog, uGain, uAb, uD, uNew, uMix, uGlow; uniform vec2 uGa, uGb; varying vec3 vW; varying vec2 vG; varying float vH;
        // one set of lines: a core and a glow, let go where they crowd
        float ln(float x, float sp, float w) { float X = x / sp, fw = fwidth(X), d = abs(fract(X + 0.5) - 0.5) / max(fw, 1e-6); return (exp(-d * d / (w * w)) + 0.16 * exp(-d / (3.2 * w))) * smoothstep(0.30, 0.10, fw); }
        // space being made (the author, 2026-12-23: "every grid line on the grid become two lines and these expand revealing a new
        // empty space between them which grows to a grid. Particles stick to the old existing grid and move apart"): a = (the
        // cells' width, 0..1 how far they have parted). An old cell keeps to its middle, half as wide in the end (all is drawn
        // smaller, the camera with it), and a new one has opened on each of its lines. x: the lines, y: how new the place is
        vec2 room(float x, vec2 a) { float w = a.x, P = a.y, fw = max(fwidth(x), 1e-6), u = x - w * floor(x / w + 0.5), k = 1.0 - 0.5 * P, h = 0.5 * k * w, n = step(h, abs(u)), G = max((1.0 - k) * w, 1e-5), d = abs(abs(u) - h) / fw, L = exp(-d * d / 2.4) + 0.2 * exp(-d / 5.0);
          float v = n < 0.5 ? u / (k * w) + 0.5 : (abs(u) - 0.5 * w) / G + 0.5, cw = n < 0.5 ? k * w : G, e = abs(fract(v * 3.0 + 0.5) - 0.5) / 3.0 * cw / fw, inn = step(0.12, v) * step(v, 0.88), far = smoothstep(6.0, 22.0, cw / fw); return vec2(L * smoothstep(3.0, 9.0, w / fw) + 0.30 * exp(-e * e / 0.8) * inn * far * (n < 0.5 ? 1.0 : smoothstep(0.45, 1.0, P)), n); }
        void main() { vec2 s = vec2(vW.x - float(uF - 1) * uAb, -vW.z); float I = 0.0;
          for (int i = 0; i < 6; i++) { float sp = pow(3.0, float(i) - 3.0 + fract(uZ)); float k = log(sp) / log(3.0); float a = k < 0.0 ? 0.26 * smoothstep(-1.0, 0.0, k) : mix(0.26, 1.0, smoothstep(0.0, 1.0, k)); if (a < 0.004) continue; float w = mix(0.75, 1.35, smoothstep(0.0, 1.0, k)); I = max(I, a * max(ln(s.x, sp, w), ln(s.y, sp, w))); }
          vec3 V = normalize(cameraPosition - vW), n = normalize(vec3(-vG.x, 1.0, vG.y)), K = normalize(vec3(-0.5, 0.62, -0.62)); float sp = pow(max(dot(n, normalize(K + V)), 0.0), 60.0), fr = pow(max(0.0, 1.0 - max(dot(n, V), 0.0)), 3.0), vd = length(cameraPosition - vW);
          float body = 0.004 + 0.05 * sp + 0.028 * fr * smoothstep(0.02, 0.5, length(vG)) + 0.030 * smoothstep(0.15, 0.9, vH);
          vec3 c = uF == 0 ? vec3(1.0, 0.035, 0.03) : uF == 1 ? vec3(0.03, 1.0, 0.06) : vec3(0.05, 0.10, 1.0); float fog = exp(-vd * vd / (uFog * uFog));
          float made = 0.0; if (uNew > 0.001) { vec2 ax = room(s.x, uGa), ay = room(s.y, uGa), bx = room(s.x, uGb), by = room(s.y, uGb); I = mix(I, mix(max(ax.x, ay.x), max(bx.x, by.x), uMix) * (1.0 + 0.7 * uGlow), uNew); made = uNew * uGlow * mix(max(ax.y, ay.y), max(bx.y, by.y), uMix); }
          body += made * (uF == 0 ? 0.075 : uF == 1 ? 0.10 : 0.21);
          gl_FragColor = vec4(c * (I * (0.62 + 0.9 * smoothstep(0.1, 0.8, vH)) + body) * uGain * fog, 0.0); }` })); o.frustumCulled = false; o.renderOrder = -10 + f; scene.add(o); }
    scene.add(...parts.meshes); const sea = makeSea(scene, parts.u, parts.su, [BOX[0] - 1, BOX[1] + 1, BOX[2], BOX[3]]); const gas = makeGas(scene, cues);
    // flat on the sheet: an atom's ring of light (as the Dance of the Forces draws its shells) and the forces' arrows
    const flat = (n, frag) => { const g = new THREE.PlaneGeometry(1, 1), at = {}; for (const [k, c] of [["aRgb", 3], ["aK", 3]]) g.setAttribute(k, at[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * c), c)); const o = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { uFog: parts.u.uFog }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: `attribute vec3 aRgb, aK; varying vec3 vC, vK; varying vec2 vU; varying float vD; uniform float uFog; void main() { vU = uv - 0.5; vC = aRgb; vK = aK; vec4 q = modelViewMatrix * instanceMatrix * vec4(position, 1.0); float d = length(q.xyz) / uFog; vD = exp(-d * d); gl_Position = projectionMatrix * q; }`, fragmentShader: `varying vec3 vC, vK; varying vec2 vU; varying float vD; ${frag}` }), n); o.frustumCulled = false; o.count = 0; scene.add(o); return { o, at, n: 0, N: n }; };
    const rings = flat(900, `void main() { float r = length(vU) * 2.6, d = abs(r - 1.0), w = max(fwidth(r) * 1.3, 0.022), a = exp(-d * d / (w * w)) + 0.30 * exp(-d / 0.075) + 0.055 * smoothstep(1.02, 0.96, r); a *= smoothstep(1.3, 1.2, r); gl_FragColor = vec4(vC * a, 0.45 * smoothstep(1.03, 0.97, r) * 0.6) * vK.x * vD; }`), arrows = flat(900, `void main() { float L = vK.y, x = (vU.x + 0.5) * L, y = abs(vU.y) * vK.z, H = min(0.62 * L, 0.95 * vK.z), e = fwidth(y) + 1e-4, sh = smoothstep(e, -e, y - 0.11 * vK.z) * step(x, L - H * 0.8), t = (L - x) / H, hd = smoothstep(e, -e, y - 0.46 * vK.z * t) * step(L - H, x) * step(x, L); float a = max(sh, hd); if (a < 0.01) discard; gl_FragColor = vec4(vC * a, a) * vK.x * vD; }`); rings.o.renderOrder = 2; arrows.o.renderOrder = 8; const qm = new THREE.Matrix4();
    const lay = (k, x, y, z, an, lx, lz, rgb, al, len, wid) => { if (k.n >= k.N || al < 0.01) return; const c = Math.cos(an), s = Math.sin(an); qm.set(c * lx, s * lz, 0, x, 0, 0, 1, y, -s * lx, c * lz, 0, z, 0, 0, 0, 1); k.o.setMatrixAt(k.n, qm); k.at.aRgb.setXYZ(k.n, ...rgb); k.at.aK.setXYZ(k.n, al, len, wid); k.n++; };
    const flats = { begin() { rings.n = arrows.n = 0; }, ring(x, y, z, R, rgb, al) { lay(rings, x, y, z, 0, 2.6 * R, 2.6 * R, rgb, al, 0, 0); },
      arrow(x0, y0, x1, y1, h, wd, rgb, al) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l > 0.02) lay(arrows, (x0 + x1) / 2, h, -(y0 + y1) / 2, Math.atan2(dy, dx), l, wd, rgb, al, l, wd); }, end() { for (const k of [rings, arrows]) { k.o.count = k.n; k.o.visible = k.n > 0; k.o.instanceMatrix.needsUpdate = true; k.at.aRgb.needsUpdate = k.at.aK.needsUpdate = true; } } };
    return { scene, parts, data, tex, SH, flats, gas, sea }; }

  const cams = cues.filter(c => c.fcam3).sort((a, b) => a.time - b.time), keys = []; { let last = null; const vec = (k) => [k.x, k.y, Math.log(k.d), k.yaw, k.pitch]; for (const c of cams) { const k = { x: 0, y: 0, d: 20, yaw: 0, pitch: 40, ...(last || {}), ...c.fcam3 }; if (last) keys.push({ t: c.time, v: vec(last) }); keys.push({ t: last ? c.time + (c.fcam3.dur ?? 3) : c.time, v: vec(k) }); last = k; } } const path = pathOf(keys);
  const names = cues.filter(c => c.flabel3).flatMap(c => [c.flabel3].flat().map(q => ({ t: c.time, ...q }))), hush = cues.filter(c => "flabel3" in c).map(c => c.time);
  return {
    on: (t) => T.at("on", t), at: T.at,
    draw({ R, lens, cam, w, h, HH, t }) { const s = to(t), f = s.f, Z = three ||= build(), { parts, SH, flats } = Z, flat = T.at("flat", t, 1), FAR = 1 - ease((path(t)[2] - 3.1) / 0.9), mixp = (o) => [lerp(o.px, o.x, f), lerp(o.py, o.y, f)];
      for (let p = 0; p < N * N; p++) for (let c = 0; c < 3; c++) Z.data[p * 4 + c] = s.pu[c][p] + (s.u[c][p] - s.pu[c][p]) * f; Z.tex.needsUpdate = true;
      const [cx, cy, ld, yaw, pitch] = path(t), d = Math.exp(ld), ps = pitch * RAD, ys = yaw * RAD, F = [Math.sin(ys), 0, -Math.cos(ys)], hp = heroAt(t), fol = clamp(T.at("follow", t)), X = cx + hp[0] * fol, Y = cy + hp[1] * fol;
      cam.near = d * 0.03; cam.far = d * 30; cam.updateProjectionMatrix(); cam.position.set(X - F[0] * d * Math.cos(ps), d * Math.sin(ps), -Y - F[2] * d * Math.cos(ps)); cam.up.set(F[0] * 0.02, 1, F[2] * 0.02).normalize(); cam.lookAt(X, 0, -Y); cam.updateMatrixWorld();
      const fog = 2.7 * d + 3; SH.uC.value.set(X + F[0] * d * 0.5, Y - F[2] * d * 0.5); SH.uD.value = d; SH.uZ.value = T.at("gz", t); SH.uFog.value = fog; SH.uAb.value = T.at("ab", t, 0) * 0.0024 * d; SH.uGain.value = T.at("gain", t, 1); SH.uFlat.value = flat; flats.begin();
      { const sp = T.at("sp", t), f1 = (i) => clamp(sp - i), pr = [0, 1, 2, 3].map(f1), bell = Math.max(...pr.map((p, i) => p > 0 && p < 1 ? Math.sin(Math.PI * p) ** 0.6 : 0)); SH.uNew.value = T.at("cells", t); SH.uGa.value.set(sp < 1 ? CW : CW / 2, sp < 1 ? pr[0] : pr[1]); SH.uGb.value.set(sp < 3 ? CW : CW / 2, sp < 3 ? pr[2] : pr[3]); SH.uMix.value = T.at("lod", t); SH.uGlow.value = bell; }
      parts.u.uT.value = t; parts.u.uFog.value = fog; parts.u.uHeat.value = 0; parts.su.uPx.value = h / (2 * Math.tan(cam.fov * RAD / 2)); parts.su.uFoc.value = d; parts.begin();
      const H = (c, x, y) => flat * lerp(sample(s.pu[c], x, y), sample(s.u[c], x, y), f), mean = (x, y) => (H(0, x, y) + H(1, x, y) + H(2, x, y)) / 3, solid = T.at("solid", t), dp = T.at("p", t);
      const RING = T.at("ring", t, 0.42), HC3 = CYAN.map(v => v * 0.9), HE3 = DEEP.map(v => v * 0.9), SQ = (g) => clamp(solid * 1.7 - (g === s.hg ? 0 : 0.7 * hash(g.id, 31)));   // SQ: how far three quarks are on their way into one proton
      const whirl = (g) => 5.2 * Math.PI * ease(SQ(g)), turned = (b) => { const [x, y] = mixp(b); if (!b.g || solid <= 0) return [x, y]; const [gx, gy] = mixp(b.g), a = whirl(b.g), c = Math.cos(a), n = Math.sin(a); return [gx + (x - gx) * c - (y - gy) * n, gy + (x - gx) * n + (y - gy) * c]; };   // ("the 3 quarks could rotate fast as they mesh into the proton", the author, 2026-12-23)
      for (const b of s.B) { const u = ease((t - b.born) / 1.1); if (u <= 0 || FAR < 0.01) continue; const swell = b.kind === "q" && b !== s.hero && !b.crest; parts.alpha((swell ? clamp(4 * u) : u) * FAR); const D = diam(b, t) * (swell ? lerp(0.2, 1, u) : 1), [x, y] = turned(b), lost = b.kind === "q" && s.done.trio && !b.g ? 1 - ease((t - TT - 0.5 - 2.5 * hash(b.id, 17)) / 0.8) : 1; if (D * lost < 0.004) continue;   // (those left without partners go out, as nearly all did)
        const yy = (b.kind === "q" ? H(b.f, x, y) : mean(x, y)) + D * lerp(-0.46, 0.2, ease((t - TS) / 2.5));   // (it was there all along, pushing the sheet up from under: the sheet's light goes, and it shows)
        if (b.kind === "q") { let X1 = x, Y1 = y, d1 = D * lost; if (b.g) { const q = SQ(b.g), [gx, gy] = mixp(b.g), k = lerp(1, 0.6, ease(q / 0.45)); X1 = gx + (x - gx) * k; Y1 = gy + (y - gy) * k; d1 *= lerp(1, 1.12, ease(q / 0.45)) * (1 - ease((q - 0.42) / 0.16)); } else d1 *= 1 - solid;   // (drawn in, and pressed into each other)
          if (d1 > 0.004) parts.ball(X1, yy, -Y1, d1, QRGB[b.f], 0.5, b.id); }
        else if (b.kind === "e") { const n = b.nuc; if (n && t > b.t0 && n.el[0] === b) { const [nx, ny] = mixp(n); parts.skin(nx, mean(nx, ny) + dp * 0.25, -ny, RING * 1.9, n.g ? HE3 : HC3, 0.22 * ease((t - b.t0 - 2) / 2.5), b.id); } }   // (the electrons are the sea: here only the soft edge of the atom they make)
        else { const out = t > TF && b.fly ? clamp((t - b.fly[2]) / 0.6) : 0; if (Math.abs(x) > 26 || Math.abs(y) > 34) continue; const gl = Math.min(D, 0.2); parts.ball(x, yy + 0.25 * out, -y, 0.8 * gl, WHITE, 1, b.id); parts.spark(x, yy + 0.12 + 0.13 * out, -y, 3.1 * gl, WHITE, lerp(0.42, 0.8, out)); parts.spark(x, yy + 0.12 + 0.13 * out, -y, 1.5 * gl, WHITE, 0.6); if (out > 0) for (let i = 1; i < 18; i++) parts.spark(x - b.fly[0] * 0.045 * i, yy + 0.25 * out, -(y - b.fly[1] * 0.045 * i), 0.12, WHITE, 0.45 * out * (1 - i / 18)); } }
      parts.alpha(FAR);
      // the forces, as in the Dance of the Forces: a pair of arrows on the line between two things, in from both ends when
      // they pull, out from the middle when they push; near the middle of the frame only, so that they can be read
      { const KS = T.at("strong", t), KP = T.at("push", t), KE = T.at("em", t), REACH = 0.36 * d, seen = (x, y) => clamp((REACH - Math.hypot((x - X) * 1.35, y - Y)) / (0.22 * REACH)), YEL = LIN([255, 213, 74]).map(v => 1.5 * v), BLU = LIN([150, 205, 255]).map(v => 1.1 * v), PUR = LIN([190, 150, 255]).map(v => 1.35 * v), hy = 0.16, beat = 0.5 + 0.5 * Math.sin(2.4 * t), WD = 0.0165 * d;
        const inward = (cx0, cy0, x, y, r, L, rgb, al, w = WD) => { const dx = x - cx0, dy = y - cy0, l = Math.hypot(dx, dy) || 1e-4, o = r + 0.05 * L + 0.18 * L * beat; flats.arrow(x + dx / l * (o + L), y + dy / l * (o + L), x + dx / l * o, y + dy / l * o, hy, w, rgb, al); };
        const pair = (ax, ay, ar, bx, by, br, out, rgb, al, L) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-4, ux = dx / l, uy = dy / l, gap = l - ar - br; al *= clamp((gap - 0.5 * L) / (0.35 * L)) * seen((ax + bx) / 2, (ay + by) / 2); if (al < 0.02) return; const mx = ax + ux * (ar + gap / 2), my = ay + uy * (ar + gap / 2), g0 = 0.06 * L, e = Math.min(gap / 2 - 0.08 * L, L) * lerp(0.86, 1, beat); for (const k of [1, -1]) { if (out) flats.arrow(mx + k * ux * g0, my + k * uy * g0, mx + k * ux * e, my + k * uy * e, hy, WD, rgb, al); else flats.arrow(mx + k * ux * (e + g0), my + k * uy * (e + g0), mx + k * ux * g0, my + k * uy * g0, hy, WD, rgb, al); } };
        const dq = T.at("q", t), LQ = 0.036 * d, P2 = (o) => mixp(o);
        if (KS > 0.01 && t > TT) { const n3 = 1 - solid; if (n3 > 0.01) for (const g of s.G) { const [gx, gy] = P2(g), al = KS * n3 * ease((t - g.t0 + 0.4) / 0.8) * seen(gx, gy); if (al > 0.02) for (const b of g.m) { const [x, y] = turned(b); inward(gx, gy, x, y, dq * 0.5, LQ, YEL, al); } }
          for (const n of s.blocks) { const [nx, ny] = P2(n), al = KS * ease((t - n.t0 + 0.4) / 0.8) * seen(nx, ny); if (al > 0.02) for (const g of n.g) { const [x, y] = P2(g); inward(nx, ny, x, y, dp * 0.5, LQ, YEL, al); } } }
        const G = s.G, near2 = (L0, R1, fn) => { for (let i = 0; i < L0.length; i++) { const a = L0[i]; if (Math.abs(a.x - X) > REACH || Math.abs(a.y - Y) > REACH) continue; for (let j = i + 1; j < L0.length; j++) { const b = L0[j], dy = b.y - a.y; if (dy > R1 || dy < -R1) continue; const dx = b.x - a.x; if (dx * dx + dy * dy < R1 * R1) fn(a, b); } } };
        if (KP > 0.01 && t > TT) { const loose = G.filter(g => !g.block && t > g.t0 + 1.2), r = lerp(dq * 0.95, dp * 0.5, solid); near2(loose, 1.65, (a, b) => { if (hash(a.id * 31 + b.id, 72) > 0.3) return; pair(...P2(a), r, ...P2(b), r, 1, BLU, KP, LQ * 1.15); }); }
        // an electron and its nucleus attract; a ring and the next ring push; and two atoms that bond pull each other in
        if (KE > 0.01 && s.nuclei) { for (const n of s.nuclei) for (const e of n.el) { if (t < e.t0 - 0.4) continue; const al = KE * ease((t - e.t0 + 0.4) / 0.6) * (1 - ease((t - e.t0 - 0.9) / 0.9)); if (al > 0.02) { const [nx, ny] = P2(n), an = TAU * hash(e.id, 83); for (let i = 0; i < 3; i++) { const q = an + i * TAU / 3; inward(nx, ny, nx + Math.cos(q), ny + Math.sin(q), -1 + RING * 1.02, LQ * 0.9, PUR, al * seen(nx, ny)); } } }
          const BI = T.at("bind", t); if (s.done.mol || BI > 0.01) for (const n of s.nuclei) { const m = n.mate; if (!m || (n.id > m.id && !n.g === !m.g) || (n.g && !m.g)) continue; const al = Math.max(KE * ease((t - n.tb + 0.5) / 0.6), BI) * (1 - ease((t - n.tb - 2) / 0.8)); if (al > 0.02) { const [ax, ay] = P2(n), [bx, by] = P2(m); inward((ax + bx) / 2, (ay + by) / 2, ax, ay, RING * 1.05, LQ * 1.2, PUR, al * seen(ax, ay)); inward((ax + bx) / 2, (ay + by) / 2, bx, by, RING * 1.05, LQ * 1.2, PUR, al * seen(bx, by)); } } }
        if (T.at("shells", t) > 0.01 && s.nuclei) near2(s.nuclei, 1.9, (a, b) => { if (a.mate === b || hash(a.id * 17 + b.id * 3, 73) > 0.4) return; pair(...P2(a), RING, ...P2(b), RING, 1, BLU, T.at("shells", t), LQ); }); }
      flats.end();
      if (solid > 0.02) for (const g of s.G) { const q = SQ(g), k = ease((q - 0.34) / 0.14); if (k <= 0) continue; const [x, y] = mixp(g), bare = s.done.atom && !g.block ? ease((t - TA - 0.5) / 1.5) : 0, D = dp * lerp(1, 1.3, bare) * lerp(0.86, 1, k), r = g.m.map(b => mixp(b)), ang = (i) => Math.atan2(r[i][1] - y, r[i][0] - x), red = g.m.findIndex(b => b.f === 0), gr = g.m.findIndex(b => b.f === 1), turn = Math.sin(ang(gr) - ang(red)) > 0 ? 1 : -1, w = clamp((q - 0.4) / 0.6);
        // the squish: flat and wide, then it springs back a few times
        parts.alpha(FAR * k); parts.nucleon(x, mean(x, y) + D * 0.2, -y, D, { id: g.id * 0.37, sq: ease((q - 0.42) / 0.5), ang: ang(red), spin: whirl(g), flip: turn, grey: g.n ? ease((t - TN) / 0.9) : 0, squash: 0.34 * Math.exp(-4.2 * w) * Math.cos(13 * w) * (1 - w) }); }
      parts.alpha(FAR);
      if (t >= TS) { Z.sea.assign(s.sea || S, s.sea, TA); Z.sea.draw({ on: clamp((t - TS) / 2.2), cell: CW * (T.at("sp", t) <= 1.00001 ? 1 : 0.5), dip: T.at("dip", t), size: 0.017 + 0.085 * T.at("e", t), ring: RING, alpha: FAR * T.at("sea", t, 0.5), at: s.sea && s.nuclei.map(n => { const [x, y] = mixp(n); return [x, y, mean(x, y) + dp * 0.25]; }) }); } else Z.sea.draw({ on: 0, alpha: 0 });
      parts.end(); if (Z.gas) Z.gas.draw({ t, h, fov: cam.fov * RAD, fog, map: [0, 0, 1], near: 1 - FAR }); lens.draw(Z.scene, cam, { t, focus: d, dof: 0.2, bloom: 0.10, vig: 0.6 });
      // where the named things are on the frame
      const V = new THREE.Vector3(), put = (o, D) => { const [x, y] = mixp(o); V.set(x, (t < TS + 1 ? H(0, x, y) : mean(x, y)) + D * lerp(-0.46, 0.2, ease((t - TS) / 2.5)) * (s.done.atom ? 0 : 1), -y).project(cam); const p = [(V.x + 1) * VW / 2, (1 - V.y) * HH / 2]; const e = Math.tan(cam.fov * RAD / 2), z = -new THREE.Vector3(x, 0, -y).applyMatrix4(cam.matrixWorldInverse).z; return [...p, D * HH / (2 * z * e)]; }, out = [], PINS = [];
      for (const q of names) { const end = hush.find(x => x > q.t + 0.01) ?? 1e9, a = ease((t - q.t) / 0.45) * (1 - ease((t - end + 0.1) / 0.35)) * (q.pin ? 1 - ease((t - q.t - (q.pin.wait ?? 0.9)) / 0.3) : 1); if (a < 0.02 && !(q.pin && t > q.t)) continue; const ob = q.of === "helium" ? s.blocks[0] : q.of === "neutron" ? s.G.find(g => g.n) : s.hg || s.hero; if (!ob) continue; const atom = s.done.atom && t > TA + 1, mol = q.of === "mol" && s.hhe; const D = atom ? 2 * T.at("ring", t, 0.42) : s.hg && t > TT + 1.5 ? 2 * T.at("q", t) * (1 - solid) + dp * solid * (q.of === "helium" ? 2 : 1) : T.at("q", t); const at = mol ? { px: (s.hg.px + s.hhe.px) / 2, py: (s.hg.py + s.hhe.py) / 2, x: (s.hg.x + s.hhe.x) / 2, y: (s.hg.y + s.hhe.y) / 2 } : ob; const [x, y, px] = put(at, D * (mol ? 1.7 : 1)); if (q.pin) PINS.push({ ...q.pin, t: q.t, x, y, px }); if (a > 0.02) out.push({ ...q, a, x, y, px, age: t - q.t }); }
      out.pins = PINS;
      return out; } };
}
