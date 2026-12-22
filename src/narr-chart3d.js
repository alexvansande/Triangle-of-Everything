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
//   objs3:  { name: true | false | { size, label, above } }   objects from src/objects.json, floating over their place; the
//           particles and atoms are the videos' live 3D pictures (public/hopf), turning with the camera.
//   hl3:    name | null   the new thing: a ring closing on it and its name large.
//   clump3: { id, at: [r, m], along: "compton" | "rho" | [dr, dm], span, groups, n, rgb: [[r,g,b] …], size, u }
//           loose balls spread over `span` powers of ten of an empty stretch; a later cue with the same id and u: 1
//           gathers them `n` by `n` (the same move every time: quarks, protons, nuclei, atoms, molecules, stars).
//           `kind: "quark"`: they glow, a string of the strong force ties each three, and a skin closes on them.
//           `kind: "atom"`: one bright nucleus and one quick electron each, a cloud closing round them; "bond": two atoms
//           that share a cloud; "star": gas that falls together and lights up.
//           Loose, they fill the air over the line; gathering, each group forms up there and falls to the line as a drop.
//   space3: { at: [r, m], step, k, run }   a lattice standing in the air, space itself; `run: 1` and it stretches, new
//           cells opening everywhere between the old ones; `k` 0 puts it out.
//   rho3:   0..1   the density of the moment, written in the frame's corner.
//   soup3:  { at: [r, m], span, n, k, free }   sparks in the air, the soup's light; `k` 0 puts them out; `free: 1`: nothing
//           stops them any more, and they run straight.   lens3: depth of field, 0..1
//   label3: [{ txt, at: [r, m], rgb, px, dy }]   words in the frame at a place on the chart, until the next label3.
//   dot3 / white3: 0..1   the opening: one dot on black; the whole frame white.
//   open3: { h, v, more, dens, time, planck, axes, bh, co, ru, apex, paint: 0..1 …, dur }   what is drawn on the white
//           (src/narr-chart3d-open.js), seen from straight above, density lines upright.   wake3: 0..1 the white light
//           behind the front, brightest at its edge.
// What is loose or gathering sits on the sheet and rides its waves (the author, 2026-12-22: "the particles … should be
// sitting on the wobbling field"). On the vertical frame the lens is wider and the words and pictures larger.
import * as THREE from "./vendor/three/three.module.min.js";
import { NL, NOISE, heatOf, skyMesh, makeLens, makeParticles } from "./narr-chart3d-look.js";
import { drawOpening, openTracks } from "./narr-chart3d-open.js";
import OBJECTS from "./objects.json";
import { iconUrlForSize } from "./assets.js";

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const mid0 = (pts) => pts[0].slice(0, 3);   // (an atom's cloud is round its nucleus)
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
      vW = vec3(x, y * uRip + uLift, -m); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragment: `varying vec3 vW; uniform float uGround, uGrid, uWake, uFront, uSoft, uSep, uPre, uT, uHeat, uFog, uRip, uDist, uAmp[${OCT}], uPh[${OCT}]; uniform int uChan, uNL; uniform sampler2D uBg; uniform vec3 uHot, uKey; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
    ${NOISE}
    float ln(float x, float w) { float f = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(0.0, w * fwidth(x) + 0.0006, f); }
    void main() { float r = vW.x, m = -vW.z;
      float e = uSoft, inside = smoothstep(-e, e, r + ${BH} - m) * smoothstep(-e, e, m + r - (${CO})) * smoothstep(-e, e, ${RU} - r);
      if (uPre > 0.5) { if (inside < 0.5) discard; gl_FragColor = vec4(0.0); return; }
      vec2 px = vec2((r - (${TILE.rMin})) * ${TILE.sx} - ${TILE.c0 * TILE.px}.0, (${TILE.mMax} - m) * ${TILE.sy} - ${TILE.r0 * TILE.px}.0);
      vec3 c = pow(texture2D(uBg, vec2(px.x / ${TILE.nc * TILE.px}.0, 1.0 - px.y / ${TILE.nr * TILE.px}.0)).rgb, vec3(2.2)) * uGround;
      // the slope of the waves here, and so how the light falls on them
      vec2 gr = vec2(0.0); for (int i = 0; i < ${OCT}; i++) { if (uAmp[i] == 0.0) continue; float a = float(i) * 2.4, k = 6.2831853 / exp2(float(i) - 8.0); vec2 d = vec2(cos(a), sin(a)); gr += d * uAmp[i] * k * cos(k * dot(vec2(r, m), d) + uPh[i]); }
      vec3 n = normalize(vec3(-gr.x * uRip, 1.0, gr.y * uRip)), V = cameraPosition - vW; float vd = length(V); V /= vd;
      float dif = max(dot(n, uKey), 0.0) / uKey.y, fre = pow(1.0 - max(dot(n, V), 0.0), 4.0), sp = pow(max(dot(n, normalize(uKey + V)), 0.0), 90.0);
      float behind = smoothstep(-e, e, m - 3.0 * r - ${K43} - uFront);   // denser than the universe is now: already made
      float g = max(ln(r, 1.1), ln(m, 1.1)) * 0.6 + max(ln(r * 0.1, 1.3), ln(m * 0.1, 1.3)), lit = mix(mix(0.16, 0.85, uWake), 1.0, behind);   // ahead of the front: the chart to come, dim
      vec3 L = c * lit * (0.3 + 0.7 * dif * dif) + vec3(0.28, 0.36, 0.85) * g * 0.09 * uGrid * lit;
      L += lit * uGround * (0.10 * sp * vec3(0.8, 0.85, 1.0) + 0.05 * fre * vec3(0.5, 0.45, 1.0));
      // the heat of the moment, in the ground itself: it glows, in veins that fold slowly
      if (uHeat > 0.001) { vec3 q = vec3(r, m, 0.0) / uDist * 2.2; float w = fbm(q + vec3(0.0, 0.0, 0.11 * uT)), f = fbm(q * 1.7 + 2.5 * w + vec3(0.0, 0.0, 0.07 * uT)), ve = pow(1.0 - abs(2.0 * f - 1.0), 7.0);
        L += uGround * uHeat * (0.6 + 0.4 * dif) * (uHot * (0.012 + 0.22 * ve * w) + vec3(0.30, 0.04, 0.34) * 0.16 * w * w); }
      // the edge of the moment's density: white, brightest where it is now
      { float d = (m - 3.0 * r - ${K43} - uFront) / 3.1623, b = d / min(0.13 * uDist, 5.0); L += uWake * behind * vec3(0.95) * exp(-max(b, 0.0) * 1.6); }
      // what sits on it shines on it, and keeps the light off right under itself
      vec3 al = c * 2.2 + 0.05; for (int i = 0; i < ${NL}; i++) { if (i >= uNL) break; vec3 d = uLP[i].xyz - vW; float r0 = uLP[i].w, d2 = dot(d, d), k = r0 * r0 / (d2 + 0.35 * r0 * r0); if (k < 0.004) continue; L *= 1.0 - 0.75 * exp(-dot(d.xz, d.xz) / (0.10 * r0 * r0)); d /= sqrt(d2);
        L += uLC[i] * k * (al * max(dot(n, d), 0.0) + 0.5 * pow(max(dot(n, normalize(d + V)), 0.0), 40.0)); }
      float fog = exp(-vd * vd / (uFog * uFog)); L *= inside * fog;
      // one sheet, or its share of the light (they add up to the one)
      if (uChan > 3) { gl_FragColor = vec4(L, inside * fog); return; }
      float k = min(L.r, min(L.g, L.b)); vec3 h = (L - k) * 0.5;
      vec3 o = uChan == 3 ? vec3(k) : uChan == 0 ? vec3(0.0, h.g, h.b) : uChan == 1 ? vec3(h.r, 0.0, h.b) : vec3(h.r, h.g, 0.0);
      float rim = inside * (1.0 - smoothstep(0.0, 6.0 * e, min(r + ${BH} - m, min(m + r - (${CO}), ${RU} - r))));
      vec3 ink = uChan == 3 ? vec3(0.4) : uChan == 0 ? vec3(0.0, 1.0, 1.0) : uChan == 1 ? vec3(1.0, 0.0, 1.0) : vec3(1.0, 1.0, 0.0);
      // apart, a sheet is the chart's own picture seen through that ink (the author, 2026-12-21: "use the actual
      // background image when separating channels"): cyan keeps its green and blue, magenta its red and blue, yellow
      // its red and green, black its greys; it hides most of what is under it
      vec3 apart = (uChan == 3 ? vec3(dot(L, vec3(0.3, 0.5, 0.2))) : L * ink) * 1.35 + ink * 0.2 * rim;
      gl_FragColor = vec4(mix(o, apart, uSep), (uChan == 3 ? mix(1.0, 0.55, uSep) : 0.55 * uSep) * inside * fog); }`,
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

const SEG = 520, RS = 6, NB = 3200;
export function createChart3D() {
  const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setClearColor(0x000000, 1); R.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.001, 4000), lens = makeLens(R), sky = skyMesh(), parts = makeParticles(NB); scene.add(sky.o, ...parts.meshes);
  const bgTex = new THREE.CanvasTexture(BG); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  const sheetGeo = new THREE.PlaneGeometry(1, 1, 300, 300), KEY = parts.u.uKey.value;
  const LP = Array.from({ length: NL }, () => new THREE.Vector4()), LC = Array.from({ length: NL }, () => new THREE.Vector3()), SHARED = { uGround: { value: 0 }, uGrid: { value: 0 }, uWake: { value: 0 }, uFront: { value: -40 }, uSoft: { value: 0.05 }, uSep: { value: 0 }, uBg: { value: bgTex }, uDist: { value: 1 }, uRip: { value: 1 }, uC: { value: new THREE.Vector2() },
    uT: { value: 0 }, uHeat: { value: 0 }, uHot: { value: new THREE.Vector3() }, uFog: { value: 1 }, uKey: { value: KEY }, uLP: { value: LP }, uLC: { value: LC }, uNL: { value: 0 } };
  // Each sheet is drawn twice: its shape into an empty depth buffer, then its light where it is the nearest part of
  // itself (a wave hides what is behind it). Last, the shape of the sheet the objects stand on (magenta's), for them.
  const wipe = () => { R.state.buffers.depth.setMask(true); R.clearDepth(); };
  const sheet = (own, order, pre) => { const o = new THREE.Mesh(sheetGeo, new THREE.ShaderMaterial({ vertexShader: GROUND.vertex, fragmentShader: GROUND.fragment, uniforms: { ...SHARED, ...own, uPre: { value: pre ? 1 : 0 } }, transparent: true, colorWrite: !pre, depthWrite: pre, depthTest: true,
      depthFunc: THREE.LessEqualDepth, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    if (pre) o.onBeforeRender = wipe; o.renderOrder = order; o.frustumCulled = false; scene.add(o); return o; };
  const SHEETS = [0, 1, 2, 3].map((k) => { const u = { uChan: { value: k }, uAmp: { value: new Float32Array(OCT) }, uPh: { value: new Float32Array(OCT) }, uLift: { value: 0 } }; return { u, meshes: [sheet(u, -20 - 2 * k, true), sheet(u, -19 - 2 * k, false)] }; });   // (the lowest sheet is drawn first)
  sheet(SHEETS[1].u, -5, true);
  // a line is three tubes, one to a colour layer, lit by adding up
  const IDX = (() => { const a = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < RS; j++) { const p = i * RS + j, q = i * RS + (j + 1) % RS; a.push(p, q, p + RS, q, q + RS, p + RS); } return a; })();
  const TUBES = [];
  const tube = (k) => { let o = TUBES[k]; if (o) return o; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * RS * 3), 3)); g.setIndex(IDX);
    o = TUBES[k] = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uRgb: { value: new THREE.Color() }, uFog: SHARED.uFog }, vertexShader: `varying vec3 vV; void main() { vec4 q = modelViewMatrix * vec4(position, 1.0); vV = q.xyz; q.xyz *= 0.997; gl_Position = projectionMatrix * q; }`,
      fragmentShader: `varying vec3 vV; uniform vec3 uRgb; uniform float uFog; void main() { float d = length(vV) / uFog; gl_FragColor = vec4(uRgb * exp(-d * d), 1.0); }`, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); o.frustumCulled = false; o.renderOrder = 2; scene.add(o); return o; };
  const LAYER = [[0, 1, 1], [1, 0, 1], [1, 1, 0]], LIN = (rgb) => rgb.map(c => (c / 255) ** 2.2);
  // the objects: each its own picture, standing in the scene and facing the camera
  const CARDS = new Map(), cardGeo = new THREE.PlaneGeometry(1, 1);
  const card = (name) => { let k = CARDS.get(name); if (k) return k; const c = document.createElement("canvas"); c.width = c.height = 512; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true;
    const o = new THREE.Mesh(cardGeo, new THREE.ShaderMaterial({ uniforms: { uC: { value: tex }, uA: { value: 1 }, uGain: { value: 1 }, uFog: SHARED.uFog }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `varying vec2 vU; varying vec3 vV; void main() { vU = uv; vec4 q = modelViewMatrix * vec4(position, 1.0); vV = q.xyz; gl_Position = projectionMatrix * q; }`,
      fragmentShader: `varying vec2 vU; varying vec3 vV; uniform sampler2D uC; uniform float uA, uGain, uFog; void main() { vec4 c = texture2D(uC, vU); vec3 l = pow(c.rgb / max(c.a, 1e-3), vec3(2.2)); float d = length(vV) / uFog; gl_FragColor = vec4(l * c.a * uGain * exp(-d * d), c.a) * uA; }` }));
    o.renderOrder = 4; scene.add(o); k = { c, x: c.getContext("2d"), tex, o }; CARDS.set(name, k); return k; };
  const V = new THREE.Vector3();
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
    return { cam: pathOf(keys), lines, objs, clumps, front: track(all, "front3", 93.7, 4), ground: track(all, "ground3", 0), grid: track(all, "grid3", 0), wake: track(all, "wake3", 0), open: openTracks(all), ripple: track(all, "ripple3", 1),
      layers: track(all, "layers3", 0, 2), space: all.filter(c => c.space3).sort((a, b) => a.time - b.time), rho: track(all, "rho3", 0, 0.8), soup: all.filter(c => c.soup3).sort((a, b) => a.time - b.time), lens: track(all, "lens3", 0.55, 2), dot: track(all, "dot3", 0, 0.8), white: track(all, "white3", 0, 1.2),
      hl: all.filter(c => "hl3" in c).sort((a, b) => a.time - b.time), labels: all.filter(c => c.label3).sort((a, b) => a.time - b.time) };
  }

  return { draw(ctx, w, h, t, env) {
    if (!P) P = read(env.cues);
    const HH = 720 * h / w, TALL = h > w, TX = TALL ? 1.65 : 1;
    if (cv.width !== w || cv.height !== h) R.setSize(w, h, false); lens.size(w, h);
    // ---- the camera
    const [cr, cm, cld, yaw, pitch] = P.cam(t), dist = Math.exp(cld), ps = pitch * RAD, ys = yaw * RAD, f = [Math.sin(ys), 0, -Math.cos(ys)];
    cam.aspect = w / h; cam.fov = h > w ? 46 : 32; if (h > w) cam.setViewOffset(w, h, 0, 0.05 * h, w, h); else cam.clearViewOffset(); cam.near = dist * 0.02; cam.far = dist * 40 + 400; cam.updateProjectionMatrix();
    cam.position.set(cr - f[0] * dist * Math.cos(ps), dist * Math.sin(ps), -cm - f[2] * dist * Math.cos(ps));
    cam.up.set(f[0] * 0.02, 1, f[2] * 0.02).normalize(); cam.lookAt(cr, 0, -cm); cam.updateMatrixWorld();
    const proj = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) * 360, (1 - V.y) * HH / 2, V.z]; };
    const front = P.front(t), rip = P.ripple(t), sep = P.layers(t);
    // the four sheets, top to bottom: cyan, magenta, yellow, black; apart, each ripples on its own
    const LIFT = (k) => (1.5 - k) * 0.15 * dist * sep, OK = [0, 1, 2, 3].map(k => octaves(t + k * sep * 0.6, dist, k * 2.1 * sep, 1 + 0.35 * sep * (1.5 - k))), O1 = OK[1];
    const heat = heatOf(front), hk = heat.h * (1 - P.white(t)), fog = Math.max(6.5 * dist, 5), S = SHARED, apart = sep > 0.002;
    S.uGround.value = P.ground(t); S.uGrid.value = P.grid(t); S.uWake.value = P.wake(t); S.uFront.value = front; S.uSoft.value = 0.004 * dist; S.uSep.value = sep; S.uDist.value = dist; S.uRip.value = rip; S.uC.value.set(cr, cm); S.uT.value = t; S.uHeat.value = hk; S.uHot.value.set(...heat.rgb); S.uFog.value = fog;
    SHEETS.forEach(({ u, meshes }, k) => { u.uAmp.value.set(OK[k].A); u.uPh.value.set(OK[k].P); u.uLift.value = LIFT(k); u.uChan.value = apart ? k : 4; meshes.forEach(o => { o.visible = apart || k === 1; }); });
    sky.u.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); sky.u.uT.value = t; sky.u.uHeat.value = hk * P.ground(t); sky.u.uHot.value.set(...heat.rgb); sky.u.uOff.value.set(yaw * 0, 0); sky.u.uOn.value = Math.max(P.ground(t), 0);
    parts.u.uT.value = t; parts.u.uFog.value = fog; parts.u.uHeat.value = hk; parts.u.uHot.value.set(...heat.rgb); parts.su.uPx.value = h / (2 * Math.tan(cam.fov * RAD / 2)); parts.su.uFoc.value = dist;
    let nl = 0; const shine = (x, y, z, r0, rgb, k) => { if (nl >= NL || k < 0.01) return; LP[nl].set(x, y, z, r0); LC[nl].set(rgb[0] * k, rgb[1] * k, rgb[2] * k); nl++; };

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
        const b = lerp(0.65, 1.1, sep), q = LIN(rgb); T.material.uniforms.uRgb.value.setRGB(q[0] * LAYER[k][0] * b, q[1] * LAYER[k][1] * b, q[2] * LAYER[k][2] * b); } }
    for (let k = nt; k < TUBES.length; k++) TUBES[k].visible = false;

    // ---- the clumps: loose in the air over the line, then gathered n by n up there, each group falling to its place
    parts.begin();
    for (const st of P.clumps.values()) { if (st[0].t > t) continue; const c0 = st[0]; let u = 0, a = ease((t - c0.t) / 1.6);
      for (const s of st) { if (s.t > t) break; if (s.u != null) u = lerp(u, s.u, (t - s.t) / s.dur); if (s.out) a *= 1 - ease((t - s.t) / s.dur); }
      const n = c0.n || 3, G = c0.groups || 7, span = c0.span || 4, size = c0.size || span / 26, rgbs = (c0.rgb || [[255, 90, 90], [90, 220, 120], [90, 140, 255]]).map(LIN), kind = c0.kind, qk = kind === "quark", glow = c0.glow ?? (qk ? 1 : kind ? 0.8 : 0.45), side = c0.side ?? 1;
      const dir = Array.isArray(c0.along) ? c0.along : c0.along === "rho" ? [1, 3] : c0.along === "bh" ? [1, 1] : [1, -1], dl = Math.hypot(...dir), ux = dir[0] / dl, um = dir[1] / dl, edge = c0.along === "compton";
      for (let g = 0; g < G; g++) { const h0 = hash(g, 11), ug = clamp(u * 1.55 - 0.55 * h0), near = ease(ug / 0.44), fl = clamp((ug - 0.5) / 0.35);
        const sg = (g + 0.5) / G - 0.5, gx = c0.at[0] + ux * sg * span, gm = c0.at[1] + um * sg * span, born = clamp((ug - 0.38) / 0.12);
        // it forms on the sheet, off its line, and slides down to it; its own skin rests on the waves
        const off = (1 - ease(fl)) * (hash(g, 12) - 0.2) * 0.22 * span * side, cx = gx - um * off, cm3 = gm + ux * off;
        const cy = size * lerp(n === 4 ? 0.7 : qk ? 0.85 : n > 1 ? 0.6 : 0.5, qk ? 1.12 : kind === "atom" ? 1.85 : kind === "bond" ? 1.3 : kind === "star" ? 0.9 : 0.75, ease(born)) + rip * field(O1, cx, cm3) + LIFT(1), flash = born > 0 ? born * Math.exp(-Math.max(0, ug - 0.5) * 16) : 0;
        const spin = 0.9 * t + 4 * near + g * 1.7, tilt = 0.5 + hash(g, 14), pts = [];
        for (let k = 0; k < n; k++) { const id = g * 17 + k, ang = TAU * k / n + spin, w = 0.9 + 0.8 * hash(id, 5), hot = 0.3 + 0.7 * hk;
          const jx = Math.sin(1.7 * w * t + id) + 0.5 * Math.sin(3.9 * w * t + 2 * id), jz = Math.cos(1.9 * w * t + 5 * id) + 0.5 * Math.sin(3.5 * w * t + 4 * id), J = 0.032 * span * hot;
          const s0 = (hash(id, 1) - 0.5) * span * 1.2, s1 = (hash(id, 2) - (edge ? -0.12 : 0.4)) * span * (edge ? 0.6 : 0.8) * side, lx = c0.at[0] + ux * s0 - um * s1 + J * jx, lm = c0.at[1] + um * s0 + ux * s1 + J * jz, sz = size * a * (qk ? lerp(0.78, 0.7, near) : kind === "atom" ? (k ? 0.3 : 0.62) : kind === "star" ? 0.34 * (0.6 + 0.8 * hash(id, 34)) * (1 - 0.8 * born) : 1), ly = sz * 0.5 + rip * field(O1, lx, lm) + LIFT(1);
          // tight, each keeps moving inside its group: a ring of n, tipped, or (four) the corners of a tetrahedron
          const R0 = size * (n > 1 ? 0.6 : 0) * (qk ? 1 + 0.1 * Math.sin(5 * t + 2 * k + g) : kind === "atom" ? (k ? 1.5 : 0) : kind === "star" ? 0.5 : 0.9), q = kind === "star" ? [hash(id, 31) - 0.5, hash(id, 32) - 0.5, hash(id, 33) - 0.5].map(v => 2 * v) : kind === "atom" ? [Math.cos(5 * t + g), Math.sin(5 * t + g) * Math.sin(tilt), Math.sin(5 * t + g) * Math.cos(tilt)] : n === 4 && k === 3 ? [0, 1, 0] : [Math.cos(ang), n === 4 ? -0.33 : Math.sin(ang) * Math.sin(tilt), Math.sin(ang) * (n === 4 ? 1 : Math.cos(tilt))];
          const x = lerp(lx, cx + R0 * q[0], near), y = lerp(ly, cy + R0 * q[1], near), z = -lerp(lm, cm3 + R0 * q[2], near), rgb = rgbs[k % rgbs.length];
          parts.ball(x, y, z, sz, rgb, glow, id); pts.push([x, y, z, rgb, id]); if (kind === "bond") parts.skin(x, y, z, size * 1.75, rgb, 0.7 * a, id); if (glow > 0.3 && !(kind === "star" && k % 4)) shine(x, y, z, size * 1.5, rgb, 1.5 * glow * a * (1 - 0.45 * near)); }
        const mid = [0, 1, 2].map(i => pts.reduce((v, p) => v + p[i], 0) / n);
        if (qk) { const spread = Math.max(...pts.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]))), pull = clamp((near - 0.12) / 0.3) * clamp(2.2 - spread / (size * 5));   // the strong force's strings: they show as the three come within reach
          for (const p of pts) parts.string(p, mid, size * lerp(0.13, 0.22, near), p[3], 1.0 * pull * a, p[4]);
          const sk = g % 2 ? [0.55, 0.68, 1] : [1, 0.5, 0.26];   // protons and neutrons, one after the other
          parts.skin(...mid, size * 2.25 * (1 + 0.5 * flash), sk, a * (0.9 * born + 3.4 * flash) * clamp((size * 1.5 - spread) / (size * 0.6)), g); if (born > 0) shine(...mid, size * 2.2, sk, a * (0.7 + 9 * flash)); }
        else if (kind === "atom") { parts.skin(...mid0(pts), size * 3.7 * (1 + 0.4 * flash), rgbs[1], a * (0.95 * born + 3 * flash), g); if (born > 0) shine(...pts[0].slice(0, 3), size * 3, rgbs[1], a * (0.7 + 6 * flash)); }
        else if (kind === "bond") { if (born > 0) { parts.string(pts[0], pts[1], size * 0.42, rgbs[0], 1.1 * born * a, g); parts.skin(...mid, size * 3.1 * (1 + 0.4 * flash), rgbs[1], a * (0.55 * born + 3 * flash), g); shine(...mid, size * 2.6, rgbs[1], a * (0.6 * born + 6 * flash)); } }
        else if (kind === "star") { const lit = ease((ug - 0.42) / 0.3), c = rgbs[g % rgbs.length], big = a * size * lerp(0.4, 1.25 + 0.6 * hash(g, 35), lit); if (lit > 0.01 && a > 0.01) { parts.ball(...mid, big, c.map(v => v * (1 + 2.2 * lit)), 1, g + 300); parts.skin(...mid, big * (1.5 + 0.5 * flash), c, a * (0.9 * lit + 3 * flash), g); shine(...mid, size * 3, c, a * (3 * lit + 6 * flash)); } }
        else if (n > 1 && flash > 0.01) { const c = rgbs[0]; parts.skin(...mid, size * 2.6 * (1 + 0.4 * flash), c, 3 * flash * a, g); shine(...mid, size * 2.4, c, 5 * flash * a); } } }
    // space: a lattice in the air. Stretching, each cell opens a new one inside it, so it never runs out of cells
    { let q = null, k = 0, run = null; for (const c of P.space) { if (c.time > t) break; k = lerp(k, c.space3.k ?? 1, ease((t - c.time) / (c.dur ?? 1.2))); q = { ...q, ...c.space3 }; if (c.space3.run && run === null) run = c.time; }
      if (q && k > 0.01) { const e = run === null ? 0 : Math.max(0, t - run - 0.6 * (1 - Math.exp(-(t - run) / 0.6))) / 3.4, fr = e - Math.floor(e), stp = (q.step || 1) * 2 ** fr / 2, NX = 7, NY = 3, rgb = LIN([150, 185, 255]), tick = LIN([255, 235, 190]);
        // counted in half steps: the odd ones are the new points, fading in as the lattice doubles
        const amp = (i, j, l) => { const x = i * stp, z = l * stp, y = j * stp, R1 = (q.step || 1) * 3.4, ed = clamp(1.15 - Math.hypot(x, z) / R1) * clamp(1.3 - y / ((q.step || 1) * 1.7)); return k * ed * ((i & 1) || (j & 1) || (l & 1) ? ease(fr) : 1); };
        const pt = (i, j, l) => [q.at[0] + i * stp, j * stp + 0.12 * (q.step || 1) + rip * field(O1, q.at[0] + i * stp, q.at[1] + l * stp), -(q.at[1] + l * stp)];
        for (let i = -NX; i <= NX; i++) for (let l = -NX; l <= NX; l++) for (let j = 0; j <= NY; j++) { const A = amp(i, j, l); if (A < 0.02) continue; const p = pt(i, j, l);
          parts.spark(...p, (q.step || 1) * 0.055, (i + j + l) & 3 ? rgb : tick, 1.9 * A);
          }
        // the struts: a strut is new when the line it lies on is (its two other indices), not when its ends are
        const sees = (i, j, l, odd) => { const x = i * stp, z = l * stp, R1 = (q.step || 1) * 3.4; return k * clamp(1.15 - Math.hypot(x, z) / R1) * clamp(1.3 - j * stp / ((q.step || 1) * 1.7)) * (odd ? ease(fr) : 1); };
        for (let i = -NX; i <= NX; i++) for (let l = -NX; l <= NX; l++) for (let j = 0; j <= NY; j++) { let A;
          if (i < NX && (A = sees(i + 0.5, j, l, (j & 1) || (l & 1))) > 0.02) parts.string(pt(i, j, l), pt(i + 1, j, l), 0.0032 * dist, rgb, 0.5 * A, 0);
          if (l < NX && (A = sees(i, j, l + 0.5, (i & 1) || (j & 1))) > 0.02) parts.string(pt(i, j, l), pt(i, j, l + 1), 0.0032 * dist, rgb, 0.5 * A, 0);
          if (j < NY && (A = sees(i, j + 0.5, l, (i & 1) || (l & 1))) > 0.02) parts.string(pt(i, j, l), pt(i, j + 1, l), 0.0032 * dist, rgb, 0.4 * A, 0); } } }
    // the soup: sparks in the air, everywhere at once, quick while it is hot
    { let q = null, k = 0, fly = 0; for (const c of P.soup) { if (c.time > t) break; if (c.soup3.free) { const d = t - c.time; fly = 0.16 * (d - 1.2 * (1 - Math.exp(-d / 1.2))); } k = lerp(k, c.soup3.k ?? 1, ease((t - c.time) / (c.dur ?? 2.5))); q = { ...q, ...c.soup3 }; }
      if (q && k > 0.01) { const sp = q.span || 4, HOT = [LIN([255, 225, 170]), LIN([170, 200, 255]), LIN([255, 150, 210]), LIN([190, 255, 230])];
        for (let i = 0; i < (q.n || 900); i++) { const v = 0.4 + hash(i, 25), wrap = (x) => x - Math.floor(x), X = wrap(hash(i, 21) + (0.018 * t + fly) * v * (i % 2 ? 1 : -1)), Z = wrap(hash(i, 22) + (0.018 * t + fly * 0.7) * v * (i % 3 ? 1 : -1)), ed = Math.sin(Math.PI * X) * Math.sin(Math.PI * Z);
          const x = q.at[0] + (X - 0.5) * sp, m = q.at[1] + (Z - 0.5) * sp, y = 0.003 * sp + rip * field(O1, x, m) + LIFT(1);
          if (m < CO - x || m > x + BH) continue;   // (no field out there to sit on)
          parts.spark(x, y, -m, sp * 0.0032 * (0.5 + hash(i, 24)), HOT[i % 4], 2.2 * k * Math.min(1, 3 * ed) * (0.6 + 0.4 * Math.sin(3 * v * t + 7 * i))); } } }

    // ---- the objects, standing over their places: each drawn on its own card, the card in the scene
    const hlNow = (() => { let q = null; for (const c of P.hl) { if (c.time > t) break; q = c; } return q && q.hl3 ? q : null; })();
    const shown = []; for (const k of CARDS.values()) k.o.visible = false;
    for (const [name, st] of P.objs) { let a = 0, o = {}, sz = 0; for (const s of st) { if (s.t > t) break; const a0 = a; a = lerp(a, s.on ? 1 : 0, ease((t - s.t) / 0.7)); if (s.on) { o = s; sz = a0 > 0.02 ? lerp(sz, s.size || 74, ease((t - s.t) / 2)) : s.size || 74; } } if (a < 0.02) continue;
      const ob = OBJ.get(name.toLowerCase()); if (!ob) continue;
      const bob = rip * field(O1, ob.logR, ob.logM) + LIFT(1), at = proj(ob.logR, bob, -ob.logM); if (at[2] > 1 || at[2] < -1) continue;
      const zv = -V.set(ob.logR, bob, -ob.logM).applyMatrix4(cam.matrixWorldInverse).z, px = sz * (TALL ? 1.7 : 1) * clamp(dist / zv, 0.35, 1.8) * (0.6 + 0.4 * a), wide = px * 2 * zv * Math.tan(cam.fov * RAD / 2) / HH, y3 = bob + wide * 0.45, [x, y] = proj(ob.logR, y3, -ob.logM);
      shown.push({ name, ob, a, x, y, px, dC: zv, wide, y3, above: o.above, label: o.label ?? ob.name.replace(/ \(.*/, "") }); }
    shown.sort((p, q) => q.dC - p.dC);
    if (hopfR && shown.some(s => HOPF[s.name.toLowerCase()])) hopfR.resize(Math.min(768, Math.ceil(Math.max(...shown.map(s => s.px * w / 720)) / 64) * 64));
    shown.forEach((s, i) => { const key = s.name.toLowerCase(), hp = HOPF[key];
      if (hp === "proton" || hp === "neutron") {   // the same thing the viewer saw form: three quarks, their strings, the skin
        const D = s.wide * 0.86, x = s.ob.logR, y = s.y3, z = -s.ob.logM, sk = hp === "neutron" ? [0.55, 0.68, 1] : [1, 0.5, 0.26], q = [[255, 62, 58], [52, 224, 92], [58, 112, 255]].map(LIN);
        q.forEach((c, k) => { const an = TAU * k / 3 + 0.9 * t, R0 = 0.27 * D * (1 + 0.1 * Math.sin(5 * t + 2 * k)), p = [x + R0 * Math.cos(an), y + R0 * Math.sin(an) * 0.8, z + R0 * Math.sin(an) * 0.6]; parts.ball(...p, 0.31 * D * s.a, c, 1, 900 + k); parts.string(p, [x, y, z], 0.1 * D, c, s.a, k); });
        parts.skin(x, y, z, D, sk, 1.5 * s.a, 77); shine(x, y, z, D, sk, 1.6 * s.a); return; }
      const rgb = RGB[s.ob.cat] || [255, 255, 255], k = card(s.name), x = k.x, N = 512; x.clearRect(0, 0, N, N); let drawn = false, gain = 1.05;
      const z = hp && clouds?.ATOM_SLUGS[hp];
      if (z) { if (!CLOUDS.has(hp)) CLOUDS.set(hp, clouds.atomCloud(z, { show: "atom" })); clouds.drawAtomCloud(x, CLOUDS.get(hp), 0, 0, N, N, { yaw: 0.12 * t - ys + hash(key.length, 3) * TAU, pitch: 0.2 + 0.5 * Math.sin(ps), alpha: 1 }); drawn = true; gain = 1.5; }
      else if (hp && hopfR) { let v = VIEWS.get(hp); if (v === undefined) { const pt = core.PARTICLES.find(p => p.id === (core.CHART_ICONS[hp]?.id ?? hp)); v = pt ? new core.HopfView(hopfR, null, pt) : null; if (v) { v.yaw0 = hash(hp.length, 7) * TAU; v.pitch0 = v.pitch; } VIEWS.set(hp, v); }
        if (v) { if (v.particle.resolution !== undefined) v.res = clamp(Math.log2(s.px / 24) / Math.log2(25)) ** 2; v.yaw = v.yaw0 + 0.12 * t - ys; v.pitch = v.pitch0 + 0.5 * (Math.sin(ps) - 0.5); v.update(t, HOPF_OPTS); hopfR.render(v, HOPF_OPTS, [x, 0, 0, N, N]); drawn = true; } }
      if (!drawn) { const im = still(slugOf(s.ob)); if (im) { x.drawImage(im, 0, 0, N, N); drawn = true; } }
      if (!drawn) { const g = x.createRadialGradient(N * 0.38, N * 0.36, N * 0.04, N / 2, N / 2, N * 0.42); g.addColorStop(0, "#fff"); g.addColorStop(0.35, `rgb(${rgb})`); g.addColorStop(1, `rgba(${rgb.map(c => Math.round(c * 0.25))},1)`); x.fillStyle = g; x.beginPath(); x.arc(N / 2, N / 2, N * 0.4, 0, TAU); x.fill(); }
      k.tex.needsUpdate = true; k.o.visible = true; k.o.position.set(s.ob.logR, s.y3, -s.ob.logM); k.o.quaternion.copy(cam.quaternion); k.o.scale.setScalar(s.wide); k.o.renderOrder = 4 + i * 0.01; k.o.material.uniforms.uA.value = s.a; k.o.material.uniforms.uGain.value = gain;
      shine(s.ob.logR, s.y3, -s.ob.logM, s.wide * 0.7, LIN(rgb), s.a * (drawn && gain > 1.4 || s.ob.cat === "star" ? 2.4 : 0.5)); });

    parts.end(); S.uNL.value = nl;
    lens.draw(scene, cam, { t, focus: dist, dof: P.lens(t) * (0.35 + 0.65 * clamp(1.6 - Math.log10(dist))), bloom: 0.075 + 0.05 * hk, vig: 0.55 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "copy"; ctx.drawImage(cv, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"; ctx.scale(w / 720, w / 720);
    const text = (txt, x, y, rgb = [255, 255, 255], px = 20, a = 1, align = "center") => { if (a < 0.02) return; px *= TX; ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = px * 0.22;
      ctx.strokeStyle = `rgba(0,0,0,${0.7 * a})`; ctx.strokeText(txt, x, y); ctx.fillStyle = `rgba(${rgb.map(Math.round)},${a})`; ctx.fillText(txt, x, y); };
    for (const s of shown) { const isHl = hlNow && hlNow.hl3.toLowerCase() === s.name.toLowerCase(), hu = isHl ? t - hlNow.time : 0;
      if (isHl) { const cl = 1 - ease(hu / 0.9), rr = s.px * (0.62 + 1.4 * cl), pulse = 0.75 + 0.25 * Math.sin(3 * hu); ctx.strokeStyle = `rgba(255,214,102,${(1 - 0.4 * cl) * pulse})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, TAU); ctx.stroke(); }
      if (s.label) text(s.label, s.x, s.above ? s.y - s.px * 0.5 - (isHl ? 16 : 6) * TX : s.y + s.px * 0.5 + (isHl ? 30 : 18) * TX, isHl ? [255, 214, 102] : [235, 238, 245], isHl ? lerp(17, 27, ease(hu / 0.5)) : 15, s.a); }

    // ---- words at places on the chart
    { let L = null, nx = null; for (const c of P.labels) { if (c.time > t) { nx = c; break; } L = c; }
      if (L) { const a = ease((t - L.time) / 0.5) * (nx ? 1 - ease((t - nx.time + 0.4) / 0.4) : 1);
        for (const q of L.label3) { const [x, y, z] = proj(q.at[0], 0, -q.at[1]); if (z < 1) text(q.txt, x + (q.dx || 0), y + (q.dy ?? -14), q.rgb, q.px || 19, a, q.align || "center"); } } }

    // ---- the density of the moment, in the corner: it only ever goes down
    { const a = P.rho(t); if (a > 0.02) { const e = Math.round(front), sup = String(e).replace("-", "−"), X = TALL ? 40 : 26, Y = TALL ? 118 : 34, q = (v) => v * TX;
      text("DENSITY OF THE UNIVERSE", X, Y, [170, 178, 195], TALL ? 11.5 : 9.5, a, "left"); text("10", X, Y + q(24), [255, 255, 255], 20, a, "left"); text(sup, X + q(24), Y + q(16), [255, 255, 255], 12.5, a, "left"); const sw = ctx.measureText(sup).width; text("g/cm³", X + q(24) + sw + q(7), Y + q(24), [255, 255, 255], 20, a, "left"); } }

    // ---- the opening: one dot, then all white
    const dot = P.dot(t), wh = P.white(t);
    if (dot > 0.01) { const g = ctx.createRadialGradient(360, HH / 2, 0, 360, HH / 2, 26); g.addColorStop(0, `rgba(255,255,255,${dot})`); g.addColorStop(0.2, `rgba(255,255,255,${0.9 * dot})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(330, HH / 2 - 30, 60, 60); }
    drawOpening(ctx, proj, P.open, { t, HH, white: wh, front });
    ctx.restore(); return true;
  } };
}
const HOPF_OPTS = { drift: true, flow: true, width: 1, bloom: 0.9, exposure: 1.1, core: 0.8 };
