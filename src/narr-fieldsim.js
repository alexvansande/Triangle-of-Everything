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
//   fs3: { on, own, ab (the colours a hair apart), rain, hero, gz, pool, q, p, solid, e, l, heat, dur } and the moments pool (balls on the crests), crowd (all the others), trio, nuc, atom, free, mol: 1
//   fcam3: { x, y, d, yaw, pitch, dur }     flabel3: { of: "hero" | "helium" | "neutron", txt, sub, side } | null
import * as THREE from "./vendor/three/three.module.min.js";
import { makeParticles } from "./narr-chart3d-look.js";
import { pathOf } from "./narr-chart3d.js";
import { tracks } from "./narr-chart3d-theater.js";

const L = 48, N = 320, DX = L / N, DT = 1 / 60, TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const LIN = (rgb) => rgb.map(c => (c / 255) ** 2.2);
const QRGB = [[255, 58, 54], [48, 226, 88], [64, 116, 255]].map(LIN), PRO = LIN([255, 150, 90]), NEU = LIN([150, 175, 255]), ELE = LIN([255, 214, 90]), WHITE = [1, 1, 1];
// c speed, g stiffness (a field with it keeps its ripples in trains), b how soon they die, n thickness
const SAME = { c: 3.1, g: 0.5, b: 0.34, n: 0.02 }, OWN = [{ c: 4.4, g: 0.3, b: 0.26, n: 0.006 }, { c: 1.5, g: 0.5, b: 0.3, n: 0.05 }, { c: 3.2, g: 3.4, b: 0.22, n: 0.01 }];
const A0 = 0.56, BOX = [-10.5, 10.5, -7, 23];   // the balls' spacing, and where they are

export function makeFieldSim(cues) {
  const T = tracks(cues, "fs3"); if (!T.any) return null;
  const T0 = Math.min(...cues.filter(c => c.fs3).map(c => c.time)), when = (k) => cues.find(c => c.fs3?.[k])?.time ?? 1e9;
  const TS = when("crowd"), TP = when("pool"), TT = when("trio"), TN = when("nuc"), TA = when("atom"), TF = when("free"), TM = when("mol"), TH = when("hero");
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
        C.sort((a, b) => b[0] - a[0]); for (const [, x, y] of C) { let b = null, bd = 0.8; for (const o of s.B) { if (used.has(o)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } if (!b) continue; used.add(b); b.kind = "q"; b.f = f; b.x = b.px = x; b.y = b.py = y; b.crest = 1; b.born = TP + 1.1 + 1.2 * hash(n++, 21); } }
      for (const b of s.B) if (!used.has(b)) b.born = TS + 1.7 * hash(b.id, 22); s.hero.born = TP; }
    if (t >= TT && !s.done.trio) { s.done.trio = 1; const Q = s.B.filter(b => b.kind === "q"), start = Q.filter(b => b.f === 0).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
      for (const r of start) { const m = [r]; for (const f of [1, 2]) { const q = near(Q, r.x, r.y, 1, o => o.f === f && !o.g && !m.includes(o))[0]; if (q && q[0] < 2.1) m.push(q[1]); } if (m.length < 3) continue; const g = { id: s.G.length, m, x: 0, y: 0, vx: 0, vy: 0, t0: TT + (r === s.hero ? 0.3 : 2.6 * hash(r.id, 7)), live: 1, n: false, block: null, mate: null, el: [] }; m.forEach(b => { b.g = g; }); s.G.push(g); }
      s.hg = s.hero.g; }
    if (t >= TN && !s.done.nuc) { s.done.nuc = 1; const seeds = [...s.G].sort((a, b) => hash(a.id, 8) - hash(b.id, 8)), want = Math.round(s.G.length / 16), take = (c) => { const q = near(s.G, c.x, c.y, 4, o => !o.block && o !== s.hg); if (q.length < 4 || q[3][0] > 2.4) return; const bl = { id: s.blocks.length, g: q.map(e => e[1]), x: 0, y: 0, vx: 0, vy: 0, t0: TN + 0.4 + 1.8 * hash(c.id, 9), el: [], mate: null }; bl.g.forEach((g, i) => { g.block = bl; g.n = i > 1; }); s.blocks.push(bl); };
      take({ id: 1, x: s.hg.x + 1.5, y: s.hg.y + 1.2 }); for (const g of seeds) if (s.blocks.length < want && !g.block && g !== s.hg && !s.blocks.some(b => Math.hypot(b.g[0].x - g.x, b.g[0].y - g.y) < 2.6)) take(g); }
    if (t >= TA && !s.done.atom) { s.done.atom = 1; const free = s.B.filter(b => b.kind === "e"), nu = s.nuclei = [...s.blocks, ...s.G.filter(g => !g.block)]; nu.sort((a, b) => (b === s.hg) - (a === s.hg) || (b.g ? 1 : 0) - (a.g ? 1 : 0));
      for (const n of nu) for (let i = 0; i < (n.g ? 2 : 1); i++) { const q = near(free, n.x, n.y, 1, o => !o.nuc)[0]; if (!q) break; q[1].nuc = n; q[1].t0 = TA + 0.3 + 1.9 * hash(q[1].id, 10); n.el.push(q[1]); } }
    if (t >= TM && !s.done.mol) { s.done.mol = 1; const pair = (a, b) => { a.mate = b; b.mate = a; a.tm = b.tm = TM + 0.2 + 1.3 * hash(a.id, 13) * (a === s.hg ? 0 : 1); }; const he = near(s.blocks, s.hg.x, s.hg.y, 1, () => true)[0]; if (he) { pair(s.hg, he[1]); s.hhe = he[1]; } const H = s.nuclei.filter(n => !n.g); for (const h of H) { if (h.mate) continue; const q = near(H, h.x, h.y, 1, o => o !== h && !o.mate)[0]; if (q && q[0] < 2.3) pair(h, q[1]); } }
  }
  const diam = (b, t) => T.at(b.kind === "q" ? "q" : b.kind === "e" ? "e" : "l", t);
  const centre = (o, L0) => { let x = 0, y = 0, vx = 0, vy = 0; for (const b of L0) { x += b.x; y += b.y; vx += b.vx; vy += b.vy; } const n = L0.length; o.px = o.x; o.py = o.y; o.x = x / n; o.y = y / n; o.vx = vx / n; o.vy = vy / n; };
  function stepBalls(s, t) { const k = s.k, heat = T.at("heat", t), B = s.B, dq = T.at("q", t), de = T.at("e", t), dl = T.at("l", t), dp = T.at("p", t), solid = T.at("solid", t), CS = 0.75, NX = 60, cells = new Map();
    for (const b of B) { b.px = b.x; b.py = b.y; b.d = b.kind === "q" ? dq : b.kind === "e" ? de : dl; b.ax = b.ay = 0; if (t < b.born) continue; if (b.crest && t < TS + 1.2) { const u = s.u[b.f], e = 0.2, k = 30 * (1 - clamp((t - TS) / 1.2)); b.ax += k * (sample(u, b.x + e, b.y) - sample(u, b.x - e, b.y)) / (2 * e); b.ay += k * (sample(u, b.x, b.y + e) - sample(u, b.x, b.y - e)) / (2 * e); } if (b.kind === "l" && t > TF) continue; const key = Math.floor(b.y / CS) * NX + Math.floor(b.x / CS); (cells.get(key) || cells.set(key, []).get(key)).push(b); }
    // touching, they push; short of touching, the crowd still leans on them a little, so none clump by chance
    for (const [key, A] of cells) for (const o of [0, 1, NX - 1, NX, NX + 1]) { const C = cells.get(key + o); if (!C) continue; for (let i = 0; i < A.length; i++) for (let j = o ? 0 : i + 1; j < C.length; j++) { const a = A[i], b = C[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4, R = (a.d + b.d) / 2; let F = d < R ? 240 * (R - d) : 0; if (!a.g && !b.g && !a.nuc && !b.nuc && d < A0) F += 5 * (A0 - d); if (!F) continue; if (solid > 0.5 && a.g && a.g === b.g) F *= 0.3; const fx = F * dx / d, fy = F * dy / d; a.ax -= fx; a.ay -= fy; b.ax += fx; b.ay += fy; } }
    if (t > TT) { for (const g of s.G) centre(g, g.m); for (const n of s.blocks) centre(n, n.g);
      const RG = lerp(1.0, 1.32, clamp((t - TN) / 4)), G = s.G; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], dy = b.y - a.y; if (dy > RG || dy < -RG) continue; const dx = b.x - a.x, d = Math.hypot(dx, dy) || 1e-4, kin = a.block && a.block === b.block, mol = (a.block || a).mate === (b.block || b) && t > TM; if (kin || mol || d > RG || t < a.t0 || t < b.t0) { if (kin && d < dp * 0.92) { const F = 160 * (dp * 0.92 - d); for (const m of a.m) { m.ax -= F * dx / d; m.ay -= F * dy / d; } for (const m of b.m) { m.ax += F * dx / d; m.ay += F * dy / d; } } continue; } const F = 9 * (RG - d); for (const m of a.m) { m.ax -= F * dx / d; m.ay -= F * dy / d; } for (const m of b.m) { m.ax += F * dx / d; m.ay += F * dy / d; } }
      for (const g of s.G) { const on = clamp((t - g.t0) / 0.6); if (on <= 0) continue; for (const b of g.m) { const dx = g.x - b.x, dy = g.y - b.y, d = Math.hypot(dx, dy) || 1e-4; b.ax += on * (17 * Math.min(1, d / 0.05) * dx / d - 5 * dy / d * Math.min(1, d / 0.1) - 3.5 * (b.vx - g.vx)); b.ay += on * (17 * Math.min(1, d / 0.05) * dy / d + 5 * dx / d * Math.min(1, d / 0.1) - 3.5 * (b.vy - g.vy)); }
        if (g.block) { const n = g.block, q = clamp((t - n.t0) / 0.6), dx = n.x - g.x, dy = n.y - g.y, d = Math.hypot(dx, dy) || 1e-4; for (const b of g.m) { b.ax += q * (13 * Math.min(1, d / 0.08) * dx / d - 3 * (g.vx - n.vx)); b.ay += q * (13 * Math.min(1, d / 0.08) * dy / d - 3 * (g.vy - n.vy)); } } } }
    const all = (n) => n.g ? n.g.flatMap(g => g.m) : n.m, RA = T.at("ring", t, 0.42);
    if (t > TM) for (const n of s.nuclei) { if (!n.mate) continue; const o = n.mate, q = clamp((t - n.tm) / 0.8); if (q <= 0) continue; const dx = o.x - n.x, dy = o.y - n.y, d = Math.hypot(dx, dy) || 1e-4, F = q * clamp(14 * (d - RA * 1.35), -8, 8), sw = q * 0.5; for (const b of all(n)) { b.ax += F * dx / d - sw * dy / d - 1.5 * q * n.vx; b.ay += F * dy / d + sw * dx / d - 1.5 * q * n.vy; } }
    if (s.hg) for (const b of s.hg.m) { b.ax -= 5 * s.hg.x; b.ay -= 5 * s.hg.y; } else { s.hero.ax -= 30 * s.hero.x; s.hero.ay -= 30 * s.hero.y; }
    for (const b of B) { const lite = b.kind === "l", h = heat * (lite ? 2.2 : b.kind === "e" ? 1.5 : 1) * (b.g && t > b.g.t0 + 1 ? 0.35 : 1);
      if (lite && t > TF) { if (!b.fly) { const an = TAU * hash(b.id, 15); b.fly = [Math.cos(an), Math.sin(an), TF + 1.6 * hash(b.id, 16)]; } const u = clamp((t - b.fly[2]) / 0.7), v = 9 * u; b.vx = lerp(b.vx, b.fly[0] * v, 0.2 * u); b.vy = lerp(b.vy, b.fly[1] * v, 0.2 * u); b.x += DT * b.vx; b.y += DT * b.vy; continue; }
      if (t < b.born) continue; let fr = 1.6, kick = 16 * h;
      if (b.nuc && t > b.t0) { const n = b.nuc, on = clamp((t - b.t0) / 0.7), dx = b.x - n.x, dy = b.y - n.y, r = Math.hypot(dx, dy) || 1e-4, ex = dx / r, ey = dy / r, wx = b.vx - n.vx, wy = b.vy - n.vy, vr = wx * ex + wy * ey, vt = wy * ex - wx * ey, sg = n.g && n.el[1] === b ? 1 : 1, w = 4.2 * RA * sg, ar = clamp(70 * (RA - r), -26, 40) - 9 * vr - vt * vt / Math.max(r, 0.2), at = 5 * (w - vt); b.ax = on * (ar * ex - at * ey) + (1 - on) * b.ax; b.ay = on * (ar * ey + at * ex) + (1 - on) * b.ay; fr *= 1 - on; kick *= 1 - on; }
      b.ax += kick * (hash(b.id, k * 0.37 + 0.1) - 0.5) * 6; b.ay += kick * (hash(b.id, k * 0.37 + 0.6) - 0.5) * 6;
      if (b.x < BOX[0]) b.ax += 30 * (BOX[0] - b.x); if (b.x > BOX[1]) b.ax -= 30 * (b.x - BOX[1]); if (b.y < BOX[2]) b.ay += 30 * (BOX[2] - b.y); if (b.y > BOX[3]) b.ay -= 30 * (b.y - BOX[3]);
      b.vx = (b.vx + DT * b.ax) * (1 - fr * DT); b.vy = (b.vy + DT * b.ay) * (1 - fr * DT); const v = Math.hypot(b.vx, b.vy), M = 6; if (v > M) { b.vx *= M / v; b.vy *= M / v; } b.x += DT * b.vx; b.y += DT * b.vy; } }

  function to(t) { const want = Math.max(0, Math.ceil((t - T0) / DT)); if (!S || S.k > want) S = fresh();
    while (S.k < want) { const tt = T0 + S.k * DT; stepSheet(S, tt); if (tt >= TP - 0.02) { moments(S, tt); stepBalls(S, tt); } S.k++; }
    S.f = clamp(1 - (S.k - (t - T0) / DT)); return S; }

  // ---- the picture
  let three = null;
  function build() { const scene = new THREE.Scene(), parts = makeParticles(3900), data = new Float32Array(N * N * 4), tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const SH = { uH: { value: tex }, uC: { value: new THREE.Vector2() }, uD: { value: 1 }, uZ: { value: 0 }, uFog: { value: 1 }, uGain: { value: 1 }, uAb: { value: 0 } }, geo = new THREE.PlaneGeometry(1, 1, 460, 460);
    for (let f = 0; f < 3; f++) { const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...SH, uF: { value: f } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `uniform sampler2D uH; uniform vec2 uC; uniform float uD, uAb; uniform int uF; varying vec3 vW; varying vec2 vG; varying float vH;
        vec4 bic(vec2 p) { p = p * ${N}.0 - 0.5; vec2 f = fract(p), i = p - f; vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3; vec2 p0 = (i - 0.5 + w1 / a) / ${N}.0, p1 = (i + 1.5 + w3 / b) / ${N}.0;
          return (texture2D(uH, vec2(p0.x, p0.y) + 0.0) * a.x + texture2D(uH, vec2(p1.x, p0.y)) * b.x) * a.y + (texture2D(uH, vec2(p0.x, p1.y)) * a.x + texture2D(uH, vec2(p1.x, p1.y)) * b.x) * b.y; }
        float h(vec2 s) { vec4 v = bic(s / ${L}.0 + 0.5 + 0.5 / ${N}.0); return uF == 0 ? v.r : uF == 1 ? v.g : v.b; }
        void main() { vec2 q = position.xy; q *= uD * (1.6 + 26.0 * dot(q, q)); vec2 s = uC + q; float e = 0.09; vH = h(s); vG = vec2(h(s + vec2(e, 0.0)) - h(s - vec2(e, 0.0)), h(s + vec2(0.0, e)) - h(s - vec2(0.0, e))) / (2.0 * e);
          vW = vec3(s.x + float(uF - 1) * uAb, vH, -s.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `uniform int uF; uniform float uZ, uFog, uGain, uAb, uD; varying vec3 vW; varying vec2 vG; varying float vH;
        // one set of lines: a core and a glow, let go where they crowd
        float ln(float x, float sp, float w) { float X = x / sp, fw = fwidth(X), d = abs(fract(X + 0.5) - 0.5) / max(fw, 1e-6); return (exp(-d * d / (w * w)) + 0.16 * exp(-d / (3.2 * w))) * smoothstep(0.30, 0.10, fw); }
        void main() { vec2 s = vec2(vW.x - float(uF - 1) * uAb, -vW.z); float I = 0.0;
          for (int i = 0; i < 6; i++) { float sp = pow(3.0, float(i) - 3.0 + fract(uZ)); float k = log(sp) / log(3.0); float a = k < 0.0 ? 0.26 * smoothstep(-1.0, 0.0, k) : mix(0.26, 1.0, smoothstep(0.0, 1.0, k)); if (a < 0.004) continue; float w = mix(0.75, 1.35, smoothstep(0.0, 1.0, k)); I = max(I, a * max(ln(s.x, sp, w), ln(s.y, sp, w))); }
          vec3 V = normalize(cameraPosition - vW), n = normalize(vec3(-vG.x, 1.0, vG.y)), K = normalize(vec3(-0.5, 0.62, -0.62)); float sp = pow(max(dot(n, normalize(K + V)), 0.0), 60.0), fr = pow(1.0 - max(dot(n, V), 0.0), 3.0), vd = length(cameraPosition - vW);
          float body = 0.004 + 0.05 * sp + 0.028 * fr * smoothstep(0.02, 0.5, length(vG)) + 0.030 * smoothstep(0.15, 0.9, vH);
          vec3 c = uF == 0 ? vec3(1.0, 0.035, 0.03) : uF == 1 ? vec3(0.03, 1.0, 0.06) : vec3(0.05, 0.10, 1.0); float fog = exp(-vd * vd / (uFog * uFog));
          gl_FragColor = vec4(c * (I * (0.62 + 0.9 * smoothstep(0.1, 0.8, vH)) * uGain + body) * fog, 0.0); }` })); o.frustumCulled = false; o.renderOrder = -10 + f; scene.add(o); }
    scene.add(...parts.meshes); return { scene, parts, data, tex, SH }; }

  const cams = cues.filter(c => c.fcam3).sort((a, b) => a.time - b.time), keys = []; { let last = null; const vec = (k) => [k.x, k.y, Math.log(k.d), k.yaw, k.pitch]; for (const c of cams) { const k = { x: 0, y: 0, d: 20, yaw: 0, pitch: 40, ...(last || {}), ...c.fcam3 }; if (last) keys.push({ t: c.time, v: vec(last) }); keys.push({ t: last ? c.time + (c.fcam3.dur ?? 3) : c.time, v: vec(k) }); last = k; } } const path = pathOf(keys);
  const names = cues.filter(c => c.flabel3).flatMap(c => [c.flabel3].flat().map(q => ({ t: c.time, ...q }))), hush = cues.filter(c => "flabel3" in c).map(c => c.time);
  return {
    on: (t) => T.at("on", t), at: T.at,
    draw({ R, lens, cam, w, h, HH, t }) { const s = to(t), f = s.f, Z = three ||= build(), { parts, SH } = Z, mixp = (o) => [lerp(o.px, o.x, f), lerp(o.py, o.y, f)];
      for (let p = 0; p < N * N; p++) for (let c = 0; c < 3; c++) Z.data[p * 4 + c] = s.pu[c][p] + (s.u[c][p] - s.pu[c][p]) * f; Z.tex.needsUpdate = true;
      const [cx, cy, ld, yaw, pitch] = path(t), d = Math.exp(ld), ps = pitch * RAD, ys = yaw * RAD, F = [Math.sin(ys), 0, -Math.cos(ys)], hp = heroAt(t), fol = clamp(T.at("follow", t)), X = cx + hp[0] * fol, Y = cy + hp[1] * fol;
      cam.near = d * 0.03; cam.far = d * 30; cam.updateProjectionMatrix(); cam.position.set(X - F[0] * d * Math.cos(ps), d * Math.sin(ps), -Y - F[2] * d * Math.cos(ps)); cam.up.set(F[0] * 0.02, 1, F[2] * 0.02).normalize(); cam.lookAt(X, 0, -Y); cam.updateMatrixWorld();
      const fog = 2.7 * d + 3; SH.uC.value.set(X + F[0] * d * 0.5, Y - F[2] * d * 0.5); SH.uD.value = d; SH.uZ.value = T.at("gz", t); SH.uFog.value = fog; SH.uAb.value = T.at("ab", t, 0) * 0.0024 * d; SH.uGain.value = T.at("gain", t, 1);
      parts.u.uT.value = t; parts.u.uFog.value = fog; parts.u.uHeat.value = 0; parts.su.uPx.value = h / (2 * Math.tan(cam.fov * RAD / 2)); parts.su.uFoc.value = d; parts.begin();
      const H = (c, x, y) => lerp(sample(s.pu[c], x, y), sample(s.u[c], x, y), f), mean = (x, y) => (H(0, x, y) + H(1, x, y) + H(2, x, y)) / 3, solid = T.at("solid", t), dp = T.at("p", t);
      for (const b of s.B) { const u = clamp((t - b.born) / 0.45); if (u <= 0) continue; const grow = u < 1 ? 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2 : 1, D = diam(b, t) * grow, [x, y] = mixp(b), lost = b.kind === "q" && s.done.trio && !b.g ? 1 - ease((t - TT - 0.5 - 2.5 * hash(b.id, 17)) / 0.8) : 1; if (D * lost < 0.004) continue;   // (those left without partners go out, as nearly all did)
        const hop = u < 1 || t - b.born < 1.2 ? 0.35 * D * Math.sin(Math.PI * clamp((t - b.born) / 0.7)) : 0, yy = (b.kind === "q" ? H(b.f, x, y) : mean(x, y)) + D * 0.5 + hop;
        if (b.kind === "q") { const sh = 1 - solid; if (D * sh * lost > 0.004) parts.ball(x, yy, -y, D * lerp(1, 0.55, solid) * lost, solid > 0 ? b.g ? QRGB[b.f].map((c, i) => lerp(c, (b.g.n ? NEU : PRO)[i], solid * 0.7)) : QRGB[b.f] : QRGB[b.f], 0.5, b.id); }
        else if (b.kind === "e") { if (s.done.atom && !b.nuc) { const k = 1 - ease((t - TA - 1) / 1.5); if (k > 0.02) parts.ball(x, yy, -y, D * k, ELE, 0.6, b.id); continue; } parts.ball(x, yy, -y, D, ELE, 0.6, b.id);
          if (b.nuc && t > b.t0) { const [nx, ny] = mixp(b.nuc), a = Math.atan2(y - ny, x - nx), r = Math.hypot(x - nx, y - ny), lit = ease((t - b.t0 - 0.4) / 1.2); if (lit > 0.02 && r < 1.2) for (let i = 1; i < 34; i++) { const an = a - i * 0.13, qx = nx + r * Math.cos(an), qy = ny + r * Math.sin(an); parts.spark(qx, mean(qx, qy) + D * 0.4, -qy, 0.10 * lerp(1, 0.6, i / 34), ELE, 0.75 * lit * (1 - i / 35)); } } }
        else { const out = t > TF && b.fly ? clamp((t - b.fly[2]) / 0.6) : 0; if (Math.abs(x) > 26 || Math.abs(y) > 34) continue; parts.ball(x, yy + 0.5 * out, -y, D, WHITE, lerp(0.35, 1, out), b.id); if (D < 0.4) parts.spark(x, yy + 0.5 * out, -y, 0.34 * clamp(D / 0.12, 0.6, 1.6), WHITE, lerp(0.22, 0.8, out)); if (out > 0) for (let i = 1; i < 18; i++) parts.spark(x - b.fly[0] * 0.045 * i, yy + 0.5 * out, -(y - b.fly[1] * 0.045 * i), 0.12, WHITE, 0.45 * out * (1 - i / 18)); } }
      if (solid > 0.02) for (const g of s.G) { const [x, y] = mixp(g), D = dp * ease(solid * 1.3); parts.ball(x, mean(x, y) + D * 0.5, -y, D, g.n ? NEU : PRO, 0.45, 5000 + g.id); }
      parts.end(); lens.draw(Z.scene, cam, { t, focus: d, dof: 0.2, bloom: 0.10, vig: 0.6 });
      // where the named things are on the frame
      const V = new THREE.Vector3(), put = (o, D) => { const [x, y] = mixp(o); V.set(x, mean(x, y) + D * 0.5, -y).project(cam); const p = [(V.x + 1) * 360, (1 - V.y) * HH / 2]; const e = Math.tan(cam.fov * RAD / 2), z = -new THREE.Vector3(x, 0, -y).applyMatrix4(cam.matrixWorldInverse).z; return [...p, D * HH / (2 * z * e)]; }, out = [];
      for (const q of names) { const end = hush.find(x => x > q.t + 0.01) ?? 1e9, a = ease((t - q.t) / 0.45) * (1 - ease((t - end + 0.1) / 0.35)); if (a < 0.02) continue; const ob = q.of === "helium" ? s.blocks[0] : q.of === "neutron" ? s.G.find(g => g.n) : s.hg || s.hero; if (!ob) continue; const atom = s.done.atom && t > TA + 1, mol = q.of === "mol" && s.hhe; const D = atom ? 2 * T.at("ring", t, 0.42) : s.hg && t > TT + 1.5 ? 2 * T.at("q", t) * (1 - solid) + dp * solid * (q.of === "helium" ? 2 : 1) : T.at("q", t); const at = mol ? { px: (s.hg.px + s.hhe.px) / 2, py: (s.hg.py + s.hhe.py) / 2, x: (s.hg.x + s.hhe.x) / 2, y: (s.hg.y + s.hhe.y) / 2 } : ob; const [x, y, px] = put(at, D * (mol ? 1.7 : 1)); out.push({ ...q, a, x, y, px, age: t - q.t }); }
      return out; } };
}
