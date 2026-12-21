// The chart itself in three dimensions, for the Big Bang video (the author, 2026-12-21: "everything on the video will be
// done in 3D, similar to the way we did the 0 to Planck … it is the chart as we know it, rendered in 3D. We will reveal
// the chart slowly by drawing the lines … I will be moving the camera in 3D through the line, zooming in and zooming out
// of things … I want the lines to have ripples and waves … we'll put the objects on top of them as if they are floating
// on them … when I talk about the layers, I will separate them in 3 color channels as different layers and then merge
// them again … I will use the empty line parts to show the condensing thing. And then whenever something is new, I want
// to highlight it").
//
// The chart is the ground: x = log10 size (cm), z = −log10 mass (g), one unit to a power of ten, y up. A scene asks for
// it with `chart3d: true` and drives it with cues (all times the cue's own; everything drawn is a function of t alone):
//   cam3:   { r, m, d, yaw, pitch, dur }   the point looked at, the distance (in powers of ten), the heading in degrees
//           (0 = up the chart, 18.4 = density lines upright) and the height (90 = from straight above); the move starts
//           at the cue and takes `dur` s (3). The path through the keys never stops between them unless a key repeats.
//   lines3: { id: amount | { to, dur, rgb, w, from } }   draw a line up to `to` (0..1) over `dur` s. Ids: "bh" (the
//           black hole line), "compton", "edge" (the universe's size), "rho:<log10 g/cm³>" (a line of one density),
//           "front" (the density of the moment: cue `front3`).
//   front3: log10 density (g/cm³) of the universe now; the chart is lit only behind it (denser than it). `dur` on the cue.
//   ground3: 0..1 the chart's own colours; grid3: 0..1 its grid of powers of ten.
//   ripple3: 0..n the height of the lines' waves.
//   layers3: 0..1 every line splits into three colour layers (cyan, magenta, yellow: together the line's own colour).
//   objs3:  { name: true | false | { size, label } }   objects from src/objects.json, floating over their place; the
//           particles and atoms are the videos' live 3D pictures (public/hopf), turning with the camera.
//   hl3:    name | null   the new thing: a ring closing on it and its name large.
//   clump3: { id, at: [r, m], along: "compton" | "rho" | [dr, dm], span, groups, n, rgb: [[r,g,b] …], size, u }
//           loose balls spread over `span` powers of ten of an empty stretch; a later cue with the same id and u: 1
//           gathers them `n` by `n` (the same move every time: quarks, protons, nuclei, atoms, molecules, stars).
//   label3: [{ txt, at: [r, m], rgb, px, dy }]   words in the frame at a place on the chart, until the next label3.
//   dot3 / white3: 0..1   the opening: one dot on black; the whole frame white.
import * as THREE from "./vendor/three/three.module.min.js";
import OBJECTS from "./objects.json";
import { iconUrlForSize } from "./assets.js";

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const BH = 28.13, CO = -37.45, RU = 28.2, K43 = Math.log10(4 * Math.PI / 3);   // log m = log r + BH; log m = −log r + CO; log ρ = log m − 3 log r − K43
const APEX = [(CO - BH) / 2, (CO + BH) / 2];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * clamp(u);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const slugOf = (o) => o.slug || o.name.toLowerCase().replace(/[()₂]/g, "").trim().replace(/\s+/g, "-");
const OBJ = new Map(OBJECTS.map(o => [o.name.toLowerCase(), o]));
const HOPF = { up: "up", down: "down", electron: "electron", proton: "proton", neutron: "neutron", hydrogen: "hydrogen", helium: "helium", "water (h₂o)": "water-h2o" };
const RGB = { particle: [255, 214, 102], composite: [255, 150, 120], atomic: [120, 220, 255], micro: [150, 235, 160], macro: [255, 255, 255], planet: [120, 170, 255], star: [255, 225, 150], galaxy: [215, 190, 255], largescale: [255, 255, 255] };

// ---- the lines: [from, to] on the chart, clipped to the triangle
const rhoEnds = (lg) => { const c = lg + K43, top = (BH - c) / 2, bot = (CO - c) / 4; return [[top, top + BH], [bot, -bot + CO]]; };   // from the black hole line down to the Compton line
function lineOf(id, front) {
  if (id === "bh") return { a: APEX, b: [RU, RU + BH], rgb: [255, 140, 135] };
  if (id === "compton") return { a: APEX, b: [RU, -RU + CO], rgb: [235, 238, 245] };
  if (id === "edge") return { a: [RU, RU + BH], b: [RU, -RU + CO], rgb: [150, 160, 255] };
  if (id === "front") { const [a, b] = rhoEnds(front); return { a, b, rgb: [255, 255, 255], w: 1.6 }; }
  if (id.startsWith("rho:")) { const [a, b] = rhoEnds(+id.slice(4)); return { a, b, rgb: [120, 200, 255], w: 0.8 }; }
  return null;
}

// ---- waves that hold at any zoom: octaves a factor of two apart, each as tall as it is long, weighted round the
// camera's distance, so a line ripples the same from across the chart and from beside a proton
// One height for everything at a place (the ground, the lines on it, the objects over it): sixteen waves, each a
// factor of two longer than the last and running its own way; `octaves` gives their heights and phases at time t for
// the camera's distance, `field` adds them up at a place (the ground's vertex shader does the same sum).
const OCT = 16, DIRS = Array.from({ length: OCT }, (_, i) => [Math.cos(i * 2.4), Math.sin(i * 2.4)]);
function octaves(t, dist, ph = 0, gain = 1) { const A = new Float32Array(OCT), P = new Float32Array(OCT);
  for (let i = 0; i < OCT; i++) { const n = i - 8, lam = 2 ** n, w = Math.exp(-((Math.log2(lam / (0.45 * dist))) ** 2) / 1.1); A[i] = w < 0.01 ? 0 : 0.03 * gain * w * lam; P[i] = (1.1 + 0.37 * (i % 3)) * t * (i % 2 ? 1 : -0.8) + n * 1.7 + ph; }
  return { A, P }; }
const field = (O, x, m) => { let y = 0; for (let i = 0; i < OCT; i++) if (O.A[i]) y += O.A[i] * Math.sin(TAU * (x * DIRS[i][0] + m * DIRS[i][1]) / 2 ** (i - 8) + O.P[i]); return y; };

// ---- the ground: the app's own background inside the triangle (public/tiles level 4, as narr-fields3d.js joins them),
// black outside it and ahead of the front; a grid of powers of ten
const TILE = { z: 4, c0: 1, r0: 3, nc: 4, nr: 6, px: 512, sx: 46.1 / 2, sy: 43.5 / 2, rMin: -78.09110629067244, mMax: 132.3287356321839 };
const BG = document.createElement("canvas"); BG.width = TILE.nc * TILE.px; BG.height = TILE.nr * TILE.px;
const PICS = new Map();   // slug → Image (the still pictures of what has no live one)
let core = null, clouds = null, hopfR = null;
export const ready = (async () => {
  await Promise.all(Array.from({ length: TILE.nc * TILE.nr }, (_, k) => new Promise((done) => { const c = k % TILE.nc, r = Math.floor(k / TILE.nc), im = new Image();
    im.onload = () => { BG.getContext("2d").drawImage(im, c * TILE.px, r * TILE.px); done(); }; im.onerror = done; im.src = `${import.meta.env.BASE_URL}tiles/z${TILE.z}/tile_${TILE.c0 + c}_${TILE.r0 + r}.webp`; })));
  try { core = await import(/* @vite-ignore */ `${import.meta.env.BASE_URL}hopf/hopf-core.js`); hopfR = new core.Renderer({ alpha: true });
    clouds = await import(/* @vite-ignore */ `${import.meta.env.BASE_URL}hopf/atom-cloud.js`); } catch (err) { console.warn("chart3d: no live particles, stills only:", err.message); }
  await document.fonts.load('600 30px Inter').catch(() => {});
})();
const still = (slug) => { let im = PICS.get(slug); if (!im) { im = new Image(); const u = iconUrlForSize(slug, 256, 2); if (u) im.src = u; PICS.set(slug, im); } return im.complete && im.naturalWidth ? im : null; };
export const pending = () => [...PICS.values()].filter(im => im.src && !im.complete).length;

// The ground is four sheets, one to an ink (the author, 2026-12-21: "I want the background itself to be in a ripple,
// and then … separate those in 3 different layers at different heights, and each of them is a separate channel on the
// CMYK. The K, of course, being the furthest down … and then we merge them again"). Each sheet shows its share of the
// chart's colours as light: K the grey that is in all three, cyan, magenta and yellow the rest, half each of the two
// colours of light an ink lets through; lying together they add up to the chart exactly.
const GROUND = {
  vertex: `varying vec3 vW; uniform float uAmp[${OCT}], uPh[${OCT}], uLift, uDist, uRip; uniform vec2 uC;
    void main() { vec2 q = position.xy; q *= uDist * (6.0 + 240.0 * dot(q, q)); float x = uC.x + q.x, m = uC.y + q.y, y = 0.0;
      for (int i = 0; i < ${OCT}; i++) { float a = float(i) * 2.4; y += uAmp[i] * sin(6.2831853 * (x * cos(a) + m * sin(a)) / exp2(float(i) - 8.0) + uPh[i]); }
      vW = vec3(x, 0.0, -m); gl_Position = projectionMatrix * viewMatrix * vec4(x, y * uRip + uLift, -m, 1.0); }`,
  fragment: `varying vec3 vW; uniform float uGround, uGrid, uFront, uSoft, uSep; uniform int uChan; uniform sampler2D uBg;
    float ln(float x, float w) { float f = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(0.0, w * fwidth(x) + 0.0006, f); }
    void main() { float r = vW.x, m = -vW.z;
      vec2 px = vec2((r - (${TILE.rMin})) * ${TILE.sx} - ${TILE.c0 * TILE.px}.0, (${TILE.mMax} - m) * ${TILE.sy} - ${TILE.r0 * TILE.px}.0);
      vec3 c = texture2D(uBg, vec2(px.x / ${TILE.nc * TILE.px}.0, 1.0 - px.y / ${TILE.nr * TILE.px}.0)).rgb * uGround;
      float g = max(ln(r, 1.1), ln(m, 1.1)) * 0.6 + max(ln(r * 0.1, 1.3), ln(m * 0.1, 1.3));
      c += vec3(0.55, 0.62, 0.9) * g * 0.22 * uGrid;
      float e = uSoft, inside = smoothstep(-e, e, r + ${BH} - m) * smoothstep(-e, e, m + r - (${CO})) * smoothstep(-e, e, ${RU} - r);
      float behind = smoothstep(-e, e, m - 3.0 * r - ${K43} - uFront);   // denser than the universe is now: already made
      c *= inside * mix(0.2, 1.0, behind);   // ahead of the front: the chart to come, dim
      float k = min(c.r, min(c.g, c.b)); vec3 h = (c - k) * 0.5;
      vec3 o = uChan == 3 ? vec3(k) : uChan == 0 ? vec3(0.0, h.g, h.b) : uChan == 1 ? vec3(h.r, 0.0, h.b) : vec3(h.r, h.g, 0.0);
      // apart, each sheet is lit up to be read on its own, and its edge shows
      float rim = inside * (1.0 - smoothstep(0.0, 6.0 * e, min(r + ${BH} - m, min(m + r - (${CO}), ${RU} - r))));
      vec3 ink = uChan == 3 ? vec3(0.5) : uChan == 0 ? vec3(0.0, 1.0, 1.0) : uChan == 1 ? vec3(1.0, 0.0, 1.0) : vec3(1.0, 1.0, 0.0);
      // (its own ink's colour then, and it hides most of the sheets under it: together again they only add up)
      float own = max(o.r, max(o.g, o.b)), lum = dot(c, vec3(0.3, 0.5, 0.2));
      // apart, a sheet is the chart's own picture seen through that ink (the author, 2026-12-21: "use the actual
      // background image when separating channels"): cyan keeps its green and blue, magenta its red and blue, yellow
      // its red and green, black its greys
      vec3 apart = (uChan == 3 ? vec3(lum) : c * ink) * 1.35 + ink * 0.3 * rim;
      gl_FragColor = vec4(mix(o, apart, uSep), 0.55 * uSep * inside); }`,
};

// keys → a path that eases through them (monotone cubic, per number)
function pathOf(keys) { const k = keys.filter((p, i) => i === 0 || p.t > keys[i - 1].t + 1e-3), n = k.length, dim = k[0].v.length, M = k.map(() => new Array(dim).fill(0));
  for (let c = 0; c < dim; c++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((k[i + 1].v[c] - k[i].v[c]) / (k[i + 1].t - k[i].t));
    if (n > 1) { M[0][c] = d[0]; M[n - 1][c] = d[n - 2]; } for (let i = 1; i < n - 1; i++) M[i][c] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); }
  return (T) => { if (T <= k[0].t) return k[0].v; if (T >= k[n - 1].t) return k[n - 1].v; let i = 0; while (k[i + 1].t < T) i++;
    const h = k[i + 1].t - k[i].t, u = (T - k[i].t) / h, u2 = u * u, u3 = u2 * u;
    return k[i].v.map((p, c) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * M[i][c] + (-2 * u3 + 3 * u2) * k[i + 1].v[c] + (u3 - u2) * h * M[i + 1][c]); }; }
// a number set by cues of one key, each easing from the value before over its `dur`
const track = (cues, key, d0, dur0 = 1.5) => { const L = cues.filter(c => c[key] != null).sort((a, b) => a.time - b.time);
  return (t) => { let v = d0; for (const c of L) { if (c.time > t) break; v = lerp(v, +c[key], ease((t - c.time) / (c.dur ?? dur0))); } return v; }; };

const SEG = 520, RS = 6, NB = 900;
export function createChart3D() {
  const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setClearColor(0x000000, 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.001, 4000);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x20203a, 1.3)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-0.5, 1, 0.6); scene.add(sun);
  const bgTex = new THREE.CanvasTexture(BG); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  const sheetGeo = new THREE.PlaneGeometry(1, 1, 300, 300);
  const SHEETS = [0, 1, 2, 3].map((k) => { const u = { uGround: { value: 0 }, uGrid: { value: 0 }, uFront: { value: -40 }, uSoft: { value: 0.05 }, uSep: { value: 0 }, uChan: { value: k }, uBg: { value: bgTex },
      uAmp: { value: new Float32Array(OCT) }, uPh: { value: new Float32Array(OCT) }, uLift: { value: 0 }, uDist: { value: 1 }, uRip: { value: 1 }, uC: { value: new THREE.Vector2() } };
    const o = new THREE.Mesh(sheetGeo, new THREE.ShaderMaterial({ vertexShader: GROUND.vertex, fragmentShader: GROUND.fragment, uniforms: u, depthWrite: false, depthTest: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    o.renderOrder = -2 - k; o.frustumCulled = false; scene.add(o); return u; });   // (the lowest sheet is drawn first)
  // a line is three tubes, one to a colour layer, lit by adding up
  const IDX = (() => { const a = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < RS; j++) { const p = i * RS + j, q = i * RS + (j + 1) % RS; a.push(p, q, p + RS, q, q + RS, p + RS); } return a; })();
  const TUBES = [];
  const tube = (k) => { let o = TUBES[k]; if (o) return o; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * RS * 3), 3)); g.setIndex(IDX);
    o = TUBES[k] = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); o.frustumCulled = false; o.renderOrder = 2; scene.add(o); return o; };
  const LAYER = [[0, 1, 1], [1, 0, 1], [1, 1, 0]];
  // the clumps' balls
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 }), NB);
  balls.frustumCulled = false; balls.renderOrder = 3; scene.add(balls);
  const M4 = new THREE.Matrix4(), col = new THREE.Color(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3();
  const VIEWS = new Map(), CLOUDS = new Map();
  let P = null;   // what the cues say, read once

  function read(all) {
    const keys = [], cams = all.filter(c => c.cam3).sort((a, b) => a.time - b.time); let last = null;
    for (const c of cams) { const k = { r: 0, m: 0, d: 90, yaw: 0, pitch: 60, ...(last || {}), ...c.cam3 }, v = [k.r, k.m, Math.log(k.d), k.yaw, k.pitch];
      if (last && c.time > 0) keys.push({ t: c.time, v: [last.r, last.m, Math.log(last.d), last.yaw, last.pitch] });
      keys.push({ t: last ? c.time + (c.cam3.dur ?? 3) : 0, v }); last = k; }
    if (!keys.length) keys.push({ t: 0, v: [-2, 9, Math.log(110), 0, 60] });
    const lines = new Map();   // id → [{ t, to, dur, … }]
    for (const c of all) if (c.lines3) for (const [id, v] of Object.entries(c.lines3)) { const o = typeof v === "object" ? v : { to: +v }; (lines.get(id) || lines.set(id, []).get(id)).push({ t: c.time, dur: 2.5, ...o }); }
    const objs = new Map();
    for (const c of all) if (c.objs3) for (const [name, v] of Object.entries(c.objs3)) (objs.get(name) || objs.set(name, []).get(name)).push({ t: c.time, on: !!v, ...(typeof v === "object" ? v : {}) });
    const clumps = new Map();
    for (const c of all) if (c.clump3) (clumps.get(c.clump3.id) || clumps.set(c.clump3.id, []).get(c.clump3.id)).push({ t: c.time, dur: c.dur ?? 2.2, ...c.clump3 });
    return { cam: pathOf(keys), lines, objs, clumps, front: track(all, "front3", 93.7, 4), ground: track(all, "ground3", 0), grid: track(all, "grid3", 0), ripple: track(all, "ripple3", 1),
      layers: track(all, "layers3", 0, 2), dot: track(all, "dot3", 0, 0.8), white: track(all, "white3", 0, 1.2),
      hl: all.filter(c => "hl3" in c).sort((a, b) => a.time - b.time), labels: all.filter(c => c.label3).sort((a, b) => a.time - b.time) };
  }

  return { draw(ctx, w, h, t, env) {
    if (!P) P = read(env.cues);
    const HH = 720 * h / w;
    if (cv.width !== w || cv.height !== h) R.setSize(w, h, false);
    // ---- the camera
    const [cr, cm, cld, yaw, pitch] = P.cam(t), dist = Math.exp(cld), ps = pitch * RAD, ys = yaw * RAD, f = [Math.sin(ys), 0, -Math.cos(ys)];
    cam.aspect = w / h; cam.near = dist * 0.02; cam.far = dist * 40 + 400; cam.updateProjectionMatrix();
    cam.position.set(cr - f[0] * dist * Math.cos(ps), dist * Math.sin(ps), -cm - f[2] * dist * Math.cos(ps));
    cam.up.set(f[0] * 0.02, 1, f[2] * 0.02).normalize(); cam.lookAt(cr, 0, -cm); cam.updateMatrixWorld();
    const proj = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) * 360, (1 - V.y) * HH / 2, V.z]; };
    const front = P.front(t), rip = P.ripple(t), sep = P.layers(t);
    // the four sheets, top to bottom: cyan, magenta, yellow, black; apart, each ripples on its own
    const LIFT = (k) => (1.5 - k) * 0.15 * dist * sep, OK = [0, 1, 2, 3].map(k => octaves(t + k * sep * 0.6, dist, k * 2.1 * sep, 1 + 0.35 * sep * (1.5 - k))), O1 = OK[1];
    SHEETS.forEach((u, k) => { u.uGround.value = P.ground(t); u.uGrid.value = P.grid(t); u.uFront.value = front; u.uSoft.value = 0.004 * dist; u.uSep.value = sep;
      u.uAmp.value.set(OK[k].A); u.uPh.value.set(OK[k].P); u.uLift.value = LIFT(k); u.uDist.value = dist; u.uRip.value = rip; u.uC.value.set(cr, cm); });

    // ---- the lines
    let nt = 0; const rad = 0.0021 * dist;
    for (const [id, st] of P.lines) { const Ln = lineOf(id, front); if (!Ln) continue;
      let amt = 0, o = {}; for (const s of st) { if (s.t > t) break; amt = lerp(amt, s.to, ease((t - s.t) / s.dur)); o = s; }
      const dx = Ln.b[0] - Ln.a[0], dm = Ln.b[1] - Ln.a[1], len = Math.hypot(dx, dm), ux = dx / (len || 1), um = dm / (len || 1), rgb = o.rgb || Ln.rgb, wd = (o.w ?? Ln.w ?? 1) * rad;
      // the stretch near the camera, finely; the rest of the line in the same samples, coarser
      const sC = clamp((cr - Ln.a[0]) * ux + (cm - Ln.a[1]) * um, 0, len), s1 = len * amt, c0 = Math.min(sC, s1), REACH = 14 * dist;
      for (let k = 0; k < 3; k++) { const T = tube(nt++); T.visible = amt > 0.002 && len > 0.01; if (!T.visible) continue;
        const pos = T.geometry.attributes.position.array, lift = LIFT(k);
        for (let i = 0; i <= SEG; i++) { const v = 2 * i / SEG - 1, s = clamp(c0 + Math.sign(v) * REACH * Math.abs(v) ** 2.6, 0, s1), x = Ln.a[0] + ux * s, m = Ln.a[1] + um * s, y = rad + lift + rip * field(OK[k], x, m);
          for (let j = 0; j < RS; j++) { const a = TAU * j / RS, c = Math.cos(a) * wd, sn = Math.sin(a) * wd, p = (i * RS + j) * 3; pos[p] = x - um * c; pos[p + 1] = y + sn; pos[p + 2] = -m - ux * c; } }
        T.geometry.attributes.position.needsUpdate = true;
        const b = lerp(0.5, 0.95, sep); T.material.color.setRGB(rgb[0] / 255 * LAYER[k][0] * b, rgb[1] / 255 * LAYER[k][1] * b, rgb[2] / 255 * LAYER[k][2] * b, THREE.SRGBColorSpace); } }
    for (let k = nt; k < TUBES.length; k++) TUBES[k].visible = false;

    // ---- the clumps: loose, then gathered n by n
    let nb = 0;
    for (const st of P.clumps.values()) { if (st[0].t > t) continue; const c0 = st[0]; let u = 0, a = ease((t - c0.t) / 1.2);
      for (const s of st) { if (s.t > t) break; if (s.u != null) u = lerp(u, s.u, ease((t - s.t) / s.dur)); if (s.out) a *= 1 - ease((t - s.t) / s.dur); }
      const n = c0.n || 3, G = c0.groups || 7, span = c0.span || 4, size = c0.size || span / 26, rgbs = c0.rgb || [[255, 90, 90], [90, 220, 120], [90, 140, 255]];
      const dir = Array.isArray(c0.along) ? c0.along : c0.along === "rho" ? [1, 3] : c0.along === "bh" ? [1, 1] : [1, -1], dl = Math.hypot(...dir), ux = dir[0] / dl, um = dir[1] / dl;
      for (let g = 0; g < G; g++) { const sg = (g + 0.5) / G - 0.5, gx = c0.at[0] + ux * sg * span, gm = c0.at[1] + um * sg * span;
        for (let k = 0; k < n && nb < NB; k++) { const id = g * 17 + k, ang = TAU * k / n + 0.5 * t + g,
            lx = c0.at[0] + ux * (hash(id, 1) - 0.5) * span * 1.15 - um * (hash(id, 2) - 0.5) * span * 0.34 + 0.05 * span * Math.sin(0.7 * t + id), lm = c0.at[1] + um * (hash(id, 1) - 0.5) * span * 1.15 + ux * (hash(id, 2) - 0.5) * span * 0.34 + 0.05 * span * Math.cos(0.6 * t + id * 1.3),
            ly = size * (0.9 + 1.6 * hash(id, 3)) + 0.3 * size * Math.sin(1.3 * t + id),
            tx = gx + (n > 1 ? 0.62 * size * Math.cos(ang) : 0), tm = gm + (n > 1 ? 0.62 * size * Math.sin(ang) : 0), ty = size * 0.75 + rip * field(O1, gx, gm) + 0.12 * size * Math.sin(2 * t + g),
            uu = ease(u * 1.35 - 0.35 * hash(id, 4)), rgb = rgbs[k % rgbs.length];
          M4.compose(S3.set(lerp(lx, tx, uu), lerp(ly, ty, uu), -lerp(lm, tm, uu)), Q, V.setScalar(size * a)); balls.setMatrixAt(nb, M4); balls.setColorAt(nb, col.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace)); nb++; } } }
    balls.count = nb; balls.instanceMatrix.needsUpdate = true; if (balls.instanceColor) balls.instanceColor.needsUpdate = true;

    R.render(scene, cam);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "copy"; ctx.drawImage(cv, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"; ctx.scale(w / 720, w / 720);
    const text = (txt, x, y, rgb = [255, 255, 255], px = 20, a = 1, align = "center") => { if (a < 0.02) return; ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = px * 0.22;
      ctx.strokeStyle = `rgba(0,0,0,${0.7 * a})`; ctx.strokeText(txt, x, y); ctx.fillStyle = `rgba(${rgb.map(Math.round)},${a})`; ctx.fillText(txt, x, y); };

    // ---- the objects, floating over their places: far ones first
    const hlNow = (() => { let q = null; for (const c of P.hl) { if (c.time > t) break; q = c; } return q && q.hl3 ? q : null; })();
    const shown = [];
    for (const [name, st] of P.objs) { let a = 0, o = {}; for (const s of st) { if (s.t > t) break; a = lerp(a, s.on ? 1 : 0, ease((t - s.t) / 0.7)); if (s.on) o = s; } if (a < 0.02) continue;
      const ob = OBJ.get(name.toLowerCase()); if (!ob) continue;
      const bob = rip * field(O1, ob.logR, ob.logM) + LIFT(1), hgt = 0.05 * dist + bob, [gx, gy] = proj(ob.logR, bob, -ob.logM), [x, y, z] = proj(ob.logR, hgt, -ob.logM); if (z > 1 || z < -1) continue;
      const dC = Math.hypot(cam.position.x - ob.logR, cam.position.y - hgt, cam.position.z + ob.logM), px = (o.size || 74) * clamp(dist / dC, 0.35, 1.8) * (0.6 + 0.4 * a);
      shown.push({ name, ob, a, x, y, gx, gy, px, dC, label: o.label ?? ob.name.replace(/ \(.*/, "") }); }
    shown.sort((p, q) => q.dC - p.dC);
    if (hopfR && shown.some(s => HOPF[s.name.toLowerCase()])) hopfR.resize(Math.min(768, Math.ceil(Math.max(...shown.map(s => s.px * w / 720)) / 64) * 64));
    for (const s of shown) { const key = s.name.toLowerCase(), hp = HOPF[key], rgb = RGB[s.ob.cat] || [255, 255, 255], bx = s.x - s.px / 2, by = s.y - s.px / 2;
      // its shadow on the line, and the thread it hangs by
      ctx.fillStyle = `rgba(0,0,0,${0.45 * s.a})`; ctx.beginPath(); ctx.ellipse(s.gx, s.gy, s.px * 0.28, s.px * 0.09, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(${rgb},${0.9 * s.a})`; ctx.beginPath(); ctx.arc(s.gx, s.gy, 2.2, 0, TAU); ctx.fill();
      ctx.globalAlpha = s.a; let drawn = false;
      const z = hp && clouds?.ATOM_SLUGS[hp];
      if (z) { if (!CLOUDS.has(hp)) CLOUDS.set(hp, clouds.atomCloud(z, { show: "atom" })); ctx.globalAlpha = 1; clouds.drawAtomCloud(ctx, CLOUDS.get(hp), bx, by, s.px, s.px, { yaw: 0.12 * t - ys + hash(key.length, 3) * TAU, pitch: 0.2 + 0.5 * Math.sin(ps), alpha: s.a }); drawn = true; }
      else if (hp && hopfR) { let v = VIEWS.get(hp); if (v === undefined) { const pt = core.PARTICLES.find(p => p.id === (core.CHART_ICONS[hp]?.id ?? hp)); v = pt ? new core.HopfView(hopfR, null, pt) : null; if (v) { v.yaw0 = hash(hp.length, 7) * TAU; v.pitch0 = v.pitch; } VIEWS.set(hp, v); }
        if (v) { if (v.particle.resolution !== undefined) v.res = clamp(Math.log2(s.px / 24) / Math.log2(25)) ** 2; v.yaw = v.yaw0 + 0.12 * t - ys; v.pitch = v.pitch0 + 0.5 * (Math.sin(ps) - 0.5); v.update(t, HOPF_OPTS); hopfR.render(v, HOPF_OPTS, [ctx, bx, by, s.px, s.px]); drawn = true; } }
      if (!drawn) { const im = still(slugOf(s.ob)); if (im) { ctx.drawImage(im, bx, by, s.px, s.px); drawn = true; } }
      if (!drawn) { const g = ctx.createRadialGradient(s.x - s.px * 0.12, s.y - s.px * 0.14, s.px * 0.04, s.x, s.y, s.px * 0.42); g.addColorStop(0, "#fff"); g.addColorStop(0.35, `rgb(${rgb})`); g.addColorStop(1, `rgba(${rgb.map(c => Math.round(c * 0.25))},1)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.px * 0.4, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      const isHl = hlNow && hlNow.hl3.toLowerCase() === key, hu = isHl ? t - hlNow.time : 0;
      if (isHl) { const cl = 1 - ease(hu / 0.9), rr = s.px * (0.62 + 1.4 * cl), pulse = 0.75 + 0.25 * Math.sin(3 * hu); ctx.strokeStyle = `rgba(255,214,102,${(1 - 0.4 * cl) * pulse})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, TAU); ctx.stroke(); }
      text(s.label, s.x, s.y + s.px * 0.5 + (isHl ? 30 : 18), isHl ? [255, 214, 102] : [235, 238, 245], isHl ? lerp(17, 27, ease(hu / 0.5)) : 15, s.a); }

    // ---- words at places on the chart
    { let L = null, nx = null; for (const c of P.labels) { if (c.time > t) { nx = c; break; } L = c; }
      if (L) { const a = ease((t - L.time) / 0.5) * (nx ? 1 - ease((t - nx.time + 0.4) / 0.4) : 1);
        for (const q of L.label3) { const [x, y, z] = proj(q.at[0], 0, -q.at[1]); if (z < 1) text(q.txt, x + (q.dx || 0), y + (q.dy ?? -14), q.rgb, q.px || 19, a, q.align || "center"); } } }

    // ---- the opening: one dot, then all white
    const dot = P.dot(t), wh = P.white(t);
    if (dot > 0.01) { const g = ctx.createRadialGradient(360, HH / 2, 0, 360, HH / 2, 26); g.addColorStop(0, `rgba(255,255,255,${dot})`); g.addColorStop(0.2, `rgba(255,255,255,${0.9 * dot})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(330, HH / 2 - 30, 60, 60); }
    if (wh > 0.01) { ctx.fillStyle = `rgba(255,255,255,${wh})`; ctx.fillRect(0, 0, 720, HH); }
    ctx.restore(); return true;
  } };
}
const HOPF_OPTS = { drift: true, flow: true, width: 1, bloom: 0.9, exposure: 1.1, core: 0.8 };
