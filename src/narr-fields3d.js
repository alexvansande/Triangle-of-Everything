// The fields of "How the forces melt" as shaded spheres in three dimensions: an experiment (the author, 2026-12-11:
// "same animation, but … make it with spheres … they do have a little bit of shading so that they cast shadows one on
// the other … waves on a flat plane … a little dent with a bunch of other colored balls inside it … as if you put
// molecules on that toy [a pin art board]"). Same cues as narr-fields.js (`field: [scene, options]`), same springs:
// every sphere is pulled to the place the scene of the moment gives it, so a change of scene is the spheres travelling.
// three.js (src/vendor/three, MIT) draws them on a canvas of its own, copied onto the video's.
import * as THREE from "./vendor/three/three.module.min.js";
import { makeAxes } from "./narr-axes.js";

// The plane runs three times as far as the frame needs and fades in a fog, so its end is never seen, and it slides
// under the camera all the time (the author, 2026-12-11: "at least 3 times longer but with a sort of opacity fog …
// the camera is always moving over the balls, never stops"). The first NS spheres also make the fish, the drop and the cube.
const WIDE = !!globalThis.__narrWide, WU = WIDE ? 1280 : 720;   // (a 16:9 video: more columns, the writing on a frame 1280 wide; long video 4)
const TAU = Math.PI * 2, GX = WIDE ? 112 : 56, GZ = 144, N = GX * GZ, NS = 1728, SP = 1.12, EXTRA = WIDE ? 1900 : 72, ZN = 32, LEN = GZ * SP;
// The chart itself is the ground (the author, 2026-12-11: "the whole chart is 3D … the lines, the background … and the
// camera is moving towards larger and larger temperatures slowly … always the same zoom … as if the balls are stuck in
// the graph, and as if you're navigating the graph"): the temperature axis runs away from the camera at x = XA, DEC
// units to a power of ten, the spheres stay where they are on it and the camera flies up it. `lkAt(T)` is the
// temperature (log10 K) under the middle of the frame at video time T, from the cues' `k3d`; KA is the ceiling.
const DEC = 40, XA = -14, KA = Math.log10(1.42e32), CX = -4;
let PATH = [[0, 2], [1, 2.01]];
function setPath(keys) {   // a monotone curve through the keys (Fritsch–Carlson), so the flight never stops or turns back
  const k = keys.filter((p, i) => i === 0 || p[0] > keys[i - 1][0] + 1e-3), n = k.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  PATH = k.map((p, i) => [p[0], p[1], m[i]]);
}
function lkAt(T) { const P = PATH, n = P.length; if (T <= P[0][0]) return P[0][1]; if (T >= P[n - 1][0]) return P[n - 1][1];
  let i = 0; while (P[i + 1][0] < T) i++;
  const h = P[i + 1][0] - P[i][0], u = (T - P[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * P[i][2] + (-2 * u3 + 3 * u2) * P[i + 1][1] + (u3 - u2) * h * P[i + 1][2]; }
const travel = (T) => DEC * (lkAt(T) - PATH[0][1]);
const mod = (a, b) => ((a % b) + b) % b;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * clamp(u);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const gauss = (d, s) => Math.exp(-d * d / (2 * s * s));
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const val = (v, t, d) => v == null ? d : Array.isArray(v) ? lerp(v[0], v[1], ease(t / (v[2] || 1.5))) : v;
const WATER = [70, 150, 255], ICE = [215, 235, 255], FISH_RGB = [255, 140, 60], GOLD = [255, 205, 80], WHITE = [255, 255, 255], SMOKE = [190, 195, 205];
const HIGGS = [196, 170, 255], STRONG = [255, 232, 0];
// (a wide frame looks past the axis to its right, `setViewOffset` below, so its middle is not over CX: the author, 2026-12-30, "the
// fish and the cube are off center horizontally")
const MX = WIDE ? CX + 14.4 : CX;
const C0 = [MX, WIDE ? 11 : 7.5, 0];   // where the fish, the drop and the cube are

// ---- the places ----
// a sphere's place on the plane at video time T: its row comes towards the camera and, past the near edge (below the
// frame), starts again at the far one (in the fog). `zw` is its own z, which it carries with it.
// In the climb between the collider and grand unification (`hopOf`) the plane spreads with the camera's height, so the
// frame stays full of spheres, only smaller (the author, 2026-12-11: "we need to feel more things"). From SPILL on (the
// ceiling) the whole plane flows towards the apex, off the Compton line and off the black hole line.
let SPILL = 1e9;
const HOP = 0.8, hopOf = (T) => Math.sin(Math.PI * clamp((lkAt(T) - 17.35) / (29.0 - 17.35))) ** 2, WID = GX * SP;
const floorXZ = (n, T) => { const j = Math.floor(n / GX), H = 1 + HOP * hopOf(T), e = 18 * hopOf(T), f = Math.max(0, T - SPILL), xr = (n % GX) * SP + 0.5 - 3 * f;
  return [XA + (f > 0 ? mod(xr + 7, WID) - 7 : xr) * H, (ZN + e - mod(j * SP - travel(T) + 5 * f + e, LEN)) * H, -j * SP]; };   // (`e`: from higher up the plane has to come nearer, or its near end shows)
// a plane of spheres at height h(x, z, n, zw); `rgb` a colour or (x, z, y, n) => colour
// Past the black hole line there is no chart: the spheres that reach it pour off its edge (the author, 2026-12-11:
// "at the black hole line they fall down like the edge of a flat earth"; then, later that day, "the balls are all moving
// and they're outside of the field … stop all animations and just leave the balls stuck to the floor": the field simply
// ends at the edges).
function plane(T, h, rgb, o = {}) {
  const P = new Array(N), zE = -(KA - lkAt(T)) * DEC;
  for (let n = 0; n < N; n++) { const [x, z, zw] = floorXZ(n, T), y = h(x, z, n, zw), p = P[n] = { x, y, z, s: 1, rgb: typeof rgb === "function" ? rgb(x, z, y, n) : rgb, fast: o.fast, wrap: true };
    if (z < zE || x < XA) { p.s = 0; p.snap = true; } }   // nothing past the chart's edges
  return P;
}
// the spheres a shape doesn't use wait on the plane, shrunk to nothing
const park = (n, T) => { const [x, z] = floorXZ(n, T); return { x, y: -2, z, s: 0, rgb: WATER, wrap: true }; };
const shape = (T, f) => Array.from({ length: N }, (_, n) => n < NS ? f(n) : park(n, T));
// the fish: a lattice of voxels, each a sphere (no eye: "it's creepy")
const FISH = (() => { const pts = [];
  for (let x = -15; x <= 10; x++) for (let y = -7; y <= 7; y++) for (let z = -3; z <= 3; z++) {
    const body = (x / 9.3) ** 2 + (y / 4.3) ** 2 + (z / 2.7) ** 2 < 1, tail = x < -7.5 && x >= -14 && Math.abs(y) < 0.9 + (-7.5 - x) * 0.72 && Math.abs(z) < 1,
      fin = Math.abs(x + 0.5) < 3.2 && y > 3.4 && y < 6.6 - Math.abs(x + 0.5) * 0.8 && Math.abs(z) < 1;
    if (body || tail || fin) pts.push([x, y, z]); }
  // spread through the indices, so the fish is made of spheres from all over the water
  const of = pts.map((_, k) => Math.floor(k * NS / pts.length)), is = new Int32Array(N).fill(-1); of.forEach((n, k) => { is[n] = k; });
  return { pts, is }; })();
const CLOUD = Array.from({ length: NS }, (_, n) => [(hash(n, 1) - 0.5) * 46, hash(n, 2) * 30 - 6, (hash(n, 3) - 0.5) * 34 - 4]);
const BALL = Array.from({ length: NS }, (_, n) => { const r = 7.4 * Math.cbrt((n + 0.5) / NS), th = Math.acos(1 - 2 * hash(n, 4)), ph = TAU * hash(n, 5); return [r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]; });
const CUBE = Array.from({ length: NS }, (_, n) => [(n % 12) - 5.5, (Math.floor(n / 12) % 12) - 5.5, Math.floor(n / 144) - 5.5]);
const rotY = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
// Every wave's front lies along a line of equal density (x + 2z = const on this ground) and travels up the chart, the
// way the camera goes, so we follow it (the author, 2026-12-11). `xi`: the place across the fronts.
const xi = (x, z) => (x + 2 * z) / 2.236;
const swell = (T, A = 1) => (x, z) => A * (0.9 * Math.sin(0.3 * xi(x, z) + 1.5 * T) + 0.45 * Math.sin(0.21 * xi(x, z) + 0.1 * x + 1.1 * T));

// ---- the scenes: (t of the scene, options, T of the video) => { P: N spheres, X: extra spheres, labels } ----
function fish(t, o, T) {
  const ph = o.phase || "water";
  if (ph === "drop") return { P: shape(T, (n) => { const [x, y, z] = BALL[n], w = 1 + 0.05 * Math.sin(T * 2 + y * 0.5) ; return { x: C0[0] + x * w, y: C0[1] + y / w + 0.3 * Math.sin(T * 1.3), z: C0[2] + z * w, s: 1, rgb: WATER }; }) };
  if (ph === "ice") return { P: shape(T, (n) => { const [x, y, z] = rotY(CUBE[n], 0.62 + 0.12 * T); return { x: C0[0] + x, y: C0[1] + y, z: C0[2] + z, s: 0.98, rgb: ICE }; }) };
  if (ph === "boil") { const melt = o.melt ?? 2.2, h = swell(T, ease(t / 1.5));
    return { P: plane(T, h, WATER).map((p, n) => { const h1 = hash(n, 6), h2 = hash(n, 7), d = t - melt - 3.2 * h1;
      if (d > 0) { p.y += d * (3.5 + 3.5 * h2); p.x += 1.6 * Math.sin(T * (1 + h2) + h1 * TAU) * clamp(d); p.z += 1.6 * Math.cos(T * (0.8 + h1) + h2 * TAU) * clamp(d); p.s = lerp(1, 0, (d - 0.8) / 3.2) * (1 + 0.5 * clamp(d)); p.rgb = mix(WATER, SMOKE, d / 1.2); }
      return p; }) }; }
  const formed = ease((t - (o.form ?? 0)) / 1.8), yaw = 0.5 + 0.3 * Math.sin(T * 0.4) + 0.12 * Math.sin(T * 4.6), FS = 0.72, cx = MX + (WIDE ? 0 : 0.5) + (WIDE ? 1.6 : 2.6) * Math.sin(T * 0.45), cy = C0[1] + 1.2 * Math.sin(T * 0.8);
  const P = shape(T, (n) => { const q = swim(n); if (DIVE) q.fr = true; return q; });
  function swim(n) { const [x, y, z] = CLOUD[n], k = FISH.is[n];
    // (the water is stuck to the graph too: it comes past as we go, and the fish swims into it)
    const zc = mod(z + 30 + travel(T) * 1.3, 64), edge = clamp(zc / 6) * clamp((64 - zc) / 6);
    const wx = MX + x * (WIDE ? 1.7 : 1) + 1.2 * Math.sin(T * 0.5 + n), wy = y + 1.2 * Math.cos(T * 0.43 + n * 1.3), wz = -34 + zc;
    if (k < 0) { // the water gives way round the fish
      let dx = wx - cx, dy = wy - cy, dz = wz, q = Math.hypot(dx / 9, dy / 5, dz / 4.5); if (q < 1 && formed > 0.02) { const m = lerp(1, 1 / Math.max(q, 0.2), formed); dx *= m; dy *= m; dz *= m; }
      return { x: cx + dx, y: cy + dy, z: dz, s: 0.42 * edge, rgb: WATER, wrap: true }; }
    // (the whole body bends as it swims, more towards the tail: the author, 2026-12-11, "all its body curving")
    const [fx, fy, fz] = FISH.pts[k], back = clamp((10 - fx) / 24), wag = (0.5 + 3.4 * back * back) * Math.sin(T * 4.6 + fx * 0.36), [rx, ry, rz] = rotY([fx * FS, fy * FS, (fz + wag) * FS], yaw);
    return { x: lerp(wx, cx + rx, formed), y: lerp(wy, cy + ry, formed), z: lerp(wz, rz, formed), s: lerp(0.42, FS, formed), rgb: mix(WATER, FISH_RGB, formed), fast: formed > 0.95 }; }
  // The forces the water carries, shown and not said (the author, in the recording of 2026-12-12: "a 3D arrow moving up is
  // buoyancy. One against the fish, that's hydrodynamics. One to the side of the fish, that's a current"): three arrows
  // made of the same spheres, each coming in with its name
  const X = [], FL = [], L = (o.names || []).map(([txt, x, y, since = 0]) => ({ txt, x, y: y - 400 + TOP - 20, rgb: WHITE, px: 34, a: ease((t - since) / 0.6) }));
  // (the author, 2026-12-12: "make the arrow of the fish a flat one in 3d space. Currents is constant and doesn't dance
  // with the fish. Also add a flat but in 3d label with their names"): buoyancy and the water's drag go with the fish,
  // by its slow turning only; the current keeps its place and its way
  if (o.arrows != null) { const y0 = 0.5 + 0.3 * Math.sin(T * 0.4), d = [Math.cos(y0), 0, -Math.sin(y0)], sd = [Math.sin(y0), 0, Math.cos(y0)], up = [0, 1, 0], AR = [255, 226, 150], F = [cx, cy, 0];
    const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k], neg = (v) => [-v[0], -v[1], -v[2]];
    const arrow = (k, from, dir, perp, len, sl, name, at, right, upv, align) => { const a = ease((t - o.arrows - 1.0 * k) / 0.6); if (a < 0.02) return;
      FL.push({ arrow: true, at: add(from, dir, sl), dir, perp, len: len * (0.4 + 0.6 * a), rgb: AR, a }, { txt: name, at, right, up: upv, h: 3.6, sx: 0.8, rgb: AR, a, align }); };
    const b0 = add(F, up, 5.4); arrow(0, b0, up, d, 6.2, 0.5 * Math.sin(T * 3.2), "BUOYANCY", add(add(b0, up, 3.4), d, 2.2), d, up, 0);
    // (the drag: at the nose, against it; its name under the fish's front, lying flat)
    const h0 = add(F, d, 12.6); arrow(1, h0, neg(d), sd, 4.6, 0.4 * Math.sin(T * 3.2 - 1), "HYDRODYNAMICS", add(add(add(F, d, 12.8), sd, 2.5), up, -4.4), d, neg(sd), 1);
    const c0 = [MX - 5, C0[1] - 1, 15.5]; arrow(2, c0, [0, 0, -1], [1, 0, 0], 6.5, 0, "CURRENT", [MX - 2.8, C0[1] - 1, 12.4], [1, 0, 0], [0, 0, -1], 0); }
  return { P, X, labels: L, flat: FL };
}
// `lake` (long video 4, the author, 2026-12-30: "instead of the cube … show the fish, then the camera moves upwards revealing the water
// line (and the axis) and the fish stays underneath it somewhat visible. Then the water freezes and becomes a flat lake and the fish is still
// swimming under but when the water boils the fish floats to the surface dead and fades out slowly by having their molecules also become
// whatever the animation now requires"). `dive3: { dur }` on its first cue is the camera's rise. The fish and the water round it live in a
// frame of their own (`fr`), `DIVE` below the chart: far under it at first, just under the surface once the camera is out.
let DIVE = null;   // { t0, dur } while a take has a `dive3`
const riseAt = (T) => { const u = clamp((T - DIVE.t0) / DIVE.dur); return u * u * u * (u * (6 * u - 15) + 10); };
const camYAt = (e) => -20 + 70 * e, dropAt = (e) => 33 - 28 * (e < 0.3 ? ease(e / 0.3) : 1 - ease((e - 0.3) / 0.6));   // (it comes out of the water looking nearly level, so the surface crosses the frame as a line)
const frameAt = (T) => { if (!DIVE) return [0, 0]; const e = riseAt(T), rel = e < 0.3 ? -39 + 27 * ease(e / 0.3) : -12 - 46 * ease((e - 0.3) / 0.7); return [camYAt(e) + rel - 11, -16 * e]; };
function lake(t, o, T) {
  const e = riseAt(T), [fy0, fz0] = frameAt(T), ph = o.phase, ice = ph === "ice", boil = ph === "boil", FS = 0.72, FR = fish(99, { form: -99 }, T).P;
  const dead = boil ? ease((t - 0.7) / 1.5) : 0, up = boil ? ease((t - 0.9) / 2.0) : 0, gone = o.gone ?? 3.9, cx = MX + 1.6 * Math.sin(T * 0.45), cz = fz0;
  const sw = swell(T, 0.55), on = ease((e - 0.12) / 0.15), frost = (x, z) => ice ? ease((52 * t - Math.hypot(x - cx, z - cz)) / 16) : boil ? 1 - ease(t / 0.7) : 0, FROST = [225, 240, 255];
  // the surface: water, a sheet of ice that spreads out from over the fish, or steam; thinner over the fish, so it is seen
  const top = (n) => { const [x, z] = floorXZ(n, T), u = frost(x, z), p = { x, y: sw(x, z) * (1 - u), z, s: on * lerp(1, 0.94, u) * (1 - 0.42 * gauss(Math.hypot(x - cx, z - cz - 4), 10)), rgb: mix(WATER, FROST, u), solid: 0.30 * u, fast: true, wrap: true };
    if (x < XA) p.s = 0;
    if (boil) { const h1 = hash(n, 6), h2 = hash(n, 7), d = t - 0.8 - 2.3 * h1; p.y += 0.9 * ease(t / 0.8) * Math.sin(9 * T + 40 * h1) * Math.sin(5 * T + 30 * h2);
      if (d > 0) { p.y += d * (4.5 + 4 * h2); p.x += 1.6 * Math.sin(T * (1 + h2) + h1 * TAU) * clamp(d); p.z += 1.6 * Math.cos(T * (0.8 + h1) + h2 * TAU) * clamp(d); p.s *= lerp(1, 0, (d - 0.5) / 2.2) * (1 + 0.5 * clamp(d)); p.rgb = mix(WATER, SMOKE, d / 1.2); } }
    return p; };
  const X = [], P = new Array(N);
  for (let n = 0; n < N; n++) { if (n >= NS) { P[n] = top(n); continue; } X.push(top(n));   // (the fish's own balls are the first ones: others stand in for them on the surface)
    const k = FISH.is[n], q = FR[n]; if (k < 0) { const wy = q.y + fy0; q.s *= (1 - 0.6 * ease((e - 0.3) / 0.5)) * clamp((-1 - wy) / 3) * (boil ? 1 - ease(t / 1.2) : 1); q.fr = true; P[n] = q; continue; }
    const [fx, fy, fz] = FISH.pts[k], back = clamp((10 - fx) / 24), wag = (0.5 + 3.4 * back * back) * Math.sin(T * 4.6 + fx * 0.36) * (1 - dead), a = Math.PI * 0.93 * dead, y1 = fy * Math.cos(a) - (fz + wag) * Math.sin(a), z1 = fy * Math.sin(a) + (fz + wag) * Math.cos(a);
    const yaw = 0.5 + 0.3 * Math.sin(T * 0.4) + 0.12 * Math.sin(T * 4.6) * (1 - dead), [rx, ry, rz] = rotY([fx * FS, y1 * FS, z1 * FS], yaw), h1 = hash(n, 8), g = boil ? ease((t - gone - 1.5 * h1) / 1.3) : 0, [hx, hz] = floorXZ(n, T);
    P[n] = { x: lerp(cx + rx, hx, g), y: lerp(C0[1] + 1.2 * Math.sin(T * 0.8) * (1 - 0.7 * dead) + ry + 7.6 * up, -fy0, g) + 5 * Math.sin(Math.PI * g), z: lerp(rz, hz - fz0, g), s: lerp(FS, 1, g), rgb: mix(mix(FISH_RGB, [205, 190, 180], 0.75 * dead), [0, 229, 255], g), fast: true, fr: true }; }
  return { P, X, flat: (o.arrows != null && t < 0.7 ? fish(t, { form: -99, arrows: -9 }, T).flat : []).map(f => ({ ...f, a: f.a * (1 - ease(t / 0.6)) })) };
}
function water(t, o, T) {
  // "if they hold": the whole plane held still, not the cube again (the author, 2026-12-11: the second cube "breaks
  // the idea that there's a lot of things there")
  if (o.phase === "still") return { P: plane(T, () => 0, ICE, { fast: t > 1.6 }) };
  if ((o.phase || "water") === "ice") return fish(t, { phase: "ice" }, T);
  return { P: plane(T, swell(T), WATER, { fast: t > 1.6 }) };
}
const TOP = 222;   // the main titles' line: at the top of the frame, not the middle (the author, 2026-12-11)
// The waves are not one clean sine (the author, 2026-12-11: "make the waves a little more chaotic"): `chop` is two
// more wave trains across the first, about ±1. `rain`: "a pond full of ripples from raindrops", a drop every 0.22 s
// somewhere on the field, each a ring that widens and dies; about ±1.
const chop = (x, z, T) => 0.6 * Math.sin(0.23 * (x - 0.8 * z) + 1.7 * T + 2) + 0.45 * Math.sin(0.51 * (0.4 * x + z) - 2.9 * T) + 0.3 * Math.sin(0.9 * x + 0.13 * z + 1.3 * T + 4);
const DROP_S = 0.22, DROP_LIFE = 3.2;
function rain(T) { const j1 = Math.floor(T / DROP_S), D = []; for (let j = j1 - Math.ceil(DROP_LIFE / DROP_S); j <= j1; j++) { const age = T - j * DROP_S; if (age < 0 || age > DROP_LIFE) continue;
    D.push([XA + 4 + 68 * hash(j, 31), 34 - 150 * hash(j, 32), age, (0.6 + 0.8 * hash(j, 33)) * (1 - age / DROP_LIFE) ** 1.5]); }
  return (x, z) => { let y = 0; for (const [dx, dz, age, a] of D) { const r = Math.hypot(x - dx, z - dz) - 7.5 * age; if (r > 4 || r < -9) continue; y += a * Math.sin(1.5 * r) * Math.exp(-(r * r) / 14); } return y; }; }
const QK3 = [[255, 70, 70], [80, 220, 110], [80, 130, 255]];   // the three quarks' colours
// The atoms and particles are stuck to the chart, many of them along it (the author, 2026-12-11: "Stick the atoms and
// particles to their place. There can be many others so that when we reach the next bit there are other atoms there"):
// one site every 0.36 of a power of ten, to one side of the axis or the other. What a site holds follows from where it
// is: a hydrogen atom below 10⁴ K, a proton and a loose electron above (plasma), three loose quarks above 2 × 10¹² K.
const SITES = Array.from({ length: 44 }, (_, i) => ({ i, k: 2.6 + 0.36 * i, x: XA + (i % 2 ? 6 : 15) + 7 * hash(i, 41) }));
const sitesAt = (T) => { const lk = lkAt(T), out = []; for (const q of SITES) { const z = -(q.k - lk) * DEC; if (z > -150 && z < 46) out.push({ ...q, z }); } return out; };
// the loose quarks of the sites above two trillion degrees (the soup), as extra spheres
const looseAt = (q, k, T) => [q.x + (k - 1) * 5 + 2 * Math.sin(T * 0.5 + k * 2 + q.i), q.z + 3 * Math.cos(T * 0.4 + k * 2.1 + q.i)];
const soup = (T, a = 1) => { const X = []; if (a > 0.02) for (const q of sitesAt(T)) if (q.k > 12.4) QK3.forEach((c, k) => { const [x, z] = looseAt(q, k, T); X.push({ x, y: 1.5, z, s: 1.9 * a, rgb: c, solid: 1, halo: a }); }); return X; };
const focus = (V) => V.reduce((b, q) => !b || Math.abs(q.z + 9) < Math.abs(b.z + 9) ? q : b, null);
// A hydrogen atom on the electromagnetic field (the author, 2026-12-11: "a 3D model of a hydrogen atom with the proton
// that we have already built as those little coloured balls, but also an electron flowing around and being held by the
// electromagnetic field. And then we show those fields changing, and now the nucleus and the electron are free, that's
// plasma"): the proton's three quarks at the bottom of a well in the plane, the electron circling on its slope. `free`
// (0…1) flattens the well: the electron wanders off. `push`: light spreading from the atom.
function atom(t, o, T, env) {
  const a = o.shown ? 1 : ease(t / 1.2), rgb = o.rgb || [0, 229, 255], V = sitesAt(T).map(q => ({ ...q, free: clamp((q.k - 3.85) / 0.4) })), f = focus(V), hot = clamp((lkAt(T) - 3.6) / 0.6);
  const h = (x, z) => { let y = 0.45 * Math.sin(0.3 * xi(x, z) + 1.5 * T) + 1.5 * hot * (Math.sin(0.32 * xi(x, z) + 2.3 * T) + 0.5 * chop(x, z, T));
    if (o.push && f) { const d = Math.hypot(x - f.x, z - f.z); y += 1.2 * Math.sin(0.7 * d - 4 * T) * Math.exp(-d / 26) * clamp(d / 5 - 1.2); }
    for (const q of V) if (q.free < 1) y -= 4.8 * a * (1 - q.free) * gauss(Math.hypot(x - q.x, z - q.z), 4.4);
    return y; };
  const X = [], L = [o.name && { txt: o.name, x: midX(env), y: TOP, rgb, px: 36 }];
  for (const q of V) { const py = h(q.x, q.z) + 1.1 + 0.5 * q.free, ang = T * 2.4 + q.i * 1.7;
    const ex = q.x + lerp(5 * Math.cos(ang), 7 * Math.cos(0.5 * T + q.i), q.free), ez = q.z + lerp(5 * Math.sin(ang), 5 * Math.sin(0.37 * T + 2 * q.i), q.free), ey = h(ex, ez) + 1.1;
    QK3.forEach((c, k) => { const w = k * TAU / 3 + T * 1.1 + q.i; X.push({ x: q.x + 0.8 * Math.cos(w), y: py + 0.15 * Math.sin(T * 3 + k), z: q.z + 0.8 * Math.sin(w), s: 1.1 * a, rgb: c, solid: 1, halo: 0.6 * a }); });
    X.push({ x: ex, y: ey, z: ez, s: 0.9 * a, rgb: [200, 246, 255], solid: 1, halo: a });
    if (q === f) L.push({ txt: "electron", at: [ex, ey + 1.9, ez], rgb: [200, 246, 255], px: 22, a: a * 0.9 },
      { txt: "proton", at: [q.x, py - 2.6, q.z], rgb: WHITE, px: 22, a: a * 0.9 }); }
  // what the matter here is: one label, large, floating over the field, not one per atom (the author, 2026-12-11:
  // "the plasma label appears multiple times and it's very small … a single label that floats")
  const pl = ease((lkAt(T) - 3.75) / 0.25), fy = 420 + 7 * Math.sin(1.3 * T), fx = midX(env) + 5 * Math.sin(0.8 * T);
  L.push({ txt: "hydrogen atom", x: fx, y: fy, rgb: WHITE, px: 44, a: a * (1 - pl) }, { txt: "plasma", x: fx, y: fy, rgb: WHITE, px: 44, a: a * pl });
  return { P: plane(T, h, rgb, { fast: t > 1.6 }), X, labels: L.filter(Boolean) };
}
// a field: a plane with a wave travelling over it, tall and quick when free, barely there when thick
const PC = [CX + 2, -9];   // the proton's place on the plane
function thick(t, o, T, env) {
  const th = val(o.thick, t, 1), rgb = o.rgb || STRONG, A = lerp(2.3, 0.22, th ** 0.6), w = lerp(2.3, 0.5, th);
  const pin = o.decay != null || o.soup ? 1 : o.proton == null || o.proton === false ? 0 : o.proton === true ? 1 : ease((t - o.proton) / 0.9), hold0 = o.decay != null || o.soup ? 0 : clamp((th - 0.2) / 0.5);
  // the protons, each three quarks in a dent of the field, at their sites; above two trillion degrees (and when the
  // field melts) the dents close and the quarks come loose
  const V = pin > 0.01 ? sitesAt(T).filter(q => q.k > 9).map(q => { const hold = hold0 * (1 - clamp((q.k - 12.25) / 0.2)); return { ...q, hold, free: ease(1 - hold) }; }) : [], f = focus(V);
  const travel = (x, z) => A * (Math.sin(0.32 * xi(x, z) + w * T) + 0.5 * chop(x, z, T * w / 2.3));
  const rest = o.push && f ? (x, z) => { const d = Math.hypot(x - f.x, z - f.z); return lerp(3, 2.2, th) * Math.sin(0.6 * d - 3 * t) * Math.exp(-d / lerp(4, 60, (1 - th) ** 2)) * clamp(d / 2 + 0.4); } : travel;
  const dent = (x, z) => { let y = 0; for (const q of V) if (q.hold > 0) y += 4.2 * pin * q.hold * gauss(Math.hypot(x - q.x, z - q.z), 3.1); return y; };
  const h = (x, z) => { let m = 0; for (const q of V) if (q.hold > 0) m = Math.max(m, q.hold * gauss(Math.hypot(x - q.x, z - q.z), 5.5)); return rest(x, z) * (1 - 0.85 * pin * m) - dent(x, z); };
  const loose = (q, k) => [q.x + (k - 1) * 5 + 2 * Math.sin(T * 0.5 + k * 2 + q.i), q.z + 3 * Math.cos(T * 0.4 + k * 2.1 + q.i)], X = [];
  for (const q of V) QK3.forEach((c, k) => { if (o.decay != null && q.i === (o.site ?? 31) && k === 2) return; const w = k * TAU / 3 + T * 1.1 + q.i, [fx, fz] = loose(q, k), x = lerp(q.x + 1.25 * Math.cos(w), fx, q.free), z = lerp(q.z + 1.25 * Math.sin(w), fz, q.free);
    X.push({ x, y: lerp(-dent(q.x, q.z) + 1.3 + 0.25 * Math.sin(T * 3 + k), travel(x, z) + 1.5, q.free), z, s: 1.9 * pin, rgb: c, solid: 1, halo: pin }); });
  // `decay`: one of the quarks the proton melted into comes to the middle and grows ("we get one of those coloured
  // quarks, we enlarge it to show it's the zoom … feeding on the weak force … and changing": the author, 2026-12-11).
  // At `decay` s it gives a W boson to the field and is an up quark, no longer a down one; the W becomes an electron
  // and an antineutrino (unlabelled). Its colour stays: here colour is the strong force's charge, which only gluons change.
  const DL = [];
  const D = o.decay != null && V.find(q => q.i === (o.site ?? 31));   // the quark that changes: the blue one of that site, in its place
  if (D) { const d = t - o.decay, g = ease(t / 1.3), fl = gauss(d, 0.2), [qx, qz] = loose(D, 2), bx = qx, bz = qz, by = 2.2 + 0.2 * Math.sin(T * 2.4), W0 = 0.7;
    X.push({ x: qx, y: lerp(1.5, by, g), z: qz, s: lerp(1.9, 3.4, g) * (d > 0 ? lerp(1, 0.8, ease(d / 0.4)) : 1) * (1 + 0.35 * fl), rgb: mix(QK3[2], WHITE, 0.6 * fl), solid: 1, halo: 0.8 + fl });
    DL.push({ txt: d < 0 ? "down quark" : "up quark", at: [qx, by + 3.6, qz], rgb: WHITE, px: 28, a: g });
    if (d > 0 && d < W0) { const u = d / W0; X.push({ x: bx - 5 * u, y: by + 1.2 * Math.sin(Math.PI * u), z: bz + u, s: 1.4, rgb: rgb, solid: 1, halo: 1 }); DL.push({ txt: "W boson", at: [bx - 5 * u, by + 3, bz + u], rgb, px: 24, a: clamp(u * 4) }); }
    if (d >= W0) { const e = d - W0, out = 1 - ease((e - 2.2) / 0.8), ex = bx - 5 - 5.5 * e, ey = by + 1.2 * Math.sin(Math.min(e, 1.5)), ez = bz + 1 + 2.5 * e;
      X.push({ x: ex, y: ey, z: ez, s: 1.0 * out, rgb: [0, 229, 255], solid: 1, halo: out }, { x: bx - 5 + 7 * e, y: by + 0.8 * e, z: bz + 1 - 5 * e, s: 0.5 * out, rgb: WHITE, solid: 0.6 });
      DL.push({ txt: "electron", at: [ex, ey + 2, ez], rgb: [0, 229, 255], px: 26, a: out * ease(e / 0.3) }); }
    if (d > 0) DL.push({ txt: "it turns one particle into another", x: midX(env), y: TOP + 46, rgb: WHITE, px: 26, a: ease((d - 0.2) / 0.5) }); }
  return { P: plane(T, h, rgb, { fast: t > 1.6 }).map(q => (q.solid = q.s > 0 ? o.body || 0 : 0, q)), X,
    labels: [o.name && { txt: o.name, x: midX(env), y: TOP, rgb, px: 36 }, f && f.hold > 0.3 && { txt: "proton", at: [f.x, 3.6, f.z], rgb: WHITE, px: 30, a: pin * f.hold }, ...DL].filter(Boolean) };
}
// Matter (the author, 2026-12-11: the molecules' animation "is not smooth. Let's replace it with a lenia-like
// animation of little gliders moving and colliding with each other"): soft creatures pressed up out of the plane, each
// an open ring thicker at its front with a core inside, gliding and bouncing off one another. Their paths are stepped
// once (discs of equal mass in a box), so any time can be asked for.
const GLIDE = (() => { const K = 10, R = 3.5, X0 = XA + 3, X1 = XA + 42, Z0 = -72, Z1 = 22, DTG = 1 / 30, STEPS = 1500, F = new Float32Array((STEPS + 1) * K * 3);
  const g = Array.from({ length: K }, (_, k) => { const a = TAU * hash(k, 31); return { x: lerp(X0, X1, ((k % 3) + 0.5) / 3 + 0.1 * (hash(k, 32) - 0.5)), z: lerp(Z0, Z1, (Math.floor(k / 3) + 0.5) / 4), vx: 3.4 * Math.cos(a), vz: 3.4 * Math.sin(a), a }; });
  for (let i = 0; i <= STEPS; i++) { g.forEach((q, k) => { F[(i * K + k) * 3] = q.x; F[(i * K + k) * 3 + 1] = q.z; F[(i * K + k) * 3 + 2] = q.a; });
    for (const q of g) { q.x += q.vx * DTG; q.z += q.vz * DTG; if ((q.x < X0 && q.vx < 0) || (q.x > X1 && q.vx > 0)) q.vx = -q.vx; if ((q.z < Z0 && q.vz < 0) || (q.z > Z1 && q.vz > 0)) q.vz = -q.vz; }
    for (let a = 0; a < K; a++) for (let b = a + 1; b < K; b++) { const p = g[a], q = g[b], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1; if (d > 2 * R) continue;
      const nx = dx / d, nz = dz / d, rel = (q.vx - p.vx) * nx + (q.vz - p.vz) * nz; if (rel < 0) { p.vx += rel * nx; p.vz += rel * nz; q.vx -= rel * nx; q.vz -= rel * nz; } }
    for (const q of g) { let d = Math.atan2(q.vz, q.vx) - q.a; d = Math.atan2(Math.sin(d), Math.cos(d)); q.a += d * 0.12; } }   // it turns to its new way, not at once
  return (t) => { const f = clamp(t / DTG, 0, STEPS - 1), i = Math.floor(f), u = f - i;
    return Array.from({ length: K }, (_, k) => { const o = (i * K + k) * 3, o2 = o + K * 3; return [lerp(F[o], F[o2], u), lerp(F[o + 1], F[o2 + 1], u), F[o + 2] + Math.atan2(Math.sin(F[o2 + 2] - F[o + 2]), Math.cos(F[o2 + 2] - F[o + 2])) * u]; }); }; })();
function matter(t, o, T) {
  const up = ease(t / 1.4), G = GLIDE(t);
  const h = (x, z) => { let m = 0;
    for (let k = 0; k < G.length; k++) { const dx = x - G[k][0], dz = z - G[k][1], r = Math.hypot(dx, dz); if (r > 6.5) continue;
      const ca = Math.cos(G[k][2]), sa = Math.sin(G[k][2]), f = dx * ca + dz * sa, sd = -dx * sa + dz * ca, R0 = 2.5 * (1 + 0.07 * Math.sin(3.1 * t + k * 2.4));
      m += gauss(r - R0, 0.85) * (0.3 + 0.7 * (0.5 + 0.5 * f / (r + 0.01)) ** 0.8) + 0.6 * gauss(Math.hypot(f - 0.7, sd), 1.05); }
    return 3.3 * Math.min(1.2, m) * up; };
  return { P: plane(T, h, (x, z, y) => mix([46, 74, 130], y > 2.5 ? [255, 255, 255] : [0, 229, 255], y / 2.2), { fast: true }) };
}

// ---- up the line from water to matter (long video 4, the author, 2026-12-30: "from 0:41 to 1:41 we should do an animation more similar
// to the rest of the video where the number line is in 3d and moving up the temperature, not the 2d balls with temperature going up") ----
const SEA = [64, 138, 255], POST = (o, t, k, d) => ease((t - (o[k] ?? 1e9)) / d);
// what a warm body's light looks like at a temperature (log10 K): too red to see, then red, orange, yellow, white
const HOT = [[2.4, [92, 26, 30]], [2.75, [150, 34, 30]], [3.02, [214, 62, 28]], [3.12, [255, 128, 44]], [3.35, [255, 196, 110]], [3.6, [255, 240, 214]]];
const hot = (k) => { let i = 0; while (i < HOT.length - 2 && k > HOT[i + 1][0]) i++; return mix(HOT[i][1], HOT[i + 1][1], (k - HOT[i][0]) / (HOT[i + 1][0] - HOT[i][0])); };
// `glow`: a block of matter over the electromagnetic field, going up the temperatures with us. It shakes, and the field carries its
// light off in rings, closer together the hotter it is. `fire` (s into the scene): its balls let go and rise as a flame.
const CN = 9, BLOCK = Array.from({ length: CN ** 3 }, (_, n) => [(n % CN) - 4, (Math.floor(n / CN) % CN) - 4, Math.floor(n / CN / CN) - 4]).filter(c => Math.max(...c.map(Math.abs)) === 4);   // (its skin: the balls' light adds up)
const dimmed = (c, a) => c.map(v => v * a);
const kap = (k) => lerp(0.55, 2.0, (k - 2.5) / 0.75);   // the rings' wave number on the field
function glow(t, o, T) {
  const t0 = T - t, k = lkAt(T), up = o.shown ? 1 : ease(t / 1.3), K = kap(k), rgb = hot(k), rgbs = mix(SEA, rgb, 0.85), fu = POST(o, t, "fire", 1.5), out = 1 - POST(o, t, "out", 0.9);
  let ph = 0; for (let q = t0; q < T; q += 0.1) ph += kap(lkAt(q)) * 7.5 * Math.min(0.1, T - q);   // (the rings leave at one speed, whatever their length)
  const wave = (d) => Math.sin(K * d - ph) * Math.exp(-d / 34) * clamp(d / 6 - 0.6), H = (x, z) => 0.35 * Math.sin(0.3 * xi(x, z) + 1.2 * T);
  const P = plane(T, (x, z) => { const d = Math.hypot(x - MX, z); return H(x, z) + 1.25 * up * out * wave(d); }, (x, z) => { const d = Math.hypot(x - MX, z), w = clamp(wave(d) * 1.5); return mix(SEA, rgbs, up * out * w); }, { fast: t > 1.2 });
  const X = [], a = 0.22 * T, sh = 0.10 + 0.5 * clamp((k - 2.5) / 0.8), y0 = 11 + (1 - up) * 14, s0 = 1.12 * up * out;
  BLOCK.forEach((c, n) => { const h = hash(n, 71), h2 = hash(n, 72), h3 = hash(n, 73), j = (m) => sh * 0.5 * Math.sin(T * (17 + 9 * hash(n, m)) + 50 * hash(n, m + 3)), [bx, by, bz] = rotY([c[0] * 1.16 + j(74), c[1] * 1.16 + j(75), c[2] * 1.16 + j(76)], 0.5 + a);
    let x = MX + bx, y = y0 + by, z = bz, s = s0, col = dimmed(mix(rgb, [255, 235, 200], 0.12 * (h - 0.5) + 0.05 * clamp((k - 3) * 3)), 0.42 + 0.16 * h), solid = 2;
    if (fu > 0) { const p = (h + T * (0.42 + 0.22 * h2)) % 1, R = 5.4 * Math.sqrt(h3) * (1 - 0.8 * p) , an = TAU * h2 + 1.5 * p + 0.6 * T, sw = 1.6 * p * Math.sin(2.1 * T - 5 * p);
      x = lerp(x, MX + R * Math.cos(an) + sw, fu); y = lerp(y, 2.2 + 20 * p ** 0.9, fu); z = lerp(z, R * Math.sin(an) * 0.8, fu); s = lerp(s, 1.75 * (1 - p) ** 0.8 * clamp(p * 9), fu) * out;
      col = mix(col, dimmed(p < 0.3 ? mix([255, 226, 150], [255, 170, 50], p / 0.3) : mix([255, 150, 40], [190, 26, 12], (p - 0.3) / 0.6), 0.5), fu); }
    X.push({ x, y, z, s, rgb: col, solid, halo: n % 9 ? 0 : 0.4 * up * out * clamp((k - 2.75) / 0.4) }); });
  return { P, X };
}
// `bonds`: the electromagnetic field holds matter in its dents (the author: "the atom and the nuclei are held in place by a sea of blue
// balls, which first has holes deep enough to hold two atoms together as a molecule, then the holes are more shallow and it holds just
// an atom and the electron then it's just too shallow for even that and we have plasma"). One stage number, 0 molecules, 1 atoms, 2
// plasma, from the cues' `stage: [from, to, over]`; the hotter places up the line go a little ahead. The balls only ever move.
const MOLS = (() => { const L = []; for (let j = 0; j < 8; j++) for (let c = 0; c < 5; c++) { const i = j * 5 + c; L.push({ i, k: 3.30 + 0.54 * j + 0.05 * (hash(i, 81) - 0.5) + (c % 2 ? 0.27 : 0), x: XA + 11 + 20 * c + 2.4 * (hash(i, 82) - 0.5), a: 0.9 * (hash(i, 83) - 0.5) }); }
  return L; })();
function bonds(t, o, T) {
  const lk = lkAt(T), st = Array.isArray(o.stage) ? lerp(o.stage[0], o.stage[1], ease(t / o.stage[2])) : o.stage ?? 0, up = o.shown ? 1 : ease((t - 0.2) / 1.1), X = [], L = [], hotb = clamp((lk - 3.4) / 0.9);
  const V = MOLS.map(q => ({ ...q, z: -(q.k - lk) * DEC })).filter(q => q.z > -150 && q.z < 46).map(q => { const e = o.stage && Array.isArray(o.stage) && o.stage[0] !== o.stage[1] ? 0.12 * clamp(-q.z / 60, -1, 1) : 0, u = clamp(st + e * Math.sin(Math.PI * clamp(st % 1)), 0, 2);
    const u1 = ease(u), u2 = ease(u - 1), sep = lerp(2.7, 6.2, u1) + 1.5 * u2, th = q.a + 0.35 * Math.sin(0.5 * T + q.i), dx = Math.cos(th) * sep, dz = Math.sin(th) * sep * 0.85, bump = 0.35 * hotb * Math.sin(9 * T + q.i);
    return { ...q, u1, u2, depth: lerp(9.5, 5.4, u1) * (1 - u2), sig: lerp(4.9, 3.7, u1), nu: [[q.x + dx + bump, q.z + dz], [q.x - dx - bump, q.z - dz]] }; });
  const amp = lerp(0.35, 1.7, clamp(st / 2) ** 1.6), wv = (x, z) => amp * (Math.sin(0.32 * xi(x, z) + 2.0 * T) + 0.5 * chop(x, z, T));
  const h = (x, z) => { let d = 0, still = 0; for (const q of V) { if (q.u2 > 0.99 || Math.abs(x - q.x) > 18 || Math.abs(z - q.z) > 18) continue; let g = 0; for (const [nx, nz] of q.nu) g = Math.max(g, gauss(Math.hypot(x - nx, z - nz), q.sig)); const m = gauss(Math.hypot(x - q.x, z - q.z), q.sig) * (1 - q.u1); g = Math.max(g, m); d = Math.max(d, q.depth * up * g); still = Math.max(still, g * (1 - q.u2)); }
    return wv(x, z) * (1 - 0.8 * still) - d; };
  const f = V.find(q => q.i === (o.focus ?? 6)) || focus(V);
  for (const q of V) { q.nu.forEach(([nx, nz], j) => { const other = q.nu[1 - j], fx = nx + 3 * q.u2 * Math.sin(0.6 * T + q.i + 2 * j), fz = nz + 3 * q.u2 * Math.cos(0.5 * T + 2 * q.i + j), y = h(fx, fz) + 1.2 + 0.4 * q.u2;
      QK3.forEach((c, k) => { const w = k * TAU / 3 + T * 1.1 + q.i + j; X.push({ x: fx + 1.1 * Math.cos(w), y: y + 0.3 + 0.15 * Math.sin(3 * T + k), z: fz + 1.1 * Math.sin(w), s: 1.65 * up, rgb: c, solid: 1, halo: 0.6 * up }); });
      // its electron: round both nuclei while they share it, round its own once they part, then away
      const an = 2.6 * T + q.i * 1.7 + j * Math.PI, sh = [q.x + 7.4 * Math.cos(an) * Math.cos(q.a) - 4.6 * Math.sin(an) * Math.sin(q.a), q.z + 7.4 * Math.cos(an) * Math.sin(q.a) + 4.6 * Math.sin(an) * Math.cos(q.a)], own = [nx + 4.2 * Math.cos(an * 1.3), nz + 4.2 * Math.sin(an * 1.3)], fr = [q.x + 11 * Math.cos(0.7 * T + 2.4 * q.i + 3 * j), q.z + 9 * Math.sin(0.55 * T + 1.7 * q.i + 2 * j)];
      const ex = lerp(lerp(sh[0], own[0], q.u1), fr[0], q.u2), ez = lerp(lerp(sh[1], own[1], q.u1), fr[1], q.u2), ey = h(ex, ez) + 1.0;
      X.push({ x: ex, y: ey, z: ez, s: 1.2 * up, rgb: [200, 246, 255], solid: 1, halo: up });
      if (q === f && j === 0) L.push({ txt: "electron", at: [ex, ey + 1.9, ez], rgb: [200, 246, 255], px: 22, a: 0.9 * up * clamp(q.u1 * 3 - 1.6) }); }); }
  if (o.fire0) for (const p of glow(o.fire0 + t, { shown: true, fire: -9, out: o.fire0 }, T).X) if (p.s > 0.03) X.push(p);   // the flame goes out as the molecules come
  const nm = (txt, a) => a > 0.02 && L.push({ txt, x: 360, y: TOP + 6 * Math.sin(1.1 * T), rgb: WHITE, px: 40, a: a * up });
  if (o.names) { nm("molecules", 1 - ease((st - 0.35) / 0.3)); nm("atoms", ease((st - 0.6) / 0.3) * (1 - ease((st - 1.35) / 0.3))); nm("plasma", ease((st - 1.6) / 0.3)); }
  return { P: plane(T, h, SEA, { fast: t > 1.4 }), X, labels: L };
}
// `pair`: two photons run at each other over the field and, where they meet, an electron is lifted out of the sea: the hole it leaves
// is the anti-electron (the author, 2026-12-10). `at`: seconds into the scene; the sea's level is the middle of it all.
const DOTS = Array.from({ length: 76 }, (_, n) => { const y = 1 - 2 * (n + 0.5) / 76, a = n * 2.39996, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; });
const EGOLD = [255, 205, 80], APINK = [255, 96, 190];
function pair(t, o, T) {
  const MX = CX + (o.cx ?? 14.4);
  const d = t - o.at, near = clamp(-d / 2.6), xo = 40 * near, PZ = -4, V = 13, on = ease((t - (o.from ?? 0)) / 0.8), G = [148, 116, 255], up = ease((d - 0.05) / 0.9), sep = 0, burst = d > 0 ? Math.exp(-d / 0.7) : 0, sink = 1 - POST(o, t, "out", 1.1);
  const ph = (x, s) => { const q = x - (MX + s * xo); return gauss(q, 3.6) * Math.cos(2.3 * q); };
  const h = (x, z) => { let y = 0.3 * Math.sin(0.3 * xi(x, z) + 1.5 * T); const w = gauss(z - PZ, 5.5);
    if (d < 0.12) y += 3.4 * on * w * (ph(x, 1) + ph(x, -1)) * (d < 0 ? 1 : 1 - d / 0.12);
    if (d > 0) { const r = Math.hypot(x - MX, z - PZ), rh = Math.hypot(x - MX - sep, z - PZ); y += 2.6 * burst * Math.sin(1.1 * r - 9 * d) * Math.exp(-r / 14); y += sink * up * (-7.5 * Math.exp(-((rh / 4.3) ** 6)) + 1.1 * gauss(rh - 5.4, 0.9)); }
    return y; };
  const P = plane(T, h, (x, z, y) => { const w = gauss(z - PZ, 5.5), g = d < 0.12 ? on * clamp(w * (gauss(x - MX - xo, 4) + gauss(x - MX + xo, 4)) * 1.3) : 0; let c = mix(SEA, [214, 170, 255], g); if (d > 0) { const rh = Math.hypot(x - MX - sep, z - PZ); c = mix(c, APINK, sink * up * clamp(1.4 - Math.abs(rh - 4.6) / 1.5)); } return c; }, { fast: true });
  const X = [], L = [], ey = (WIDE ? 9.6 : 4.7) * ease((d - 0.05) / 1.5) + 0.35 * Math.sin(1.7 * T) * up;   // (over the hole it left: the author, 2026-12-30)
  if (d > 0) for (const v of DOTS) { const [x, y, z] = rotY(v, 0.8 * T); X.push({ x: MX - sep + 3.5 * x, y: ey + 3.5 * y, z: PZ + 3.5 * z, s: 1.12 * up * sink, rgb: dimmed(EGOLD, 0.62), solid: 2, halo: y > 0.55 ? 0.5 * up * sink : 0 }); }
  const la = ease((d - 0.7) / 0.5) * sink; L.push({ txt: "electron", at: [MX - sep, ey + 6.2, PZ], rgb: EGOLD, px: 30, a: la }, { txt: "anti-electron", at: [MX + 14.5, 0.6, PZ + 1], rgb: APINK, px: 30, a: la });
  return { P, X, labels: L };
}
// `nuclei`: the line, and what is not on it (long video 4, the author, 2026-12-30: "keep some perspective … rotate the camera a little bit so
// that it's not aligned with the Compton line anymore"). The proton where its size and its mass cross, a line to each of its two places on
// the line, and every other nucleus up from it, each its protons and neutrons in a heap. `proton`, `nuclei`, `lines`: s into the scene.
const cw = (r, m, lk) => [XA + DEC * (m + r + 37.454) / 2, -((m - r + 36.166) / 2 - lk) * DEC];   // a place on the chart (log cm, log g) on this ground
const LUMPS = [[1, 0, "proton"], [2, 1, "helium nucleus"], [6, 6, "carbon nucleus"], [26, 30, "iron nucleus"], [92, 146, "uranium nucleus"]].map(([Z, Nn, name]) => { const A = Z + (Nn === 1 ? 2 : Nn), k = Math.min(A, 130);
  return { name, A, r: A === 1 ? -13.06 : Math.log10(1.2 * A ** (1 / 3)) - 13, m: Math.log10(A * 1.6605) - 24, k, balls: Array.from({ length: k }, (_, i) => { const y = 1 - 2 * (i + 0.5) / k, a = i * 2.39996, R = k === 1 ? 0 : Math.cbrt((((i * 7) % k) + 0.6) / k), q = Math.sqrt(1 - y * y); return [R * q * Math.cos(a), R * y, R * q * Math.sin(a), hash(i, 77) < Z / A]; }) }; });
const OTHERS = [2, 3, 6, 7, 9, 11, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 45, 48, 51, 52, 59, 64, 70, 75, 80, 89, 98, 107, 119, 127, 138, 152, 165, 181, 197, 208, 222].map(A => ({ r: Math.log10(1.2 * A ** (1 / 3)) - 13, m: Math.log10(A * 1.6605) - 24 }));
function nuclei(t, o, T) {
  const lk = lkAt(T), X = [], L = [], DL = [], on = (k, d = 0.9) => ease((t - (o[k] ?? 1e9)) / d), sea = 1 - on("still", 2.5), pr = on("proton", 1.1), li = on("lines", 1.1), nu = (i) => ease((t - (o.nuclei ?? 1e9) - 0.13 * i) / 0.7);
  const h = (x, z) => sea * 0.5 * (Math.sin(0.32 * xi(x, z) + 1.4 * T) + 0.4 * chop(x, z, 0.7 * T));
  LUMPS.forEach((q, i) => { const a = i ? nu(2 + i * 2.2) : pr; if (a < 0.01) return; const [x, z] = cw(q.r, q.m, lk), R = i ? 0.62 * Math.cbrt(q.k) * 1.25 : 0, bs = i ? 1.45 : 1.9, y0 = 1.6 + R + 0.3 * Math.sin(1.3 * T + i) + 5 * (1 - a);
    if (!i) QK3.forEach((c, k) => { const w = k * TAU / 3 + T * 1.1; X.push({ x: x + 1.3 * Math.cos(w), y: y0 + 0.9 + 0.2 * Math.sin(3 * T + k), z: z + 1.3 * Math.sin(w), s: 2.2 * a, rgb: c, solid: 1, halo: 0.9 * a }); });
    else q.balls.forEach((b, n) => { const [bx, by, bz] = rotY(b, 0.5 * T); X.push({ x: x + R * bx, y: y0 + R * by, z: z + R * bz, s: bs * a, rgb: dimmed(b[3] ? [255, 116, 96] : [176, 190, 226], q.k > 40 ? 0.62 : 0.85), solid: 2, halo: n % 7 ? 0 : 0.25 * a }); });
    L.push({ txt: q.name, at: [x, y0 + R + 3.2, z], rgb: i ? [225, 230, 240] : GOLD, px: i ? 20 : 28, a });
    if (!i && li > 0.01) for (const K of [q.m + 36.81, -q.r - 0.644]) { const z1 = -(K - lk) * DEC; DL.push({ a: [x, 0.3, z], b: [lerp(x, XA, li), 0.3, lerp(z, z1, li)], rgb: GOLD, al: 0.9 }); } });
  OTHERS.forEach((q, i) => { const a = nu(i * 0.28); if (a < 0.01) return; const [x, z] = cw(q.r, q.m, lk); X.push({ x, y: 0.8, z, s: 1.25 * a, rgb: [255, 170, 130], solid: 1, halo: 0.5 * a }); });
  return { P: plane(T, h, SEA, { fast: t > 1.4 }).map(q => (q.s *= 0.9 * sea * clamp((q.z + 127) / 34), q)), X, labels: L, dash: DL };
}
// every field at once: three kinds of sphere in one plane, each kind stiff in its own colour until it joins the wave
// At the ceiling everything stops: the spheres lie still on the chart, in colours taken from the background there (the
// author, 2026-12-11: "colours that are similar to the colours on the background at that point").
const GROUND_RGB = [[255, 198, 226], [222, 190, 255], [255, 222, 184], [255, 244, 196], [250, 238, 246], [240, 156, 214], [196, 176, 240]];
function unified(t, o, T, env) {
  const C = { em: [0, 229, 255], weak: [255, 0, 220], strong: STRONG, ...(o.rgb || {}) };
  const w = val(o.w, t, 1), s = val(o.s, t, 0), showS = val(o.strong, t, 1), one = (w + s) / 2;
  // `calm: [after, over]` s: the waves die down (the author, 2026-12-11: "slowly calm the waves down as we speak so we can focus on the singularity")
  const still = o.calm ? ease((t - o.calm[0]) / o.calm[1]) : 0, calm = 1 - still, drops = s > 0.02 ? rain(T) : null, free = (x, z) => 2.2 * calm * (lerp(1, 0.25, s) * (Math.sin(0.32 * xi(x, z) + 2.3 * T) + 0.5 * chop(x, z, T)) + (drops ? 1.5 * s * drops(x, z) : 0));
  const P = plane(T, () => 0, WHITE, { fast: t > 1.6 }).map((p, n) => { const kind = Math.floor(hash(n, 21) * (showS > 0.5 ? 3 : 2));   // a mix: a few of each colour, anywhere (the author, 2026-12-11)
    const u = kind === 0 ? 1 : kind === 1 ? w : s, base = kind === 0 ? C.em : kind === 1 ? C.weak : C.strong;
    // (above two trillion degrees the strong field already flows: until it joins, it keeps its own, quicker rhythm)
    p.y = lerp(kind === 2 ? 1.5 * Math.sin(0.55 * xi(p.x, p.z) + 3.6 * T + 1) : 0.18 * Math.sin(0.7 * p.x - 0.5 * T + kind), free(p.x, p.z), u); p.rgb = still > 0 ? mix(base, GROUND_RGB[Math.floor(hash(n, 22) * GROUND_RGB.length)], still) : base; return p; });   // joined fields stay their own colours, mixed and moving as one: no merging into white
  return { P, X: o.soup ? soup(T) : undefined, labels: (o.names || []).map(([txt, rgb, px = 34, since = 0], n) => ({ txt, x: midX(env), y: TOP - 20 + n * 50, rgb, px, a: ease((t - since) / 0.6) })) };
}
// The Higgs field (the author, 2026-12-11: "fade the other particles and raise columns where each was, to make it like
// a noisy bar chart or a forest of rocks where the particles used to be. Then the LHC particles come in at an angle
// like asteroids, destroying and leaving a crater behind"): frozen, it stands in columns where the quarks were (and
// smaller rocks round them); `fade`: the quarks go as the columns rise. A hit (`hit` s, at `hitK` on the chart): two
// particles from either side meet there, the columns round it go, a crater with a rim is left and a gold ball in it.
function higgs(t, o, T, env) {
  const melt = val(o.u, t, 0), th = o.hit ?? 1e9, d = t - th, hold = o.hold ?? 1.3, D = d > 0 ? ease(d / 0.22) * (1 - ease((d - hold) / 1.6)) : 0, HG = o.rgb || HIGGS;
  const PC = [CX + 6, o.hitK ? -(Math.log10(o.hitK) - lkAt(T)) * DEC : -9], rise = o.fade ? ease(t / 1.6) : 1, cols = [];
  for (const q of sitesAt(T)) if (q.k > 12.4) for (let k = 0; k < 3; k++) cols.push([q.x + (k - 1) * 5, q.z, 1.7, 2.6 + 4 * hash(q.i, 50 + k)], [q.x + (hash(q.i, 60 + k) - 0.5) * 17, q.z + (hash(q.i, 70 + k) - 0.5) * 12, 1.15, 1 + 1.9 * hash(q.i, 80 + k)]);
  const col = (x, z) => { let m = 0; for (const [cx, cz, R, H] of cols) { const dx = x - cx, dz = z - cz; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue; m = Math.max(m, H * Math.exp(-(((dx * dx + dz * dz) / (R * R)) ** 3))); } return m; };
  const rough = (x, z) => 0.5 * (hash(Math.floor(x / 1.2) + 40, Math.floor(z / 1.2)) - 0.5);   // z: the sphere's own, so the grain travels with it
  const h = (x, z, n, zw) => { const r = Math.hypot(x - PC[0], z - PC[1]), k = Math.max(melt, D * gauss(r, 8));
    return (rough(x, zw) + rise * col(x, z)) * (1 - k) + melt * 2 * (Math.sin(0.32 * xi(x, z) + 2.3 * T) + 0.5 * chop(x, z, T)) + (D <= 0 ? 0 : 1) * D * (-3.6 * gauss(r, 3.2) + 1.4 * gauss(r - 7, 1.3) + 0.9 * Math.sin(0.9 * r - 8 * d) * Math.exp(-r / 9 - Math.max(0, d) / 2) * clamp(r / 3)); };
  const X = o.fade ? soup(T, 1 - ease(t / 1.3)) : [];
  if (d > -0.8 && d <= 0.03) { const u = -d / 0.8;   // the two come down at a slant, each with a tail
    for (const sg of [-1, 1]) for (let j = 0; j < 3; j++) { const v = u + 0.05 * j; X.push({ x: PC[0] + sg * 44 * v, y: 0.8 + 20 * v, z: PC[1] - sg * 8 * v, s: 1.7 - 0.45 * j, rgb: WHITE, solid: 1, halo: j ? 0 : 1 }); } }
  if (d > 0 && d < 1.4) for (let j = 0; j < 10; j++) { const a = TAU * hash(j, 91), v = 9 + 9 * hash(j, 92), e = d;   // what the hit throws out
    X.push({ x: PC[0] + Math.cos(a) * v * e, y: 0.5 + (13 + 6 * hash(j, 93)) * e - 16 * e * e, z: PC[1] + Math.sin(a) * v * e, s: 0.9 * (1 - e / 1.4), rgb: HG, solid: 0.7 }); }
  if (D > 0.05) X.push({ x: PC[0], y: -1.8 + 0.4 * Math.sin(9 * d) * Math.exp(-d / 3), z: PC[1], s: 2.4 * D, rgb: GOLD, solid: 1, halo: D });
  return { P: plane(T, h, (x, z, y) => { const r = Math.hypot(x - PC[0], z - PC[1]); return mix(mix(mix(HG, [90, 235, 130], clamp(y / 6)), [150, 245, 175], melt * 0.6), GOLD, D * gauss(r, 7))   /* melted it stays green, only lighter (the author, 2026-12-11: "why is Higgs yellow when it melts?") */; }, { fast: t > 1.6 }).map(q => (q.solid = q.s > 0 ? 2 : 0, q.s *= 0.6, q)), X, /* smaller, so that seen from low they do not run into one another in stripes (the author, 2026-12-12: "still out of focus"); a dark colour needs body: the bubble look only shows light ones */
    labels: D > 0.05 && o.labels ? [{ txt: "Higgs boson", at: [PC[0], 5, PC[1]], rgb: GOLD, px: 34, a: D * ease((t - (o.labelAfter ?? 0)) / 0.5) }] : [] };
}
const midX = (env) => env ? (env.xL + (env.xR ?? 720)) / 2 + (env.xR ? 0 : 10) : 360;
// After the bang (the author, 2026-12-11: "we zoom out and we can see the waves forming, and we zoom out more and more
// until we see the whole triangle, until we reach now … the bubbles can become tiny dots … of course, it's not real
// time"): the spheres fill the part of the triangle the universe has reached, behind a front that is a line of equal
// density, dx + 2 dz = c from the apex. With density falling as 1/t² the front's place is the time,
// log t = -43 + c / DEC, and c = NOW_C is today. They spread with it: the expansion.
const ZMIN = 0.35;   /* how close the camera comes to the apex's sphere: it does not go inside it (the author, 2026-12-12) */
const NOW_C = 2430, C_END = 900, BANG_S = 5.2, cF = (tau) => C_END * clamp(tau / BANG_S) ** 2.2, BANG_RGB = [[190, 245, 255], [255, 190, 245], [255, 244, 170]];
// (the author, 2026-12-18: "I don't like the expanding cloud. Let's zoom in more and show less: the full white screen
// shows for a fraction of a second then we are back at the zoomed version but now the balls next to the singularity are
// fully lit like it was and a bit higher, then the ones next to it, and so on and it creates this wave at 45º of balls
// lighting up and raising then lowering slowly"): the field as it lay, and a front that leaves the apex along
// dx + dz; a sphere it reaches lights up and rises, then comes down slowly and keeps a little of the light.
const BANG_V = 16, BANG_H = 1.0, BANG_LIT = [255, 247, 220];
// (its own lattice from the apex, BANG_NX wide and as deep: the field's rows reach only 32 units this side of the ceiling,
// and backing off the camera saw where they end; laid during the flash. The author, 2026-12-18: "we actually see the
// end of the balls on the bottom")
// The lattice is a wedge along the diagonal from the apex (u along it, v across), as wide as the frame sees, so the
// spheres reach the bottom of the frame however far the camera backs off.
const BANG_UV = (() => { const L = []; for (let k = 0; L.length < N; k++) { const u = 0.6 + k * SP * 0.866, W = Math.min(u, 0.6 * u + 14);
  for (let v = -W + (k % 2 ? SP / 2 : 0); v <= W && L.length < N; v += SP) L.push([u, v]); } return L; })();
function bang(t, o, T, env) { const zA = -(KA - lkAt(T)) * DEC;
  return { P: BANG_UV.map(([u, v], n) => { const p = { x: XA + 0.4 + (u + v) * Math.SQRT1_2, y: 0, z: zA + 0.4 + (u - v) * Math.SQRT1_2, s: 1, rgb: GROUND_RGB[Math.floor(hash(n, 22) * GROUND_RGB.length)], snap: t < 0.3, fast: true };
    const age = t - 0.2 - u * Math.SQRT2 / BANG_V; if (age <= 0) return p;
    // (up by no more than its own height, quickly, then down slowly, and as bright as it is high: the author, 2026-12-18)
    const hi = ease(age / 0.3) * Math.exp(-Math.max(0, age - 0.3) / 1.9), lit = 0.1 * ease(age / 0.3) + 0.9 * hi;
    p.y = BANG_H * hi; p.rgb = mix(p.rgb, BANG_LIT, 0.45 * lit); p.solid = 0.5 * lit; /* lit, not white: each keeps its colour */ return p; }) };
}
const off = (t, o, T) => ({ P: Array.from({ length: N }, (_, n) => park(n, T)) });   // the ceiling: no field any more
const SCENES = { lake, nuclei, glow, bonds, pair, fish, water, thick, matter, atom, unified, higgs, off, bang };

// how a sphere is drawn (`?look=` in the address, to compare): `glsl` sets gl_FragColor from base (its colour), lit
// (the colour with light and shadow), ndv (1 facing the camera, 0 at its rim) and fr = 1 - ndv
const LOOKS = {
  plastic: { glsl: "" },
  // a soap bubble: clear in the middle, bright at the rim, light adding up where bubbles overlap
  bubble: { add: true, depth: false, glsl: "gl_FragColor = vec4(base * (0.25 + 1.5 * pow(fr, 2.0)) + vec3(0.9) * pow(fr, 5.0) + lit * 0.18, 0.2 + 0.8 * pow(fr, 1.6));" },
  // a ball of light: brightest in the middle, soft at the edge
  glow: { glsl: "gl_FragColor = vec4(base * (0.3 + 0.95 * pow(ndv, 1.4)) + vec3(1.0) * pow(ndv, 9.0) * 0.3 + lit * 0.12, smoothstep(0.0, 0.4, ndv));" },
  // glass: seen through, with a bright rim and the light's shading kept
  glass: { glsl: "gl_FragColor = vec4(base * (0.2 + 1.3 * pow(fr, 2.2)) + lit * 0.45, 0.4 + 0.6 * pow(fr, 1.5));" },
  // a pearl: glossy, with a rim that shifts from blue to pink
  pearl: { rough: 0.18, glsl: "gl_FragColor.rgb = lit + pow(fr, 2.5) * mix(vec3(0.45, 0.8, 1.0), vec3(1.0, 0.55, 0.9), nn.y * 0.5 + 0.5) * 0.95;" },
};
const LOOK = "plastic";
// the light a temperature gives off: name, longest and shortest wavelength (log10 cm), colour
const WBAND = [["INFRARED", -1, -4.155, [224, 86, 74]], ["VISIBLE LIGHT", -4.155, -4.398, [255, 255, 255]], ["ULTRAVIOLET", -4.398, -6, [180, 140, 255]], ["X-RAYS", -6, -9, [111, 182, 255]], ["GAMMA RAYS", -9, -18, [125, 255, 176]]];

// ---- the chart as the ground: its colour by temperature, its grid of sizes and masses (diagonals here), the axis with
// its ticks, the forbidden zone left of the axis and past the ceiling, the black hole line across; far away it fades
const SKY = [0.02, 0.026, 0.06];
// The ground's colours are the app's own background (the author, 2026-12-11: "if not the real background of the app at
// least its colours underneath the bubbles"): the chart's tiles (public/tiles, level 4: 23 px to a power of ten) that
// hold the whole triangle, joined into one picture. TILE: first column and row, columns, rows.
const TILE = { z: 4, c0: 1, r0: 3, nc: 4, nr: 6, px: 512, sx: 46.1 / 2, sy: 43.5 / 2, rMin: -78.09110629067244, mMax: 132.3287356321839 };
const BG = document.createElement("canvas"); BG.width = TILE.nc * TILE.px; BG.height = TILE.nr * TILE.px;
// Loaded before the first frame: narration.js awaits `ready` after importing this module. (Not a top-level await:
// the site's build targets don't have it, and it broke `vite build`.)
let DECAL = null; export const loadDecal = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { DECAL = im; ok(); }; im.onerror = () => no(new Error(`no picture ${src}`)); im.src = src; });
export const ready = (async () => {
await Promise.all(Array.from({ length: TILE.nc * TILE.nr }, (_, k) => new Promise((done) => { const c = k % TILE.nc, r = Math.floor(k / TILE.nc), im = new Image();
  im.onload = () => { BG.getContext("2d").drawImage(im, c * TILE.px, r * TILE.px); done(); }; im.onerror = done; im.src = `${import.meta.env.BASE_URL}tiles/z${TILE.z}/tile_${TILE.c0 + c}_${TILE.r0 + r}.webp`; })));
await document.fonts.load('700 150px "Barlow Condensed"').catch(() => {});
})();
const GROUND = {
  vertex: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: `varying vec3 vW; uniform float uAl, uK, uGlow, uFar, uBright, uGrid, uAxis, uLines; uniform sampler2D uBg;
    float ln(float x, float w) { float f = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(0.0, w * fwidth(x) + 0.0008, f); }
    vec3 pal(float k) { vec3 c = vec3(0.07, 0.09, 0.21);
      c = mix(c, vec3(0.16, 0.11, 0.42), smoothstep(7.0, 12.0, k)); c = mix(c, vec3(0.40, 0.10, 0.56), smoothstep(12.0, 15.5, k));
      c = mix(c, vec3(0.66, 0.13, 0.55), smoothstep(16.0, 24.0, k)); c = mix(c, vec3(0.72, 0.34, 0.42), smoothstep(24.0, 30.0, k));
      return mix(c, vec3(0.56, 0.50, 0.44), smoothstep(30.0, 32.2, k)); }
    void main() { float k = uK - vW.z / ${DEC}.0, u = (vW.x - (${XA}.0)) / ${DEC}.0, d = distance(cameraPosition, vW);
      float n = sin(vW.x * 0.21 + sin(vW.z * 0.13 + k)) * sin(vW.z * 0.17 + sin(vW.x * 0.11));
      // The background is a painting whose triangle has edges at 45° in its pixels, not exactly on the chart's lines
      // (the author, 2026-12-11: "the background is not aligned with the axis"), so it is laid by its own edges: its
      // Compton edge on the axis, its black hole edge on the ceiling. Measured in the joined tiles: the apex at
      // (543.5, 1443.5) px, 22.4 px along each edge to a power of ten.
      float dk = ${KA} - k; vec2 px = vec2(543.5 + 22.4 * (u + dk), 1443.5 + 22.4 * (dk - u)), uv = vec2(px.x / ${TILE.nc * TILE.px}.0, 1.0 - px.y / ${TILE.nr * TILE.px}.0);
      vec3 c = texture2D(uBg, uv).rgb * (0.95 + 0.06 * n);
      c += (ln(k + u + 0.19, 1.2) + ln(k - u + ${WIDE ? 0.644 : 0.356}, 1.2)) * 0.17 * uGrid * uLines;                    // the chart's own grid: masses and sizes
      float inside = step(0.0, u) * step(k, ${KA}) * step(u + ${KA} - k, 60.9);   // the third edge: the universe's own size
      c = mix(c * 0.55, c, inside);   // the forbidden zone
      float ax = (1.0 - smoothstep(0.07, 0.16, abs(vW.x - (${XA}.0)))) * step(k, ${KA});
      float tk = step(-1.5, vW.x - (${XA}.0)) * step(vW.x - (${XA}.0), 0.0) * ln(k, 1.4);                 // a tick at each power of ten
      tk += step(-0.8, vW.x - (${XA}.0)) * step(vW.x - (${XA}.0), 0.0) * (ln(k - 0.30103, 1.2) + ln(k - 0.69897, 1.2)) * 0.7;
      c = mix(c, vec3(0.95), clamp(ax + tk * step(k, ${KA}), 0.0, 1.0) * uGrid * uAxis);
      float bh = (1.0 - smoothstep(0.1, 0.3, abs(k - ${KA}) * ${DEC}.0)) * step(-0.02, u);   // the black hole line
      c = mix(c, vec3(1.0, 0.5, 0.48), bh);
      c += vec3(1.0, 0.95, 0.9) * uGlow * exp(-distance(vW.xz, vec2(${XA}.0, (uK - ${KA}) * ${DEC}.0)) / 9.0);   // the apex
      gl_FragColor = vec4(mix(c * uBright, vec3(${SKY}), smoothstep(110.0 * uFar, 230.0 * uFar, d)), uAl); }`,
};
// the colours of light, 0 violet … 1 red
const RAINBOW = (u) => { const C = [[150, 70, 255], [70, 90, 255], [40, 190, 255], [60, 230, 110], [255, 235, 60], [255, 150, 40], [255, 55, 45]], x = clamp(u) * 6, i = Math.min(5, Math.floor(x)); return C[i].map((v, j) => lerp(v, C[i + 1][j], x - i)); };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = (n) => (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map(d => SUP[d]).join("");
const BIG = [[12, "trillion"], [9, "billion"], [6, "million"]];
function kelvin(n, mul) {   // 10^n × mul
  if (n < 6) return `${(mul * 10 ** n).toLocaleString("en-US")} K`;
  if (n < 15) { const [e, w] = BIG.find(b => n >= b[0]); return `${mul * 10 ** (n - e)} ${w} K`; }
  return `${mul > 1 ? mul + " × " : ""}10${sup(n)} K`;
}

/** `draw(ctx, w, h, t, cues, env)`, as createFields() of narr-fields.js; env.cues are all the take's cues (the flight's
 *  `k3d`, the marks, the ending) and env.scene the take's scene. */
// the same path through keys as src/narr-chart3d.js's `cam3` (a monotone cubic, per number), so that one engine can take over from the other
function pathOf4(keys) { const k = keys.filter((p, i) => i === 0 || p.t > keys[i - 1].t + 1e-3), n = k.length, dim = k[0].v.length, M = k.map(() => new Array(dim).fill(0));
  for (let c = 0; c < dim; c++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((k[i + 1].v[c] - k[i].v[c]) / (k[i + 1].t - k[i].t));
    if (n > 1) { M[0][c] = d[0]; M[n - 1][c] = d[n - 2]; } for (let i = 1; i < n - 1; i++) M[i][c] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); }
  return (T) => { if (T <= k[0].t) return k[0].v; if (T >= k[n - 1].t) return k[n - 1].v; let i = 0; while (k[i + 1].t < T) i++;
    const h = k[i + 1].t - k[i].t, u = (T - k[i].t) / h, u2 = u * u, u3 = u2 * u; return k[i].v.map((p, c) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * M[i][c] + (-2 * u3 + 3 * u2) * k[i + 1].v[c] + (u3 - u2) * h * M[i + 1][c]); }; }
export function createFields3D(look = LOOK) {
  const TS = document.createElement("canvas"), cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 700);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1830, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(-34 + CX, 60, 30); sun.target.position.set(CX, 0, 0); scene.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 50, bottom: -50, near: 1, far: 200 }); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.04; scene.add(sun);
  scene.fog = new THREE.Fog(0x000000, 96, 176);
  const bgTex = new THREE.CanvasTexture(BG); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  const gU = { uAl: { value: 1 }, uK: { value: 2 }, uGlow: { value: 0 }, uFar: { value: 1 }, uBright: { value: 1 }, uGrid: { value: 1 }, uLines: { value: 1 }, uAxis: { value: 1 }, uBg: { value: bgTex } };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ vertexShader: GROUND.vertex, fragmentShader: GROUND.fragment, uniforms: gU, fog: false, depthWrite: false, transparent: WIDE }));   // (no depth: a wave's trough or the proton's dent is never hidden under it)
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.8, -150); ground.renderOrder = -1; scene.add(ground);
  const L = LOOKS[look] || LOOKS.plastic;
  const mat = new THREE.MeshStandardMaterial({ roughness: L.rough ?? 0.42, metalness: 0.05, transparent: true, depthWrite: L.depth !== false, blending: L.add ? THREE.AdditiveBlending : THREE.NormalBlending });
  // the fog takes the spheres' opacity, not their colour; the look colours them
  mat.onBeforeCompile = (sh) => { sh.vertexShader = "attribute float aSolid; varying float vSolid;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vSolid = aSolid;");
    sh.fragmentShader = "varying float vSolid;\n" + sh.fragmentShader.replace("#include <fog_fragment>", `
    float fa = 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
    vec3 nn = normalize(normal); float ndv = clamp(abs(dot(nn, normalize(vViewPosition))), 0.0, 1.0); float fr = 1.0 - ndv; vec3 base = diffuseColor.rgb; vec3 lit = gl_FragColor.rgb;
    ${L.glsl}
    // a solid sphere (the quarks, the Higgs boson): a ball of its own light whatever the look
    // (2: matte, with no white highlight, so that a dark colour stays dark: the Higgs field's green)
    if (vSolid > 0.0) gl_FragColor = mix(gl_FragColor, vec4(vSolid > 1.5 ? base * (0.5 + 1.0 * pow(ndv, 1.8)) + base * 1.1 * pow(fr, 3.0) + vec3(1.0) * pow(ndv, 10.0) * 0.1 : base * (0.6 + 0.8 * pow(ndv, 1.2)) + base * 0.7 * pow(fr, 3.0) + vec3(1.0) * pow(ndv, 6.0) * 0.4, 1.0), min(vSolid, 1.0));
    gl_FragColor.a *= fa;`); };
  const geo = new THREE.SphereGeometry(0.5, 24, 16), aSolid = new THREE.InstancedBufferAttribute(new Float32Array(N + EXTRA), 1); geo.setAttribute("aSolid", aSolid);
  const mesh = new THREE.InstancedMesh(geo, mat, N + EXTRA);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  const M = new THREE.Matrix4(), col = new THREE.Color(), V = new THREE.Vector3(), tmp = new THREE.Vector3();
  // ---- flat things in the space (the author, 2026-12-12: flat arrows, and "flat but in 3d" words: "we'll use these 3d
  // words more now"): each word is a picture on a plane, laid by `right` and `up`; an arrow is a flat shape; a border is
  // a thin strip across the chart. They are part of the scene, so they come with its perspective and its tilt shift.
  const flatMat = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o });
  const WORDS = new Map(), ARROWS = [], LINES = [], unit = new THREE.PlaneGeometry(1, 1), vR = new THREE.Vector3(), vU = new THREE.Vector3(), vN = new THREE.Vector3();
  const flatMesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 3; o.visible = false; scene.add(o); return o; };
  const lay = (o, at, right, up, w, h, rgb, a) => { vR.set(...right).normalize(); vU.set(...up).normalize(); vN.crossVectors(vR, vU); if (o.material.uniforms?.a) o.material.uniforms.a.value = a;
    o.matrix.makeBasis(vR.multiplyScalar(w), vU.multiplyScalar(h), vN).setPosition(at[0], at[1], at[2]); o.matrixWorldNeedsUpdate = true; o.material.opacity = a; o.material.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace); o.visible = a > 0.02; };
  const FPX = 150, WH = 230;
  function word(txt) { let o = WORDS.get(txt); if (o) return o;
    const c = document.createElement("canvas"), g = c.getContext("2d"), font = () => { g.font = `700 ${FPX}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.letterSpacing = "0.07em"; g.textBaseline = "alphabetic"; g.textAlign = "left"; }; font();
    c.width = Math.ceil(g.measureText(txt).width) + 50; c.height = WH; font(); g.lineJoin = "round"; g.lineWidth = 22; g.strokeStyle = "rgba(0,0,0,0.55)"; g.strokeText(txt, 32, 170); g.fillStyle = "#fff"; g.fillText(txt, 32, 170);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = R.capabilities.getMaxAnisotropy();
    o = flatMesh(unit, flatMat({ map: tex })); o.asp = c.width / c.height; WORDS.set(txt, o); return o; }
  // (align: 0 from `at` on, 0.5 centred on it, 1 ending at it; `h` is the plane's height, the capitals 0.46 of it, in its middle)
  const putWord = (f) => { const o = word(f.txt), w = f.h * o.asp * (f.sx || 1), k = 0.5 - (f.align ?? 0.5); vR.set(...f.right).normalize(); lay(o, [f.at[0] + vR.x * w * k, f.at[1] + vR.y * w * k, f.at[2] + vR.z * w * k], f.right, f.up, w, f.h, f.rgb, f.a); };
  const arrowGeo = new THREE.ShapeGeometry(new THREE.Shape([[0, -0.075], [0.68, -0.075], [0.68, -0.21], [1, 0], [0.68, 0.21], [0.68, 0.075], [0, 0.075]].map(([x, y]) => new THREE.Vector2(x, y))));
  const putArrow = (f, n) => { const o = ARROWS[n] || (ARROWS[n] = flatMesh(arrowGeo, flatMat({}))); lay(o, f.at, f.dir, f.perp, f.len, f.len, f.rgb, f.a); };
  const putLine = (n, x0, x1, y, z, wd, rgb, a) => { const o = LINES[n] || (LINES[n] = flatMesh(unit, flatMat({}))); lay(o, [(x0 + x1) / 2, y, z], [1, 0, 0], [0, 0, -1], x1 - x0, wd, rgb, a); };
  // the flat chart's own picture, laid on the ground where it belongs while the camera is far off (the scene's `decal3`)
  let decal = null; if (DECAL) { const tx = new THREE.Texture(DECAL); tx.colorSpace = THREE.NoColorSpace; tx.anisotropy = R.capabilities.getMaxAnisotropy(); tx.needsUpdate = true; decal = flatMesh(unit, new THREE.ShaderMaterial({ uniforms: { m: { value: tx }, a: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; uniform sampler2D m; uniform float a; void main() { vec2 e = smoothstep(vec2(0.0), vec2(0.03), v) * smoothstep(vec2(0.0), vec2(0.03), 1.0 - v); gl_FragColor = vec4(texture2D(m, v).rgb, a * e.x * e.y); }" })); decal.renderOrder = -0.5; decal.material.color = new THREE.Color(); }
  let PATH4 = null, AXES = null, S = null, ENV = null, pathOf = null, END = {}, APEX_S = null;
  const ZOUT = 2.5;   /* after the bang the camera backs away only this far: the spheres stay spheres (the author, 2026-12-18) */
  const DT = 1 / 30, at = (c, t) => (SCENES[c.scene] || water)(t - c.time + (c.o.t0 || 0), c.o, t, ENV);
  const set = (T) => T.P.map(p => ({ fr: p.fr, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, s: p.s, rgb: [...p.rgb], solid: p.solid || 0 }));
  function step(T, dt) { const FO = frameAt(S.t);
    for (let n = 0; n < N; n++) { const q = S.Q[n], p = T.P[n], k = (p.fast ? 420 : 22) * (0.55 + 0.9 * hash(n, 9)), c = 2 * Math.sqrt(k) * (p.fast ? 1 : 0.85);
      if (!!p.fr !== !!q.fr) { const g = p.fr ? -1 : 1; q.y += g * FO[0]; q.z += g * FO[1]; q.fr = p.fr; }
      if (p.snap || (p.wrap && (Math.abs(p.z - q.z) > 50 || Math.abs(p.x - q.x) > 40))) { q.x = p.x; q.y = p.y; q.z = p.z; q.vx = q.vy = q.vz = 0; }   // round from the near edge to the far one, both out of sight
      q.vx += (k * (p.x - q.x) - c * q.vx) * dt; q.vy += (k * (p.y - q.y) - c * q.vy) * dt; q.vz += (k * (p.z - q.z) - c * q.vz) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const u = Math.min(1, dt * 5); q.s += (p.s - q.s) * u; q.solid = p.solid || 0; for (let i = 0; i < 3; i++) q.rgb[i] += (p.rgb[i] - q.rgb[i]) * u; }
  }
  return { draw(ctx, w, h, t, cues, env) { ENV = env;
    const all = env?.cues || [];
    if (pathOf !== all) { pathOf = all; const keys = all.filter(c => c.k3d != null).map(c => [c.time, c.k3d]); if (keys.length > 1) setPath(keys);
      END = { turn: all.find(c => c.turn3d)?.time ?? 1e9, zoom: (all.find(c => c.zoom3d) || all.find(c => c.turn3d))?.time ?? 1e9, zoomEnd: all.find(c => c.zoomEnd3d)?.time, bang: all.find(c => c.bang3d)?.time ?? 1e9, spill: all.find(c => c.spill3d)?.time ?? 1e9 }; SPILL = END.spill; S = null;
      const dv = WIDE && all.find(c => c.dive3); DIVE = dv ? { t0: dv.time, dur: dv.dive3.dur } : null; const K4 = all.filter(c => c.cam4); PATH4 = null; AXES = makeAxes(all);
      if (K4.length) { const keys = []; let last = null; for (const q of K4) { const v = [q.cam4.r, q.cam4.m, Math.log(q.cam4.d), q.cam4.yaw, q.cam4.pitch]; if (last && q.time > keys.at(-1).t + 0.05) keys.push({ t: q.time, v: last }); keys.push({ t: last ? q.time + (q.cam4.dur ?? 3) : q.time, v }); last = v; }
        const hm = all.find(c => c.home4); PATH4 = { at: pathOf4(keys), t0: K4[0].time, dur: K4[0].cam4.dur ?? 3, th: hm?.time ?? 1e9, dh: hm?.home4 ?? 5 }; } }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    let k = -1; for (let i = 0; i < cues.length; i++) if (cues[i].time <= t) k = i;
    if (k < 0 || !cues[k].scene) { S = null; return false; }
    const c = cues[k];
    if (!S || S.k !== k || t < S.t || t - S.t > 1) {   // a seek: from the scene before (settled), or a few seconds back
      const prev = k > 0 && cues[k - 1].scene ? cues[k - 1] : null, from = Math.max(c.time, t - 6);
      S = { k, t: from, Q: set(prev && from === c.time ? at(prev, c.time) : at(c, from)) };
    }
    const T = at(c, t);
    while (S.t < t - 1e-6) { const dt = Math.min(DT, t - S.t); S.t += dt; step(S.t >= t - 1e-6 ? T : at(c, S.t), dt); }
    const FO = frameAt(t), put = (n, p) => { const s = Math.max(0, p.s); M.makeScale(s, s, s); M.setPosition(p.x, p.y + (p.fr ? FO[0] : 0), p.z + (p.fr ? FO[1] : 0)); mesh.setMatrixAt(n, M); aSolid.array[n] = p.solid || 0; mesh.setColorAt(n, col.setRGB(p.rgb[0] / 255, p.rgb[1] / 255, p.rgb[2] / 255, THREE.SRGBColorSpace)); };
    S.Q.forEach((q, n) => put(n, q));
    for (let e = 0; e < EXTRA; e++) put(N + e, (T.X || [])[e] || { x: 0, y: -99, z: 0, s: 0, rgb: WHITE });
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; aSolid.needsUpdate = true;
    if (cv.width !== w || cv.height !== h) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    // the camera: over the middle of the frame, never still. At the end (the author: "we stay in perspective, but we
    // rotate it so that now the forbidden zone is ahead of us … sitting on the graph, looking at the Big Bang") it
    // comes round an eighth of a turn, to look at the apex from inside the triangle
    const lk = lkAt(t), tu = ease((t - END.zoom) / 14), yaw = Math.PI / 4 * tu + 0.045 * Math.sin(0.11 * t), fx = lerp(CX, XA, tu), fz = -(KA - lk) * DEC * tu, zA = -(KA - lk) * DEC;
    // between the collider and grand unification, twelve powers of ten in a few seconds, it climbs and comes down again
    // (the author, 2026-12-11: "as if a plane taking off and then landing at the GUT")
    const Zh = 1 + HOP * hopOf(t), bt = t - END.bang;
    // Through the last lines it closes in on the one sphere that sits on the apex, until that fills the frame; the bang
    // is a flash, and then it pulls away and comes round and up, in BANG_S seconds, to the whole triangle seen from
    // above as the app shows it (the author, 2026-12-11)
    const zi = clamp((t - END.zoom) / ((END.zoomEnd ?? END.bang) - END.zoom)), Zin = Math.exp(Math.log(ZMIN) * (0.35 * zi + 0.65 * ease(zi)));   /* the turn and the closing-in start together (the author, 2026-12-11) */
    const bs = clamp(bt / BANG_S), bw = bs ** 2.2;
    // (the author, later: "as we zoom into the singularity, we are just zooming in one of the balls. It's not a separate
    // ball": the sphere of the field that lies nearest the apex; it takes on light as the camera reaches it)
    let dist, bx = fx, bz = fz, by = lerp(17, 3, tu); APEX_S = null;
    if (zi > 0) { let best = -1, bd = 1e9; for (let n = 0; n < N; n++) { const q = S.Q[n]; if (q.s < 0.6) continue; const d = Math.hypot(q.x - XA - 0.6, q.z - zA - 0.6); if (d < bd) { bd = d; best = n; } }
      if (best >= 0) { const q = S.Q[best], e = ease(zi * 2.5); bx = lerp(fx, q.x, e); bz = lerp(fz, q.z, e); by = lerp(by, bt > 0 ? 0 : q.y, e); const g = ease(zi * 6); if (bt <= 0) { aSolid.array[best] = g; aSolid.needsUpdate = true; mesh.setColorAt(best, col.setRGB(lerp(q.rgb[0] / 255, 1, 0.8 * g), lerp(q.rgb[1] / 255, 0.97, 0.8 * g), lerp(q.rgb[2] / 255, 0.86, 0.8 * g), THREE.SRGBColorSpace)); mesh.instanceColor.needsUpdate = true; APEX_S = { x: q.x, y: q.y, z: q.z, s: q.s, a: g }; } } }
    if (true) { const Z = (bt > 0 ? Math.min(ZOUT, ZMIN + 0.0246 * BANG_V * bt * ease(bt / 0.8)) /* backing off in step with the front, which stays in the frame (the author, 2026-12-18: "we actually lose the wave on the view") */ : Zin) * Zh; dist = 92.6 * Z;
      cam.position.set(bx + 78 * Z * Math.sin(yaw), by * 0 + (50 + 1.5 * Math.sin(0.07 * t)) * Z, bz + 78 * Z * Math.cos(yaw)); cam.lookAt(tmp.set(bx + 10 * (Zh - 1), by, bz + 10 * (Zh - 1)));
      ground.position.set(0, -0.8, -150); ground.scale.setScalar(1);
      const fz2 = Zh * Math.max(1, Z / Zh);   /* (the fog backs off with the camera after the bang) */ scene.fog.near = 96 * fz2; scene.fog.far = 176 * fz2; gU.uFar.value = Zh; gU.uGrid.value = 1;
    } else { const e = ease(bs), yw = Math.PI / 4, el = lerp(0.571, 0.9, e), BF = C_END / NOW_C, tx = XA + 609 * BF * bw, tz = zA + 609 * BF * bw; dist = 92.6 * ZMIN + 5200 * BF * bw;
      cam.position.set(tx + dist * Math.cos(el) * Math.sin(yw), dist * Math.sin(el), tz + dist * Math.cos(el) * Math.cos(yw)); cam.lookAt(tmp.set(tx, 0.7 * (1 - bs), tz));
      ground.position.set(tx, -0.8, tz); ground.scale.setScalar(Math.max(1, dist / 40));
      scene.fog.near = dist * 50; scene.fog.far = dist * 60; gU.uFar.value = Math.max(1, dist / 20); gU.uGrid.value = 1 - ease(bw * 30);
    }
    // out of the water (`dive3`): from under the surface up to the flight's own place
    const e3 = DIVE ? riseAt(t) : 1, wet = 1 - ease((e3 - 0.3) / 0.45); gU.uAl.value = DIVE ? ease((e3 - 0.34) / 0.4) : 1; sun.position.y = 60 + (DIVE ? FO[0] * (1 - ease((e3 - 0.6) / 0.4)) : 0); sun.target.position.y = sun.position.y - 60;
    if (e3 < 0.9999) { const cy = camYAt(e3) + 1.5 * Math.sin(0.07 * t) * e3; cam.position.y = cy; cam.lookAt(tmp.set(bx, cy - dropAt(e3), bz)); }
    // `top3: { at, view: { k | apex, sx, sy, h, roll }, from, to, dur }`: the camera goes up to look straight down on the chart, or comes
    // down from there, so that the flat chart of the next chapter (or the last) and this one are the same picture: a place on it (`k`, a
    // temperature on the line, or its apex) at a share (sx, sy) of the frame, `h` units from top to bottom, turned by `roll` (the author,
    // 2026-12-30: "dont fade, truly transition it by zooming in and rotating. Everything is the same 3d chart")
    const TP = WIDE ? all.filter(q => q.top3 && q.time <= t).pop() : null; let tw = 0, tdist = 0;
    if (TP) { const o3 = TP.top3, v = o3.view, e = clamp((t - TP.time) / (o3.dur ?? 4)), s3 = e * e * e * (e * (6 * e - 15) + 10); tw = lerp(o3.from ?? 0, o3.to ?? 1, s3);
      if (tw > 1e-4) { const Dn = cam.position.clone().sub(tmp), dn = Dn.length(), el0 = Math.asin(Dn.y / dn), yw0 = Math.atan2(Dn.x, Dn.z), dt = v.h / 2 / Math.tan(Math.PI / 12), rl = (v.roll || 0) * Math.PI / 180;
        const az = v.apex ? zA : -(v.k - lk) * DEC, ox = (0.5 - v.sx) * v.h * w / h, oy = (0.5 - v.sy) * v.h, tx = XA + ox * Math.cos(rl) + oy * Math.sin(rl), tz = az - ox * Math.sin(rl) + oy * Math.cos(rl);
        const dd = Math.exp(lerp(Math.log(dn), Math.log(dt), tw)), g = (dd - dn) / (dt - dn), el = lerp(el0, Math.PI / 2, ease(tw * (v.apex ? 1.5 : 1.15))), yw = lerp(yw0, rl, ease(tw * 1.1)), cx = lerp(tmp.x, tx, g), cy = lerp(tmp.y, 0, g), cz = lerp(tmp.z, tz, g);
        cam.position.set(cx + dd * Math.cos(el) * Math.sin(yw), cy + dd * Math.sin(el), cz + dd * Math.cos(el) * Math.cos(yw)); cam.rotation.set(-el, yw, 0, "YXZ"); dist = tdist = dd;
        ground.position.set(cx, -0.8, cz); ground.scale.setScalar(Math.max(1, dd / 60)); gU.uFar.value = Math.max(1, dd / 40); } }
    // `cam4: { r, m, d, yaw, pitch, dur }`: the camera where src/narr-chart3d.js's `cam3` would have it (the place looked at, log cm and log g; the
    // distance in powers of ten; the heading, -45 = along this line; the height in degrees), from the flight's own place over the first cue's
    // `dur`; `home4: dur` goes back to the flight. The lens and the frame's shift go to that engine's too, so one can dissolve into the other.
    let w4 = 0; if (PATH4 && t >= PATH4.t0) { const q5 = (u) => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); }; w4 = q5((t - PATH4.t0) / PATH4.dur) * (1 - q5((t - PATH4.th) / PATH4.dh));
      if (w4 > 1e-4) { const [r4, m4, ld, y4, p4] = PATH4.at(t), U = DEC * Math.SQRT1_2, [tx, tz] = cw(r4, m4, lk), dt = Math.exp(ld) * U, Dn = cam.position.clone().sub(tmp), dn = Dn.length(), el0 = Math.asin(Dn.y / dn), yw0 = Math.atan2(Dn.x, Dn.z), far4 = Math.abs(Math.log(dt / dn)) > 0.4, dd = Math.exp(lerp(Math.log(dn), Math.log(dt), w4)), g = far4 ? (dd - dn) / (dt - dn) : w4;
        const el = lerp(el0, p4 * Math.PI / 180, w4), yw = lerp(yw0, -(y4 + 45) * Math.PI / 180, w4), cx = lerp(tmp.x, tx, g), cy = lerp(tmp.y, 0, g), cz = lerp(tmp.z, tz, g);
        cam.position.set(cx + dd * Math.cos(el) * Math.sin(yw), cy + dd * Math.sin(el), cz + dd * Math.cos(el) * Math.cos(yw)); cam.rotation.set(-el, yw, 0, "YXZ"); dist = tdist = dd; const fz4 = Math.max(1, dd / 100);
        ground.position.set(cx, -0.8, cz); ground.scale.setScalar(Math.max(1, dd / 60)); gU.uFar.value = Math.max(Zh, lerp(1, 2, w4) * fz4); scene.fog.near = 96 * fz4; scene.fog.far = 176 * fz4; } }
    cam.fov = lerp(30, 42, w4);
    // seen from anywhere but the flight's own place, the plane of spheres would show its ends (the author, 2026-12-30: "like seeing the unpainted
    // backside in a prop in a movie"): from far away there are none, and near the plane's far, near and right ends they shrink to nothing
    if (w4 > 1e-3) { const near4 = ease((330 - tdist) / 170), k4 = ease(w4 * 9), soft = (x, z) => near4 * lerp(1, ease(Math.min(XA + WID - x, ZN - z, z - ZN + LEN) / 34), k4);
      S.Q.forEach((q, n) => { const f = soft(q.x, q.z + (q.fr ? FO[1] : 0)); if (f < 0.999) put(n, { ...q, s: q.s * f }); }); for (let e = 0; e < EXTRA; e++) { const q = (T.X || [])[e]; if (q) { const f = soft(q.x, q.z); if (f < 0.999) put(N + e, { ...q, s: q.s * f }); } } mesh.instanceMatrix.needsUpdate = true; }
    if (decal) { const sD = env.scene.decal3; decal.visible = (!!TP || w4 > 0) && tdist > 260; if (decal.visible) { const v = sD.view, W3 = v.h * w / h, rl = v.roll * Math.PI / 180, ox = (0.5 - v.sx) * W3, oy = (0.5 - v.sy) * v.h;
        const R3 = [Math.cos(rl), 0, -Math.sin(rl)], U3 = [-Math.sin(rl), 0, -Math.cos(rl)]; const dA = ease((tdist - (w4 > 0 ? 300 : 700)) / (w4 > 0 ? 1500 : 2600)); if (w4 > 0) gU.uAl.value *= 1 - ease((dA - 0.75) / 0.25);   /* (far off only the picture shows, not the ground past its edges) */ lay(decal, [XA + ox * R3[0] - oy * U3[0], -0.7, zA + ox * R3[2] - oy * U3[2]], R3, U3, W3, v.h, WHITE, dA); } }
    if (WIDE) { const q = (1 - ease(tu * 2)) * (1 - ease(tw * 1.3)); const od = (n) => { const c = all.find(e => e.rail3 === n); return c ? ease((t - c.time) / 2.4) : 0; };   // (room for the rulers on the left as they come)
      cam.setViewOffset(w, h, (0.17 - 0.055 * od("energy") - 0.045 * od("mass")) * w * q * (1 - w4), lerp(0.1 * h * q, 0.07 * h, w4), w, h); }   // (the axis to the left, the ground higher, clear of the captions)
    cam.near = clamp(dist * 0.02, 0.05, 40); cam.far = Math.max(700, dist * 4); cam.updateProjectionMatrix();
    const axT = all.find(q => q.axis3)?.time ?? -9, axIn = ease((t - axT) / 0.9);   /* the axis comes in when it is named (the author, 2026-12-11) */
    const roT = all.find(q => q.railsOut3)?.time ?? 1e9, railsOn = 1 - ease((t - roT) / 1.2);   // (the rulers go when the line stops being all there is)
    gU.uAxis.value = axIn; { const g = all.find(q => q.gridIn3); gU.uLines.value = g ? ease((t - g.time) / 1.8) : 1; }   /* `gridIn3`: no grid of sizes and masses until this cue, while the chart is still one line (the author, 2026-12-30) */ gU.uBright.value = 1; gU.uK.value = lk; gU.uGlow.value = tu * (0.5 + 0.2 * Math.sin(t * 2.2)) * (1 - ease(bt / 0.8));
    for (const o of WORDS.values()) o.visible = false; for (const o of ARROWS) o.visible = false; for (const o of LINES) if (o) o.visible = false;
    { const sc = k > 0 && cues[k - 1].scene === c.scene ? 1 : ease((t - c.time) / 0.8); let na = 0; for (const f of T.flat || []) { const g = DIVE ? { ...f, at: [f.at[0], f.at[1] + FO[0], f.at[2] + FO[1]], a: f.a * sc } : { ...f, a: f.a * sc }; f.arrow ? putArrow(g, na++) : putWord(g); } }
    // the borders (the author, 2026-12-12: "flat words laying horizontally as if hovering over the chart above the waves …
    // to accompany 3d lines that separate things … Crossing these is like crossing a border floating by"): a line across
    // the chart at its temperature, and past it the name of what is there (`near`: written on this side of the line)
    { const ba = (1 - ease(zi / 0.4)) * axIn * (1 - ease(tw * 1.8)) * (1 - ease(w4 * 1.8)),   /* (gone as the camera closes in on the apex) */ BH = 4.6, BY = 2.7; let nl = 0;
      if (ba > 0.02) for (const b of env?.scene?.borders3 || []) { const z = -(Math.log10(b.k) - lk) * DEC, zr = z - fz, a = ba * clamp((zr + 185 * Zh) / 60) * clamp((36 - zr) / 14) * (b.k < 400 && all.some(c => c.waterOut3 && c.time <= t) ? 1 - ease((t - all.find(c => c.waterOut3).time) / 0.7) : 1); if (a < 0.02) continue;
        if (!b.noLine) putLine(nl++, XA, XA + 140, BY, z, 0.2, b.rgb || WHITE, 0.9 * a);
        putWord({ txt: b.txt, at: [b.x ?? XA + 3.2, BY, z + (b.near ? 1 : -1) * (0.9 + 0.23 * BH)], right: [1, 0, 0], up: [0, 0, -1], h: BH, sx: 0.72, rgb: b.rgb || WHITE, a, align: 0 }); } }
    // the rulers' lines and names on the ground (see `rail3` below), and `range3: [from, to]` (kelvin), a stretch of the line lit across the chart
    if (WIDE) { let nl = 40; const zK = (K) => -(K - lk) * DEC, bandAt = (t - (all.find(c => c.rail3 === "wavelength")?.time ?? 1e9)), wa = ease(bandAt / 0.9) * axIn * (1 - ease(tw * 1.8)) * railsOn, xW = XA + 50, vis = (z0, z1) => [Math.max(z0, -150), Math.min(z1, 60)];
      if (wa > 0.02) for (const [nm, la, lb, rgb] of WBAND) { const K0 = Math.log10(0.2898) - la, K1 = Math.log10(0.2898) - lb, [z0, z1] = vis(zK(K1), zK(K0)); if (z1 <= z0) { nl++; continue; } const o = LINES[nl] || (LINES[nl] = flatMesh(unit, flatMat({}))); nl++; lay(o, [xW, 0.4, (z0 + z1) / 2], [1, 0, 0], [0, 0, -1], nm === "VISIBLE LIGHT" ? 1.1 : 0.6, z1 - z0, rgb, nm === "VISIBLE LIGHT" ? 0 : 0.95 * wa);
        if (nm === "VISIBLE LIGHT") for (let i = 0; i < 28; i++) { const za = lerp(zK(K1), zK(K0), i / 28), zb = lerp(zK(K1), zK(K0), (i + 1) / 28), s = LINES[100 + i] || (LINES[100 + i] = flatMesh(unit, flatMat({}))); if (zb < -150 || za > 60) continue; lay(s, [xW, 0.45, (za + zb) / 2], [1, 0, 0], [0, 0, -1], 2.6, zb - za + 0.03, RAINBOW((i + 0.5) / 28), wa); }   // (its own colours, violet at the hot end: "visible light marker deserves a rainbow", the author, 2026-12-30)
        const zc = nm === "VISIBLE LIGHT" ? (z0 + z1) / 2 : clamp(zK((K0 + K1) / 2), z0 + 10, Math.max(z0 + 10, Math.min(z1 - 10, 4))), ba = wa * (1 - ease(w4 * 2)) * ease((bandAt - 2.7) / 0.8) * clamp((zc + 120) / 40) * clamp((30 - zc) / 14) * clamp((z1 - z0 - 6) / 8); if (ba > 0.02) putWord({ txt: nm, at: [xW - 1.6, 1.5, zc], right: [1, 0, 0], up: [0, 0, -1], h: 4.2, sx: 0.72, rgb, a: ba, align: 1 }); }
      const RG = all.filter(c => "range3" in c && c.time <= t).pop(), ra = RG?.range3 ? ease((t - RG.time) / 0.6) : 0; if (ra > 0.02) { const [z0, z1] = [zK(Math.log10(RG.range3[1])), zK(Math.log10(RG.range3[0]))], o = LINES[60] || (LINES[60] = flatMesh(unit, flatMat({}))); lay(o, [XA + 70, 1.6, (z0 + z1) / 2], [1, 0, 0], [0, 0, -1], 140, z1 - z0, [255, 214, 102], 0.20 * ra * axIn); }
      for (const q of all) if (q.big3 && q.time <= t && t - q.time < 3.4) { const d = t - q.time, a = Math.min(ease(d / 0.35), 1 - ease((d - 2.6) / 0.7)) * axIn, [txt, x, rgb = WHITE, hb = 9.5, zb = -6] = q.big3; putWord({ txt, at: [XA + x, 2.2, zb], right: [0, 0, -1], up: [-1, 0, 0], h: hb, sx: 0.8, rgb, a, align: 0.5 }); } }
    R.render(scene, cam);
    ctx.fillStyle = `rgb(${SKY.map(v => Math.round(v * 255))})`; ctx.fillRect(0, 0, w, h);
    if (DIVE && wet > 0.01) { V.set(MX, 0, ZN).project(cam); const y0 = clamp((1 - V.y) / 2 * h, -h, h), under = camYAt(e3) < 0.1 && V.z > 1 ? 0 : y0, g = ctx.createLinearGradient(0, Math.min(under, 0), 0, h); g.addColorStop(0, `rgba(16,66,128,${wet})`); g.addColorStop(0.45, `rgba(9,38,92,${wet})`); g.addColorStop(1, `rgba(4,14,42,${wet})`); ctx.fillStyle = g; ctx.fillRect(0, Math.max(0, under), w, h); }
    ctx.drawImage(cv, 0, 0);
    // tilt shift (the author, 2026-12-11: "a tilt shift blur to the top and a bit of the bottom (not on the labels)"):
    // a blurred copy laid over the far field and the nearest rows, before anything is written; gone in the pull-out
    const ts = (1 - ease(tw * 1.8)) * (1 - ease(w4 * 1.2)); if (ts > 0.02) { if (TS.width !== w || TS.height !== h) { TS.width = w; TS.height = h; } const b = TS.getContext("2d"); b.globalCompositeOperation = "copy"; b.filter = `blur(${(w / WU * 7).toFixed(1)}px)`; b.drawImage(cv, 0, 0); b.filter = "none";
      b.globalCompositeOperation = "destination-in"; const g = b.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.24, "rgba(0,0,0,1)"); g.addColorStop(0.42, "rgba(0,0,0,0)"); g.addColorStop(0.84, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.9)"); b.fillStyle = g; b.fillRect(0, 0, w, h);
      ctx.globalAlpha = ts; ctx.drawImage(TS, 0, 0); ctx.globalAlpha = 1; }
    const u = k > 0 && cues[k - 1].scene === c.scene ? 1 : ease((t - c.time) / 0.8), HH = WU * h / w;
    const proj = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) * WU / 2, (1 - V.y) * 0.5 * HH, V.z]; };
    const text = (txt, x, y, rgb, px, a, align = "center") => { if (a <= 0.02) return; ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3, px / 5);
      ctx.strokeStyle = `rgba(0,0,0,${0.6 * a})`; ctx.strokeText(txt, x, y); ctx.fillStyle = `rgba(${rgb},${a})`; ctx.fillText(txt, x, y); };
    ctx.save(); ctx.scale(w / WU, w / WU);
    // the axis's numbers: flat, floating at their places on it; nearer ones larger
    const zOf = (K) => -(K - lk) * DEC, live = (c0) => { let v; for (const q of all) { if (q.time > t) break; if (q[c0] !== undefined) v = q; } return v; };
    const axisA = (1 - ease((t - END.bang - 0.2) / 0.5)) * axIn, marks = (live("marks")?.marks || []), mt = live("marks")?.time ?? 0;
    const spot = (K, y = 0) => { const z = zOf(K), [x0, y0, d0] = proj(XA, y, z), [x1] = proj(XA + 1, y, z); return { x: x0, y: y0, px: Math.abs(x1 - x0), ok: d0 < 1 && (tw > 0.05 || (z < 40 + 60 * w4 && z > -190)), far: Math.max(ease(tw * 2 - 0.4), clamp((z + 190) / 60) * clamp((44 - z) / 8)), dec: Math.abs(proj(XA, y, z)[1] - proj(XA, y, z - DEC)[1]) }; };
    const TPX = (px, sp, small) => (tw < 0.01 ? px : lerp(px, sp.dec > (small ? 90 : 26) ? (small ? 13 : 15) : 0, ease(tw * 1.6 - 0.5)));
    const moT = all.find(q => q.marksOut3)?.time ?? 1e9, marksOut = 1 - ease((t - moT) / 0.9);   /* `marksOut3`: the marks fade (the author, 2026-12-18: "fade out the 10³² K since it's not showing any information") */
    if (axisA > 0.02) {
      for (let n = Math.floor(lk - (tw > 0.05 ? 4 : 1)); n <= Math.min(32, Math.ceil(lk + 5)); n++) for (const mul of [1, 2, 5]) { const K = n + Math.log10(mul); if (K > KA) continue;
        const sp = spot(K); if (!sp.ok || marks.some(m => Math.abs(Math.log10(m.k) - K) < 0.16)) continue;
        const px = TPX(clamp(sp.px * (mul === 1 ? 1.5 : 1.15), 0, mul === 1 ? 24 : 17), sp, mul > 1); if (px < (mul === 1 ? 7 : 9)) continue;
        ctx.font = `600 ${px}px Inter, sans-serif`; const tw = ctx.measureText(kelvin(n, mul)).width;
        text(kelvin(n, mul), Math.max(tw + 6, sp.x - 8 - px * 0.5), sp.y + px * 0.35, mul === 1 ? WHITE : [185, 195, 215], px, railsOn * axisA * sp.far * clamp((px - (mul === 1 ? 7 : 9)) / 3) * clamp((sp.x - 4) / 30), "right"); }
      for (const nt of env?.scene?.tempNotes || []) { const K = Math.log10(nt.k), sp = spot(K); if (!sp.ok || marks.some(m => Math.abs(Math.log10(m.k) - K) < 0.3)) continue;
        const px = TPX(clamp(sp.px * (1.2 + 0.9 * w4), 0, 19 + 7 * w4), sp, false); if (px < 9) continue; const a = axisA * sp.far * clamp((px - 9) / 3) * 0.85 * (1 - w4 * clamp((sp.y / HH - 0.80) / 0.05));
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, px * 0.2, 0, TAU); ctx.fill(); text(nt.label, sp.x + px * 0.6, sp.y + px * 0.35, [225, 230, 240], px, a, "left"); }
      // the other rulers of the same line (`rail3: "wavelength" | "energy" | "mass"`, from a cue on): energy and mass left of the
      // temperatures, the wavelength of the light each temperature gives off on a line of its own to the right, in the light's colours;
      // each new one's name lies along it for a moment
      if (WIDE) { const top = ease(tw), rl = (n) => { const q = all.find(c => c.rail3 === n); return q ? { t: q.time, a: railsOn * axisA * ease((t - q.time) / 0.9) } : { a: 0, t: 1e9 }; }, WL = rl("wavelength"), EN = rl("energy"), MA = rl("mass"), SL = (1 - ease(zi * 3));
        const LC = lerp(Math.log10(0.2898), Math.log10(0.229), ease((t - (all.find(c => c.exact3)?.time ?? 1e9)) / 3)), xW = XA + lerp(50, 205, top), pre = { [-6]: "µ", [-3]: "m", 0: "", 3: "k", 6: "M", 9: "G", 12: "T", 15: "P", 18: "E" };
        const at = (x, K) => { const [px0, py0, d0] = proj(x, 0, zOf(K)), [px1] = proj(x + 1, 0, zOf(K)), z = zOf(K); return { x: px0, y: py0, u: Math.abs(px1 - px0), ok: d0 < 1 && (tw > 0.05 || (z < 40 && z > -150)), far: Math.max(ease(tw * 2 - 0.4), clamp((z + 150) / 50) * clamp((42 - z) / 8)) }; };
        const column = (x, a, name, rgb) => { if (a < 0.02) return; for (let e = -3; e <= 18; e++) { const K = e + 4.0647, sp = at(x, K); if (!sp.ok) continue; const b = 3 * Math.floor(e / 3), px = tw > 0.01 ? lerp(clamp(sp.u * 1.25, 0, 19), 13, ease(tw * 1.6 - 0.5)) : clamp(sp.u * 1.25, 0, 19); if (px < 8) continue; text(`${10 ** (e - b)} ${pre[b]}eV${name === "MASS" ? "/c²" : ""}`, sp.x, sp.y + px * 0.35, rgb, px, a * SL * sp.far * clamp((px - 8) / 3) * clamp((sp.x - 30) / 40), "right"); } };
        column(XA - lerp(11.5, 32, top), EN.a, "ENERGY", [255, 217, 160]); column(XA - lerp(21, 53, top), MA.a, "MASS", [255, 179, 138]);
        if (WL.a > 0.02) for (let e = -18; e <= -2; e++) for (const mul of [1, 2, 5]) { const K = LC - 2 - (e + Math.log10(mul)), sp = at(xW, K); if (!sp.ok) continue; const b = 3 * Math.floor(e / 3), px = lerp(clamp(sp.u * (mul === 1 ? 1.4 : 1.05), 0, mul === 1 ? 21 : 15), mul === 1 ? 13 : 0, ease(tw * 1.6 - 0.5)); if (px < 8) continue;
          text(`${mul * 10 ** (e - b)} ${{ [-3]: "mm", [-6]: "µm", [-9]: "nm", [-12]: "pm", [-15]: "fm", [-18]: "am" }[b]}`, sp.x + 8 + px * 0.4, sp.y + px * 0.35, mul === 1 ? WHITE : [185, 195, 215], px, WL.a * SL * sp.far * clamp((px - 8) / 3) * clamp((WU - 24 - sp.x) / 40), "left"); } }
      for (const m of marks) { const sp = spot(Math.log10(m.k)); if (!sp.ok) continue; const px = clamp(sp.px * 1.6, 13, 26) * (1 + 0.15 * w4), a = axisA * sp.far * ease((t - mt) / 0.5) * marksOut;
        ctx.fillStyle = `rgba(255,214,102,${a})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, px * 0.22, 0, TAU); ctx.fill();
        if (m.ruler) text(m.ruler, sp.x - 8 - px * 0.4, sp.y + px * 0.35, GOLD, px, a, "right"); if (m.label) { const lx = sp.x + px * 0.6, ly = sp.y + px * 0.35; text(m.label, lx, ly, WHITE, px, a, "left"); if (WIDE && m.label === "visible light" && a > 0.02) { const lw = ctx.measureText(m.label).width, g = ctx.createLinearGradient(lx, 0, lx + lw, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(${RAINBOW(1 - i / 8).map(v => Math.round(lerp(v, 255, 0.18)))},${a})`); ctx.fillStyle = g; ctx.fillText(m.label, lx, ly); } } }
      // the limits: a dashed line across the chart at the collider's reach and at the ceiling (the author, 2026-12-11)
      for (const q of all) { if (q.time > t || !q.limit3) continue; /* (the list is not in time order) */ const z = zOf(Math.log10(q.limit3.k)), [x0, y0, d0] = proj(XA, 0.2, z), [x1, y1, d1] = proj(XA + 80, 0.2, z), [tx, ty] = proj(XA + (q.limit3.dx ?? 24), 0.2, z + (q.limit3.dz ?? 0));
        if (d0 >= 1 || d1 >= 1 || z > 44 || z < -190) continue; const a = axisA * ease((t - q.time) / 0.6) * clamp((z + 190) / 60) * clamp((44 - z) / 8);
        ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
        text(q.limit3.txt, 700, y0 + (y1 - y0) * (700 - x0) / (x1 - x0) + (q.limit3.below ? 40 : -14), WHITE, 30, a, "right"); }
      const ce = live("ceil3"), li = live("line3");
      if (ce?.ceil3) { const [x, y, d] = proj(XA + 16, 1, zOf(KA) - 4); if (d < 1) text(ce.ceil3, x, y - 10, [255, 150, 145], 26, axisA * ease((t - ce.time) / 0.5) * clamp((zOf(KA) + 190) / 60)); }
      if (li?.line3) { const [x, y, d] = proj(XA, 1, zOf(KA) + 22); if (d < 1) text(li.line3, x + 14, y, [235, 238, 245], 24, axisA * ease((t - li.time) / 0.5), "left"); }
    }
    for (const q of T.dash || []) { const [x0, y0, d0] = proj(...q.a), [x1, y1, d1] = proj(...q.b); if (d0 >= 1 || d1 >= 1) continue; ctx.save(); ctx.setLineDash([9, 8]); ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(${q.rgb},${q.al})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }
    if (AXES && AXES.on(t) > 0.004 && w4 > 0.3) { const [r4, m4, ld] = PATH4.at(t); AXES.draw(ctx, { t, HH, proj: (r, _, nm) => { const [x, z] = cw(r, -nm, lk); return proj(x, 0, z); }, cr: r4, cm: m4, dist: Math.exp(ld), news: all.filter(c => c.news3 && c.time <= t).map(c => ({ ...c.news3, age: t - c.time })), top: 80 }); }
    ctx.globalCompositeOperation = "lighter";   // the solid spheres' glow
    for (const x of T.X || []) if (x.halo > 0.02 && x.s > 0.05) { const [hx, hy, hd] = proj(x.x, x.y, x.z), [hx1] = proj(x.x + 1, x.y, x.z), rr = Math.abs(hx1 - hx) * x.s * 1.15; if (hd >= 1) continue;
      const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, rr); const far = bt > 0 ? 1 : clamp((x.z + 130) / 60); g.addColorStop(0, `rgba(${x.rgb},${0.38 * x.halo * u * far})`); /* far ones fade with the field's fog */ g.addColorStop(1, `rgba(${x.rgb},0)`); ctx.fillStyle = g; ctx.fillRect(hx - rr, hy - rr, 2 * rr, 2 * rr); }
    if (APEX_S && APEX_S.a > 0.02) { const [hx, hy, hd] = proj(APEX_S.x, APEX_S.y, APEX_S.z), [hx1] = proj(APEX_S.x + 1, APEX_S.y, APEX_S.z), rr = Math.abs(hx1 - hx) * APEX_S.s * 2.6 * (1 + 0.06 * Math.sin(t * 2.2));   /* the apex's sphere glows */
      if (hd < 1) { const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, rr); g.addColorStop(0, `rgba(255,246,214,${0.75 * APEX_S.a})`); g.addColorStop(0.35, `rgba(255,236,190,${0.3 * APEX_S.a})`); g.addColorStop(1, "rgba(255,236,190,0)"); ctx.fillStyle = g; ctx.fillRect(hx - rr, hy - rr, 2 * rr, 2 * rr); } }
    ctx.globalCompositeOperation = "source-over";
    if (tu > 0.5 && axisA > 0.02) { const [x, y] = proj(XA, 0, zOf(KA)); text("Singularity", x, y - 22, [255, 120, 140], 30, axisA * ease((tu - 0.5) / 0.4)); }
    // names along the two edges that meet at the apex, and over it (cues' `edge3: { left, right, top }`, each a text or
    // [text, rgb, px]; a later one on the same side takes the earlier one's place): written in the frame, turned to lie
    // along the edge as the camera sees it, on its outer side, at a fixed distance from the apex whatever the zoom (the
    // author, 2026-12-18: "add these labels to the two axis that meet on the planck point"; "1 planck length, 1 planck
    // energy, 1 planck time aligned with their respective charts")
    { const ed = all.filter(q => q.edge3 && q.time <= t).sort((a, b) => a.time - b.time), [ax, ay] = proj(XA, 0, zOf(KA)), D = { left: proj(XA, 0, zOf(KA) + 6), right: proj(XA + 6, 0, zOf(KA)) };
      for (const side of ["left", "right", "top"]) { const list = ed.filter(q => q.edge3[side]);
        list.forEach((q, i) => { const nx = list[i + 1], a = axisA * ease((t - q.time) / 0.5) * (nx ? 1 - ease((t - nx.time + 0.4) / 0.4) : 1); if (a < 0.02) return; const [txt, rgb = WHITE, px = 27, far = 165] = [].concat(q.edge3[side]);
          if (side === "top") { text(txt, ax, ay - 62, rgb, px, a); return; }
          const o2 = D[side === "left" ? "right" : "left"], dx = D[side][0] - ax, dy = D[side][1] - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, sg = (-uy * (o2[0] - ax) + ux * (o2[1] - ay)) > 0 ? -1 : 1;
          let ang = Math.atan2(uy, ux); if (Math.abs(ang) > Math.PI / 2) ang += Math.PI;
          ctx.save(); ctx.translate(ax + ux * far - uy * sg * px * 0.95, ay + uy * far + ux * sg * px * 0.95); ctx.rotate(ang); text(txt, 0, px * 0.35, rgb, px, a); ctx.restore(); }); } }
    for (const Lb of T.labels || []) { let x = WIDE ? WU * 0.6 : Lb.x, y = WIDE ? 90 + (Lb.y - TOP) : Lb.y; if (Lb.at) [x, y] = proj(...Lb.at); text(Lb.txt, x, y, Lb.rgb, Lb.px || 30, (Lb.a ?? 1) * u * (1 - ease(tw * 5)) * (decal ? 1 - ease(w4 * 6) : 1)); }
    // one very big bang (the author: "we see a boom, a flash there, and then … a white wall coming towards the camera,
    // and then boom, that's it"): a flash at the apex, then a wall of light crossing the ground to us, counting the time
    if (bt > -0.15) { const fl = bt < 0 ? ease((bt + 0.15) / 0.15) : env?.scene?.bangHold ? 1 : 1 - ease((bt - 0.2) / 0.45);   // the flash: a fraction of a second
      if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, WU, HH); }
      if (false && bs > 0.55) { const ea = ease((bs - 0.55) / 0.3), pts = [[0, 0], [60.9 * DEC, 0], [0, 60.9 * DEC]].map(([dx, dz]) => proj(XA + dx, 0, zA + dz));   // the whole triangle's edges
        ctx.strokeStyle = `rgba(255,255,255,${0.75 * ea})`; ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); }
      // the time that goes with the density the front has reached, from the Planck time to today
      if (false) { const e = -43 + cF(bt) / C_END * NOW_C / DEC, yr = Math.round(e - 7.5), ca = ease((bt - 0.1) / 0.3), dark = fl > 0.5;
      const big = bs >= 1 ? "13.8 billion years" : e < 7.5 ? `10${sup(Math.round(e))} s` : yr < 6 ? `${(10 ** Math.max(0, yr)).toLocaleString("en-US")} year${yr > 0 ? "s" : ""}` : `${10 ** (yr - (yr < 9 ? 6 : 9))} ${yr < 9 ? "million" : "billion"} years`;
      ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 8; ctx.strokeStyle = `rgba(0,0,0,${dark ? 0 : 0.6 * ca})`; ctx.fillStyle = dark ? `rgba(20,22,40,${ca})` : `rgba(255,255,255,${ca})`;
      ctx.font = `700 ${e < 7.5 ? 76 : 58}px Inter, sans-serif`; ctx.strokeText(big, 360, 300); ctx.fillText(big, 360, 300);
      const small = bs >= 1 ? "after the Big Bang: now" : "after the Big Bang";
      ctx.font = "600 28px Inter, sans-serif"; ctx.lineWidth = 5; ctx.strokeText(small, 360, 348); ctx.fillText(small, 360, 348); } }
    ctx.restore(); return true;
  } };
}
