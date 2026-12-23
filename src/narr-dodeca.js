// "Infinity", seen from inside (the author, 2026-12-23: "let all flood in white. Then as I say 'infinity' let's make some 3d
// object … the dodecahedron space thing … render it in lines and we move from one to the other as if we are inside? Should
// be trippy. Then the lines move to become the clock").
//
// A space with no end, filled by dodecahedra: hyperbolic space, where twelve-faced rooms with square corners fit together
// eight to a corner, for ever ({5,3,4}; in our flat space they leave gaps, and in the closed one, Poincaré's, the rooms run
// out after 120). What is drawn is what an eye in there would see: light runs along that space's straight lines, so every
// edge of every room is a straight line on the frame. The eye goes through the middle of a face into the next room, turning
// a tenth of a turn on the way, which is exactly how the next room is set: the trip repeats without a seam.
//
//   drawSpace(ctx, { p, seen, fog, HH, cx, cy, ink, morph, to })   p rooms travelled; seen 0..1 how far the lines have come;
//   morph 0..1: the nearest lines slide to the segments `to` ([x0, y0, x1, y1, width]) and the rest go out.
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const PHI = (1 + Math.sqrt(5)) / 2, RIN = Math.atanh(5 ** -0.25), F = 430;   // the way from a room's middle to a face; the lens, in px (720 across)
const INKS = [22, 26, 44];
const hash = (i) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

// one room, a face straight ahead (z): its twelve face directions and its corners
function room() {
  const n = []; for (const a of [-1, 1]) for (const b of [-1, 1]) n.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]);
  const l = Math.hypot(1, PHI), N = n.map(v => v.map(x => x / l)), z = [0, 1 / l, PHI / l], y = [0, PHI / l, -1 / l], turn = (v) => [v[0], v[0] * 0 + v[1] * y[1] + v[2] * y[2], v[1] * z[1] + v[2] * z[2]], D = N.map(turn), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const C = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (dot(D[i], D[j]) > 0.4 && dot(D[j], D[k]) > 0.4 && dot(D[i], D[k]) > 0.4) { const v = [0, 1, 2].map(q => D[i][q] + D[j][q] + D[k][q]), h = Math.hypot(...v), u = v.map(x => x / h), R = Math.atanh(Math.tanh(RIN) / dot(D[i], u)); C.push({ f: [i, j, k], x: [...u.map(x => x * Math.sinh(R)), Math.cosh(R)] }); }
  const E = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) if (C[i].f.filter(q => C[j].f.includes(q)).length === 2) E.push([C[i].x, C[j].x]);
  return { D, E }; }

// every edge of the rooms within `far` of the first: rooms are found by reflecting in the faces
let EDGES = null;
function edges() { if (EDGES) return EDGES; const { D, E } = room(), ch = Math.cosh(RIN), sh = Math.sinh(RIN), M = D.map(d => { const n = [d[0] * ch, d[1] * ch, d[2] * ch, sh], J = [n[0], n[1], n[2], -n[3]]; return n.map((a, i) => J.map((b, j) => (i === j ? 1 : 0) - 2 * a * b)); });
  const mul = (A, B) => A.map(r => [0, 1, 2, 3].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j] + r[3] * B[3][j])), ap = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + r[3] * v[3]), key = (v) => v.map(x => Math.round(x * 50)).join();
  const I = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => +(i === j))), seen = new Set([key([0, 0, 0, 1])]), all = [I], FAR = Math.cosh(4.3); let edge = [I];
  while (edge.length) { const next = []; for (const A of edge) for (const m of M) { const B = mul(A, m), c = B.map(r => r[3]); if (c[3] > FAR) continue; const k = key(c); if (seen.has(k)) continue; seen.add(k); next.push(B); all.push(B); } edge = next; }
  const got = new Set(), out = []; for (const A of all) for (const [a, b] of E) { const p = ap(A, a), q = ap(A, b), k = key(p.map((x, i) => x + q[i])); if (got.has(k)) continue; got.add(k); out.push([p, q]); }
  return EDGES = out; }

// the eye `p` rooms along: the space moved by it, then turned to where it looks
function view(p, sway) { const f = p - Math.round(p), s = 2 * RIN * f, c = Math.cosh(s), h = Math.sinh(s), an = TAU / 10 * f, ca = Math.cos(an), sa = Math.sin(an), rx = 0.20 * Math.sin(0.83 * p + 0.4) * sway, ry = 0.26 * Math.sin(0.61 * p + 1.1) * sway, off = 0.16 * sway, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), ch = Math.cosh(off), sh = Math.sinh(off), rl = TAU / 10 * p + 0.35 * Math.sin(0.5 * p), cr = Math.cos(rl), sr = Math.sin(rl);
  return (v) => { let x = ca * v[0] + sa * v[1], y = -sa * v[0] + ca * v[1], z = c * v[2] - h * v[3], w = -h * v[2] + c * v[3];   // back along the way, and untwisted
    const X = ch * x - sh * w; w = -sh * x + ch * w; x = X;   // a little off the middle, so no corner comes straight at the eye
    [x, z] = [cy * x - sy * z, sy * x + cy * z]; [y, z] = [cx * y - sx * z, sx * y + cx * z]; [x, y] = [cr * x - sr * y, sr * x + cr * y]; return [x, y, z, w]; }; }

function lines(p, sway, cx, cy) { const V = view(p, sway), out = [], NZ = 0.045; let id = -1; for (const [a, b] of edges()) { id++; let A = V(a), B = V(b); if (A[2] < NZ * A[3] && B[2] < NZ * B[3]) continue;
    const cut = (P, Q) => { const u = (NZ * P[3] - P[2]) / ((Q[2] - P[2]) - NZ * (Q[3] - P[3])); return P.map((x, i) => x + (Q[i] - x) * u); }; if (A[2] < NZ * A[3]) A = cut(A, B); else if (B[2] < NZ * B[3]) B = cut(B, A);
    const mid = A.map((x, i) => (x + B[i]) / 2), nm = Math.sqrt(Math.max(1e-6, mid[3] ** 2 - mid[0] ** 2 - mid[1] ** 2 - mid[2] ** 2)), ds = (P) => { const n = Math.sqrt(Math.max(1e-6, P[3] ** 2 - P[0] ** 2 - P[1] ** 2 - P[2] ** 2)); return Math.acosh(Math.max(1, P[3] / n)); };
    out.push({ id, a: [cx + F * A[0] / A[2], cy - F * A[1] / A[2]], b: [cx + F * B[0] / B[2], cy - F * B[1] / B[2]], da: ds(A), db: ds(B), d: Math.acosh(Math.max(1, mid[3] / nm)) }); } return out; }

const clip = (s, HH) => { let [x0, y0] = s.a, [x1, y1] = s.b, u = 0, v = 1; const dx = x1 - x0, dy = y1 - y0; for (const [p, q] of [[-dx, x0 + 60], [dx, 780 - x0], [-dy, y0 + 60], [dy, HH + 60 - y0]]) { if (p === 0) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) { if (r > v) return null; if (r > u) u = r; } else { if (r < u) return null; if (r < v) v = r; } } return [x0 + dx * u, y0 + dy * u, x0 + dx * v, y0 + dy * v]; };
let PICK = null;   // which line goes to which piece of the clock: chosen once, where the trip ends
export function drawSpace(ctx, { p, pEnd, seen, sway = 1, HH, cx, cy, ink, morph = 0, to = [], alpha = 1 }) {
  const L = lines(p, sway, cx, cy), wide = (d) => clamp(15 / Math.sinh(d + 0.30), 0.7, 40), reach = 0.9 + 4.0 * seen, dim = (d) => Math.exp(-((d / 2.55) ** 4)) * clamp((reach - d) / 0.7) * clamp(d / 0.16);
  // near lines are ink; the further off, the more they take the colours a white light is made of
  const DEEP = [[0.7, INKS], [1.35, [70, 44, 190]], [1.9, [190, 50, 200]], [2.5, [245, 110, 150]], [3.2, [90, 200, 235]]], tone = (d) => { let i = 0; while (i < DEEP.length - 2 && DEEP[i + 1][0] < d) i++; const [a, A] = DEEP[i], [b, B] = DEEP[i + 1], u = clamp((d - a) / (b - a)); return A.map((x, k) => Math.round(lerp(x, B[k], u))); };
  let goal = null; if (morph > 0) { if (!PICK) { PICK = new Map(); const C = lines(pEnd, sway, cx, cy).map(s => ({ s, c: clip(s, HH) })).filter(q => q.c && Math.hypot(q.c[2] - q.c[0], q.c[3] - q.c[1]) > 26).sort((a, b) => a.s.d - b.s.d).slice(0, to.length * 2), free = new Set(C);
      to.forEach((g, i) => { let b = null, bd = 1e9; const gx = (g[0] + g[2]) / 2, gy = (g[1] + g[3]) / 2; for (const q of free) { const d = Math.hypot((q.c[0] + q.c[2]) / 2 - gx, (q.c[1] + q.c[3]) / 2 - gy); if (d < bd) { bd = d; b = q; } } if (b) { free.delete(b); PICK.set(b.s.id, i); } }); } goal = PICK; }
  ctx.save(); ctx.lineCap = "round"; L.sort((a, b) => b.d - a.d);
  // a beam, as wide at each end as it is near there
  const beam = (c, s, al, rgb) => { const X = s.b[0] - s.a[0], Y = s.b[1] - s.a[1], l2 = X * X + Y * Y || 1, at = (x, y) => clamp(((x - s.a[0]) * X + (y - s.a[1]) * Y) / l2), W = (u) => 1 / lerp(1 / wide(s.da), 1 / wide(s.db), u), w0 = W(at(c[0], c[1])) / 2, w1 = W(at(c[2], c[3])) / 2, dx = c[2] - c[0], dy = c[3] - c[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, an = Math.atan2(dy, dx); ctx.fillStyle = `rgba(${rgb},${al})`; ctx.beginPath(); ctx.arc(c[0], c[1], w0, an + Math.PI / 2, an + 1.5 * Math.PI); ctx.lineTo(c[2] - nx * w1, c[3] - ny * w1); ctx.arc(c[2], c[3], w1, an - Math.PI / 2, an + Math.PI / 2); ctx.closePath(); ctx.fill(); };
  const done = new Set(); for (const s of L) { const i = goal?.get(s.id), c = clip(s, HH); if (i == null) { const al = alpha * dim(s.d) * (1 - clamp(morph * 2.2)); if (!c || al < 0.012) continue; beam(c, s, al, tone(s.d)); continue; }
    done.add(i); const g = to[i], q = c || [...s.a, ...s.b].map(v => clamp(v, -400, HH + 400)), u = ease(morph * 1.35 - 0.35 * hash(i)), rev = (q[2] - q[0]) * (g[2] - g[0]) + (q[3] - q[1]) * (g[3] - g[1]) < 0, G = rev ? [g[2], g[3], g[0], g[1]] : g, arc = 60 * Math.sin(Math.PI * u) * (hash(i + 9) - 0.5), al = alpha * lerp(Math.max(dim(s.d), 0.25), 1, u), col = tone(s.d).map((x, k) => Math.round(lerp(x, INKS[k], u)));
    ctx.strokeStyle = `rgba(${col},${al})`; ctx.lineWidth = lerp(wide(s.d), g[4], u); ctx.beginPath(); ctx.moveTo(lerp(q[0], G[0], u) + arc, lerp(q[1], G[1], u) - arc); ctx.lineTo(lerp(q[2], G[2], u) + arc, lerp(q[3], G[3], u) - arc); ctx.stroke(); }
  to.forEach((g, i) => { if (!goal || done.has(i)) return; const al = alpha * ease(morph * 2 - 1); if (al < 0.01) return; ctx.strokeStyle = `rgba(${ink},${al})`; ctx.lineWidth = g[4]; ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[2], g[3]); ctx.stroke(); });
  ctx.restore(); }
