// The fields of "How the forces melt" as shaded spheres in three dimensions: an experiment (the author, 2026-12-11:
// "same animation, but … make it with spheres … they do have a little bit of shading so that they cast shadows one on
// the other … waves on a flat plane … a little dent with a bunch of other colored balls inside it … as if you put
// molecules on that toy [a pin art board]"). Same cues as narr-fields.js (`field: [scene, options]`), same springs:
// every sphere is pulled to the place the scene of the moment gives it, so a change of scene is the spheres travelling.
// three.js (src/vendor/three, MIT) draws them on a canvas of its own, copied onto the video's.
import * as THREE from "./vendor/three/three.module.min.js";

// The plane runs three times as far as the frame needs and fades in a fog, so its end is never seen, and it slides
// under the camera all the time (the author, 2026-12-11: "at least 3 times longer but with a sort of opacity fog …
// the camera is always moving over the balls, never stops"). The first NS spheres also make the fish, the drop and the cube.
const WIDE = !!globalThis.__narrWide, WU = WIDE ? 1280 : 720;   // (a 16:9 video: more columns, the writing on a frame 1280 wide; long video 4)
const TAU = Math.PI * 2, GX = WIDE ? 112 : 56, GZ = 144, N = GX * GZ, NS = 1728, SP = 1.12, EXTRA = 72, ZN = 32, LEN = GZ * SP;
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
const C0 = [CX, 7.5, 0];   // where the fish, the drop and the cube are

// ---- the places ----
// a sphere's place on the plane at video time T: its row comes towards the camera and, past the near edge (below the
// frame), starts again at the far one (in the fog). `zw` is its own z, which it carries with it.
// In the climb between the collider and grand unification (`hopOf`) the plane spreads with the camera's height, so the
// frame stays full of spheres, only smaller (the author, 2026-12-11: "we need to feel more things"). From SPILL on (the
// ceiling) the whole plane flows towards the apex, off the Compton line and off the black hole line.
let SPILL = 1e9;
const HOP = 0.8, hopOf = (T) => Math.sin(Math.PI * clamp((lkAt(T) - 17.35) / (29.0 - 17.35))) ** 2, WID = GX * SP;
const floorXZ = (n, T) => { const j = Math.floor(n / GX), H = 1 + HOP * hopOf(T), f = Math.max(0, T - SPILL), xr = (n % GX) * SP + 0.5 - 3 * f;
  return [XA + (f > 0 ? mod(xr + 7, WID) - 7 : xr) * H, (ZN - mod(j * SP - travel(T) + 5 * f, LEN)) * H, -j * SP]; };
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
  const formed = ease((t - (o.form ?? 0)) / 1.8), yaw = 0.5 + 0.3 * Math.sin(T * 0.4) + 0.12 * Math.sin(T * 4.6), FS = 0.72, cx = CX + 0.5 + 2.6 * Math.sin(T * 0.45), cy = C0[1] + 1.2 * Math.sin(T * 0.8);
  const P = shape(T, (n) => { const [x, y, z] = CLOUD[n], k = FISH.is[n];
    // (the water is stuck to the graph too: it comes past as we go, and the fish swims into it)
    const zc = mod(z + 30 + travel(T) * 1.3, 64), edge = clamp(zc / 6) * clamp((64 - zc) / 6);
    const wx = CX + x + 1.2 * Math.sin(T * 0.5 + n), wy = y + 1.2 * Math.cos(T * 0.43 + n * 1.3), wz = -34 + zc;
    if (k < 0) { // the water gives way round the fish
      let dx = wx - cx, dy = wy - cy, dz = wz, q = Math.hypot(dx / 9, dy / 5, dz / 4.5); if (q < 1 && formed > 0.02) { const m = lerp(1, 1 / Math.max(q, 0.2), formed); dx *= m; dy *= m; dz *= m; }
      return { x: cx + dx, y: cy + dy, z: dz, s: 0.42 * edge, rgb: WATER, wrap: true }; }
    // (the whole body bends as it swims, more towards the tail: the author, 2026-12-11, "all its body curving")
    const [fx, fy, fz] = FISH.pts[k], back = clamp((10 - fx) / 24), wag = (0.5 + 3.4 * back * back) * Math.sin(T * 4.6 + fx * 0.36), [rx, ry, rz] = rotY([fx * FS, fy * FS, (fz + wag) * FS], yaw);
    return { x: lerp(wx, cx + rx, formed), y: lerp(wy, cy + ry, formed), z: lerp(wz, rz, formed), s: lerp(0.42, FS, formed), rgb: mix(WATER, FISH_RGB, formed), fast: formed > 0.95 }; });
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
    const c0 = [CX - 5, C0[1] - 1, 15.5]; arrow(2, c0, [0, 0, -1], [1, 0, 0], 6.5, 0, "CURRENT", [CX - 2.8, C0[1] - 1, 12.4], [1, 0, 0], [0, 0, -1], 0); }
  return { P, X, labels: L, flat: FL };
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
const SCENES = { fish, water, thick, matter, atom, unified, higgs, off, bang };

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
export const ready = (async () => {
await Promise.all(Array.from({ length: TILE.nc * TILE.nr }, (_, k) => new Promise((done) => { const c = k % TILE.nc, r = Math.floor(k / TILE.nc), im = new Image();
  im.onload = () => { BG.getContext("2d").drawImage(im, c * TILE.px, r * TILE.px); done(); }; im.onerror = done; im.src = `${import.meta.env.BASE_URL}tiles/z${TILE.z}/tile_${TILE.c0 + c}_${TILE.r0 + r}.webp`; })));
await document.fonts.load('700 150px "Barlow Condensed"').catch(() => {});
})();
const GROUND = {
  vertex: `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: `varying vec3 vW; uniform float uK, uGlow, uFar, uBright, uGrid, uAxis; uniform sampler2D uBg;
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
      c += (ln(k + u + 0.19, 1.2) + ln(k - u + 0.356, 1.2)) * 0.17 * uGrid;                    // the chart's own grid: masses and sizes
      float inside = step(0.0, u) * step(k, ${KA}) * step(u + ${KA} - k, 60.9);   // the third edge: the universe's own size
      c = mix(c * 0.55, c, inside);   // the forbidden zone
      float ax = (1.0 - smoothstep(0.07, 0.16, abs(vW.x - (${XA}.0)))) * step(k, ${KA});
      float tk = step(-1.5, vW.x - (${XA}.0)) * step(vW.x - (${XA}.0), 0.0) * ln(k, 1.4);                 // a tick at each power of ten
      tk += step(-0.8, vW.x - (${XA}.0)) * step(vW.x - (${XA}.0), 0.0) * (ln(k - 0.30103, 1.2) + ln(k - 0.69897, 1.2)) * 0.7;
      c = mix(c, vec3(0.95), clamp(ax + tk * step(k, ${KA}), 0.0, 1.0) * uGrid * uAxis);
      float bh = (1.0 - smoothstep(0.1, 0.3, abs(k - ${KA}) * ${DEC}.0)) * step(-0.02, u);   // the black hole line
      c = mix(c, vec3(1.0, 0.5, 0.48), bh);
      c += vec3(1.0, 0.95, 0.9) * uGlow * exp(-distance(vW.xz, vec2(${XA}.0, (uK - ${KA}) * ${DEC}.0)) / 9.0);   // the apex
      gl_FragColor = vec4(mix(c * uBright, vec3(${SKY}), smoothstep(110.0 * uFar, 230.0 * uFar, d)), 1.0); }`,
};
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = (n) => (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map(d => SUP[d]).join("");
const BIG = [[12, "trillion"], [9, "billion"], [6, "million"]];
function kelvin(n, mul) {   // 10^n × mul
  if (n < 6) return `${(mul * 10 ** n).toLocaleString("en-US")} K`;
  if (n < 15) { const [e, w] = BIG.find(b => n >= b[0]); return `${mul * 10 ** (n - e)} ${w} K`; }
  return `${mul > 1 ? mul + " × " : ""}10${sup(n)} K`;
}

/** `draw(ctx, w, h, t, cues, env)`, as createFields() of narr-fields.js; env.cues are all the take's cues (the flight's
 *  `k3d`, the marks, the ending) and env.scene the take's scene. */
export function createFields3D(look = LOOK) {
  const TS = document.createElement("canvas"), cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 700);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1830, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(-34 + CX, 60, 30); sun.target.position.set(CX, 0, 0); scene.add(sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 50, bottom: -50, near: 1, far: 200 }); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.04; scene.add(sun);
  scene.fog = new THREE.Fog(0x000000, 96, 176);
  const bgTex = new THREE.CanvasTexture(BG); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  const gU = { uK: { value: 2 }, uGlow: { value: 0 }, uFar: { value: 1 }, uBright: { value: 1 }, uGrid: { value: 1 }, uAxis: { value: 1 }, uBg: { value: bgTex } };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ vertexShader: GROUND.vertex, fragmentShader: GROUND.fragment, uniforms: gU, fog: false, depthWrite: false }));   // (no depth: a wave's trough or the proton's dent is never hidden under it)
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
  const lay = (o, at, right, up, w, h, rgb, a) => { vR.set(...right).normalize(); vU.set(...up).normalize(); vN.crossVectors(vR, vU);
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
  let S = null, ENV = null, pathOf = null, END = {}, APEX_S = null;
  const ZOUT = 2.5;   /* after the bang the camera backs away only this far: the spheres stay spheres (the author, 2026-12-18) */
  const DT = 1 / 30, at = (c, t) => (SCENES[c.scene] || water)(t - c.time + (c.o.t0 || 0), c.o, t, ENV);
  const set = (T) => T.P.map(p => ({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, s: p.s, rgb: [...p.rgb], solid: p.solid || 0 }));
  function step(T, dt) {
    for (let n = 0; n < N; n++) { const q = S.Q[n], p = T.P[n], k = (p.fast ? 420 : 22) * (0.55 + 0.9 * hash(n, 9)), c = 2 * Math.sqrt(k) * (p.fast ? 1 : 0.85);
      if (p.snap || (p.wrap && (Math.abs(p.z - q.z) > 50 || Math.abs(p.x - q.x) > 40))) { q.x = p.x; q.y = p.y; q.z = p.z; q.vx = q.vy = q.vz = 0; }   // round from the near edge to the far one, both out of sight
      q.vx += (k * (p.x - q.x) - c * q.vx) * dt; q.vy += (k * (p.y - q.y) - c * q.vy) * dt; q.vz += (k * (p.z - q.z) - c * q.vz) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const u = Math.min(1, dt * 5); q.s += (p.s - q.s) * u; q.solid = p.solid || 0; for (let i = 0; i < 3; i++) q.rgb[i] += (p.rgb[i] - q.rgb[i]) * u; }
  }
  return { draw(ctx, w, h, t, cues, env) { ENV = env;
    const all = env?.cues || [];
    if (pathOf !== all) { pathOf = all; const keys = all.filter(c => c.k3d != null).map(c => [c.time, c.k3d]); if (keys.length > 1) setPath(keys);
      END = { turn: all.find(c => c.turn3d)?.time ?? 1e9, zoom: (all.find(c => c.zoom3d) || all.find(c => c.turn3d))?.time ?? 1e9, zoomEnd: all.find(c => c.zoomEnd3d)?.time, bang: all.find(c => c.bang3d)?.time ?? 1e9, spill: all.find(c => c.spill3d)?.time ?? 1e9 }; SPILL = END.spill; S = null; }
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
    const put = (n, p) => { const s = Math.max(0, p.s); M.makeScale(s, s, s); M.setPosition(p.x, p.y, p.z); mesh.setMatrixAt(n, M); aSolid.array[n] = p.solid || 0; mesh.setColorAt(n, col.setRGB(p.rgb[0] / 255, p.rgb[1] / 255, p.rgb[2] / 255, THREE.SRGBColorSpace)); };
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
    if (WIDE) { const q = 1 - ease(tu * 2); cam.setViewOffset(w, h, 0.17 * w * q, 0.1 * h * q, w, h); }   // (the axis to the left, the ground higher, clear of the captions)
    cam.near = clamp(dist * 0.02, 0.05, 40); cam.far = Math.max(700, dist * 4); cam.updateProjectionMatrix();
    const axT = all.find(q => q.axis3)?.time ?? -9, axIn = ease((t - axT) / 0.9);   /* the axis comes in when it is named (the author, 2026-12-11) */
    gU.uAxis.value = axIn; gU.uBright.value = 1; gU.uK.value = lk; gU.uGlow.value = tu * (0.5 + 0.2 * Math.sin(t * 2.2)) * (1 - ease(bt / 0.8));
    for (const o of WORDS.values()) o.visible = false; for (const o of ARROWS) o.visible = false; for (const o of LINES) o.visible = false;
    { const sc = k > 0 && cues[k - 1].scene === c.scene ? 1 : ease((t - c.time) / 0.8); let na = 0; for (const f of T.flat || []) f.arrow ? putArrow({ ...f, a: f.a * sc }, na++) : putWord({ ...f, a: f.a * sc }); }
    // the borders (the author, 2026-12-12: "flat words laying horizontally as if hovering over the chart above the waves …
    // to accompany 3d lines that separate things … Crossing these is like crossing a border floating by"): a line across
    // the chart at its temperature, and past it the name of what is there (`near`: written on this side of the line)
    { const ba = (1 - ease(zi / 0.4)) * axIn,   /* (gone as the camera closes in on the apex) */ BH = 4.6, BY = 2.7; let nl = 0;
      if (ba > 0.02) for (const b of env?.scene?.borders3 || []) { const z = -(Math.log10(b.k) - lk) * DEC, zr = z - fz, a = ba * clamp((zr + 185 * Zh) / 60) * clamp((36 - zr) / 14); if (a < 0.02) continue;
        if (!b.noLine) putLine(nl++, XA, XA + 140, BY, z, 0.2, b.rgb || WHITE, 0.9 * a);
        putWord({ txt: b.txt, at: [b.x ?? XA + 3.2, BY, z + (b.near ? 1 : -1) * (0.9 + 0.23 * BH)], right: [1, 0, 0], up: [0, 0, -1], h: BH, sx: 0.72, rgb: b.rgb || WHITE, a, align: 0 }); } }
    R.render(scene, cam);
    ctx.fillStyle = `rgb(${SKY.map(v => Math.round(v * 255))})`; ctx.fillRect(0, 0, w, h); ctx.drawImage(cv, 0, 0);
    // tilt shift (the author, 2026-12-11: "a tilt shift blur to the top and a bit of the bottom (not on the labels)"):
    // a blurred copy laid over the far field and the nearest rows, before anything is written; gone in the pull-out
    const ts = 1; if (ts > 0.02) { if (TS.width !== w || TS.height !== h) { TS.width = w; TS.height = h; } const b = TS.getContext("2d"); b.globalCompositeOperation = "copy"; b.filter = `blur(${(w / WU * 7).toFixed(1)}px)`; b.drawImage(cv, 0, 0); b.filter = "none";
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
    const spot = (K, y = 0) => { const z = zOf(K), [x0, y0, d0] = proj(XA, y, z), [x1] = proj(XA + 1, y, z); return { x: x0, y: y0, px: Math.abs(x1 - x0), ok: d0 < 1 && z < 40 && z > -190, far: clamp((z + 190) / 60) * clamp((44 - z) / 8) }; };
    const moT = all.find(q => q.marksOut3)?.time ?? 1e9, marksOut = 1 - ease((t - moT) / 0.9);   /* `marksOut3`: the marks fade (the author, 2026-12-18: "fade out the 10³² K since it's not showing any information") */
    if (axisA > 0.02) {
      for (let n = Math.floor(lk - 1); n <= Math.min(32, Math.ceil(lk + 5)); n++) for (const mul of [1, 2, 5]) { const K = n + Math.log10(mul); if (K > KA) continue;
        const sp = spot(K); if (!sp.ok || marks.some(m => Math.abs(Math.log10(m.k) - K) < 0.16)) continue;
        const px = clamp(sp.px * (mul === 1 ? 1.5 : 1.15), 0, mul === 1 ? 24 : 17); if (px < (mul === 1 ? 7 : 9)) continue;
        ctx.font = `600 ${px}px Inter, sans-serif`; const tw = ctx.measureText(kelvin(n, mul)).width;
        text(kelvin(n, mul), Math.max(tw + 6, sp.x - 8 - px * 0.5), sp.y + px * 0.35, mul === 1 ? WHITE : [185, 195, 215], px, axisA * sp.far * clamp((px - (mul === 1 ? 7 : 9)) / 3) * clamp((sp.x - 4) / 30), "right"); }
      for (const nt of env?.scene?.tempNotes || []) { const K = Math.log10(nt.k), sp = spot(K); if (!sp.ok || marks.some(m => Math.abs(Math.log10(m.k) - K) < 0.3)) continue;
        const px = clamp(sp.px * 1.2, 0, 19); if (px < 9) continue; const a = axisA * sp.far * clamp((px - 9) / 3) * 0.85;
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, px * 0.2, 0, TAU); ctx.fill(); text(nt.label, sp.x + px * 0.6, sp.y + px * 0.35, [225, 230, 240], px, a, "left"); }
      for (const m of marks) { const sp = spot(Math.log10(m.k)); if (!sp.ok) continue; const px = clamp(sp.px * 1.6, 13, 26), a = axisA * sp.far * ease((t - mt) / 0.5) * marksOut;
        ctx.fillStyle = `rgba(255,214,102,${a})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, px * 0.22, 0, TAU); ctx.fill();
        if (m.ruler) text(m.ruler, sp.x - 8 - px * 0.4, sp.y + px * 0.35, GOLD, px, a, "right"); if (m.label) text(m.label, sp.x + px * 0.6, sp.y + px * 0.35, WHITE, px, a, "left"); }
      // the limits: a dashed line across the chart at the collider's reach and at the ceiling (the author, 2026-12-11)
      for (const q of all) { if (q.time > t || !q.limit3) continue; /* (the list is not in time order) */ const z = zOf(Math.log10(q.limit3.k)), [x0, y0, d0] = proj(XA, 0.2, z), [x1, y1, d1] = proj(XA + 80, 0.2, z), [tx, ty] = proj(XA + (q.limit3.dx ?? 24), 0.2, z + (q.limit3.dz ?? 0));
        if (d0 >= 1 || d1 >= 1 || z > 44 || z < -190) continue; const a = axisA * ease((t - q.time) / 0.6) * clamp((z + 190) / 60) * clamp((44 - z) / 8);
        ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
        text(q.limit3.txt, 700, y0 + (y1 - y0) * (700 - x0) / (x1 - x0) + (q.limit3.below ? 40 : -14), WHITE, 30, a, "right"); }
      const ce = live("ceil3"), li = live("line3");
      if (ce?.ceil3) { const [x, y, d] = proj(XA + 16, 1, zOf(KA) - 4); if (d < 1) text(ce.ceil3, x, y - 10, [255, 150, 145], 26, axisA * ease((t - ce.time) / 0.5) * clamp((zOf(KA) + 190) / 60)); }
      if (li?.line3) { const [x, y, d] = proj(XA, 1, zOf(KA) + 22); if (d < 1) text(li.line3, x + 14, y, [235, 238, 245], 24, axisA * ease((t - li.time) / 0.5), "left"); }
    }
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
    for (const Lb of T.labels || []) { let x = WIDE ? WU * 0.6 : Lb.x, y = WIDE ? 90 + (Lb.y - TOP) : Lb.y; if (Lb.at) [x, y] = proj(...Lb.at); text(Lb.txt, x, y, Lb.rgb, Lb.px || 30, (Lb.a ?? 1) * u); }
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
