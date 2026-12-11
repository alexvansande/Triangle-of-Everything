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
const TAU = Math.PI * 2, GX = 36, GZ = 144, N = GX * GZ, NS = 1728, SP = 1.12, EXTRA = 4, ZN = 32, LEN = GZ * SP, FLY = 1.7;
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
const C0 = [0, 7.5, 0];   // where the fish, the drop and the cube are

// ---- the places ----
// a sphere's place on the plane at video time T: its row comes towards the camera and, past the near edge (below the
// frame), starts again at the far one (in the fog). `zw` is its own z, which it carries with it.
const floorXZ = (n, T) => { const j = Math.floor(n / GX); return [((n % GX) - (GX - 1) / 2) * SP, ZN - mod(j * SP - FLY * T, LEN), -j * SP]; };
// a plane of spheres at height h(x, z, n, zw); `rgb` a colour or (x, z, y, n) => colour
function plane(T, h, rgb, o = {}) {
  const P = new Array(N);
  for (let n = 0; n < N; n++) { const [x, z, zw] = floorXZ(n, T), y = h(x, z, n, zw); P[n] = { x, y, z, s: 1, rgb: typeof rgb === "function" ? rgb(x, z, y, n) : rgb, fast: o.fast, wrap: true }; }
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
const swell = (T, A = 1) => (x, z) => A * (0.9 * Math.sin(0.3 * x - 1.5 * T) + 0.45 * Math.sin(0.22 * z + 0.16 * x - 1.1 * T));

// ---- the scenes: (t of the scene, options, T of the video) => { P: N spheres, X: extra spheres, labels } ----
function fish(t, o, T) {
  const ph = o.phase || "water";
  if (ph === "drop") return { P: shape(T, (n) => { const [x, y, z] = BALL[n], w = 1 + 0.05 * Math.sin(T * 2 + y * 0.5) ; return { x: C0[0] + x * w, y: C0[1] + y / w + 0.3 * Math.sin(T * 1.3), z: C0[2] + z * w, s: 1, rgb: WATER }; }) };
  if (ph === "ice") return { P: shape(T, (n) => { const [x, y, z] = rotY(CUBE[n], 0.62 + 0.12 * T); return { x: C0[0] + x, y: C0[1] + y, z: C0[2] + z, s: 0.98, rgb: ICE }; }) };
  if (ph === "boil") { const melt = o.melt ?? 2.2, h = swell(T, ease(t / 1.5));
    return { P: plane(T, h, WATER).map((p, n) => { const h1 = hash(n, 6), h2 = hash(n, 7), d = t - melt - 3.2 * h1;
      if (d > 0) { p.y += d * (3.5 + 3.5 * h2); p.x += 1.6 * Math.sin(T * (1 + h2) + h1 * TAU) * clamp(d); p.z += 1.6 * Math.cos(T * (0.8 + h1) + h2 * TAU) * clamp(d); p.s = lerp(1, 0, (d - 0.8) / 3.2) * (1 + 0.5 * clamp(d)); p.rgb = mix(WATER, SMOKE, d / 1.2); }
      return p; }) }; }
  const formed = ease((t - (o.form ?? 0)) / 1.8), yaw = 0.55 * Math.sin(T * 0.4) - 0.25 + 0.12 * Math.sin(T * 4.6), FS = 0.72, cx = 1.5 + 3 * Math.sin(T * 0.45), cy = C0[1] + 1.2 * Math.sin(T * 0.8);
  const P = shape(T, (n) => { const [x, y, z] = CLOUD[n], k = FISH.is[n];
    const wx = x + 1.2 * Math.sin(T * 0.5 + n), wy = y + 1.2 * Math.cos(T * 0.43 + n * 1.3), wz = z + 1.2 * Math.sin(T * 0.37 + n * 0.7);
    if (k < 0) { // the water gives way round the fish
      let dx = wx - cx, dy = wy - cy, dz = wz, q = Math.hypot(dx / 9, dy / 5, dz / 4.5); if (q < 1 && formed > 0.02) { const m = lerp(1, 1 / Math.max(q, 0.2), formed); dx *= m; dy *= m; dz *= m; }
      return { x: cx + dx, y: cy + dy, z: dz, s: 0.42, rgb: WATER }; }
    // (the whole body bends as it swims, more towards the tail: the author, 2026-12-11, "all its body curving")
    const [fx, fy, fz] = FISH.pts[k], back = clamp((10 - fx) / 24), wag = (0.5 + 3.4 * back * back) * Math.sin(T * 4.6 + fx * 0.36), [rx, ry, rz] = rotY([fx * FS, fy * FS, (fz + wag) * FS], yaw);
    return { x: lerp(wx, cx + rx, formed), y: lerp(wy, cy + ry, formed), z: lerp(wz, rz, formed), s: lerp(0.42, FS, formed), rgb: mix(WATER, FISH_RGB, formed), fast: formed > 0.95 }; });
  return { P, labels: (o.names || []).map(([txt, x, y, since = 0]) => ({ txt, x, y, rgb: WHITE, px: 34, a: ease((t - since) / 0.6) })) };
}
function water(t, o, T) {
  if ((o.phase || "water") === "ice") return fish(t, { phase: "ice" }, T);
  return { P: plane(T, swell(T), WATER, { fast: t > 1.6 }) };
}
// a field: a plane with a wave travelling over it, tall and quick when free, barely there when thick
const PC = [2, -9];   // the proton's place on the plane
function thick(t, o, T, env) {
  const th = val(o.thick, t, 1), rgb = o.rgb || STRONG, A = lerp(2.3, 0.22, th ** 0.6), w = lerp(2.3, 0.5, th);
  const pin = o.proton == null || o.proton === false ? 0 : o.proton === true ? 1 : ease((t - o.proton) / 0.9), hold = clamp((th - 0.2) / 0.5), free = ease(1 - hold);
  const travel = (x, z) => A * Math.sin(0.32 * x + 0.05 * z - w * T);
  const rest = o.push ? (x, z) => { const d = Math.hypot(x - PC[0], z - PC[1]); return lerp(3, 2.2, th) * Math.sin(0.6 * d - 3 * t) * Math.exp(-d / lerp(4, 60, (1 - th) ** 2)) * clamp(d / 2 + 0.4); } : travel;
  const dent = (x, z) => 4.2 * pin * hold * gauss(Math.hypot(x - PC[0], z - PC[1]), 3.1);
  const h = (x, z) => rest(x, z) * (1 - 0.85 * pin * hold * gauss(Math.hypot(x - PC[0], z - PC[1]), 5.5)) - dent(x, z);
  const QK = [[255, 70, 70], [80, 220, 110], [80, 130, 255]];
  const X = pin > 0.01 ? QK.map((c, k) => { const a = k * TAU / 3 + T * 1.1, bx = PC[0] + 1.25 * Math.cos(a), bz = PC[1] + 1.25 * Math.sin(a), fx = PC[0] + (k - 1) * 9 + 2 * Math.sin(T * 0.5 + k * 2), fz = PC[1] + 3 * Math.cos(T * 0.4 + k * 2.1);
    const x = lerp(bx, fx, free), z = lerp(bz, fz, free); return { x, y: lerp(-dent(PC[0], PC[1]) + 1.3 + 0.25 * Math.sin(T * 3 + k), travel(x, z) + 1.5, free), z, s: 1.9 * pin, rgb: c }; }) : [];
  return { P: plane(T, h, rgb, { fast: t > 1.6 }), X,
    labels: [o.name && { txt: o.name, x: midX(env), y: 560, rgb, px: 36 }, pin > 0.01 && hold > 0.3 && { txt: "proton", at: [PC[0], 3.6, PC[1]], rgb: WHITE, px: 30, a: pin * hold }].filter(Boolean) };
}
// matter as a pin art board: the molecules pressed up out of the plane, rings of six and the bonds between them
const MOLS = [[-9, -14, 0.2], [8, -8, 0.9], [-7, 2, 0.5], [9, 9, 0.1], [-9, 15, 0.7], [1, -20, 0.4]];
function matter(t, o, T) {
  const up = ease(t / 1.4), R = 4.3;
  const h = (x, z) => { let m = 0;
    for (const [mx, mz, ph] of MOLS) { const cx = mx + 1.2 * Math.sin(T * 0.3 + ph * 9), cz = mz + 1.2 * Math.cos(T * 0.26 + ph * 7), a0 = ph + 0.15 * Math.sin(T * 0.4 + ph * 5);
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d > R + 3) continue;
      const a = ((Math.atan2(dz, dx) - a0) % (TAU / 6) + TAU / 6) % (TAU / 6) - TAU / 12, edge = R * Math.cos(TAU / 12) / Math.cos(a);   // a hexagon's outline
      m = Math.max(m, 0.75 * gauss(d - edge, 0.75), gauss(Math.hypot(d - R, a * R * 1.0 + (a > 0 ? -1 : 1) * R * Math.sin(TAU / 12) * 1), 1.0)); }
    return 3.4 * m * up; };
  return { P: plane(T, h, (x, z, y) => mix([46, 74, 130], y > 2.5 ? [255, 255, 255] : [0, 229, 255], y / 2.2), { fast: t > 1.6 }) };
}
// every field at once: three kinds of sphere in one plane, each kind stiff in its own colour until it joins the wave
function unified(t, o, T, env) {
  const C = { em: [0, 229, 255], weak: [255, 0, 220], strong: STRONG, ...(o.rgb || {}) };
  const w = val(o.w, t, 1), s = val(o.s, t, 0), showS = val(o.strong, t, 1), one = (w + s) / 2;
  const free = (x, z) => 2.2 * Math.sin(0.32 * x + 0.05 * z - 2.3 * T);
  const P = plane(T, () => 0, WHITE, { fast: t > 1.6 }).map((p, n) => { const i = n % GX, j = Math.floor(n / GX), kind = showS > 0.5 ? (i + j * 2) % 3 : (i + j) % 2;
    const u = kind === 0 ? 1 : kind === 1 ? w : s, base = kind === 0 ? C.em : kind === 1 ? C.weak : C.strong;
    p.y = lerp(0.18 * Math.sin(0.7 * p.x - 0.5 * T + kind) - 0.5 * kind, free(p.x, p.z), u); p.rgb = mix(base, WHITE, 0.85 * u * one * (showS > 0.5 ? one : w)); return p; });
  return { P, labels: (o.names || []).map(([txt, rgb, px = 34, since = 0], n) => ({ txt, x: midX(env), y: 420 + n * 50, rgb, px, a: ease((t - since) / 0.6) })) };
}
// the Higgs field: frozen rough; a hard hit leaves a dent that rings for `hold` s, with a gold ball in it
function higgs(t, o, T, env) {
  const melt = val(o.u, t, 0), th = o.hit ?? 1e9, d = t - th, hold = o.hold ?? 1.3, D = d > 0 ? ease(d / 0.22) * (1 - ease((d - hold) / 1.6)) : 0, HG = o.rgb || HIGGS;
  const rough = (x, z) => /* z: the sphere's own, so the frozen grain travels with it */ 1.5 * (hash(Math.floor(x / 3.4), Math.floor(z / 3.4)) - 0.5) + 0.5 * (hash(Math.floor(x / 1.2) + 40, Math.floor(z / 1.2)) - 0.5);
  const h = (x, z, n, zw) => { const r = Math.hypot(x - PC[0], z - PC[1]), k = Math.max(melt, D * gauss(r, 8));
    return rough(x, zw) * (1 - k) + melt * 2 * Math.sin(0.32 * x - 2.3 * T) + D * (-3.4 * gauss(r, 3) + 0.9 * Math.sin(0.9 * r - 8 * d) * Math.exp(-r / 9) * clamp(r / 3)); };
  const X = []; if (d > -0.5 && d <= 0.05) X.push({ x: PC[0], y: lerp(34, 0.5, ((d + 0.5) / 0.5) ** 2), z: PC[1], s: 1.6, rgb: WHITE });
  if (D > 0.05) X.push({ x: PC[0], y: -1.6 + 0.4 * Math.sin(9 * d), z: PC[1], s: 2.4 * D, rgb: GOLD });
  return { P: plane(T, h, (x, z) => { const r = Math.hypot(x - PC[0], z - PC[1]); return mix(HG, GOLD, Math.max(melt * 0.5, D * gauss(r, 7))); }, { fast: t > 1.6 }), X,
    labels: D > 0.05 && o.labels ? [{ txt: "Higgs boson", at: [PC[0], 5, PC[1]], rgb: GOLD, px: 34, a: D * ease((t - (o.labelAfter ?? 0)) / 0.5) }] : [] };
}
const midX = (env) => env ? (env.xL + (env.xR ?? 720)) / 2 + (env.xR ? 0 : 10) : 360;
const SCENES = { fish, water, thick, matter, unified, higgs };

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

/** `draw(ctx, w, h, t, cues, env)`, as createFields() of narr-fields.js. */
export function createFields3D(look = LOOK) {
  const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 9 / 16, 1, 400);
  cam.position.set(0, 50, 78); cam.lookAt(0, 17, 0);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1830, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(-34, 60, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 50, bottom: -50, near: 1, far: 200 }); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.04; scene.add(sun);
  scene.fog = new THREE.Fog(0x000000, 96, 176);
  const L = LOOKS[look] || LOOKS.plastic;
  const mat = new THREE.MeshStandardMaterial({ roughness: L.rough ?? 0.42, metalness: 0.05, transparent: true, depthWrite: L.depth !== false, blending: L.add ? THREE.AdditiveBlending : THREE.NormalBlending });
  // the fog takes the spheres' opacity, not their colour (the chart shows behind them); the look colours them
  mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <fog_fragment>", `
    float fa = 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
    vec3 nn = normalize(normal); float ndv = clamp(abs(dot(nn, normalize(vViewPosition))), 0.0, 1.0); float fr = 1.0 - ndv; vec3 base = diffuseColor.rgb; vec3 lit = gl_FragColor.rgb;
    ${L.glsl}
    gl_FragColor.a *= fa;`); };
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 24, 16), mat, N + EXTRA);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  const M = new THREE.Matrix4(), col = new THREE.Color(), V = new THREE.Vector3();
  let S = null, ENV = null;
  const DT = 1 / 30, at = (c, t) => (SCENES[c.scene] || water)(t - c.time + (c.o.t0 || 0), c.o, t, ENV);
  const set = (T) => T.P.map(p => ({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, s: p.s, rgb: [...p.rgb] }));
  const tmp = new THREE.Vector3();
  function step(T, dt) {
    for (let n = 0; n < N; n++) { const q = S.Q[n], p = T.P[n], k = (p.fast ? 420 : 22) * (0.55 + 0.9 * hash(n, 9)), c = 2 * Math.sqrt(k) * (p.fast ? 1 : 0.85);
      if (p.wrap && Math.abs(p.z - q.z) > 60) { q.x = p.x; q.y = p.y; q.z = p.z; q.vx = q.vy = q.vz = 0; }   // round from the near edge to the far one, both out of sight
      q.vx += (k * (p.x - q.x) - c * q.vx) * dt; q.vy += (k * (p.y - q.y) - c * q.vy) * dt; q.vz += (k * (p.z - q.z) - c * q.vz) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const u = Math.min(1, dt * 5); q.s += (p.s - q.s) * u; for (let i = 0; i < 3; i++) q.rgb[i] += (p.rgb[i] - q.rgb[i]) * u; }
  }
  return { draw(ctx, w, h, t, cues, env) { ENV = env;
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
    const put = (n, p) => { const s = Math.max(0, p.s); M.makeScale(s, s, s); M.setPosition(p.x, p.y, p.z); mesh.setMatrixAt(n, M); mesh.setColorAt(n, col.setRGB(p.rgb[0] / 255, p.rgb[1] / 255, p.rgb[2] / 255, THREE.SRGBColorSpace)); };
    S.Q.forEach((q, n) => put(n, q));
    for (let e = 0; e < EXTRA; e++) put(N + e, (T.X || [])[e] || { x: 0, y: -99, z: 0, s: 0, rgb: WHITE });
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    if (cv.width !== w || cv.height !== h) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    cam.position.set(3.5 * Math.sin(0.11 * t), 50 + 1.5 * Math.sin(0.07 * t), 78); cam.lookAt(tmp.set(0, 17, 0));   // never still
    R.render(scene, cam); ctx.drawImage(cv, 0, 0);
    const u = k > 0 && cues[k - 1].scene === c.scene ? 1 : ease((t - c.time) / 0.8);
    ctx.save(); ctx.scale(w / 720, w / 720);
    for (const L of T.labels || []) { let x = L.x, y = L.y; if (L.at) { V.set(...L.at).project(cam); x = (V.x + 1) * 360; y = (1 - V.y) * 0.5 * 720 * h / w; }
      ctx.font = `600 ${L.px || 30}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 6; ctx.strokeStyle = `rgba(0,0,0,${0.55 * (L.a ?? 1) * u})`; ctx.strokeText(L.txt, x, y);
      ctx.fillStyle = `rgba(${L.rgb},${(L.a ?? 1) * u})`; ctx.fillText(L.txt, x, y); }
    ctx.restore(); return true;
  } };
}
