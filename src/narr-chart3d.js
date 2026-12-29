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
//   lines3: { id: amount | { to, dur, rgb, w, from, dim (0..1 of its light) } }   draw a line up to `to` (0..1) over `dur` s. Ids: "bh" (the
//           black hole line), "compton", "edge" (the universe's size), "rho:<log10 g/cm³>" (a line of one density),
//           "front" (the density of the moment: cue `front3`).
//   front3: log10 density (g/cm³) of the universe now; the chart is lit only behind it (denser than it). `dur` on the cue.
//   ground3: 0..1 the chart's own colours; grid3: 0..1 its grid of powers of ten.
//   ripple3: 0..n the height of the lines' waves.
//   layers3: 0..1 every line splits into three colour layers (cyan, magenta, yellow: together the line's own colour).
//   objs3:  { name: true | false | { size, label, above, hh } }   (hh: half its height over its width, for a long thin one) objects from src/objects.json, floating over their place; the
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
//   open3: { h, v, more, dens, time, planck, axes, bh, co, ru, apex, fade (the white goes back into the dark), paint: 0..1 …, dur }   what is drawn on the white
//           (src/narr-chart3d-open.js), seen from straight above, density lines upright.   wake3: 0..1 the white light
//           behind the front, brightest at its edge.
//   axes3 (narr-axes.js): the chart's own axes at the frame's edges;   rail3 (narr-rails.js): the thermometer at the side; sweep3: the density line back to the start and out again; cloud3, stars3 (narr-gas.js): the gas and the first stars.
//   paper3 (narr-paper.js): the white sheet of overprinted grids the "condensation" video opens and ends on.
//   dust3, gas3: the catalogue's dots and the gas round the stars' cycle (src/narr-stardust.js).
//   th3, icon3, hud3: the theater, its icons and its counters (src/narr-chart3d-theater.js).   pre3: the first half minute
//           (src/narr-chart3d-pre.js).   drop3: { r, m, size, k, tall }  rings running out from a place, a drop at their middle.
//   fine3:  1 = waves as long as half the view; less = shorter and lower ones, a pond seen from far.   lift3: how far apart
//           the layers stand.   ahead3: how much of the chart ahead of the front can be seen.   all3: { kind: 0..1 } the
//           chart's own objects of a kind (KIND), as many as fit.   own3: 0 = the layers' waves in step, 1 = each its own.
//   fig3, gone3 (narr-figures.js): every picture of the chart standing on it, and going out of being.   bare3: 0..1 no chart
//           any more, only a white grid on black, without end.   far3: { r, m, v, k }  a ring that runs `v` powers of ten a second, all across
//   path3: { from: [r, m], to: [r, m], dur, wait, until, bend, rgb }  one thing turning into another.   chips3: words round a place.
// What is loose or gathering sits on the sheet and rides its waves (the author, 2026-12-22: "the particles … should be
// sitting on the wobbling field"). On the vertical frame the lens is wider and the words and pictures larger.
import { WIDE, VW } from "./narr-frame.js";
import { planckPoint, PLANCK_POINT } from "./planck-point.js";
import * as THREE from "./vendor/three/three.module.min.js";
import { NL, NOISE, heatOf, skyMesh, makeLens, makeParticles } from "./narr-chart3d-look.js";
import { drawOpening, openTracks } from "./narr-chart3d-open.js";
import { drawPre } from "./narr-chart3d-pre.js";
import { makeTheater, makeBumps, tracks, readIcons, iconsAt, drawIcon, drawHud } from "./narr-chart3d-theater.js";
import { makeFieldSim } from "./narr-fieldsim.js";
import { makeAtomsPort } from "./narr-atoms-port.js";
import { loadStardust, stardust, makeStardust, WAYS } from "./narr-stardust.js";
import { makeRails } from "./narr-rails.js";
import { makeAxes } from "./narr-axes.js";
import { makeDroplets } from "./narr-droplets.js";
import { makeGas } from "./narr-gas.js";
import { makePaper } from "./narr-paper.js";
import { makeAfter } from "./narr-after.js";
import { makeSplit } from "./narr-split.js";
import { makeMoment } from "./narr-moment.js";
import { makeFigures, forgeOf, isFlat } from "./narr-figures.js";
import { createStarForge, discFraction } from "./star-forge.js";
import OBJECTS from "./objects.json";
import { iconUrlForSize } from "./assets.js";

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const mid0 = (pts) => pts[0].slice(0, 3);   // (an atom's cloud is round its nucleus)
const BH = 28.13, CO = -37.45, RU = 28.2, K43 = Math.log10(4 * Math.PI / 3);   // log m = log r + BH; log m = −log r + CO; log ρ = log m − 3 log r − K43
const APEX = [(CO - BH) / 2, (CO + BH) / 2]; let SING = null;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * clamp(u);
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const slugOf = (o) => o.slug || o.name.toLowerCase().replace(/[()₂*]/g, "").trim().replace(/\s+/g, "-");
const OBJ = new Map(OBJECTS.map(o => [o.name.toLowerCase(), o]));
const HOPF = { up: "up", down: "down", electron: "electron", proton: "proton", neutron: "neutron", hydrogen: "hydrogen", helium: "helium", "water (h₂o)": "water-h2o" };
const RGB = { particle: [255, 214, 102], composite: [255, 150, 120], atomic: [120, 220, 255], micro: [150, 235, 160], macro: [255, 255, 255], planet: [120, 170, 255], star: [255, 225, 150], galaxy: [215, 190, 255], largescale: [255, 255, 255] };

// ---- the lines: [from, to] on the chart, clipped to the triangle
const rhoEnds = (lg) => { const c = lg + K43, top = (BH - c) / 2, bot = (CO - c) / 4; return [[top, top + BH], [bot, -bot + CO]]; };   // from the black hole line down to the Compton line
function lineOf(id, front) {
  if (id === "bh") return { a: APEX, b: [RU, RU + BH], rgb: [255, 140, 135] };
  if (id === "compton") return { a: APEX, b: [RU, -RU + CO], rgb: [235, 238, 245] };
  if (id === "edge") return { a: [RU, RU + BH], b: [RU, -RU + CO], rgb: [150, 160, 255] };
  if (id === "front") { const [a, b] = rhoEnds(front); if (a[0] > RU) { const c = front + K43; a[0] = Math.max(RU, b[0]); a[1] = 3 * a[0] + c; if (b[0] >= RU) return null; } return { a, b, rgb: [255, 255, 255], w: 1.6 }; }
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
  await loadStardust();
  await document.fonts.load('600 30px Inter').catch(() => {});
})();
const still = (slug) => { let im = PICS.get(slug); if (!im) { im = new Image(); const u = iconUrlForSize(slug, 256, 2); if (u) im.src = u; PICS.set(slug, im); } return im.complete && im.naturalWidth ? im : null; };
// the chart's objects that have pictures: as many as stand 3 powers of ten apart, the ones a video is likely to name first
let ALL = null; const FIRST = ["Human", "Earth", "Sun", "Milky Way", "Bacterium", "Jupiter", "Blue Supergiant", "Hydrogen", "Proton", "Galaxy Cluster", "DNA", "Red Blood Cell", "Moon", "Saturn", "Stellar Nursery", "Red Supergiant", "Carbon", "Iron", "Mars", "Neptune", "COVID Virus", "Amoeba", "Great Pyramid", "White Dwarf", "PSR J0030+0451", "Sgr A*", "Dwarf Galaxy", "Andromeda (M31)", "Pluto", "Ant"];
const KIND = (o) => o.name.endsWith("*") || /Heat Death|Singularity|Hubble Sphere|Observable/.test(o.name) ? "end" : ["Hydrogen", "Helium"].includes(o.name) ? "atom1" : ["Carbon", "Oxygen", "Iron", "Gold", "Uranium"].includes(o.name) ? "element" : o.cat === "atomic" ? "molecule" : ["Blue Supergiant", "R136a1", "Red Supergiant", "Stellar Nursery", "Wolf-Rayet"].includes(o.name) ? "star1" : o.cat === "galaxy" ? "galaxy" : o.name === "Human" ? "human" : o.cat;
function spread() { const L = [], rank = (o) => { const i = FIRST.indexOf(o.name); return i < 0 ? 50 + (o.z ?? 5) : i; }; for (const ob of [...OBJECTS].sort((a, b) => rank(a) - rank(b))) { if (!iconUrlForSize(slugOf(ob), 256, 2) || ob.logM > ob.logR + BH + 0.5 || ob.logM < CO - ob.logR - 0.5) continue; L.push({ ob, kind: KIND(ob), near: L.map((q, i) => [i, Math.hypot(q.ob.logR - ob.logR, q.ob.logM - ob.logM)]).filter(e => e[1] < 9) }); } return L; }   // near: those that come before it, and how far off
// when each thing that can be seen goes out: [name, s, log r, log m, how strong its ring] (for the sound of it)
export const goneTimes = () => (FIG?.list ?? []).filter(q => q.end && q.S * 1508 / 140 >= 12).map(q => [q.name, +q.end.t.toFixed(2), q.r, q.m, q.end.h, +q.S.toFixed(1)]);
if (typeof window !== "undefined") window.__goneTimes = goneTimes;
let FIG = null, SPLIT = null, MOM = null; export const pending = () => [...PICS.values()].filter(im => im.src && !im.complete).length + (FIG ? FIG.pending() : 0) + (SPLIT ? SPLIT.pending() : 0) + (MOM ? MOM.pending() : 0);

// The ground is four sheets, one to an ink (the author, 2026-12-21: "I want the background itself to be in a ripple,
// and then … separate those in 3 different layers at different heights, and each of them is a separate channel on the
// CMYK. The K, of course, being the furthest down … and then we merge them again"). Each sheet shows its share of the
// chart's colours as light: K the grey that is in all three, cyan, magenta and yellow the rest, half each of the two
// colours of light an ink lets through; lying together they add up to the chart exactly.
const GROUND = {
  vertex: `varying vec3 vW; uniform float uAmp[${OCT}], uPh[${OCT}], uLift, uDist, uRip, uBK; uniform vec2 uC; uniform sampler2D uBump; uniform vec3 uBox;
    void main() { vec2 q = position.xy; q *= uDist * (6.0 + 240.0 * dot(q, q)); float x = uC.x + q.x, m = uC.y + q.y, y = 0.0;
      for (int i = 0; i < ${OCT}; i++) { float a = float(i) * 2.4; y += uAmp[i] * sin(6.2831853 * (x * cos(a) + m * sin(a)) / exp2(float(i) - 8.0) + uPh[i]); }
      vec2 bq = (vec2(x, m) - uBox.xy) / (2.0 * uBox.z) + 0.5; float bh = uBK == 0.0 || min(min(bq.x, bq.y), min(1.0 - bq.x, 1.0 - bq.y)) < 0.0 ? 0.0 : texture2D(uBump, bq).r * uBK; vW = vec3(x, y * uRip + uLift + bh, -m); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragment: `varying vec3 vW; uniform sampler2D uBump; uniform vec3 uBox; uniform float uBK, uAhead, uG1, uG2; uniform float uBare, uGround, uGrid, uWake, uFront, uSoft, uSep, uPre, uT, uHeat, uFog, uRip, uDist, uAmp[${OCT}], uPh[${OCT}]; uniform int uChan, uNL; uniform sampler2D uBg; uniform vec3 uHot, uKey; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
    ${NOISE}
    float ln(float x, float w) { float f = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(0.0, w * fwidth(x) + 0.0006, f); }
    void main() { float r = vW.x, m = -vW.z;
      float e = uSoft, inside = smoothstep(-e, e, r + ${BH} - m) * smoothstep(-e, e, m + r - (${CO})) * smoothstep(-e, e, ${RU} - r); float tri = inside; inside = max(inside, uBare);
      if (uPre > 0.5) { if (inside < 0.5) discard; gl_FragColor = vec4(0.0); return; }
      vec2 px = vec2((r - (${TILE.rMin})) * ${TILE.sx} - ${TILE.c0 * TILE.px}.0, (${TILE.mMax} - m) * ${TILE.sy} - ${TILE.r0 * TILE.px}.0);
      vec3 c = pow(texture2D(uBg, vec2(px.x / ${TILE.nc * TILE.px}.0, 1.0 - px.y / ${TILE.nr * TILE.px}.0)).rgb, vec3(2.2)) * uGround;
      // the slope of the waves here, and so how the light falls on them
      vec2 gr = vec2(0.0); for (int i = 0; i < ${OCT}; i++) { if (uAmp[i] == 0.0) continue; float a = float(i) * 2.4, k = 6.2831853 / exp2(float(i) - 8.0); vec2 d = vec2(cos(a), sin(a)); gr += d * uAmp[i] * k * cos(k * dot(vec2(r, m), d) + uPh[i]); }
      gr *= uRip; { vec2 bq = (vec2(r, m) - uBox.xy) / (2.0 * uBox.z) + 0.5; if (uBK > 0.0 && min(min(bq.x, bq.y), min(1.0 - bq.x, 1.0 - bq.y)) > 0.0) gr += texture2D(uBump, bq).gb * uBK; }
      vec3 n = normalize(vec3(-gr.x, 1.0, gr.y)), V = cameraPosition - vW; float vd = length(V); V /= vd;
      float dif = max(dot(n, uKey), 0.0) / uKey.y, fre = pow(max(0.0, 1.0 - max(dot(n, V), 0.0)), 4.0), sp = pow(max(dot(n, normalize(uKey + V)), 0.0), 90.0);
      float behind = smoothstep(-e, e, m - 3.0 * r - ${K43} - uFront);   // denser than the universe is now: already made
      float g = max(ln(r, 1.1), ln(m, 1.1)) * 0.6 + max(ln(r * 0.1, 1.3), ln(m * 0.1, 1.3)) + 0.55 * uG1 * max(ln(r * 5.0, 1.0), ln(m * 5.0, 1.0)) + 0.55 * uG2 * max(ln(r * 2.0, 1.0), ln(m * 2.0, 1.0)), lit = mix(uAhead, 1.0, behind);   // ahead of the front: the chart to come, dim
      vec3 L = c * lit * (0.3 + 0.7 * dif * dif) + vec3(0.28, 0.36, 0.85) * g * (0.09 + 0.10 * max(uG1, uG2)) * uGrid * lit;
      L += lit * uGround * (0.10 * sp * vec3(0.8, 0.85, 1.0) + 0.05 * fre * vec3(0.5, 0.45, 1.0));
      // the heat of the moment, in the ground itself: it glows, in veins that fold slowly
      if (uHeat > 0.001) { vec3 q = vec3(r, m, 0.0) / uDist * 2.2; float w = fbm(q + vec3(0.0, 0.0, 0.11 * uT)), f = fbm(q * 1.7 + 2.5 * w + vec3(0.0, 0.0, 0.07 * uT)), ve = pow(max(0.0, 1.0 - abs(2.0 * f - 1.0)), 7.0);
        L += uGround * uHeat * (0.6 + 0.4 * dif) * (uHot * (0.012 + 0.22 * ve * w) + vec3(0.30, 0.04, 0.34) * 0.16 * w * w); }
      // the edge of the moment's density: white, brightest where it is now
      { float d = (m - 3.0 * r - ${K43} - uFront) / 3.1623, b = d / min(min(0.13 * uDist, 5.0), 0.3 + 0.13 * max(93.1 - uFront, 0.0) / 3.1623); L += uWake * tri * behind * vec3(0.95) * exp(-max(b, 0.0) * 1.6); }
      // the light at the singularity, as white as that edge (the author, 2026-12-28), down the triangle from its corner
      { float gd = length(vec2(r, m) - vec2(-32.79, -4.66)); L += tri * smoothstep(0.05, 0.6, uGround) * (vec3(1.05) * exp(-gd / (0.45 + 0.036 * uDist)) + vec3(0.62, 0.38, 0.15) * exp(-gd / (0.8 + 0.042 * uDist)) + vec3(0.20, 0.05, 0.10) * exp(-gd / 9.0)); }
      // what sits on it shines on it, and keeps the light off right under itself
      vec3 al = c * 2.2 + 0.05; for (int i = 0; i < ${NL}; i++) { if (i >= uNL) break; vec3 d = uLP[i].xyz - vW; float r0 = uLP[i].w, d2 = dot(d, d), k = r0 * r0 / (d2 + 0.35 * r0 * r0); if (k < 0.004) continue; L *= 1.0 - 0.75 * exp(-dot(d.xz, d.xz) / (0.10 * r0 * r0)); d /= sqrt(d2);
        L += uLC[i] * k * (al * max(dot(n, d), 0.0) + 0.5 * pow(max(dot(n, normalize(d + V)), 0.0), 40.0)); }
      if (uBare > 0.001) { vec2 f1 = fwidth(vec2(r, m)), a = abs(fract(vec2(r, m) + 0.5) - 0.5), b = abs(fract(vec2(r, m) * 0.2 + 0.5) - 0.5) * 5.0; vec2 k1 = (1.0 - smoothstep(0.35 * f1, 1.35 * f1, a)) * smoothstep(0.28, 0.08, max(f1.x, f1.y)), k5 = (1.0 - smoothstep(0.6 * f1, 1.7 * f1, b)) * smoothstep(1.4, 0.4, max(f1.x, f1.y));
        float w = max(0.16 * max(k1.x, k1.y), 0.8 * max(k5.x, k5.y)); L = mix(L, vec3(w) * (0.55 + 0.45 * dif * dif) + vec3(0.10) * sp, uBare); }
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
export function pathOf(keys) { const k = keys.filter((p, i) => i === 0 || p.t > keys[i - 1].t + 1e-3), n = k.length, dim = k[0].v.length, M = k.map(() => new Array(dim).fill(0));
  for (let c = 0; c < dim; c++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((k[i + 1].v[c] - k[i].v[c]) / (k[i + 1].t - k[i].t));
    if (n > 1) { M[0][c] = d[0]; M[n - 1][c] = d[n - 2]; } for (let i = 1; i < n - 1; i++) M[i][c] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); }
  return (T) => { if (T <= k[0].t) return k[0].v; if (T >= k[n - 1].t) return k[n - 1].v; let i = 0; while (k[i + 1].t < T) i++;
    const h = k[i + 1].t - k[i].t, u = (T - k[i].t) / h, u2 = u * u, u3 = u2 * u;
    return k[i].v.map((p, c) => (2 * u3 - 3 * u2 + 1) * p + (u3 - 2 * u2 + u) * h * M[i][c] + (-2 * u3 + 3 * u2) * k[i + 1].v[c] + (u3 - u2) * h * M[i + 1][c]); }; }
// a number set by cues of one key, each easing from the value before over its `dur`
const track = (cues, key, d0, dur0 = 1.5) => { const L = cues.filter(c => c[key] != null).sort((a, b) => a.time - b.time);
  return (t) => { let v = d0; for (const c of L) { if (c.time > t) break; v = lerp(v, +c[key], ease((t - c.time) / (c.dur ?? dur0))); } return v; }; };

const SEG = 520, RS = 6, NB = 4600;
export function createChart3D() {
  const cv = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: cv, alpha: false, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setClearColor(0x000000, 1); R.autoClear = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.001, 4000), lens = makeLens(R), sky = skyMesh(), parts = makeParticles(NB); scene.add(sky.o, ...parts.meshes); const bumps = makeBumps(), dust = makeStardust(scene, parts.u.uFog);
  const bgTex = new THREE.CanvasTexture(BG); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false;
  const sheetGeo = new THREE.PlaneGeometry(1, 1, 420, 420), KEY = parts.u.uKey.value;
  const LP = Array.from({ length: NL }, () => new THREE.Vector4()), LC = Array.from({ length: NL }, () => new THREE.Vector3()), SHARED = { uBare: { value: 0 }, uGround: { value: 0 }, uGrid: { value: 0 }, uWake: { value: 0 }, uFront: { value: -40 }, uSoft: { value: 0.05 }, uSep: { value: 0 }, uBg: { value: bgTex }, uDist: { value: 1 }, uRip: { value: 1 }, uC: { value: new THREE.Vector2() }, uBump: { value: bumps.tex }, uBox: { value: new THREE.Vector3(0, 0, 1) }, uAhead: { value: 0.16 }, uG1: { value: 0 }, uG2: { value: 0 },
    uT: { value: 0 }, uHeat: { value: 0 }, uHot: { value: new THREE.Vector3() }, uFog: { value: 1 }, uKey: { value: KEY }, uLP: { value: LP }, uLC: { value: LC }, uNL: { value: 0 } };
  // Each sheet is drawn twice: its shape into an empty depth buffer, then its light where it is the nearest part of
  // itself (a wave hides what is behind it). Last, the shape of the sheet the objects stand on (magenta's), for them.
  const wipe = () => { R.state.buffers.depth.setMask(true); R.clearDepth(); };
  const sheet = (own, order, pre) => { const o = new THREE.Mesh(sheetGeo, new THREE.ShaderMaterial({ vertexShader: GROUND.vertex, fragmentShader: GROUND.fragment, uniforms: { ...SHARED, ...own, uPre: { value: pre ? 1 : 0 } }, transparent: true, colorWrite: !pre, depthWrite: pre, depthTest: true,
      depthFunc: THREE.LessEqualDepth, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    if (pre) o.onBeforeRender = wipe; o.renderOrder = order; o.frustumCulled = false; scene.add(o); return o; };
  const SHEETS = [0, 1, 2, 3].map((k) => { const u = { uChan: { value: k }, uAmp: { value: new Float32Array(OCT) }, uPh: { value: new Float32Array(OCT) }, uLift: { value: 0 }, uBK: { value: 0 } }; return { u, meshes: [sheet(u, -20 - 2 * k, true), sheet(u, -19 - 2 * k, false)] }; });   // (the lowest sheet is drawn first)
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
  let SF = null, SFC = null, P = null, PROJ = null;   // what the cues say, read once; where the chart's places are on the frame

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
    const sw = all.find(c => c.sweep3), F0 = track(all, "front3", 93.7, 4), SW = sw && { t0: sw.time, t1: sw.time + sw.sweep3.at(-1)[0], at: pathOf(sw.sweep3.map(([d, v]) => ({ t: sw.time + d, v: [v] }))) };   // sweep3: [[s after the cue, density] …]: the density line goes back to the start and runs out again
    return { cam: pathOf(keys), lines, objs, clumps, sweep: SW, front: (t) => SW && t >= SW.t0 && t <= SW.t1 ? SW.at(t)[0] : F0(t), bare: track(all, "bare3", 0), fars: all.filter(c => c.far3), fig: FIG = makeFigures(scene, all, OBJECTS, parts.u.uFog), ground: track(all, "ground3", 0), grid: track(all, "grid3", 0), wake: track(all, "wake3", 0), open: openTracks(all), ripple: track(all, "ripple3", 1),
      layers: track(all, "layers3", 0, 2), space: all.filter(c => c.space3).sort((a, b) => a.time - b.time), rho: track(all, "rho3", 0, 0.8), soup: all.filter(c => c.soup3).sort((a, b) => a.time - b.time), lens: track(all, "lens3", 0.55, 2), dot: track(all, "dot3", 0, 0.8), white: track(all, "white3", 0, 1.2),
      fine: track(all, "fine3", 1, 3), liftK: track(all, "lift3", 1, 3), ahead: track(all, "ahead3", -1, 2), own: track(all, "own3", -1, 2), has: tracks(all, "all3"), paths: all.filter(c => c.path3), sing: all.filter(c => c.sing3), glass: makeDroplets(all), port: makeAtomsPort(all), paper: makePaper(all), after: makeAfter(all), split: SPLIT = makeSplit(all), moment: MOM = makeMoment(all), booms: all.filter(c => c.boom3), chips: all.filter(c => c.chips3), wakeKeys: 0, skOff: all.find(c => c.starsOff3)?.time ?? 1e9, th: makeTheater(all), icons: readIcons(all), hud: tracks(all, "hud3"), fs: makeFieldSim(all), rails: makeRails(all), axes: makeAxes(all), cloud: makeGas(scene, all), dust: tracks(all, "dust3"), gas: tracks(all, "gas3"), pre: tracks(all, "pre3"), ages: all.find(c => c.ages3), drops: all.filter(c => c.drop3).sort((a, b) => a.time - b.time),
      hl: all.filter(c => "hl3" in c).sort((a, b) => a.time - b.time), labels: all.filter(c => c.label3).sort((a, b) => a.time - b.time) };
  }

  return { draw(ctx, w, h, t, env) {
    if (!P) P = read(env.cues);
    const HH = VW * h / w, TALL = h > w, TX = TALL ? 1.65 : 1;
    if (cv.width !== w || cv.height !== h) R.setSize(w, h, false); lens.size(w, h);
    const fsOn = P.fs ? P.fs.on(t) : 0, SPL = P.split, whole = !!SPL || fsOn < 0.999; if (whole) { drawChart(ctx, w, h, t, HH, TALL, TX); P.port?.draw(ctx, { R, lens, cam, cv, w, h, t, HH, proj: PROJ?.proj }); }   // (split: the chart is always there, under the upper half)
    PROJ = whole ? PROJ : null; let N = null; if (fsOn > 0.001) N = drawFields(ctx, w, h, t, HH, TX, fsOn);
    const front = P.front(t), rail = P.rails ? P.rails.on(t) : 0; if (rail > 0.004) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(w / VW, w / VW); P.rails.draw(ctx, { t, HH, front, pins: N?.pins, proj: PROJ?.proj, lab: clouds }); drawHud(ctx, P.hud, { t, front, proj: () => [0, 0, 9], dist: 1, crest: PROJ?.crest ?? null, row: P.sweep && t > P.sweep.t0 ? 1 : rail }); ctx.restore(); }
    if (SPL) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(w / VW, w / VW); SPL.drawCmb(ctx, t, SPL.cmb(t), HH, PROJ?.proj); if (P.hud.any && P.hud.at("on", t) > 0.01) drawHud(ctx, P.hud, { t, front, proj: () => [0, 0, 9], dist: 1, crest: null, row: SPL.row(t) }); ctx.restore(); }
    if (P.glass) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(w / VW, w / VW); P.glass.draw(ctx, { t, HH }); ctx.restore(); }   // last: it is on the screen, over everything but the words
    if (P.after) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.scale(w / VW, w / VW); P.after.draw(ctx, { t, HH, front: P.front(t) }); ctx.restore(); }
    return true;
  } };

  // ---- the fields and the ball pit (narr-fieldsim.js), over the chart by `a`
  function drawFields(ctx, w, h, t, HH, TX, a) {
    cam.aspect = w / h; cam.fov = h > w ? 46 : 42; if (h > w) cam.setViewOffset(w, h, 0, (P.split ? 0.18 : 0.05) * h, w, h); else if (WIDE) cam.setViewOffset(w, h, 0, 0.07 * h, w, h); else cam.clearViewOffset(); const front = P.front(t);
    const N = P.fs.draw({ R, lens, cam, w, h, HH, t }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (P.split) P.split.lay(ctx, cv, w, h, a); else { ctx.globalAlpha = a; ctx.drawImage(cv, 0, 0, w, h); ctx.globalAlpha = 1; } ctx.scale(w / VW, w / VW);
    const text = (s, x, y, rgb, px, al) => { if (al < 0.02) return; px *= TX; ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = px * 0.24; ctx.strokeStyle = `rgba(0,0,0,${0.8 * al})`; ctx.strokeText(s, x, y); ctx.fillStyle = `rgba(${rgb},${al})`; ctx.fillText(s, x, y); };
    for (const q of N) { const al = q.a * a, R1 = Math.max(q.px * 0.72, 22) * (1 + 1.6 * (1 - ease(q.age / 0.7))), up = q.side !== "down", y = up ? q.y - R1 - 18 - (q.sub ? 30 : 0) : q.y + R1 + 40; ctx.strokeStyle = `rgba(255,236,180,${al * 0.9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, R1, 0, TAU); ctx.stroke(); text(q.txt, q.x, y, "255,214,102", 23, al); if (q.sub) text(q.sub, q.x, y + 30, "225,230,242", 13.5, al); }
    if (!P.split && P.hud.any && P.hud.at("on", t) > 0.01 && !(P.rails?.on(t) > 0.004)) drawHud(ctx, P.hud, { t, front, proj: () => [0, 0, 9], dist: 1, crest: null });
    ctx.restore(); return N; }

  function drawChart(ctx, w, h, t, HH, TALL, TX) {
    // ---- the camera
    const [cr, cm, cld, yaw, pitch] = P.cam(t), dist = Math.exp(cld), ps = pitch * RAD, ys = yaw * RAD, f = [Math.sin(ys), 0, -Math.cos(ys)];
    cam.aspect = w / h; cam.fov = h > w ? 46 : 42; if (h > w) cam.setViewOffset(w, h, 0, (P.split ? lerp(0.05, -0.20, P.split.k(t)) : 0.05) * h, w, h); else if (WIDE) cam.setViewOffset(w, h, 0, 0.07 * h, w, h); else cam.clearViewOffset(); cam.near = dist * 0.02; cam.far = dist * 40 + 400; cam.updateProjectionMatrix();
    cam.position.set(cr - f[0] * dist * Math.cos(ps), dist * Math.sin(ps), -cm - f[2] * dist * Math.cos(ps));
    cam.up.set(f[0] * 0.02, 1, f[2] * 0.02).normalize(); cam.lookAt(cr, 0, -cm); cam.updateMatrixWorld();
    const proj = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) * VW / 2, (1 - V.y) * HH / 2, V.z]; };
    PROJ = { proj: (() => { const M = cam.matrixWorldInverse.clone(), Q = cam.projectionMatrix.clone(), U = new THREE.Vector3(); return (x, y, z) => { U.set(x, y, z).applyMatrix4(M).applyMatrix4(Q); return [(U.x + 1) * VW / 2, (1 - U.y) * HH / 2, U.z]; }; })() };
    const front = P.front(t), rip = P.ripple(t), sep = P.layers(t);
    // the four sheets, top to bottom: cyan, magenta, yellow, black; apart, each ripples on its own
    const fine = P.fine(t), LIFT = (k) => (1.5 - k) * 0.15 * dist * sep * P.liftK(t), own = P.own(t) < 0 ? sep : P.own(t), OK = [0, 1, 2, 3].map(k => octaves(t + k * own * 0.6, dist * fine, k * 2.1 * own, 1 + 0.35 * own * (1.5 - k))), O1 = OK[1];
    const heat = heatOf(front), hk = heat.h * (1 - P.white(t)), fog = Math.max(6.5 * dist, 5), S = SHARED, apart = sep > 0.002;
    S.uBare.value = P.bare(t); S.uGround.value = P.ground(t); S.uGrid.value = P.grid(t); S.uWake.value = P.wake(t); S.uFront.value = front; S.uSoft.value = 0.004 * dist; S.uSep.value = sep; S.uDist.value = dist; S.uRip.value = rip; S.uC.value.set(cr, cm); S.uT.value = t; S.uHeat.value = hk; S.uHot.value.set(...heat.rgb); S.uFog.value = fog; S.uG1.value = clamp((8 - dist) / 2); S.uG2.value = clamp((30 - dist) / 8) * (1 - S.uG1.value); { const ah = P.ahead(t); S.uAhead.value = ah < 0 ? lerp(0.16, 0.85, P.wake(t)) : ah; }
    SHEETS.forEach(({ u, meshes }, k) => { u.uAmp.value.set(OK[k].A); u.uPh.value.set(OK[k].P); u.uLift.value = LIFT(k); u.uChan.value = apart ? k : 4; meshes.forEach(o => { o.visible = apart || k === 1; }); });
    sky.u.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); sky.u.uT.value = t; sky.u.uHeat.value = hk * P.ground(t); sky.u.uHot.value.set(...heat.rgb); sky.u.uOff.value.set(yaw * 0, 0); sky.u.uOn.value = Math.max(P.ground(t), 0);
    parts.u.uT.value = t; parts.u.uFog.value = fog; parts.u.uHeat.value = hk; parts.u.uHot.value.set(...heat.rgb); parts.su.uPx.value = h / (2 * Math.tan(cam.fov * RAD / 2)); parts.su.uFoc.value = dist;
    let nl = 0; const shine = (x, y, z, r0, rgb, k) => { if (nl >= NL || k < 0.01) return; LP[nl].set(x, y, z, r0); LC[nl].set(rgb[0] * k, rgb[1] * k, rgb[2] * k); nl++; };

    // ---- the theater: who is where, the icons over their true places, and what both do to the sheet
    const ICONS = iconsAt(P.icons, t); for (const ic of ICONS) { const zv = -V.set(ic.r, 0, -ic.m).applyMatrix4(cam.matrixWorldInverse).z; ic.zv = zv; ic.wide = Math.max(0, ic.px * 2 * zv * Math.tan(cam.fov * RAD / 2) / HH); }
    const TH = P.th.plan(t, front, (x, m, r) => { const q = proj(x, 0, -m); return q[2] < 1 && q[2] > -1 && q[0] > -90 && q[0] < 810 && q[1] > -60 && q[1] < HH + 60; }, ICONS);
    bumps.begin(cr + 0.35 * dist * f[0], cm - 0.35 * dist * f[2], 1.5 * dist); if (TH) P.th.dents(TH, bumps);
    for (const ic of ICONS) { if (ic.zv < 0) continue; const D = ic.wide / 0.055; if (ic.kind !== "top" && ic.a > 0.05) bumps.dent(ic.r, ic.m, 0.6 * ic.wide, 0.2 * ic.wide * ic.a * clamp(ic.age)); if (ic.age < 4.5 && ic.kind !== "top" && dist < 60) { const R1 = 0.42 * D * ic.age, w = 0.10 * D, A = 0.016 * D * Math.exp(-ic.age * 0.75) * clamp(ic.age / 0.15); bumps.wave((d) => { const q = (d - R1) / w; return Math.abs(q) > 3 ? 0 : A * Math.cos(2.6 * q) * Math.exp(-q * q); }, ic.r, ic.m); } }
    { let q = null, t0 = 0, k = 0, tall = 0; for (const c of P.drops) { if (c.time > t) break; if (!q || c.drop3.r != null) { t0 = c.time; } const u = ease((t - c.time) / (c.drop3.dur ?? 1.2)); k = lerp(k, c.drop3.k ?? k, u); tall = lerp(tall, c.drop3.tall ?? tall, u); q = { ...q, ...c.drop3 }; }
      if (q && (k > 0.005 || tall > 0.005)) { const s = Math.max(q.size, 0.11 * dist), a = t - t0;   // (from afar the rings are as wide as can be seen; closing in, they keep their size)
        bumps.wave((d) => { const x = d / s, edge = clamp((a * 1.5 + 0.2 - x) / 0.6); return s * (k * 0.12 * edge * Math.cos(TAU * (x - 0.95 * a)) * Math.exp(-x / 2.4) + tall * (0.62 * Math.exp(-x * x * 11) - 0.13 * Math.exp(-((x - 0.62) ** 2) * 14))); }, q.r, q.m); } }
    for (const c of P.booms) { const a = t - c.time; if (a < 0 || a > 5) continue; const D = dist, R1 = 0.3 * D * a, w = 0.05 * D, A = (c.boom3.k ?? 1) * 0.03 * D * Math.exp(-a * 0.9) * clamp(a / 0.1); bumps.wave((d) => { const q = (d - R1) / w; return Math.abs(q) > 3 ? 0 : A * Math.cos(2.6 * q) * Math.exp(-q * q); }, c.boom3.r, c.boom3.m); }
    if (P.fig && P.fig.on(t) > 0.004) P.fig.waves(t, dist, stardust(), bumps);
    for (const c of P.fars) { const q = c.far3, a = t - c.time; if (a < 0 || a > (q.until ?? 9)) continue; const R1 = q.v * a, w = q.w ?? 5, A = (q.k ?? 1) * clamp(a / 0.5) * Math.exp(-Math.max(0, a - (q.hold ?? 4)) * 0.6); bumps.wave((d) => { const u = (d - R1) / w; return Math.abs(u) > 4 ? 0 : A * Math.cos(2.4 * u) * Math.exp(-u * u * 0.45); }, q.r, q.m); }
    const SK = P.cloud?.stars, SKOFF = P.sweep?.t0 ?? P.skOff, WELL = SK ? SK.list.map(s => ease((t - s.t + 1.5) / 1.9) * clamp((60 - dist) / 30) * (SKOFF < 1e8 ? 1 - ease((t - SKOFF) / 0.7) : 1)) : []; if (SK) SK.list.forEach((s, i) => { if (WELL[i] > 0.01) bumps.dent(s.r, s.m, (i ? 0.3 : 0.7), (i ? 0.045 : 0.2) * WELL[i]); });   // (shallow: "dont make the spacetime holes too deep")
    bumps.end(); { const b = bumps.box(); S.uBox.value.set(...b); SHEETS.forEach(({ u }, k) => { u.uBK.value = !bumps.on ? 0 : lerp(1, k ? 0.12 : 1, clamp(sep / 0.15)); }); }
    const LIFTB = (k, x, m) => bumps.on ? bumps.at(x, m) * lerp(1, k ? 0.12 : 1, clamp(sep / 0.15)) : 0, sitY = (x, m) => rip * field(O1, x, m) + LIFT(1) + LIFTB(1, x, m);

    // ---- the lines
    let nt = 0; const rad = 0.0021 * dist;
    for (const [id, st] of P.lines) { const Ln = lineOf(id, front); if (!Ln) continue; const grow = st.filter(s => s.t <= t).at(-1)?.grow;   // (grow: only as far as the moment's line has come)
      let amt = 0, dim = 1, o = {}; for (const s of st) { if (s.t > t) break; dim = lerp(dim, s.dim ?? 1, ease((t - s.t) / s.dur)); amt = lerp(amt, s.to, ease((t - s.t) / s.dur)); o = s; }
      if (grow) { const e = rhoEnds(front)[id === "bh" ? 0 : 1]; amt = Math.min(amt, Math.max(0, (e[0] - Ln.a[0]) / (Ln.b[0] - Ln.a[0]))); }
      if (P.sweep && (id === "bh" || id === "compton") && t > P.sweep.t0) { const e = rhoEnds(front)[id === "bh" ? 0 : 1], full = (Ln.b[0] - Ln.a[0]), k = Math.max(0, (e[0] - Ln.a[0]) / full); amt = Math.min(amt, lerp(k, 1, ease((t - P.sweep.t1) / 0.8)) + (1 - ease((t - P.sweep.t0) / 0.3))); }   // (the two limits grow with it)
      const dx = Ln.b[0] - Ln.a[0], dm = Ln.b[1] - Ln.a[1], len = Math.hypot(dx, dm), ux = dx / (len || 1), um = dm / (len || 1), rgb = o.rgb || Ln.rgb, wd = (o.w ?? Ln.w ?? 1) * rad;
      // the stretch near the camera, finely; the rest of the line in the same samples, coarser
      const sC = clamp((cr - Ln.a[0]) * ux + (cm - Ln.a[1]) * um, 0, len), s1 = len * amt, c0 = Math.min(sC, s1), REACH = 14 * dist;
      for (let k = 0; k < 3; k++) { const T = tube(nt++); T.visible = amt > 0.002 && len > 0.01; if (!T.visible) continue;
        const pos = T.geometry.attributes.position.array, lift = LIFT(k);
        for (let i = 0; i <= SEG; i++) { const v = 2 * i / SEG - 1, s = clamp(c0 + Math.sign(v) * REACH * Math.abs(v) ** 2.6, 0, s1), x = Ln.a[0] + ux * s, m = Ln.a[1] + um * s, y = rad + lift + rip * field(OK[k], x, m) + LIFTB(k, x, m);
          for (let j = 0; j < RS; j++) { const a = TAU * j / RS, c = Math.cos(a) * wd, sn = Math.sin(a) * wd, p = (i * RS + j) * 3; pos[p] = x - um * c; pos[p + 1] = y + sn; pos[p + 2] = -m - ux * c; } }
        T.geometry.attributes.position.needsUpdate = true;
        const b = lerp(0.65, 1.1, sep) * dim, q = LIN(rgb); T.material.uniforms.uRgb.value.setRGB(q[0] * LAYER[k][0] * b, q[1] * LAYER[k][1] * b, q[2] * LAYER[k][2] * b); } }
    for (let k = nt; k < TUBES.length; k++) TUBES[k].visible = false;

    // ---- the catalogue's own dots, and the gas between the stars
    dust.draw({ gate: P.moment ? front : null, t, h, dist, fov: cam.fov * RAD, big: P.dust.any ? P.dust.at("big", t, 1) : 1, born: P.dust.any ? P.dust.at("born", t, 1) : 1, K: ["stars", "worlds", "rest"].map(k => P.dust.any ? P.dust.at(k, t) : 0), W: Object.fromEntries(Object.keys(WAYS).map(k => [k, P.gas.any ? P.gas.at(k, t) : 0])) });
    if (P.cloud) P.cloud.draw({ t, h, fov: cam.fov * RAD, fog: 2.7 * dist + 3 * (SK.k), map: [...SK.C, SK.k], clip: clamp((t - SK.t0) / 1.2), well: [SK.list[0].r, SK.list[0].m, 0.7, 0.2 * WELL[0]] });
    // ---- the clumps: loose in the air over the line, then gathered n by n up there, each group falling to its place
    parts.begin();
    if (SK) SK.list.forEach((s, i) => { const age = t - s.t; if (age < 0) return; const f = Math.exp(-age * 3.2) * clamp(age / 0.06), on = clamp(age / 0.15) * clamp((90 - dist) / 40) * (SKOFF < 1e8 ? 1 - ease((t - SKOFF) / 0.7) : 1); parts.spark(s.r, sitY(s.r, s.m) + 0.006 * dist, -s.m, dist * ((i ? 0.0095 : 0.03) + 0.035 * f), s.rgb, on * (SK.names ? 3.2 * f : 1.1 + 2.5 * f)); });   // (named ones stand there as the chart's own stars: only the flash)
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
        else if (kind === "star") { const lit = ease((ug - 0.42) / 0.3), c = rgbs[g % rgbs.length], big = a * size * lerp(0.4, 1.25 + 0.6 * hash(g, 35), lit); if (lit > 0.01 && a > 0.01) { parts.ball(...mid, big, c.map(v => v * (1 + 2.2 * lit)), 1, g + 300); parts.skin(...mid, big * (1.5 + 0.5 * flash), c, a * (0.9 * lit + 3 * flash), g); shine(...mid, size * 3, c, a * (c0.shine ?? 1) * (3 * lit + 6 * flash)); } }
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
    for (const [name, st] of P.objs) { let was = false, since = -99, a = 0, o = {}, sz = 0; for (const s of st) { if (s.t > t) break; const a0 = a; a = lerp(a, s.on ? 1 : 0, ease((t - s.t) / 0.7)); if (s.on && !was) since = s.t; was = s.on; if (s.on) { o = s; sz = a0 > 0.02 ? lerp(sz, s.size || 74, ease((t - s.t) / 2)) : s.size || 74; } } if (a < 0.02) continue;
      const ob = OBJ.get(name.toLowerCase()); if (!ob) continue;
      const bob = rip * field(O1, ob.logR, ob.logM) + LIFT(1) + (SK ? LIFTB(1, ob.logR, ob.logM) : 0), at = proj(ob.logR, bob, -ob.logM); if (at[2] > 1 || at[2] < -1) continue;
      const zv = -V.set(ob.logR, bob, -ob.logM).applyMatrix4(cam.matrixWorldInverse).z, px = sz * (TALL ? 1.7 : 1) * clamp(dist / zv, 0.35, 1.8) * (0.6 + 0.4 * a), wide = px * 2 * zv * Math.tan(cam.fov * RAD / 2) / HH, y3 = bob + wide * 0.45, [x, y] = proj(ob.logR, y3, -ob.logM);
      shown.push({ name, ob, since, a, x, y, px, dC: zv, wide, y3, above: o.above, hh: o.hh ?? 0.5, left: o.left, label: o.label ?? ob.name.replace(/ \(.*/, "") }); }
    shown.sort((p, q) => q.dC - p.dC);
    if (hopfR && shown.some(s => HOPF[s.name.toLowerCase()])) hopfR.resize(Math.min(768, Math.ceil(Math.max(...shown.map(s => s.px * w / VW)) / 64) * 64));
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
      const fs = P.fig && forgeOf(s.ob, slugOf(s.ob)); if (fs) { SF ||= createStarForge(); if (!SFC) SFC = document.createElement('canvas'); if (SF.render(fs, t, 512, { target: SFC, alpha: true, view: [-ys + 0.012 * (s.ob.logR - cr), 0.5 * ps] })) { const D = N * 0.86 / discFraction(fs) / 1.34; x.drawImage(SFC, (N - D) / 2, (N - D) / 2, D, D); drawn = true; gain = 1.5; } }
      if (!drawn) { const im = still(slugOf(s.ob)); if (im) { x.drawImage(im, 0, 0, N, N); drawn = true; } }
      if (!drawn) { const g = x.createRadialGradient(N * 0.38, N * 0.36, N * 0.04, N / 2, N / 2, N * 0.42); g.addColorStop(0, "#fff"); g.addColorStop(0.35, `rgb(${rgb})`); g.addColorStop(1, `rgba(${rgb.map(c => Math.round(c * 0.25))},1)`); x.fillStyle = g; x.beginPath(); x.arc(N / 2, N / 2, N * 0.4, 0, TAU); x.fill(); }
      k.tex.needsUpdate = true; k.o.visible = true; k.o.position.set(s.ob.logR, s.y3, -s.ob.logM); k.o.quaternion.copy(cam.quaternion); k.o.scale.setScalar(s.wide); if (P.fig) { if (fs) k.o.scale.setScalar(s.wide * 1.34); else if (isFlat(s.ob)) { k.o.rotation.set(-Math.PI / 2, 0, 0.05 * t, 'YXZ'); k.o.scale.setScalar(s.wide * 1.35); k.o.position.y = s.y3 - 0.3 * s.wide; } else k.o.rotation.set(-0.62 * ps, -ys, 0, 'YXZ'); } k.o.renderOrder = (P.fig ? 5.5 : 4) + i * 0.01; k.o.material.uniforms.uA.value = s.a; k.o.material.uniforms.uGain.value = gain;
      shine(s.ob.logR, s.y3, -s.ob.logM, s.wide * 0.7, LIN(rgb), s.a * (drawn && gain > 1.4 || s.ob.cat === "star" ? 2.4 : 0.5)); });

    if (TH) P.th.draw(TH, t, parts, sitY, (x, y, z, r0, rgb, k) => { if (nl < NL - 8) shine(x, y, z, r0, rgb, k); }, dist);
    { const q = P.drops.filter(c => c.time <= t).pop(), tl = P.drops.find(c => c.drop3.tall === 1); if (q && tl && t > tl.time) { const D0 = P.drops[0].drop3, a = t - tl.time, born = P.icons.get("top")?.[0].t ?? 1e9, k = ease(a / 0.5) * (1 - clamp((t - born) / 0.15)); if (k > 0.01) { const s = D0.size, y = rip * field(OK[0], D0.r, D0.m) + LIFT(0) + LIFTB(0, D0.r, D0.m) + s * (0.12 + 0.5 * Math.sin(Math.min(a, 1.4) / 1.4 * Math.PI * 0.6)), c = LIN([150, 235, 255]); parts.ball(D0.r, y, -D0.m, 0.26 * s * k, c, 0.7, 77); shine(D0.r, y, -D0.m, 0.5 * s, c, 2 * k); } } }   // the drop thrown up in the middle
    for (const ic of ICONS) { if (ic.zv < 0) continue; const top = ic.kind === "top" && P.drops[0], jump = top ? Math.exp(-ic.age * 1.1) * 0.8 * Math.abs(Math.cos(2.6 * ic.age)) : 0; ic.y3 = sitY(ic.r, ic.m) + (top ? LIFT(0) - LIFT(1) + LIFTB(0, ic.r, ic.m) - LIFTB(1, ic.r, ic.m) : 0) + ic.wide * (0.42 + jump); drawIcon(ic, t, parts, shine); [ic.x, ic.y] = proj(ic.r, ic.y3, -ic.m); }
    const FG = P.fig && P.fig.on(t) > 0.004 ? P.fig.draw({ t, cam, dist, pitch, yaw, pp: HH / (2 * Math.tan(cam.fov * RAD / 2)), sitY, proj, HH, gate: P.moment ? front : null, skip: new Set(shown.map(s => s.name.toLowerCase())), dust: stardust() }) : null; if (P.fig && !FG && P.fig.list) for (const q of P.fig.list) if (q.mesh) q.mesh.visible = q.shade.visible = false;
    if (FG) for (const e of FG) if (e.q.star && e.px > 16 && nl < NL - 4) shine(e.q.r, e.y0 + 0.5 * e.w, -e.q.m, e.w * 0.8, e.q.star.T > 7000 ? [0.5, 0.7, 1] : e.q.star.T > 4500 ? [1, 0.75, 0.35] : [1, 0.35, 0.15], 1.1 * e.A);
    parts.end(); S.uNL.value = nl;
    lens.draw(scene, cam, { t, focus: dist, dof: P.lens(t) * (0.35 + 0.65 * clamp(1.6 - Math.log10(dist))), bloom: 0.075 + 0.05 * hk, vig: 0.55 });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "copy"; ctx.drawImage(cv, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"; ctx.scale(w / VW, w / VW);
    const text = (txt, x, y, rgb = [255, 255, 255], px = 20, a = 1, align = "center") => { if (a < 0.02) return; px *= TX; ctx.font = `600 ${px}px Inter, sans-serif`; ctx.textAlign = align; ctx.lineJoin = "round"; ctx.lineWidth = px * 0.22;
      ctx.strokeStyle = `rgba(0,0,0,${0.7 * a})`; ctx.strokeText(txt, x, y); ctx.fillStyle = `rgba(${rgb.map(Math.round)},${a})`; ctx.fillText(txt, x, y); };
    // the singularity itself at the corner (src/planck-point.js), seen from where the camera is: `sing3: { k: 0..1, dur }` brings it in,
    // `sing3: { burst: s }` sends it out in a flash (the author, 2026-12-28)
    const sing = () => { if (P.sing.length) { let k = 0, bu = -1; for (const c of P.sing) if (c.time <= t) { if (c.sing3.burst) bu = (t - c.time) / c.sing3.burst; else k = lerp(k, c.sing3.k, ease((t - c.time) / (c.sing3.dur ?? 1))); } if (k > 0.01 && bu < 1 && (SING ??= planckPoint())) { const e = Math.max(0, bu), [x, y] = proj(APEX[0], sitY(...APEX), -APEX[1]), zv = -V.set(APEX[0], 0, -APEX[1]).applyMatrix4(cam.matrixWorldInverse).z, s = 0.8 * clamp(2.3 * HH / (2 * Math.tan(cam.fov * RAD / 2)) / zv, 21, 96) * (0.3 + 0.7 * k) * (1 + 0.025 * Math.sin(2.1 * t)) * (1 + 6 * e * (2 - e)); SING.draw(Math.min(1400, s * w / VW), t, { yaw: PLANCK_POINT.yaw + yaw * RAD });
      ctx.globalAlpha = k * (1 - e) ** 1.5; ctx.drawImage(SING.canvas, x - s / 2, y - s / 2, s, s); ctx.globalAlpha = 1; } } };
    if (P.fig && P.fig.on(t) > 0.004 || P.fig?.birth) P.fig.rings(ctx, t, proj, sitY, dist);
    if (FG) P.fig.names(t, text, proj, HH / (2 * Math.tan(cam.fov * RAD / 2)) / dist);
    // how long ago the first of its kind was made, under its name (cue ages3: { name: words }, from that cue on; the author,
    // 2026-12-23), until the whole chart is in view
    const ageK = P.ages && t > P.ages.time ? 1 - ease(P.has.any ? P.has.at("all", t) * 1.6 : 0) : 0, ageOf = (...n) => { if (ageK < 0.02) return null; for (const k of n) if (P.ages.ages3[k]) return P.ages.ages3[k]; return null; }, AGO = [176, 214, 255];
    // ---- the ways things turn into others: a line with a light running ahead of it
    for (const c of P.paths) for (const q of [c.path3].flat()) { const u = ease((t - c.time - (q.wait || 0)) / q.dur), out = q.until ? 1 - ease((t - c.time - q.until) / 0.8) : 1; if (u <= 0 || out <= 0) continue; const [A, B] = [q.from, q.to], bend = q.bend ?? 0.18, n = 40, at = (e) => { const k = 4 * e * (1 - e) * bend, r = lerp(A[0], B[0], e) - k * (B[1] - A[1]) , m = lerp(A[1], B[1], e) + k * (B[0] - A[0]); return proj(r, sitY(r, m), -m); }, col = q.rgb || "255,225,150";
      for (const [wd, al] of [[13, 0.16], [4, 0.85]]) { ctx.strokeStyle = `rgba(${col},${al * out})`; ctx.lineWidth = wd; ctx.lineCap = "round"; ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = at(u * i / n); ctx[i ? "lineTo" : "moveTo"](p[0], p[1]); } ctx.stroke(); }
      const h = at(u), hot = u < 1 ? 1 : Math.exp(-(t - c.time - (q.wait || 0) - q.dur) * 3), g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 34); g.addColorStop(0, `rgba(255,255,255,${hot * out})`); g.addColorStop(0.3, `rgba(${col},${0.7 * hot * out})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], 34, 0, TAU); ctx.fill(); }
    // ---- the chart's own objects, of the kinds that exist by now, as many as fit without touching
    if (P.has.any) { ALL ||= spread(); const pp = HH / (2 * Math.tan(cam.fov * RAD / 2)); const every = P.has.at("all", t), kinds = {}; for (const q of ALL) q.on = Math.max(kinds[q.kind] ??= P.has.at(q.kind, t), every);
      for (const q of ALL) { const ob = q.ob; let A = q.on; if (A > 0.01) { q.gap = 99; for (const [i, d] of q.near) q.gap = Math.min(q.gap, d + 9 * (1 - clamp(ALL[i].on * 5))); } if (A < 0.01 || shown.some(s => s.ob === ob) || ICONS.some(ic => Math.hypot(ic.r - ob.logR, ic.m - ob.logM) < 0.3)) continue; const im = still(slugOf(ob)); if (!im) continue; const [x, y, z] = proj(ob.logR, sitY(ob.logR, ob.logM), -ob.logM); if (z > 1 || x < -60 || x > 780 || y < -60 || y > HH + 60) continue; const zv = -V.set(ob.logR, 0, -ob.logM).applyMatrix4(cam.matrixWorldInverse).z, u = pp / zv, s = clamp(2.3 * u, 21, 96) * (1 - 0.45 * P.has.at("small", t)); A *= clamp((q.gap * u - 0.78 * s) / (0.25 * s)); for (const e of shown) A *= clamp((Math.hypot(e.x - x, e.y - y) - (e.px + s) * 0.42) / 14); if (A < 0.01) continue; ctx.globalAlpha = A; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.globalAlpha = 1; const la = A * clamp((q.gap * u - s - 34) / 26); if (la > 0.02) text(ob.name.replace(/ \(.*/, ""), x, y + s * 0.5 + 16, [225, 230, 242], 11.5, la); const ago = la > 0.02 && ageOf(ob.name.replace(/ \(.*/, "")); if (ago) text(ago, x, y + s * 0.5 + 38, AGO, 10.5, la * ageK); } }
    for (const c of P.booms) { const a = t - c.time; if (a < 0 || a > 4) continue; const BK = c.boom3.k ?? 1, [x, y] = proj(c.boom3.r, sitY(c.boom3.r, c.boom3.m), -c.boom3.m), k = Math.exp(-a * 2.4) * clamp(a / 0.08), R1 = 60 * BK + 620 * BK * (1 - Math.exp(-a * 1.3)), g = ctx.createRadialGradient(x, y, 0, x, y, R1); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.25, `rgba(255,236,190,${0.8 * k})`); g.addColorStop(1, "rgba(255,150,90,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 720, HH);
      ctx.lineCap = "round"; for (let i = 0; i < 160 * Math.sqrt(BK); i++) { const an = TAU * hash(i, 41), v = 0.3 + 0.7 * hash(i, 42), rr = 560 * BK * v * (1 - Math.exp(-a * 1.5)), al = clamp(1.4 - a / 1.6) * (0.4 + 0.6 * hash(i, 43)); if (al <= 0) continue; ctx.strokeStyle = `rgba(${["255,214,140", "150,215,255", "255,150,110", "190,255,190"][i % 4]},${al})`; ctx.lineWidth = 2 + 3 * hash(i, 44); ctx.beginPath(); ctx.moveTo(x + rr * Math.cos(an), y + rr * Math.sin(an) * 0.85); ctx.lineTo(x + (rr + 24 * v * Math.exp(-a)) * Math.cos(an), y + (rr + 24 * v * Math.exp(-a)) * Math.sin(an) * 0.85); ctx.stroke(); } }
    // ---- words round a place (what a star makes)
    for (const c of P.chips) { const q = c.chips3, out = 1 - ease((t - c.time - q.until) / 0.5); if (t < c.time || out <= 0) continue; const [x, y] = proj(q.at[0], 0, -q.at[1]); q.list.forEach((w0, i) => { const a = ease((t - c.time - i * q.each) / 0.35) * out, an = -Math.PI * (0.16 + 0.68 * i / Math.max(1, q.list.length - 1)), rr = q.R + 40 * (1 - out); text(w0, x - Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9, [255, 226, 150], 16, a); }); }
    // ---- the icons' ring, flash and names
    for (const ic of ICONS) { if (ic.zv < 0) continue; const R1 = ic.px * (0.62 + 1.7 * (1 - ease(ic.age / 0.8))), pul = Math.exp(-ic.age * 0.5), a = ic.a, gold = [255, 214, 102], W = (v) => Math.round(v);
      if (ic.age < 9) { ctx.strokeStyle = `rgba(255,236,180,${a * (0.25 + 0.75 * pul) * clamp((9 - ic.age) / 2)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ic.x, ic.y, R1, 0, TAU); ctx.stroke(); const R2 = ic.px * (0.6 + 2.6 * (1 - Math.exp(-ic.age * 1.6))); ctx.strokeStyle = `rgba(255,255,255,${a * 0.9 * Math.exp(-ic.age * 1.9)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ic.x, ic.y, R2, 0, TAU); ctx.stroke(); }
      const la = a * ic.lab * ease((ic.age - 0.15) / 0.5); if (la < 0.02 || !ic.label) continue; const sd = ic.side || "up", lx = sd === "left" ? ic.x - ic.px * 0.72 : sd === "right" ? ic.x + ic.px * 0.72 : ic.x, ly = sd === "up" ? ic.y - ic.px * 0.72 - (ic.sub ? 30 : 0) - (ic.sub2 ? 27 : 0) : sd === "down" ? ic.y + ic.px * 0.72 + 34 : ic.y + 6, al = sd === "left" ? "right" : sd === "right" ? "left" : "center";
      const l2 = la * clamp((ic.x + 10) / 60) * clamp((730 - ic.x) / 60), fitX = (s, px) => { ctx.font = `600 ${px * TX}px Inter, sans-serif`; const w0 = ctx.measureText(s).width, h0 = al === "center" ? w0 / 2 : al === "right" ? w0 : 0, h1 = w0 - h0; return clamp(lx, 38 + h0, 684 - h1); };
      text(ic.label, fitX(ic.label, ic.lp || 23), ly, gold, (ic.lp || 23), l2, al); const ago = ageOf(ic.label); if (ago) text(ago, fitX(ago, 11), ly + 24, AGO, 11, l2 * ageK * ease((ic.age - 0.5) / 0.5), al); if (ic.sub) text(ic.sub, fitX(ic.sub, 13.5), ly + 30, [225, 230, 242], 13.5, l2, al); if (ic.sub2) text(ic.sub2, fitX(ic.sub2, 13.5), ly + 57, [225, 230, 242], 13.5, l2, al); }
    for (const s of shown) { const isHl = hlNow && hlNow.hl3.toLowerCase() === s.name.toLowerCase(), hu = isHl ? t - hlNow.time : 0;
      if (isHl) { const cl = 1 - ease(hu / 0.9), rr = s.px * (0.62 + 1.4 * cl), pulse = 0.75 + 0.25 * Math.sin(3 * hu); ctx.strokeStyle = `rgba(255,214,102,${(1 - 0.4 * cl) * pulse})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, TAU); ctx.stroke(); }
      if (s.left && s.label) { const x = s.x - s.px * 0.5 - (isHl ? 14 : 8), ago = ageOf(s.label), k = isHl ? lerp(17, 23, ease(hu / 0.5)) : 17; text(s.label, x, s.y + (ago ? -2 : 6), isHl ? [255, 214, 102] : [235, 238, 245], k, s.a, "right"); if (ago) text(ago, x, s.y + 20, AGO, 11, s.a * ageK * ease((t - s.since - 0.3) / 0.5), "right"); continue; }
      const ago = s.label && ageOf(s.label, s.ob.name.replace(/ \(.*/, "")), up = ago ? 17 * ageK : 0; if (ago) text(ago, s.x, s.above ? s.y - s.px * s.hh - (isHl ? 12 : 6) * TX : s.y + s.px * s.hh + (isHl ? 47 : 33) * TX, AGO, isHl ? 14 : 11.5, s.a * ageK * ease((t - s.since - 0.3) / 0.5));
      if (s.label) text(s.label, s.x, s.above ? s.y - s.px * s.hh - (up + (isHl ? 16 : 6)) * TX : s.y + s.px * s.hh + (isHl ? 30 : 18) * TX, isHl ? [255, 214, 102] : [235, 238, 245], isHl ? lerp(17, 27, ease(hu / 0.5)) : 15, s.a); }

    // ---- words at places on the chart
    { let L = null, nx = null; for (const c of P.labels) { if (c.time > t) { nx = c; break; } L = c; }
      if (L) { const a = ease((t - L.time) / 0.5) * (nx ? 1 - ease((t - nx.time + 0.4) / 0.4) : 1);
        for (const q of L.label3) { const [x, y, z] = proj(q.at[0], 0, -q.at[1]); if (z < 1) text(q.txt, x + (q.dx || 0), y + (q.dy ?? -14), q.rgb, q.px || 19, a, q.align || "center"); } } }

    // ---- the density of the moment, in the corner: it only ever goes down
    { const a = P.rho(t); if (a > 0.02) { const e = Math.round(front), sup = String(e).replace("-", "−"), X = TALL ? 40 : 26, Y = TALL ? 118 : 34, q = (v) => v * TX;
      text("DENSITY OF THE UNIVERSE", X, Y, [170, 178, 195], TALL ? 11.5 : 9.5, a, "left"); text("10", X, Y + q(24), [255, 255, 255], 20, a, "left"); text(sup, X + q(24), Y + q(16), [255, 255, 255], 12.5, a, "left"); const sw = ctx.measureText(sup).width; text("g/cm³", X + q(24) + sw + q(7), Y + q(24), [255, 255, 255], 20, a, "left"); } }

    // ---- the opening: one dot, then all white
    const dot = P.dot(t), wh = P.white(t);
    if (dot > 0.01) { const g = ctx.createRadialGradient(VW / 2, HH / 2, 0, VW / 2, HH / 2, 26); g.addColorStop(0, `rgba(255,255,255,${dot})`); g.addColorStop(0.2, `rgba(255,255,255,${0.9 * dot})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(VW / 2 - 30, HH / 2 - 30, 60, 60); }
    // ---- the theater's frame: the counters, and what the icons read on the two scales
    if (P.hud.any && P.hud.at("on", t) > 0.01) { let crest = null; const Ln = lineOf("front", front); { let best = 1e9; for (let i = 0; i <= 400; i++) { const e = i / 400, r = Ln.b[0] + (Ln.a[0] - Ln.b[0]) * e * e, m = Ln.b[1] + (Ln.a[1] - Ln.b[1]) * e * e, p = proj(r, sitY(r, m), -m); if (p[2] > 1 || p[2] < -1 || p[0] < 0 || p[0] > 712 || p[1] < 270 || p[1] > 1070) continue; const d = Math.hypot(p[0] - 640, p[1] - 800); if (d < best) { best = d; crest = p; } } } if (P.paper && !(P.sweep && t > P.sweep.t0)) crest = null; PROJ.crest = crest;
      const low = P.hud.at("on", t) * P.hud.at("low", t, 1); for (const ic of ICONS) { if (!ic.read || ic.zv < 0) continue; const a = 0.8 * low * ic.a * ease((ic.age - 0.5) / 0.6); if (a < 0.02) continue; const k = ease((ic.age - 0.5) / 1.1), g0 = proj(ic.r, sitY(ic.r, ic.m), -ic.m);   // along the chart's own grid to the scale on the Compton line
        for (const [r, col] of [[ic.r, "130,215,255"], [CO - ic.m, "255,190,110"]]) { const cp = proj(r, sitY(r, CO - r), -(CO - r)); if (cp[2] > 1) continue; ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 2.6; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(lerp(g0[0], cp[0], k), lerp(g0[1], cp[1], k)); ctx.stroke(); ctx.setLineDash([]); if (k > 0.98) { ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(cp[0], cp[1], 6, 0, TAU); ctx.fill(); } } }
      if (!P.split && !(P.rails?.on(t) > 0.004)) drawHud(ctx, P.hud, { t, front, proj, dist, crest, row: P.sweep && t > P.sweep.t0 ? 1 : 0 }); }
    drawPre(ctx, P.pre, { t, HH });
    drawOpening(ctx, proj, P.open, { t, HH, white: wh, front });
    drawPre(ctx, P.pre, { t, HH, late: true });
    const PA = P.paper ? P.paper.on(t) : 0; if (PA <= 0.004) sing(); else { P.paper.draw(ctx, { ax: P.axes ? [P.axes.on(t), P.axes.side(t)] : [0, 0], R, cam, cv, w, h, t, HH, proj: PROJ.proj, dist, cr, cm, front }); sing(); if (!P.split && P.hud.any && P.hud.at("on", t) > 0.01) drawHud(ctx, P.hud, { t, front, proj, dist, crest: null, row: 0 }); }   // (the clock over the paper)
    if (P.moment) P.moment.draw(ctx, { t, HH, front, frontAt: P.front, proj: PROJ.proj, cr, cm, dist, paper: PA });
    if (P.axes) P.axes.draw(ctx, { t, HH, top: WIDE ? 90 : lerp(296, 700, P.split ? P.split.k(t) : 0), proj: PROJ.proj, cr, cm, dist, temp: P.rails ? P.rails.on(t) : 0, paper: P.white(t) * (1 - P.open.at("paint", t)) * (1 - P.open.at("fade", t)) + PA, news: [...ICONS.filter(q => q.zv > 0).map(q => ({ r: q.r, m: q.m, age: q.age })), ...shown.map(s => ({ r: s.ob.logR, m: s.ob.logM, age: t - s.since }))] });
    ctx.restore();
  }
}
const HOPF_OPTS = { drift: true, flow: true, width: 1, bloom: 0.9, exposure: 1.1, core: 0.8 };
