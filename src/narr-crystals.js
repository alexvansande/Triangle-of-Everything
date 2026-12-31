// The living screen of "It's all just pixels" in three dimensions (the author, 2026-12-28: "a computer screen made by bees, or
// maybe made of little bubbles… inside them they shine and expand upwards as they illuminate. Like a pattern of crystals";
// "actual 3d honeycombs, actually my favorite shape the rhombic dodecahedron"). One solid for all of it: rhombic dodecahedra
// packed as they pack, in layers seen down their three-fold axis, so a layer from above IS a hexagon grid (each hexagon closed by
// three rhombi, as bees close a cell), and the next layer sits in the hollows of the last (A B C A…).
//   units: a cell is 1 across; x, y in the layer, z up = time; a layer is a frame, LAYER high.
//   phases (T, seconds): dive, field, frame, light, limit · ring (six cells from the middle, a turn each, a cell tighter every turn)
//   · one · time (a layer a frame; the turns widen again) · side · back (out, the layer in the chart's colors, the triangle) ·
//   names, nEn, nTe, nWa · pixels (the triangle turns over, the colors with it: "quanta")
// Everything is a function of t.
import * as THREE from "./vendor/three/three.module.min.js";
import { makeLens, NOISE } from "./narr-chart3d-look.js";

const TAU = Math.PI * 2, SQ3 = Math.sqrt(3), LAYER = Math.sqrt(2 / 3), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * clamp(u), lg = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
const h1 = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, h2 = (a, b) => h1(a * 1.31 + b * 57.93 + 3.3);
const DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], dist = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const px = (q, r) => [q + r / 2, r * SQ3 / 2], OFF = [[0, 0], [0, SQ3 / 3], [0.5, SQ3 / 6]];   // (where the next layer sits: the hollows of this one)
const off = (k) => OFF[((k % 3) + 3) % 3];
export const WIDE = 6; const RINGS = 8;   // the first circle; the widest of the spiral

// ---- the clock: frames since the start; slow while they are counted
const F0 = 8.6, DOWN = () => { let n = 0; for (let k = RINGS; k > 1; k--) n += TURN(k); return n; };
export function clock(T, t) { const seg = [[0, F0], [T.frame ?? 1e9, 2.6], [T.limit ?? 1e9, F0], [T.ring ?? 1e9, DOWN() / Math.max(4, (T.one ?? 1e9) - (T.ring ?? 0))], [T.one ?? 1e9, F0], [T.time ?? 1e9, 12], [T.side ?? 1e9, 9], [(T.back ?? 1e9) + 0.3, 0]]; let n = 0; for (let i = 0; i < seg.length; i++) { const e = i + 1 < seg.length ? seg[i + 1][0] : 1e12; if (t > seg[i][0]) n += (Math.min(t, e) - seg[i][0]) * seg[i][1]; } return n; }

// ---- the pattern: a turn of each circle, a cell a frame; [q, r, ring]
// The cells nearest to a circle n across from the middle, in order: from five up it is no hexagon any more (the author, 2026-12-28: "we
// should draw our circles based on the closest equivalent of a circle in the hex grid"). One cell out they are the six neighbours.
const cellAt = (x, y) => { const r0 = y / (SQ3 / 2), q0 = x - r0 / 2, s0 = -q0 - r0; let q = Math.round(q0), r = Math.round(r0), s = Math.round(s0); const dq = Math.abs(q - q0), dr = Math.abs(r - r0), ds = Math.abs(s - s0); if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s; return [q + 0, r + 0]; };
const RC = new Map();
export const ringCells = (n) => { if (RC.has(n)) return RC.get(n); const one = []; for (let i = 0; i < 4000; i++) { const a = -TAU / 3 + TAU / 6 * i / 4000, c = cellAt(n * Math.cos(a), n * Math.sin(a)), p = one[one.length - 1]; if (!p || p[0] !== c[0] || p[1] !== c[1]) one.push(c); }
  if (one.length > 1) { const [a, b] = one[one.length - 1], [x, y] = px(a, b); if (Math.hypot(x - n * Math.cos(-TAU / 6), y - n * Math.sin(-TAU / 6)) < 0.3) one.pop(); }
  let L = []; for (let k = 0; k < 6; k++) for (let [q, r] of one) { for (let i = 0; i < k; i++) [q, r] = [-r, q + r]; L.push([q, r, n]); }
  for (let i = 0; i < L.length; i++) { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; if (L.length > 6 && dist(a[0] - b[0], a[1] - b[1]) <= 1) { L.splice(i, 1); i--; } }   // (no cell that only cuts a corner)
  RC.set(n, L); return L; };
// (from the smallest circle to the widest: a turn and a quarter of a spiral, a cell at a time)
let OPEN = null; const opening = () => { if (OPEN) return OPEN; const L = []; let last = ringCells(1)[5]; for (let i = 1; i <= 6000; i++) { const f = i / 6000, a = -TAU / 3 - TAU / 6 + TAU * (1 + 1 / 6) * f, R = 1 + (WIDE - 1) * sm(f), c = cellAt(R * Math.cos(a), R * Math.sin(a)); if (c[0] === last[0] && c[1] === last[1]) continue; L.push([...c, Math.max(1, R)]); last = c; }
  for (let i = 1; i < L.length - 1; i++) if (dist(L[i - 1][0] - L[i + 1][0], L[i - 1][1] - L[i + 1][1]) <= 1) { L.splice(i, 1); i--; } const z = ringCells(WIDE)[0], e = L[L.length - 1]; if (e[0] === z[0] && e[1] === z[1]) L.pop(); return OPEN = L; };
export const TURN = (n) => ringCells(n).length;
let PATH = null, PKEY = "";
function path(T) { const key = [T.ring, T.one, T.time].join(); if (key === PKEY) return PATH; const p = [], n0 = Math.floor(clock(T, T.ring)), nT = Math.floor(clock(T, T.time)); for (let k = RINGS; k > 1; k--) p.push(...ringCells(k)); while (n0 + p.length < nT || p[p.length - 1] !== ringCells(1)[5]) p.push(...ringCells(1)); p.push(...opening()); for (let i = 0; i < 24; i++) p.push(...ringCells(WIDE)); PKEY = key; return PATH = { n0, nT, p }; }
export const ringAt = (T, t) => { const { n0, p } = path(T), c = p[clamp(Math.floor(clock(T, t)) - n0, 0, p.length - 1)]; return c[2]; };

// ---- the solid: a stone (the author, 2026-12-28: "we start with a [rhombic dodecahedron] grid but we add some random change to each
// vertex so that while the overall grid is constant, each individual crystal is crooked and unique… a proper polished rock with light
// inside, and it's either transparent or gray when it's off"). Every corner of the lattice has its own nudge, the same for all the
// cells that meet there, so they stay face to face. A rhombus whose corners moved is two flat facets, creased along its short diagonal.
const EX = [Math.SQRT1_2, -Math.SQRT1_2, 0], EY = [1, 1, -2].map((v) => v / Math.sqrt(6)), EZ = [1, 1, 1].map((v) => v / SQ3), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rot3 = (v, k = 1) => [dot3(v, EX) * k, dot3(v, EY) * k, dot3(v, EZ) * k];
const glv = (v) => `vec3(${v.map((x) => x.toFixed(6)).join(",")})`, SIDES = []; for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) for (const s of [-1, 1]) for (const u of [-1, 1]) { const v = [0, 0, 0]; v[a] = s * Math.SQRT1_2; v[b] = u * Math.SQRT1_2; SIDES.push(rot3(v)); }
function solid(N) {
  const P = [], A = [], B = [], D = [], K = 1 / (2 * Math.SQRT2);
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) for (const s of [-1, 1]) for (const u of [-1, 1]) { const c = 3 - a - b, q = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]; q[0][a] = 2 * s; q[1][a] = s; q[1][b] = u; q[1][c] = 1; q[2][b] = 2 * u; q[3][a] = s; q[3][b] = u; q[3][c] = -1; const Q = q.map((v) => rot3(v, K));
    for (const [x, y, z] of [[0, 1, 3], [2, 3, 1]]) { const X = Q[x], n = new THREE.Vector3(...Q[y]).sub(new THREE.Vector3(...X)).cross(new THREE.Vector3(...Q[z]).sub(new THREE.Vector3(...X))), out = n.dot(new THREE.Vector3(...X)) > 0, [Y, Z] = out ? [Q[y], Q[z]] : [Q[z], Q[y]];
      const v = (i, k) => { P.push(i / N, k / N, 0); A.push(...X); B.push(...Y); D.push(...Z); }; for (let i = 0; i < N; i++) for (let k = 0; k < N - i; k++) { v(i, k); v(i + 1, k); v(i, k + 1); if (k < N - i - 1) { v(i + 1, k); v(i + 1, k + 1); v(i, k + 1); } } } }
  const g = new THREE.InstancedBufferGeometry(); for (const [k, d] of [["position", P], ["aA", A], ["aB", B], ["aD", D]]) g.setAttribute(k, new THREE.Float32BufferAttribute(d, 3)); return g;
}
const MAX = 170000;
function cells(N, glass, soft = false) {   // aP: where (x, y, z) and how large; aC: its color and how lit it is; aS: how much of it, how far it rises; aG: its neighbours' light, aH: from where
  const g = solid(N), at = (k, w) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * w), w); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }, aP = at("aP", 4), aC = at("aC", 4), aS = at("aS", 2), aG = at("aG", 3), aH = at("aH", 2);
  const u = { uT: { value: 0 }, uJ: { value: 0.2 }, uR: { value: 0 }, uP: { value: 0 }, uA: { value: 1 }, uQ: { value: 1 } };
  const TIP = `uniform float uR, uP; vec3 tip(vec3 v) { float c = cos(uR), s = sin(uR); return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z); } vec3 untip(vec3 v) { float c = cos(uR), s = sin(uR); return vec3(v.x, c * v.y + s * v.z, -s * v.y + c * v.z); }`;   // (the whole layer turned about the line across its middle)
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: glass || soft, depthWrite: !glass, depthTest: true, blending: glass ? THREE.AdditiveBlending : soft ? THREE.NormalBlending : THREE.NoBlending, side: glass ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: `attribute vec3 aA, aB, aD, aG; attribute vec4 aP, aC; attribute vec2 aS, aH; varying vec3 vP, vE, vG, vI; flat varying vec3 vF; varying vec4 vC; varying vec3 vK; varying vec2 vH; uniform float uJ; ${NOISE} ${TIP}
      const mat3 M = mat3(${glv(EX)}, ${glv(EY)}, ${glv(EZ)});
      vec3 nudge(vec3 w) { vec3 c = floor(M * w * ${(2 * Math.SQRT2).toFixed(6)} + 0.5); return (vec3(h31(c + 101.3), h31(c + 207.7), h31(c + 313.1)) - 0.5) * uJ; }   // (a corner of the lattice is a whole number: the same for every cell there)
      void main() { vec3 o = aP.xyz - vec3(0.0, 0.0, uP), a = aA + nudge(o + aA), b = aB + nudge(o + aB), d = aD + nudge(o + aD); float x = position.x, y = position.y, e = 2.0 * min(x, y);
        vec3 p = a + (b - a) * x + (d - a) * y; vF = normalize(cross(b - a, d - a)); float bev = 1.0 - smoothstep(0.0, 0.17, e); p *= 1.0 - 0.055 * bev * bev;   // a cut stone: its edges taken off a little
        vP = p; vI = floor(M * o * ${(2 * Math.SQRT2).toFixed(6)} + 0.5); vec3 w = o + p * aP.w + vec3(0.0, 0.0, aS.y); vE = (untip(cameraPosition - vec3(0.0, 0.0, uP)) - o - vec3(0.0, 0.0, aS.y)) / aP.w;
        w = tip(w) + vec3(0.0, 0.0, uP); vC = aC; vG = aG; vH = aH; vK = vec3(e, aS.x, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec3 vP, vE, vG, vI, vK; flat varying vec3 vF; varying vec4 vC; varying vec2 vH; uniform float uA, uT, uQ; ${NOISE} ${TIP}
      const vec3 S[12] = vec3[12](${SIDES.map(glv).join(",")});
      float box(vec3 d, vec3 c, vec3 r, vec2 s) { c = normalize(c); r = normalize(r - c * dot(r, c)); vec3 q = cross(c, r); float z = dot(d, c); vec2 a = abs(vec2(dot(d, r), dot(d, q))) / max(z, 0.01) - s; float k = max(a.x / s.x, a.y / s.y); return z > 0.0 ? smoothstep(0.35, -1.0, k) * (0.35 + 0.65 * smoothstep(0.25, -0.75, a.x / s.x)) : 0.0; }
      vec3 room(vec3 d) { d = tip(d); return vec3(0.030, 0.034, 0.042) * (1.0 + 1.2 * d.z) + uQ * vec3(1.0, 0.97, 0.92) * 2.1 * box(d, vec3(-0.75, 0.45, 0.75), vec3(0.3, 1.0, 0.0), vec2(0.50, 0.22)) + uQ * vec3(0.62, 0.78, 1.0) * 1.0 * box(d, vec3(0.9, -0.15, 0.6), vec3(0.1, 1.0, 0.1), vec2(0.8, 0.10)); }   // the lamps of a jeweller's table
      vec3 side(int k) { return normalize(S[k] + 0.30 * (vec3(h31(vI + float(k) * 3.7 + 11.0), h31(vI + float(k) * 5.1 + 41.0), h31(vI + float(k) * 7.3 + 71.0)) - 0.5)); }
      void main() { float e = vK.x, lit = vC.w, bev = 1.0 - smoothstep(0.0, 0.19, e); vec3 n = normalize(mix(vF, normalize(vP), 0.16 + 0.60 * bev) + 0.05 * (vec3(vn((vP + vI) * 3.1), vn((vP + vI) * 3.1 + 9.0), vn((vP + vI) * 3.1 + 21.0)) - 0.5)), V = normalize(vE - vP); if (dot(n, V) < 0.0) n = normalize(n - 1.02 * dot(n, V) * V); vec3 c = vC.rgb; float F = 0.045 + 0.955 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
        ${glass ? `float f = pow(1.0 - abs(dot(normalize(vF), V)), 2.0), a = (0.02 + 0.22 * f + 0.55 * bev * bev) * uA * vK.y; gl_FragColor = vec4(mix(c, vec3(0.5), 0.6) * a, 1.0);` : `
        // into the stone: the ray bends, crosses it, and turns on the facets of the far side
        vec3 d = refract(-V, n, 1.0 / 1.52), p = vP, see = vec3(0.0); float w = 1.0, len = 0.0, heart = 0.0, haze = 0.0, cut = 1.0;
        for (int b = 0; b < 3; b++) { float t = 9.0; int hit = 0; vec3 hn = -d; for (int k = 0; k < 12; k++) { vec3 s = side(k); float q = dot(s, d); if (q > 0.001) { float x = max(0.0, (0.5 - dot(s, p)) / q); if (x < t && x > 0.0005) { t = x; hn = s; hit = k; } } } if (t > 8.0) break;
          vec3 mid = p + d * clamp(-dot(p, d), 0.0, t); heart += w * exp(-dot(mid, mid) * 11.0); haze += w * t; for (int i = 0; i < 3; i++) { vec3 z = p + d * t * (float(i) + 0.5) / 3.0; float v = vn((z + vI * 0.731) * 5.0), g = abs(v - 0.5); len += w * t * (0.05 + 0.42 * smoothstep(0.55, 0.9, vn((z + vI * 1.37) * 2.3)) + 0.40 * smoothstep(0.03, 0.0, g)) / 3.0; }   // (clouds and veins)
          cut *= 0.72 + 0.56 * h31(vI + float(hit) * 2.3); p += d * t; vec3 o = refract(d, -hn, 1.52); float r = dot(o, o) < 0.01 ? 1.0 : 0.06; if (r < 1.0) see += w * 0.94 * cut * (room(o) * smoothstep(-0.1, 0.3, o.z) * 1.25 + vec3(0.030, 0.034, 0.040) * (0.4 + uQ) * (1.2 + o.z) + vG * (0.25 + 0.75 * max(0.0, dot(o.xy, vH)))); w *= r * 0.86; d = reflect(d, hn); }
        vec3 gray = vec3(0.60, 0.64, 0.70), off = see * exp(-1.1 * len) * vec3(0.90, 0.95, 1.0) + gray * len * (0.10 + 0.9 * vG);
        float hot = clamp(lit, 0.0, 1.4); vec3 glow = c * hot * cut * (1.25 * heart + 0.55 * haze + 0.9 * len) + vec3(1.0, 0.97, 0.92) * 0.55 * hot * hot * heart * heart;
        float ao = mix(0.30, 1.0, smoothstep(0.0, 0.16, e)) * mix(0.45, 1.0, smoothstep(-0.35, 0.25, vP.z)); vec3 skin = room(reflect(-V, n)) * F * 2.6 + room(reflect(-V, n)) * 0.06;
        gl_FragColor = vec4(((off * (1.0 - F) + glow) * ao + skin * mix(0.6, 1.0, ao)) * vK.y, uA);`} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; let n = 0; const Z = [0, 0, 0], Z2 = [0, 0];
  return { o, u, start() { n = 0; }, add(x, y, z, k, c, lit, a = 1, up = 0, near = Z, from = Z2) { if (n >= MAX) return; aP.array.set([x, y, z, k], 4 * n); aC.array.set([c[0], c[1], c[2], lit], 4 * n); aS.array.set([a, up], 2 * n); aG.array.set(near, 3 * n); aH.array.set(from, 2 * n++); }, end() { g.instanceCount = n; for (const [a, w] of [[aP, 4], [aC, 4], [aS, 2], [aG, 3], [aH, 2]]) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * w); a.needsUpdate = true; } o.visible = n > 0; } };
}
const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360 / 360; const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l), v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return [f(0), f(8), f(4)]; };

// ---- the chart's own painting (public/tiles level 2), read a pixel at a time: the crystals blink in its colors at the end
const TILE = { z: 2, n: 4, sx: 46.1 * 2, sy: 43.5 * 2, rMin: -78.09110629067244, mMax: 132.3287356321839 }; let PAINT = null, left = -1;
const loadPaint = () => { if (left >= 0) return; const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }); c.width = c.height = 512; left = 0; for (let i = 0; i < TILE.n; i++) for (let j = 0; j < TILE.n; j++) { left++; const im = new Image(), done = () => { left--; if (!left) PAINT = x.getImageData(0, 0, 512, 512).data; }; im.onload = () => { x.drawImage(im, i * 128, j * 128, 128, 128); done(); }; im.onerror = done; im.src = `${import.meta.env.BASE_URL}tiles/z2/tile_${i}_${j}.webp`; } };
export const crystalsPending = () => { loadPaint(); return left > 0 ? 1 : 0; };
const APEX = [-32.79, -4.66], TOP = [26.9, 55.03], LOW = [28.1, -65.5], MID = [-2.35, -4.95];   // the triangle, and its middle
const TW = 0.76, TY = 0.72;   // the triangle on the picture: how much of its width, and how much flatter than on the chart
const inside = (r, m) => { const s = (P, Q) => (Q[0] - P[0]) * (m - P[1]) - (Q[1] - P[1]) * (r - P[0]), a = s(APEX, TOP), b = s(TOP, LOW), c = s(LOW, APEX); return (a > 0) === (b > 0) && (b > 0) === (c > 0); };
const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
function paint(r, m, inv = 0) { const u = (r - TILE.rMin) / (TILE.sx * TILE.n) * 512 | 0, v = (TILE.mMax - m) / (TILE.sy * TILE.n) * 512 | 0; if (!PAINT || u < 0 || v < 0 || u > 511 || v > 511) return [0.02, 0.02, 0.05]; const i = 4 * (v * 512 + u), c = [PAINT[i], PAINT[i + 1], PAINT[i + 2]], hi = Math.max(...c), lo = Math.min(...c); const d = c.map((x) => lerp(lin(x), lin(hi + lo - x), inv)), g = (d[0] + d[1] + d[2]) / 3, e = d.map((x) => Math.max(0, g + (x - g) * 2.4)), top = Math.max(...e, 1e-4); return e.map((x) => x / top * lerp(0.75, 1.6 * top, 0.35)); }   // turned over: the opposite color, as bright

// ---- names that stand in the picture, and the lines of the triangle
const HI = 3;
function plate(txt, color = "#ffffff") { const c = document.createElement("canvas"), x = c.getContext("2d"), F = '700 150px "Barlow Condensed", "Arial Narrow", sans-serif'; x.font = F; c.width = Math.ceil(x.measureText(txt).width) + 40; c.height = 190; x.font = F; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, c.width / 2, 98); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  // a stack of the same letters: they have a side
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(c.width / 190, 1), mats = []; for (let i = 0; i < 7; i++) { const front = i === 6, m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, color: new THREE.Color().setScalar(front ? 1 : 0.22) }), o = new THREE.Mesh(geo, m); o.position.z = (i - 6) * 0.035; o.renderOrder = 20 + i; g.add(o); mats.push(m); } g.userData = { mats, w: c.width / 190 }; return g; }
const alpha = (g, a) => { g.visible = a > 0.01; g.userData.mats.forEach((m) => { m.opacity = a; }); };

let G = null;
function make() {
  const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 4000); cam.up.set(0, 0, 1); const near = cells(6, false), far = cells(3, false), glass = cells(3, true); glass.o.renderOrder = 5; const veil = cells(6, false, true); veil.o.renderOrder = 2; scene.add(near.o, far.o, veil.o, glass.o);
  const tri = new THREE.Group(); scene.add(tri); const lineM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.5), transparent: true, depthTest: false, depthWrite: false }), bars = [0, 1, 2].map(() => { const o = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), lineM); o.renderOrder = 19; tri.add(o); return o; });
  const names = {}, put = (k, s, x, y, turn, size = 1, color) => { const g = plate(s, color); g.position.set(x, y, 0.4); g.rotation.z = turn; g.scale.setScalar(size); tri.add(g); names[k] = g; };
  names.make = () => { names.make = null; const x = 0.5, y = 0.62; put("mass", "mass", -x, 0.0, Math.PI / 2); put("energy", "energy", x, 0.0, -Math.PI / 2); put("size", "size", -0.24, -y, 0); put("wavelength", "wavelength", 0.17, -y, 0); put("time", "time", -0.24, y, 0); put("density", "density", 0.17, y, 0); put("one", "1", -0.42, 0, 0, 1, "#ffd54f"); put("q1", "quanta  →", 0, -y, 0, 1, "#ffd54f"); put("q2", "quanta  →", -x, 0, Math.PI / 2, 1, "#ffd54f"); };
  return { cv, R, scene, cam, near, far, veil, glass, tri, bars, lineM, names, lens: makeLens(R) };
}

// the camera: what it looks at, how wide (cells across the picture), how far it leans (0 from above … 90° from the side), round
function view(T, t, land) { const on = (k, d, o = 0) => T[k] == null ? 0 : sm((t - T[k] - o) / d), z = on("time", 1e-3), L = clock(T, t) - (T.time == null ? 0 : clock(T, T.time));
  let wide = lerp(46, 17, on("field", 5.0)); wide = lerp(wide, 7.5, on("frame", 1.6)); wide = lerp(wide, 15, on("limit", 2.6)); wide = lerp(wide, 21, on("ring", 1.6)); if (is(T, t, "ring")) wide = lerp(wide, 7.0, sm((t - T.ring - 5) / (T.one - T.ring - 4))); wide = lerp(wide, 20, on("time", 4.2)); wide = lerp(wide, 37, on("side", 2.8)); const w1 = lg(1, 2.35, on("back", 8.5)) * lg(1, 1.3, sm((t - (T.pixels ?? 1e9)) / 5)); wide *= w1; if (land) wide *= lerp(lerp(lerp(1.35, 2.4, on("ring", 1.6)), 1.6, on("time", 4)), 1.6, on("back", 4)) * lerp(lerp(1, 1.72, on("side", 3.4)), 1, on("back", 4));   // (from the side, wide enough for a whole wavelength and the end it grows from: the author, 2026-12-30; a wide frame: the circle, the spiral and the triangle fit its height)
  let lean = lerp(38, 27, on("field", 5)); lean = lerp(lean, 25, on("frame", 1.6)); lean = lerp(lean, 27, on("limit", 2.6)); lean = lerp(lean, 23, on("ring", 1.8)); lean = lerp(lean, 40, on("one", 2)); lean = lerp(lean, 57, on("time", 4)); lean = lerp(lean, 86, on("side", 2.4)); lean = lerp(lean, 13, on("back", 4.2)); lean = lerp(lean, 5, sm((t - (T.pixels ?? 1e9)) / 4)); const end = T.away == null ? 0 : sm((t - T.away) / 17); lean = lerp(lean, 24, end);   // (`away`: the last seconds, only music; the picture leans back and draws slowly away)
  const turn = -0.25 + 0.028 * (t - (T.dive ?? 0)), az = lerp(turn, lerp(0, TAU, Math.round(turn / TAU)), on("back", 4)), lift = lerp(0, lerp(-9, land ? -16.6 : -20, on("side", 2.6)), on("time", 5)) * (1 - on("back", 3.6)), far = lg(1, 1.36, end), follow = is(T, t, "frame") && !is(T, t, "ring") ? on("frame", 1) * (1 - on("limit", 1.2)) : 0;
  return { wide, lean: lean * Math.PI / 180, az, z: z ? L * LAYER : 0, lift, follow, far }; }
const is = (T, t, k) => T[k] != null && t >= T[k];

// draws the screen at t; returns { canvas, at(q, r, z) → [x, y] in the picture (0..1) }
export function drawCrystals(W, H, T, t) {
  G ||= make(); if (G.names.make) G.names.make(); loadPaint(); const { R, cam, scene, near, far, veil, glass, lens } = G; if (G.cv.width !== W || G.cv.height !== H) { R.setSize(W, H, false); } lens.size(W, H);
  const still = globalThis.__crystalStill, on = (k, d, o = 0) => T[k] == null ? 0 : sm((t - T[k] - o) / d), v = { ...view(T, t, W > H), ...still?.view }, fr = clock(T, t), n = Math.floor(fr), u = fr - n, timed = is(T, t, "time"), ringed = is(T, t, "ring"), { n0, nT, p } = path(T), K = timed ? n - nT : 0;
  const back = on("back", 5), turnA = sm((t - (T.pixels ?? 1e9) - 0.15) / 2.3) * Math.PI, over = turnA > Math.PI / 2, z0 = K * LAYER;
  const fov = 30 * Math.PI / 180, D = v.far * v.wide / 2 / Math.tan(fov / 2) / (W / H), tz = v.z + v.lift, tx = 0, ty = 0; cam.fov = 30; cam.aspect = W / H; cam.near = Math.max(0.5, D * 0.2); cam.far = D * 4 + 120;
  const s = Math.sin(v.lean), c = Math.cos(v.lean); cam.position.set(tx + D * s * Math.sin(v.az), ty - D * s * Math.cos(v.az), tz + D * c); cam.up.set(-Math.sin(v.az) * c, Math.cos(v.az) * c, s); cam.lookAt(tx, ty, tz); const sh = 0.08; cam.setViewOffset(W, H, W * 0.25 * clamp((v.far - 1) / 0.36), H * sh * (1 - back * 0.55), W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  near.start(); far.start(); veil.start(); glass.start();
  // what is lit in the layer of now: a cell → [how much, hue]
  const L = new Map(), put = (q, r, a, h) => { const k = q + "," + r, o = L.get(k); if (!o || o[0] < a) L.set(k, [a, h]); }, tail = (j, len) => { const a = j <= 0 ? 0 : (j - 1 + u) / len; return j < 0 || a >= 1 ? 0 : (1 - a) ** 1.6 * (j === 0 ? sm(u * 3 + 0.25) : 1); };   // (it thins out to nothing: no last cell to be seen)
  const many = on("field", 1.2) * (1 - on("ring", 1.0)), one = on("frame", 0.7) * (1 - on("limit", 0.8)); if (many > 0.02) for (let i = 0; i < 26; i++) { const Lp = 84, s0 = n + Math.floor(h1(i) * Lp), run = Math.floor(s0 / Lp), k = s0 % Lp, dr = DIR[Math.floor(h2(i, run) * 6)], [a, b] = DIR[(DIR.indexOf(dr) + 2) % 6], w = Math.floor((h2(run, i + 3) - 0.5) * 24), A = many * (1 - 0.94 * one) * sm(k / 6) * sm((Lp - k) / 24); for (let j = 0; j < 25; j++) { const m = k - j - 36; put(dr[0] * m + a * w, dr[1] * m + b * w, A * tail(j, 22), (i * 57 + 5 * (n - j)) % 360); } }
  if (one > 0.02) { const Lp = 15, k0 = n - Math.floor(clock(T, T.frame)) + 3; for (let j = 0; j < 9; j++) { const m = (((k0 - j) % Lp) + Lp) % Lp - 6; if (m <= (k0 % Lp + Lp) % Lp - 6) put(m, 0, one * tail(j, 7.5), 42 - 3 * j); } }
  const hue = (k) => (k * 7 + 180) % 360, calm = back; if (ringed) { const len = lerp(lerp(34, 15, sm((t - T.ring) / ((T.one ?? 1e9) - T.ring))), 4.4, on("one", 2)); for (let j = 0; j < 36; j++) { const k = n - j - n0; if (k >= 0 && p[k] && !(timed && n - j >= nT)) put(p[k][0], p[k][1], tail(j, len), hue(k)); } }
  if (still) { L.clear(); for (const c of still.cells) put(...c); }   // (a still's own pattern, [q, r, how much, hue], and view: video/thumbnails/src/long-07-pixels-still.mjs)
  // the layer that is all there is: solid until time comes in; then it goes clear and stays behind ("lets just fade all of the current time
  // layer", the author, 2026-12-28), and only what is lit is seen, climbing. For the chart it comes back, solid
  const rad = v.wide * 0.5 / Math.min(1, W / H) + 4, chartOn = back > 0 || is(T, t, "back"), solidA = timed ? (chartOn ? on("back", 1.5) : 1 - on("time", 1.7)) : 1, sheetZ = chartOn ? z0 : 0, [ox, oy] = [0, 0], hx = (v.wide * 0.66 + 3) * lerp(1, 2.0, (v.far - 1) / 0.36), hy = Math.min(150, (v.wide * H / W * 0.6 + 3) / Math.max(0.42, c)) * (W > H ? 1.35 : 1);
  const ca = Math.cos(v.az), sa = Math.sin(v.az), wT = v.wide * (W > H ? 0.41 : 1), unit = 64 / (wT * TW), many2 = v.wide > 34, set = solidA < 0.995 ? veil : many2 ? far : near, reach = chartOn ? rad * 1.7 * lerp(1, 1.5, (v.far - 1) / 0.36) : Math.max(6.5, rad * 1.6);   // unit: powers of ten to a cell, so that the triangle fills the picture
  const nr = Math.ceil((hx + hy) / (SQ3 / 2)); if (solidA > 0.004) for (let r = -nr; r <= nr; r++) for (let q = -Math.ceil(hx + hy + r / 2); q <= Math.ceil(hx + hy - r / 2); q++) { let [x, y] = px(q, r); const X = x * ca + y * sa, Y = -x * sa + y * ca; if (Math.abs(X) > hx || Math.abs(Y) > hy) continue; const d = Math.hypot(x, y), edge = clamp((reach - d) / 2.2); if (edge < 0.02) continue; x += ox; y += oy;
    const o = chartOn ? null : L.get(q + "," + r), a = o ? o[0] : 0, s2 = h2(q, r), sp = (0.5 + 0.9 * s2), tw = Math.max(0, Math.sin(t * sp + s2 * 40)) ** 5; let col = hsl(200 + 52 * h2(r, q + 7) + 22 * Math.sin(0.3 * t), 0.75, 0.55), lit = a * 1.15 + 0.035 * tw * (1 - one); if (a > 0) { const hc = hsl(o[1], 0.75, 0.55), k = sm(a / 0.3); col = col.map((w, i) => lerp(w, hc[i], k)); }
    if (chartOn) { const R0 = MID[0] + x * unit, M0 = MID[1] + y * unit / TY, M1 = over ? 2 * MID[1] - M0 : M0, I = inside(R0, M1), pc = paint(R0, M1), g = I ? 0.8 : 0.10, bl = Math.max(0, Math.sin(t * (1.2 + 2.6 * s2) + s2 * 60)) ** 3, D1 = Math.hypot(R0 - APEX[0], M1 - APEX[1]), hot = I ? Math.exp(-D1 / 3.2) : 0, warm = I ? Math.exp(-D1 / 9) : 0; col = pc.map((w, i) => lerp(w * g + 0.004 + warm * [0.5, 0.3, 0.12][i], 1, hot)); lit = (I ? 0.30 + 0.70 * bl : 0.012 + 0.05 * bl) + 0.5 * warm + 0.9 * hot; }
    let nb, from; if (!chartOn) { nb = [0, 0, 0]; let fx = 0, fy = 0; for (const [dq, dr] of DIR) { const w = L.get((q + dq) + "," + (r + dr)); if (!w) continue; const hc = hsl(w[1], 0.75, 0.55), [ex, ey] = px(dq, dr); for (let i = 0; i < 3; i++) nb[i] += 0.30 * w[0] * hc[i]; fx += ex * w[0]; fy += ey * w[0]; } const m = Math.max(1, Math.hypot(fx, fy)); from = [fx / m, fy / m]; }   // (a lit stone lights the ones it touches, from its side)
    set.add(x, y, sheetZ, 1, col, lit, edge, 0.16 * a, nb, from); }
  if (timed && !(back > 0.985)) for (let j = 1; j >= 0; j--) { const w = p[n - n0 - j], h = (j ? sm(u / 0.35) : sm((u - 0.35) / 0.4)) * (1 - on("back", 1.3)); if (w && h > 0.02) { const [x, y] = px(w[0], w[1]), [ax, ay] = off(K); near.add(x + ax, y + ay, z0, 1.02, hsl(hue(n - n0 - 0.5 * j), 0.8, 0.55), (j ? 0.95 : 1.15) * h, h); } }
  // what was: a layer a frame below, its cells glass, its light still there
  if (timed && back < 0.985) { const first = Math.max(1, K - Math.ceil(lerp(44, 92, on("side", 2)))), dim = 1 - on("back", 1.5); for (let k = first - 1; k < K; k++) { const [ax, ay] = off(k), i = nT + k - n0, age = K - k + u, z = k * LAYER, end = first <= 1 ? 1 : sm((k - first + 2 - u) / 15), ringN = p[i]?.[2] ?? 1, rg = Math.max(ringN + 1.5, 3); if (!end) continue;
      const m0 = Math.ceil(rg * 1.16); for (let r = -m0; r <= m0; r++) for (let q = -m0; q <= m0; q++) { const [x, y] = px(q, r), dd = Math.hypot(x, y); if (dd > rg || dd <= rg - 0.9) continue; const sh1 = h2(q + 13 * k, r), face = clamp(0.5 + (x * sa - y * ca) / rg) * sm((K - k - 1 + u) / 3); if (face < 0.05) continue; glass.add(x + ax, y + ay, z, 0.97, hsl(215 + 40 * sh1, 0.7, 0.55), 0, end * dim * face * (0.10 + 0.10 * sh1) * lerp(1, 0.8, on("side", 2))); }
      for (let j = 0; j < 2; j++) { const w = p[i - j]; if (!w) continue; const [x, y] = px(w[0], w[1]); near.add(x + ax, y + ay, z, 1.02, hsl(hue(i - 0.5 * j), 0.85, 0.55), (j ? 0.8 : 0.95) * end * lerp(1, 0.8, clamp(age / 60)) * dim, dim); } } }
  for (const m of [near, far, veil, glass]) { m.end(); m.u.uR.value = chartOn && m !== glass ? (over ? turnA - Math.PI : turnA) : 0; m.u.uP.value = m === glass || m === near && timed ? 0 : sheetZ; m.u.uT.value = t; m.u.uQ.value = lerp(1, 0.22, back); } glass.u.uA.value = 1; veil.u.uA.value = solidA;
  // the triangle over it, and its names; all of it turns over together, and we see the other side
  const A = on("back", 1.2, 1.6), tri = G.tri; tri.visible = A > 0.01; if (tri.visible) { const w = wT, q = (r, m) => [(r - MID[0]) / 64 * w * TW, (m - MID[1]) / 64 * w * TW * TY, 0], P = [q(...APEX), q(...TOP), q(...LOW)], f = turnA, fc = over ? f - Math.PI : f, f1 = 0.16 * Math.sin(0.5 * t) * (1 - sm((t - (T.back ?? 0)) / 9)); tri.position.set(0, -Math.sin(fc) * w * 0.05, z0 + Math.cos(fc) * w * 0.05); tri.rotation.set(f + f1 + 0.05 * Math.sin(0.7 * t), 0.13 * Math.sin(0.55 * t + 1), 0);
    G.bars.forEach((b, i) => { const a = new THREE.Vector3(...P[i]), e = new THREE.Vector3(...P[(i + 1) % 3]), g = sm((t - T.back - 1.6 - 0.45 * i) / 0.8), m = a.clone().lerp(e, g), L2 = Math.max(1e-3, m.distanceTo(a)); b.position.copy(a).lerp(m, 0.5); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), m.clone().sub(a).normalize()); b.scale.set(w * 0.0042, L2, w * 0.0042); }); G.lineM.opacity = A;
    const flipped = f > Math.PI / 2, S0 = w * 0.085, N = G.names, place = (k, x, y, a, turn, mir) => { const g = N[k]; g.position.set(x * w, y * w, 0); g.scale.setScalar(S0); g.rotation.set(mir ? Math.PI : 0, 0, turn); alpha(g, a); }; const yb = 0.59, xb = 0.435, old = flipped ? 0 : 1, no = 1 - 0.55 * on("nope", 0.5), lt = (k, d = 0.45) => old * no * (0.5 * A + 0.5 * on(k, d)); place("mass", -xb, 0.2, lt("names"), Math.PI / 2); place("energy", xb + 0.005, 0, lt("nEn"), -Math.PI / 2); place("size", -0.27, -yb, old * no * A * 0.75, 0); place("wavelength", 0.2, -yb, lt("nWa"), 0); place("time", -0.27, yb, old * no * A * 0.75, 0); place("density", 0.2, yb, old * no * A * 0.75, 0);
    place("one", -0.408, 0.004, flipped ? on("names", 0.5) : 0, 0, flipped); N.one.scale.setScalar(S0 * 1.5); const qa = flipped ? 1 : 0; place("q1", 0.0, yb, qa, 0, true); place("q2", -xb, -0.2, qa, Math.PI / 2, true); }
  lens.draw(scene, cam, { t, dof: 1.5 * on("field", 2) * (1 - on("time", 1.5)), focus: D, bloom: lerp(0.34, 0.22, back), vig: 0.55 });
  const V = new THREE.Vector3(); return { canvas: G.cv, now: z0, wide: v.wide, at: (x, y, z = z0) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2, (1 - V.y) / 2]; }, fr, n, K, u, n0, nT, p, off, frame0: clock(T, T.frame ?? 0), head: () => { const w = p[n - n0]; if (!w) return null; const f = (i) => { const c = p[clamp(i, 0, p.length - 1)], [a, b] = px(c[0], c[1]), [x, y] = timed ? off(i + n0 - nT) : [0, 0]; return [a + x, b + y]; }; const A = f(n - n0 - 1), B = f(n - n0), k = sm(u * 2); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k), z0 + (k - 1) * LAYER]; } };
}
