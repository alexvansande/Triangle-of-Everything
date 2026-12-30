// =============================================================
// Narration player — ?narrate=<take>
// =============================================================
// Plays a recorded narration (public/narration/<take>/) over the map and
// drives everything from a phrase-anchored scene script
// (src/narration-scenes/<take>.js): camera moves, highlights, the unit rulers,
// karaoke captions, and the cross-fade from the classic Lineweaver–Patel
// figure. Cues are anchored to WORDS, not timestamps: a new recording only
// needs its own words.json (word timings) and every cue lands on the same
// phrase again.
//
// Everything on screen is a pure function of the audio time t (renderAt),
// so the live player can seek freely and scripts/narration-render.mjs can
// render a frame-exact video by stepping t.
//
//   ?narrate=short-01-hook      live player (tap to start, tap to pause)
//   &render=1                   no player UI; exposes window.__narr for the renderer
//   &autoplay=0                 don't start on load or roll on to the next short
//   &speed=1.2                  playback speed (1–1.5 of the pace it was spoken at, pitch kept;
//                               default: the take's "tempo"); also on the pause screen, or [ and ]
//   &captions=0                 no captions
//   &stage=landscape|none       recording stage (default: 9:16 phone)

import { blackHoleFilter } from "./black-hole-palette.js";
import * as d3 from "d3";
import { iconUrls } from "./assets.js";
import { drawFire } from "./narr-fire.js";
import { drawSpin, spinPending } from "./narr-spin.js";
import { drawPlanck, planckPending, planckFlip } from "./narr-planck.js";
import { createBalls } from "./narr-balls.js";
let createFields = null;   // (narr-fields.js, loaded once the frame's shape is known)
import { drawHorizons, drawCenter, drawOwn, drawCosmos, drawCrush, drawFuse, drawWeak, drawDeut, drawSqueeze, drawDiamonds, drawEdge, drawObservable, edgePending, diagramsPending, drawAtoms, drawUraniumFlight, atomsPending, nucleonFrames } from "./narr-diagrams.js";
import { drawCatalogue, cataloguePending } from "./narr-catalogue.js";
import { drawP10, p10Pending, drawStar as drawNeutronStar } from "./narr-p10.js";
import {
  EVENT_HORIZON_LOG_R, HUBBLE_LOG_R, PLANCK_LOG_R, PLANCK_LOG_M, schwarzschildM, horizonM, comptonM,
  densityLineM, DENSITY_SPHERE_C, SCHWARZSCHILD_C, HORIZON_C, COMPTON_C,
  RADIUS_UNITS, MASS_UNITS, REFERENCE_LINES, PHOTON_LAMBDA_OFFSET,
} from "./data.js";
import { supText } from "./sup-text.js";
import { makeElements, elementCloudsPending } from "./narration-elements.js";
import { narrClassic, classicFrameClient, classicAxisNumbers, classicRect, classicScreen, classicFullView, classicWiden, classicTextScale, classicTextQuads } from "./classic.js";
// Scene scripts, one per file in ./narration-scenes/ (lazy chunks)
const SCENES = import.meta.glob("./narration-scenes/*.js");
let make3D = null;
const LOOK3D = new URLSearchParams(location.search).get("look");   // (?look=: a 3D take's spheres in another look, to compare; read before the app rewrites the address)
let SCENE;

let params, RENDER, CAPTIONS;
// The running player, so the next take can replace it in place (autoplay)
let current = null;
// The size ruler hugs the bottom edge (y as a fraction of the stage height):
// out of the middle of the picture. Captions sit just above it.
const RULER_Y = 0.955;
const AXIS_GLOW = "#ffc531";   // axis highlights: glow under the tick numbers

const norm = (w) => w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, "");
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

// ---------- lines the script can highlight (data space) ----------
function densitySegment(logRho) {
  // logM = 3 logR + b, clipped to the triangle: Compton below, Schwarzschild
  // above, Hubble on the right.
  const b = DENSITY_SPHERE_C + logRho;
  const r0 = (COMPTON_C - b) / 4;
  const r1 = Math.min((-HORIZON_C - b) / 2, EVENT_HORIZON_LOG_R);
  return r0 < r1 ? [[r0, densityLineM(r0, logRho)], [r1, densityLineM(r1, logRho)]] : [];
}
// the triangle's right edge: the cosmic event horizon since 2026-11-08 (line "horizon"; the two
// limits run out to it). The scenes' "hubble" line stays the Hubble radius, where the takes that name
// it put it (14 billion light-years): the chart's dashed line now, 0.06 of a decade inside the edge
// (a pixel at the whole chart's width), with the "eventhorizon" line of videos 5 and long 2 beside it.
const H = EVENT_HORIZON_LOG_R, HR = HUBBLE_LOG_R;
const LINES = {
  schwarzschild: { pts: [[PLANCK_LOG_R, PLANCK_LOG_M], [H, horizonM(H)]], color: "#ff6e6e" },
  compton:       { pts: [[PLANCK_LOG_R, PLANCK_LOG_M], [H, comptonM(H)]], color: "#4dd0e1" },
  hubble:        { pts: [[HR, comptonM(HR)], [HR, horizonM(HR)]], color: "#ffd54f" },
  water:         { pts: densitySegment(0), color: "#80deea" },
  // air at 1 atm, as the map draws it: from microbes (1 µm) to Earth's size
  air:           { pts: [-4, Math.log10(6.371e8)].map(r => [r, densityLineM(r, Math.log10(0.0012))]), color: "#b0bec5" },
  darkmatter:    { pts: densitySegment(-24), color: "#e1a6ff" },
  // the galaxies' line without their dark matter: ten times less dense
  luminous:      { pts: densitySegment(-25), color: "#80deea" },
  mainsequence:  { pts: REFERENCE_LINES.find(l => l.label === "Main Sequence").points.map(p => [p.logR, p.logM]), color: "#ffd740" },
  chandrasekhar: { pts: REFERENCE_LINES.find(l => l.label.startsWith("Chandrasekhar")).points.map(p => [p.logR, p.logM]), color: "#90caf9" },
  tov:           { pts: REFERENCE_LINES.find(l => l.label.startsWith("TOV")).points.map(p => [p.logR, p.logM]), color: "#ff8a80" },
};
// the cosmic event horizon (16.7 billion ly comoving today), drawn like the Hubble line a
// little to its right, up to where a sphere of the universe's mean density that big sits
// (drawn top down, so its name sits on its right, clear of the Hubble line)
const EH_LOG_R = Math.log10(16.7e9 * 9.4607e17);
LINES.eventhorizon = { pts: [[EH_LOG_R, densityLineM(EH_LOG_R, -29.05)], [EH_LOG_R, comptonM(EH_LOG_R)]], color: "#ffab40" };
LINES.horizon = { pts: [[H, comptonM(H)], [H, horizonM(H)]], color: "#ffd54f" };
LINES.triangle = { pts: [...LINES.schwarzschild.pts, [H, comptonM(H)], LINES.schwarzschild.pts[0]], color: "#ffffff" };

// ---------- scene resolution: phrases → times ----------
function resolveScene(words) {
  const toks = words.map(([w, s, e]) => ({ w, n: norm(w), s, e }));
  const same = (a, b) => a === b || a.replace(/s$/, "") === b.replace(/s$/, "");
  function find(phrase, from) {
    const p = phrase.split(/\s+/).map(norm).filter(Boolean);
    const scan = (lo) => {
      for (let i = 0; i + p.length <= toks.length; i++) {
        if (toks[i].s < lo) continue;
        if (p.every((x, j) => same(toks[i + j].n, x))) return { s: toks[i].s, e: toks[i + p.length - 1].e };
      }
      return null;
    };
    return scan(from) || null;
  }
  const cues = [];
  let cursor = 0;
  const missing = [];
  for (const c of SCENE.cues) {
    let t;
    if (c.t != null) t = c.t;
    else {
      const alts = Array.isArray(c.at) ? c.at : [c.at];
      let hit = null;
      for (const a of alts) { hit = find(a, cursor); if (hit) break; }
      if (!hit) { missing.push(alts[0]); continue; }
      t = (c.atEnd ? hit.e : hit.s) + (c.offset ?? -0.25);
      cursor = hit.s;
    }
    cues.push({ ...c, time: Math.max(c.t < 0 ? c.t : 0, t) });   // (t below 0: long since true when the take starts)
  }
  window.__narrMissing = missing;
  if (missing.length) console.warn(`[narration] ${missing.length} cue phrase(s) not found:`, missing);
  cues.sort((a, b) => a.time - b.time);
  // Sound cues (scripts/narration-sound.mjs): the span of the phrase they
  // name (s → e), or up to the phrase in `to` (or the end) for music. Each
  // takes the phrase's first occurrence, so their order doesn't matter.
  cues.sound = [];
  for (const c of SCENE.sound || []) {
    const alts = Array.isArray(c.at) ? c.at : [c.at];
    let hit = null;
    for (const a of alts) { hit = find(a, 0); if (hit) break; }
    if (!hit) { missing.push(alts[0]); continue; }
    let e = hit.e;
    if (c.to) {
      const end = find(c.to, hit.s);
      if (!end) { missing.push(c.to); continue; }
      e = c.toEnd ? end.e : end.s;
    } else if (c.music) e = words[words.length - 1][2];
    cues.sound.push({ ...c, s: +hit.s.toFixed(3), e: +e.toFixed(3) });
  }
  if (missing.length) window.__narrMissing = missing;
  return cues;
}

// ---------- a take cut from other takes (scripts/narration-cut.py) ----------
// Each piece keeps its own scene: that scene's cues are resolved against its own take's words
// (the timing they were written for), those inside the piece kept and moved to where it sits.
// The camera and highlights in effect where the piece starts come along at its first instant,
// so it opens on the picture the source had there. The scene-wide settings are the first
// piece's (and a later one's where the first has none), with the pictures' lists (forced, hidden…) of all of them; the journal cover only if
// the cut starts at the very beginning of its first take.
const LISTS = ["forceIcons", "hideIcons", "alsoIcons", "hideLabels", "firstIcons", "hideObjects"];
async function cutCues(take, name) {
  const parts = await Promise.all(take.segments.map(async (s) => ({
    s, src: await fetch(`${import.meta.env.BASE_URL}narration/${s.take}/words.json`).then(r => r.json()),
    scene: (await SCENES[`./narration-scenes/${s.scene}.js`]()).default,
  })));
  const all = [], missing = [], first = parts[0], sound = [];
  let gated = null, noTemps = null;
  for (const [i, { s, src, scene }] of parts.entries()) {
    SCENE = scene;
    const rc = resolveScene(src.words);
    missing.push(...(window.__narrMissing || []));
    const move = (t) => +((t - s.from) / (s.speed ?? 1) + s.at).toFixed(3);   // a piece played faster than its take (cut `speed`)
    const before = rc.filter(c => c.time < s.from - 0.01);
    const cam = before.filter(c => c.cam).at(-1), hl = before.filter(c => c.hl || c.clear).at(-1);
    // (a piece with `carry: false` keeps what's on screen from the piece before: no jump to its own scene's framing)
    // ("glide": the camera eases there over 2.5 s and the marks of before stay behind: a hook joined to the take's
    // middle, part 2 of the black holes, cut in a jump to marks that meant nothing there, the author, 2026-11-09)
    // (a piece that goes straight on from the one before in the same take carries nothing: it's already there; the
    // first piece's state is in place from the cut's first frame, through its lead)
    const prev = parts[i - 1]?.s;
    // (a piece after a dropped restart, cut `drop`, goes straight on too: the cues of the dropped stretch come at its start)
    const joined = prev && prev.take === s.take && (Math.abs(prev.to - s.from) < 0.05 || s.dropJoin);
    const lo = s.dropJoin && prev ? prev.to : s.from - 0.01;
    const at0 = s === first.s ? 0 : s.at, glide = s.carry === "glide";
    if (s.from > 0 && cam && s.carry !== false && !joined) all.push({ cam: { ...cam.cam, glide: false, whip: false }, dur: glide && s !== first.s ? (s.glideDur ?? 2.5) : 0.05, drift: cam.drift, time: at0 });
    if (s.from > 0 && hl?.hl && s.carry !== false && !glide && !joined) all.push({ hl: hl.hl.map(h => ({ ...h, delay: 0, draw: 0.01 })), time: at0 + 0.001 });
    // the painting's and the chart edges' fades (cue `bg` / `edges`) as they stand where the piece starts, so a piece
    // cut from after the long take's hand-off to the bare chart doesn't open black (the forces Short, the author, 2026-11-18)
    if (s.from > 0 && !joined) for (const [f, v0] of [["bg", scene.bgStart], ["edges", scene.edgesStart]]) {
      const K = before.filter(c => c[f] != null).map(c => { const v = c[f], o = typeof v === "object";
        return { t: c.time + ((o && v.after) || 0), to: o ? v.to : v, dur: (o && v.dur) || 1.5 }; }).sort((a, b) => a.t - b.t);
      if (!K.length && v0 == null) continue;
      let v = v0 ?? 1;
      for (const k of K) { if (k.t > s.from) break; const q = Math.min(1, Math.max(0, (s.from - k.t) / k.dur)); v += (k.to - v) * q * q * (3 - 2 * q); }
      // (the first piece's a hair before 0, so the cut's very first frame has it already, not the scene's own start:
      // the forces Short opened on a black frame, the author, 2026-11-18)
      all.push({ [f]: { to: v, dur: glide && s !== first.s ? 1.5 : 0.01 }, time: s === first.s ? -0.05 : at0 });
    }
    for (const c of rc) if (c.time >= lo && c.time < s.to) all.push({ ...c, time: Math.max(s.at, move(c.time)) });
    // a piece over the powers-of-ten zoom (5d in long video 2): the zoom's script keys its moves on its own take's
    // clock (Earth at 0, its stops a few seconds after each mark), so it's handed that clock, not the cut's
    if (scene.zoom && all.zoomShift == null) all.zoomShift = s.at - s.from;
    // a piece whose scene opens on the explorer (`explorer.show`, the wavelengths Short): in a cut of several takes it
    // fades in just before that piece and out at its end, its spin starting there, not laid over the whole video (The
    // Lower Limit, 2026-12-13: Earth and the dial sat over every chapter)
    if (scene.explorer?.show && parts.some(p => p.s.take !== s.take)) {
      const nx = parts[i + 1]?.s, end = s.at + (s.to - s.from) / (s.speed ?? 1);
      if (!prev || prev.take !== s.take) {
        gated = scene.explorer;
        if (i) all.push({ explorer: { show: +scene.explorer.show, fade: 0.8 }, time: s.at - 0.8 }, { explorer: { spin: scene.explorer.spin ?? 0, dur: 0.01 }, time: s.at - 0.05 });
      }
      if (nx && nx.take !== s.take) all.push({ explorer: { show: 0, fade: 1.2 }, time: end, specOut: true });
    }
    // and a piece's `chartTemps: false` (the chart's own temperature arrows off) only from where that piece starts
    if (scene.chartTemps === false && i && noTemps == null) noTemps = s.at;
    // its sound cues inside it too, for a cut whose mix is made whole (narration-sound.mjs: a cut
    // with its own music, words.json "music")
    for (const c of rc.sound || []) if (c.s >= lo && c.s < s.to) sound.push({ ...c, s: Math.max(s.at, move(c.s)), e: move(Math.min(c.e, s.to)) });
  }
  // the cut's own scene (src/narration-scenes/<cut>.js, if any): cues on the cut's own words,
  // on top of its pieces' (short-02b-planets introduces the axes and the line)
  const own = SCENES[`./narration-scenes/${name}.js`] && (await SCENES[`./narration-scenes/${name}.js`]()).default;
  // (`keepExplorer: true`: the cut's own cues fade the explorer out themselves, after its piece's end)
  if (own?.keepExplorer) for (let i = all.length - 1; i >= 0; i--) if (all[i].specOut) all.splice(i, 1);
  if (own?.cues) {
    SCENE = own;
    // (after the state carried into a piece at its first instant, so they take over from it)
    all.push(...resolveScene(take.words).map(c => ({ ...c, time: Math.max(c.time, 0.02) })));
    missing.push(...(window.__narrMissing || []));
  }
  window.__narrMissing = missing;
  const zoomShift = all.zoomShift;
  all.sort((a, b) => a.time - b.time);
  all.sound = sound;
  all.zoomShift = zoomShift;
  // the first piece's scene-wide settings win; settings only a later piece has (video 7's explorer) come along too
  const merged = { ...Object.assign({}, ...[...parts].reverse().map(p => p.scene)), cues: [], captionFixes: Object.assign({}, ...parts.map(p => p.scene.captionFixes)),
    cover: first.s.from === 0 ? first.scene.cover && { ...first.scene.cover, ...own?.cover } : undefined,
    classicWide: own?.classicWide,
    // every piece's music in the credits (CC BY: each track is credited)
    backings: [...new Set(parts.map(p => p.scene.backing).filter(Boolean).map(b => typeof b === "string" ? b : b.track))] };
  for (const k of LISTS) {
    const u = [...new Set(parts.flatMap(p => p.scene[k] || []))];
    merged[k] = u.length ? u : undefined;
  }
  if (gated && parts[0].scene.explorer !== gated) merged.explorer = { ...gated, show: 0, spin: 0 };
  if (noTemps != null) { merged.chartTemps = undefined; merged.chartTempsFrom = noTemps; }
  if (first.s.from > 0) merged.start = all.find(c => c.cam && c.cam.r != null)?.cam ?? first.scene.start;
  SCENE = merged;
  return all;
}

// ---------- captions ----------
function buildCaptions(words) {
  const fix = SCENE.captionFixes || {};
  const out = [];
  let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  words.forEach(([w, s, e], i) => {
    const key = norm(w);
    const shown = fix[key] ? w.replace(/[A-Za-z’']+/, fix[key]) : w;
    const prev = cur[cur.length - 1];
    if (prev && (s - prev.e > 0.45 || cur.length >= 4 || cur.reduce((n, x) => n + x.w.length + 1, 0) + shown.length > 22)) flush();
    cur.push({ w: shown, s, e });
    if (/[.?!]$/.test(w)) flush();
  });
  flush();
  return out.map((ws, i) => ({ ws, s: ws[0].s - 0.08, e: Math.min(ws[ws.length - 1].e + 0.5, (out[i + 1]?.[0].s ?? Infinity) - 0.08) }));
}

export async function startNarration(app) {
  current?.destroy(); current = null;
  const ac = new AbortController(), on = { signal: ac.signal };
  params = app.params;
  RENDER = params.has("render");
  CAPTIONS = params.get("captions") !== "0";
  const base = `${import.meta.env.BASE_URL}narration/${app.take}/`;
  // the site's videos page keeps no audio of its own: it plays the site's /narration/ copy (scripts/narration-preview.mjs)
  const audioBase = import.meta.env.VITE_NARR_AUDIO_BASE ? `${import.meta.env.VITE_NARR_AUDIO_BASE}${app.take}/` : base;
  const take = await fetch(base + "words.json").then(r => r.json());
  SCENE = (await SCENES[`./narration-scenes/${take.scene || app.take}.js`]()).default;
  // `bare.fields: "3d"` (short-12-forces-melt-3d): the fields as shaded spheres, three.js loaded only for such a take
  make3D = null;
  globalThis.__narrWide = (params.get("stage") || take.stage) === "landscape"; document.body.classList.toggle("narr-stage-wide", globalThis.__narrWide);
  if (SCENE.bare?.fields) ({ createFields } = await import("./narr-fields.js"));
  if (SCENE.bare?.fields === "3d") { const m3 = await import("./narr-fields3d.js"); await m3.ready; if (SCENE.decal3) await m3.loadDecal(base + SCENE.decal3.src); make3D = m3.createFields3D; }
  // `chart3d: true` (long-04-big-bang): the whole picture is the chart in three dimensions, drawn by src/narr-chart3d.js
  // on a canvas of its own over the map (its cues: cam3, lines3, objs3 …)
  let chart3d = null, chart3dPending = () => 0;
  if (SCENE.chart3d) { const m3 = await import("./narr-chart3d.js"); await m3.ready; chart3d = m3.createChart3D(); chart3dPending = m3.pending; }
  // &poster=1: the scene's thumbnail shot (scene `poster`: { at, cues }) in place of its cues, with
  // no journal cover; scripts/narration-poster.mjs stills it at `at` seconds, without captions
  // &poster=wide: the 16:9 shot (scene `posterWide`, else `poster`), for a video YouTube doesn't count as a Short
  // (a cut's own scene, src/narration-scenes/<cut>.js, can have a shot of its own)
  const OWN = take.segments && SCENES[`./narration-scenes/${app.take}.js`] ? (await SCENES[`./narration-scenes/${app.take}.js`]()).default : {};
  const POSTER = params.get("poster") === "wide" ? (OWN.posterWide || OWN.poster || SCENE.posterWide || SCENE.poster)
    : params.has("poster") ? (OWN.poster || SCENE.poster) : null;
  if (POSTER) SCENE = { ...SCENE, ...POSTER.set, cues: POSTER.cues, cover: undefined };   // set: scene fields for the shot
  window.__narrPoster = POSTER ? { at: POSTER.at ?? 5 } : undefined;
  const cues = take.segments && !POSTER ? await cutCues(take, app.take) : resolveScene(take.words);
  const captions = CAPTIONS ? buildCaptions(take.words) : [];
  // The video runs on for the end credits (scene `credits`, default 3 s) after
  // the last word; the mix (narration-sound.mjs) carries the music under them.
  const speechEnd = take.duration;
  const CREDITS = take.credits ?? SCENE.credits ?? 3;
  const duration = speechEnd + CREDITS;

  const stage = params.get("stage") || take.stage || "portrait";   // a long cut asks for "landscape"
  // 16:9: the scenes' cameras are framed for a tall screen (span = decades across its width). Wide,
  // the frame shows the portrait's whole height and grows sideways: the span × (16/9)² (the author,
  // 2026-10-31: "show the same as the vertical video but grow sideways"; it was × 16/9, the portrait's
  // width as the height, and the objects named above and below fell out of the frame). A cue's
  // camWide: its own framing instead. The classic figure's shots are framed closer (CLASSIC_WIDE)
  // (the classic figure: × 1.35, closer than the map, its text grown by the zoom, not by itself: the
  // author, 2026-11-01, "keep the text ... at the original proportions, just zoom it in more")
  const WIDE = stage === "landscape" ? (16 / 9) ** 2 : 1, CLASSIC_WIDE = stage === "landscape" ? 1.35 : 1;
  // (a 16:9 video locks its stage on a phone too, letterboxed: filling the phone's own shape it
  // stretched into a strip, the author, 2026-10-31)
  if (stage !== "none" && (RENDER || !app.isMobile() || stage === "landscape")) app.setStage(stage === "landscape" ? "video" : stage);
  // 16:9: the labels twice the size (the chart's names and the narration's tags, rulers and axis
  // names): on a phone they weren't legible, while the pictures were fine (the author, 2026-10-31);
  // the classic figure's text grows too (scene `textScale`, `classicText`)
  // (labels 1.28×: 2× was too big, then 1.6×, then 20% less again; the rulers, AXIS_TEXT, stay at
  // 1.6×, and the captions as they are: the author, 2026-11-01)
  const TEXT = WIDE !== 1 ? SCENE.textScale ?? 1.28 : 1, AXIS_TEXT = WIDE !== 1 ? SCENE.axisTextScale ?? 1.6 : 1,
    CLASSIC_TEXT = WIDE !== 1 ? SCENE.classicText ?? 1 : 1;
  if (TEXT !== 1) app.setFontScale?.(TEXT);
  // (16:9: the size ruler up off the bottom edge, its numbers clear of it, the captions above it:
  // they sat on the edge of the video, 2026-11-01)
  if (WIDE !== 1 && SCENE.rulerY == null) SCENE.rulerY = 0.905;
  app.prepare();
  // the paths' moving dots: as big as the catalogue dust (1.15 px), brighter
  // than in the app so they still read in a phone video
  app.setDots?.(SCENE.dots ?? { radius: 1.15, opacity: 1.7 });
  // the dots and their trails drawn into the fractal background, swirled by it (the author's panel
  // values, 2026-10-30, the gain halved on 2026-11-03: "way too bright"; a scene's `dotTrails` overrides;
  // `&trails=` tries a gain, `&trailswirl=` its swirl)
  app.setDotTrails?.(params.has("trails")
    ? { gain: +params.get("trails"), ...(params.has("trailswirl") && { swirl: +params.get("trailswirl") }) }
    : SCENE.dotTrails ?? { gain: 0.07, length: 300, swirl: 4 });
  // the pictures' shadows swirled with the fractal background (author's panel value 0.8; a scene's
  // `shadowSwirl` overrides, `&shadowswirl=` tries one)
  // the fractal background from much further out than the site's (where the painting runs out of
  // pixels): on and off read as two different backgrounds in a video (the author, 2026-11-01);
  // `&noisefrom=` tries another zoom (css px per source px), a scene's `noiseFrom` overrides
  app.setBgNoiseFrom?.(params.has("noisefrom") ? +params.get("noisefrom") : SCENE.noiseFrom ?? 0.15);
  app.setShadowSwirl?.(params.has("shadowswirl") ? +params.get("shadowswirl") : SCENE.shadowSwirl ?? 0.8);
  app.setBgFadeDeep?.(SCENE.bgFadeDeep ?? false);   // off: the author prefers the background kept on deep zooms
  // pictures 1.28× the app's default size, so they read on a phone (1.6× was too big)
  // (16:9: the pictures at 42%: 70% kept the phone's proportions, then 60% of that, the author's
  // note after watching long video 1, 2026-10-31: "the icons are still too big")
  app.setIconScale?.((SCENE.iconSize ?? 128) * (WIDE !== 1 ? 0.42 : 1));
  // Settings → Icons at "many" (the author's pick): pictures may nearly touch, smaller catalogue ones show
  app.setIconDensity?.(SCENE.iconDensity ?? 60);   // a little over standard: pictures keep clear of each other
  app.setIconForce?.(SCENE.forceIcons ?? null);   // pictures shown even where a nearer one would hide them
  app.setIconHide?.(SCENE.hideIcons ?? null);     // pictures never shown in this scene
  app.setEventArrows?.(false);
  app.setIconBoost?.(SCENE.iconBoost ?? null);    // { from: log r, k }: pictures of the big things k× larger
  app.setDeSitterHidden?.(SCENE.deSitter === false);   // the de Sitter radius's dotted line left off
  app.setLabelHide?.(SCENE.hideLabels ?? null);   // objects whose own chart label never shows
  app.setObjectsHidden?.(SCENE.hideObjects ?? null);   // objects left off the chart (dot, name, picture) until a cue lets them in
  app.setIconMaxRes?.(true);   // grown pictures stay sharp
  // the map's ready-made primordial black hole window, its "ruled out by Hawking radiation", only
  // where a scene asks for it (`pbhWindow: true`): video 4 draws its own as it's told, and in the
  // others it flashed by ("a million stories" in video 1, the author, 2026-11-01)
  app.setPbhWindow?.(SCENE.pbhWindow === true);

  const objects = new Map(app.objects.map(o => [o.name, o]));
  const objBySlug = new Map(app.objects.filter(o => o.slug).map(o => [o.slug, o]));
  // { obj: name } also takes a catalogue dot's name (the Eiffel Tower, a statue, a ship)
  const objByName = { get(name) {
    const o = objects.get(name);
    if (o) return o;
    const d = app.dustByName?.(name);
    return d ? { name, logR: d.r, logM: d.m, dust: true } : undefined;
  } };
  const objColor = (o) => app.categories[o.cat]?.color || "#fff";
  const resolveView = (v0) => {
    const v = WIDE !== 1 && v0 ? { ...v0, span: v0.span * WIDE } : v0;
    if (v.obj) {
      const o = objByName.get(v.obj);
      if (!o) { console.warn("[narration] unknown object", v.obj); return null; }
      return { r: o.logR + (v.dr || 0), m: o.logM + (v.dm || 0), span: v.span };
    }
    return { r: v.r, m: v.m, span: v.span };
  };

  // a cue that names a catalogue dot needs the catalogue before the camera is planned
  const named = (v) => v && v.obj && !objects.has(v.obj);
  if (cues.some(c => named(c.cam) || (c.hl || []).some(h => named(h) || named(h.from) || named(h.to))))
    await app.loadDust?.();

  // ---------- camera timeline ----------
  // (the classic figure's framing where a scene opens on it)
  const START = WIDE !== 1 && SCENE.start ? { ...SCENE.start, span: SCENE.start.span * (cues.some(c => c.classic === "out") ? CLASSIC_WIDE : WIDE) } : SCENE.start;
  // cam.glide: a waypoint of one continuous pan. The camera passes through each
  // glide point at its cue's time on a smooth (Catmull-Rom) curve, never holding,
  // instead of flying and stopping at each one.
  // dur: "end" flies until the end card has covered the picture (it fades in over
  // speechEnd + 0.15…0.65 s); ease: "gentle" (sine) keeps a long move
  // close to an even pace instead of the default cubic's slow-fast-slow
  // 16:9: each shot fitted to a rectangle of what it has to show, so any frame shape shows it (the
  // author, 2026-10-31: "save a rectangle of where the interesting objects are ... and adapt whatever
  // aspect ratio to it"). The rectangle is the vertical video's whole frame (its framing was tuned by
  // hand: "if you're not sure of the rectangle ... use the vertical video frame"), grown to take in
  // any object, arrow end, mark or cross the shot names until the next camera move that falls
  // outside it, and fitted to the whole 16:9 frame: the short's shot, wider sideways. A cue's
  // `frame: [r0, m0, r1, m1]` (log cm, log g) is a rectangle known to hold what matters: it's fitted
  // tighter, to the frame's clear area (below a top margin, above the captions, left of the ruler).
  // Shots of the classic figure keep span × CLASSIC_WIDE, the map's camera with them.
  // A cue's camWide wins over both.
  const camCues = cues.filter(c => c.cam);
  const classicEnd = (() => { const f = cues.find(c => c.classic === "out"); return f ? f.time + (f.fade ?? 3) : -1; })();
  const ptOf = (x) => !x ? null : x.obj ? (o => o && [o.logR, o.logM])(objByName.get(x.obj)) : Number.isFinite(x.r) && Number.isFinite(x.m) ? [x.r, x.m] : null;
  function fitWide(c) {
    const v = resolveView(c.cam);
    // the classic figure's shots: its own framing, the map's camera with it (the narration's lines and
    // labels are drawn on the map's camera: on another one they missed the figure's edges)
    if (!v || c.time < classicEnd) return v && { ...v, span: v.span / WIDE * CLASSIC_WIDE };
    // (`wideZoom`: the vertical frame's box that much smaller before the named things are fitted in: a closer shot
    // where the horizontal frame has the room, the author, 2026-12-18, "zoom in more, we have space")
    const sp = v.span / WIDE * (c.wideZoom ?? 1), Hp = sp * 16 / 9, pad = 0.12 * sp, known = c.frame || c.cam.frame;
    let [r0, m0, r1, m1] = known || [v.r - sp / 2, v.m - Hp / 2, v.r + sp / 2, v.m + Hp / 2];
    const until = camCues.find(q => q.time > c.time + 0.01)?.time ?? Infinity;
    for (const q of cues) {
      if (q.time < c.time - 0.01 || q.time >= until) continue;
      for (const h of q.hl || []) for (const p of [ptOf(h.obj && { obj: h.obj }), h.arrow && ptOf(h.from), h.arrow && ptOf(h.to),
        Array.isArray(h.mark) && h.mark, h.cross && ptOf(h.cross)]) {
        if (!p) continue;
        r0 = Math.min(r0, p[0] - pad); r1 = Math.max(r1, p[0] + pad); m0 = Math.min(m0, p[1] - pad); m1 = Math.max(m1, p[1] + pad);
      }
    }
    // a known rectangle: the clear area, x 4–90 %, y 8–76 % from the top; the vertical frame: all of it
    const [fx, fy, ox, oy] = known ? [0.86, 0.68, 0.03, 0.08] : [1, 1, 0, 0];
    const span = Math.max((r1 - r0) / fx, (m1 - m0) * 16 / 9 / fy), H = span * 9 / 16;
    return { r: (r0 + r1) / 2 + ox * span, m: (m0 + m1) / 2 - oy * H, span };
  }
  const keys = cues.filter(c => c.cam).map(c => ({ t: c.time, to: WIDE !== 1 && c.camWide ? resolveView({ ...c.camWide, span: c.camWide.span / WIDE }) : WIDE !== 1 ? fitWide(c) : resolveView(c.cam),
    dur: c.dur === "end" ? speechEnd + (CREDITS ? 0.65 : 0) - c.time : c.dur, drift: c.drift ?? 0.05,
    ease: c.ease === "gentle" ? d3.easeSinInOut : d3.easeCubicInOut,
    quiet: !!c.quiet, glide: !!c.cam.glide, whip: !!c.cam.whip, overshoot: c.cam.overshoot }))
    .filter(k => k.to);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k.glide && keys[i - 1]?.glide) { k.end = k.t; continue; }   // reached by the pan itself
    const from = i === 0 ? START : camAt(k.t, i - 1);
    k.from = from;
    if (k.whip) {
      // cam.whip: a fast straight move at close zoom, with no zooming out on the way. It
      // overshoots a touch and settles back (an elastic bump). Motion blur comes from the
      // renderer's sub-frames (scripts/narration-render.mjs --subframes), not from the page
      const back = d3.easeBackOut.overshoot(k.overshoot ?? 0.7), ls0 = Math.log(from.span), ls1 = Math.log(k.to.span);
      k.interp = (p) => [from.r + (k.to.r - from.r) * back(p), from.m + (k.to.m - from.m) * back(p),
        Math.exp(ls0 + (ls1 - ls0) * d3.easeCubicInOut(p))];
      if (k.dur == null) k.dur = 0.6;
    } else k.interp = d3.interpolateZoom([from.r, from.m, from.span], [k.to.r, k.to.m, k.to.span]);
    if (k.dur == null) k.dur = Math.max(1.4, Math.min(3.6, k.interp.duration / 1000 * 0.8));
    k.end = k.t + k.dur;
  }
  // a glide's first flight still under way when the next waypoint is due: the pan skipped the leg to that waypoint and
  // the camera jumped (video 6, "1:17 there's a cut"). The flight ends at 60% of the gap instead, the rest for the leg.
  for (let i = 0; i + 1 < keys.length; i++) {
    const k = keys[i], nx = keys[i + 1];
    if (k.glide && nx.glide && k.from && k.end > nx.t - 0.3) { k.dur = Math.max(0.3, (nx.t - k.t) * 0.6); k.end = k.t + k.dur; }
  }
  const P = (k) => [k.to.r, k.to.m, k.to.span];
  /** Camera at time t using key i (and the drift until key i+1). */
  function camAt(t, i) {
    if (i < 0) return START;
    const k = keys[i], nx = keys[i + 1];
    if (k.glide && nx?.glide && t >= k.end) {
      // the segment from this waypoint to the next, at the next one's cue time
      const u = clamp01((t - k.end) / Math.max(0.1, nx.t - k.end));
      const p0 = P(keys[i - 1]?.glide ? keys[i - 1] : k), p1 = P(k), p2 = P(nx), p3 = P(keys[i + 2]?.glide ? keys[i + 2] : nx);
      const [r, m, span] = p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u +
        (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u));
      return { r, m, span, phase: "fly" };
    }
    if (t < k.end) {
      const p = clamp01((t - k.t) / k.dur);
      const [r, m, span] = k.interp(k.whip ? p : k.ease(p));
      return { r, m, span, phase: "fly" };
    }
    const next = keys[i + 1]?.t ?? k.end + 20;
    const f = clamp01((t - k.end) / Math.max(1, next - k.end));
    return { ...k.to, span: k.to.span * (1 - k.drift * f), phase: "hold" };
  }
  function camera(t) {
    let i = -1;
    while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
    const view = camAt(t, i);
    // `turn.line: fx` (short-12-forces-melt; the author, 2026-12-11: "make sure the edge of the chart always aligns
    // with the axis"): on the turned chart the line stays at fx of the frame's width through every zoom and drift
    // (a zoom between two frames bends its path, and the edge wandered off the ruler), until the chart turns back
    const LF = SCENE.turn?.line;
    if (LF != null && t < (cues.find(c => c.reveal === "turn")?.time ?? Infinity) && Number.isFinite(view.span)) { const m0 = (view.m - view.r - 37.454) / 2, d = (0.5 - LF) * view.span * Math.SQRT1_2 / (SCENE.turn.scale || 1);
      return { view: { ...view, r: -37.454 - m0 + d, m: m0 + d }, key: i }; }
    return { view, key: i };
  }

  // ---------- classic figure ----------
  const fadeCue = cues.find(c => c.classic === "out");
  const fadeT = fadeCue ? fadeCue.time : -1;
  const FADE = fadeCue?.fade ?? 3;
  const classicOpacity = (t) => fadeT < 0 ? 0 : 1 - smooth((t - fadeT) / FADE);

  // ---------- highlights: each lasts until the next cue with hl/clear ----------
  const hlCues = cues.filter(c => c.hl || c.clear);
  const highlights = [];
  hlCues.forEach((c, i) => {
    if (!c.hl) return;
    const t1 = Math.min(hlCues[i + 1]?.time ?? Infinity, c.time + (c.hold ?? 14));
    // (a highlight's `wide: { … }`: its fields on the horizontal frame, over its own)
    c.hl.forEach((h, j) => highlights.push({ ...h, ...(WIDE !== 1 ? h.wide : null), t0: c.time + (h.delay || 0), t1, id: `${i}-${j}` }));
  });
  // An object named while the camera is still on its way there is highlighted from the
  // moment it's well inside the frame (the middle 80%), not before.
  for (const h of highlights) {
    h.tc = h.t0;
    const o = h.obj && objByName.get(h.obj);
    if (!o) continue;
    const pl = app.plot(), aspect = pl.h / pl.w;
    for (let t = h.t0; t < h.t1; t += 0.1) {
      const v = camera(t).view;
      if (Math.abs(o.logR - v.r) < v.span * 0.4 && Math.abs(o.logM - v.m) < v.span * aspect * 0.4) { h.t0 = t; break; }
    }
  }
  // an object still named from the cue before keeps its first mention (`since`), so its
  // halo and guides don't start over at every cue
  for (const h of highlights) if (h.obj || h.line || h.density != null) {
    const prev = highlights.find(q => q !== h && (h.obj ? q.obj === h.obj : h.line ? q.line === h.line : q.density === h.density) && q.tc < h.tc && Math.abs(q.t1 - h.tc) < 0.6);
    h.since = prev ? prev.since : h.t0;
  }
  // (and a cross read off the axes again doesn't draw its guides out again)
  for (const h of highlights) if (h.cross) {
    const key = JSON.stringify([h.cross, h.mass, h.size]);
    const prev = highlights.find(q => q !== h && q.cross && JSON.stringify([q.cross, q.mass, q.size]) === key && q.tc < h.tc && Math.abs(q.t1 - h.tc) < 0.6);
    h.since = prev ? prev.since : h.t0;
  }
  // (and a lit path named again doesn't draw itself on again)
  for (const h of highlights) if (h.path) {
    const key = JSON.stringify([h.path, h.from, h.to]);
    const prev = highlights.find(q => q !== h && q.path && JSON.stringify(q.path) === key && q.tc < h.tc && Math.abs(q.t1 - h.tc) < 0.6);
    h.since = prev ? prev.since : h.t0;
  }
  // the water line lies under the pictures, except its first mention: brighter and
  // thicker over them for WATER_GLOW s, then down to its place (drawLine)
  // a `trace` told over consecutive cues (the same picture, each cue the next step) is one run:
  // the close-up holds from its first cue to the end of its last (drawTraces)
  const traceRuns = [];
  // (`trace: "name"` is the outline close-up; a window's `trace: [lo, hi]` is only its faint line)
  const isTrace = (h) => typeof h.trace === "string";
  for (const h of highlights) if (isTrace(h)) {
    const run = traceRuns.find(r => r.name === h.trace && Math.abs(r.t1 - h.t0) < 0.05);
    if (run) { run.items.push(h); run.t1 = h.t1; } else traceRuns.push({ name: h.trace, t0: h.t0, t1: h.t1, items: [h] });
  }
  const firstWater = highlights.find(h => h.line === "water")?.t0;
  const WATER_GLOW = 2;

  // ---------- icons: only the objects the scene points at keep their picture ----------
  // (a cue's `icons`: false for none, true for the scene's set, or a list of names,
  // from that cue on; the scene's `icons` replaces the default set, and "all" keeps
  // the map's own icon visibility, as in the app)
  // (a dive's object counts as named: it needs its picture to come towards the screen)
  // ("all" was the map's own visibility; now that every scene fills in the other
  // pictures after its own, it works like the default, so named ones go first)
  // (the scene's `alsoIcons` join the default set after the named ones: pictures it
  // wants first on screen without naming them)
  const sceneIcons = Array.isArray(SCENE.icons) ? SCENE.icons : [...new Set([
    ...cues.flatMap(c => (c.hl || []).flatMap(h => [h.obj, h.spot, typeof h.trace === "string" && h.trace, h.arrow && h.from?.obj, h.arrow && h.to?.obj].filter(Boolean))),
    ...cues.flatMap(c => [c.dive && c.obj, c.dolly && (c.dolly.obj || c.dolly)].filter(n => typeof n === "string")),
    ...(SCENE.alsoIcons || [])])];
  const iconCues = cues.filter(c => c.icons !== undefined);
  let iconsNow;
  function applyIcons(t) {
    let v = true;
    for (const c of iconCues) if (c.time <= t) v = c.icons;
    const names = v === false ? [] : v === true ? sceneIcons : v;
    // the scene's set comes first, with every other picture that fits after it
    // (and the catalogue's own pictures); an explicit list or false stays as given
    const fill = v === true;
    const key = (names ? names.join("|") : "*") + (fill ? "+" : "");
    if (key !== iconsNow) { iconsNow = key; app.setIcons?.(names, fill); app.setDustFill?.(fill); }
    // a cue's `forceIcons` / `hideIcons` / `hideLabels` / `firstIcons` / `hideObjects` replace the scene's from that cue on (null: the scene's
    // again): the 1 mL ball hidden until it's talked about, the animals put first (video 2), the Observable
    // Universe, outside the triangle's corner, kept off until the voice gets to it (hideObjects: [] at that cue)
    for (const [k, set, now] of [["forceIcons", app.setIconForce, iconForceNow], ["hideIcons", app.setIconHide, iconHideNow], ["hideLabels", app.setLabelHide, labelHideNow], ["firstIcons", app.setIconFirst, iconFirstNow], ["hideObjects", app.setObjectsHidden, objHideNow]]) {
      let v = SCENE[k] ?? null;
      for (const c of cues) if (c[k] !== undefined && c.time <= t) v = c[k] ?? SCENE[k] ?? null;
      // the element circles stand in for the atoms' own dots and pictures while they're up
      if (k === "hideObjects" && elements.on(t)) v = [...(v || []), ...elements.objNames];
      // 16:9: the objects the cue on screen highlights are forced on too (the author, 2026-10-31: "make
      // sure ... the mentioned objects are in there"; Saturn gave way to Jupiter as it was named)
      if (k === "forceIcons" && WIDE !== 1 && names.length) {
        const on = hlCues.filter(c => c.time <= t).at(-1);
        const extra = on ? [...new Set((on.hl || []).map(h => h.obj).filter(Boolean))] : [];
        if (extra.length) v = [...new Set([...(v || []), ...extra])];
      }
      const key = v ? v.join("|") : "";
      if (key !== now.key) { now.key = key; set?.(v); }
    }
  }
  const iconForceNow = { key: (SCENE.forceIcons ?? []).join("|") }, iconHideNow = { key: (SCENE.hideIcons ?? []).join("|") },
    labelHideNow = { key: (SCENE.hideLabels ?? []).join("|") }, iconFirstNow = { key: (SCENE.firstIcons ?? []).join("|") },
    objHideNow = { key: (SCENE.hideObjects ?? []).join("|") };

  // ---------- object focus: a cue's `focus: [names]` fades every other object from then
  // on (to FOCUS_FADE, over 0.6 s), `focus: false` brings them back ----------
  const focusCues = cues.filter(c => c.focus !== undefined);
  const FOCUS_FADE = 0.88;
  function applyFocus(t) {
    let cur = null, prev = null;
    for (const c of focusCues) if (c.time <= t) { prev = cur; cur = c; }
    if (!cur) return app.setObjectFocus?.(null);
    const k = smooth((t - cur.time) / 0.6);
    if (cur.focus) {
      // from one focus set to another: straight over, no fade back up in between
      app.setObjectFocus?.(cur.focus, FOCUS_FADE * (prev?.focus ? 1 : k));
    } else if (prev?.focus) app.setObjectFocus?.(k < 1 ? prev.focus : null, FOCUS_FADE * (1 - k));
    else app.setObjectFocus?.(null);
  }

  // ---------- picture density: a cue's `density` (Settings → Icons, 0–100+; above 100 the
  // pictures may overlap more) from then on, `density: null` back to the scene's ----------
  const densityCues = cues.filter(c => c.density !== undefined);
  function applyDensity(t) {
    if (!densityCues.length) return;
    let v = null;
    for (const c of densityCues) if (c.time <= t) v = c.density;
    app.setIconDensity?.(v ?? SCENE.iconDensity ?? 60);
  }

  // the chart's own temperature arrows and energy bands off for a scene with its own thermometer (`chartTemps: false`)
  document.body.classList.toggle("narr-no-bands", SCENE.chartTemps === false);
  // a scene's `turn: { deg, scale, glow?, ceiling? }` (short-10-thermometer; the author, 2026-12-09: "the whole triangle
  // rotated 45° and … a thin slice of the temperature scale now as a vertical line in which we go up"): the whole chart
  // turned about the stage's centre, clockwise, so the Compton line stands upright and the black hole line lies flat,
  // and scaled so the turned stage still covers the frame (1.96 for 9:16). Only the thermometer is drawn over a
  // turned chart (drawEnergy follows the turn); the chart-space highlights and the unit rulers are not, so leave them
  // out of such a scene, and hide the chart's own (tilted) labels with hideLabels.
  { const ch = document.getElementById("chart");
    // `bare: true` (the author, 2026-12-09: "remove the grid lines, the density lines, the dots … All I want is the
    // background with the moving warp fractal … the axis of temperature and the axis of the wavelength"): nothing of the
    // chart but its background; the thermometer then draws its own sub-ticks, grid lines and a wave (drawEnergy)
    document.body.classList.toggle("narr-bare", !!SCENE.bare);
    document.body.classList.toggle("narr-turn", !!SCENE.turn);   // (the chart's own words would be tilted: none show)
    ch.style.transformOrigin = SCENE.turn ? "50% 50%" : "";
    ch.style.transform = SCENE.turn ? `rotate(${SCENE.turn.deg ?? 45}deg) scale(${SCENE.turn.scale ?? 1.96})` : ""; }
  // the turn undone for a while, to show the real chart (cues' `reveal: "mass" | "size" | "turn" | "back"`; the author,
  // 2026-12-09: "When I say here we have mass and here we have size we need to make two diagonal lines coming out of the
  // electron wavelength then we rotate it to reveal the real chart and this is the diagonal"): on "mass" and "size" a
  // line each leaves the point `turn.point` ({ r, m }: the electron's place on the Compton line), the line of equal mass
  // and the line of equal size; on "turn" the chart turns back upright over `turn.revealDur` s, its own drawing and
  // labels fading in as the thermometer fades out; on "back" it turns again and the thermometer returns.
  const revealTime = (k) => cues.find(c => c.reveal === k)?.time;
  const REVEAL = SCENE.turn && revealTime("turn") != null ? { mass: revealTime("mass") ?? revealTime("turn"), size: revealTime("size") ?? revealTime("turn"), at: revealTime("turn"), back: revealTime("back"), massLit: revealTime("massLit"), sizeLit: revealTime("sizeLit"), dur: SCENE.turn.revealDur ?? 2.4 } : null;
  const revealAt = (t) => !REVEAL ? 0 : smooth((t - REVEAL.at) / REVEAL.dur) * (REVEAL.back != null ? 1 - smooth((t - REVEAL.back) / REVEAL.dur) : 1);
  let turnDeg = SCENE.turn?.deg ?? 45;
  // (`turn.fit: true`: the scale follows the angle, just enough for the turned stage to cover the frame, so the chart
  // ends upright at its own size, its labels the chart's usual ones, not 1.96 times as big; the author, 2026-12-11:
  // "The label sizes are not the standard of our triangle chart … a lot of cut off labels like 'mpton lin'")
  const turnS = () => { const T = SCENE.turn; if (!T) return 1; if (!T.fit) return T.scale ?? 1.96; const a = Math.abs(turnDeg) * Math.PI / 180; return Math.cos(a) + Math.max(window.innerHeight / window.innerWidth, window.innerWidth / window.innerHeight) * Math.sin(a); };
  // (`turn.open`, with `bare.panels`: from the cue `openChart` on, the chart's own dots, pictures and lines are there,
  // turned with it, its objects' names kept upright; so the turn back is only a turn, nothing fades in. The author,
  // 2026-12-11: "The triangle transition is very bad. It feels like you're fading from one to the other. Why not use
  // the same engine for the initial chart since the beginning but rotate the things?")
  function applyTurn(t) {
    if (!REVEAL) return;
    const u = revealAt(t), ch = document.getElementById("chart"); turnDeg = (SCENE.turn.deg ?? 45) * (1 - u);
    const OPEN = SCENE.turn.open ? openChartAt(t) : 0;
    ch.style.transform = `rotate(${turnDeg}deg) scale(${turnS()})`;
    document.body.classList.toggle("narr-bare", !!SCENE.bare && u <= 0.001 && OPEN <= 0.001);
    document.body.classList.toggle("narr-turn", u < 0.8);
    document.body.classList.toggle("narr-open", OPEN > 0.001);
    ch.style.setProperty("--narr-open", OPEN.toFixed(3)); ch.style.setProperty("--narr-deg", `${-turnDeg}deg`); ch.style.setProperty("--narr-unscale", (1 / turnS()).toFixed(4)); ch.style.setProperty("--narr-push", `${(16 * turnDeg / 45 / turnS()).toFixed(2)}px`);
    document.body.classList.toggle("narr-reveal", u > 0.001);
    ch.style.setProperty("--narr-reveal", smooth(u / 0.5).toFixed(3)); ch.style.setProperty("--narr-reveal-text", smooth((u - 0.8) / 0.2).toFixed(3));
  }
  // ---------- one very big bang (short-12-forces-melt; the author, in the take of 2026-12-11: "we just shine and glow.
  // Check how we are doing it on the main app"): a cue's `bang: { whiteIn, hold, grow, fade }` (seconds) runs the
  // app's own Big Bang: the chart goes white, and as the white fades the triangle grows out of its apex, its right
  // edge the horizon of a universe getting older, until it is today's; things appear as it comes to hold them.
  const bangCue = cues.find(c => c.bang);
  let bangOn = false;
  function applyBang(t) {
    if (!bangCue || !app.setBigBang) return;
    const B = bangCue.bang, d = t - bangCue.time, wi = B.whiteIn ?? 0.35, hold = B.hold ?? 0.25, g = d - wi - hold;
    if (d < 0) { if (bangOn) { app.setBigBang(null); bangOn = false; } return; }
    bangOn = true;
    const u = clamp01(g / (B.grow ?? 3)), e = u * u * (3 - 2 * u);
    app.setBigBang({ white: d < wi ? smooth(d / wi) : 1 - smooth(g / (B.fade ?? 2)), edge: g < 0 ? (d < wi ? null : 0) : e });
  }
  // ---------- object labels: a cue's `labels: false` hides them from then on ----------
  const labelCues = cues.filter(c => c.labels !== undefined);
  let labelsNow;
  function applyLabels(t) {
    let v = true;
    for (const c of labelCues) if (c.time <= t) v = c.labels;
    if (v !== labelsNow) { labelsNow = v; app.setLabels?.(v); }
  }

  // ---------- chart overlays: `periodic` / `spectrum: true` from a cue on, false to end ----------
  // (the periodic table's lines; the spectrum's sine wave). Each fades in once
  // its cue's camera has arrived (the wave isn't redrawn mid-move); out from its cue.
  const OVERLAY_FADE = 0.4;
  const overlays = ["periodic", "spectrum"].map(key => ({ key, set: key === "periodic" ? "setPeriodic" : "setSpectrum",
    cues: cues.filter(c => c[key] !== undefined).map(c => ({ on: !!c[key], t: c[key] && keys.find(k => k.t === c.time)?.end || c.time })) }));
  // ---------- swapped pictures: `swap: { "Cow": "cow-spherical" }` from a cue on (an object
  // drawn with another icon file's picture), `swap: false` back to its own ----------
  // `pop: true` on a swap cue: the picture pops into its new one (shrinks, swaps at its
  // smallest, springs back past its size and settles), with a ring bursting out of it
  const swapCues = cues.filter(c => c.swap !== undefined);
  const POP_SWAP = 0.14, POP_END = 1.2;
  const swapAt = (c) => c.time + (c.pop ? POP_SWAP : 0);
  const popScale = (u) => u < 0 || u >= POP_END ? 1
    : u < POP_SWAP ? 1 - 0.45 * d3.easeQuadIn(u / POP_SWAP)
    : 1 - 0.45 * Math.exp(-3.4 * (u - POP_SWAP)) * Math.cos(13 * (u - POP_SWAP));
  let swapNow = "";
  const popping = new Set();
  function applySwap(t) {
    let map = null;
    for (const c of swapCues) if (swapAt(c) <= t) map = c.swap || null;
    const slugs = map && Object.fromEntries(Object.entries(map).map(([name, file]) => [objByName.get(name)?.slug, file]).filter(([s]) => s));
    const key = JSON.stringify(slugs);
    if (key !== swapNow) { swapNow = key; app.setIconSwap?.(slugs); }
    const now = new Map();
    for (const c of swapCues) if (c.pop && c.swap) for (const name of Object.keys(c.swap)) {
      const k = popScale(t - c.time);
      if (k !== 1) now.set(name, k);
    }
    for (const [name, k] of now) { app.growIcon?.(name, k, true); popping.add(name); }
    for (const name of [...popping]) if (!now.has(name)) { popping.delete(name); app.growIcon?.(name, 1, true); }
  }
  /** The pop's ring: a white circle bursting out of the picture as it swaps. */
  function drawPops(t) {
    gPop.selectAll("*").remove();
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
    for (const c of swapCues) if (c.pop && c.swap) for (const name of Object.keys(c.swap)) {
      const u = (t - swapAt(c)) / 0.55;
      if (u < 0 || u > 1) continue;
      const box = app.iconRect?.(name), o = objByName.get(name);
      if (!o) continue;
      const x = box ? (box.x + box.w / 2 - lr.x) / scl : sx(o.logR), y = box ? (box.y + box.h / 2 - lr.y) / scl : sy(o.logM);
      const r0 = box ? Math.max(box.w, box.h) / scl * 0.5 : 24, e = d3.easeCubicOut(u);
      gPop.append("circle").attr("cx", x).attr("cy", y).attr("r", r0 * (0.9 + 1.4 * e)).attr("fill", "none")
        .attr("stroke", "#fff").attr("stroke-width", 5 * (1 - u) + 0.5).attr("opacity", 0.9 * (1 - u));
      for (let i = 0; i < 8; i++) {   // little rays, like a cartoon pop
        const a = i * Math.PI / 4 + Math.PI / 8, ra = r0 * (1.25 + 1.3 * e), rb = r0 * (1.5 + 1.7 * e);
        gPop.append("line").attr("x1", x + ra * Math.cos(a)).attr("y1", y + ra * Math.sin(a))
          .attr("x2", x + rb * Math.cos(a)).attr("y2", y + rb * Math.sin(a))
          .attr("stroke", "#ffe9a3").attr("stroke-width", 3).attr("stroke-linecap", "round").attr("opacity", 1 - u);
      }
    }
  }
  function applyOverlays(t) {
    for (const o of overlays) {
      let a = 0;
      for (const c of o.cues) if (c.t <= t) {
        const f = clamp01((t - c.t) / OVERLAY_FADE);
        a = c.on ? Math.max(a, f) : Math.min(a, 1 - f);
      }
      app[o.set]?.(+a.toFixed(3));
    }
  }

  // ---------- the classic figure's title block: `header: false` fades it out from a
  // cue, `true` fades it in (hidden from the start when the first such cue is a true) ----------
  const headerCues = cues.filter(c => c.header !== undefined);
  const HEADER_FADE = 0.6;
  function classicParts(t) {
    let header = headerCues[0]?.header ? 0 : 1;
    for (const c of headerCues) if (c.time <= t) {
      const f = smooth((t - c.time) / HEADER_FADE);
      header = c.header ? Math.max(header, f) : Math.min(header, 1 - f);
    }
    return { header };
  }

  // ---------- unit rulers: up while the camera moves (or pinned) ----------
  // unitsFor: seconds (6); unitsUntil: the `at` of a later cue to hold them up to
  const pins = cues.filter(c => c.units).map(c => {
    const until = c.unitsUntil && cues.find(d => d.time > c.time && [].concat(d.at).includes(c.unitsUntil));
    return { t0: c.time, t1: until ? until.time : c.time + (c.unitsFor ?? 6) };
  });
  const guided = highlights.filter(h => h.obj && h.label !== false);   // see drawGuides
  function unitsOpacity(t) {
    // a thumbnail keeps the rulers and their MASS and SIZE on (the author, 2026-11-09: "as with all thumbnails")
    // (a turned chart: its rulers would be the flat chart's; once it has turned back upright they stay up, `turn.open`:
    // the author, 2026-12-11: "Add back the axis of mass and size after we rotate it")
    if (SCENE.turn) return SCENE.turn.open && REVEAL ? smooth((revealAt(t) - 0.8) / 0.2) : 0;
    let o = POSTER ? 1 : 0;
    for (const k of keys) {
      if (k.end - k.t < 0.4 || k.quiet) continue;   // quiet: a move with no rulers
      o = Math.max(o, smooth((t - (k.t - 0.4)) / 0.4) * (1 - smooth((t - (k.end + 0.9)) / 0.9)));
    }
    for (const p of pins) o = Math.max(o, smooth((t - p.t0) / 0.4) * (1 - smooth((t - p.t1) / 0.9)));
    // an object's guides point at the rulers, so the rulers come up with them
    for (const h of guided) o = Math.max(o, smooth((t - h.t0) / 0.4) * (1 - smooth((t - h.t1) / 0.9)));
    // (and never over the spectrum explorer or the powers-of-ten zoom: they have no chart axes)
    return o * (1 - clamp01(classicOpacity(t) * 2)) * (1 - (specFrame ? specFrame(t).show : 0)) * (1 - zoomShow(t));
  }

  // ---------- DOM ----------
  const layer = document.createElement("div");
  layer.id = "narr-layer";
  if (TEXT !== 1) layer.style.setProperty("--narr-text", TEXT);
  if (AXIS_TEXT !== 1) layer.style.setProperty("--narr-axis-text", AXIS_TEXT);
  if (WIDE !== 1) layer.classList.add("narr-wide");
  if (!RENDER) layer.classList.add("live");     // the player's own UI (renders have none)
  const track = SCENE.backings?.length ? SCENE.backings : SCENE.backing && (typeof SCENE.backing === "string" ? SCENE.backing : SCENE.backing.track);
  window.__narrCreditsSide = !!SCENE.creditsSide;
  layer.innerHTML = `${SCENE.chart3d ? '<canvas id="narr-chart3d" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;background:#000"></canvas>' : ""}<canvas id="narr-balls" hidden></canvas><svg id="narr-svg"></svg><div id="narr-clips"></div><canvas id="narr-diagram" hidden></canvas><div id="narr-cover" hidden><img alt=""></div><div id="narr-photo"><div class="np-imgs"></div><div class="np-cap"></div></div><div id="narr-caption"></div>` + creditsHTML(track) +
    (RENDER ? "" : `<div id="narr-ui"><button id="narr-play" aria-label="Play">▶</button>
      <div id="narr-title">${SCENE.title || "The Triangle of Everything"}<span>${SCENE.title ? "the triangle of everything" : "narrated tour"} · tap to play</span></div>
      <a id="narr-next" href="#" hidden></a>
      <div id="narr-speed" role="group" aria-label="Speed">${SPEEDS.map(v =>
        `<button type="button" data-speed="${v}">${v}×</button>`).join("")}</div>
      <div id="narr-chips"><button id="narr-auto" class="narr-chip" type="button" aria-pressed="true"></button>
      <button id="narr-sound" class="narr-chip" type="button" aria-pressed="true" hidden></button>
      <button id="narr-full" class="narr-chip" type="button" hidden>Full screen</button></div></div>
      <div id="narr-bar" role="slider" aria-label="Seek" tabindex="0"><div id="narr-track"><div id="narr-bar-fill"></div><div id="narr-knob"></div></div><span id="narr-time"></span></div>`);
  document.body.appendChild(layer);
  if (!document.getElementById("narr-css")) {
    const style = document.createElement("style");
    style.id = "narr-css";
    style.textContent = NARR_CSS;
    document.head.appendChild(style);
  }
  await document.fonts.load('700 38px "Barlow Condensed"').catch(() => {});
  const nsvg = d3.select("#narr-svg");
  const gUnits = nsvg.append("g").attr("class", "narr-units");
  const gEnergy = nsvg.append("g").attr("class", "narr-units narr-energy");
  const hlClip = nsvg.append("clipPath").attr("id", "narr-hl-clip").append("rect");
  const gHl = nsvg.append("g").attr("class", "narr-hl");
  const gHlFree = nsvg.append("g").attr("class", "narr-hl-free"); // axis bands: never clipped
  const gGuides = nsvg.append("g").attr("class", "narr-guides");   // the guides' values, at the rulers
  const gSketch = nsvg.append("g").attr("class", "narr-sketch");   // line drawings over a dived picture: stay up while the chart dims
  const gPop = nsvg.append("g").attr("class", "narr-pop");         // a swap cue's pop (drawPops)
  // the element circles (cue `elements`: src/narration-elements.js), under the highlights
  const elements = makeElements({ cues, d3, sx: (r) => sx(r), sy: (m) => sy(m), size: () => ({ w: layer.clientWidth, h: layer.clientHeight }), layer,
    root: nsvg.insert("g", ".narr-hl").attr("class", "narr-els"), defs: nsvg.append("defs") });
  const capEl = document.getElementById("narr-caption");
  if (SCENE.captionBottomWide && WIDE !== 1) capEl.style.bottom = SCENE.captionBottomWide;
  if (SCENE.captionBottom && WIDE === 1) capEl.style.bottom = SCENE.captionBottom;   // (a scene with an axis along the foot)

  // ---------- photo cutaways ----------
  // { at, photo: "m87" | ["hyperion", "vesta", …], caption: "what · who · when", labels?: […],
  //   obj?: dot it grows from, dur?: s (6), fit?: "cover" | "contain", kb?: [scale from, to],
  //   focus?: [x, y] (0–1 in the image, where the Ken Burns push heads),
  //   place?: true | width (fraction of the screen, default 0.78), fadeIn?: s, row?: true (several
//   pictures side by side, not stacked), labels?: [html under each], clip?: true (the pictures are
//   short .mp4 videos playing from the cue: the Hopf atoms),
  //   lens?: { icon: [cx, cy, r], photo: [cx, cy, r], size: [w, h] }
  //        | { map: [ar, ai, br, bi], r, at?: [x, y], size: [w, h] }
  //        plus fill?: true | "cover", hold?: s (0.3), fillDur?: s (1.6) — then grow:
  //        true = the disc to the screen's width, "cover" = the whole photo upright, edge to edge;
  //        turn?: 0–1, how much of the way upright a "cover" photo turns (default 1),
  //        back?: s, a filled photo shrinks back onto the picture over its last `back` s before it fades }
  // A spot on the object + a photo with `lens` = a "dive" (video/plans/visual-rules.md §3),
  // the default way to show a real photo of something that has a picture on the chart.
  // `lens`: no cut. The photo fades in through a round window laid exactly over the
  // object's own picture, scaled so the photo's disc (photo: px in the image) sits on
  // the picture's disc (icon: fractions of the icon) — like holding a lens to it.
  // A picture that isn't a disc (the Pillars of Creation) takes `map` instead: the
  // similarity q = a·p + b (complex numbers) from photo px p to icon fractions q,
  // fitted on matching features, shown through a circle of radius r (icon widths).
  // Pair it with a spot on the object and a camera move onto it.
  // Full screen (default): a black disc grows out of the object's dot until it fills the
  // frame, with the real photo inside; the photo pushes in slowly under its caption, then
  // shrinks back into the dot. `place`: the photo opens as a soft-edged round window on
  // the chart itself, over the dot, with the chart still around it (nebulae, galaxies).
  // Files: public/narration/photos/<name>.jpg (credits in video/photos/CREDITS.md).
  const PHOTO_IN = 0.9, PHOTO_OUT = 0.8;

  // ---------- dives: the camera trick ----------
  // { at, dolly: name | { obj, grow?: × | "fill" (default), size?: share of the screen's short side a
  //   "fill" picture's radius reaches (0.4), in?: s (2.4), out?: s (4) },
  //   dur?: s held all the way in (4) }
  // The object comes towards the screen while the depths behind it fall back, the
  // further the faster (painting, then dust and lines, then the other pictures),
  // blurring and darkening (app.setDolly): changing the zoom as the camera moves.
  // Then it goes back the same way over `out`. A photo with `lens` on the same object,
  // timed inside the hold, lands on the grown picture (video/plans/visual-rules.md §3).
  // "fill": the object grows to 40% of the screen's short side.
  // A photo cue with `dive: { in?, out?, grow?, size?, photoAt?, under?, mirror? }` is a whole dive in one cue: the
  // dive starts at the cue, the photo fades in once everything behind has fully fallen
  // back (in + 0.25 s; or `photoAt` s after the cue, so it's already coming in during the
  // approach), holds `dur`, fades out, and then the dive unwinds over `out`.
  const DIVE_IN = 2, DIVE_OUT = 3.5, DIVE_LEAD = 0.25;
  const diveLead = (c) => !c.dive ? 0 : c.dive.photoAt ?? (c.dive.in ?? DIVE_IN) + DIVE_LEAD;
  const dollies = [
    ...cues.filter(c => c.dolly).map(c => {
      const d = typeof c.dolly === "string" ? { obj: c.dolly } : c.dolly, tin = d.in ?? 2.4;
      return { ...d, t0: c.time, t1: c.time + tin + (c.dur ?? 4), tin, tout: d.out ?? 4 };
    }),
    // `dive.under`: the dive unwinds behind its photo while it still fills the screen, so
    // the chart is back to normal by the time the photo fades (no zoom back out to watch)
    // `dive.mirror`: the way out is the way in played backwards: the photo fades back into the
    // picture as the dive unwinds (the author, 2026-10-30: "one continuous movement… then the
    // same movement the other way"); pair it with a lens that doesn't fill and `photoAt`
    // inside the approach, so the photo comes in as the object comes forward
    ...cues.filter(c => c.photo && c.dive).map(c => {
      const d = c.dive === true ? {} : c.dive, tin = d.in ?? DIVE_IN, tout = d.out ?? DIVE_OUT;
      const held = c.time + diveLead(c) + (c.dur ?? 6);
      return { obj: c.obj, grow: d.grow, size: d.size, t0: c.time, tin, tout,
        t1: d.under ? Math.max(c.time + tin, held - tout) : held + (d.mirror ? 0 : c.fadeOut ?? PHOTO_OUT) };
    }),
  ];
  let dollyOn = false;
  function drawDolly(t) {
    const d = dollies.find(q => t >= q.t0 && t < q.t1 + q.tout);
    // the narration's own marks (callouts, rulers) step back with the chart
    const marks = [gHl, gHlFree, gGuides, gUnits];
    if (!d) { if (dollyOn) { app.setDolly?.(null); marks.forEach(g => g.style("opacity", null)); dollyOn = false; } return; }
    const k = t < d.t1 ? d3.easeCubicInOut(clamp01((t - d.t0) / d.tin))
      : 1 - d3.easeCubicInOut(clamp01((t - d.t1) / d.tout));
    let grow = d.grow ?? "fill";
    if (grow === "fill") grow = Math.max(1, Math.min(layer.clientWidth, layer.clientHeight) * (d.size ?? 0.4) / (app.iconRadius?.(d.obj) || 20));
    app.setDolly?.({ name: d.obj, k, grow });
    marks.forEach(g => g.style("opacity", (1 - k).toFixed(3)));
    dollyOn = true;
  }
  const photoUrl = (n, clip) => `${import.meta.env.BASE_URL}narration/photos/${n}.${clip ? "mp4" : "jpg"}`;
  const photos = cues.filter(c => c.photo).map(c => ({ ...c, names: [].concat(c.photo),
    t0: c.time + diveLead(c), t1: c.time + diveLead(c) + (c.dur ?? 6) }));
  const photoImgs = new Map();
  for (const p of photos) for (const n of p.names) if (!p.clip && !photoImgs.has(n)) {
    const im = new Image(); im.decoding = "sync"; im.src = photoUrl(n); photoImgs.set(n, im);
  }
  // (a pixels diagram's photograph too: pending() waits for it like the others)
  for (const c of cues) for (const h of c.hl || []) if (h.pixels?.photo && !photoImgs.has(h.pixels.photo)) {
    const im = new Image(); im.decoding = "sync"; im.src = photoUrl(h.pixels.photo); photoImgs.set(h.pixels.photo, im);
  }
  for (const c of cues) for (const h of c.hl || []) for (const n of h.pixels?.photos || []) if (!photoImgs.has(n)) {
    const im = new Image(); im.decoding = "sync"; im.src = `${import.meta.env.BASE_URL}narration/photos/${n}`; photoImgs.set(n, im);
  }
  // ---------- the opening cover (scene `cover: { src, size: [w, h], frame: [x0, y0, x1, y1],
  // r: [r0, r1], m: [m0, m1], hole: [x0, y0, x1, y1], from, dur, fade, bg, surround }`): a picture of the
  // page the classic figure comes from (a journal cover) with the figure's box (`hole`, in
  // its px) cut out, so the live figure shows through it. It starts at `from` of the
  // stage's width (1), centred on `surround`, and zooms in for `dur` s, the figure's camera following it
  // (its plot, `frame`, spans log radius r and log mass m), until the plot is where the
  // scene's camera has it at `dur`; then the cover keeps to the figure and fades over
  // `fade` s. While it zooms the figure is shown whole, as laid out (as on the page), and
  // scaled on screen with the cover (its frame and axes don't zoom with the camera); then
  // its camera eases into the scene's over COVER_BLEND s ----------
  const COVER_BLEND = 1.5;
  let classicView = null;   // the figure's camera as last drawn
  const COVER = SCENE.cover;
  const coverEl = document.getElementById("narr-cover"), coverImg = coverEl.querySelector("img");
  if (COVER) {
    const [w, h] = COVER.size, [a, b, c, d] = COVER.hole;
    coverEl.hidden = false; coverEl.style.background = "none"; coverImg.src = photoUrl(COVER.src);
    // around it the dark of the stage (a shadow's spread), where it starts small, far off
    const F = 1e5;
    Object.assign(coverImg.style, { width: `${w}px`, height: `${h}px`, background: COVER.bg || "#000",
      boxShadow: `0 0 0 ${F}px ${COVER.surround || "#05051a"}`,
      clipPath: `polygon(evenodd, ${-F}px ${-F}px, ${F}px ${-F}px, ${F}px ${F}px, ${-F}px ${F}px, ${-F}px ${-F}px, ` +
        `${a}px ${b}px, ${c}px ${b}px, ${c}px ${d}px, ${a}px ${d}px, ${a}px ${b}px)` });
  }
  /** The cover's place at t (layer px: scales sx, sy and offset tx, ty), and the figure's
   *  view that puts the plot under the cover's own; null without a figure to follow. */
  function coverPose(t) {
    const rect = classicRect();
    if (!rect?.width) return null;
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
    const SW = layer.clientWidth, SH = layer.clientHeight;
    const [w, h] = COVER.size, [x0, y0, x1, y1] = COVER.frame, [r0, r1] = COVER.r, [m0, m1] = COVER.m;
    const ppdX = (x1 - x0) / (r1 - r0), asp = ppdX / ((y1 - y0) / (m1 - m0));   // its decades made square
    const W = rect.width / scl, ccx = (rect.x + rect.width / 2 - lr.x) / scl, ccy = (rect.y + rect.height / 2 - lr.y) / scl;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rc = (r0 + r1) / 2, mc = (m0 + m1) / 2;
    // the end: the plot as the figure shows it at `dur` (whole), and after it as it moves on
    const v = t < COVER.dur ? classicFullView() : classicView;
    if (!v) return null;
    const ppd1 = W / v.span;
    // `from`: its first size, a share of the frame it fits (its width on a phone, its height at 16:9)
    const s0 = Math.min(SW / w, SH / (h * asp)) * (COVER.from ?? 1), s1 = ppd1 / ppdX, k = smooth(clamp01(t / COVER.dur));
    const sx = s0 * (s1 / s0) ** k, ppd = sx * ppdX;                            // a steady zoom
    // the plot's centre travels in a straight line on screen
    const px = (1 - k) * (SW / 2 + (cx - w / 2) * s0) + k * (ccx + (rc - v.r) * ppd1);
    const py = (1 - k) * ((SH - h * s0 * asp) / 2 + cy * s0 * asp) + k * (ccy - (mc - v.m) * ppd1);
    // the figure, at the end's camera, carried from the end's place to the cover's now
    const f = sx / s1, ex = ccx + (rc - v.r) * ppd1, ey = ccy - (mc - v.m) * ppd1;
    return { sx, sy: sx * asp, tx: px - cx * sx, ty: py - cy * sx * asp,
      fig: { f, dx: px - ccx - f * (ex - ccx), dy: py - ccy - f * (ey - ccy) } };
  }
  function coverView(t) {
    if (!COVER || t >= COVER.dur + COVER_BLEND) return null;
    const full = classicFullView();
    if (!full || t < COVER.dur) return full;
    const k = smooth((t - COVER.dur) / COVER_BLEND), v = camera(t).view;
    return { r: full.r + (v.r - full.r) * k, m: full.m + (v.m - full.m) * k, span: full.span * (v.span / full.span) ** k };
  }
  function drawCover(t) {
    if (!COVER) return;
    const a = 1 - smooth((t - COVER.dur) / (COVER.fade ?? 0.8));
    const p = a > 0.001 && classicOpacity(t) > 0 ? coverPose(t) : null;
    coverEl.style.visibility = p ? "visible" : "hidden";
    if (!p) return;
    coverImg.style.transform = `translate(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px) scale(${p.sx.toFixed(5)}, ${p.sy.toFixed(5)})`;
    if (t < COVER.dur) classicScreen(p.fig.f.toFixed(5), p.fig.dx.toFixed(2), p.fig.dy.toFixed(2));
    coverEl.style.opacity = a.toFixed(3);
  }
  const photoEl = document.getElementById("narr-photo");
  const photoBox = photoEl.querySelector(".np-imgs"), photoCap = photoEl.querySelector(".np-cap");
  let photoShown = null;
  function drawPhoto(t) {
    const p = photos.find(q => t >= q.t0 && t < q.t1 + (q.fadeOut ?? PHOTO_OUT));
    // fadeIn / fadeOut: s, for a slower reveal or return than the defaults
    const reveal = p ? smooth((t - p.t0) / (p.fadeIn ?? PHOTO_IN)) * (1 - smooth((t - p.t1) / (p.fadeOut ?? PHOTO_OUT))) : 0;
    if (reveal <= 0.001) { photoEl.style.visibility = "hidden"; return; }
    const SW = layer.clientWidth, SH = layer.clientHeight;
    if (photoShown !== p) {
      photoShown = p;
      // several pictures: one above the other, or side by side with `row: true`
      photoBox.className = "np-imgs" + (p.names.length > 1 ? " np-stack" + (p.row ? " np-row" : "") : "");
      // `clip: true`: the pictures are short videos (public/narration/photos/<name>.mp4), playing from
      // the cue on, frame-exact in the renderer (syncClips)
      photoBox.innerHTML = p.names.map((n, i) => `<figure>${p.clip ? `<video src="${photoUrl(n, true)}" muted playsinline preload="auto"></video>` : `<img src="${photoUrl(n)}" alt="">`}` +
        (p.labels?.[i] ? `<figcaption>${p.labels[i]}</figcaption>` : "") + `</figure>`).join("");
      photoBox.querySelectorAll("img").forEach(im => { im.style.objectFit = p.fit || (p.names.length > 1 ? "contain" : "cover"); im.style.filter = ""; });
      const [what, ...rest] = (p.caption || "").split(" · ");
      photoCap.innerHTML = p.caption ? `<b>${what}</b>${rest.join(" · ")}` : "";
    }
    if (p.clip) syncClips(p, t);
    // grow from the object's dot (or the middle), on the camera as it is now
    let cx = SW / 2, cy = SH / 2;
    const o = p.obj && objByName.get(p.obj);
    if (o) { cx = Math.min(SW, Math.max(0, sx(o.logR))); cy = Math.min(SH, Math.max(0, sy(o.logM))); }
    photoEl.style.visibility = "visible";
    photoEl.style.opacity = "";
    photoEl.style.maskSize = photoEl.style.webkitMaskSize = photoEl.style.maskPosition = photoEl.style.webkitMaskPosition = "";
    photoEl.style.maskRepeat = photoEl.style.webkitMaskRepeat = "";
    const lensBox = p.lens && app.iconRect?.(p.obj);
    if (p.lens && !lensBox) { photoEl.style.visibility = "hidden"; return; }
    if (lensBox) {
      const lr = layer.getBoundingClientRect(), scl = lr.width / SW;
      const bx = (lensBox.x - lr.x) / scl, by = (lensBox.y - lr.y) / scl, bw = lensBox.w / scl, bh = lensBox.h / scl;
      const [iw, ih] = p.lens.size;
      // photo px → icon fractions, as a complex similarity q = a·p + b
      let ar, ai, br, bi, qx, qy, R;
      if (p.lens.map) {
        [ar, ai, br, bi] = p.lens.map;
        const [ax, ay] = p.lens.at || [0.5, 0.5];   // window centre, icon fractions
        qx = bx + bw * ax; qy = by + bh * ay; R = bw * (p.lens.r ?? 0.44);
      } else {
        const [icx, icy, ir] = p.lens.icon, [pcx, pcy, pr] = p.lens.photo;
        ar = ir / pr; ai = 0; br = icx - pcx * ar; bi = icy - pcy * ar;
        qx = bx + bw * icx; qy = by + bh * icy; R = bw * ir * 1.03;
      }
      // screen = icon box ∘ similarity, as one CSS matrix on the full-size image
      let mtx = [bw * ar, bh * ai, -bw * ai, bh * ar, bx + bw * br, by + bh * bi];
      let fillK = 0;   // how far the fill has gone: the backdrop turns black with it
      // fill: once the photo sits on the picture, it grows and moves to the middle
      // until its disc spans the screen (over fillDur s, after a short hold)
      // back: s — and before it fades, it shrinks back onto the picture the same way (the
      // dive in reversed: the author, 2026-10-29), so the fade lands on the picture as it was
      const back = p.lens.back ? 1 - d3.easeCubicInOut(clamp01((t - p.t1 + p.lens.back) / p.lens.back)) : 1;
      const g = p.lens.fill ? back * d3.easeCubicInOut(clamp01((t - p.t0 - (p.fadeIn ?? PHOTO_IN) - (p.lens.hold ?? 0.3)) / (p.lens.fillDur ?? 1.6))) : 0;
      if (p.lens.fill === "cover") {
        // the whole photo, upright, covering the screen: turn, scale and slide from
        // the lens (photo point under the lens centre → there) to the cover (photo
        // centre → screen centre); scale interpolated in log, so the growth is even
        const S0 = Math.hypot(mtx[0], mtx[1]), th0 = Math.atan2(mtx[1], mtx[0]);
        const det = mtx[0] * mtx[3] - mtx[1] * mtx[2];
        const dx = qx - mtx[4], dy = qy - mtx[5];
        const P0 = [(mtx[3] * dx - mtx[2] * dy) / det, (-mtx[1] * dx + mtx[0] * dy) / det];   // photo px under the lens centre
        // turn: how much of the way upright it turns (default all of it); what's left of the
        // tilt needs a bigger photo to still cover the screen
        const thEnd = th0 * (1 - (p.lens.turn ?? 1)), cE = Math.abs(Math.cos(thEnd)), sE = Math.abs(Math.sin(thEnd));
        const S1 = Math.max((SW * cE + SH * sE) / iw, (SW * sE + SH * cE) / ih), P1 = [iw / 2, ih / 2], Q1 = [SW / 2, SH / 2];
        const S = S0 * (S1 / S0) ** g, th = th0 + (thEnd - th0) * g;
        const Px = P0[0] + (P1[0] - P0[0]) * g, Py = P0[1] + (P1[1] - P0[1]) * g;
        const Qx = qx + (Q1[0] - qx) * g, Qy = qy + (Q1[1] - qy) * g;
        const c = S * Math.cos(th), s = S * Math.sin(th);
        mtx = [c, s, -s, c, Qx - c * Px + s * Py, Qy - s * Px - c * Py];
        qx = Qx; qy = Qy; R = R + (Math.hypot(SW, SH) - R) * g; fillK = g;
      } else if (p.lens.fill) {
        const Rt = Math.min(SW * 0.47, SH * 0.36), cx2 = SW / 2, cy2 = SH * 0.44;
        const R2 = R + (Rt - R) * g, nx = qx + (cx2 - qx) * g, ny = qy + (cy2 - qy) * g, k = R2 / R;
        mtx = [k * mtx[0], k * mtx[1], k * mtx[2], k * mtx[3], nx + k * (mtx[4] - qx), ny + k * (mtx[5] - qy)];
        qx = nx; qy = ny; R = R2; fillK = g;
      }
      // a filling lens takes the whole screen to black as it grows (whatever the cues
      // underneath do); otherwise only the lens and the caption show
      photoEl.style.background = p.lens.fill ? "#000" : "transparent";
      photoEl.style.clipPath = "none";
      photoEl.style.opacity = reveal.toFixed(3);
      // the lens, plus the caption's strip so the caption isn't masked away
      const cap = photoCap.getBoundingClientRect(), capY = (cap.y - lr.y) / scl - 6, capH = cap.height / scl + 12;
      // a filling lens goes to black with the photo's fade-in, before it grows
      if (p.lens.fill) fillK = Math.max(fillK, 0.5 * back * smooth((t - p.t0) / (p.fadeIn ?? PHOTO_IN)));
      const a = (Math.min(1, fillK * 2)).toFixed(3);
      const m = `radial-gradient(circle ${R.toFixed(1)}px at ${qx.toFixed(1)}px ${qy.toFixed(1)}px, #000 88%, transparent 100%), linear-gradient(#000, #000)` +
        (fillK > 0 ? `, linear-gradient(rgba(0,0,0,${a}), rgba(0,0,0,${a}))` : "");
      photoEl.style.maskImage = photoEl.style.webkitMaskImage = m;
      photoEl.style.maskSize = photoEl.style.webkitMaskSize = `100% 100%, 100% ${capH.toFixed(1)}px` + (fillK > 0 ? ", 100% 100%" : "");
      photoEl.style.maskPosition = photoEl.style.webkitMaskPosition = `0 0, 0 ${capY.toFixed(1)}px` + (fillK > 0 ? ", 0 0" : "");
      photoEl.style.maskRepeat = photoEl.style.webkitMaskRepeat = "no-repeat";
      mtx = mtx.map(v => +v.toFixed(5));
      Object.assign(photoBox.style, { left: "0", top: "0", width: `${iw}px`, height: `${ih}px`, right: "auto", bottom: "auto",
        transformOrigin: "0 0", transform: `matrix(${mtx.join(",")})` });
      // the photo takes its picture's colours (the black holes' mass-ordered palette),
      // so the dive doesn't change hue as it lands
      const tint = blackHoleFilter(objByName.get(p.obj)?.slug) || "";
      photoBox.querySelectorAll("img").forEach(im => { im.style.objectFit = "fill"; im.style.filter = tint; });
      photoCap.style.opacity = (smooth((t - p.t0 - PHOTO_IN * 0.6) / 0.5) * (1 - smooth((t - p.t1 + 0.3) / 0.4))).toFixed(3);
      return;
    } else if (p.place) {
      // a round window on the chart: centred on the dot, pulled towards the middle so it fits
      const R = SW * (p.place === true ? 0.78 : p.place) / 2 * reveal ** 0.8;
      const wx = Math.min(SW - R - 4, Math.max(R + 4, cx)), wy = Math.min(SH * 0.78 - R, Math.max(SH * 0.16 + R, cy));
      const qx = cx + (wx - cx) * reveal, qy = cy + (wy - cy) * reveal;
      photoEl.style.background = "transparent";
      photoEl.style.clipPath = "none";
      const m = `radial-gradient(circle ${R.toFixed(1)}px at ${qx.toFixed(1)}px ${qy.toFixed(1)}px, #000 82%, transparent 100%)`;
      photoEl.style.maskImage = photoEl.style.webkitMaskImage = m;
      Object.assign(photoBox.style, { left: `${(qx - R).toFixed(1)}px`, top: `${(qy - R).toFixed(1)}px`,
        width: `${(2 * R).toFixed(1)}px`, height: `${(2 * R).toFixed(1)}px`, right: "auto", bottom: "auto" });
    } else {
      const far = Math.hypot(Math.max(cx, SW - cx), Math.max(cy, SH - cy));
      photoEl.style.background = "";
      photoEl.style.maskImage = photoEl.style.webkitMaskImage = "none";
      Object.assign(photoBox.style, { left: "0", top: "0", width: "100%", height: "100%" });
      photoEl.style.clipPath = `circle(${(12 + (far - 12) * reveal ** 1.4).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    }
    // Ken Burns: a slow push towards the focus point over the whole cutaway
    const [k0, k1] = p.kb || [1, 1.12], [fx, fy] = p.focus || [0.5, 0.5];
    const k = clamp01((t - p.t0) / (p.t1 + PHOTO_OUT - p.t0));
    const sc = k0 + (k1 - k0) * (0.5 - Math.cos(Math.PI * k) / 2);
    photoBox.style.transformOrigin = `${(fx * 100).toFixed(2)}% ${(fy * 100).toFixed(2)}%`;
    photoBox.style.transform = `scale(${sc.toFixed(4)})`;
    photoCap.style.opacity = (smooth((t - p.t0 - PHOTO_IN * 0.6) / 0.5) * (1 - smooth((t - p.t1 + 0.3) / 0.4))).toFixed(3);
  }

  // a clip cutaway's videos follow the narration's clock: the renderer seeks each frame exactly
  // (pending() waits for the seek); the live player lets them play and only corrects a drift
  function syncClips(p, t) {
    let live = false;
    try { live = !RENDER && !audio.paused; } catch {}
    for (const v of photoBox.querySelectorAll("video")) {
      const want = Math.max(0, Math.min((v.duration || 1e9) - 0.04, t - p.t0));
      if (RENDER || !live) {
        if (!v.paused) v.pause();
        if (Math.abs(v.currentTime - want) > 0.001) v.currentTime = want;
      } else {
        if (Math.abs(v.currentTime - want) > 0.25) v.currentTime = want;
        if (v.paused && want < (v.duration || 1e9) - 0.05) v.play().catch(() => {});
      }
    }
  }

  let curT = 0;
  const sx = (r) => app.plot().x + app.px(r);
  const sy = (m) => app.plot().y + app.py(m);

  // callout label fade: 0 = every chart label shown, 1 = only the highlighted objects'
  const grown = new Map(); // spotlit pictures grown, by name → factor
  let nearbyOn = false;    // a `nearby` close-up is on (catalogue names shown)
  let labelFade = 0, labelFadeT = null, labelFadeSent = 0, labelFocusNames = [], labelFocusKey = "";
  // the tags placed this frame (drawObj), so no tag lands on another or on a chart label
  let tagBoxes = [];
  function drawHighlights(t) {
    tagBoxes = [];
    applyIcons(t);
    applyDensity(t);
    applyFocus(t);
    applyLabels(t);
    applyOverlays(t);
    applySwap(t);
    drawPops(t);
    // over the classic figure, keep highlights inside its plot frame
    const fr = classicOpacity(t) > 0.5 ? classicFrameClient() : null;
    if (fr) {
      const lr = layer.getBoundingClientRect(), sc = lr.width / layer.clientWidth;
      hlClip.attr("x", (fr.x - lr.x) / sc).attr("y", (fr.y - lr.y) / sc).attr("width", fr.w / sc).attr("height", fr.h / sc);
      gHl.attr("clip-path", "url(#narr-hl-clip)");
    } else gHl.attr("clip-path", null);
    const live = highlights.filter(h => t >= h.t0 - 0.01 && t < h.t1 + Math.max(0.5, h.out ?? 0));
    elements.setDim(live.filter(h => t < h.t1));
    elements.draw(t);
    const join = (grp, data) => {
      const g = grp.selectAll("g.hl").data(data, d => d.id);
      g.exit().remove();
      return g.enter().append("g").attr("class", "hl").merge(g);
    };
    const axisHls = live.filter(h => h.axis);
    // axis highlights and full-screen cards stay unclipped, over the classic figure too
    join(gHlFree, live.filter(h => h.axis || h.card)).each(function (h) {
      const el = d3.select(this);
      el.selectAll("*").remove();
      const age = t - h.t0;
      if (h.card) { el.attr("opacity", 1); drawCard(el, h, age, fr); return; }
      el.attr("opacity", smooth(age / 0.45) * (1 - smooth((t - h.t1) / 0.5)));
      drawAxis(el, h, age, fr);
    });
    swellAxisNumbers(fr ? axisHls : [], t);
    // a sketched dive's picture fades once its outline is drawn, so the later drawings stand
    // alone, and comes back after the last one
    if (dollyOn) {
      const sk = highlights.filter(h => h.sketch), first = sk[0], last = sk[sk.length - 1];
      const f = first ? smooth((t - first.t0 - (first.draw ?? 0.9) - 0.2) / 0.6) * (1 - smooth((t - last.t1) / 0.5)) : 0;
      app.setDollyOpacity?.(1 - f);
    }
    // line drawings over a picture (a dive's): in their own layer, which doesn't dim with the chart
    join(gSketch, live.filter(h => h.sketch || h.blow)).each(function (h) {
      const el = d3.select(this);
      el.selectAll("*").remove();
      if (h.blow) { el.attr("opacity", smooth((t - h.t0) / 0.6) * (1 - smooth((t - h.t1) / 0.6))); drawBlow(el, h, t - h.t0, t); return; }
      // one level hands straight over to the next (same towers, same places); only the
      // first fades in and the last fades out
      const next = highlights.some(q => q.sketch === h.sketch && Math.abs(q.t0 - h.t1) < 0.05);
      const prev = highlights.some(q => q.sketch === h.sketch && Math.abs(q.t1 - h.t0) < 0.05);
      el.attr("opacity", (prev ? 1 : smooth((t - h.t0) / 0.3)) * (next ? (t < h.t1 ? 1 : 0) : 1 - smooth((t - h.t1) / 0.6)));
      drawSketch(el, h, t - h.t0);
    });
    drawDiagram(live, t);
    drawTraces(t);
    join(gHl, live.filter(h => !h.axis && !h.card && !h.sketch && !h.blow && !isTrace(h))).each(function (h) {
      const el = d3.select(this);
      el.selectAll("*").remove();
      const age = t - h.t0;
      let op = smooth(age / 0.45) * (1 - smooth((t - h.t1) / 0.5));
      // a dying star handing over to its split: the swing stops dead at the hand-over and
      // the split starts at full strength from the same spot (a cross-fade showed two
      // stars, one still moving, which read as a jump)
      if (h.split) op = t >= h.t0 ? 1 - smooth((t - h.t1) / 0.5) : 0;
      else if (h.swing && h.core && t >= h.t1 && highlights.some(q => q.split && Math.abs(q.t0 - h.t1) < 0.05)) op = 0;
      // a lit path named again by the next cue hands straight over, no fade between them
      if (h.path) {
        if (h.since < h.t0 - 0.01) op = t >= h.t0 ? 1 - smooth((t - h.t1) / 0.5) : 0;
        if (t >= h.t1 && highlights.some(q => q !== h && q.path && q.since === h.since && q.t0 > h.t0)) op = 0;
      }
      // a density line named again by the next cue stays as it is: no fade and no drawing out again (the author,
      // 2026-11-11, 5a: "you don't need to reanimate the density lines you've already animated")
      if (h.density != null) {
        if (h.since < h.t0 - 0.01) op = t >= h.t0 ? 1 - smooth((t - h.t1) / 0.5) : 0;
        if (t >= h.t1 && highlights.some(q => q !== h && q.density === h.density && q.since === h.since && q.t0 > h.t0)) op = 0;
      }
      // a wave panel or a moving picture named again by the next cue (`chain`) carries on: only the first fades in
      if (h.chain) {
        const prev = highlights.some(q => q !== h && q.chain === h.chain && Math.abs(q.t1 - h.t0) < 0.05);
        const next = highlights.some(q => q !== h && q.chain === h.chain && Math.abs(q.t0 - h.t1) < 0.05);
        op = (prev ? (t >= h.t0 ? 1 : 0) : smooth(age / 0.45)) * (next ? (t < h.t1 ? 1 : 0) : 1 - smooth((t - h.t1) / 0.5));
      }
      el.attr("opacity", op);
      h.op = op;
      if (h.el) elements.drawHl(el, h, age);
      else if (h.level != null) drawLevel(el, h, age);
      else if (h.obj) drawObj(el, h, age);
      else if (h.spot) drawSpot(el, h, age);
      else if (h.line) drawLine(el, LINES[h.line], h, age);
      else if (h.density != null) drawLine(el, { pts: densitySegment(h.density), color: "#ffab40" }, h, t - (h.since ?? h.t0));
      else if (h.trend) drawLine(el, { pts: h.slide ? h.trend.map(([r, m]) => [r + h.slide.dr * smooth((age - (h.slide.at ?? 0)) / (h.slide.dur ?? 1)), m]) : h.trend, color: h.color || "#ffd54f" }, h, age);   // a trend line: [[r, m], …]
      else if (h.side) drawSide(el, h);
      else if (h.arrow) drawArrow(el, h, age);
      else if (h.swing) drawSwing(el, h, age);
      else if (h.split) drawSplit(el, h, age);
      else if (h.poly) drawPoly(el, h, age);
      else if (h.title) drawTitle(el, h, age);
      else if (h.mark) drawMark(el, h, age);
      else if (h.dust) drawDustCat(el, h, age);
      else if (h.ellipse) drawEllipse(el, h, age);
      else if (h.figText) drawFigText(el, h, age);
      else if (h.window) drawWindow(el, h, age);
      else if (h.cross) drawCross(el, h, t - (h.since ?? h.t0));
      else if (h.x) drawX(el, h, age);
      else if (h.score) drawScore(el, h, age);
      else if (h.text) drawText(el, h, age);
      else if (h.pic) drawPic(el, h, age, t);
      else if (h.wave) drawWave(el, h, t);
      else if (h.clip) drawClipHl(h, t);
      else if (h.fly) drawFly(el, h, age);
      else if (h.pixels) drawPixels(el, h, age);
      else if (h.key) drawKey(el, h, age);
      else if (h.path) drawPath(el, h, age);
    });
    // While a callout is on screen, the chart's other labels step back: only the
    // highlighted objects keep theirs (the rest come back between callouts).
    // Catalogue dots the scene points at show their pictures (boats, the Eiffel
    // Tower…); a spotlight grows its object's picture as a hover would.
    const named = [...live.flatMap(h => [h.obj, h.spot]), ...traceRuns.filter(r => t >= r.t0 - 0.01 && t < r.t1 + TRACE_OUT + 0.1).map(r => r.name)]
      .filter(n => n && objByName.get(n)?.dust);
    app.setDustPictures?.(named.length ? [...new Set(named)] : null);
    // grown pictures: a spotlight's (by its factor), and an object's only when its cue asks
    // (`grow`); a named object gets a halo instead (drawHalos)
    const grows = new Map(live.filter(h => h.obj && h.grow && t >= h.t0 && t < h.t1).map(h => [h.obj, h.grow]));
    for (const h of live) if (h.spot && t < h.t1) grows.set(h.spot, h.grow ?? 2.2);
    // (only marked done once the picture is there to grow, so a late picture still grows)
    for (const [n, k] of grows) if (grown.get(n) !== k && app.growIcon?.(n, k)) grown.set(n, k);
    for (const n of [...grown.keys()]) if (!grows.has(n)) { grown.delete(n); app.growIcon?.(n, 1); }
    // The fade follows the narration clock (0.5 s), so the renderer's frames match playback.
    dropClips(live);
    drawHalos(live, t);
    drawGuides(live, t);
    drawExtents(live, t);
    app.drawUnderLines?.(underLines.splice(0), underDots.splice(0));
    app.setDotBoost?.(pathBoosts.splice(0));
    // a close-up cue with `nearby: true` keeps its surroundings named: no fade, catalogue names on
    const hlNow = hlCues.filter(c => c.time <= t).at(-1);
    const nearby = !!hlNow?.nearby;
    if (nearby !== nearbyOn) { nearbyOn = nearby; app.setDustLabels?.(nearby); }
    const callout = !nearby && (!gHl.select("text").empty() || !gHlFree.select("text").empty());
    if (callout) labelFocusNames = live.filter(h => h.obj).map(h => h.obj);
    const dt = labelFadeT == null ? Infinity : Math.abs(t - labelFadeT);
    labelFadeT = t;
    const target = callout ? 1 : 0;
    labelFade = dt > 1 ? target : labelFade + Math.sign(target - labelFade) * Math.min(Math.abs(target - labelFade), dt / 0.5);
    const amount = smooth(labelFade);
    if (Math.abs(amount - labelFadeSent) > 0.002 || labelFocusNames.join("|") !== labelFocusKey) {
      labelFadeSent = amount; labelFocusKey = labelFocusNames.join("|");
      app.setLabelFocus?.(amount > 0.001 ? labelFocusNames : null, amount);
    }
  }
  /** A glowing band over one axis: { axis: "left"|"right"|"top"|"bottom", label? }.
   *  Over the classic figure the band covers that side's tick labels, just
   *  outside the plot frame; on the map it hugs the screen edge (or the size
   *  ruler, for "bottom"). */
  function drawAxis(el, h, age, frClient) {
    const SW = layer.clientWidth, SH = layer.clientHeight;
    let box;
    if (frClient) {
      const lr = layer.getBoundingClientRect(), sc = lr.width / SW;
      box = { x: (frClient.x - lr.x) / sc, y: (frClient.y - lr.y) / sc, w: frClient.w / sc, h: frClient.h / sc };
    } else {
      const yR = SH * (SCENE.rulerY ?? RULER_Y);
      box = { x: 34, y: 18, w: SW - 68, h: yR - 18 };
    }
    const T = frClient ? 44 : 30;   // band thickness
    const side = h.axis;
    const r = side === "left" ? { x: box.x - T, y: box.y, w: T, h: box.h }
      : side === "right" ? { x: box.x + box.w, y: box.y, w: T, h: box.h }
      : side === "top" ? { x: box.x, y: box.y - T, w: box.w, h: T }
      : { x: box.x, y: box.y + box.h, w: box.w, h: T };
    const col = h.color || AXIS_GLOW;
    const grow = d3.easeCubicOut(clamp01(age / 0.7));
    const vert = side === "left" || side === "right";
    // On the map there are no tick numbers to swell: a soft glow runs along
    // that edge instead, growing from the middle outwards.
    if (!frClient) {
      const gr = vert ? { x: r.x, y: r.y + r.h * (1 - grow) / 2, w: r.w, h: r.h * grow }
        : { x: r.x + r.w * (1 - grow) / 2, y: r.y, w: r.w * grow, h: r.h };
      el.append("rect").attr("x", gr.x).attr("y", gr.y).attr("width", gr.w).attr("height", gr.h)
        .attr("rx", T / 2).attr("fill", col).attr("opacity", 0.35).attr("filter", "url(#narr-soft)");
    }
    if (!h.label) return;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    // label sits inside the plot, next to the band, so it never leaves the stage
    const lx = side === "left" ? r.x + r.w + 14 : side === "right" ? r.x - 14 : cx;
    const ly = side === "top" ? r.y + r.h + 26 : side === "bottom" ? r.y - 12 : cy;
    const rot = side === "left" ? 90 : side === "right" ? -90 : 0;
    el.append("text").attr("class", "narr-axislabel").attr("text-anchor", "middle")
      .attr("transform", `translate(${lx},${ly}) rotate(${rot})`)
      .attr("fill", col).attr("opacity", grow).text(h.label.toUpperCase());
  }
  /** Over the classic figure, an axis highlight acts on the figure's own tick
   *  numbers: they swell one after another along the axis (a wave of about a
   *  second), then stay a little larger, each over a blurred yellow disk. */
  function swellAxisNumbers(hls, t) {
    const ax = classicAxisNumbers();
    if (!ax) return;
    const fx = new Map();               // number → { s: extra scale, g: glow }
    for (const h of hls) {
      const age = t - h.t0, fade = smooth(age / 0.3) * (1 - smooth((t - h.t1) / 0.5));
      const nums = ax.nums.filter(n => n.getAttribute("data-side") === h.axis);
      const vert = h.axis === "left" || h.axis === "right";
      // the wave runs up a vertical axis, left to right along a horizontal one
      nums.sort((a, b) => vert ? +b.getAttribute("y") - +a.getAttribute("y") : +a.getAttribute("x") - +b.getAttribute("x"));
      nums.forEach((n, i) => {
        const u = age - 0.9 * i / Math.max(1, nums.length - 1);
        const bump = Math.sin(Math.PI * clamp01(u / 0.45));
        const s = (0.3 * smooth(u / 0.3) + 0.4 * bump) * fade;
        const g = (0.55 * smooth(u / 0.3) + 0.45 * bump) * fade;
        const prev = fx.get(n);
        if (!prev || prev.s < s) fx.set(n, { s, g });
      });
    }
    // An SVG transform attribute, not CSS: Safari mis-places CSS transforms
    // on SVG text (the numbers drifted off or vanished there).
    const disks = [];
    for (const n of ax.nums) {
      const e = fx.get(n);
      if (!e || e.s < 0.001) { n.removeAttribute("transform"); continue; }
      const b = n.getBBox(), k = 1 + e.s, side = n.getAttribute("data-side");
      // grow away from the axis line, so the ticks stay clear
      const ox = side === "left" ? b.x + b.width : side === "right" ? b.x : b.x + b.width / 2;
      const oy = side === "top" ? b.y + b.height : side === "bottom" ? b.y : b.y + b.height / 2;
      n.setAttribute("transform", `translate(${ox} ${oy}) scale(${k}) translate(${-ox} ${-oy})`);
      if (e.g > 0.005) disks.push({ x: ox + (b.x + b.width / 2 - ox) * k, y: oy + (b.y + b.height / 2 - oy) * k,
        r: Math.max(b.width, b.height) * 0.62 * k, g: e.g });
    }
    ax.glow.selectAll("circle").data(disks).join("circle")
      .attr("cx", d => d.x).attr("cy", d => d.y).attr("r", d => d.r)
      .attr("fill", AXIS_GLOW).attr("opacity", d => 0.75 * d.g).attr("filter", "url(#cl-glow-blur)");
  }
  /** One object in the spotlight: { spot: name, grow?: 2.2, dim?: 0.6 } — its
   *  picture grows as on hover and everything around it dims. */
  function drawSpot(el, h, age) {
    const o = objByName.get(h.spot);
    if (!o) return;
    const x = sx(o.logR), y = sy(o.logM);
    const SW = layer.clientWidth, SH = layer.clientHeight;
    const hole = ((app.iconRadius?.(h.spot) || 20) * (h.grow ?? 2.2)) * 1.1 + 12;
    const far = Math.hypot(Math.max(x, SW - x), Math.max(y, SH - y)) + 10;
    const id = `narr-spot-${h.id}`;
    const g = el.append("radialGradient").attr("id", id).attr("gradientUnits", "userSpaceOnUse")
      .attr("cx", x).attr("cy", y).attr("r", far);
    g.append("stop").attr("offset", 0).attr("stop-color", "#05051a").attr("stop-opacity", 0);
    g.append("stop").attr("offset", hole / far).attr("stop-color", "#05051a").attr("stop-opacity", 0);
    g.append("stop").attr("offset", Math.min(1, (hole + 60) / far)).attr("stop-color", "#05051a").attr("stop-opacity", h.dim ?? 0.6);
    g.append("stop").attr("offset", 1).attr("stop-color", "#05051a").attr("stop-opacity", h.dim ?? 0.6);
    el.append("rect").attr("x", 0).attr("y", 0).attr("width", SW).attr("height", SH)
      .attr("fill", `url(#${id})`).attr("opacity", smooth(age / 0.8));
  }
  const bare = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  function ownLabelShown(o, label) {
    const t = [...document.querySelectorAll("#chart text.obj-label")].find(n => n.__data__?.name === o.name);
    return !!t && bare(t.textContent) === bare(label) && t.getAttribute("display") !== "none";
  }
  function drawObj(el, h, age) {
    const o = objByName.get(h.obj);
    if (!o) return;
    const x = sx(o.logR), y = sy(o.logM);
    const col = h.color || objColor(o);
    const pop = 0.6 + 0.4 * d3.easeBackOut(clamp01(age / 0.5));
    // 1.5× the old 17 px default, and always clear of the object's own picture
    // The object itself is marked by its halo (drawHalos); this only places the tag.
    const box = app.iconRect?.(h.obj);
    let R;
    if (box) {
      const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
      R = Math.max(box.w, box.h) / scl / 2 * 0.85 + 2;
    } else R = (h.r || 17) * 1.5 * pop;
    if (h.label === false) return;
    const label = (h.label || o.name).toUpperCase();
    // no tag that only repeats the object's own label on the chart, while that shows
    if (ownLabelShown(o, label)) return;
    // default: centred above the ring, clear of the app's own label (right)
    const at = (place) => ({ place, x: place === "left" ? x - R - 8 : place === "right" ? x + R + 8 : x,
      y: place === "below" ? y + R + 18 : place === "above" ? y - R - 9 : y + 4,
      anchor: place === "left" ? "end" : place === "right" ? "start" : "middle" });
    const tag = el.append("text").attr("class", "narr-tag").attr("fill", col).text(label);
    if (h.labelSize) tag.style("font-size", `${h.labelSize}px`);   // px (a thumbnail's bigger tags)
    // never on top of another tag or a chart label (the author, 2026-11-01: "a little" was written
    // over "cube"): the asked-for side first, then the side it took last frame, then the others
    const want = h.place || "above";
    const order = [...new Set([want, h._place || want, "above", "below", "right", "left"])];
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth || 1;
    // (its own object's chart label too: "1 kg" went on "1 Liter of Water", "ball · 1.24 cm" on
    // the ball's own name, the author, 2026-11-01)
    const others = [...document.querySelectorAll("#chart text.obj-label, #chart text.dust-name")].filter(n =>
      n.getAttribute("display") !== "none" && +getComputedStyle(n).opacity !== 0).map(n => {
      const b = n.getBoundingClientRect();
      return b.width ? [(b.left - lr.left) / scl, (b.top - lr.top) / scl, (b.right - lr.left) / scl, (b.bottom - lr.top) / scl] : null;
    }).filter(Boolean);
    const hits = (a) => [...tagBoxes, ...others].some(b => a[0] < b[2] + 2 && a[2] > b[0] - 2 && a[1] < b[3] + 1 && a[3] > b[1] - 1);
    let chosen = null, first = null;
    for (const p of order) {
      const q = at(p);
      tag.attr("x", q.x).attr("y", q.y).attr("text-anchor", q.anchor);
      const b = tag.node().getBBox(), box = [b.x, b.y, b.x + b.width, b.y + b.height];
      if (!first) first = { q, box };
      if (!hits(box)) { chosen = { q, box }; break; }
    }
    chosen ??= first;
    tag.attr("x", chosen.q.x).attr("y", chosen.q.y).attr("text-anchor", chosen.q.anchor);
    h._place = chosen.q.place;
    tagBoxes.push(chosen.box);
  }
  /** A line drawing over an object's picture: { sketch: name, level: 0–2, draw?: s (0.9) },
   *  drawn as the Eiffel Tower's, traced from its picture (shares of the picture's square):
   *  level 0 the outline, the legs' outer curve (the envelope the chart measures it by);
   *  1 adds the arch under the first floor and the opening between the first and second
   *  floors; 2 fills what's left with the lattice, cross-braced panels: the fractal. */
  const EIFFEL = {
    // the outer curve, platforms left out: [height, half width]
    prof: [[0.033, 0.004], [0.1, 0.013], [0.2, 0.031], [0.3, 0.036], [0.4, 0.047], [0.5, 0.064],
      [0.6, 0.095], [0.675, 0.125], [0.8, 0.19], [0.85, 0.222], [0.9, 0.251], [0.966, 0.296]],
    arch: { c: [0.5, 0.966], r: 0.16 },
    gap: [[0.474, 0.605], [0.526, 0.605], [0.547, 0.69], [0.453, 0.69]],
  };
  // tower i of the row, as drawn: 0 the outline, 1 carved, 2 the lattice
  function towerPath(level, M) {
    const P = ([u, v]) => { const [x, y] = M(u, v); return `${x.toFixed(1)},${y.toFixed(1)}`; };
    const { prof, arch, gap } = EIFFEL;
    const half = (v) => {
      if (v <= prof[0][0]) return prof[0][1];
      for (let i = 1; i < prof.length; i++) if (v <= prof[i][0]) {
        const [v0, w0] = prof[i - 1], [v1, w1] = prof[i];
        return w0 + (w1 - w0) * (v - v0) / (v1 - v0);
      }
      return prof[prof.length - 1][1];
    };
    const outline = [...prof.slice().reverse().map(([v, w]) => [0.5 - w, v]), ...prof.slice(1).map(([v, w]) => [0.5 + w, v])];
    const d = d3.line().x(p => M(p[0], p[1])[0]).y(p => M(p[0], p[1])[1]).curve(d3.curveCatmullRom.alpha(0.5))(outline) + "Z";
    const inGap = ([u, v]) => v > gap[0][1] && v < gap[2][1] && (() => {
      const f = (v - gap[0][1]) / (gap[2][1] - gap[0][1]);
      return u > gap[0][0] + (gap[3][0] - gap[0][0]) * f && u < gap[1][0] + (gap[2][0] - gap[1][0]) * f;
    })();
    const inArch = ([u, v]) => v < arch.c[1] && Math.hypot(u - arch.c[0], v - arch.c[1]) < arch.r;
    let holes = "", lattice = "";
    if (level >= 1) {
      const [x0] = M(arch.c[0] - arch.r, arch.c[1]), [x1] = M(arch.c[0] + arch.r, arch.c[1]), r = ((x1 - x0) / 2).toFixed(1);
      holes += `M${P([arch.c[0] - arch.r, arch.c[1]])}A${r},${r} 0 0 1 ${P([arch.c[0] + arch.r, arch.c[1]])}`;
      holes += `M${gap.map(P).join("L")}Z`;
    }
    if (level >= 2) {
      // bands up the tower, each cut into panels about as wide as they're tall, each with
      // its X brace; the arch and the opening left open
      const top = 0.1, bottom = prof[prof.length - 1][0], rows = 16;
      for (let i = 0; i < rows; i++) {
        const v0 = bottom - (bottom - top) * i / rows, v1 = bottom - (bottom - top) * (i + 1) / rows;
        const n = Math.max(1, Math.round(half((v0 + v1) / 2) * 2 / (v0 - v1)));
        for (let j = 0; j < n; j++) {
          const q = [[0.5 - half(v0) + 2 * half(v0) * j / n, v0], [0.5 - half(v0) + 2 * half(v0) * (j + 1) / n, v0],
            [0.5 - half(v1) + 2 * half(v1) * (j + 1) / n, v1], [0.5 - half(v1) + 2 * half(v1) * j / n, v1]];
          const c = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (v0 + v1) / 2];
          if (inArch(c) || inGap(c)) continue;
          lattice += `M${q.map(P).join("L")}ZM${P(q[0])}L${P(q[2])}M${P(q[1])}L${P(q[3])}`;
        }
      }
    }
    return { outline: d, holes, lattice };
  }
  /** The tower's steps side by side: { sketch: name, level: 0–2, draw?: s, labels: [[volume,
   *  density], …] }. Level n shows n + 1 towers in a row, the outline, carved, the lattice;
   *  going up a level, the row slides apart and the new tower splits off the last one and
   *  draws in. Placed on the dive's visible picture, a little smaller as the row grows. */
  /** A star's outer layers blown away (blow: { obj, size? }): rings of gas drifting out from the
   *  star's disc and fading, and streaks of wind racing out ahead of them, pushed off by the
   *  star's own light (the author, 2026-11-07, for R136a1). Drawn over a dive's grown picture
   *  (app.dollyRect) or the picture on the chart, in the layer that doesn't dim with the chart. */
  function drawBlow(el, h, age, t) {
    const box = (dollyOn && app.dollyRect?.()) || app.iconRect?.(h.blow.obj);
    if (!box) return;
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
    const cx = (box.x - lr.x + box.w / 2) / scl, cy = (box.y - lr.y + box.h / 2) / scl, R0 = Math.max(12, box.w / scl * 0.42);
    const g = el.append("g");
    // rings: each born at the disc, drifting out to 2.4 radii and thinning as it goes
    for (let i = 0; i < 6; i++) {
      const p = ((age * 0.28) + i / 6) % 1, r = R0 * (1 + 1.4 * p), a = (1 - p) * 0.55 * smooth(age / 1.2);
      g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r).attr("fill", "none").attr("stroke", "#e3f2fd")
        .attr("stroke-width", R0 * 0.08 * (1 - 0.6 * p)).attr("opacity", a).attr("filter", "url(#narr-soft)");
    }
    // the wind: streaks racing out, each on its own line and its own clock
    for (let i = 0; i < 32; i++) {
      const ang = i * 2.399 + 0.7, q = ((age * 0.55) + ((i * 0.618) % 1)) % 1, r1 = R0 * (1.05 + 1.6 * q), r2 = r1 + R0 * 0.22;
      g.append("line").attr("x1", cx + r1 * Math.cos(ang)).attr("y1", cy + r1 * Math.sin(ang)).attr("x2", cx + r2 * Math.cos(ang)).attr("y2", cy + r2 * Math.sin(ang))
        .attr("stroke", "#fff8e1").attr("stroke-width", 1.6).attr("stroke-linecap", "round").attr("opacity", (1 - q) * 0.8 * smooth(age / 0.8));
    }
    if (h.label) el.append("text").attr("class", "narr-tag").attr("x", cx).attr("y", cy - R0 * 2.55 - 10)
      .attr("text-anchor", "middle").attr("fill", "#ffe9a3").attr("opacity", smooth((age - 0.8) / 0.6)).text(h.label.toUpperCase());
  }
  function drawSketch(el, h, age) {
    // over a dive, the visible copy of the picture (the original stays put, hidden, smaller)
    const box = (dollyOn && app.dollyRect?.()) || app.iconRect?.(h.sketch);
    if (!box) return;
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
    const X = (u) => (box.x - lr.x + u * box.w) / scl, Y = (v) => (box.y - lr.y + v * box.h) / scl;
    const L = h.level || 0, n = L + 1, W = layer.clientWidth;
    const size = (m) => [1, 0.82, 0.68][m - 1] ?? 0.68;
    const gapPx = (m) => Math.min(W / 3.1, box.w / scl * 0.85);
    const slot = (i, m) => (i - (m - 1) / 2) * gapPx(m);
    const slide = d3.easeCubicInOut(clamp01(age / 0.8));
    const cx = X(0.5), baseY = Y(0.966);
    for (let i = 0; i < n; i++) {
      // where it starts: its place in the row before (the new one, at the last tower's)
      const from = L === 0 ? 0 : slot(Math.min(i, L - 1), L), to = slot(i, n);
      const dx = from + (to - from) * slide;
      const s = L === 0 ? 1 : size(L) + (size(n) - size(L)) * slide;
      const M = (u, v) => [cx + (X(u) - cx) * s + dx, baseY - (baseY - Y(v)) * s];
      const { outline, holes, lattice } = towerPath(i, M);
      const fresh = i === L, k = fresh ? d3.easeCubicOut(clamp01(age / (h.draw ?? 0.9))) : 1;
      const g = el.append("g");
      [[outline + holes, 6, 0.16], [outline + holes, 1.3, 0.95], [lattice, 0.8, 0.7]].forEach(([path, w, o]) => path && g.append("path")
        .attr("d", path).attr("fill", "none").attr("stroke", "#fff").attr("stroke-width", w).attr("opacity", o)
        .attr("stroke-linejoin", "round").attr("pathLength", 1).attr("stroke-dasharray", `${k} 1`));
      const lab = h.labels?.[i];
      if (lab) {
        const a = fresh ? clamp01((age - 0.5) / 0.5) : 1, tx = cx + dx, ty = baseY + 22 * TEXT;
        g.append("text").attr("class", "narr-sketch-num").attr("x", tx).attr("y", ty).attr("text-anchor", "middle").attr("opacity", a).text(lab[0]);
        if (lab[1]) g.append("text").attr("class", "narr-sketch-sub").attr("x", tx).attr("y", ty + 17 * TEXT).attr("text-anchor", "middle").attr("opacity", a).text(lab[1]);
      }
    }
  }
  // ---------- traces: a close-up on one picture, its outline drawn, then copies of the outline
  // moved to where other ways of measuring the same thing would put it on the chart ----------
  // hl: { trace: name, step, grow?: × (2.4), shapes: [{ at?: { rho: g/cm³ } | { r: log cm },
  //   holes?: true, lattice?: true, label?: [line, smaller line], place?: "above"|"below"|"left"|"right" }, …],
  //   draw?: s (1.2), move?: s (1.3), isolate?: true }
  // Consecutive cues with the same `trace` are one run, each cue the next step:
  //   step -1  the close-up: every other chart element fades but the grid, the density
  //            diagonals and the catalogue dots (app.setIsolate), and the picture grows to `grow`;
  //   step 0   shape 0's outline is traced over the picture (from the picture's own alpha:
  //            its outer edge, plus its big openings with `holes`), then the picture fades out;
  //   step n   a faint copy of shape n − 1 slides to shape n's place (same mass, the size its
  //            measure gives: `at.rho`, a bulk density, or `at.r`), lands, draws its holes or
  //            the lattice (`lattice`: the Eiffel Tower's, see towerPath), and its label shows.
  // A cue's `grow` changes the size of every outline (and the picture) from that step on.
  // After the run everything fades back over TRACE_OUT s (the picture first comes back).
  // Video 2's Eiffel Tower (src/narration-scenes/short-02-up-the-line.js).
  const TRACE_IN = 0.9, TRACE_OUT = 0.9;
  const traceShapes = new Map();   // name → { im, outer?, holes?, failed? }
  /** The picture's outline from its alpha channel (shares of its square), or null while it loads. */
  function traceShape(name) {
    let s = traceShapes.get(name);
    if (s) return s.outer ? s : null;
    const href = app.iconHref?.(name);
    if (!href) return null;
    s = { im: new Image() };
    traceShapes.set(name, s);
    s.im.onload = () => {
      try {
        const N = 128, cv = document.createElement("canvas");
        cv.width = cv.height = N;
        const g = cv.getContext("2d", { willReadFrequently: true }), im = s.im;
        const k = Math.min(N / im.naturalWidth, N / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
        g.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
        const a = g.getImageData(0, 0, N, N).data, T = 110;
        // the envelope: each row filled from its first opaque pixel to its last (the arch and
        // the openings closed, the edges kept soft); the openings: what's clear inside it
        const env = new Float64Array(N * N), open = new Float64Array(N * N);
        for (let y = 0; y < N; y++) {
          let x0 = N, x1 = -1;
          for (let x = 0; x < N; x++) if (a[(y * N + x) * 4 + 3] > T) { x0 = Math.min(x0, x); x1 = x; }
          for (let x = 0; x < N; x++) {
            const al = a[(y * N + x) * 4 + 3], inside = x > x0 && x < x1;
            env[y * N + x] = inside ? 255 : al;
            open[y * N + x] = inside ? 255 - al : 0;
          }
        }
        const norm = (ring) => ring.slice(0, -1).map(([x, y]) => [x / N, y / N]);
        const [mp] = d3.contours().size([N, N]).thresholds([T])(env);
        let best = null, bestA = 0;
        for (const poly of mp.coordinates) { const A = Math.abs(d3.polygonArea(poly[0])); if (A > bestA) { bestA = A; best = poly; } }
        // traced from its tip (the topmost point) round
        const outer = norm(best[0]), top = outer.reduce((j, p, i) => p[1] < outer[j][1] ? i : j, 0);
        s.outer = [...outer.slice(top), ...outer.slice(0, top)];
        const [mh] = d3.contours().size([N, N]).thresholds([255 - T])(open);
        s.holes = mh.coordinates.map(poly => poly[0]).filter(r => Math.abs(d3.polygonArea(r)) > 0.002 * N * N).map(norm);
        s.top = d3.min(s.outer, p => p[1]); s.bottom = d3.max(s.outer, p => p[1]);
        s.left = d3.min(s.outer, p => p[0]); s.right = d3.max(s.outer, p => p[0]);
      } catch (e) { s.failed = true; console.warn("[narration] trace", name, e); }
    };
    s.im.onerror = () => { s.failed = true; };
    s.im.src = href;
    return null;
  }
  const tracesPending = () => [...traceShapes.values()].filter(s => !s.outer && !s.failed).length;
  const traceOn = new Set();   // runs whose picture is grown or faded now
  /** One run's state at t: the step on screen, how far in, the picture's growth and opacity. */
  function traceState(run, t) {
    const items = run.items;
    let i = items.length - 1;
    while (i > 0 && items[i].t0 > t) i--;
    const it = items[i], gOf = (j) => items[j].grow ?? (j > 0 ? gOf(j - 1) : 2.4);
    const gNow = gOf(i), gPrev = i ? gOf(i - 1) : 1;
    const out = smooth((t - run.t1) / TRACE_OUT);
    let grow = gPrev + (gNow - gPrev) * d3.easeCubicInOut(clamp01((t - it.t0) / TRACE_IN));
    grow += (1 - grow) * out;
    const iso = smooth((t - run.t0) / TRACE_IN) * (1 - out);
    // the picture fades once the first outline is drawn, and comes back as the outlines go
    const first = items.find(h => (h.step ?? 0) >= 0);
    const gone = first ? smooth((t - first.t0 - (first.draw ?? 1.2) - 0.2) / 0.6) : 0;
    return { it, grow, iso, icon: 1 - gone * (1 - smooth((t - run.t1) / (TRACE_OUT * 0.7))), fade: 1 - out };
  }
  const gTrace = gSketch.append("g").attr("class", "narr-trace");
  function drawTraces(t) {
    gTrace.selectAll("*").remove();
    for (const run of traceRuns) {
      const live = t >= run.t0 - 0.01 && t < run.t1 + TRACE_OUT;
      if (run.t0 - 8 < t && t < run.t1) traceShape(run.name);   // load the outline before it's needed
      if (!live) {
        if (traceOn.has(run)) { traceOn.delete(run); app.setIsolate?.(0); app.growIcon?.(run.name, 1, true); }
        continue;
      }
      traceOn.add(run);
      const st = traceState(run, t), h = st.it;
      if (h.isolate !== false) app.setIsolate?.(st.iso, run.name, st.icon);
      app.growIcon?.(run.name, st.grow, true);
      const o = objByName.get(run.name), shape = traceShape(run.name), box = app.iconRect?.(run.name);
      const step = h.step ?? 0;
      if (!o || !shape || !box || step < 0) continue;
      const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth;
      const w = box.w / scl, hh = box.h / scl;
      // copies keep the picture's offset from its dot (its parallax), at their own size
      const dx = (box.x - lr.x) / scl + w / 2 - sx(o.logR), dy = (box.y - lr.y) / scl + hh / 2 - sy(o.logM);
      const shapes = h.shapes || [{}];
      const rOf = (sh) => sh?.at?.r ?? (sh?.at?.rho != null ? (o.logM - DENSITY_SPHERE_C - Math.log10(sh.at.rho)) / 3 : o.logR);
      const g = gTrace.append("g").attr("opacity", st.fade.toFixed(3));
      const age = t - h.t0, mv = h.move ?? 1.3, dr = h.draw ?? 1.2;
      for (let i = 0; i <= Math.min(step, shapes.length - 1); i++) {
        const sh = shapes[i], fresh = i === step;
        // the new copy slides over from the one before it (faint), then draws in
        const u = fresh && i > 0 ? d3.easeCubicInOut(clamp01(age / mv)) : 1;
        const r = i > 0 ? rOf(shapes[i - 1]) + (rOf(sh) - rOf(shapes[i - 1])) * u : rOf(sh);
        const cx = sx(r) + dx, cy = sy(o.logM) + dy;
        const M = (pu, pv) => [cx + (pu - 0.5) * w, cy + (pv - 0.5) * hh];
        const P = (ring) => "M" + ring.map(p => M(p[0], p[1]).map(v => v.toFixed(1)).join(",")).join("L") + "Z";
        const landed = fresh ? (i === 0 ? 0 : mv) : -1e9;
        const kOut = fresh && i === 0 ? d3.easeCubicInOut(clamp01(age / dr)) : 1;   // the first outline traces in
        const kIn = d3.easeCubicOut(clamp01((age - landed) / dr));               // then the holes or lattice
        const ghost = fresh && i > 0 ? 0.45 + 0.55 * smooth((age - mv * 0.8) / 0.4) : 1;
        const sg = g.append("g").attr("opacity", ghost.toFixed(3));
        const stroke = (d, wd, op, k) => d && sg.append("path").attr("d", d).attr("fill", "none").attr("stroke", "#fff")
          .attr("stroke-width", wd).attr("opacity", op).attr("stroke-linejoin", "round")
          .attr("pathLength", 1).attr("stroke-dasharray", `${k.toFixed(4)} 1`);
        const outline = P(shape.outer);
        stroke(outline, 6, 0.16, kOut); stroke(outline, 1.6, 0.95, kOut);
        if (sh.holes && shape.holes.length) { const d = shape.holes.map(P).join(""); stroke(d, 5, 0.14, kIn); stroke(d, 1.3, 0.9, kIn); }
        if (sh.lattice) stroke(towerPath(2, M).lattice, 0.8, 0.7, kIn);
        if (sh.label) {
          const a = fresh ? clamp01((age - Math.max(landed, i ? 0 : dr) - 0.2) / 0.5) : 1, place = sh.place || "below";
          const [x0, yTop] = M(0.5, shape.top), [, yBot] = M(0.5, shape.bottom), [xL] = M(shape.left, 0.5), [xR] = M(shape.right, 0.5);
          const side = place === "left" || place === "right";
          const tx = place === "left" ? xL - 8 : place === "right" ? xR + 8 : x0;
          const ty = place === "above" ? yTop - 8 - (sh.label[1] ? 17 * TEXT : 0) : place === "below" ? yBot + 22 * TEXT : cy - (sh.label[1] ? 4 : -5);
          const anchor = place === "left" ? "end" : place === "right" ? "start" : "middle";
          g.append("text").attr("class", "narr-sketch-num").attr("x", tx).attr("y", ty).attr("text-anchor", anchor).attr("opacity", a).text(sh.label[0]);
          if (sh.label[1]) g.append("text").attr("class", "narr-sketch-sub").attr("x", tx).attr("y", ty + 17 * TEXT)
            .attr("text-anchor", side ? anchor : "middle").attr("opacity", a).text(sh.label[1]);
        }
      }
    }
  }
  /** Every object being named gets a light blue halo behind its picture (like a
   *  star's wall glow, stronger), from its first mention: on in 0.5 s, held to
   *  HALO_HOLD, then fading over HALO_FADE, or sooner when its highlight ends. */
  const HALO_HOLD = 2.5, HALO_FADE = 1.5;
  function drawHalos(live, t) {
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth, pl = app.plot();
    const halos = new Map();
    for (const h of live) {
      const o = h.obj && objByName.get(h.obj);
      if (!o || h.halo === false || t < h.t0) continue;
      const a = smooth((t - h.since) / 0.5) * (1 - smooth((t - h.since - HALO_HOLD) / HALO_FADE)) * (1 - smooth((t - h.t1) / 0.5));
      if (a <= 0.005 || (halos.get(h.obj)?.opacity ?? 0) >= a) continue;
      const box = app.iconRect?.(h.obj);
      const x = box ? (box.x + box.w / 2 - lr.x) / scl : sx(o.logR), y = box ? (box.y + box.h / 2 - lr.y) / scl : sy(o.logM);
      const r = box ? Math.max(box.w, box.h) / scl * 0.95 + 10 : 30;
      halos.set(h.obj, { x: x - pl.x, y: y - pl.y, r, opacity: a });
    }
    app.drawHalos?.([...halos.values()]);
  }
  /** When a single object is being named: dashed guides out to the mass ruler
   *  (right) and the size ruler (bottom), drawn in the chart under its picture so
   *  they seem to leave its centre, and its mass and diameter written at the rulers. */
  function drawGuides(live, t) {
    const on = live.filter(h => h.obj && t >= h.t0 && t < h.t1);
    const cur = new Set(on.map(h => h.obj)).size === 1 ? on.filter(h => h.label !== false).at(-1) : null;
    const o = cur && objByName.get(cur.obj);
    gGuides.selectAll("*").remove();
    if (!o) { app.drawGuides?.([]); return; }
    const SW = layer.clientWidth, SH = layer.clientHeight, pl = app.plot();
    const x = sx(o.logR), y = sy(o.logM), xR = massAxisX(SW) - 2, yB = SH * (SCENE.rulerY ?? RULER_Y) - 10;
    const age = t - cur.since, k = d3.easeCubicOut(clamp01(age / 0.7));
    const op = 0.55 * smooth(age / 0.4) * (1 - smooth((t - cur.t1 + 0.4) / 0.4));
    const L = (x2, y2) => ({ x1: x - pl.x, y1: y - pl.y, x2: x - pl.x + (x2 - x) * k, y2: y - pl.y + (y2 - y) * k, color: "#e8ecff", opacity: op });
    app.drawGuides?.([L(xR, y), L(x, yB)]);
    const a = clamp01((age - 0.5) / 0.4) * (1 - smooth((t - cur.t1 + 0.4) / 0.4));
    if (a <= 0.01) return;
    gGuides.append("text").attr("class", "narr-guide").attr("x", xR - 4).attr("y", y - 6).attr("text-anchor", "end")
      .attr("opacity", a).call(supText, o.logM < ENERGY_BELOW ? `${valueLabel(o.logM + EV_PER_G, ENERGY_BASES)}/c²` : valueLabel(o.logM, MASS_BASES));
    gGuides.append("text").attr("class", "narr-guide").attr("x", x + 6).attr("y", yB - 6).attr("text-anchor", "start")
      .attr("opacity", a).call(supText, valueLabel(o.logR + W_OFF, SIZE_BASES));
  }
  /** An area's reach on the rulers: { extent: { r: [r0, r1], m: [m0, m1] } } (log cm, log g): dashed guides from its
   *  edges to the size ruler (bottom) and the mass ruler (right), each value written there, in the guides' style (the
   *  author, 2026-11-09: the hatched areas' "roughly this size", their top, bottom, left and right on the axes). Pin
   *  the rulers with the cue's `units`. */
  function drawExtents(live, t) {
    const SW = layer.clientWidth, SH = layer.clientHeight, xR = massAxisX(SW) - 2, yB = SH * (SCENE.rulerY ?? RULER_Y) - 10;
    for (const h of live) {
      if (!h.extent || t < h.t0) continue;
      const a = smooth((t - h.t0) / 0.5) * (1 - smooth((t - h.t1 + 0.4) / 0.4));
      if (a <= 0.01) continue;
      const [r0, r1] = h.extent.r, [m0, m1] = h.extent.m, g = gGuides.append("g").attr("opacity", a);
      const line = (x1, y1, x2, y2) => g.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)
        .attr("stroke", "#e8ecff").attr("stroke-width", 1).attr("stroke-dasharray", "4 4").attr("opacity", 0.6);
      for (const r of [r0, r1]) {
        const x = sx(r);
        line(x, sy(m0), x, yB);
        g.append("text").attr("class", "narr-guide").attr("x", x + (r === r0 ? -4 : 4)).attr("y", yB - 6)
          .attr("text-anchor", r === r0 ? "end" : "start").call(supText, valueLabel(r + W_OFF, SIZE_BASES));
      }
      for (const m of [m0, m1]) {
        const y = sy(m);
        line(sx(r1), y, xR, y);
        g.append("text").attr("class", "narr-guide").attr("x", xR - 4).attr("y", m === m0 ? y + 13 : y - 6)
          .attr("text-anchor", "end").call(supText, valueLabel(m, MASS_BASES));
      }
    }
  }
  /** "70 kg", "1.7 m": two significant figures in the ruler's units. */
  function valueLabel(v, bases) {
    const d = Math.floor(v + 1e-9);
    let base = bases[0];
    for (const b of bases) if (b[0] <= d) base = b;
    const e = d - base[0], mant = +(10 ** (v - d)).toPrecision(2);
    if (e > 5) return `${mant}×10${SUP(e)} ${base[1]}`;
    return `${(+(mant * 10 ** e).toPrecision(2)).toLocaleString("en-US")} ${base[1]}`;
  }
  function linePath(pts) {
    return pts.map(([r, m]) => [sx(r), sy(m)]);
  }
  const underLines = [];   // the water line's strokes for under the pictures, this frame
  const underDots = [];    // dots drawn with the under-lines
  const pathBoosts = [];   // lit paths whose own moving dots grow, this frame
  function drawLine(el, L, h, age) {
    if (!L || !L.pts.length) return;
    const p = linePath(L.pts);
    let len = 0;
    for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const prog = d3.easeCubicOut(clamp01(age / (h.draw ?? 1.3)));
    const d = "M" + p.map(q => q.join(",")).join("L");
    const col = h.color || L.color;
    const strokes = [[12, 0.12], [6, 0.25], [2.4, 1]];
    // h.dash: a dotted line (the Hubble sphere inside the cosmic event horizon)
    const dash = h.dash ? "9 8" : `${len * prog} ${len + 10}`;
    // the water line: over the pictures only while its first mention glows
    const glow = h.line !== "water" ? 1 : h.since === firstWater ? 1 - smooth((curT - h.since - WATER_GLOW) / 0.6) : 0;
    if (h.line === "water") {
      const pl = app.plot(), dl = "M" + p.map(([x, y]) => `${x - pl.x},${y - pl.y}`).join("L");
      if (glow < 1) strokes.forEach(([w, o]) => underLines.push({ d: dl, color: col, width: w, opacity: o * (1 - glow) * (h.op ?? 1), dash }));
    }
    const thick = h.line === "water" ? 1.6 : 1;
    // h.labelOnly: the label and no line (a second label on a line drawn by another highlight)
    if (glow > 0.001 && !h.labelOnly) strokes.forEach(([w, o]) => {
      el.append("path").attr("d", d).attr("fill", "none").attr("stroke", col)
        .attr("stroke-width", w * thick).attr("opacity", o * glow).attr("stroke-linecap", "round")
        .attr("stroke-dasharray", dash);
    });
    if (h.label) {
      // label at the on-screen middle of the visible part of the line
      const plot = app.plot();
      const mid = h.labelAt != null ? [sx(h.labelAt[0]), sy(h.labelAt[1])] : clipMid(p, plot);
      const ang = Math.atan2(p[p.length - 1][1] - p[0][1], p[p.length - 1][0] - p[0][0]) * 180 / Math.PI;
      const a2 = ang > 90 ? ang - 180 : ang < -90 ? ang + 180 : ang;
      // labelStyle "axis": in the rulers' own style (white, as written, superscripts set by supText), its end at
      // labelAt, so it reads like an axis label along the line (the author, 2026-11-09: the density of the universe
      // read off at the top, where the time axis is)
      if (h.labelStyle === "axis") {
        const t = el.append("text").attr("class", "narr-unit")
          .attr("transform", `translate(${mid[0]},${mid[1]}) rotate(${a2}) translate(0,${-6 - (h.labelOffset ?? 0)})`)
          .attr("text-anchor", "end").attr("opacity", prog);
        if (h.size) t.style("font-size", `${h.size}px`);
        t.call(supText, h.label);
        return;
      }
      // "\n" stacks the label in lines above the line
      const lines = h.label.toUpperCase().split("\n");
      const t = el.append("text").attr("class", "narr-linelabel")
        // stacked lines step by the font's own line height; labelOffset: px further off the line
        .attr("transform", `translate(${mid[0]},${mid[1]}) rotate(${a2}) translate(0,${-10 - (h.labelOffset ?? 0) - (h.size ? 1.2 * h.size : 13) * (lines.length - 1)})`)
        .attr("text-anchor", "middle").attr("fill", h.labelColor || col).attr("opacity", prog);   // (labelColor: the label alone, the line keeps its own)
      if (h.size) t.style("font-size", `${h.size}px`);   // px (a thumbnail's bigger labels)
      lines.forEach((ln, i) => t.append("tspan").attr("x", 0).attr("dy", i ? "1.2em" : 0).text(ln));
    }
  }
  /** A connection path lit up: { path: "DNA" | id | [ids or wholes], label?, color? } —
   *  every moving-dot path with that id, or building that whole (the paths from DNA's four
   *  bases into DNA; a star's life, "stellar-high-mass"), drawn on as a glowing line under
   *  the pictures, with bright dots streaming along it the way the chart's own dots go. */
  function drawPath(el, h, age) {
    const pl = app.plot(), prog = d3.easeCubicOut(clamp01((curT - (h.since ?? h.t0)) / (h.draw ?? 1.2)));
    const list = app.connPaths?.(h.path) || [];
    // a path name that matches nothing shows with the missed cues (window.__narrMissing)
    if (!list.length && app.connPaths && Array.isArray(window.__narrMissing) && !window.__narrMissing.includes("path " + h.path))
      window.__narrMissing.push("path " + h.path);
    // `from` / `to` (object names): only the stretch of the path between them
    const near = (pts, name, i0 = 0) => {
      const o = objByName.get(name);
      if (!o) return -1;
      const X = sx(o.logR) - pl.x, Y = sy(o.logM) - pl.y;
      let best = -1, bd = Infinity;
      for (let i = i0; i < pts.length; i++) { const dd = Math.hypot(pts[i][0] - X, pts[i][1] - Y); if (dd < bd) { bd = dd; best = i; } }
      return best;
    };
    for (const cp of list) {
      if (h.from || h.to) {
        const i0 = h.from ? Math.max(0, near(cp.pts, h.from)) : 0;
        const i1 = h.to ? near(cp.pts, h.to, i0) : cp.pts.length - 1;
        const n = cp.pts.length - 1, j1 = i1 < 0 ? n : i1;
        cp.pts = cp.pts.slice(i0, j1 + 1);
        cp.t0 = i0 / n; cp.t1 = j1 / n;
      }
      const p = cp.pts.map(([x, y]) => [x + pl.x, y + pl.y]);
      const cum = [0];
      for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      const len = cum.at(-1);
      if (len < 4) continue;
      const rgb = h.color || (cp.family === "spectrum" ? "#ffffff"
        : (cp.color || "#fff").replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, "rgb($1,$2,$3)"));
      const dash = `${len * prog} ${len + 10}`;
      const dl = "M" + cp.pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");
      // the line glows like a named object's halo (blurred lavender, overlay), the path's
      // own colour over it (author, 2026-10-28: "highlight them more")
      // (discreet, like the objects' halos: the author, 2026-10-29)
      underLines.push({ d: dl, color: "#e4dcff", width: 16, opacity: 0.55 * (h.op ?? 1), dash, halo: true });
      // (the glow does the work: the line itself at 10%, the author, 2026-10-29)
      [[1.4, 0.1]].forEach(([w, o]) =>
        underLines.push({ d: dl, color: rgb, width: w, opacity: o * (h.op ?? 1), dash }));
      const at = (s) => {
        let i = d3.bisectLeft(cum, s);
        i = Math.max(1, Math.min(p.length - 1, i));
        const f = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
      };
      // the chart's own dots on it, bigger and brighter (the author, 2026-10-29: evenly
      // spaced dots of our own made it a subway line; the natural ones stay natural)
      pathBoosts.push({ idx: cp.idx, t0: cp.t0, t1: cp.t1, k: 1 + 2 * (h.op ?? 1) * prog });
      if (h.label && cp === list[0]) {
        const [x, y] = at(len / 2);
        el.append("text").attr("class", "narr-tag").attr("x", x + 10).attr("y", y).attr("fill", rgb).attr("opacity", prog)
          .text(h.label.toUpperCase());
      }
    }
  }
  function clipMid(p, plot) {
    // middle of the line segment that is on screen (first→last vertex), inside the band
    // the labels keep to. Clipped exactly (Liang–Barsky), so the label slides with the
    // camera: sampling the whole line in steps made it hop once zoomed in
    const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1];
    const x0 = plot.x + 30, x1 = plot.x + plot.w - 30, y0 = plot.y + plot.h * 0.18, y1 = plot.y + plot.h * 0.7;
    let lo = 0, hi = 1;
    for (const [q, r] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
      if (q === 0) { if (r < 0) { lo = 1; hi = 0; } continue; }
      const u = r / q;
      if (q < 0) lo = Math.max(lo, u); else hi = Math.min(hi, u);
    }
    const u = lo <= hi ? (lo + hi) / 2 : 0.5;
    return [a[0] + dx * u, a[1] + dy * u];
  }
  function drawSide(el, h) {
    if (h.mass != null) return drawMassSide(el, h);
    // shade one side of a line (default the water line) across the screen
    const L = LINES[h.of || "water"].pts;
    const [a, b] = [L[0], L[L.length - 1]];
    const dir = h.side === "right" ? 1 : -1;
    // extend the line far beyond the view, then close the polygon sideways
    const ext = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const p1 = ext(-3), p2 = ext(4);
    const poly = [p1, p2, [p2[0] + dir * 200, p2[1]], [p1[0] + dir * 200, p1[1]]].map(([r, m]) => `${sx(r)},${sy(m)}`).join(" ");
    const col = h.color || (h.side === "right" ? "#4fc3f7" : "#ffab40");
    el.append("polygon").attr("points", poly).attr("fill", col).attr("opacity", 0.13);
    if (h.label) {
      const plot = app.plot();
      const lines = h.label.toUpperCase().split("\n"), x = plot.x + plot.w * (h.labelX ?? (h.side === "right" ? 0.78 : 0.22));
      const t = el.append("text").attr("class", "narr-sidelabel")
        .attr("x", x).attr("y", plot.y + plot.h * (h.labelY ?? 0.3))
        .attr("text-anchor", "middle").attr("fill", col);
      if (h.labelSize) t.style("font-size", `${h.labelSize}px`);
      lines.forEach((s, i) => t.append("tspan").attr("x", x).attr("dy", i ? "1.1em" : 0).text(s));   // "\n" stacks it
    }
  }
  /** One side of a level of constant mass, across the screen: { side: "above"|"below",
   *  mass: logM, label? }, shaded like the water line's sides, with the level drawn
   *  as a line and the label just off it on that side. */
  function drawMassSide(el, h, age) {
    const plot = app.plot(), y = sy(h.mass), up = h.side === "above";
    const col = h.color || (up ? "#4fc3f7" : "#ffab40");
    const y2 = up ? plot.y : plot.y + plot.h;
    el.append("rect").attr("x", plot.x).attr("width", plot.w).attr("y", Math.min(y, y2))
      .attr("height", Math.abs(y2 - y)).attr("fill", col).attr("opacity", 0.13);
    el.append("line").attr("x1", plot.x).attr("x2", plot.x + plot.w).attr("y1", y).attr("y2", y)
      .attr("stroke", "#fff").attr("stroke-width", 2).attr("stroke-dasharray", "8 6").attr("opacity", 0.8);
    if (!h.label) return;
    // "\n" stacks the label; it sits just off the level, on its own side, with an optional
    // smaller note under it (note: "line\nline")
    // labelCenter: in the middle of the side's rectangle as it is on screen, at labelSize px
    const lines = h.label.split("\n"), notes = h.note ? h.note.split("\n") : [];
    const big = h.labelCenter ? h.labelSize ?? 22 : null;
    const LH = big ? Math.round(big * 1.12) : 22, NH = big ? Math.round(Math.max(16, big * 0.72) * 1.2) : 16;
    let x = plot.x + plot.w * (h.labelX ?? 0.5), y0 = up ? y - 18 - (lines.length - 1) * LH - notes.length * NH : y + 38;
    if (big) {
      const [b0, b1] = screenBand(up ? plot.y : y, up ? y : plot.y + plot.h);
      x = screenMidX(plot);
      // the block (label lines, then the note) centred on the rectangle's middle; a baseline
      // sits about 0.35 em under the middle of its line
      const block = (lines.length - 1) * LH + (notes.length ? notes.length * NH : 0);
      y0 = (b0 + b1) / 2 - block / 2 + big * 0.35;
    }
    const t = el.append("text").attr("class", "narr-sidelabel").attr("x", x)
      .attr("y", y0).attr("text-anchor", "middle").attr("fill", col);
    if (big) t.style("font-size", `${big}px`).style("letter-spacing", "0.16em");
    lines.forEach((ln, i) => t.append("tspan").attr("x", x).attr("dy", i ? LH : 0).text(ln.toUpperCase()));
    const n = el.append("text").attr("class", "narr-sidenote").attr("x", x)
      .attr("y", y0 + (lines.length - 1) * LH + NH + 2).attr("text-anchor", "middle").attr("fill", col);
    if (big) n.style("font-size", `${Math.round(Math.max(16, big * 0.72))}px`);
    notes.forEach((ln, i) => n.append("tspan").attr("x", x).attr("dy", i ? NH : 0).text(ln));
  }
  /** The part of [y0, y1] (layer px) that's on screen: the plot, above the size ruler. */
  function screenBand(y0, y1) {
    const plot = app.plot(), SH = layer.clientHeight;
    const lo = Math.max(Math.min(y0, y1), plot.y, 0), hi = Math.min(Math.max(y0, y1), plot.y + plot.h, SH * (SCENE.rulerY ?? RULER_Y));
    return hi > lo ? [lo, hi] : [Math.min(y0, y1), Math.max(y0, y1)];
  }
  /** The middle of the plot as it is on screen, left of the mass ruler. */
  const screenMidX = (plot) => (Math.max(plot.x, 0) + Math.min(plot.x + plot.w, massAxisX(layer.clientWidth))) / 2;
  /** Every catalogue dot of one category ({ dust: "blackhole", label? }), or of
   *  some sources ({ dust: "galaxy", src: ["galaxy", "cluster"] }): a small ring
   *  on each, lit in a sweep from the lightest to the heaviest. shift: { source:
   *  decades } then slides each dot down (or up) in mass, after shiftAt seconds
   *  over shiftDur, leaving a faint ghost where it was: "take the dark matter
   *  away". */
  function drawDustCat(el, h, age) {
    const pts = h.src ? app.dustOfSrc?.(h.src) : app.dustOfCat?.(h.dust);
    // (ticks?, len?, w?: black holes default to ticks beside the line)
    if (!pts?.length) return;
    // as solid as the Schwarzschild line and a little wider than it
    const col = h.color || (h.dust === "blackhole" ? LINES.schwarzschild.color : app.categories[h.dust]?.color) || "#fff";
    const plot = app.plot();
    const lo = d3.min(pts, p => p[1]), hi = d3.max(pts, p => p[1]);
    const sweep = h.sweep ?? 1.6;
    // black holes sit exactly on the Schwarzschild line, where dots vanish into it:
    // they become ticks just beyond the line instead, like a rug plot
    const ticks = h.ticks ?? h.dust === "blackhole";
    const ax = sx(1) - sx(0), ay = sy(1) - sy(0), al = Math.hypot(ax, ay) || 1;
    const nx = ay / al, ny = -ax / al;                 // across the line, away from the triangle
    const sh = h.shift ? smooth((age - (h.shiftAt ?? 1.2)) / (h.shiftDur ?? 1.8)) : 0;
    for (const [r, m, id] of pts) {
      const dm = h.shift ? (h.shift[id] ?? h.shift.all ?? 0) * sh : 0;
      if (dm) {
        const gx = sx(r), gy = sy(m);
        el.append("circle").attr("cx", gx).attr("cy", gy).attr("r", h.r ?? 2.6).attr("fill", "none")
          .attr("stroke", h.color || app.categories[h.dust]?.color || "#fff").attr("stroke-width", 0.8).attr("opacity", 0.35 * sh);
      }
      const x = sx(r), y = sy(m + dm);
      if (x < plot.x - 10 || x > plot.x + plot.w + 10 || y < plot.y - 10 || y > plot.y + plot.h + 10) continue;
      const a = clamp01((age - sweep * (m - lo) / Math.max(1e-6, hi - lo)) / 0.35);
      if (a <= 0) continue;
      if (ticks) {
        const g0 = 4, len = (h.len ?? 11) * (0.4 + 0.6 * a);
        el.append("line").attr("x1", x + nx * g0).attr("y1", y + ny * g0)
          .attr("x2", x + nx * (g0 + len)).attr("y2", y + ny * (g0 + len))
          .attr("stroke", col).attr("stroke-width", h.w ?? 2).attr("stroke-linecap", "round").attr("opacity", a);
      } else {
        el.append("circle").attr("cx", x).attr("cy", y).attr("r", (h.r ?? 2.6) + 3 * (1 - a)).attr("fill", col).attr("opacity", a);
      }
    }
    if (h.label) el.append("text").attr("class", "narr-sidelabel")
      .attr("x", plot.x + plot.w * (h.labelX ?? 0.5)).attr("y", plot.y + plot.h * (h.labelY ?? 0.2))
      .attr("text-anchor", "middle").attr("fill", col).attr("opacity", clamp01(age / 0.6)).text(h.label.toUpperCase());
  }
  /** A point read off both axes: { cross: { r, m }, mass: "label", size: "label",
   *  color? } — a dot, with dashed guides out to the left edge (labelled with the
   *  mass) and down to the size ruler (labelled with the size), drawn out from the
   *  dot. */
  /** A crossing-out: { x: [r, m], size?: px (56), color?, width? }: two bold strokes over a place, drawn in
   *  (a hand's X over a crossed-off area: The Smallest Black Holes' thumbnail, the author, 2026-11-10). */
  function drawX(el, h, age) {
    const cx = sx(h.x[0]), cy = sy(h.x[1]), r = (h.size ?? 56) / 2, col = h.color || "#ffd54f", w = h.width ?? 7;
    const k = h.instant ? 1 : d3.easeCubicOut(clamp01(age / 0.5));
    const stroke = (x1, y1, x2, y2, kk) => el.append("line").attr("x1", x1).attr("y1", y1)
      .attr("x2", x1 + (x2 - x1) * kk).attr("y2", y1 + (y2 - y1) * kk)
      .attr("stroke", col).attr("stroke-width", w).attr("stroke-linecap", "round").attr("opacity", 0.95);
    if (h.plus) {   // `plus: true`: a + instead (a centre marked: the singularity's, The Cosmic Event Horizon, 2026-11-11)
      stroke(cx - r, cy, cx + r, cy, clamp01(k * 2));
      if (k > 0.5) stroke(cx, cy - r, cx, cy + r, clamp01(k * 2 - 1));
      return;
    }
    stroke(cx - r, cy - r * 1.15, cx + r, cy + r * 1.15, clamp01(k * 2));
    if (k > 0.5) stroke(cx + r, cy - r * 1.15, cx - r, cy + r * 1.15, clamp01(k * 2 - 1));
  }
  function drawCross(el, h, age) {
    const SH = layer.clientHeight;
    const x = sx(h.cross.r), y = sy(h.cross.m), col = h.color || "#ffd54f";
    const k = d3.easeCubicOut(clamp01(age / 0.9));
    const xR = massAxisX(layer.clientWidth), yB = SH * (SCENE.rulerY ?? RULER_Y) - 8;
    const guide = (x1, y1, x2, y2) => el.append("line").attr("x1", x1).attr("y1", y1)
      .attr("x2", x1 + (x2 - x1) * k).attr("y2", y1 + (y2 - y1) * k)
      .attr("stroke", col).attr("stroke-width", 1.4).attr("stroke-dasharray", "5 4").attr("opacity", 0.9);
    guide(x, y, xR, y);                                  // mass is read on the right-hand ruler
    if (h.size !== false) guide(x, y, x, yB);              // size: false, the mass guide only
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", 5).attr("fill", col);
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", 9 + 3 * (1 - k)).attr("fill", "none")
      .attr("stroke", col).attr("stroke-width", 1.2).attr("opacity", 0.7);
    const a = clamp01((age - 0.6) / 0.4);
    if (h.mass) el.append("text").attr("class", "narr-sidelabel").attr("x", xR - 2).attr("y", y - 8)
      .attr("text-anchor", "end").attr("fill", col).attr("opacity", a).text(h.mass.toUpperCase());
    // the size label rides up the guide, clear of the captions
    if (h.size) el.append("text").attr("class", "narr-sidelabel").attr("x", x + 8).attr("y", Math.min(yB - 6, SH * 0.72))
      .attr("text-anchor", "start").attr("fill", col).attr("opacity", a).text(h.size.toUpperCase());
  }
  /** Masses still allowed along the Schwarzschild line, and what rules out the
   *  rest: { window: [lo, hi], from?: [lo, hi], label?, cuts: [{ m: [lo, hi],
   *  label?, dash? }] } — log10 grams. The red band slides from `from` to
   *  `window` (over `dur`, 1.2 s) as the newly named cut grows in; each cut is a
   *  grey band beside the line, in a lane of its own where it overlaps an earlier
   *  one, with ticks back to the line at its limits; a cut with a label is the new
   *  one and gets a horizontal label out in the forbidden corner. `trace: [lo, hi]`
   *  keeps a faint line along the first window. */
  function drawWindow(el, h, age) {
    const at = (m) => [sx(m - 27.83), sy(m)];           // on the Schwarzschild line
    const ax = sx(1) - sx(0), ay = sy(1) - sy(0), al = Math.hypot(ax, ay) || 1;
    const nx = ay / al, ny = -ax / al;                   // across the line, away from the triangle
    const off = (p, d) => [p[0] + nx * d, p[1] + ny * d];
    const seg = (lo, hi, d) => { const a = off(at(lo), d), b = off(at(hi), d); return `M${a}L${b}`; };
    // a horizontal label out in the forbidden corner, kept on screen, with a
    // leader back to the band
    const SW = layer.clientWidth;
    const sideLabel = (mid, lab, text, fill, stroke, op) => {
      const t = el.append("text").attr("class", "narr-sidelabel").attr("y", lab[1] + 4)
        .attr("text-anchor", "middle").attr("fill", fill).attr("opacity", op).text(text.toUpperCase());
      let w = t.node().getComputedTextLength?.() || text.length * 8;
      // two lines where the label says so ("\n"), or when it's too wide for the screen
      const lines = text.includes("\n") ? text.toUpperCase().split("\n")
        : w > SW - 24 ? (() => { const ws = text.toUpperCase().split(" "), k = Math.ceil(ws.length / 2);
            return [ws.slice(0, k).join(" "), ws.slice(k).join(" ")]; })() : null;
      if (lines) {
        t.text(null).attr("y", lab[1] - 4);
        lines.forEach((ln, i) => t.append("tspan").attr("dy", i ? "1.25em" : 0).text(ln));
        t.selectAll("tspan").attr("x", 0);
        w = Math.max(...t.selectAll("tspan").nodes().map(n => n.getComputedTextLength?.() || 0)) || w / 2;
      }
      const x = Math.max(12 + w / 2, Math.min(SW - 12 - w / 2, lab[0] - w / 2));
      t.attr("x", x); t.selectAll("tspan").attr("x", x);
      const ex = Math.max(x - w / 2, Math.min(x + w / 2, mid[0]));
      el.insert("line", "text").attr("x1", mid[0]).attr("y1", mid[1]).attr("x2", ex).attr("y2", lab[1] - 6)
        .attr("stroke", stroke).attr("stroke-width", 1).attr("opacity", op);
    };
    // each survey keeps its own range, in its own lane beside the line where it
    // overlaps one drawn before it (lanes given in the order the cuts are listed)
    const lanes = [];
    const laneOf = (c) => {
      let i = 0;
      while (lanes[i]?.some(([lo, hi]) => c.m[0] < hi && lo < c.m[1])) i++;
      (lanes[i] ||= []).push(c.m); return i;
    };
    const grow = smooth(age / (h.dur ?? 1.2));
    if (h.trace) el.append("path").attr("d", seg(h.trace[0], h.trace[1], 7)).attr("stroke", h.color || "#ff5c7a")
      .attr("stroke-width", 2).attr("stroke-linecap", "round").attr("opacity", 0.35);
    for (const c of h.cuts || []) {
      const d = 14 + 7 * laneOf(c), col = c.color || "#b0b4c8";
      // the newly named one (with a label) grows out from its middle
      // grow: "up" sweeps from the light end (a limit pushing the window's floor up),
      // "down" from the heavy end; default from the middle
      const g = c.label ? grow : 1, mid0 = (c.m[0] + c.m[1]) / 2;
      const [lo, hi] = c.grow === "up" ? [c.m[0], c.m[0] + (c.m[1] - c.m[0]) * g]
        : c.grow === "down" ? [c.m[1] - (c.m[1] - c.m[0]) * g, c.m[1]]
        : [mid0 + (c.m[0] - mid0) * g, mid0 + (c.m[1] - mid0) * g];
      el.append("path").attr("d", seg(lo, hi, d)).attr("stroke", col)
        .attr("stroke-width", 4).attr("stroke-linecap", "butt").attr("opacity", 0.8)
        .attr("stroke-dasharray", c.dash ? "5 4" : null);
      if (g === 1) for (const m of c.m) {                // end ticks, back to the line: the limit
        const a = off(at(m), 3), b = off(at(m), d + 4);
        el.append("line").attr("x1", a[0]).attr("y1", a[1]).attr("x2", b[0]).attr("y2", b[1])
          .attr("stroke", col).attr("stroke-width", 1.2).attr("opacity", 0.8);
      }
      if (c.label) {
        const mid = off(at(mid0), d + 2), lab = off(mid, c.dist ?? 46);
        sideLabel(mid, lab, c.label, "#e8eaf6", "#d0d4e8", clamp01(age / 0.5));
      }
    }
    const k = h.from ? smooth(age / (h.dur ?? 1.2)) : 1;
    const lo = h.from ? h.from[0] + (h.window[0] - h.from[0]) * k : h.window[0];
    const hi = h.from ? h.from[1] + (h.window[1] - h.from[1]) * k : h.window[1];
    const col = h.color || "#ff5c7a";
    [[12, 0.2], [6, 1]].forEach(([w, o]) => el.append("path").attr("d", seg(lo, hi, 7)).attr("stroke", col)
      .attr("stroke-width", w).attr("stroke-linecap", "round").attr("opacity", o));
    if (h.label) {
      const mid = off(at((lo + hi) / 2), 9), lab = off(mid, h.dist ?? 46);
      sideLabel(mid, lab, h.label, col, col, 1);
    }
  }
  /** A loop drawn round a cloud of dots: { ellipse: [r, m, rx, ry], rot?, label?,
   *  place?: "above"|"below"|"left"|"right" } — centre and half-axes in decades
   *  (log cm, log g). It leans with the 3 : 1 density diagonals unless rot
   *  (screen degrees) says otherwise. */
  /** Rings round texts of the classic figure: { figText: [key prefixes], color?, stagger? (s, 0.3) },
   *  each drawn on in turn from 12 o'clock, leaning with its text ("they are all measured in
   *  seconds": the isochrons' times, the author, 2026-11-01) */
  function drawFigText(el, h, age) {
    const lr = layer.getBoundingClientRect(), scl = lr.width / layer.clientWidth || 1;
    const col = h.color || "#ffd54f";
    classicTextQuads(h.figText).forEach((q, i) => {
      const prog = d3.easeCubicOut(clamp01((age - i * (h.stagger ?? 0.3)) / (h.draw ?? 0.7)));
      if (prog <= 0) return;
      const P = q.map(([x, y]) => [(x - lr.left) / scl, (y - lr.top) / scl]);
      const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2;
      const w = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), ht = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]);
      // round the text's box: its corners inside, a little air all round
      const RX = w / 2 * 1.18 + 6, RY = ht / 2 * 1.5 + 6;
      const rot = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) * 180 / Math.PI;
      const len = Math.PI * (3 * (RX + RY) - Math.sqrt((3 * RX + RY) * (RX + 3 * RY)));
      const g = el.append("g").attr("transform", `translate(${cx},${cy}) rotate(${rot})`);
      const d = `M0,${-RY}A${RX},${RY} 0 1,1 0,${RY}A${RX},${RY} 0 1,1 0,${-RY}`;
      [[7, 0.15], [2.4, 1]].forEach(([sw, o]) => g.append("path").attr("d", d)
        .attr("fill", "none").attr("stroke", col).attr("stroke-width", sw).attr("opacity", o)
        .attr("stroke-dasharray", `${len * prog} ${len + 10}`));
    });
  }
  function drawEllipse(el, h, age) {
    const [r, m, rx, ry] = h.ellipse;
    const cx = sx(r), cy = sy(m);
    const kx = Math.abs(sx(r + 1) - sx(r)), ky = Math.abs(sy(m + 1) - sy(m));
    const RX = rx * kx, RY = ry * ky;
    const col = h.color || "#ffd54f";
    const prog = d3.easeCubicOut(clamp01(age / (h.draw ?? 0.9)));
    const len = Math.PI * (3 * (RX + RY) - Math.sqrt((3 * RX + RY) * (RX + 3 * RY)));
    // by default the tall axis leans with the 3 : 1 density diagonals (log M = 3 log R + c)
    const rot = h.rot ?? 90 - Math.atan2(3 * ky, kx) * 180 / Math.PI;
    const g = el.append("g").attr("transform", `translate(${cx},${cy}) rotate(${rot})`);
    // drawn as a path from the top, clockwise, so the stroke grows from 12 o'clock
    const d = `M0,${-RY}A${RX},${RY} 0 1,1 0,${RY}A${RX},${RY} 0 1,1 0,${-RY}`;
    [[7, 0.15], [2.2, 1]].forEach(([w, o]) => g.append("path").attr("d", d)
      .attr("fill", "none").attr("stroke", col).attr("stroke-width", w).attr("opacity", o)
      .attr("stroke-dasharray", `${len * prog} ${len + 10}`));
    if (h.label === false) return;
    const place = h.place || "above";
    const tx = place === "left" ? cx - RX - 8 : place === "right" ? cx + RX + 8 : cx;
    const ty = place === "below" ? cy + RY + 22 : place === "above" ? cy - RY - 10 : cy + 5;
    el.append("text").attr("class", "narr-tag").attr("x", tx).attr("y", ty)
      .attr("text-anchor", place === "left" ? "end" : place === "right" ? "start" : "middle")
      .attr("fill", col).attr("opacity", prog).text((h.label || "").toUpperCase());
  }
  /** A star living its life: a glowing disk that swings back and forth between
   *  two points (swing: [from, to], each { obj } or { r, m }), each swing a
   *  little further and slower, swelling and reddening toward `to` and shrinking
   *  back as it falls. period (s, default 2.4) is the first swing's length. */
  /** How far along its track a swing is (0 at `from`, 1 at `to`) after `age` s:
   *  the swings stretch out over time (the period grows ~6% a swing) and reach further. */
  function swingU(h, age) {
    const P0 = h.period ?? 2.4, g = 0.06;
    const n = Math.log1p(g * Math.max(0, age) / P0) / Math.log1p(g);
    return (0.5 - 0.5 * Math.cos(2 * Math.PI * n)) * Math.min(1, 0.45 + 0.12 * n);
  }
  function drawSwing(el, h, age) {
    const pt = (q) => { const o = q.obj && objByName.get(q.obj); return o ? [o.logR, o.logM] : [q.r, q.m]; };
    const [A, B] = h.swing.map(pt);
    const [x1, y1, x2, y2] = [sx(A[0]), sy(A[1]), sx(B[0]), sy(B[1])];
    const fade = smooth(age / 0.6);
    el.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)   // the track
      .attr("stroke", "#ffd54f").attr("stroke-width", 1.4).attr("stroke-dasharray", "3 5").attr("opacity", 0.45 * fade);
    const u = swingU(h, age);
    const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
    const col = d3.interpolateRgb("#ffe27a", "#ff6a3d")(u);
    if (h.core) {
      // two circles: a small hot core that stays put inside the star, and the outer
      // layers swelling into a red giant and falling back
      const R = (9 + 30 * u) * fade;
      el.append("circle").attr("cx", x).attr("cy", y).attr("r", R * 1.6).attr("fill", col).attr("opacity", 0.14).attr("filter", "url(#narr-soft)");
      el.append("circle").attr("cx", x).attr("cy", y).attr("r", R).attr("fill", col).attr("opacity", 0.32)
        .attr("stroke", col).attr("stroke-width", 2);
      el.append("circle").attr("cx", x).attr("cy", y).attr("r", 4.5 * fade).attr("fill", "#fff7d6");
      if (h.label) el.append("text").attr("class", "narr-tag").attr("x", x).attr("y", y - R - 9)
        .attr("text-anchor", "middle").attr("fill", col).text(h.label.toUpperCase());
      return;
    }
    const R = (8 + 14 * u) * fade;
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", R * 2.2).attr("fill", col).attr("opacity", 0.18).attr("filter", "url(#narr-soft)");
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", R).attr("fill", col).attr("opacity", 0.85);
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", R + 3).attr("fill", "none").attr("stroke", "#fff").attr("stroke-width", 1).attr("opacity", 0.5);
    if (h.label) el.append("text").attr("class", "narr-tag").attr("x", x).attr("y", y - R - 9)
      .attr("text-anchor", "middle").attr("fill", col).text(h.label.toUpperCase());
  }
  /** A dying star splitting in two (split: { from, core, shell }, each { obj } or
   *  { r, m }): the core slides to `core` and shrinks to a hot white dot, the outer
   *  layers drift to `shell`, opening into a fading ring. draw (s, default 2.4);
   *  coreLabel / shellLabel show once they arrive. */
  function drawSplit(el, h, age) {
    const pt = (q) => { const o = q.obj && objByName.get(q.obj); return o ? [o.logR, o.logM] : [q.r, q.m]; };
    // start where the swelling star is right now (the core-and-layers swing before it),
    // so nothing jumps; without one, start at `from`
    let start = pt(h.split.from), R0 = 39;
    const sw = highlights.filter(q => q.swing && q.core && q.t0 <= h.t0 + 0.01).pop();
    if (sw && h.t0 - sw.t0 < 60) {
      const u0 = swingU(sw, h.t0 - sw.t0), [P, Q] = sw.swing.map(pt);
      start = [P[0] + (Q[0] - P[0]) * u0, P[1] + (Q[1] - P[1]) * u0];
      R0 = 9 + 30 * u0;
    }
    const A = [sx(start[0]), sy(start[1])];
    const [C, S] = [h.split.core, h.split.shell].map(pt).map(([r, m]) => [sx(r), sy(m)]);
    const p = d3.easeCubicInOut(clamp01(age / (h.draw ?? 2.4)));
    const lerp = (P, Q) => [P[0] + (Q[0] - P[0]) * p, P[1] + (Q[1] - P[1]) * p];
    const [sxp, syp] = lerp(A, S), [cxp, cyp] = lerp(A, C);
    // the outer layers: a red disc thinning into a ring
    const Rs = R0 + (75 - R0) * p, scol = d3.interpolateRgb("#ff6a3d", "#ff8fb0")(p);
    el.append("circle").attr("cx", sxp).attr("cy", syp).attr("r", Rs).attr("fill", scol).attr("opacity", 0.32 * (1 - p) + 0.06)
      .attr("stroke", scol).attr("stroke-width", 2 + 3 * p).attr("stroke-opacity", 0.9 - 0.3 * p);
    // the core: small, white-hot, a trail behind it
    el.append("line").attr("x1", A[0]).attr("y1", A[1]).attr("x2", cxp).attr("y2", cyp)
      .attr("stroke", "#bfe3ff").attr("stroke-width", 1.4).attr("stroke-dasharray", "3 5").attr("opacity", 0.5);
    el.append("circle").attr("cx", cxp).attr("cy", cyp).attr("r", 10).attr("fill", "#bfe3ff").attr("opacity", 0.25).attr("filter", "url(#narr-soft)");
    el.append("circle").attr("cx", cxp).attr("cy", cyp).attr("r", 4.5 - 1 * p).attr("fill", d3.interpolateRgb("#fff7d6", "#e8f4ff")(p));
    const lab = clamp01((p - 0.8) / 0.2);
    if (h.coreLabel) el.append("text").attr("class", "narr-tag").attr("x", cxp).attr("y", cyp + 24).attr("text-anchor", "middle")
      .attr("fill", "#bfe3ff").attr("opacity", lab).text(h.coreLabel.toUpperCase());
    if (h.shellLabel) el.append("text").attr("class", "narr-tag").attr("x", sxp).attr("y", syp - Rs - 10).attr("text-anchor", "middle")
      .attr("fill", scol).attr("opacity", lab).text(h.shellLabel.toUpperCase());
  }
  /** A region of the chart: { poly: [[r, m], …], fill, label?, labelAt?: [r, m] },
   *  fading in (e.g. what's been ruled out as dark matter). */
  function hatchFill(col) {
    const id = "narr-hatch-" + col.replace(/[^0-9a-z]/gi, "");
    if (defs.select("#" + id).empty())
      defs.append("pattern").attr("id", id).attr("width", 9).attr("height", 9).attr("patternUnits", "userSpaceOnUse")
        .attr("patternTransform", "rotate(45)")
        .append("line").attr("x1", 0).attr("y1", 0).attr("x2", 0).attr("y2", 9).attr("stroke", col).attr("stroke-width", 2.4);
    return `url(#${id})`;
  }
  function drawPoly(el, h, age) {
    const op = h.instant ? 1 : smooth(age / 0.9), col = h.fill || "#3b6fd8";
    const pts = h.poly.map(([r, m]) => `${sx(r).toFixed(1)},${sy(m).toFixed(1)}`).join(" ");
    // hatch: crossed out, a ruled-out area
    el.append("polygon").attr("points", pts).attr("fill", h.hatch ? hatchFill(col) : col).attr("opacity", (h.opacity ?? 0.5) * op)
      .attr("stroke", col).attr("stroke-width", 1.4).attr("stroke-opacity", 0.9 * op);
    if (h.label && h.labelCenter) {
      // in the middle of the region as it is on screen (its box, cut to the plot), at labelSize
      // px, with an optional smaller note under it ("\n" stacks lines in either)
      const plot = app.plot(), xs = h.poly.map(p => sx(p[0])), ys = h.poly.map(p => sy(p[1]));
      const [b0, b1] = screenBand(d3.min(ys), d3.max(ys));
      const x = (Math.max(d3.min(xs), plot.x, 0) + Math.min(d3.max(xs), plot.x + plot.w, massAxisX(layer.clientWidth))) / 2;
      const big = h.labelSize ?? 26, LH = Math.round(big * 1.12), ns = Math.round(Math.max(13, big * 0.55)), NH = Math.round(ns * 1.25);
      const lines = h.label.split("\n"), notes = h.note ? h.note.split("\n") : [];
      const y0 = (b0 + b1) / 2 - ((lines.length - 1) * LH + notes.length * NH) / 2 + big * 0.35;
      const op = h.instant ? 1 : smooth((age - 0.3) / 0.6), col = h.labelColor || "#fff";
      const t = el.append("text").attr("class", "narr-sidelabel").attr("x", x).attr("y", y0).attr("text-anchor", "middle")
        .attr("fill", col).attr("opacity", op).style("font-size", `${big}px`).style("letter-spacing", "0.16em");
      lines.forEach((ln, i) => t.append("tspan").attr("x", x).attr("dy", i ? LH : 0).text(ln.toUpperCase()));
      const n = el.append("text").attr("class", "narr-sidenote").attr("x", x).attr("y", y0 + (lines.length - 1) * LH + NH + 2)
        .attr("text-anchor", "middle").attr("fill", col).attr("opacity", op).style("font-size", `${ns}px`);
      notes.forEach((ln, i) => n.append("tspan").attr("x", x).attr("dy", i ? NH : 0).text(ln));
    } else if (h.label) {
      const [lr, lm] = h.labelAt || [h.poly.reduce((a, p) => a + p[0], 0) / h.poly.length, h.poly.reduce((a, p) => a + p[1], 0) / h.poly.length];
      const t = el.append("text").attr("class", "narr-tag").attr("x", sx(lr)).attr("y", sy(lm)).attr("text-anchor", "middle")
        .attr("fill", h.labelColor || "#fff").attr("opacity", h.instant ? 1 : smooth((age - 0.3) / 0.6));
      if (h.labelSize) t.style("font-size", `${h.labelSize}px`);
      h.label.split("\n").forEach((ln, i) => t.append("tspan").attr("x", sx(lr)).attr("dy", i ? "1.2em" : 0).text(ln.toUpperCase()));
    }
  }
  /** A big title in the middle of the screen: { title: "Here be dark matter?", y?: 0.4 };
   *  small: true for a quiet note (a source, a credit) */
  function drawTitle(el, h, age) {
    const SW = layer.clientWidth, SH = layer.clientHeight, op = h.instant ? 1 : smooth(age / 1.0);
    const t = el.append("text").attr("class", h.small ? "narr-note" : "narr-title").attr("x", SW / 2).attr("y", SH * (h.y ?? 0.4))
      .attr("text-anchor", "middle").attr("opacity", op);
    h.title.split("\n").forEach((ln, i) => t.append("tspan").attr("x", SW / 2).attr("dy", i ? "1.0em" : 0).text(ln.toUpperCase()));
  }
  /** A scoreboard in the middle of the screen, in the captions' font: { score: [["Gravity", 2],
   *  ["Electromagnetism", 0]], y?: its middle, a fraction of the screen's height (0.2 wide, 0.26 tall) }. The names
   *  small on top, the scores big below them, a "×" between (the author's design, 2026-11-03). */
  function drawScore(el, h, age) {
    const SW = layer.clientWidth, SH = layer.clientHeight, op = h.instant ? 1 : smooth(age / 0.6);
    const u = Math.min(SW, SH) / 420, cx = SW / 2, cy = SH * (h.y ?? (SW > SH ? 0.2 : 0.26));
    const g = el.append("g").attr("class", "narr-score").attr("opacity", op), panel = g.append("rect");
    const txt = (x, y, size, s, cls) => g.append("text").attr("class", cls).attr("x", x).attr("y", y)
      .attr("text-anchor", "middle").style("font-size", `${size}px`).text(s);
    const names = h.score.map(([name]) => txt(0, cy - 30 * u, 21 * u, name.toUpperCase(), "narr-score-name"));
    // each column as wide as its name, the two a "×" apart
    const w = Math.max(...names.map(t => t.node().getComputedTextLength())), dx = w / 2 + 26 * u;
    h.score.forEach(([, n], i) => {
      const x = cx + (i ? dx : -dx);
      names[i].attr("x", x);
      txt(x, cy + 42 * u, 76 * u, String(n), "narr-score-n");
    });
    txt(cx, cy + 26 * u, 34 * u, "×", "narr-score-x");
    const pw = 2 * dx + w + 40 * u, ph = 112 * u;
    panel.attr("x", cx - pw / 2).attr("y", cy - 58 * u).attr("width", pw).attr("height", ph).attr("rx", 14 * u)
      .attr("fill", "rgba(8,10,34,0.72)").attr("stroke", "rgba(255,233,163,0.35)").attr("stroke-width", 1.5);
    // at most 40% of a wide frame (the chart stays in view around it), 88% of a tall one
    const k = Math.min(1, SW * (SW > SH ? 0.4 : 0.88) / pw);
    if (k < 1) g.attr("transform", `translate(${cx},${cy}) scale(${k}) translate(${-cx},${-cy})`);
  }
  /** A card: { card: "E = mc²", hold?: 2, bg?: "#fff", arrow?: true, caption? } — the screen
   *  fades to the card's colour, holds the text (an equation: serif italic, a trailing "²"
   *  set as a superscript) for `hold` seconds, and fades back to the chart. Over the classic
   *  figure only its plot frame turns white, so the axes beside it stay readable; `arrow`
   *  draws a double arrow between them (left axis ↔ right axis) under the text, and `caption`
   *  goes under the arrow. */
  function drawCard(el, h, age, fr) {
    let X = 0, Y = 0, W = layer.clientWidth, H = layer.clientHeight;
    if (fr) {
      const lr = layer.getBoundingClientRect(), sc = lr.width / layer.clientWidth;
      X = (fr.x - lr.x) / sc; Y = (fr.y - lr.y) / sc; W = fr.w / sc; H = fr.h / sc;
    }
    const hold = h.hold ?? 2, op = smooth(age / 0.35) * (1 - smooth((age - 0.35 - hold) / 0.45));
    if (op <= 0) return;
    const ink = h.color || "#111";
    el.append("rect").attr("x", X).attr("y", Y).attr("width", W).attr("height", H)
      .attr("fill", h.bg || "#fff").attr("opacity", op);
    const sup = h.card.endsWith("²"), body = sup ? h.card.slice(0, -1) : h.card;
    const fs = Math.min(W * 0.2, H * 0.12), cx = X + W / 2, ty = Y + H * 0.42 + fs * 0.35;
    const t = el.append("text").attr("x", cx).attr("y", ty).attr("text-anchor", "middle")
      .attr("fill", ink).attr("opacity", op).style("font", `italic ${fs}px "Times New Roman", Georgia, serif`).style("stroke", "none");
    t.append("tspan").text(body);
    if (sup) t.append("tspan").attr("dy", -fs * 0.42).style("font-size", `${fs * 0.6}px`).text("2");
    if (h.arrow) {
      const ay = ty + fs * 0.75, x1 = X + 10, x2 = X + W - 10, k = 12;
      const g = el.append("g").attr("stroke", ink).attr("stroke-width", 2.5).attr("fill", "none")
        .attr("stroke-linecap", "round").attr("stroke-linejoin", "round").attr("opacity", op);
      g.append("line").attr("x1", x1).attr("x2", x2).attr("y1", ay).attr("y2", ay);
      g.append("path").attr("d", `M${x1 + k},${ay - k * 0.7}L${x1},${ay}L${x1 + k},${ay + k * 0.7}`);
      g.append("path").attr("d", `M${x2 - k},${ay - k * 0.7}L${x2},${ay}L${x2 - k},${ay + k * 0.7}`);
    }
    if (h.caption) el.append("text").attr("x", cx).attr("y", ty + fs * (h.arrow ? 1.35 : 0.8)).attr("text-anchor", "middle")
      .attr("fill", ink).attr("opacity", op).style("font", `600 ${Math.max(15, fs * 0.2)}px Inter, system-ui, sans-serif`)
      .style("stroke", "none").text(h.caption);
  }
  /** A labelled point: { mark: [r, m], label, color? } (a candidate with no object of its own) */
  function drawMark(el, h, age) {
    const op = h.instant ? 1 : smooth(age / 0.6), x = sx(h.mark[0]), y = sy(h.mark[1]), col = h.color || "#ffd54f";
    if (!h.bare) {   // (`bare: true`: the name alone, the thing itself is on the chart)
      el.append("circle").attr("cx", x).attr("cy", y).attr("r", 5).attr("fill", col).attr("opacity", op);
      el.append("circle").attr("cx", x).attr("cy", y).attr("r", 11).attr("fill", "none").attr("stroke", col).attr("stroke-width", 1.4).attr("opacity", 0.7 * op);
    }
    const place = h.place || "right", vert = place === "above" || place === "below", gap = h.gap ?? 18;   // (above/below: centred, `gap` px off the point)
    const tag = el.append("text").attr("class", "narr-tag narr-cand").attr("x", vert ? x + (h.dx ?? 0) : place === "left" ? x - (h.gap ?? 16) : x + (h.gap ?? 16))
      .attr("y", place === "above" ? y - gap : place === "below" ? y + gap + 10 : y + 5)
      .attr("text-anchor", vert ? "middle" : place === "left" ? "end" : "start").attr("fill", col).attr("opacity", op).text((h.label || "").toUpperCase());
    if (place === "left") { const over = 12 - (x - (h.gap ?? 16) - tag.node().getComputedTextLength()); if (over > 0) tag.attr("x", x - (h.gap ?? 16) + over).attr("y", y + 5 - Math.min(26, over * 1.3)); }   // (at the edge of the picture it stays in, and climbs over the point)
  }
  /** A colour key: { key: [["microwave", "#ff6b5e"], …], title?, y? (share of the height, 0.1) }, for a false-colour view */
  function drawKey(el, h, age) {
    const SW = layer.clientWidth, SH = layer.clientHeight, op = h.instant ? 1 : smooth(age / 0.6);
    const rows = h.key, y0 = SH * (h.y ?? 0.1), lh = 19;
    const g = el.append("g").attr("opacity", op);
    if (h.title) g.append("text").attr("class", "narr-tag").attr("x", SW / 2).attr("y", y0 - 10).attr("text-anchor", "middle")
      .attr("fill", "#e9ecf5").text(h.title.toUpperCase());
    rows.forEach(([name, col], i) => {
      const y = y0 + i * lh + 8;
      g.append("rect").attr("x", SW / 2 - 70).attr("y", y - 9).attr("width", 12).attr("height", 12).attr("rx", 2).attr("fill", col);
      g.append("text").attr("class", "narr-tag").attr("x", SW / 2 - 50).attr("y", y + 1.5).attr("fill", col).text(name.toUpperCase());
    });
  }
  /** The full-screen diagrams (src/narr-diagrams.js), on a canvas over the chart, under the captions:
   *  { horizons: { right? } }, { center: { slug? } }, { own: { phase } }, { cosmos: { zoom, rings } } */
  const OWN_FREEZE = cues.find(c => c.hl?.some(q => q.own?.phase === 1))?.time;
  // the phases of the crush and fusion diagrams: the time of each cue carrying { crush: { phase } } / { fuse: { phase } }
  // (the first one, without a phase, is "start"), so the drawing runs on the take's clock whatever cue is live
  const phaseTimes = (key) => Object.fromEntries(cues.filter(c => c.hl?.some(q => q[key])).map(c => [c.hl.find(q => q[key])[key].phase || "start", c.time]));
  const CATALOGUE_T = phaseTimes("catalogue"), CRUSH_T = phaseTimes("crush"), FUSE_T = phaseTimes("fuse"), WEAK_T = phaseTimes("weak"), DEUT_T = phaseTimes("deut"), EDGE_T = phaseTimes("edge"), OBS_T = phaseTimes("obs"), DIAMONDS_T = phaseTimes("diamonds"), FUSION_T = phaseTimes("fusionSim"), ATOMS_T = phaseTimes("atoms"), ESCAPE_T = phaseTimes("escape"), FIRE_T = phaseTimes("fire"),
    SPIN_T = Object.fromEntries(cues.flatMap(c => c.spin ? [c.spin].flat().map(q => [q, c.time]) : []));   // (src/narr-spin.js: one run, whatever cue is live)
  const DIAGRAM_KINDS = { own: cues.some(c => c.hl?.some(q => q.own)), center: cues.some(c => c.hl?.some(q => q.center)), cosmos: cues.some(c => c.hl?.some(q => q.cosmos)),
    particles: cues.some(c => c.hl?.some(q => q.crush || q.fuse || q.weak || q.deut || q.squeeze || q.diamonds || q.fusionSim)), edge: cues.some(c => c.hl?.some(q => q.edge || q.obs)), catalogue: cues.some(c => c.hl?.some(q => q.catalogue)), p10: cues.some(c => c.hl?.some(q => q.p10)), atoms: cues.some(c => c.hl?.some(q => q.atoms)) };
  // fusion as the lab's run (mode 2) in fours, its events on the cues' words (the author, 2026-11-18: a simulation, not
  // an animation): { fusionSim: { phase, P } }, phases start, capture (the fours join), energy (the burst), balance
  // (gravity's arrows back), fusion (the word); the run's settings for highlight h
  function fusionOpts(h) {
    const T = FUSION_T, t0 = T.start ?? h.t0, rel = (k) => T[k] != null ? T[k] - t0 : null;

      // the camera: opening close in, its protons the size and spacing of the degenerate matter's nuclei at its last zoom (on
      // the proton nearest the middle), out to the
      // whole run by 8 s; at the end, 2.4 s closing in on the last helium while it fades (the author, 2026-11-20)
      const end = Number.isFinite(h.t1) ? h.t1 - t0 : null, Z0 = h.fusionSim.zoom ?? 1.4;
      const zoom = [[0, Z0], [1.5, Z0], [8, 1], ...(end != null ? [[end, 1], [end + (h.out ?? 0.6), h.fusionSim.endZoom ?? 2.4]] : [])];
      // (the protons alone at first, pushing each other apart, the strong force's yellow reach on "doesn't reach very far",
      // the push out and the squeeze in from "so strong" to just before the capture: the author, 2026-11-20, 3:42–3:50)
      const staged = rel("reach") != null ? { ringsFrom: rel("reach"), repelWindow: [0.6, rel("reach") - 0.3], arrowsStrong: false,
        outWindow: rel("push") != null && rel("capture") != null ? [rel("push"), rel("capture") - 0.5] : null } : {};
      return { mode: 2, start: t0, from: 0, exact: RENDER, zoom, follow: [0, 8], P: { shrinkTime: Math.max(4, (rel("capture") ?? 14) - 1), ...h.fusionSim.P, ...staged, ...(h.fusionSim.P?.cycles ? { cycles: [rel("capture"), rel("capture") + 0.2], groupFuseAt: null, burstAt: null, inArrowsAt: null } : { groupFuseAt: rel("capture"), burstAt: rel("energy"), inArrowsAt: rel("balance") }) },
        tlabels: [["helium", "#ffd54a", (rel("capture") ?? 99) + (h.fusionSim.P?.cycles ? 0.4 : 1.4), h.fusionSim.P?.cycles ? (rel("capture") ?? 99) + 3.4 : rel("energy")], ["fusion", "#ff8a5c", rel("fusion") ?? 999, null]] };
  }
  // The crushed atoms carried into fusion's opening ({ morph: true }, from its cue to the fusion run's start): both runs
  // read without drawing (drawSqueeze's peek), each nucleus of the crush still on screen paired with the nearest proton of
  // fusion's first frame, and slid there, its size and turn eased over; the ones left over fade, the electrons fade out,
  // and gravity's red arrows round the edge double up ("if you add even more mass").
  function drawMorph(ctx, W, H, h, t, dpr) {
    const sc = cues.filter(c => c.time < h.t0 && c.hl?.some(q => q.squeeze)).at(-1), sq = sc?.hl.find(q => q.squeeze).squeeze;
    const fh = highlights.find(q => q.fusionSim && q.t0 >= h.t0 - 0.01);
    if (!sq || !fh) return;
    const T1 = FUSION_T.start ?? fh.t0, u = smooth((t - h.t0) / Math.max(0.1, T1 - h.t0));
    const A = drawSqueeze(ctx, W, H, { ...sq, start: sc.time, exact: RENDER, peek: true }, t, dpr);
    const B = h._target || (h._target = (() => { const g = drawSqueeze(ctx, W, H, { ...fusionOpts(fh), peek: true }, T1, dpr);
      const out = []; for (const b of g.S.blobs) b.nuclei.forEach((k, ki) => out.push({ x: g.ox + k.x * g.scale, y: g.oy + k.y * g.scale, r: k.r * g.scale, rot: k.rot, seed: b.id * 7.3 + ki * 13.1 }));
      return out; })());
    const src = []; for (const b of A.S.blobs) b.nuclei.forEach((k, ki) => src.push({ x: A.ox + k.x * A.scale, y: A.oy + k.y * A.scale, r: k.r * A.scale, rot: k.rot, seed: b.id * 7.3 + ki * 13.1 }));
    // (the pairs, made once: the targets on screen, each taking the nearest crush nucleus not yet taken)
    if (!h._pairs) {
      const m = W * 0.15, on = (p) => p.x > -m && p.x < W + m && p.y > -m && p.y < H + m, taken = new Set();
      h._pairs = B.map((q, j) => { if (!on(q)) return [-1, j]; let best = -1, bd = Infinity;
        src.forEach((p, i) => { if (taken.has(i) || !on(p)) return; const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = i; } });
        if (best >= 0) taken.add(best); return [best, j]; });
      h._left = src.map((_, i) => i).filter(i => !taken.has(i));
    }
    const F = nucleonFrames()?.proton, n = F?.length, fps = (F?.fps ?? 6) * 0.5;
    const nuc = (x, y, r, rot, fu, a) => {
      if (a <= 0.01) return; const d = r * 2 / 0.78;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
      if (n && F.at) ctx.drawImage(F.at(fu), -d / 2, -d / 2, d, d);
      else if (n) { const i = Math.floor(fu), f = fu - i; ctx.drawImage(F[((i % n) + n) % n], -d / 2, -d / 2, d, d);
        if (f > 0.02) { ctx.globalAlpha = a * f; ctx.drawImage(F[(((i + 1) % n) + n) % n], -d / 2, -d / 2, d, d); } }
      else { ctx.fillStyle = "#ff3b30"; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill(); }
      ctx.restore();
    };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // the electrons, fading
    const er = Math.max(1.2 * A.S.P.lineWidth * dpr, A.S.P.radius * A.S.P.electronSize * A.scale);
    ctx.globalAlpha = 1 - u; ctx.fillStyle = "#b3e5fc"; ctx.beginPath();
    for (const e of A.S.electrons) if (!e.nu) { const x = A.ox + e.x * A.scale, y = A.oy + e.y * A.scale; ctx.moveTo(x + er, y); ctx.arc(x, y, er, 0, 6.2832); }
    ctx.fill(); ctx.globalAlpha = 1;
    // (the die's frame: the crush's clock eased over to fusion's, the nearest turn of the loop, so nothing jumps at the hand-over)
    const ta = A.S.t, tb = t - T1;
    for (const i of h._left) { const p = src[i]; if (p) nuc(p.x, p.y, p.r, p.rot, ta * fps + p.seed, 1 - smooth(u * 1.6)); }
    for (const [i, j] of h._pairs) {
      const q = B[j], fb = tb * fps + q.seed;
      if (i < 0) { nuc(q.x, q.y, q.r, q.rot, fb, smooth((u - 0.3) / 0.7)); continue; }
      const p = src[i]; if (!p) continue;
      let fa = ta * fps + p.seed; if (n) fa += Math.round((fb - fa) / n) * n;
      let dr = q.rot - p.rot; dr -= Math.round(dr / 6.2832) * 6.2832;
      nuc(p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, p.r + (q.r - p.r) * u, p.rot + dr * u, fa + (fb - fa) * u, 1);
    }
    // gravity's arrows round the edge: the crush's own (squeeze-sim's inArrowsView, the same places and size on screen, so
    // nothing jumps as this takes over), then as many again between them from the cue on, all gone as fusion opens
    const P = A.S.P, u0 = W / A.S.W, L = P.radius * P.arrowSize, len = L * 1.6 * u0, inset = 24 * u0;
    const lwid = Math.max(0.9 * P.lineWidth * dpr, L * 0.06 * u0) * 1.2, step = P.radius * 1.6;
    const nx = Math.max(2, Math.round(A.S.W / step)), ny = Math.max(2, Math.round(A.S.H / step)), k = 1 - smooth((t - T1 + 0.4) / 0.4);
    const edge = (off, a) => { if (a <= 0.01) return;
      const pts = [];
      for (let i = 0; i < nx; i++) { const x = (i + off) / nx * W; pts.push([x, inset, 0, 1], [x, H - inset, 0, -1]); }
      for (let j = 0; j < ny; j++) { const y = (j + off) / ny * H; pts.push([inset, y, 1, 0], [W - inset, y, -1, 0]); }
      ctx.globalAlpha = a; ctx.strokeStyle = ctx.fillStyle = "rgb(255,80,70)"; ctx.lineWidth = lwid; ctx.lineCap = "round";
      for (const [x, y, ux, uy] of pts) {
        const x1 = x + ux * len, y1 = y + uy * len, hd = len * 0.65, hw = hd * 0.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1 - ux * hd * 0.8, y1 - uy * hd * 0.8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * hd - uy * hw, y1 - uy * hd + ux * hw); ctx.lineTo(x1 - ux * hd + uy * hw, y1 - uy * hd - ux * hw); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1; };
    edge(0.5, k);
    edge(1, k * smooth((t - h.t0) / 0.5));
  }
  // Escape velocity round a neutron star, then the star squeezed into a black hole (the author, 2026-11-24, the forces
  // Short, 1:58: "we zoom out the Neutron star, and then we show a series of circles around it with distance … the escape
  // velocities in all of them … a very slow zoom out … when you say the universe has a speed limit … start zooming in again
  // … the neutron star starts compressing and jiggling a little bit as if it's crushing under pressure … you show the
  // escape velocities inside it … at some point it's the speed of light … the star like explodes or something, and then
  // it's just a black hole … just put a black circle on it"). { escape: { phase } } cues: start (the dive in, then the slow
  // zoom out, a ring coming in at each distance), limit (back in), dense (the squeeze), c (light: the burst, the black
  // disk), hole (its name). A star of 1.4 suns, 12 km across its radius; v = √(2GM/r).
  let _escIntro;
  const escapeIntro = () => _escIntro ??= (cues.flatMap(c => c.hl || []).find(q => q.escape?.intro)?.escape.intro ?? 0);
  function drawEscapeIntro(ctx, W, H, t, dpr, u) {
    const css = (v) => v * dpr, cx = W / 2, cy = H / 2, lerp = (a, b, x) => a + (b - a) * x, lg = (a, b, x) => Math.exp(lerp(Math.log(a), Math.log(b), x));
    const sm = (x) => smooth(clamp01(x));
    ctx.save();
    for (let i = 0; i < 140; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6, x = (a - Math.floor(a)) * W, y = (b - Math.floor(b)) * H;
      ctx.fillStyle = `rgba(200,215,255,${(0.15 + 0.35 * ((a * 7) % 1 + 1) % 1) * sm(u / 0.5)})`; ctx.fillRect(x, y, css(1.1), css(1.1)); }
    // the world in km, the star at the origin; screen y down, so the atom's way out, up and to the right, is (0.8, −0.6)
    // (the atom by the surface while the camera pulls back onto the star, then it flies off: "then the uranium flies out")
    const fly = Math.max(0, (u - 0.55) / 0.45), d = [0.8, -0.6], dist = 18 + 8 * u + 520 * fly * fly, p = [d[0] * dist, d[1] * dist];
    const follow = 1 - sm(u / 0.55), c = [p[0] * follow, p[1] * follow];
    const kp = css(lg(40, 6, sm(u)));   // px a km: from close on the atom to the scene's first view (6 px a km)
    const X = (q) => cx + (q[0] - c[0]) * kp, Y = (q) => cy + (q[1] - c[1]) * kp;
    // the star, coming in from the corner
    drawNeutronStar(ctx, W, H, 12 * kp, 1, t, X([0, 0]), Y([0, 0]));
    // the atom: where the battery left it, shrinking as we pull back, a streak behind it toward the star
    const S = Math.min(W / 3, H * 0.62) * 0.98, size0 = S * 1.3 * 1.2, size = lg(size0, css(30), sm(u / 0.55));
    const ax = X(p), ay = Y(p) + (H * 0.42 - cy) * (1 - sm(u / 0.3));
    const len = size * (0.9 + 1.2 * u) + css(40) * u + css(260) * fly, bx = ax - d[0] * len, by = ay - d[1] * len;
    const g = ctx.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, "rgba(255,226,140,0.55)"); g.addColorStop(1, "rgba(255,226,140,0)");
    ctx.strokeStyle = g; ctx.lineCap = "round";
    for (const [off, w] of [[0, 0.32], [0.22, 0.1], [-0.22, 0.1], [0.34, 0.05], [-0.34, 0.05]]) {
      const nx = -d[1] * size * off, ny = d[0] * size * off; ctx.lineWidth = Math.max(css(1.5), size * w);
      ctx.beginPath(); ctx.moveTo(ax + nx, ay + ny); ctx.lineTo(bx + nx * 0.4, by + ny * 0.4); ctx.stroke(); }
    const since = t - (ATOMS_T.start ?? t);
    drawUraniumFlight(ctx, W, H, t, since, 2.4 * u * u, ax, ay, size, 1 - sm(u / 0.15));
    ctx.restore();
  }
  function drawEscape(ctx, W, H, t, dpr) {
    const T = ESCAPE_T; if (T.start == null) return;
    const GM = 1.4 * 1.32712e20, C = 299792.458, vAt = (km) => Math.sqrt(2 * GM / (km * 1000)) / 1000, RS = 2 * GM / (C * 1000) ** 2 / 1000;
    const R0 = 12, lerp = (a, b, u) => a + (b - a) * u, lg = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
    // the opening from the uranium battery (escape: { phase: "start", intro: s }; the author, 2026-11-25, long 5:40: no
    // flash of the chart, "keep the uranium atom in the center rotating with a trail as if it's moving very fast then we zoom
    // out the neutron star from the corner until it's centered in the screen and then the uranium flies out. As if we were
    // following the atom flying out of the star and now we start seeing the orbital velocities"): the camera on the atom,
    // the star huge in the lower-left corner, then the camera eases back onto the star, out to the scene's first view, and
    // the atom flies off up and to the right; the rest of the scene starts when it ends
    const INTRO = escapeIntro(), t0 = T.start + INTRO;
    if (INTRO > 0 && t < t0) { drawEscapeIntro(ctx, W, H, t, dpr, (t - T.start) / INTRO); return; }
    const tL = T.limit ?? t0 + 11, tD = T.dense ?? tL + 4.6, tC = T.c ?? tD + 2.8, tH = T.hole;
    const css = (v) => v * dpr, cx = W / 2, cy = H / 2;   // (the middle, where the zoom out lands its star)
    // the view, CSS px a km: in from the chart's dot, out slowly as the rings come in, back in on the limit, a little more in the squeeze
    let k;
    // (from the start: the zoom out of the neutrons lands on this star at 6 px a km, src/narr-p10.js; the author, 2026-11-24)
    const kOut = (tt) => { const v = clamp01((tt - t0) / Math.max(1, tL - t0)); return lg(6, 0.17, smooth(v) * 0.85 + v * 0.15); };
    if (t < tL) k = kOut(t);
    else if (t < tD) k = lg(0.17, 10, smooth((t - tL) / Math.min(2.6, tD - tL)));
    else k = lg(10, 11.5, smooth((t - tD) / Math.max(0.5, tC - tD)));
    const kp = css(k);
    // the star: its radius (the squeeze speeding up to the Schwarzschild radius), shaking more as it goes
    const u = clamp01((t - tD) / Math.max(0.5, tC - tD)), R = t < tD ? R0 : lerp(R0, RS, smooth(u) * 0.6 + u * 0.4);
    const shake = t >= tD && t < tC ? (0.4 + 2.6 * u) : 0, jx = shake * Math.sin(t * 71) * dpr, jy = shake * Math.cos(t * 53) * dpr;
    // (a few stars behind, still)
    ctx.save();
    for (let i = 0; i < 140; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6, x = (a - Math.floor(a)) * W, y = (b - Math.floor(b)) * H;
      ctx.fillStyle = `rgba(200,215,255,${0.15 + 0.35 * ((a * 7) % 1 + 1) % 1})`; ctx.fillRect(x, y, css(1.1), css(1.1)); }
    const font = (px, w = 700) => `${w} ${css(px)}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    const fmt = (v) => Math.round(v / 1000) * 1000 >= 1000 ? Math.round(v / 1000).toLocaleString("en-US") + ",000 km/s" : Math.round(v) + " km/s";
    const label = (text, x, y, col, a, px = 15, align = "left") => { px *= 1.35; if (a <= 0.01) return; ctx.globalAlpha = a; ctx.font = font(px); ctx.textAlign = align; ctx.textBaseline = "middle";
      ctx.lineWidth = css(3); ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.globalAlpha = 1; };
    const ring = (km, a, col = "rgba(120,190,255,0.8)", dash = true) => { const r = km * kp; if (a <= 0.01 || r < css(2)) return r;
      ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = css(1.3); ctx.setLineDash(dash ? [css(5), css(5)] : []);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; return r; };
    // ring labels to the right of the star, each at its own angle so close rings don't stack
    const ANG = { 20: -0.95, 50: -0.95, 100: -0.95, 200: -0.95, 500: -0.95, 1000: -0.95, 10: -1.0, 8: -0.1, 6: 0.85, 5: Math.PI + 0.45 };
    const ringLabel = (km, a, col = "#9fd3ff") => { const r = km * kp; if (r < css(30) || r > Math.min(W, H) * 0.62) return;
      const g = ANG[km] ?? -0.95, x = cx + Math.cos(g) * r, y = cy + Math.sin(g) * r;
      ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, css(2.6), 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      const L = Math.cos(g) < 0, dx = L ? -css(7) : css(7), al = L ? "right" : "left";
      label(`${km.toLocaleString("en-US")} km`, x + dx, y - css(11), "#cfe6ff", a, 13, al);
      label(fmt(vAt(km)), x + dx, y + css(9), col, a, 15, al); };
    // dots in circular orbit on each outer ring (the author, 2026-11-24: "add some dots orbiting those circles"): the
    // orbital speed, escape / √2, in slow motion by SLOW so the orbits can be seen (at true speed the 20 km one turns in
    // 1.3 ms, the 1000 km one in 0.46 s), every ring slowed alike so Kepler's ratios stay true: the inner ones race, the
    // outer ones crawl. Only the outer rings: inside 12.4 km (three Schwarzschild radii) no circular orbit is stable.
    const SLOW = 1000;
    const orbiters = (km, a) => { const r = km * kp; if (a <= 0.01 || r < css(6)) return;
      const P = 2 * Math.PI * km / (vAt(km) / Math.SQRT2) * SLOW, w = 2 * Math.PI / P;   // seconds an orbit (slowed), rad/s
      const n = km <= 50 ? 3 : 2, trail = Math.min(1.1, w * 0.12);   // the streak: the last 0.12 s of the path, at most a sixth of a turn
      for (let i = 0; i < n; i++) {
        const ph = (Math.sin(km * 12.9898 + i * 78.233) * 43758.5453 % 1 + 1) % 1, g = -(ph * 2 * Math.PI + w * t + i * 2 * Math.PI / n);
        ctx.lineCap = "round";
        for (let s = 0; s < 6; s++) { const g0 = g + trail * s / 6, g1 = g + trail * (s + 1) / 6;
          ctx.globalAlpha = a * 0.55 * (1 - s / 6); ctx.strokeStyle = "#cfe6ff"; ctx.lineWidth = css(2.2) * (1 - s / 8);
          ctx.beginPath(); ctx.arc(cx, cy, r, g1, g0, true); ctx.stroke(); }
        ctx.globalAlpha = a; ctx.fillStyle = "#ffffff"; ctx.shadowColor = "rgba(160,210,255,0.9)"; ctx.shadowBlur = css(6);
        ctx.beginPath(); ctx.arc(cx + Math.cos(g) * r, cy + Math.sin(g) * r, css(2.4), 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1; } };
    label(`orbits slowed ${SLOW.toLocaleString("en-US")}×`, W / 2, H * 0.12 + css(46), "#7fa8cc", smooth((t - t0 - 4.0) / 0.6) * (1 - smooth((t - tL) / 0.5)), 11, "center");
    // the outer rings: each comes in once the zoom brings it on screen, while zooming out, and stays on the way back in
    // (the author, 2026-11-24: "don't fade them, instead start zooming in again (keep the escape velocities already there)")
    const out = 1;
    const RINGS = [20, 50, 100, 200, 500, 1000];
    for (const km of RINGS) { const since = (() => { // when it first fitted on screen (its fade in)
        let lo = t0 + 3.0, hi = tL; if (t < lo) return null; const kAt = kOut;
        if (css(km * kAt(lo)) <= Math.min(W, H) * 0.47) return lo; if (css(km * kAt(Math.min(t, hi))) > Math.min(W, H) * 0.47) return null;
        for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (css(km * kAt(m)) > Math.min(W, H) * 0.47) lo = m; else hi = m; } return hi; })();
      if (since == null || t < since) continue; const a = smooth((t - since) / 0.6) * out;
      ring(km, a); orbiters(km, a); ringLabel(km, a); }
    // the inner rings, as the star passes them, and the light-speed one
    const INNER = [10, 8, 6, 5];
    for (const km of INNER) { if (R >= km && t < tC) continue;
      const a = (t < tC ? smooth((km - R) / 0.6) : 1) * (1 - smooth((t - tC - 0.4) / 0.8));
      ring(km, a); ringLabel(km, a); }
    // the star (or the black hole)
    const burst = t >= tC ? (t - tC) : -1;
    if (burst < 0 || burst < 0.12) {
      // the Star Forge's neutron star, the one the zoom out lands on (src/narr-p10.js), shrinking and shaking (the author,
      // 2026-11-24: "Keep the model neutron star it looks way better", not a white ball)
      const r = Math.max(css(1.6), R * kp), x = cx + jx, y = cy + jy;
      drawNeutronStar(ctx, W, H, r, 1, t, x, y);
    }
    if (burst >= 0) {
      const rs = RS * kp;
      // the black disk, a thin glow of bent light round it
      const halo = ctx.createRadialGradient(cx, cy, rs, cx, cy, rs * 2.2);
      halo.addColorStop(0, `rgba(255,190,120,${0.55 * smooth(burst / 0.6)})`); halo.addColorStop(0.25, `rgba(255,150,80,${0.18 * smooth(burst / 0.6)})`); halo.addColorStop(1, "rgba(255,150,80,0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, rs * 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(cx, cy, rs, 0, Math.PI * 2); ctx.fill();
      // the flash and the outer layers thrown off
      const f = clamp01(burst / 1.1);
      if (f < 1) { const fr = rs + css(260) * Math.sqrt(f), g = ctx.createRadialGradient(cx, cy, rs, cx, cy, fr);
        g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - f)})`); g.addColorStop(0.6, `rgba(170,210,255,${0.35 * (1 - f)})`); g.addColorStop(1, "rgba(170,210,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, fr, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 + Math.sin(i * 12.9) * 0.2, d = rs + css(40 + 220 * ((Math.sin(i * 78.2) + 1) / 2 * 0.5 + 0.5)) * Math.sqrt(f);
          ctx.fillStyle = `rgba(210,230,255,${1 - f})`; ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, css(2), css(2)); } }
    }
    // the words: the star's name and size, the escape speed at its surface as it shrinks, light's speed, the black hole
    const sr = Math.max(R * kp, css(4));
    if (burst < 0) {
      const v = vAt(R), aName = smooth((t - t0 - 1.0) / 0.6) * (t < tD ? 1 : 1 - smooth((t - tD) / 0.5));
      label("neutron star", cx, cy + sr + css(22), "#ffffff", aName, 18, "center");
      label(`${R0} km radius · 1.4 suns`, cx, cy + sr + css(40), "#cfe6ff", aName * (k > 1 ? 1 : smooth((k - 0.4) / 0.6)), 13, "center");
      const aS = (t < tL ? smooth((t - t0 - 1.4) / 0.5) * (1 - smooth((t - t0 - 2.8) / 0.4)) : 0) + (t >= tD ? smooth((t - tD) / 0.5) : 0);
      if (t < tL) label(`surface: escape ${fmt(v)}`, cx, cy - sr - css(18), "#ffffff", Math.min(1, aS), 17, "center");
      if (t >= tD) { const a = smooth((t - tD) / 0.5);
        label(`radius ${R.toFixed(1)} km`, cx, cy + sr + css(24), "#cfe6ff", a, 14, "center");
        label(`surface: escape ${fmt(v)}`, cx, cy + sr + css(48), v > C * 0.97 ? "#ffe082" : "#ffffff", a, 17, "center"); }
    }
    label("speed needed to escape, by distance", W / 2, H * 0.12, "#9fd3ff", smooth((t - t0 - 3.0) / 0.6) * (1 - smooth((t - tL) / 0.5)), 17, "center");
    label("from the centre", W / 2, H * 0.12 + css(24), "#cfe6ff", smooth((t - t0 - 3.0) / 0.6) * (1 - smooth((t - tL) / 0.5)), 13, "center");
    const aC = T.light != null ? smooth((t - T.light) / 0.5) : 0;
    label("speed of light: 299,792 km/s", W / 2, H * 0.12, "#ffe082", aC * (burst < 0 ? 1 : 1 - smooth((burst - 1.2) / 0.6)), 19, "center");
    if (burst >= 0) {
      label(`${RS.toFixed(1)} km: escape = light`, cx, cy - RS * kp - css(20), "#ffe082", smooth(burst / 0.4) * (1 - smooth((burst - 2.6) / 0.6)), 16, "center");
      label("black hole", cx, cy + RS * kp + css(26), "#ffffff", tH != null ? smooth((t - tH) / 0.5) : 0, 22, "center");
    }
    ctx.restore();
  }
  function drawDiagram(live, t) {
    const cv = layer.querySelector("#narr-diagram"), h = live.filter(q => q.horizons || q.center || q.own || q.cosmos || q.crush || q.fuse || q.weak || q.deut || q.squeeze || q.diamonds || q.fusionSim || q.morph || q.escape || q.edge || q.obs || q.catalogue || q.p10 || q.atoms || q.fire).sort((a, b) => b.t0 - a.t0)[0];   // the newest: an older one may still be live for its fade
    const spinOn = !h && Object.keys(SPIN_T).length > 0; if (!h && !spinOn) { cv.hidden = true; return; }
    cv.hidden = false;
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(layer.clientWidth * dpr), H = Math.round(layer.clientHeight * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const ctx = cv.getContext("2d");
    if (spinOn) { cv.style.opacity = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); const planck = SCENE.overlay === "planck"; (planck ? drawPlanck : drawSpin)(ctx, W, H, SPIN_T, t, { X: (r) => sx(r) * dpr, Y: (m) => sy(m) * dpr, xR: massAxisX(layer.clientWidth) * dpr, yR: Math.round(layer.clientHeight * (SCENE.rulerY ?? RULER_Y)) * dpr });
      return; }
    const age = t - h.t0;
    cv.style.opacity = (h.instant ? 1 : smooth(age / 0.7)) * (1 - smooth((t - h.t1) / (h.out ?? 0.6)));   // h.out: a slower fade out (s)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (h.horizons) drawHorizons(ctx, W, H, { ...h.horizons, age, instant: h.horizons.instant }, t);
    else if (h.center) drawCenter(ctx, W, H, { ...h.center, age });
    else if (h.own) drawOwn(ctx, W, H, { ...h.own, age, freezeAt: OWN_FREEZE }, t);
    else if (h.cosmos) drawCosmos(ctx, W, H, { ...h.cosmos, age }, t);
    else if (h.crush) drawCrush(ctx, W, H, { ...h.crush, ...CRUSH_T, age }, t);
    else if (h.fuse) drawFuse(ctx, W, H, { ...h.fuse, ...FUSE_T, age }, t);
    else if (h.weak) drawWeak(ctx, W, H, { ...h.weak, ...WEAK_T, age }, t);
    else if (h.deut) drawDeut(ctx, W, H, { ...h.deut, ...DEUT_T, age }, t);
    else if (h.obs) drawObservable(ctx, W, H, { ...h.obs, ...OBS_T }, t);
    else if (h.edge) drawEdge(ctx, W, H, { ...h.edge, ...EDGE_T }, t);
    else if (h.squeeze) drawSqueeze(ctx, W, H, { ...h.squeeze, start: h.t0, exact: RENDER }, t, dpr);
    else if (h.diamonds) drawDiamonds(ctx, W, H, { ...DIAMONDS_T }, t);
    else if (h.atoms) drawAtoms(ctx, W, H, { ...ATOMS_T }, t);
    // fire as a simulation (src/narr-fire.js; the author, 2026-12-02): { fire: { phase } }, phases start (the wood, still),
    // heat (the heater comes on), color (the colours come in); one run from start to the last fire cue's end
    else if (h.fire) { const s0 = FIRE_T.start ?? h.t0; drawFire(ctx, W, H, { start: s0, heatAt: (FIRE_T.heat ?? s0 + 1) - s0, colorAt: FIRE_T.color != null ? FIRE_T.color - s0 : null, seed: h.fire.seed }, t, dpr); }
    // a powers-of-ten zoom out (src/narr-p10.js): { p10: { … } }, its clock from the cue
    else if (h.p10) {
      // (it opens on the squeeze run's last frame: that run's cue, at its exact time, so the frame is the one already stepped)
      const sc = cues.filter(c => c.time < h.t0 && c.hl?.some(q => q.squeeze)).at(-1), sq = sc?.hl.find(q => q.squeeze).squeeze;
      drawP10(ctx, W, H, { ...h.p10, sim: h.p10.sim ?? (sq && { ...sq, start: sc.time }), start: h.t0, end: h.t1, exact: RENDER }, t, dpr);
    }
    // fusion as the lab's run (mode 2) in fours, its events on the cues' words (the author, 2026-11-18: a simulation, not
    // an animation): { fusionSim: { phase, P } }, phases start, capture (the fours join), energy (the burst), balance
    // (gravity's arrows back), fusion (the word)
    else if (h.fusionSim) drawSqueeze(ctx, W, H, fusionOpts(h), t, dpr);
    // the crushed atoms carried over into fusion's opening (the author, 2026-11-23, the forces Short, 0:50: "instead of the
    // cut between these scenes can we just move the atoms so they reach the new position we want them to? And when I say,
    // if you add more mass, then add more red arrows pointing inwards"): { morph: true } from its cue to the next
    else if (h.morph) drawMorph(ctx, W, H, h, t, dpr);
    else if (h.escape) {
      drawEscape(ctx, W, H, t, dpr);
      // (the zoom out of the neutrons, src/narr-p10.js, lands on this star: its last frame dissolves into it over 0.6 s)
      const p = live.find(q => q.p10 && q.t0 < h.t0), fade = 1 - smooth((t - h.t0) / 0.6);
      if (p && fade > 0.002) {
        const off = drawDiagram._off || (drawDiagram._off = document.createElement("canvas")); off.width = W; off.height = H;
        const o2 = off.getContext("2d"); o2.fillStyle = "#000"; o2.fillRect(0, 0, W, H);
        const sc = cues.filter(c => c.time < p.t0 && c.hl?.some(q => q.squeeze)).at(-1), sq = sc?.hl.find(q => q.squeeze).squeeze;
        drawP10(o2, W, H, { ...p.p10, sim: p.p10.sim ?? (sq && { ...sq, start: sc.time }), start: p.t0, end: p.t1, exact: RENDER }, t, dpr);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fade; ctx.drawImage(off, 0, 0); ctx.restore();
      }
    }
    else if (h.catalogue) drawCatalogue(ctx, W, H, { ...CATALOGUE_T }, t, (slug, r, m) => {
      // where the chart puts it now, so the pictures land on the chart's own (a catalogue dot: its numbers)
      const ob = objBySlug.get(slug); return { X: sx(ob ? ob.logR : r) * dpr, Y: sy(ob ? ob.logM : m) * dpr };
    });
  }
  /** Expansion as a picture gaining pixels: { pixels: { steps: [s, …], cell?, seed? } }, on its
   *  own over a black screen (no chart behind) and full screen, so no border is seen growing (the
   *  author's note, 2026-10-27: a border expanding is the balloon metaphor again). A picture of
   *  a few lit pixels; at each step (seconds after the cue) every pixel becomes 2 × 2, "one pixel
   *  into four": the old one keeps its place in the corner, the lit ones spread apart while
   *  staying the same size, and the new pixels fade in, dark, in the gaps that open between them. */
  function drawPixels(el, h, age) {
    if (h.pixels.photos) return drawPixelsStack(el, h, age);
    if (h.pixels.photo) return drawPixelsPhoto(el, h, age);
    if (h.pixels.fixed) return drawPixelsFixed(el, h, age);
    const o = h.pixels, cell = o.cell ?? 16, steps = o.steps || [], seed = o.seed ?? 7;
    const SW = layer.clientWidth, SH = layer.clientHeight, cx = SW / 2, cy = SH / 2;
    // how far each step has gone (0–1, eased over 1.2 s), and the spread so far
    const prog = steps.map(st => d3.easeCubicInOut(clamp01((age - st) / 1.2)));
    let L = 0; while (L < steps.length && prog[L] > 0) L++;            // steps begun
    const k = prog.reduce((a, p) => a * (1 + p), 1);                   // ×2 per step
    // pixels at the current level: index (p, q) sits at p · cell · k / 2^L from the centre
    const sp = cell * k / 2 ** L;
    const lit = (i, j) => {   // the original picture: a few lit pixels, colours from a hash
      const hsh = Math.abs(Math.sin(i * 127.1 + j * 311.7 + seed) * 43758.5453) % 1;
      return hsh < 0.13 ? ["#ffd54f", "#ffffff", "#80deea", "#ff8a80", "#b39ddb"][Math.floor(hsh / 0.026)] : null;
    };
    const tz = (n) => { let z = 0; n = Math.abs(n); if (!n) return 99; while (n % 2 === 0) { n /= 2; z++; } return z; };
    const g = el.append("g").attr("opacity", smooth(age / 0.6));
    g.append("rect").attr("x", 0).attr("y", 0).attr("width", SW).attr("height", SH).attr("fill", "#000");
    const pm = Math.ceil((SW / 2 + cell) / sp), qm = Math.ceil((SH / 2 + cell) / sp);
    for (let p = -pm; p <= pm; p++) for (let q = -qm; q <= qm; q++) {
      const x = cx + p * sp - cell / 2, y = cy + q * sp - cell / 2;
      // born at the step after which p and q were last both on the coarser grid
      const born = L - Math.min(L, tz(p), tz(q));                       // 0: an original pixel
      const col = born === 0 ? lit(p / 2 ** L, q / 2 ** L) : null;
      const a = born === 0 ? 1 : smooth((age - steps[born - 1] - 0.3) / 1.0);
      if (a <= 0) continue;
      g.append("rect").attr("x", x + 0.5).attr("y", y + 0.5).attr("width", cell - 1).attr("height", cell - 1)
        .attr("fill", col || "#0d0f16").attr("stroke", "rgba(255,255,255,0.13)").attr("stroke-width", 1).attr("opacity", a);
    }
  }
  /** `pixels.photos`: the author's own pixelated versions of a photograph, coarsest first (public/narration/photos/<name>,
   *  with the extension; `blocks`: each one's pixel size in its own px, 1 for the original), cropped to the stage's shape
   *  and shown one after another at `steps` (seconds after the cue). A white grid marks the pixels; at each step the new
   *  lines slide in from the line before them to cut each pixel in two each way, and the finer picture comes in as they
   *  arrive (the author, 2026-11-11: the Hubble Deep Field at 200, 100, 50, 25, 12 and 6 px, then the original). */
  function drawPixelsStack(el, h, age) {
    const o = h.pixels, names = o.photos, blocks = o.blocks || names.map((_, i) => 2 ** (names.length - 1 - i)), steps = o.steps || [];
    const SW = layer.clientWidth, SH = layer.clientHeight;
    const im0 = photoImgs.get(names[0]); if (!im0 || !im0.complete || !im0.naturalWidth) return;
    // the crop: the stage's shape out of the picture, centred; `crop: [x, y, w, h]` (shares) to choose another
    const IW = im0.naturalWidth, IH = im0.naturalHeight, A = SW / SH;
    let cx0, cy0, cw, ch;
    if (o.crop) [cx0, cy0, cw, ch] = [o.crop[0] * IW, o.crop[1] * IH, o.crop[2] * IW, o.crop[3] * IH];
    else if (IW / IH > A) { ch = IH; cw = IH * A; cx0 = (IW - cw) / 2; cy0 = 0; } else { cw = IW; ch = IW / A; cx0 = 0; cy0 = (IH - ch) / 2; }
    const k = SW / cw, X = (x) => (x - cx0) * k, Y = (y) => (y - cy0) * k;
    const prog = steps.map(st => d3.easeCubicInOut(clamp01((age - st - 0.25) / 0.7)));   // (the picture follows the first cuts)
    const g = el.append("g").attr("opacity", smooth(age / 0.6));
    g.append("rect").attr("x", 0).attr("y", 0).attr("width", SW).attr("height", SH).attr("fill", "#000");
    // a level's lines: the ones it shares with the coarser level and its own new ones, each as [axis, place]
    const lines = (b, bp) => {
      const out = [];
      for (let x = Math.floor(cx0 / b) * b; x <= cx0 + cw + 0.5; x += b) out.push(["v", x, bp != null && Math.abs(x / bp - Math.round(x / bp)) < 1e-6]);
      for (let y = Math.floor(cy0 / b) * b; y <= cy0 + ch + 0.5; y += b) out.push(["h", y, bp != null && Math.abs(y / bp - Math.round(y / bp)) < 1e-6]);
      return out;
    };
    for (let l = 0; l < names.length; l++) {
      const since = l ? age - steps[l - 1] : 1e9, a = l === 0 ? 1 : prog[l - 1];
      if (since < 0) break;
      const im = photoImgs.get(names[l]), b = blocks[l];
      if (a > 0 && im && im.complete && im.naturalWidth) g.append("image").attr("href", im.src).attr("x", X(0)).attr("y", Y(0))
        .attr("width", IW * k).attr("height", IH * k).attr("preserveAspectRatio", "none").style("image-rendering", "pixelated").attr("opacity", a);
      if (b * k < 3) continue;   // (the original: no grid)
      // the new lines cut in one by one, like a knife across a cake (the author, 2026-11-11): each at its place from
      // the start, drawn from the top (a vertical) or the left (a horizontal) to the far edge over CUT s, one after
      // another across the step's first SPREAD s; the ones shared with the coarser grid are already there
      const CUT = 0.35, SPREAD = 0.6;
      const fresh = lines(b, l ? blocks[l - 1] : null).filter(q => !q[2]);
      let d = "";
      fresh.forEach(([axis, p], i) => {
        const t0 = fresh.length > 1 ? (i / (fresh.length - 1)) * SPREAD : 0, f = l ? d3.easeCubicOut(clamp01((since - t0) / CUT)) : 1;
        if (f <= 0) return;
        if (axis === "v") d += `M${X(p).toFixed(1)},0V${(SH * f).toFixed(1)}`; else d += `M0,${Y(p).toFixed(1)}H${(SW * f).toFixed(1)}`;
      });
      // (fainter as the grid gets dense: at 6 px it would veil the picture)
      g.append("path").attr("d", d).attr("stroke", "#fff").attr("stroke-width", l === 0 ? 2 : 1.2).attr("opacity", (l === 0 ? 0.75 : 0.6) * Math.min(1, (b * k - 2) / 14));
    }
    // `measure: { from: [x, y], to: [[x, y], …] }` (the picture's px): arrows from one galaxy to its neighbours, each
    // with the distance in the picture's pixels as it is now, so the count doubles at every step while the galaxies stay
    // put (the author, rec76 5:04: "take a star in the center and make an arrow between two of its neighbors and measure
    // it in terms of pixels … it's 10 pixels and it's 20 pixels and it's 40 pixels")
    if (o.measure) {
      let L = 0;
      for (let l = 1; l < names.length; l++) if (age >= steps[l - 1] && prog[l - 1] > 0.5) L = l;
      const [fx, fy] = o.measure.from, m = g.append("g").attr("opacity", smooth((age - 0.8) / 0.6));
      const x1 = X(fx), y1 = Y(fy), pad = 18, hd = 13;
      m.append("circle").attr("cx", x1).attr("cy", y1).attr("r", pad - 4).attr("fill", "none").attr("stroke", "#ffd54f").attr("stroke-width", 2.5);
      for (const [tx, ty] of o.measure.to) {
        const x2 = X(tx), y2 = Y(ty), dd = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / dd, uy = (y2 - y1) / dd;
        const ax = x1 + ux * pad, ay = y1 + uy * pad, bx = x2 - ux * pad, by = y2 - uy * pad;
        const head = (px, py, sx, sy) => `M${px - sx * hd - sy * hd * 0.55},${py - sy * hd + sx * hd * 0.55}L${px},${py}L${px - sx * hd + sy * hd * 0.55},${py - sy * hd - sx * hd * 0.55}`;
        const path = `M${ax},${ay}L${bx},${by}` + head(bx, by, ux, uy) + head(ax, ay, -ux, -uy);
        m.append("path").attr("d", path).attr("stroke", "#000").attr("stroke-width", 6).attr("fill", "none").attr("opacity", 0.55).attr("stroke-linecap", "round");
        m.append("path").attr("d", path).attr("stroke", "#ffd54f").attr("stroke-width", 3).attr("fill", "none").attr("stroke-linecap", "round");
        const n = Math.max(1, Math.round(Math.hypot(tx - fx, ty - fy) / blocks[L])), side = uy > 0 ? 1 : -1;
        m.append("text").attr("class", "narr-tag").attr("text-anchor", "middle").attr("fill", "#ffd54f")
          .attr("x", (x1 + x2) / 2 + uy * 30 * side).attr("y", (y1 + y2) / 2 - ux * 30 * side + 8)
          .style("paint-order", "stroke").attr("stroke", "#000").attr("stroke-width", 5)
          .text(`${n.toLocaleString("en")} pixel${n === 1 ? "" : "s"}`.toUpperCase());
      }
    }
  }
  /** `pixels.photo`: the picture is a photograph of stars (public/narration/photos/<photo>.jpg, `crop: [x, y, w, h]` as
   *  shares of it, 9:16), seen through pixels that start big (cell · 3^steps) and get 3 × 3 finer at each step, the grid
   *  white. Each pixel shows the light that falls in it, the level exposed so its brightest pixel is white: a star is a
   *  point, so as the pixels get finer its light stays in the one it is in and the ones round it go dark (the author,
   *  2026-11-11: "the more you increase the resolution the more the centre pixel is the one where most of the light will
   *  stay, unlike the Mona Lisa, where each new pixel carries new information"). */
  const pixelLevels = new Map();
  function drawPixelsPhoto(el, h, age) {
    const o = h.pixels, steps = o.steps || [], big = (o.cell ?? 3) * 3 ** steps.length;
    const SW = layer.clientWidth, SH = layer.clientHeight, cx = SW / 2, cy = SH / 2;
    const im = photoImgs.get(o.photo); if (!im || !im.complete || !im.naturalWidth) return;
    const prog = steps.map(st => d3.easeCubicInOut(clamp01((age - st) / 1.2)));
    // the grid's cells counted from the centre: the first pixels' edges at cx ± big/2 (and the finer ones inside them)
    const nx = 2 * Math.ceil(cx / big + 0.5), ny = 2 * Math.ceil(cy / big + 0.5), x0 = cx - nx / 2 * big, y0 = cy - ny / 2 * big;
    const fine = o.cell ?? 3, FW = Math.round(nx * big / fine), FH = Math.round(ny * big / fine);   // the finest level's cells
    const key = `${o.photo}|${(o.crop || []).join(",")}|${FW}x${FH}`;
    let lv = pixelLevels.get(key);
    if (!lv) {   // the photo's crop at the finest grid, then each coarser level's cells as sums of it, each exposed on its own
      const c = document.createElement("canvas"); c.width = FW; c.height = FH;
      const g2 = c.getContext("2d"), [u, v, w, z] = o.crop || [0, 0, 1, 1];
      g2.drawImage(im, u * im.naturalWidth, v * im.naturalHeight, w * im.naturalWidth, z * im.naturalHeight, 0, 0, FW, FH);
      const d = g2.getImageData(0, 0, FW, FH).data, lum = new Float32Array(FW * FH), col = [];
      for (let i = 0; i < FW * FH; i++) lum[i] = 0.2126 * d[4 * i] + 0.7152 * d[4 * i + 1] + 0.0722 * d[4 * i + 2];
      lv = { urls: new Map(), lum, d, FW, FH };
      pixelLevels.set(key, lv);
    }
    const level = (s) => {   // a data URL of the picture at cells of s px (s = fine · 3^k)
      if (lv.urls.has(s)) return lv.urls.get(s);
      const k = Math.round(s / fine), cw = Math.floor(lv.FW / k), ch = Math.floor(lv.FH / k), sums = new Float32Array(cw * ch * 3);
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
        let r = 0, g = 0, b = 0;
        for (let y = j * k; y < (j + 1) * k; y++) for (let x = i * k; x < (i + 1) * k; x++) { const q = 4 * (y * lv.FW + x); r += lv.d[q]; g += lv.d[q + 1]; b += lv.d[q + 2]; }
        const n = 3 * (j * cw + i); sums[n] = r; sums[n + 1] = g; sums[n + 2] = b;
      }
      // exposed on its own: the sky black (the level's median cell and below), its brightest cell white, so the coarse
      // picture is a few lit pixels on black, as the drawn one was, and the stars come out of it
      const L = new Float32Array(cw * ch);
      for (let n = 0, i = 0; n < sums.length; n += 3, i++) L[i] = 0.2126 * sums[n] + 0.7152 * sums[n + 1] + 0.0722 * sums[n + 2];
      const sorted = Float32Array.from(L).sort(), black = sorted[Math.floor(sorted.length * 0.55)], white = Math.max(black + 1, sorted[sorted.length - 1]);
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      const g2 = c.getContext("2d"), out = g2.createImageData(cw, ch);
      for (let n = 0, i = 0, q = 0; n < sums.length; n += 3, i++, q += 4) {
        const f = L[i] > black ? Math.pow(Math.min(1, (L[i] - black) / (white - black)), 0.85) / L[i] : 0;
        out.data[q] = Math.min(255, Math.round(255 * sums[n] * f)); out.data[q + 1] = Math.min(255, Math.round(255 * sums[n + 1] * f)); out.data[q + 2] = Math.min(255, Math.round(255 * sums[n + 2] * f)); out.data[q + 3] = 255;
      }
      g2.putImageData(out, 0, 0);
      const url = c.toDataURL("image/png"); lv.urls.set(s, url); return url;
    };
    const g = el.append("g").attr("opacity", smooth(age / 0.6));
    g.append("rect").attr("x", 0).attr("y", 0).attr("width", SW).attr("height", SH).attr("fill", "#000");
    for (let l = 0; l <= steps.length; l++) {
      const a = l === 0 ? 1 : prog[l - 1];
      if (a <= 0) break;
      const s = big / 3 ** l, cw = Math.floor(lv.FW / Math.round(s / fine)), ch = Math.floor(lv.FH / Math.round(s / fine));
      g.append("image").attr("href", level(s)).attr("x", x0).attr("y", y0).attr("width", cw * s).attr("height", ch * s)
        .attr("preserveAspectRatio", "none").style("image-rendering", "pixelated").attr("opacity", a);
      // this level's grid, white, the first level's lines heavier
      let path = "";
      for (let x = x0; x <= x0 + cw * s + 0.5; x += s) path += `M${x.toFixed(1)},${y0}V${y0 + ch * s}`;
      for (let y = y0; y <= y0 + ch * s + 0.5; y += s) path += `M${x0},${y.toFixed(1)}H${x0 + cw * s}`;
      g.append("path").attr("d", path).attr("stroke", "#fff").attr("stroke-width", l === 0 ? 2 : 1).attr("opacity", a * (l === 0 ? 0.7 : 0.45));
    }
  }
  /** `pixels.fixed`: the same picture, its size kept, the pixels getting smaller (the author, 2026-11-10: "the pixel
   *  resolution increase should show pixels decreasing, not the picture increasing"). At each step every pixel
   *  becomes a 3 × 3 grid in its own place: a lit one shrinks to the middle one, still lit and centred where it
   *  was, the eight round it dark (the author, 2026-11-10: "one pixel becomes a 3x3 grid and only the center pixel
   *  is now filled, and then that once again"). `cell` is the pixels' size at the end, so they start at
   *  cell · 3^steps. The dark pixels are a grid of lines, each step's finer lines fading in. */
  function drawPixelsFixed(el, h, age) {
    const o = h.pixels, steps = o.steps || [], seed = o.seed ?? 7, big = (o.cell ?? 3) * 3 ** steps.length;
    const SW = layer.clientWidth, SH = layer.clientHeight, cx = SW / 2, cy = SH / 2;
    const prog = steps.map(st => d3.easeCubicInOut(clamp01((age - st) / 1.2)));
    const lit = prog.reduce((a, p) => a / (1 + 2 * p), big);          // a lit pixel's size now: ÷3 a step
    const col = (i, j) => {   // the original picture: a few lit pixels, colours from a hash
      const hsh = Math.abs(Math.sin(i * 127.1 + j * 311.7 + seed) * 43758.5453) % 1;
      return hsh < 0.13 ? ["#ffd54f", "#ffffff", "#80deea", "#ff8a80", "#b39ddb"][Math.floor(hsh / 0.026)] : null;
    };
    const g = el.append("g").attr("opacity", smooth(age / 0.6));
    g.append("rect").attr("x", 0).attr("y", 0).attr("width", SW).attr("height", SH).attr("fill", "#0d0f16");
    // the grid of every level so far, kept where the first pixels' edges were (centred on the screen)
    const x0 = cx - big / 2, y0 = cy - big / 2;
    let path = "";
    for (let l = 0; l <= steps.length; l++) {
      const a = l === 0 ? 1 : smooth((age - steps[l - 1] - 0.3) / 1.0);
      if (a <= 0) break;
      const s = big / 3 ** l; path = "";
      for (let x = x0 - Math.ceil(x0 / s) * s; x <= SW; x += s) path += `M${x.toFixed(1)},0V${SH}`;
      for (let y = y0 - Math.ceil(y0 / s) * s; y <= SH; y += s) path += `M0,${y.toFixed(1)}H${SW}`;
      g.append("path").attr("d", path).attr("stroke", "#000").attr("stroke-width", l === 0 ? 2 : 1).attr("opacity", a * (l === 0 ? 1 : 0.9));
    }
    // the lit ones, each centred in the first pixel it was
    const ia = Math.floor(-x0 / big) - 1, ib = Math.ceil((SW - x0) / big), ja = Math.floor(-y0 / big) - 1, jb = Math.ceil((SH - y0) / big);
    for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) {
      const c = col(i, j); if (!c) continue;
      const mx = x0 + (i + 0.5) * big, my = y0 + (j + 0.5) * big;
      g.append("rect").attr("x", mx - lit / 2 + 0.5).attr("y", my - lit / 2 + 0.5).attr("width", Math.max(1, lit - 1)).attr("height", Math.max(1, lit - 1)).attr("fill", c);
    }
  }
  /** A big free-standing word on the chart: { text, at: [r, m], color?, size? (px, 30), rotate? (°) } (a hub that
   *  arrows point out from); "\n" stacks lines, centred on `at` */
  // screen: true — `at` (text) and from/to { x, y } (arrows) are shares of the screen, not chart places: the thing
  // stays put while the camera moves under it (the author, 2026-11-23, the forces Short's two forces: "let these stick on
  // the screen instead of moving with the line")
  const onScreen = (fx, fy) => [layer.clientWidth * fx, layer.clientHeight * fy];
  /** A level of constant mass, dotted from the energy ruler (left) to the mass ruler (right), with arrowheads at both
   *  ends: { level: logM, label?: "1 MeV", note?: "energy ←→ mass" (over the middle) } — the same height read
   *  as an energy on one side and a mass on the other (video 6, after E = mc²; the author, 2026-11-30). */
  /** How far a level line at height y can run without crossing the rulers' own labels there: { left, right } (the
   *  author, 2026-11-30: "only wide enough to point to the labels, not cross them"). */
  function rulerClear(y) {
    const SW = layer.clientWidth, xR = massAxisX(SW), xL = SW - xR;
    let left = xL + 6, right = xR - 6;
    for (const t of [...gEnergy.selectAll("text").nodes(), ...gUnits.selectAll("text").nodes()]) {
      if (t.getAttribute("transform")) continue;
      let b; try { b = t.getBBox(); } catch { continue; }
      if (!b.width || b.y > y + 7 || b.y + b.height < y - 7) continue;
      if (b.x + b.width / 2 < SW / 2) left = Math.max(left, b.x + b.width + 7); else right = Math.min(right, b.x - 7);
    }
    return { left, right };
  }
  function drawLevel(el, h, age) {
    const SW = layer.clientWidth, y = sy(h.level), clr = rulerClear(y);
    const grow = d3.easeCubicOut(clamp01(age / 0.8)), cx = (clr.left + clr.right) / 2, half = (clr.right - clr.left) / 2;
    const x1 = cx - half * grow, x2 = cx + half * grow, col = h.color || "#ffe9a3";
    el.append("line").attr("x1", x1).attr("x2", x2).attr("y1", y).attr("y2", y).attr("stroke", col).attr("stroke-width", 1.8)
      .attr("stroke-dasharray", "3 5").attr("stroke-linecap", "round");
    if (h.arrows !== false && grow > 0.9) for (const [x, d] of [[x1, 1], [x2, -1]])
      el.append("path").attr("d", `M${x + 9 * d},${y - 5}L${x},${y}L${x + 9 * d},${y + 5}`).attr("fill", "none").attr("stroke", col)
        .attr("stroke-width", 2).attr("stroke-linecap", "round").attr("stroke-linejoin", "round");
    const a = smooth((age - 0.6) / 0.5);
    if (h.label) el.append("text").attr("class", "narr-tag").attr("text-anchor", "middle").attr("x", cx).attr("y", y - 8).attr("fill", col).attr("opacity", a).text(h.label.toUpperCase());
    if (h.note) el.append("text").attr("class", "narr-tag narr-hub").attr("text-anchor", "middle").attr("x", cx).attr("y", y - (h.label ? 34 : 10)).attr("fill", "#ffffff").attr("opacity", a).text(h.note.toUpperCase());
  }
  /** The first cue's time of a `chain` of highlights (the same chain name in back-to-back cues). */
  function chainStart(h) {
    let start = h.t0;
    if (!h.chain) return start;
    for (let q; (q = highlights.find(o => o !== h && o.chain === h.chain && Math.abs(o.t1 - start) < 0.05 && o.t0 < start)); ) start = q.t0;
    return start;
  }
  /** The wavelength-and-energy animation (video 6, the author, 2026-11-30: "a particle vibrating up and down and that
   *  measuring the sine wave and showing the wavelength size and how that varies"): a panel over the top of the frame
   *  tied to a probe on the Compton line. { wave: true, chain, on: [r, m] (where the probe starts: the electron), up?
   *  (decades of energy above `on` this cue slides the probe to, along the line, over `move` s (2.4) after `wait` s
   *  (0.3)), measure?: true (the bracket: one wavelength back from the particle), size?: true (the probe's guide down to
   *  the size ruler, its value there), label? (the heading), slope?: true (the last step: the panel goes, the stretch the
   *  probe swept stays lit with an arrow down it) }.
   *  In the panel the particle bobs on the right and its wave runs left at a steady speed, so a shorter wavelength is a
   *  faster vibration; the energy reads below it. On the chart a ring marks the particle, pulsing with the vibration,
   *  with a guide to the energy ruler and (from `size`) one to the size ruler: sliding up the line the energy rises, the
   *  wave tightens and the size guide moves left, all at once. The panel's wavelength is a diagram's, not to scale (it
   *  goes as energy^-`squeeze`, 0.25: two decades of energy in a panel would be a flat line and a blur).
   *  Everything is a function of t: the phase is the integral of the frequency from the chain's start, tabulated. */
  const waveTabs = new Map();
  function drawWave(el, h, t) {
    const W = layer.clientWidth, H = layer.clientHeight;
    const start = chainStart(h), steps = highlights.filter(q => q.chain === h.chain && q.wave).sort((a, b) => a.t0 - b.t0);
    const first = steps[0], [r0, m0] = first.on || [-10.41, -27.04], K = first.squeeze ?? 0.25, L0 = first.lambda ?? 0.26;
    // u(s): the probe's place, in decades of energy above where it started
    const uAt = (s) => { let u = 0; for (const q of steps) if (q.up != null && s >= q.t0) u += (q.up - u) * d3.easeCubicInOut(clamp01((s - q.t0 - (q.wait ?? 0.3)) / (q.move ?? 2.4))); return u; };
    const lam = (s) => L0 * 10 ** (-K * uAt(s)) * W;
    const V = W * 0.2, DT = 1 / 120;
    // phase(s): 2π ∫ v/λ from the start, tabulated once per chain
    const sig = start + "|" + steps.map(q => [q.t0, q.up, q.move, q.wait].join()).join(";");
    let tab = waveTabs.get(h.chain);
    if (!tab || tab.sig !== sig) { tab = { sig, ph: [0] }; waveTabs.set(h.chain, tab); }
    const phase = (s) => {
      const k = Math.max(0, (s - start) / DT), n = Math.ceil(k);
      while (tab.ph.length <= n) { const j = tab.ph.length; tab.ph.push(tab.ph[j - 1] + 2 * Math.PI * V / lam(start + (j - 0.5) * DT) * DT); }
      const i = Math.floor(k); return tab.ph[i] + (tab.ph[Math.min(n, tab.ph.length - 1)] - tab.ph[i]) * (k - i);
    };
    const cur = steps.filter(q => q.t0 <= t + 0.001).pop() || first, age = t - start;
    const slope = steps.find(q => q.slope), sAge = slope ? t - slope.t0 : -1;
    const panel = 1 - smooth(sAge / 0.5);            // the panel and the probe's guides leave as the slope takes over
    const u = uAt(t), ph = phase(t), L = lam(t), gold = "#ffd54f";
    const logR = r0 - u, logM = m0 + u, px = sx(logR), py = sy(logM);
    const x0 = W * 0.07, x1 = W * 0.93, cy = H * 0.185, A = H * 0.036, xp = W * 0.8, top = cy - H * 0.09, bot = cy + H * 0.118;

    // ── on the chart ──
    const g = el.append("g");
    // the stretch of the line the probe has swept, lit behind it: by the end, the slope
    let uLo = 0, uHi = 0;
    for (const s of [...steps.map(q => q.t0), t]) if (s <= t) { const v = uAt(s); uLo = Math.min(uLo, v); uHi = Math.max(uHi, v); }
    if (uHi - uLo > 0.01) {
      const xa = sx(r0 - uHi), ya = sy(m0 + uHi), xb = sx(r0 - uLo), yb = sy(m0 + uLo);
      const glow = sAge > 0 ? 0.75 + 0.25 * smooth(sAge / 0.5) : 0.75;
      g.append("line").attr("x1", xa).attr("y1", ya).attr("x2", xb).attr("y2", yb).attr("stroke", gold).attr("stroke-width", 11).attr("stroke-linecap", "round").attr("opacity", 0.2 * glow);
      g.append("line").attr("x1", xa).attr("y1", ya).attr("x2", xb).attr("y2", yb).attr("stroke", gold).attr("stroke-width", 3.4).attr("stroke-linecap", "round").attr("opacity", glow);
      if (sAge > 0) {   // "this downwards slope": an arrowhead at its lower end, and a glint running down it
        const d = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / d, uy = (yb - ya) / d, a = smooth(sAge / 0.5);
        const tip = [xb + ux * 16, yb + uy * 16], w = 10;
        g.append("path").attr("d", `M${tip[0]},${tip[1]}L${xb - ux * 6 - uy * w},${yb - uy * 6 + ux * w}L${xb - ux * 6 + uy * w},${yb - uy * 6 - ux * w}Z`).attr("fill", gold).attr("opacity", a);
        const k = d3.easeCubicInOut(clamp01((sAge - 0.1) / 1.3));
        if (k > 0 && k < 1) g.append("circle").attr("cx", xa + (xb - xa) * k).attr("cy", ya + (yb - ya) * k).attr("r", 7).attr("fill", "#fff8dc").attr("opacity", Math.sin(Math.PI * k));
      }
    }
    if (panel > 0.01) {
      const p = g.append("g").attr("opacity", panel), R = 15 + 2.2 * Math.sin(ph);
      const SW = W, xL = SW - massAxisX(SW), yB = H * (SCENE.rulerY ?? RULER_Y) - 10;
      const dash = (x1_, y1_, x2_, y2_, a) => p.append("line").attr("x1", x1_).attr("y1", y1_).attr("x2", x2_).attr("y2", y2_).attr("stroke", gold).attr("stroke-width", 1.5).attr("stroke-dasharray", "4 4").attr("opacity", 0.85 * a);
      // its energy, on the energy ruler
      const ke = d3.easeCubicOut(clamp01((age - 0.3) / 0.7));
      if (ke > 0) {
        // (it stops at the energy ruler's label there, pointing at it, not through it)
        const xStop = Math.min(px - R - 4, rulerClear(py).left), xe = px - R - (px - R - xStop) * ke;
        dash(px - R, py, xe, py, 1);
        if (ke > 0.95) p.append("path").attr("d", `M${xStop},${py}l9,-6v12Z`).attr("fill", gold);
      }
      // its size, on the size ruler
      const sz = steps.find(q => q.size), zAge = sz ? t - sz.t0 : -1;
      if (zAge > 0) {
        const kz = d3.easeCubicOut(clamp01(zAge / 0.7));
        dash(px, py + R, px, py + R + (yB - py - R) * kz, 1);
        if (kz > 0.95) p.append("path").attr("d", `M${px},${yB + 10}l-6,-9h12Z`).attr("fill", gold);
        p.append("text").attr("class", "narr-guide").attr("x", px + 7).attr("y", yB - 6).attr("text-anchor", "start").style("fill", gold)
          .attr("opacity", clamp01((zAge - 0.5) / 0.4)).call(supText, valueLabel(logR + W_OFF, SIZE_BASES));
      }
      // the leader up to the panel, and the ring, breathing with the vibration
      p.append("line").attr("x1", px).attr("y1", py - R).attr("x2", px).attr("y2", bot).attr("stroke", "#ffffff").attr("stroke-width", 1).attr("opacity", 0.35);
      p.append("circle").attr("cx", px).attr("cy", bot).attr("r", 3).attr("fill", "#ffffff").attr("opacity", 0.7);
      p.append("circle").attr("cx", px).attr("cy", py).attr("r", R + 5).attr("fill", "none").attr("stroke", gold).attr("stroke-width", 7).attr("opacity", 0.16);
      p.append("circle").attr("cx", px).attr("cy", py).attr("r", R).attr("fill", "none").attr("stroke", gold).attr("stroke-width", 2.4);
    }
    if (panel <= 0.01) return;

    // ── the panel ──
    const P = el.append("g").attr("opacity", panel);
    P.append("rect").attr("x", x0).attr("y", top).attr("width", x1 - x0).attr("height", bot - top).attr("rx", 14)
      .attr("fill", "#06061a").attr("opacity", 0.94).attr("stroke", "#ffffff").attr("stroke-opacity", 0.18);
    P.append("line").attr("x1", x0 + 14).attr("x2", x1 - 14).attr("y1", cy).attr("y2", cy).attr("stroke", "#ffffff").attr("stroke-opacity", 0.18).attr("stroke-dasharray", "2 6");
    // the track the particle bobs on
    P.append("line").attr("x1", xp).attr("x2", xp).attr("y1", cy - A - 9).attr("y2", cy + A + 9).attr("stroke", "#ffffff").attr("stroke-opacity", 0.22);
    // its wave, running left from it (at first only as far as it has had time to run), fading towards the far end
    const xEnd = Math.max(x0 + 14, xp - V * age), pts = [];
    for (let x = xp; x >= xEnd; x -= 1.5) pts.push([x, cy - A * Math.sin(ph - 2 * Math.PI * (xp - x) / L)]);
    const segs = 6, span = xp - (x0 + 14);
    for (let k = 0; k < segs && pts.length > 1; k++) {
      const n = Math.round(span / 1.5), a0 = Math.floor(n * k / segs), a1 = Math.min(pts.length - 1, Math.floor(n * (k + 1) / segs) + 1);
      if (a0 >= pts.length - 1) break;
      P.append("path").attr("d", "M" + pts.slice(a0, a1 + 1).map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L"))
        .attr("fill", "none").attr("stroke", "#80deea").attr("stroke-width", 2.6).attr("stroke-linecap", "round").attr("stroke-linejoin", "round").attr("opacity", 1 - 0.7 * k / (segs - 1));
    }
    const yp = cy - A * Math.sin(ph);
    P.append("circle").attr("cx", xp).attr("cy", yp).attr("r", 17).attr("fill", gold).attr("opacity", 0.25);
    P.append("circle").attr("cx", xp).attr("cy", yp).attr("r", 8).attr("fill", "#fff8dc").attr("stroke", gold).attr("stroke-width", 2);
    // one wavelength, measured back from the particle
    const ms = steps.find(q => q.measure), mAge = ms ? t - ms.t0 : -1, yb = cy + A + 20;
    if (mAge > 0) {
      const a = smooth(mAge / 0.5), k = d3.easeCubicOut(clamp01(mAge / 0.6)), xb = xp - L * k;
      const G = P.append("g").attr("opacity", a);
      for (const x of [xp - L, xp]) G.append("line").attr("x1", x).attr("x2", x).attr("y1", cy - A - 6).attr("y2", yb + 7).attr("stroke", gold).attr("stroke-width", 1.2).attr("stroke-dasharray", "2 4").attr("opacity", 0.6 * (x === xp ? 1 : k));
      G.append("line").attr("x1", xb).attr("x2", xp).attr("y1", yb).attr("y2", yb).attr("stroke", gold).attr("stroke-width", 2.2);
      for (const [x, d] of [[xb, 1], [xp, -1]]) G.append("path").attr("d", `M${x + 7 * d},${yb - 5}L${x},${yb}L${x + 7 * d},${yb + 5}`).attr("fill", "none").attr("stroke", gold).attr("stroke-width", 2.2).attr("stroke-linejoin", "round");
      G.append("text").attr("class", "narr-tag").attr("text-anchor", "end").attr("x", xp + 4).attr("y", yb + 25).attr("fill", gold).text("WAVELENGTH");
    }
    // its energy, the number the chart's energy ruler reads at the probe
    const E = P.append("g").attr("opacity", smooth((age - 0.4) / 0.5));
    E.append("text").attr("class", "narr-tag").attr("x", x0 + 18).attr("y", yb + 3).attr("fill", "#ffffff").attr("opacity", 0.7).style("font-size", "12px").text("ENERGY");
    E.append("text").attr("class", "narr-tag narr-hub").attr("x", x0 + 18).attr("y", yb + 25).attr("fill", gold).style("font-size", "20px").call(supText, valueLabel(logM + EV_PER_G, ENERGY_BASES));
    // the heading: each cue's label, cross-faded
    const heads = steps.filter(q => q.label && q.t0 <= t + 0.001).filter((q, i, a) => !i || q.label !== a[i - 1].label);
    heads.forEach((q, i) => {
      const nx = heads[i + 1], a = smooth((t - q.t0 - (i ? 0.25 : 0)) / 0.4) * (nx ? 1 - smooth((t - nx.t0) / 0.25) : 1);
      if (a <= 0.01) return;
      const tx = P.append("text").attr("class", "narr-tag narr-hub").attr("x", x0 + 18).attr("y", top + 27).attr("fill", i ? "#ffe9a3" : "#ffffff")
        .attr("opacity", a).style("font-size", "20px").text(q.label.toUpperCase());
      const w = tx.node().getComputedTextLength(), room = x1 - x0 - 36;   // a long heading shrinks to the panel
      if (w > room) tx.style("font-size", `${(20 * room / w).toFixed(1)}px`);
    });
  }
  function drawText(el, h, age) {
    // (`atWide`: its place on the horizontal frame, where the vertical one's falls under the captions or mid-frame:
    // the author, 2026-12-18, "clearly made in a position for a vertical video")
    const at = WIDE !== 1 && h.atWide ? h.atWide : h.at;
    const [X, Y] = h.screen ? onScreen(at[0], at[1]) : [sx(at[0]), sy(at[1])];
    const t = el.append("text").attr("class", "narr-tag narr-hub").attr("x", X).attr("y", Y)
      .attr("text-anchor", "middle").attr("fill", h.color || "#ffe9a3").attr("opacity", h.instant ? 1 : smooth(age / 0.6));
    if (h.rotate) t.attr("transform", `rotate(${h.rotate},${X},${Y})`);   // degrees (-90: reads upwards)
    if (h.size) t.style("font-size", `${h.size}px`);
    // (sub: the lines after the first smaller and lighter, a heading over its explanation)
    const lines = h.text.toUpperCase().split("\n");
    if (lines.length === 1) { t.text(lines[0]); return; }
    lines.forEach((s, i) => { const sp = t.append("tspan").attr("x", X).attr("dy", i ? "1.15em" : `${-0.575 * (lines.length - 1)}em`).text(s);
      if (h.sub && i) sp.style("font-size", `${Math.round((h.size || 22) * h.sub)}px`).attr("fill", h.subColor || "#e6e9f0"); });
  }
  /** A particle's picture anywhere on the chart: { pic: "deuterium", at: [r, m], size? (px, 140),
   *  label?, sub? }. The still content/icons/<pic>.webp, which the videos draw live and
   *  animated (src/hopf-icons.js, any Hopf particle id), the label and sub-line under it. */
  /** A video on the chart: { clip: "name" (public/narration/photos/<name>.mp4), from: [r, m],
   *  to?: [r, m], move?: [s0, s1] (seconds after it starts: the slide from `from` to `to`),
   *  lead?: s (the video starts this long after the highlight), size?: px (120) }. Drawn over
   *  the chart in screen blend (its black is see-through), following the camera; the video
   *  plays on the narration's clock, frame-exact in the renderer (pending() waits for its seek).
   *  Video 3's hydrogen collapsing into a neutron. */
  const clipsEl = () => layer.querySelector("#narr-clips");
  const clipEls = new Map();
  // The video plays hidden; each frame is copied onto a canvas with its black made see-through
  // (alpha from brightness), so it lies on the chart like a picture (CSS blending can't reach the
  // chart from this layer).
  function lumaFrame(c, v) {
    const S = c.width, x = c.getContext("2d", { willReadFrequently: true });
    if (v.readyState < 2) return;
    x.clearRect(0, 0, S, S); x.drawImage(v, 0, 0, S, S);
    const im = x.getImageData(0, 0, S, S), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = Math.max(d[i], d[i + 1], d[i + 2]);
      if (a < 2) { d[i + 3] = 0; continue; }
      const k = 255 / a; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; d[i + 3] = a;
    }
    x.putImageData(im, 0, 0);
  }
  function drawClipHl(h, t) {
    let e = clipEls.get(h);
    if (!e) {
      const v = document.createElement("video");
      Object.assign(v, { src: photoUrl(h.clip, true), muted: true, playsInline: true, preload: "auto" });
      v.className = "narr-clip-src";
      const c = document.createElement("canvas");
      c.width = c.height = 300; c.className = "narr-clip";
      v.addEventListener("seeked", () => lumaFrame(c, v));
      clipsEl().append(v, c); e = { v, c }; clipEls.set(h, e);
    }
    const { v, c } = e;
    // the same clip named by consecutive cues plays on as one (video 6's turning DNA), from the first one's start
    let start = h.t0, prev = null;
    for (let q; (q = highlights.find(o => o !== h && o.clip === h.clip && Math.abs(o.t1 - start) < 0.05 && o.t0 < start)); ) { prev = q; start = q.t0; }
    const next = highlights.some(o => o !== h && o.clip === h.clip && Math.abs(o.t0 - h.t1) < 0.05);
    const local = t - start, [s0, s1] = h.move || [0, 0];
    const u = h.to ? d3.easeCubicInOut(clamp01((local - s0) / Math.max(0.01, s1 - s0))) : 0;
    const r = h.from[0] + ((h.to || h.from)[0] - h.from[0]) * u, m = h.from[1] + ((h.to || h.from)[1] - h.from[1]) * u;
    const size = h.size ?? 120;
    let op = h.op ?? 1;
    if (prev && t < h.t1) op = 1;          // handed over: no fade in
    if (next && t >= h.t1) op = 0;         // handing over: the next one is already up
    if (h.fade !== false && !prev) op = Math.min(op, smooth((t - h.t0) / 0.6));
    Object.assign(c.style, { left: `${(sx(r) - size / 2).toFixed(1)}px`, top: `${(sy(m) - size / 2).toFixed(1)}px`,
      width: `${size}px`, height: `${size}px`, opacity: op.toFixed(3) });
    // loop: true wraps round (a seamless turn), else it holds on its last frame
    const dur = v.duration || 1e9, raw = local - (h.lead ?? 0);
    const want = h.loop && v.duration ? ((raw % dur) + dur) % dur : Math.max(0, Math.min(dur - 0.04, raw));
    let live = false;
    try { live = !RENDER && !audio.paused; } catch {}
    if (RENDER || !live) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - want) > 0.001) v.currentTime = want; }
    else { if (Math.abs(v.currentTime - want) > 0.25) v.currentTime = want; if (v.paused && want < (v.duration || 1e9) - 0.05) v.play().catch(() => {}); }
    if (!v.seeking) lumaFrame(c, v);
  }
  function dropClips(live) {
    for (const [h, e] of clipEls) if (!live.includes(h)) { e.v.remove(); e.c.remove(); clipEls.delete(h); }
  }
  /** Something flying off across the chart: { fly: { from: [r, m], to: [r, m] }, dur?: s (0.9),
   *  color?, label? } — a bright dot with a fading trail (a neutrino leaving). */
  function drawFly(el, h, age) {
    const dur = h.dur ?? 0.9, k = d3.easeCubicIn(clamp01(age / dur)), col = h.color || "#e1f5fe";
    if (age < 0 || k >= 1) return;
    const [r0, m0] = h.fly.from, [r1, m1] = h.fly.to;
    const at = (q) => [sx(r0 + (r1 - r0) * q), sy(m0 + (m1 - m0) * q)];
    const [x, y] = at(k), [tx, ty] = at(Math.max(0, k - 0.18));
    el.append("line").attr("x1", tx).attr("y1", ty).attr("x2", x).attr("y2", y).attr("stroke", col)
      .attr("stroke-width", 3).attr("stroke-linecap", "round").attr("opacity", 0.55);
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", 9).attr("fill", col).attr("opacity", 0.3);
    el.append("circle").attr("cx", x).attr("cy", y).attr("r", 4).attr("fill", "#fff");
    if (h.label) el.append("text").attr("class", "narr-tag").attr("x", x + 12).attr("y", y + 4).attr("fill", col).text(h.label.toUpperCase());
  }
  function drawPic(el, h, age, t) {
    // `path: [[s, r, m], …]`: seconds after the chain's first cue and the places it eases between (video 6's photon
    // sliding along the Compton line); `spin`: its own turn in rad/s (the live Hopf particle: ball end-on, wave side-on)
    let at = h.at;
    if (h.path) {
      // (each key: at s, start the slide to that place)
      const local = t - chainStart(h), P = h.path;
      let i = 0;
      while (i + 1 < P.length && P[i + 1][0] <= local) i++;
      const a0 = P[Math.max(0, i - 1)], u = i ? d3.easeCubicInOut(clamp01((local - P[i][0]) / Math.max(0.01, h.slide ?? 1.6))) : 1;
      at = [a0[1] + (P[i][1] - a0[1]) * u, a0[2] + (P[i][2] - a0[2]) * u];
    }
    const size = h.size ?? 140, x = sx(at[0]), y = sy(at[1]);
    const a = h.instant || (h.chain && chainStart(h) < h.t0 - 0.01) ? 1 : smooth(age / 0.8), grow = 0.85 + 0.15 * a;
    // `along: slope` (decades of mass per decade of size, −1 for the Compton line): the picture turned to lie along it
    const rot = h.along != null ? Math.atan2(sy(at[1] + h.along) - y, sx(at[0] + 1) - x) * 180 / Math.PI : (h.rot ?? null);
    el.append("image").attr("class", "narr-pic").attr("data-slug", h.pic).attr("data-spin", h.spin ?? null).attr("data-rot", rot)
      .attr("href", iconUrls[`../content/icons/${h.pic}.webp`] || "")
      .attr("x", x - size * grow / 2).attr("y", y - size * grow / 2).attr("width", size * grow).attr("height", size * grow)
      .attr("opacity", a);
    const lines = [h.label && [h.label.toUpperCase(), h.color || "#ffe9a3", null], h.sub && [h.sub, "#d8dde8", "13px"]].filter(Boolean);
    lines.forEach(([text, fill, fs], i) => {
      const t = el.append("text").attr("class", "narr-tag").attr("x", x).attr("y", y + size / 2 + 18 + 18 * i)
        .attr("text-anchor", "middle").attr("fill", fill).attr("opacity", a).text(text);
      if (fs) t.style("font-size", fs).style("letter-spacing", "0.02em").style("font-weight", 600);
    });
  }
  /** { arrow: true, from, to }: `from`/`to` are { obj } or { r, m }; with an object, `dx`/`dy` (px) offset the end from
   *  it on screen, so an arrow pointing at a picture keeps its size through a zoom; `label` sits mid-way, or over the
   *  start with `labelPos: "start"` (the "now" arrow the edge diagram takes over, The Cosmic Event Horizon, 2026-11-11). */
  function drawArrow(el, h, age) {
    const from = h.from.obj ? objByName.get(h.from.obj) : null;
    const to = h.to.obj ? objByName.get(h.to.obj) : null;
    const A = from ? [from.logR, from.logM] : [h.from.r, h.from.m];
    const B = to ? [to.logR, to.logM] : [h.to.r, h.to.m];
    const [x1, y1, x2r, y2r] = h.screen ? [...onScreen(h.from.x, h.from.y), ...onScreen(h.to.x, h.to.y)]
      : [sx(A[0]) + (h.from.dx || 0), sy(A[1]) + (h.from.dy || 0), sx(B[0]) + (h.to.dx || 0), sy(B[1]) + (h.to.dy || 0)];
    const prog = d3.easeCubicInOut(clamp01(age / (h.draw ?? 1.4)));
    // via: [[r, m] | { obj, dr?, dm? }, …]: a curved arrow through those points (a smooth spline), drawn on
    // from its start; the head follows the curve's last stretch
    if (h.via) {
      const pt = (v) => { const o = v.obj ? objByName.get(v.obj) : null; return o ? [sx(o.logR + (v.dr || 0)), sy(o.logM + (v.dm || 0))] : [sx(v[0] ?? v.r), sy(v[1] ?? v.m)]; };
      const pts = [[x1, y1], ...h.via.map(pt), [x2r, y2r]];
      const col = h.color || "#ffffff", w = h.width ?? 3;
      const path = el.append("path").attr("d", d3.line().curve(d3.curveCatmullRom.alpha(0.5))(pts)).attr("fill", "none")
        .attr("stroke", col).attr("stroke-width", w).attr("stroke-linecap", "round").attr("opacity", 0.95);
      const len = path.node().getTotalLength(), end = len * prog - (h.pad ?? 18);
      if (end <= 0) return path.remove();
      path.attr("stroke-dasharray", `${end} ${len}`);
      const p1 = path.node().getPointAtLength(end), p0 = path.node().getPointAtLength(Math.max(0, end - 8));
      const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x), ah = 10 + 2.5 * (w - 2);
      el.append("path").attr("d", `M${p1.x + 4 * Math.cos(ang)},${p1.y + 4 * Math.sin(ang)} L${p1.x - ah * Math.cos(ang - 0.45)},${p1.y - ah * Math.sin(ang - 0.45)} L${p1.x - ah * Math.cos(ang + 0.45)},${p1.y - ah * Math.sin(ang + 0.45)} Z`)
        .attr("fill", col);
      return;
    }
    // (padEnd: how far short of `to` the head stops, default 20 px like the start; 0 lands it on a line, the author's
    // "the blue arrow seems to be placed before the line ends", 2026-11-17)
    // (padStart, like padEnd; dots: a fine dotted guide with no head, as the chart's own fine-structure bracket draws
    // them from the two values it compares; raw: the label as written, not in capitals; sub: a second line under it)
    const pad = h.padStart ?? 20, pe = h.padEnd ?? 20, L = Math.hypot(x2r - x1, y2r - y1);
    if (L < pad + pe + 2) return;
    const ux = (x2r - x1) / L, uy = (y2r - y1) / L;
    const sxp = x1 + ux * pad, syp = y1 + uy * pad;
    const ex = sxp + (x2r - x1 - (pad + pe) * ux) * prog, ey = syp + (y2r - y1 - (pad + pe) * uy) * prog;
    const col = h.color || "#ffffff";
    // solid / width: a bold arrow (a movement to read at a glance), else a dashed path
    // (the shaft stops inside the head: drawn to the tip, its round end showed over the head's point, the author,
    // 2026-11-17, 1:57: "the end of the line is seen drawn over the tip of the arrow")
    const ah = 9 + 2.5 * ((h.width ?? 2) - 2), ang = Math.atan2(uy, ux), back = h.dots ? 0 : Math.min(ah * 0.7, Math.hypot(ex - sxp, ey - syp));
    el.append("line").attr("x1", sxp).attr("y1", syp).attr("x2", ex - ux * back).attr("y2", ey - uy * back)
      .attr("stroke", col).attr("stroke-width", h.width ?? 2).attr("stroke-dasharray", h.dots ? "2 6" : h.solid ? null : "6 5")
      .attr("stroke-dashoffset", h.dots ? 0 : -age * 18);
    if (!h.dots) el.append("path").attr("d", `M${ex},${ey} L${ex - ah * Math.cos(ang - 0.45)},${ey - ah * Math.sin(ang - 0.45)} L${ex - ah * Math.cos(ang + 0.45)},${ey - ah * Math.sin(ang + 0.45)} Z`)
      .attr("fill", col);
    // both: a head at the start too (an axis: it runs both ways)
    if (h.both && prog > 0.5) el.append("path").attr("d", `M${sxp},${syp} L${sxp + ah * Math.cos(ang - 0.45)},${syp + ah * Math.sin(ang - 0.45)} L${sxp + ah * Math.cos(ang + 0.45)},${syp + ah * Math.sin(ang + 0.45)} Z`)
      .attr("fill", col);
    if (h.to.mark) el.append("circle").attr("cx", x2r).attr("cy", y2r).attr("r", 4 * prog).attr("fill", col);
    if (h.label) {
      const atStart = h.labelPos === "start";
      el.append("text").attr("class", "narr-tag").attr("x", atStart ? sxp : (x1 + x2r) / 2).attr("y", (atStart ? syp : (y1 + y2r) / 2) - 10)
        .attr("text-anchor", h.labelAnchor || "middle").attr("fill", col).attr("opacity", prog).text(h.raw ? h.label : h.label.toUpperCase())
        // (labelSize: times the tag's size, with a dark edge round it; labelAnchor; labelDx / labelDy in px)
        .attr("dx", h.labelDx || null).attr("dy", h.labelDy || null).style("font-size", h.labelSize ? `calc(11.5px * var(--narr-text, 1) * ${h.labelSize})` : null)
        .style("paint-order", h.labelSize ? "stroke" : null).style("stroke", h.labelSize ? "rgba(6,6,26,0.9)" : null).style("stroke-width", h.labelSize ? "5px" : null);
      if (h.sub) el.append("text").attr("class", "narr-tag").attr("x", (x1 + x2r) / 2).attr("y", (y1 + y2r) / 2 + 22 * (h.labelSize || 1))
        .attr("text-anchor", "middle").attr("fill", col).attr("opacity", prog * 0.85).text(h.sub)
        .style("font-size", h.labelSize ? `calc(11.5px * var(--narr-text, 1) * ${h.labelSize})` : null)
        .style("paint-order", "stroke").style("stroke", "rgba(6,6,26,0.9)").style("stroke-width", "5px");
    }
  }

  // ---------- unit rulers (HUD) ----------
  const massAxisX = (SW) => SW - Math.round(SW * 0.065);
  const W_OFF = Math.log10(2);
  // In-between ticks for the rulers: every decade once there's room for it (10 kg,
  // 100 kg between 1 kg and 1 tonne), and 2–9× inside a decade when zoomed in far
  // enough to see the log lines (20 kg, 30 kg…). The named units go first and win.
  // Prefix bases in log10 of the ruler's unit (grams; centimetres of diameter).
  const MASS_BASES = [[-18, "ag"], [-15, "fg"], [-12, "pg"], [-9, "ng"], [-6, "μg"], [-3, "mg"], [0, "g"], [3, "kg"], [6, "t"], [9, "kt"], [12, "Mt"], [15, "Gt"]];
  const SIZE_BASES = [[-13, "fm"], [-10, "pm"], [-7, "nm"], [-4, "μm"], [-1, "mm"], [0, "cm"], [2, "m"], [5, "km"]];
  const ENERGY_BASES = [[-3, "meV"], [0, "eV"], [3, "keV"], [6, "MeV"], [9, "GeV"], [12, "TeV"], [15, "PeV"], [18, "EeV"]];
  const EV_PER_G = 32.75, ENERGY_BELOW = -18;   // log10 of 1 g × c² in eV; where the mass ruler turns to eV/c²
  const SUP = (n) => String(n).replace(/./g, c => "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"["0123456789-".indexOf(c)]);
  function tickLabel(v, bases) {          // v = log10 of the value in the base unit
    const d = Math.floor(v + 1e-9), k = Math.round(10 ** (v - d));
    let base = bases[0];
    for (const b of bases) if (b[0] <= d) base = b;
    const e = d - base[0];
    if (e > 5) return `${k > 1 ? k + "×" : ""}10${SUP(e)} ${base[1]}`;
    return `${(k * 10 ** e).toLocaleString("en-US")} ${base[1]}`;
  }
  // [{ at, label, minor }] for the visible span lo…hi (log10, base unit) at ppd px per decade
  function fillTicks(lo, hi, ppd, bases) {
    const out = [];
    for (let d = Math.floor(lo); d <= Math.ceil(hi); d++) {
      if (ppd > 70) out.push({ at: d, label: tickLabel(d, bases) });
      const ks = ppd > 520 ? [2, 3, 4, 5, 6, 7, 8, 9] : ppd > 260 ? [2, 3, 5] : ppd > 150 ? [2, 5] : [];
      for (const k of ks) out.push({ at: d + Math.log10(k), label: tickLabel(d + Math.log10(k), bases), minor: true });
    }
    return out.filter(t => t.at >= lo && t.at <= hi);
  }
  // ---------- the energy ruler (a cue's `energyAxis: true` from that cue on, false to end it) ----------
  // On the left, where the map keeps its energy axis: the same heights as the mass ruler read as
  // energy, E = mc², in eV (the author, 2026-10-29: for the particles, from now on)
  const energyCues = cues.filter(c => c.energyAxis !== undefined);
  function energyOpacity(t) {
    let o = 0;
    for (let i = 0; i < energyCues.length; i++) {
      const c = energyCues[i], nx = energyCues.slice(i + 1).find(q => !q.energyAxis);
      if (!c.energyAxis || (i > 0 && energyCues[i - 1].energyAxis)) continue;
      o = Math.max(o, smooth((t - c.time) / 0.6) * (nx ? 1 - smooth((t - nx.time) / 0.6) : 1));
    }
    return o * (1 - clamp01(classicOpacity(t) * 2)) * (1 - (specFrame ? specFrame(t).show : 0)) * (1 - zoomShow(t));
  }
  // ---------- the thermometer: a cue's `tempAxis: true` (false to end it) puts temperature on the energy ruler's
  // other side (the author, 2026-12-02, the coldest temperatures: "a line with energy labels on one side and
  // temperature labels on the other, with the Boltzmann equation on a label"): E = kT, the chart's own reading (its
  // hover, its temperature arrows and its liquid-water bracket; the author, 2026-12-02: "our labels don't match the ones
  // in the graph … fix the whole chart"). A thing's glow peaks at about 5 kT, so it shines a little up the line.
  // The temperatures slide in on the left as the line moves right; `energyFade` s after (default 5), the energy
  // labels fade and the temperatures stay (the author, 2026-12-02).
  // `tempMarks: [{ k, label }]` lights those temperatures (gold on the ruler, a dashed guide across to the Compton line,
  // the label by the line) until a later cue's tempMarks (false: none).
  const K_PER_G = EV_PER_G + Math.log10(1 / 8.617333262e-5);   // log10 K at 1 g: E = kT (36.81, as the chart)
  const tempCues = cues.filter(c => c.tempAxis !== undefined);
  function tempOpacity(t) {
    let o = 0;
    for (let i = 0; i < tempCues.length; i++) {
      const c = tempCues[i], nx = tempCues.slice(i + 1).find(q => !q.tempAxis);
      if (!c.tempAxis || (i > 0 && tempCues[i - 1].tempAxis)) continue;
      o = Math.max(o, smooth((t - c.time) / 0.8) * (nx ? 1 - smooth((t - nx.time) / 0.6) : 1));
    }
    return o;
  }
  const tempStartAt = (t) => { let s = null; for (let i = 0; i < tempCues.length; i++) { const c = tempCues[i]; if (c.time > t) break; if (c.tempAxis && !(i > 0 && tempCues[i - 1].tempAxis)) s = c.time + (c.energyFade ?? 5); if (!c.tempAxis) s = null; } return s; };
  // a bare thermometer's other scales, by the voice (the author, 2026-12-10: "the wavelength chart only needs to
  // appear when I say this is also a wavelength chart … when I say this is an energy chart add energy to the left of
  // the left axis. Only show major units. When any of those axis appears slide them from the side … when I say this
  // is a mass axis then switch eV to eV/c²"): cues' `glowAxis: true|false` (the right ruler; there from the start if
  // no cue names it) and `energyCol: "energy"|"mass"|false` (a column of decades left of the temperatures)
  const glowCues = cues.filter(c => c.glowAxis !== undefined), ecolCues = cues.filter(c => c.energyCol !== undefined);
  const glowAxisAt = (t) => { if (!glowCues.length) return 1; let v = 0; for (const c of glowCues) { if (c.time > t) break; v += ((c.glowAxis ? 1 : 0) - v) * smooth((t - c.time) / 1.1); } return v; };
  const energyColAt = (t) => { let a = 0, mass = 0; for (const c of ecolCues) { if (c.time > t) break; const u = smooth((t - c.time) / 1.1); a += ((c.energyCol ? 1 : 0) - a) * u; if (c.energyCol) mass += ((c.energyCol === "mass" ? 1 : 0) - mass) * u; } return { a, mass }; };
  // `bare.panels` (short-11-temperature-chart; the author, 2026-12-11: "make the border between what is the chart and
  // what is not the chart stronger … black at 80%, so we can really feel that it's pressing … every time we add an
  // axis … the axes on the right side also cut the chart"): each ruler is a column on a dark panel at the frame's side,
  // and each one added pushes the chart's edge in. Left of the temperatures: energy (`energyCol`), then mass in eV/c²
  // and grams (cues' `massCol: true`); right: wavelength (`glowAxis`), then size (`sizeCol: true`). `openChart: true`
  // ("this was never a one-dimensional chart … it pushes all the bunch of axes out, we only remain with the mass" and
  // the size): every column but mass and size slides away and the chart opens.
  const flagAt = (key, dur = 1.1) => { const cs = cues.filter(c => c[key] !== undefined); return (t) => { let v = 0; for (const c of cs) { if (c.time > t) break; v += ((c[key] ? 1 : 0) - v) * smooth((t - c.time) / dur); } return v; }; };
  const glowExactAt = flagAt("glowExact", 3), massColAt = flagAt("massCol"), sizeColAt = flagAt("sizeCol"), openChartAt = flagAt("openChart", 2.2), dialOffAt = flagAt("dialOff", 0.8);
  const fCues = cues.filter(c => c.fTicks !== undefined);
  const fTicksAt = (t) => { let c = null, first = null; for (const q of fCues) if (q.time <= t) { c = q; if (q.fTicks && !first) first = q; } return c?.fTicks ? { age: t - first.time, lit: c.fTicks.lit, litAge: t - c.time } : null; };
  const tempMarkCues = cues.filter(c => c.tempMarks !== undefined);
  const tempMarksAt = (t) => { let v = null, t0 = 0, prev = null; for (const c of tempMarkCues) if (c.time <= t) { prev = v; v = c.tempMarks || null; t0 = c.time; } return { marks: v || [], age: t - t0 }; };
  const TSUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  function fmtK(n) {
    const names = { 0: "1 K", 1: "10 K", 2: "100 K", 3: "1,000 K", 4: "10,000 K", 5: "100,000 K", 6: "1 million K", 7: "10 million K", 8: "100 million K", 9: "1 billion K", 10: "10 billion K", 11: "100 billion K", 12: "1 trillion K", 13: "10 trillion K", 14: "100 trillion K" };   // (words, as CERN writes "5.5 trillion degrees", then exponents)
    // below 1 K, by prefixes: 0.1 K, 0.01 K, 1 mK, 0.1 mK, 0.01 mK, 1 µK … (the author, 2026-12-02)
    if (n < 0 && n >= -26) { const b = 3 * Math.ceil(n / 3), d = n - b, pre = { 0: "", [-3]: "m", [-6]: "µ", [-9]: "n", [-12]: "p", [-15]: "f", [-18]: "a", [-21]: "z", [-24]: "y" }[b];
      return `${d === 0 ? "1" : d === -1 ? "0.1" : "0.01"} ${pre}K`; }
    return names[n] ?? `10${String(n).split("").map(ch => TSUP[ch]).join("")} K`;
  }
  // (AXIS_TEXT: the 16:9 videos' bigger ruler numbers; the rulers space them as much)
  const sxFlat = sx, syFlat = sy;
  // the two lines out of the turn's point (REVEAL): equal mass and equal size, each growing from the point on its cue,
  // turning with the chart, gone again on the way back
  const gReveal = nsvg.append("g").attr("class", "narr-reveal-lines");
  function drawReveal(t) {
    gReveal.selectAll("*").remove();
    if (!REVEAL || !SCENE.turn.point || t < REVEAL.mass - 0.05) return;   // (no `turn.point`: the chart turns with no lines drawn)
    const out = REVEAL.back != null ? 1 - smooth((t - REVEAL.back) / (REVEAL.dur * 0.6)) : 1; if (out <= 0.01) return;
    const TR = SCENE.turn, P0 = TR.point, W2 = layer.clientWidth / 2, H2 = layer.clientHeight / 2, a = turnDeg * Math.PI / 180, S = turnS();
    const pt = (r, m) => { const x0 = sxFlat(r) - W2, y0 = syFlat(m) - H2; return [W2 + S * (x0 * Math.cos(a) - y0 * Math.sin(a)), H2 + S * (x0 * Math.sin(a) + y0 * Math.cos(a))]; };
    const E = pt(P0.r, P0.m), L = 14;
    // (`reveal: "massLit" | "sizeLit"`: that line swells for two seconds, as the voice points at it)
    const line = (since, dr, dm, col, name, litAt) => { const g = smooth(since / 0.9); if (g <= 0) return;
      const lit = litAt == null ? 0 : smooth((t - litAt) / 0.3) * (1 - smooth((t - litAt - 1.8) / 0.8));
      if (lit > 0.01) { const A = pt(P0.r - dr * L * g, P0.m - dm * L * g), B = pt(P0.r + dr * L * g, P0.m + dm * L * g);
        gReveal.append("line").attr("x1", A[0]).attr("y1", A[1]).attr("x2", B[0]).attr("y2", B[1]).attr("stroke", col).attr("stroke-width", 12).attr("stroke-linecap", "round").attr("opacity", 0.35 * lit * out); }
      const A = pt(P0.r - dr * L * g, P0.m - dm * L * g), B = pt(P0.r + dr * L * g, P0.m + dm * L * g);
      gReveal.append("line").attr("x1", A[0]).attr("y1", A[1]).attr("x2", B[0]).attr("y2", B[1]).attr("stroke", col).attr("stroke-width", 2.5).attr("stroke-linecap", "round").attr("opacity", 0.9 * out);
      // the name rides the line, 150 px from the point, on the side that stays in the frame
      const ux = (B[0] - A[0]) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1), uy = (B[1] - A[1]) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1), sgn = ux * (W2 - E[0]) + uy * (H2 * 0.7 - E[1]) >= 0 ? 1 : -1;
      const d = Math.min(150, 150 * g) * AXIS_TEXT, lx = E[0] + sgn * ux * d, ly = E[1] + sgn * uy * d;
      gReveal.append("text").attr("x", lx - uy * 14).attr("y", ly + ux * 14 + 4).attr("text-anchor", "middle").attr("class", "narr-tlabel").style("fill", col).attr("opacity", smooth((since - 0.5) / 0.5) * out).text(name); };
    line(t - REVEAL.mass, 1, 0, "#ffab40", TR.massName ?? "same mass", REVEAL.massLit);
    line(t - REVEAL.size, 0, 1, "#4fc3f7", TR.sizeName ?? "same size", REVEAL.sizeLit);
    gReveal.append("circle").attr("cx", E[0]).attr("cy", E[1]).attr("r", 5.5).attr("fill", "#fff").attr("opacity", out);
    if (TR.pointName) gReveal.append("text").attr("x", E[0] + 10).attr("y", E[1] - 10).attr("class", "narr-tlabel").attr("opacity", out).text(TR.pointName);
  }
  let balls = null;
  // what the circles are doing, by the voice (cues' `balls: { wave, current, light }`, 0 to 1, each eased over 1.5 s
  // and kept until a later cue changes it): a sound wave through the liquid, a stronger current, the glow's rings
  const ballCues = cues.filter(c => c.balls);
  const ballsAt = (t) => { const v = { wave: 0, current: 0, light: 0 }; for (const c of ballCues) { if (c.time > t) break; const u = smooth((t - c.time) / 1.5); for (const k in c.balls) v[k] += (c.balls[k] - v[k]) * u; } return v; };
  // the fields (narr-fields.js, the scene's `bare.fields`): a cue's `field: [scene, options]` says what the circles are
  // from then on; `field: null` hands the frame back to the molecules above
  let fields = null;
  const fieldCues = cues.filter(c => "field" in c).map(c => ({ time: c.time, scene: c.field?.[0], o: c.field?.[1] || {} }));
  const FIELDS_OUT = cues.find(c => c.fieldsOut)?.time ?? null;
  // on a turned chart, a cue's `ceiling: "text"` renames the black hole line across the top from then on, and
  // `lineLabel: "text"` names the upright line under it (short-12-forces-melt: relativity and quantum mechanics meet)
  const lastCue = (key) => { const cs = cues.filter(c => c[key] !== undefined); return (t) => { let v; for (const c of cs) if (c.time <= t) v = c; return v; }; };
  const ceilingCueAt = lastCue("ceiling"), lineLabelAt = lastCue("lineLabel");
  function drawEnergy(t) {
    // on a turned chart (the scene's `turn`), heights and the line's place are those of the Compton line's points as
    // turned: the thermometer reads straight up the screen
    const TURN = SCENE.turn || null;
    const turned = (r, m) => { const W2 = layer.clientWidth / 2, H2 = layer.clientHeight / 2, x0 = sxFlat(r) - W2, y0 = syFlat(m) - H2,
      a = turnDeg * Math.PI / 180, S = turnS(); return [W2 + S * (x0 * Math.cos(a) - y0 * Math.sin(a)), H2 + S * (x0 * Math.sin(a) + y0 * Math.cos(a))]; };
    const sy = TURN ? (m) => turned(-m - 37.454, m)[1] : syFlat, sx = TURN ? (r) => turned(r, -r - 37.454)[0] : sxFlat;
    const oE = energyOpacity(t), o = oE * (1 - smooth(revealAt(t) / 0.35));
    // the circles (`bare.fields`) are not the rulers': they show before the thermometer comes (short-12-forces-melt opens
    // on a fish in its water, no ruler: the author, 2026-12-11) and stay through the chart's turn back upright, until a
    // cue's `fieldsOut: true` fades them over 2 s
    const oF = SCENE.bare?.fields && FIELDS_OUT != null ? oE * (1 - smooth((t - FIELDS_OUT) / 2)) : o;
    { const bcv = layer.querySelector("#narr-balls"); if (bcv && Math.max(o, oF) <= 0.01) bcv.hidden = true; }
    gEnergy.attr("opacity", o).style("display", o > 0.01 ? null : "none");
    if (Math.max(o, oF) <= 0.01) return;
    gEnergy.selectAll("*").remove();
    const SW = layer.clientWidth, SH = layer.clientHeight;
    const tO = tempOpacity(t), shift = Math.round(70 * AXIS_TEXT * smooth(tO));   // (room for the longest name, the ruler near the edge: the author, 2026-12-02)
    const ECOL = SCENE.bare ? energyColAt(t) : { a: 0, mass: 0 }, GLOW = SCENE.bare ? glowAxisAt(t) : 1, ECOL_W = Math.round(70 * AXIS_TEXT);
    const PAN = SCENE.bare?.panels ? { M: massColAt(t), S: sizeColAt(t), O: openChartAt(t) } : null, CW = Math.round(52 * AXIS_TEXT), MW = Math.round(66 * AXIS_TEXT), KEEP = PAN ? 1 - PAN.O : 1;
    const yR = Math.round(SH * (SCENE.rulerY ?? RULER_Y)), xL = PAN ? SW - massAxisX(SW) + Math.round(shift * KEEP + CW * ECOL.a * KEEP + MW * PAN.M) : SW - massAxisX(SW) + shift + Math.round(ECOL_W * ECOL.a);
    const aR = SCENE.bare ? smooth(tO) : 1;   // (a bare thermometer with no temperatures yet: no ruler at all)
    if (PAN) gEnergy.append("rect").attr("x", 0).attr("y", 0).attr("width", xL).attr("height", SH).attr("fill", "rgba(0,0,0,0.8)").attr("opacity", aR);
    else gEnergy.append("rect").attr("x", -(xL + 54 * AXIS_TEXT)).attr("y", 0).attr("width", xL + 54 * AXIS_TEXT).attr("height", SH)
      .attr("transform", "scale(-1,1)").attr("fill", "url(#narr-fade-v)").attr("opacity", aR);
    gEnergy.append("line").attr("x1", xL).attr("x2", xL).attr("y1", 0).attr("y2", SH).attr("class", "narr-axis").attr("opacity", aR);
    const mppd = Math.abs(sy(1) - sy(0)), iy = (y) => (y - sy(0)) / (sy(1) - sy(0));
    const mA = iy(SH * 0.1), mB = iy(yR - 24), mLo = Math.min(mA, mB), mHi = Math.max(mA, mB);
    const placedY = [], fadeAt = tempStartAt(t), eO = fadeAt == null ? 1 : 1 - smooth((t - fadeAt) / 1.2);
    // (zoomed out, under 70 px a decade, the ruler names only its units' steps: 1 meV, 1 eV, 1 keV …)
    let eTicks = fillTicks(mLo + EV_PER_G, mHi + EV_PER_G, mppd, ENERGY_BASES);
    if (!eTicks.some(k => !k.minor)) eTicks = [...ENERGY_BASES.map(([d, u]) => ({ at: d, label: `1 ${u}` })),
      ...[21, 24, 27].map(d => ({ at: d, label: `10${SUP(d)} eV` })), ...[-6, -9, -12, -15, -18, -21, -24, -27, -30, -33].map(d => ({ at: d, label: `10${SUP(d)} eV` }))]
      .filter(k => k.at >= mLo + EV_PER_G && k.at <= mHi + EV_PER_G);
    const BARE = !!SCENE.bare;
    if (BARE) eTicks = [];
    const ge = gEnergy.append("g").attr("opacity", eO);
    for (const tk of eTicks) {
      const y = sy(tk.at - EV_PER_G);
      if (y < SH * 0.1 || y > yR - 24) continue;
      if (placedY.some(p => Math.abs(p - y) < 17 * AXIS_TEXT)) continue;
      placedY.push(y);
      ge.append("line").attr("x1", xL - (tk.minor ? 3 : 5)).attr("x2", xL + (tk.minor ? 3 : 5)).attr("y1", y).attr("y2", y).attr("class", "narr-tick");
      ge.append("text").attr("x", xL + 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "start")
        .attr("class", tk.minor ? "narr-unit narr-unit-minor" : "narr-unit").call(supText, tk.label);
    }
    if (tO < 0.5 && !BARE) gEnergy.append("text").attr("transform", `translate(${xL - 7},${SH * 0.16}) rotate(-90)`).attr("text-anchor", "end")
      .attr("class", "narr-axname").attr("opacity", 1 - 2 * tO).text("ENERGY →");
    if (tO <= 0.01) {   // the circles alone, before the thermometer comes
      const bcv = layer.querySelector("#narr-balls");
      if (bcv && SCENE.bare?.fields) { const dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(SW * dpr), chh = Math.round(SH * dpr);
        if (bcv.width !== cw || bcv.height !== chh) { bcv.width = cw; bcv.height = chh; }
        bcv.hidden = !(fields ||= make3D ? make3D(LOOK3D || SCENE.bare.look) : createFields()).draw(bcv.getContext("2d"), cw, chh, t, fieldCues, { xL: xL * 720 / SW, xR: 720, yK: (K) => sy(Math.log10(K) - K_PER_G) * 720 / SW, pt: (r, m) => turned(r, m).map(v => v * 720 / SW), cues, scene: SCENE });
        bcv.style.opacity = oF; }
      return; }
    // the temperature side: every decade on the left of the line, the marks lit in gold
    const g = gEnergy.append("g").attr("opacity", tO), M = tempMarksAt(t), aM = smooth(M.age / 0.6);
    const markY = M.marks.map(mk => sy(Math.log10(mk.k) - K_PER_G));
    const tPlaced = [...markY];
    // every decade of kelvins, and once it's named, Fahrenheit among them as ordinary labels, the way lb and oz sit
    // among the grams on the mass ruler (the author, 2026-12-02: "keep F at the left of the chart, as a normal label");
    // `fTicks: { lit: [°F, …] }` lights some, placed first
    const F = fTicksAt(t), fO = F ? smooth(F.age / 0.8) : 0;
    const fName = (f) => f === 0 ? "0 °F" : f < 1e6 ? `${f.toLocaleString("en-US")} °F` : f < 1e15 ? `${f / 10 ** (3 * Math.floor(Math.log10(f) / 3))} ${["million", "billion", "trillion"][Math.floor(Math.log10(f) / 3) - 2]} °F` : `10${SUP(Math.round(Math.log10(f)))} °F`;
    const fT = F ? [0, 100, ...Array.from({ length: 12 }, (_, i) => 10 ** (i + 3))].map(f => ({ y: sy(Math.log10((f - 32) / 1.8 + 273.15) - K_PER_G), txt: fName(f), f: true, lit: F.lit?.includes(f) })) : [];
    const kT = []; if (!BARE) for (let n = Math.ceil(mLo + K_PER_G); n <= Math.floor(mHi + K_PER_G); n++) kT.push({ y: sy(n - K_PER_G), txt: fmtK(n), n });
    // a bare thermometer: the log scale's own sub-lines (the author, 2026-12-09: "we can see the subgrid lines of the
    // log chart going from 0 to 20 to 50 to 90 … then 100, 200, 500, 1,000, 2,000, 5,000, 10,000"): °C up to 10,000,
    // kelvins above (under 3% apart there), 1-2-5 named first, the rest named where there's room, ticks otherwise
    const WCW = Math.round(58 * AXIS_TEXT), SCW = Math.round(50 * AXIS_TEXT);
    const xRb0 = massAxisX(SW) - Math.round(22 * AXIS_TEXT), xRb = PAN ? SW - Math.round(WCW * GLOW * KEEP + SCW * PAN.S) : xRb0 + (SW - xRb0) * (1 - GLOW);
    if (PAN && xRb < SW - 0.5) { g.append("rect").attr("x", xRb).attr("y", 0).attr("width", SW - xRb).attr("height", SH).attr("fill", "rgba(0,0,0,0.8)");
      g.append("line").attr("x1", xRb).attr("x2", xRb).attr("y1", 0).attr("y2", SH).attr("class", "narr-axis"); }
    const bareRuler = (ticks, x, side, placed, grid, G = g) => { const drawn = [];
      for (const tk of ticks.sort((a, b) => a.p - b.p)) {
        if (tk.y < SH * 0.1 || tk.y > yR - 24) continue;
        const named = tk.txt != null && !placed.some(q => Math.abs(q - tk.y) < 15 * AXIS_TEXT);
        if (!named && drawn.some(q => Math.abs(q - tk.y) < 5)) continue;
        drawn.push(tk.y); if (named) placed.push(tk.y);
        if (grid) g.insert("line", ":first-child").attr("x1", xL).attr("x2", xRb).attr("y1", tk.y).attr("y2", tk.y).attr("class", "narr-bgrid").attr("opacity", named ? tk.g ?? [0.2, 0.13, 0.09][tk.p] : 0.05);
        G.append("line").attr("x1", x + side * (named ? 6 : 3)).attr("x2", x).attr("y1", tk.y).attr("y2", tk.y).attr("class", "narr-tick").attr("opacity", named ? 1 : 0.55);
        if (named) G.append("text").attr("x", x + side * 9).attr("y", tk.y + 3.5 * AXIS_TEXT).attr("text-anchor", side > 0 ? "start" : "end").attr("class", tk.p > 0 ? "narr-unit narr-unit-minor" : "narr-unit").style("fill", tk.col ?? null).style("font-weight", tk.col && tk.p < 0 ? 700 : null).text(tk.txt);
      } };
    if (BARE) { const out = [], kLo = 10 ** (mLo + K_PER_G), kHi = 10 ** (mHi + K_PER_G), p125 = (q) => q === 1 || q === 10 ? 0 : q === 2 || q === 5 ? 1 : 2;
      const add = (k, txt, p) => { if (k > 0 && k >= kLo && k <= kHi) out.push({ y: sy(Math.log10(k) - K_PER_G), txt, p }); };
      // every decade of kelvins among the °C, in blue, placed first (the author, 2026-12-09: "a label for 1 K, 10 K,
      // 100 K, 1000 K etc and I might just say when C = K"), and a few °F as a curiosity ("where it falls on 0, 100,
      // 1000 and 10000"), in orange, after the round °C
      for (let n = -3; n <= 4; n++) { const y = sy(n - K_PER_G); if (10 ** n >= kLo && 10 ** n <= kHi) out.push({ y, txt: fmtK(n), p: -1, col: "#8fdcff", g: 0.34 }); }
      for (const f of [0, 100, 1000, 10000]) { const k = (f - 32) / 1.8 + 273.15; if (k >= kLo && k <= kHi) out.push({ y: sy(Math.log10(k) - K_PER_G), txt: `${f.toLocaleString("en-US")} °F`, p: 0.5, col: "#ffb38a", g: 0.1 }); }
      for (let c = -270; c <= 100; c += 10) add(c + 273.15, `${c < 0 ? "−" + -c : c} °C`, c === 0 || c === 100 ? 0 : c === 20 || c === 50 ? 1 : 2);
      for (let c = 110; c < 1000; c += 10) if (c % 100) add(c + 273.15, c % 50 ? null : `${c} °C`, 2);   // (only the fifties named)
      for (let n = 2; n <= 3; n++) for (let q = 2; q <= 10; q++) add(q * 10 ** n + 273.15, `${(q * 10 ** n).toLocaleString("en-US")} °C`, p125(q));
      for (let n = 4; n <= 32; n++) for (let q = n === 4 ? 2 : 1; q <= 9; q++) add(q * 10 ** n, q === 1 ? fmtK(n) : n < 6 ? `${(q * 10 ** n).toLocaleString("en-US")} K`
        : n < 15 ? `${q * 10 ** (n % 3)} ${["million", "billion", "trillion"][Math.floor(n / 3) - 2]} K` : `${q} × 10${SUP(n)} K`, p125(q));
      bareRuler(out, xL, -1, tPlaced, true, PAN && KEEP < 0.999 ? g.append("g").attr("opacity", KEEP) : g);
      // the panel columns left of the temperatures (see `bare.panels`): energy, mass in eV/c², grams
      if (PAN) { const EVU = { [-6]: "µeV", [-3]: "meV", 0: "eV", 3: "keV", 6: "MeV", 9: "GeV", 12: "TeV", 15: "PeV", 18: "EeV" };
        const col = (x, op, ticks, title, fill) => { if (op <= 0.01) return; const gc = g.append("g").attr("opacity", op);
          gc.append("line").attr("x1", x).attr("x2", x).attr("y1", SH * 0.1).attr("y2", SH).attr("class", "narr-axis").attr("opacity", 0.6);
          for (const tk of ticks) { if (tk.y < SH * 0.1 || tk.y > yR - 24) continue;
            gc.append("line").attr("x1", x - 5).attr("x2", x).attr("y1", tk.y).attr("y2", tk.y).attr("class", "narr-tick");
            gc.append("text").attr("x", x - 7).attr("y", tk.y + 3 * AXIS_TEXT).attr("text-anchor", "end").attr("class", "narr-unit narr-unit-minor").style("fill", tk.dim ? "rgba(255,255,255,0.55)" : fill).style("font-size", `${(tk.dim ? 7.5 : 8) * AXIS_TEXT}px`).text(tk.txt); }
          gc.append("text").attr("x", x - 5).attr("y", SH * 0.075).attr("text-anchor", "end").attr("class", "narr-axname").style("font-size", `${7 * AXIS_TEXT}px`).style("letter-spacing", "0.12em").text(title); };
        // (a wide frame pulled right out: a number every 3, 6 or 12 decades, as many as there is room for, grams only past the last name in eV)
        const gap1 = Math.abs(sy(1) - sy(0)), step = [1, 3, 6, 12].find(k => k * gap1 >= 24) ?? 12, thin = (L) => globalThis.__narrWide ? L.filter(q => q.n % step === 0) : L;
        const eT = (sfx) => { const o2 = []; for (let n = Math.ceil(mLo + EV_PER_G); n <= Math.floor(mHi + EV_PER_G); n++) { const b = 3 * Math.floor(n / 3), u = EVU[b]; if (u) o2.push({ y: sy(n - EV_PER_G), txt: `${10 ** (n - b)} ${u}${sfx}` , n }); } return thin(o2); };
        const gT = []; for (let n = Math.ceil(mLo); n <= Math.floor(mHi); n++) gT.push({ y: sy(n), txt: `10${SUP(n)} g`, n });
        // (one mass axis, both units on it; the author, 2026-12-11: "There's no separate grams and mass axis. It's the same
        // mass axis with both units": eV/c² at its ticks, grams at theirs, a quarter of a decade off, dimmer)
        const xE = xL - Math.round(shift * KEEP), xM = xE - Math.round(CW * ECOL.a * KEEP);
        col(xE, ECOL.a * KEEP, eT(""), "ENERGY", "#ffd9a0"); col(xM, PAN.M, [...eT("/c²"), ...(globalThis.__narrWide && gap1 < 46 ? thin(gT).filter(q => sy(-18) >= q.y) : gT).map(q => ({ ...q, dim: true }))], "MASS", "#ffb38a");
        // a new axis's name, large and upright along it, for a moment as it comes in ("Whenever a new axis appears show
        // briefly a vertical label with large font over it")
        const big = (x, at, name, wd) => { if (at == null) return; const d = t - at, o = Math.min(smooth(d / 0.35), 1 - smooth((d - 2.4) / 0.6)); if (o <= 0.01) return;
          // (on the axis itself: its column darkened under the name for that moment, over the ticks, the notes and the dial)
          const gb = g.append("g").attr("class", "narr-axbig-g").attr("opacity", o), w = (wd ?? CW) - 4;
          // (no dark column under it any more: the author, 2026-12-18, "you don't need to put a black rectangle also")
          gb.append("text").attr("transform", `translate(${x},${SH * 0.42}) rotate(-90)`).attr("text-anchor", "middle").attr("dominant-baseline", "central").attr("class", "narr-axbig").text(name); };
        const cueT = (k, v) => cues.find(c => v === undefined ? c[k] : c[k] === v)?.time;
        if (!SCENE.bare.goesOn) big(xL - shift / 2, 0.4, "TEMPERATURE", shift); big(xRb + WCW / 2, cueT("glowAxis", true), "WAVELENGTH", WCW); big(xE - CW / 2, cues.find(c => c.energyCol)?.time, "ENERGY", CW);
        big(xM - MW / 2, cueT("massCol"), "MASS", MW); big(SW - SCW / 2, cueT("sizeCol"), "SIZE", SCW);
        gEnergy.append("line").attr("x1", xL).attr("x2", xL).attr("y1", 0).attr("y2", SH).attr("class", "narr-axis"); }
      // the energy column: one name a decade, its own thin line, sliding in from the left edge; eV turns to eV/c² and
      // its title to MASS when the voice calls the chart a mass chart
      if (!PAN && ECOL.a > 0.01) { const xE = xL - Math.round(92 * AXIS_TEXT), ge2 = g.append("g").attr("opacity", ECOL.a).attr("transform", `translate(${-(1 - ECOL.a) * xE},0)`);
        ge2.append("line").attr("x1", xE).attr("x2", xE).attr("y1", SH * 0.1).attr("y2", SH).attr("class", "narr-axis").attr("opacity", 0.6);
        for (let n = Math.ceil(mLo + EV_PER_G); n <= Math.floor(mHi + EV_PER_G); n++) { const y = sy(n - EV_PER_G), b = 3 * Math.floor(n / 3), u = { [-6]: "µeV", [-3]: "meV", 0: "eV", 3: "keV", 6: "MeV", 9: "GeV", 12: "TeV", 15: "PeV" }[b];
          if (!u || y < SH * 0.1 || y > yR - 24) continue;
          ge2.append("line").attr("x1", xE - 6).attr("x2", xE).attr("y1", y).attr("y2", y).attr("class", "narr-tick");
          for (const [sfx, op] of [["", 1 - ECOL.mass], ["/c²", ECOL.mass]]) if (op > 0.01) ge2.append("text").attr("x", xE - 9).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end")
            .attr("class", n === b ? "narr-unit" : "narr-unit narr-unit-minor").style("fill", "#ffd9a0").attr("opacity", op).text(`${10 ** (n - b)} ${u}${sfx}`); }
        for (const [name, op] of [["ENERGY", 1 - ECOL.mass], ["MASS", ECOL.mass]]) if (op > 0.01) ge2.append("text").attr("x", xE - 8).attr("y", SH * 0.075).attr("text-anchor", "end").attr("class", "narr-axname").attr("opacity", op).text(name); } }
    // the wave across the bare thermometer, at the temperature in the middle of the frame: its length on screen shrinks
    // as the real one does (30 decades into two), its colour and the reading under it are the glow's
    const WBANDS = [["radio", 9, 1.5, "#ff6b5e"], ["microwaves", 1.5, -1, "#ffa24f"], ["infrared", -1, -4.155, "#e0564a"], ["visible light", -4.155, -4.4, "#ffffff"],
      ["ultraviolet", -4.4, -6, "#b48cff"], ["X-rays", -6, -9, "#6fb6ff"], ["gamma rays", -9, -40, "#7dffb0"]];
    const fmtLen = (cm, sig) => { const e = Math.floor(Math.log10(cm) + 1e-9) - 2, b = 3 * Math.floor(e / 3), v = cm / 100 / 10 ** (e >= -15 ? b : e), n = sig ? +v.toPrecision(sig) : Math.round(v);
      return e >= -15 ? `${n} ${{ 0: "m", [-3]: "mm", [-6]: "µm", [-9]: "nm", [-12]: "pm", [-15]: "fm" }[b] ?? "m"}` : `${n === 1 && !sig ? "" : n + " × "}10${SUP(e)} m`; };
    let yW = null, aW = 0;
    if (BARE && SCENE.bare.wave !== false) { yW = SH / 2; const kC = 10 ** (iy(yW) + K_PER_G), lam = 0.2898 / kC, ll = Math.log10(lam), band = WBANDS.find(q => ll <= q[1] && ll > q[2]) || WBANDS[6];
      const P = Math.max(5, Math.min(260, 220 * (kC / 300) ** -0.052)); aW = Math.max(3, Math.min(12, P * 0.4));
      let d = ""; for (let x = xL + 8; x <= xRb - 62 * AXIS_TEXT; x += 1.5) d += `${d ? "L" : "M"}${x.toFixed(1)},${(yW + aW * Math.sin(2 * Math.PI * ((x - xL) / P - t * 0.7))).toFixed(1)}`;
      g.append("path").attr("d", d).attr("fill", "none").attr("stroke", band[3]).attr("stroke-width", 2).attr("opacity", 0.8);
      g.append("text").attr("x", (xL + xRb - 54 * AXIS_TEXT) / 2).attr("y", yW + aW + 18 * AXIS_TEXT).attr("text-anchor", "middle").attr("class", "narr-unit").style("fill", band[3])
        .text(`${fmtLen(lam, 2)} · ${band[0]}`); }
    // the circles (narr-balls.js): water at the temperature read at mid-frame, filling the frame behind the rulers, on
    // its own canvas under this drawing (the author, 2026-12-09: "no cup, no red wave, no labels on top, just the
    // thermometer line, the wavelength axis and the infinite circles in the background")
    const bcv = layer.querySelector("#narr-balls");
    if (bcv) bcv.hidden = !(BARE && SCENE.bare.balls);
    if (BARE && SCENE.bare.balls) { const yM = SH / 2, kC = 10 ** (iy(yM) + K_PER_G), dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(SW * dpr), chh = Math.round(SH * dpr);
      if (bcv.width !== cw || bcv.height !== chh) { bcv.width = cw; bcv.height = chh; }
      if (!(SCENE.bare.fields && (fields ||= make3D ? make3D(LOOK3D || SCENE.bare.look) : createFields()).draw(bcv.getContext("2d"), cw, chh, t, fieldCues,
          { xL: xL * 720 / SW, xR: xRb * 720 / SW, yK: (K) => sy(Math.log10(K) - K_PER_G) * 720 / SW, pt: (r, m) => turned(r, m).map(v => v * 720 / SW) })))
        (balls ||= createBalls()).draw(bcv.getContext("2d"), cw, chh, dpr, t, kC, ballsAt(t));
      bcv.style.opacity = SCENE.bare.fields ? oF : tO * o;
      // the reading at mid-frame, as through a magnifier on the line (the author, 2026-12-11: "Replace the little triangle
      // with a sort of magnified viewer, a little roundrect that has an enlarged dial showing the current temperature,
      // energy and mass"): the temperature large, the energy and the mass under it (on panels, each once its axis is in)
      if (SCENE.bare.dial === false) g.append("path").attr("d", `M${xL},${yM}l9,-5v10z`).attr("fill", "#ffd54f");
      else { const sg = (v) => +v.toPrecision(2), WORD = [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"]];
        const fT2 = (K) => { if (K < 10500) { const c = K - 273.15; return `${Math.abs(c) < 100 ? Math.round(c) : sg(c).toLocaleString("en-US")} °C`; }
          if (K >= 1e15) { const e = Math.floor(Math.log10(K) + 1e-9), m = sg(K / 10 ** e); return `${m === 1 ? "" : m + " × "}10${SUP(e)} K`; }
          for (const [v, w] of WORD) if (K >= v) return `${sg(K / v)} ${w} K`; return `${sg(K).toLocaleString("en-US")} K`; };
        const UN = [[1e24, "10²⁴ eV", 1e24], [1e21, "ZeV"], [1e18, "EeV"], [1e15, "PeV"], [1e12, "TeV"], [1e9, "GeV"], [1e6, "MeV"], [1e3, "keV"], [1, "eV"], [1e-3, "meV"], [1e-6, "µeV"]];
        const fE = (eV) => { if (eV >= 1e21) { const e = Math.floor(Math.log10(eV / 1e9) + 1e-9); return `10${SUP(e)} GeV`; } for (const [v, u] of UN) if (eV >= v) return `${sg(eV / v)} ${u}`; return `${sg(eV * 1e6)} µeV`; };
        const fG = (gr) => { const e = Math.floor(Math.log10(gr) + 1e-9), m = sg(gr / 10 ** e); return `${m === 10 ? 1 : m} × 10${SUP(m === 10 ? e + 1 : e)} g`; };
        // (cues' `dial: K` holds the reading at that temperature, `dial: null` lets it go back to mid-frame, `dialOff: true`
        // fades it out: "Have the dial change when we mention things. Above 100 and below 0 when I'm talking about ice and
        // water, above 6000 when I mention that number and so on. When I say 'it's a mass chart' it can fade out")
        const dC = cues.filter(c => c.dial !== undefined), lMid = Math.log10(kC); let lD = lMid;
        for (const c of dC) { if (c.time > t) break; lD += ((c.dial == null ? lMid : Math.log10(c.dial)) - lD) * smooth((t - c.time) / 0.7); }
        const aD = 1 - dialOffAt(t);
        const kD = 10 ** lD, yD = Math.max(SH * 0.12, Math.min(yR - 60, sy(lD - K_PER_G)));
        const eV = kD * 8.617333e-5, aE = PAN ? Math.max(ECOL.a, PAN.M) : 1, aMs = PAN ? PAN.M : 1, A = AXIS_TEXT;
        const W = 92 * A, H = (26 + 15 * aE + 26 * aMs) * A, x0 = Math.max(2, xL - 7 - W), y0 = yD - H / 2, gd = g.append("g").attr("class", "narr-dial").attr("opacity", aD);
        gd.append("path").attr("d", `M${xL - 0.5},${yD}l-7,-5v10z`).attr("fill", "#ffd54f");
        gd.append("rect").attr("x", x0).attr("y", y0).attr("width", W).attr("height", H).attr("rx", 9 * A).attr("fill", "rgba(8,8,24,0.94)").attr("stroke", "#ffd54f").attr("stroke-width", 1.6);
        const row = (dy, txt, cls, op = 1, fill) => { if (op <= 0.02) return; const tx = gd.append("text").attr("x", x0 + W / 2).attr("y", y0 + dy * A).attr("text-anchor", "middle").attr("class", cls).attr("opacity", op).text(txt); if (fill) tx.style("fill", fill); };
        row(18, fT2(kD), "narr-dial-big"); row(18 + 14 * aE, fE(eV), "narr-dial-sm", aE, "#ffd9a0");
        row(18 + 15 * aE + 13 * aMs, `${fE(eV)}/c²`, "narr-dial-sm", aMs, "#ffb38a"); row(18 + 15 * aE + 25 * aMs, fG(eV * 1.782662e-33), "narr-dial-xs", aMs); } }
    for (const tk of [...fT.filter(q => q.lit), ...kT, ...fT.filter(q => !q.lit)]) {   // (kelvin is the chart's unit, °F a curiosity: the lit ones, then every kelvin, then °F where there's room; the author, 2026-12-02)
      const y = tk.y;
      if (y < SH * 0.1 || y > yR - 24) continue;
      if (tPlaced.some(p => Math.abs(p - y) < 15 * AXIS_TEXT)) continue;
      tPlaced.push(y);
      const op = tk.f ? fO : 1;
      g.append("line").attr("x1", xL - 5).attr("x2", xL).attr("y1", y).attr("y2", y).attr("class", "narr-tick").attr("opacity", op);
      if (tk.lit) g.append("rect").attr("x", xL - 8 - (tk.txt.length * 6.0 * AXIS_TEXT + 10) + 4).attr("y", y - 9 * AXIS_TEXT).attr("width", tk.txt.length * 6.0 * AXIS_TEXT + 10)
        .attr("height", 17 * AXIS_TEXT).attr("rx", 4).attr("fill", "#ffd54f").attr("opacity", 0.22 * fO);
      // (°F, a curiosity next to the kelvins: the in-between ticks' smaller, fainter style unless lit)
      const tx = g.append("text").attr("x", xL - 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end").attr("class", tk.f && !tk.lit ? "narr-unit narr-unit-minor" : "narr-unit").attr("opacity", op).text(tk.txt);
      if (tk.lit) tx.style("fill", "#ffd54f").style("font-weight", 700);
    }
    M.marks.forEach((mk, i) => {
      const y = markY[i], m = Math.log10(mk.k) - K_PER_G, X = sx(-m - 37.454);
      if (y < SH * 0.06 || y > yR - 10) return;
      const kTxt = mk.ruler ?? (Number.isInteger(Math.log10(mk.k)) ? fmtK(Math.log10(mk.k)) : `${Math.round(mk.k).toLocaleString("en-US")} K`);
      const w = kTxt.length * 6.0 * AXIS_TEXT + 10, h = 17 * AXIS_TEXT;
      g.append("rect").attr("x", xL - 8 - w + 4).attr("y", y - h / 2 - 1).attr("width", w).attr("height", h).attr("rx", 4).attr("fill", "#ffd54f").attr("opacity", 0.22 * aM);
      g.append("text").attr("x", xL - 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end").attr("class", "narr-unit")
        .style("fill", "#ffd54f").style("font-weight", 700).attr("opacity", 0.6 + 0.4 * aM).text(kTxt);
      const x1 = xL + (X - xL) * smooth((M.age - 0.15) / 0.7);
      if (BARE) { if (mk.label && SCENE.bare.labels !== false) { const yl = yW != null && Math.abs(y - 9 - yW) < aW + 16 ? yW - aW - 8 : y + 3.5 * AXIS_TEXT;
          g.append("circle").attr("cx", xL).attr("cy", y).attr("r", 4.5 * aM).attr("fill", "#ffd54f").attr("stroke", "rgba(0,0,0,0.6)").attr("stroke-width", 1);
          g.append("text").attr("x", xL + 11).attr("y", yl).attr("text-anchor", "start").attr("class", "narr-tlabel").attr("opacity", smooth((M.age - 0.3) / 0.5)).text(mk.label); }
        return; }
      if (X > xL + 4 && mk.guide !== false) {
        g.append("line").attr("x1", xL).attr("x2", x1).attr("y1", y).attr("y2", y).attr("stroke", "#ffd54f").attr("stroke-width", 1.4)
          .attr("stroke-dasharray", "5 4").attr("opacity", 0.85 * aM);
        g.append("circle").attr("cx", X).attr("cy", y).attr("r", 4.5).attr("fill", "#ffd54f").attr("opacity", smooth((M.age - 0.8) / 0.3));
      }
      if (mk.label) {
        const right = X < SW * 0.62, lx = X > xL + 4 && mk.guide !== false ? X + (right ? 12 : -12) : xL + 12;
        g.append("text").attr("x", lx).attr("y", y - 9).attr("text-anchor", right || X <= xL + 4 ? "start" : "end").attr("class", "narr-tlabel")
          .attr("opacity", smooth((M.age - 0.7) / 0.5)).text(mk.label);
      }
    });
    // the scene's fixed temperatures (`tempNotes: [{ k, label }]`), always there with the thermometer, as on the app's
    // chart: a dotted arrow from the ruler to the line, the name over it (the author, 2026-12-02)
    // (on a bare thermometer: a dot on the line and the name by it, nothing else; the author, 2026-12-09: "we need more
    // labels for things. Just the labels and dots for all the things we have. No icons." One too close to a lit mark
    // or to the note before it waits)
    if (BARE) { const taken = [...markY];
      // (panels: on the narrow strip only the particles are named, `p: true`; a note's `strip: true` is for the strip alone)
      const NARROW = PAN && PAN.M > 0.5;   // (the author, 2026-12-11: "Remove 'heart of a supernova' and all temperature references of the chart once we say it's about the particles with mass")
      const noteOp = PAN && SCENE.turn?.open ? 1 - PAN.O : 1;
      for (const nt of SCENE.tempNotes || []) { const y = sy(Math.log10(nt.k) - K_PER_G);
        if (PAN && (NARROW ? !nt.p : nt.strip) || noteOp <= 0.01) continue;
        if (y < SH * 0.08 || y > yR - 14 || taken.some(q => Math.abs(q - y) < 19 * AXIS_TEXT)) continue; taken.push(y);
        g.append("circle").attr("cx", xL).attr("cy", y).attr("r", 3.6).attr("fill", "#fff").attr("stroke", "rgba(0,0,0,0.6)").attr("stroke-width", 1).attr("opacity", noteOp);
        g.append("text").attr("x", xL + 11).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "start").attr("class", "narr-tnote").attr("opacity", noteOp).text(nt.label); } }
    else for (const nt of SCENE.tempNotes || []) {
      const m = Math.log10(nt.k) - K_PER_G, y = sy(m), X = sx(-m - 37.454);
      if (y < SH * 0.1 || y > yR - 24 || X < xL + 20) continue;
      g.append("line").attr("x1", xL + 4).attr("x2", X - 6).attr("y1", y).attr("y2", y).attr("stroke", "rgba(255,255,255,0.6)")
        .attr("stroke-width", 1).attr("stroke-dasharray", "2 3");
      g.append("path").attr("d", `M${X - 2},${y} L${X - 8},${y - 3.5} L${X - 8},${y + 3.5}Z`).attr("fill", "rgba(255,255,255,0.75)");
      g.append("text").attr("x", Math.min(X - 12, SW - 8)).attr("y", y - 6).attr("text-anchor", "end").attr("class", "narr-tnote").text(nt.label);
    }
    g.select("g.narr-dial").raise(); g.selectAll("g.narr-axbig-g").raise();   // (the magnifier over the ticks and names it covers)
    if (TURN) {
      // the line itself, upright, and the black hole line flat across its top (the apex, 10³² K): a soft glow each
      const X = sx(-10), yC = sy(PLANCK_LOG_M), aC = clamp01((SH * 1.2 - yC) / (SH * 0.5)) * clamp01((yC + SH * 0.6) / (SH * 0.3));
      if (!BARE) g.insert("line", ":first-child").attr("x1", X).attr("x2", X).attr("y1", Math.max(0, yC)).attr("y2", SH).attr("stroke", "#c9b8ff").attr("stroke-width", 2.5).attr("opacity", 0.5);
      if (yC > -40 && yC < SH + 40) {
        g.append("line").attr("x1", BARE ? xL : X).attr("x2", BARE ? xRb : SW).attr("y1", yC).attr("y2", yC).attr("stroke", "#ff8a80").attr("stroke-width", 3).attr("opacity", 0.8 * aC);
        const cc = ceilingCueAt(t), ceil = cc ? cc.ceiling : TURN.ceiling, ll = lineLabelAt(t);
        if (ceil) g.append("text").attr("x", BARE ? (xL + xRb) / 2 : X + (SW - X) * 0.55).attr("y", yC + 24).attr("text-anchor", "middle").attr("class", "narr-tlabel").style("fill", "#ffb4ab").attr("opacity", aC * (cc ? smooth((t - cc.time) / 0.6) : 1)).text(ceil);
        if (ll?.lineLabel) g.append("text").attr("x", (BARE ? xL : X) + 14).attr("y", yC + 78).attr("text-anchor", "start").attr("class", "narr-tlabel").style("fill", "#c9b8ff").attr("opacity", aC * smooth((t - ll.time) / 0.6)).text(ll.lineLabel);
      }
      // `turn.window: [k0, k1]`: a band between two temperatures, from the ruler past the line (where water is liquid)
      if (TURN.window) { const y0 = sy(Math.log10(TURN.window[0]) - K_PER_G), y1 = sy(Math.log10(TURN.window[1]) - K_PER_G);
        if (y0 > 0 && y1 < SH) g.insert("rect", ":first-child").attr("x", xL).attr("y", y1).attr("width", BARE ? xRb - xL : Math.min(SW - xL, X - xL + SW * 0.3)).attr("height", Math.max(1.5, y0 - y1)).attr("fill", "#4fc3f7").attr("opacity", BARE ? 0.16 : 0.38); }
      // the right ruler: what a thing at that temperature glows in, the peak of its glow (Wien: λ = 0.29 cm·K / T)
      const gAll = g;
      if (TURN.glow !== false && GLOW > 0.01) {
        // (the ruler slides in from the right edge, and out again, by the cues' `glowAxis`)
        const xR = PAN ? xRb : massAxisX(SW) - Math.round(22 * AXIS_TEXT), g = gAll.append("g").attr("opacity", PAN ? GLOW * KEEP : GLOW).attr("transform", PAN ? null : `translate(${(1 - GLOW) * (SW - xR + 70 * AXIS_TEXT)},0)`), 
          // (a cue's `glowExact: true` slides the ruler, over 3 s, from Wien's peak to the wavelength of a quantum that carries
          // kT, over 2π: ħc/kT = 0.229 cm·K / T, a quarter shorter, which is the size the chart gives a particle of that
          // energy, so the wavelength and size rulers read the same; the author, 2026-12-18: "why isn't the size and
          // wavelength chart aligned? 1 fm in size is lower than the 1 fm in wavelength")
          mOfL = (logL) => Math.log10(0.2898) + (Math.log10(0.22899) - Math.log10(0.2898)) * glowExactAt(t) - logL - K_PER_G;
        g.append("line").attr("x1", xR).attr("x2", xR).attr("y1", 0).attr("y2", SH).attr("class", "narr-axis");
        const BANDS = [["radio", 9, 1.5, "#ff6b5e"], ["microwaves", 1.5, -1, "#ffa24f"], ["infrared", -1, -4.155, "#e0564a"], ["visible light", -4.155, -4.4, "#ffffff"],
          ["ultraviolet", -4.4, -6, "#b48cff"], ["X-rays", -6, -9, "#6fb6ff"], ["gamma rays", -9, -13.5, "#7dffb0"]];
        for (const [name, l0, l1, col] of BANDS) {
          const y0 = Math.min(SH, sy(mOfL(l0))), y1 = Math.max(SH * 0.1, sy(mOfL(l1)));
          if (y0 - y1 < 3) continue;
          g.append("line").attr("x1", xR + (PAN ? WCW - 3 : 5)).attr("x2", xR + (PAN ? WCW - 3 : 5)).attr("y1", y0 - 1.5).attr("y2", y1 + 1.5).attr("stroke", col).attr("stroke-width", PAN ? 3 : 5).attr("opacity", 0.75);
          if (!PAN && y0 - y1 > 7 * AXIS_TEXT * name.length || name === "visible light") g.append("text").attr("transform", `translate(${xR + 22 * AXIS_TEXT},${(y0 + y1) / 2}) rotate(90)`).attr("text-anchor", "middle")
            .attr("class", "narr-unit").style("fill", col).style("font-weight", 700).text(name === "visible light" && y0 - y1 < 60 ? "visible" : name);
        }
        const LN = { 2: "1 m", [-1]: "1 mm", [-4]: "1 µm", [-7]: "1 nm", [-10]: "1 pm", [-13]: "1 fm" }, wPlaced = [];
        if (BARE) { const out = []; for (let n = 3; n >= -34; n--) for (let q = 1; q <= 9; q++) out.push({ y: sy(mOfL(n + Math.log10(q))), txt: fmtLen(q * 10 ** n), p: q === 1 ? 0 : q === 2 || q === 5 ? 1 : 2 });
          bareRuler(out, xR, PAN ? 1 : -1, wPlaced, false, g); }
        else for (let n = 3; n >= -13; n--) {
          const y = sy(mOfL(n)), txt = LN[n] ?? (LN[n - 1] ? "10 " + LN[n - 1].slice(2) : LN[n - 2] ? "100 " + LN[n - 2].slice(2) : null);
          if (!txt || y < SH * 0.1 || y > yR - 24) continue;
          if (!LN[n] && wPlaced.some(q => Math.abs(q - y) < 15 * AXIS_TEXT)) continue;
          wPlaced.push(y);
          g.append("line").attr("x1", xR - 5).attr("x2", xR).attr("y1", y).attr("y2", y).attr("class", "narr-tick");
          g.append("text").attr("x", xR - 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end").attr("class", LN[n] ? "narr-unit" : "narr-unit narr-unit-minor").text(txt);
        }
        g.append("text").attr("x", xR + (PAN ? 5 : -8)).attr("y", SH * 0.075).attr("text-anchor", PAN ? "start" : "end").attr("class", "narr-axname").style("font-size", PAN ? `${7 * AXIS_TEXT}px` : null).style("letter-spacing", PAN ? "0.06em" : null).text(BARE ? "WAVELENGTH" : "GLOWS IN");
      }
      // the size column (panels): a thing's own size where it sits on the line, its wavelength (r = −37.454 − m)
      if (PAN && PAN.S > 0.01) { const xS = xRb + Math.round(WCW * GLOW * KEEP), gs = gAll.append("g").attr("opacity", PAN.S), sPlaced = [], out = [];
        gs.append("line").attr("x1", xS).attr("x2", xS).attr("y1", SH * 0.1).attr("y2", SH).attr("class", "narr-axis").attr("opacity", 0.6);
        for (let n = 3; n >= -34; n--) out.push({ y: sy(-37.454 - n), txt: fmtLen(10 ** n), p: 0, col: "#9fe8c8" });
        bareRuler(out, xS, 1, sPlaced, false, gs);
        gs.append("text").attr("x", xS + 5).attr("y", SH * 0.075).attr("text-anchor", "start").attr("class", "narr-axname").style("font-size", `${7 * AXIS_TEXT}px`).style("letter-spacing", "0.12em").text("SIZE"); }
    }
    // the names over the ruler and the equation (Boltzmann's constant k)
    const hy = SH * 0.075;
    g.append("text").attr("x", xL - (PAN ? 5 : 8)).attr("y", hy).attr("text-anchor", "end").attr("class", "narr-axname").attr("opacity", KEEP).style("font-size", PAN ? `${7 * AXIS_TEXT}px` : null).style("letter-spacing", PAN ? "0.06em" : null).text("TEMPERATURE");
    if (!BARE) g.append("text").attr("x", xL + 8).attr("y", hy).attr("text-anchor", "start").attr("class", "narr-axname").attr("opacity", eO).text("ENERGY");
    // a new axis's big name goes over everything on that axis: its ticks, the other rulers drawn after it and the dial
    // (the author, 2026-12-18: "big titles like WAVELENGTH that are over the axis should be above the axis")
    g.selectAll("g.narr-axbig-g").each(function () { g.node().appendChild(this); });
    // (on the horizontal frame beside the ruler, on the chart's side: centred on it, it lay over the top tick's number)
    if (!BARE) g.append("text").attr("x", WIDE !== 1 ? xL + 10 : xL).attr("y", hy + 22 * AXIS_TEXT).attr("text-anchor", WIDE !== 1 ? "start" : "middle").attr("class", "narr-teq").text("E = kT");
  }
  // the rulers' big names (`rulerName: "energy"|"temperature"|false`): energy to the right of its numbers, temperature
  // to the left of its own (the author, 2026-12-02: the axis band's name sat on top of the numbers)
  const nameCues = cues.filter(c => c.rulerName !== undefined);
  function drawRulerName(t) {
    let c = null; for (const q of nameCues) if (q.time <= t) c = q;
    gEnergy.selectAll(".narr-rulername").remove();
    if (!c?.rulerName || energyOpacity(t) < 0.01) return;
    const SW = layer.clientWidth, SH = layer.clientHeight, yR = Math.round(SH * (SCENE.rulerY ?? RULER_Y));
    const tO = tempOpacity(t), xL = SW - massAxisX(SW) + Math.round(70 * AXIS_TEXT * smooth(tO)), a = smooth((t - c.time) / 0.6);
    const temp = c.rulerName === "temperature", x = temp ? 13 * AXIS_TEXT : xL + 74 * AXIS_TEXT, y = (SH * 0.1 + yR) / 2;
    gEnergy.append("text").attr("class", "narr-axislabel narr-rulername").attr("text-anchor", "middle")
      .attr("transform", `translate(${x},${y}) rotate(${temp ? -90 : 90})`).attr("fill", AXIS_GLOW).attr("opacity", a).text(c.rulerName.toUpperCase());
  }
  // a cue's `unitsHl: ["1 oz", "1 lb", …]`: those ruler labels lit (bold, gold, boxed) until a later cue's unitsHl
  // (false: none); placed before the others so they always show (video 6: "our ruler shows all sorts of units")
  const unitsHlCues = cues.filter(c => c.unitsHl !== undefined);
  const unitsHlAt = (t) => { let v = null, t0 = 0; for (const c of unitsHlCues) if (c.time <= t) { v = c.unitsHl || null; t0 = c.time; } return v ? { set: new Set(v), age: t - t0 } : null; };
  function litUnit(sel, x, y, anchor, label, U) {
    if (!U?.set.has(label)) return;
    const a = smooth(U.age / 0.5), w = label.length * 6.4 * AXIS_TEXT + 12, h = 17 * AXIS_TEXT;
    const x0 = anchor === "end" ? x - w + 4 : x - w / 2;
    d3.select(sel.node().parentNode).insert("rect", "text").attr("x", x0).attr("y", y - h + 4 * AXIS_TEXT).attr("width", w).attr("height", h).attr("rx", 4)
      .attr("fill", "#ffd54f").attr("opacity", 0.22 * a);
    sel.style("fill", "#ffd54f").style("font-weight", 700).style("opacity", 0.6 + 0.4 * a);
  }
  // a cue's `rulers: { size, mass, dur }` (0..1): each of the two rulers brought in on its own, drawn along as it comes (short-14: "make the
  // axis in the beginning of the video the same style as the axis of the chart", the author, 2026-12-28)
  const rulerCues = cues.filter(c => c.rulers);
  const rulerAt = (k, t) => { let v = rulerCues.some(c => c.rulers[k] !== undefined) ? 0 : 1; for (const c of rulerCues) if (c.rulers[k] !== undefined && c.time <= t) v += (c.rulers[k] - v) * smooth((t - c.time) / (c.rulers.dur ?? 1)); return v; };
  let metricX = [], metricY = [];   // where the rulers' metric labels stand in this frame
  function drawUnits(t) {
    const o = unitsOpacity(t), U = unitsHlAt(t);
    gUnits.attr("opacity", o).style("display", o > 0.01 ? null : "none");
    if (o <= 0.01) return;
    gUnits.selectAll("*").remove();
    const kS = rulerAt("size", t), kM = rulerAt("mass", t), gAll = gUnits, passed = (at, k) => k > 0.999 ? 1 : smooth((k * 1.25 - at) / 0.2);
    const SW = layer.clientWidth, SH = layer.clientHeight;
    const yR = Math.round(SH * (SCENE.rulerY ?? RULER_Y)), xR = massAxisX(SW);
    { const gUnits = gAll.append("g").attr("opacity", kS > 0 ? 1 : 0);
    // horizontal: size
    gUnits.append("rect").attr("x", 0).attr("y", yR - 16 * AXIS_TEXT).attr("width", SW).attr("height", 34 * AXIS_TEXT)
      .attr("fill", "url(#narr-fade-h)").attr("opacity", smooth(kS * 3));
    gUnits.append("line").attr("x1", 0).attr("x2", SW * kS).attr("y1", yR).attr("y2", yR).attr("class", "narr-axis");
    const placed = metricX = [];
    const runits = [...RADIUS_UNITS].filter(u => !/Planck|Hubble/.test(u.label)).sort((a, b) => (U?.set.has(b.label) ? 1 : 0) - (U?.set.has(a.label) ? 1 : 0) || a.row - b.row);
    for (const u of runits) {
      const x = sx(u.logR);
      const w = u.label.length * 5.6 * AXIS_TEXT + 10;
      if (x < 6 || x > SW - 6) continue;
      if (placed.some(p => Math.abs(p - x) < w)) continue;
      placed.push(x);
      gUnits.append("line").attr("x1", x).attr("x2", x).attr("y1", yR - 5).attr("y2", yR + 5).attr("class", "narr-tick");
      litUnit(gUnits.append("text").attr("x", x).attr("y", yR + 6 + 9 * AXIS_TEXT).attr("text-anchor", "middle").attr("class", "narr-unit").text(u.label),
        x, yR + 6 + 9 * AXIS_TEXT, "middle", u.label, U);
    }
    // the ruler reads diameter: the label at logR is for 2r
    const rppd = Math.abs(sx(1) - sx(0)), ix = (x) => (x - sx(0)) / (sx(1) - sx(0));
    const rlo = ix(0) + W_OFF, rhi = ix(SW) + W_OFF;
    for (const tk of fillTicks(Math.min(rlo, rhi), Math.max(rlo, rhi), rppd, SIZE_BASES)) {
      const x = sx(tk.at - W_OFF), w = tk.label.length * 5.6 * AXIS_TEXT + 10;
      if (x < 6 || x > SW - 6) continue;
      if (placed.some(p => Math.abs(p - x) < w)) continue;
      placed.push(x);
      gUnits.append("line").attr("x1", x).attr("x2", x).attr("y1", yR - (tk.minor ? 3 : 5)).attr("y2", yR + (tk.minor ? 3 : 5)).attr("class", "narr-tick");
      gUnits.append("text").attr("x", x).attr("y", yR + 6 + 9 * AXIS_TEXT).attr("text-anchor", "middle")
        .attr("class", tk.minor ? "narr-unit narr-unit-minor" : "narr-unit").call(supText, tk.label);
    }
    gUnits.append("text").attr("x", SW - 8).attr("y", yR - 7).attr("text-anchor", "end").attr("class", "narr-axname").style("opacity", passed(0.9, kS) < 1 ? 0.7 * passed(0.9, kS) : null).text("SIZE →");
    if (kS < 0.999) gUnits.selectAll(".narr-tick, .narr-unit").each(function () { const n = d3.select(this), q = +getComputedStyle(this).opacity; n.style("opacity", q * passed(+(n.attr("x") ?? n.attr("x1")) / SW, kS)); }); }
    { const gUnits = gAll.append("g").attr("opacity", kM > 0 ? 1 : 0);
    // vertical: mass, on the right as in the map (the left is kept for energy and temperature)
    gUnits.append("rect").attr("x", xR - 54 * AXIS_TEXT).attr("y", 0).attr("width", SW - xR + 54 * AXIS_TEXT).attr("height", SH).attr("fill", "url(#narr-fade-v)").attr("opacity", smooth(kM * 3));
    gUnits.append("line").attr("x1", xR).attr("x2", xR).attr("y1", SH * (1 - kM)).attr("y2", SH).attr("class", "narr-axis");
    const placedY = metricY = [];
    for (const u of [...MASS_UNITS].sort((a, b) => (U?.set.has(b.label) ? 1 : 0) - (U?.set.has(a.label) ? 1 : 0))) {
      if (/\/c²|Planck|electron|proton/.test(u.label) || (OLD_CUES.length && /\b(lb|oz)\b/.test(u.label))) continue;
      const y = sy(u.logM);
      if (y < SH * 0.1 || y > yR - 24) continue;
      if (placedY.some(p => Math.abs(p - y) < 17 * AXIS_TEXT)) continue;
      placedY.push(y);
      gUnits.append("line").attr("x1", xR - 5).attr("x2", xR + 5).attr("y1", y).attr("y2", y).attr("class", "narr-tick");
      litUnit(gUnits.append("text").attr("x", xR - 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end").attr("class", "narr-unit").text(u.label),
        xR - 8, y + 3.5 * AXIS_TEXT, "end", u.label, U);
    }
    const mppd = Math.abs(sy(1) - sy(0)), iy = (y) => (y - sy(0)) / (sy(1) - sy(0));
    const mA = iy(SH * 0.1), mB = iy(yR - 24);
    // below about a large molecule's mass, grams run out of prefixes ("0 pg"): ticks in
    // eV/c² instead, on round energies, as the map's own ruler does (mobile-rulers.js)
    const mLo = Math.min(mA, mB), mHi = Math.max(mA, mB);
    const massTicks = [
      ...fillTicks(Math.max(mLo, ENERGY_BELOW), mHi, mppd, MASS_BASES),
      ...fillTicks(mLo + EV_PER_G, Math.min(mHi, ENERGY_BELOW) + EV_PER_G, mppd, ENERGY_BASES)
        .map(tk => ({ ...tk, at: tk.at - EV_PER_G, label: `${tk.label}/c²` })),
    ];
    for (const tk of massTicks) {
      const y = sy(tk.at);
      if (y < SH * 0.1 || y > yR - 24) continue;
      if (placedY.some(p => Math.abs(p - y) < 17 * AXIS_TEXT)) continue;
      placedY.push(y);
      gUnits.append("line").attr("x1", xR - (tk.minor ? 3 : 5)).attr("x2", xR + (tk.minor ? 3 : 5)).attr("y1", y).attr("y2", y).attr("class", "narr-tick");
      gUnits.append("text").attr("x", xR - 8).attr("y", y + 3.5 * AXIS_TEXT).attr("text-anchor", "end")
        .attr("class", tk.minor ? "narr-unit narr-unit-minor" : "narr-unit").call(supText, tk.label);
    }
    gUnits.append("text").attr("transform", `translate(${xR + 13},${SH * 0.16}) rotate(-90)`).attr("text-anchor", "end")
      .attr("class", "narr-axname").style("opacity", passed(0.85, kM) < 1 ? 0.7 * passed(0.85, kM) : null).text("MASS →");
    if (kM < 0.999) gUnits.selectAll(".narr-tick, .narr-unit").each(function () { const n = d3.select(this), q = +getComputedStyle(this).opacity; n.style("opacity", q * passed(1 - +(n.attr("y") ?? n.attr("y1")) / SH, kM)); }); }
    if (OLD_CUES.length) oldUnits(t, { SW, SH, yR, xR, gAll });
  }
  // A cue's `old: ["inch", …] | "size" | "mass" | false`: the rulers in the measures people used before the metric system, each from the
  // cue that names it on ("size", "mass": all that are left of that ruler, one after another, outwards), until `old: false` (the author,
  // 2026-12-30: "dont show metric units until I say the word metric … put all weird historical units like a furlong on the chart").
  // [name, log10 of cm or g, which goes first where there is little room, its row: 0 under the line, 1 over it]. English measures.
  const OLD_CUES = cues.filter(c => c.old !== undefined).sort((a, b) => a.time - b.time);
  const OLD_SIZE = [["inch", 2.54, 0, 0], ["foot", 30.48, 0, 0], ["yard", 91.44, 0, 1], ["furlong", 20116.8, 1, 1], ["mile", 160934, 1, 0], ["barleycorn", 0.847, 2, 1], ["league", 482803, 2, 1], ["fathom", 182.9, 2, 0], ["chain", 2011.7, 2, 0], ["hand", 10.16, 3, 1], ["rod", 502.9, 3, 1], ["line", 0.2117, 3, 0], ["point", 0.0353, 3, 1]].map(([n, v, p, row]) => ({ n, l: Math.log10(v), p, row, k: "size" }));
  const OLD_MASS = [["grain", 0.0648, 0], ["stone", 6350, 0], ["pound", 453.6, 1], ["ounce", 28.35, 1], ["ton", 1.016e6, 1], ["pennyweight", 1.555, 2], ["hundredweight", 50802, 2], ["carat", 0.205, 3], ["shekel", 8.4, 3]].map(([n, v, p]) => ({ n, l: Math.log10(v), p, k: "mass" }));
  { const born = (q) => { const c = OLD_CUES.find(c => Array.isArray(c.old) && c.old.includes(q.n)); if (c) { q.t = c.time; q.lead = true; return; } const g = OLD_CUES.find(c => c.old === q.k); q.t = g ? g.time + 0.13 * [...(q.k === "size" ? OLD_SIZE : OLD_MASS)].filter(o => o.p > 0).sort((a, b) => a.p - b.p || a.l - b.l).indexOf(q) * (q.k === "size" ? 1 : 0.7) : 1e9; };
    OLD_SIZE.forEach(born); OLD_MASS.forEach(born); }
  function oldUnits(t, { SW, SH, yR, xR, gAll }) {
    const end = OLD_CUES.find(c => c.old === false)?.time ?? 1e9, a = 1 - smooth((t - end) / 0.45);
    if (a < 0.999) gAll.selectAll(".narr-tick, .narr-unit").each(function () { const n = d3.select(this); n.style("opacity", +getComputedStyle(this).opacity * smooth(1 - 2 * a)); }); else gAll.selectAll(".narr-tick, .narr-unit").style("opacity", 0);
    // after `old: false` the metric labels have the places they want, and the old units stay wherever that leaves room: on the size ruler all
    // of them over the line, on the mass ruler between the metric ones (the author, 2026-12-30: "the other units can still stick around, as long
    // as theres space for them. Metric takes precedence but not exclusivity")
    const g = gAll.append("g"), side = (q) => q.k === "size", drop = 1 - a, gapTo = (at, o) => Math.min(1, Math.max(0, (Math.abs(o.at - at) - o.need) / 5 + 1));
    for (const L of [OLD_SIZE, OLD_MASS]) { const put = []; for (const q of L) {
      const at = side(q) ? sx(q.l - Math.log10(2)) : sy(q.l), w = side(q) ? q.n.length * 6.1 * AXIS_TEXT + 7 : 17 * AXIS_TEXT;
      let room = side(q) ? Math.min(1, Math.max(0, Math.min(at - w / 2 + 6, xR - 6 - at - w / 2) / 10)) : Math.min(1, Math.max(0, Math.min(at - SH * 0.06, yR - 24 - at) / 8));
      const edge = room; let after = edge; if (a > 0.001) for (const o of put) if (o.row === q.row) room = Math.min(room, gapTo(at, { at: o.at, need: (o.w + w) / 2 }));
      if (a < 0.999) { for (const o of put) after = Math.min(after, 1 - o.after * (1 - gapTo(at, { at: o.at, need: (o.w + w) / 2 }))); if (!side(q)) for (const y of metricY) after = Math.min(after, gapTo(at, { at: y, need: w })); }
      room = a * room + (1 - a) * after * 0.85; put.push({ at, w, row: q.row, after });
      const age = (t - q.t) / 0.4, o = smooth(age); if (o < 0.01) continue; const pop = 1 + 0.5 * Math.exp(-4 * Math.max(0, t - q.t)) * Math.max(0, 1 - (t - q.t)), gold = q.lead ? 1 : Math.exp(-1.2 * Math.max(0, t - q.t)), fill = d3.interpolateRgb("#ffffff", "#ffd54f")(q.lead ? 0.9 : Math.max(gold, 0.45 * drop));
      const ln = g.append("line").attr("class", "narr-tick").style("opacity", o * (a * (0.45 + 0.55 * room) + (1 - a) * 0.8 * after)); side(q) ? ln.attr("x1", at).attr("x2", at).attr("y1", yR - 5).attr("y2", yR + 5) : ln.attr("x1", xR - 5).attr("x2", xR + 5).attr("y1", at).attr("y2", at);
      if (o * room < 0.02) continue; const x = side(q) ? at : xR - 9, y = side(q) ? (q.row ? yR - 9 : yR + 6 + 9 * AXIS_TEXT + (-15 - 9 * AXIS_TEXT) * drop) : at + 3.5 * AXIS_TEXT;
      g.append("text").attr("class", "narr-unit").attr("text-anchor", side(q) ? "middle" : "end").attr("transform", `translate(${x},${y}) scale(${pop})`).style("fill", fill).style("opacity", o * room).text(q.n); } }
  }
  const defs = nsvg.append("defs");
  defs.append("filter").attr("id", "narr-soft").attr("x", "-50%").attr("y", "-50%").attr("width", "200%").attr("height", "200%")
    .append("feGaussianBlur").attr("stdDeviation", 8);
  const gh = defs.append("linearGradient").attr("id", "narr-fade-h").attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", 1);
  gh.append("stop").attr("offset", 0).attr("stop-color", "#000").attr("stop-opacity", 0);
  gh.append("stop").attr("offset", 0.5).attr("stop-color", "#000").attr("stop-opacity", 0.55);
  gh.append("stop").attr("offset", 1).attr("stop-color", "#000").attr("stop-opacity", 0);
  const gv = defs.append("linearGradient").attr("id", "narr-fade-v").attr("x1", 0).attr("x2", 1).attr("y1", 0).attr("y2", 0);
  gv.append("stop").attr("offset", 0).attr("stop-color", "#000").attr("stop-opacity", 0);
  gv.append("stop").attr("offset", 1).attr("stop-color", "#000").attr("stop-opacity", 0.6);

  // ---------- captions ----------
  let capIdx = -2;
  function drawCaption(t) {
    if (!CAPTIONS) return;
    const i = captions.findIndex(c => t >= c.s && t < c.e);
    const c = captions[i];
    if (i !== capIdx) {
      capIdx = i;
      capEl.innerHTML = c ? c.ws.map(w => `<span>${w.w.replace(/</g, "&lt;")}</span>`).join(" ") : "";
    }
    if (!c) return;
    capEl.style.opacity = smooth((t - c.s) / 0.12) * (1 - smooth((t - (c.e - 0.15)) / 0.15));
    [...capEl.children].forEach((sp, j) => {
      sp.classList.toggle("on", t >= c.ws[j].s - 0.03);
      sp.classList.toggle("now", t >= c.ws[j].s - 0.03 && t < (c.ws[j + 1]?.s ?? c.ws[j].e + 0.3) - 0.03);
    });
  }

  // ---------- the spectrum explorer (public/spectrum/, ?video=1) ----------
  // A scene can play over the electromagnetic-spectrum explorer instead of the chart.
  // The explorer opens full-frame in an iframe under the captions; the scene's
  // `explorer` (the state at t = 0, hidden) and each cue's `explorer: { … }` set it,
  // (not `spectrum`, which is the chart's sine wave along the photons)
  // a pure function of t like everything else here:
  //   show: true | false (fades over `fade` s, default 1.2) · view "inside" | "cloud"
  //   radius "custom" | "log" | "linear" · bright "lin" | "log" · rings · labels ({ name:
  //   "shown as" }: only those ring and marker labels; "edge": the observable universe's): switch at the cue
  //   c, s (the RGB selector, in bands of the sky's bar: natural colour is c 22, s 1),
  //   yaw, pitch, orbit, ezoom: one camera for Inside and the Cloud, so Earth stays put
  //   when the view switches (ezoom is Earth's size as Inside's field of view, smaller
  //   is closer; orbit turns the camera about Earth's axis, Earth and the sky together),
  //   gmst (Earth's turn), unit, lz, exposure, contrast, lift, guides (0–1, the Cloud's rings,
  //   discs and names faded so the dots show): glide there from wherever
  //   they are, over `dur` s (default 2.5)
  //   spin: a turn rate (rad/s) that never stops while it's on. With ezoom it's added to
  //   the orbit: Earth stays still and the camera goes round it (the author's note,
  //   2026-10-27); without, Earth turns on its axis in Inside (gmst), the Cloud turns (spinA)
  //   xfade: with a view switch, the old view fades out over it over this many seconds (xdelay: after this long;
  //   under: the old view underneath, the Cloud laid over it at cloudA, 0–1)
  //   shutter (s): the Cloud drawn from where the camera was that long ago to now, so near stars streak past
  //   line: 0–1 (default 1), the Compton line drawn over the explorer as its spectrum
  //   bar (the author's note, 2026-10-27): the line where the chart's camera puts it,
  //   the colours we see on it, the selector's red, green and blue ranges glowing on
  //   it, and the photons' names lighting up as the ranges pass them
  const SPEC_KEYS = cues.filter(c => c.explorer);
  const SPEC = SCENE.explorer || SPEC_KEYS.length ? { ...(SCENE.explorer || {}) } : null;
  let specFrame = null, specLastT = NaN;
  const SPEC_SWITCH = ["view", "radius", "bright", "rings", "labels", "marks", "marks2"];   // marks: a video's labelled arrows (the explorer's MARKS)
  const SPEC_LOG = new Set(["zoom", "ezoom", "stretch"]);   // glides evenly in powers of ten
  // a cue's `ease` for its glides (default cubic in-out): "in", "out" or "linear", to chain
  // several glides into one move without stopping at each
  const SPEC_EASE = { in: d3.easeQuadIn, out: d3.easeQuadOut, linear: d3.easeLinear };
  const specSegs = {}, specSwitch = {};
  // Each channel's centre and half-width (pr, pg, pb, hr, hg, hb, in bands): a cue sets them directly, so one colour can
  // take a whole region ("all of ultraviolet is blue, visible light is green and infrared is red": the author,
  // 2026-12-03), or by c and s (the three side by side, s apart); they glide like any number and go to the explorer as
  // its `chans`
  const CH_F = ["pr", "pg", "pb", "hr", "hg", "hb"];
  if (SPEC) {
    let cc = SPEC.c ?? 22, ss = SPEC.s ?? 1;
    const fill = (e) => {
      if (e.c == null && e.s == null) return;
      cc = e.c ?? cc; ss = e.s ?? ss;
      if (e.pr == null) Object.assign(e, { pr: cc - ss, pg: cc, pb: cc + ss, hr: 0, hg: 0, hb: 0 });
    };
    fill(SPEC);
    for (const c of [...SPEC_KEYS].sort((a, b) => a.time - b.time)) fill(c.explorer = { ...c.explorer });
  }
  if (SPEC) {
    const init = { show: false, spin: 0, line: 1, ...SPEC };
    const at = (f, t) => {
      const segs = specSegs[f];
      if (!segs) return init[f];
      let v = init[f];
      for (const g of segs) {
        if (g.t0 > t) break;
        const p = (SPEC_EASE[g.ease] || d3.easeCubicInOut)(clamp01((t - g.t0) / g.dur));
        v = SPEC_LOG.has(f) ? Math.exp(Math.log(g.from) + (Math.log(g.to) - Math.log(g.from)) * p) : g.from + (g.to - g.from) * p;
      }
      return v;
    };
    for (const c of SPEC_KEYS) for (const [f, to] of Object.entries(c.explorer)) {
      if (f === "dur" || f === "fade" || f === "xfade" || f === "xdelay" || f === "under" || f === "ease") continue;
      if (SPEC_SWITCH.includes(f)) { (specSwitch[f] ||= []).push({ t: c.time, v: to, xfade: c.explorer.xfade, xdelay: c.explorer.xdelay ?? 0, under: !!c.explorer.under }); continue; }
      const dur = f === "show" ? (c.explorer.fade ?? 1.2) : (c.explorer.dur ?? 2.5);
      const from = at(f, c.time) ?? (f === "zoom" ? 1 : 0);
      (specSegs[f] ||= []).push({ t0: c.time, dur, from: f === "show" ? +from : from, to: f === "show" ? +to : to, ease: c.explorer.ease });
    }
    // the spin's turn so far, summed in 1/50 s steps once
    const STEP = 0.02, turn = [0];
    for (let i = 1; i * STEP <= duration + 1; i++) turn.push(turn[i - 1] + at("spin", (i - 0.5) * STEP) * STEP);
    const turned = (t) => { const x = clamp01(t / (duration + 1)) * (duration + 1) / STEP, i = Math.floor(x); return turn[i] + ((turn[i + 1] ?? turn[i]) - turn[i]) * (x - i); };
    specFrame = (t) => {
      const st = {};
      for (const f of SPEC_SWITCH) { let v = init[f]; for (const k of specSwitch[f] || []) if (k.t <= t) v = k.v; if (v !== undefined) st[f] = v; }
      // a cross-fade out of the view before the last switch
      let prev = init.view ?? "inside";
      for (const k of specSwitch.view || []) {
        if (k.t > t) break;
        // (xdelay: the old view stays whole that long first)
        if (k.xfade && t < k.t + k.xdelay + k.xfade) { st.from = prev; st.fromA = 1 - smooth((t - k.t - k.xdelay) / k.xfade); st.under = k.under; }
        prev = k.v;
      }
      for (const f of new Set([...Object.keys(init), ...Object.keys(specSegs)])) {
        if (SPEC_SWITCH.includes(f) || f === "spin" || f === "show" || f === "line" || f === "shutter") continue;
        const v = at(f, t);
        if (v !== undefined) st[f] = v;
      }
      // shutter (s): the Cloud drawn from the camera that long ago to now, so the near stars streak past
      const sh = specSegs.shutter ? at("shutter", t) : 0;
      if (sh > 0.001 && st.ezoom != null) st.trail = { ezoom: at("ezoom", t - sh), unit: at("unit", t - sh) ?? st.unit };
      const a = turned(t);
      if (a) {
        if (init.ezoom != null) st.orbit = (st.orbit ?? 0) + a;
        else if ((st.view ?? "inside") === "cloud") st.spinA = (st.spinA ?? 0) + a; else st.gmst = (st.gmst ?? 0) + a;
      }
      // `wideBall` (0.4: 40% bigger): the Cloud's ball that much bigger on the horizontal frame, which has the room
      // (the author, 2026-12-18: "the log balls can be bigger we have space")
      if (WIDE !== 1 && st.wideBall && st.ezoom != null) { st.ezoom /= 1 + st.wideBall; if (st.trail) st.trail.ezoom /= 1 + st.wideBall; }
      if (st.pr != null) st.chans = [[st.pr, st.hr], [st.pg, st.hg], [st.pb, st.hb]];
      return { show: smooth(at("show", t)), line: clamp01(at("line", t)), st };
    };
  }
  let specEl = null;
  if (SPEC) {
    specEl = document.createElement("iframe");
    specEl.id = "narr-spectrum";
    specEl.title = "The electromagnetic spectrum";
    specEl.src = `${import.meta.env.BASE_URL}spectrum/index.html?video=1&target=sky&view=${SPEC.view || "inside"}`;
    layer.insertBefore(specEl, layer.firstChild);   // under the drawings and captions
    specEl.addEventListener("load", () => {
      // the explorer boots after its data loads: hand it this frame once it's ready
      const wait = () => specEl.contentWindow?.spectrumVideo ? (specLastT = NaN, drawSpectrum(curT)) : setTimeout(wait, 50);
      wait();
    }, on);
  }
  const specReady = () => !specEl || !!specEl.contentWindow?.spectrumVideo;
  // the sky's bands (the explorer's bar): each one's wavelength, so a selector
  // position (in bands) lands on the Compton line
  const specBands = SPEC ? await fetch(`${import.meta.env.BASE_URL}spectrum/sky-spectrum/bands.json`).then(r => r.json()).then(m => m.bands).catch(() => null) : null;
  const UNIT_M = { fm: 1e-15, nm: 1e-9, "µm": 1e-6, mm: 1e-3, cm: 1e-2, m: 1 };
  const waveLog = (str) => {   // log10 of a band's wavelength in cm ("21 cm", "330–680 nm", "~1 fm": a range's geometric mean)
    const parts = str.replace(/~/g, "").split("–").map(x => x.trim().match(/^([\d.]+)\s*(fm|nm|µm|mm|cm|m)?$/));
    if (parts.some(x => !x)) return NaN;
    const unit = parts[parts.length - 1][2];
    const ls = parts.map(x => Math.log10(+x[1] * UNIT_M[x[2] ?? unit] * 100));
    return ls.reduce((a, b) => a + b, 0) / ls.length;
  };
  const bandLam = specBands ? specBands.map(b => waveLog(b.wave)) : [];
  const lamAt = (p) => {   // selector position (bands) → log10 λ (cm), straight between band centres, on past the ends
    const n = bandLam.length, i = Math.max(0, Math.min(n - 2, Math.floor(p)));
    return bandLam[i] + (bandLam[i + 1] - bandLam[i]) * (p - i);
  };
  const posAt = (L) => {   // and back: log10 λ → selector position
    const n = bandLam.length;
    for (let i = 0; i < n - 1; i++) if ((L <= bandLam[i] && L >= bandLam[i + 1]) || i === n - 2)
      return i + (L - bandLam[i]) / (bandLam[i + 1] - bandLam[i]);
    return 0;
  };
  // a chart point on the Compton line for a wavelength (photons sit at λ/2π)
  const linePt = (L) => { const r = L - PHOTON_LAMBDA_OFFSET; return [sx(r), sy(comptonM(r))]; };
  const PHOTONS = app.objects.filter(o => o.photon).map(o => ({ name: o.name, L: o.logR + PHOTON_LAMBDA_OFFSET }));
  // the colours we see, along 380–750 nm
  const seen = (nm) => {
    const h = Math.max(0, Math.min(270, 270 * (1 - (nm - 400) / 300)));
    const edge = nm < 420 ? (nm - 380) / 40 : nm > 700 ? (750 - nm) / 50 : 1;
    return d3.hsl(h, 1, 0.55, Math.max(0, Math.min(1, edge))).toString();
  };
  const gSpec = nsvg.insert("g", ":first-child").attr("class", "narr-spec");
  const CHANNELS = [["#ff3b3b", -1], ["#3bff5a", 0], ["#4a7bff", 1]];
  function drawSpecLine(t, a, st) {
    gSpec.selectAll("*").remove();
    gSpec.attr("opacity", a);
    if (a <= 0 || !bandLam.length) return;
    // the whole line across the screen, then the visible band in its own colours
    const [x0, y0] = linePt(-16), [x1, y1] = linePt(8);
    gSpec.append("line").attr("x1", x0).attr("y1", y0).attr("x2", x1).attr("y2", y1).attr("class", "narr-spec-line");
    for (let nm = 380; nm < 750; nm += 10) {
      const [ax, ay] = linePt(Math.log10(nm * 1e-7)), [bx, by] = linePt(Math.log10((nm + 10) * 1e-7));
      gSpec.append("line").attr("x1", ax).attr("y1", ay).attr("x2", bx).attr("y2", by).attr("stroke", seen(nm + 5)).attr("class", "narr-spec-seen");
    }
    // the selector's three ranges, as soft glows on the line
    const c = st.c, sp = st.s ?? 1, sig = Math.max(0.35, 0.45 * sp);
    for (const [col, k] of CHANNELS) {
      const p = c + k * sp, [ax, ay] = linePt(lamAt(p - sig)), [bx, by] = linePt(lamAt(p + sig)), [mx, my] = linePt(lamAt(p));
      // (visible light is a sliver of the line, to scale: a halo keeps each range readable)
      gSpec.append("circle").attr("cx", mx).attr("cy", my).attr("r", 15).attr("fill", col).attr("class", "narr-spec-halo");
      gSpec.append("line").attr("x1", ax).attr("y1", ay).attr("x2", bx).attr("y2", by).attr("stroke", col).attr("class", "narr-spec-ch");
      gSpec.append("circle").attr("cx", mx).attr("cy", my).attr("r", 4.5).attr("fill", col).attr("class", "narr-spec-dot");
    }
    // the photons: a dot each, and their names while a range is on them
    for (const ph of PHOTONS) {
      const [x, y] = linePt(ph.L), q = posAt(ph.L);
      const d = Math.min(...CHANNELS.map(([, k]) => Math.abs(q - (c + k * sp))));
      const on = 1 - smooth((d - sig) / 1.2);
      gSpec.append("circle").attr("cx", x).attr("cy", y).attr("r", 2.6).attr("class", "narr-spec-ph").attr("opacity", 0.45 + 0.55 * on);
      // names above the line, to its right; near the right edge, to its left
      const left = x > nsvg.node().clientWidth - 8.5 * ph.name.length - 20;
      if (on > 0.01) gSpec.append("text").attr("x", left ? x - 9 : x + 9).attr("y", y - 7).attr("text-anchor", left ? "end" : "start")
        .attr("class", "narr-spec-name").attr("opacity", on).text(ph.name);
    }
  }
  // A scene's `tuner: true`: the spectrum as a radio dial up the left edge in place of the chart's Compton line (the
  // author, 2026-12-02: "the diagonal is weird, if someone hasn't seen the rest of the video it might not be clear …
  // put all of that in a sort of a radio tuner in the vertical axis"). Gamma rays at the top, radio at the bottom, a
  // tick for every power of ten, visible light in its own colours; the needle on the selector's middle band, the three
  // channels as glows, and the name it's tuned to lit.
  const TUNER_BANDS = [["gamma rays", -99, -9], ["X-rays", -9, -6], ["ultraviolet", -6, -4.42], ["visible", -4.42, -4.15],
    ["infrared", -4.15, -1], ["microwaves", -1, 1], ["radio", 1, 99]];
  // λ (log10 cm) in each band's own unit: radio and microwaves by frequency, infrared to ultraviolet by wavelength,
  // X-rays and gamma rays by energy
  const tunerFmt = (L, both = false) => {
    const cm = 10 ** L, nice = (x) => (x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x) : +x.toPrecision(2)).toLocaleString("en-US");
    if (L >= -1) {
      const hz = 2.998e10 / cm, f = hz >= 1e9 ? `${nice(hz / 1e9)} GHz` : `${nice(hz / 1e6)} MHz`;
      const w = cm >= 100 ? `${nice(cm / 100)} m` : cm >= 1 ? `${nice(cm)} cm` : `${nice(cm * 10)} mm`;
      return both ? `${f} · ${w}` : f;
    }
    if (L >= -6) { const nm = cm * 1e7; return nm >= 1000 ? `${nice(nm / 1000)} µm` : `${nice(nm)} nm`; }
    const ev = 1239.84 / (cm * 1e7);
    return ev >= 1e9 ? `${nice(ev / 1e9)} GeV` : ev >= 1e6 ? `${nice(ev / 1e6)} MeV` : `${nice(ev / 1e3)} keV`;
  };
  // a channel's wavelength: the sky's visible slots (Gaia RP, G, BP: 21, 22, 23) as the colours they play, 650, 550 and
  // 450 nm (RP's own centre sits past 700 nm)
  // (and 250 nm for the ultraviolet slot, so a curve's tail doesn't stretch to its 10–330 nm range's middle)
  const TUNER_ANCHOR = [[20, null], [21, Math.log10(650e-7)], [22, Math.log10(550e-7)], [23, Math.log10(450e-7)], [24, Math.log10(250e-7)], [25, null]];
  const tunerLam = (p) => {
    if (p <= 20 || p >= 25) return lamAt(p);
    const i = Math.floor(p) - 20, [p0, a0] = TUNER_ANCHOR[i], [p1, a1] = TUNER_ANCHOR[i + 1];
    const A = a0 ?? lamAt(p0), B = a1 ?? lamAt(p1);
    return A + (B - A) * (p - p0);
  };
  function drawTuner(t, a, st) {
    gSpec.selectAll("*").remove();
    gSpec.attr("opacity", a);
    if (a <= 0 || !bandLam.length) return;
    // the whole height (the author, 2026-12-03: "make the radio dial occupy the whole vertical line"), zooming in on
    // what it's tuned to as `tz` goes 0 → 1, and more ticks and numbers the closer it gets
    // (the dial and its panel the whole height: the author, 2026-12-03)
    const SH = layer.clientHeight, x0 = 8, w = 140, yt = 12, yb = SH - 12;
    const c = st.c, sp = st.s ?? 1, tz = Math.max(0, Math.min(1, st.tz ?? 0));
    const fullT = lamAt(28.6), fullB = lamAt(-0.6);
    // a tuning: each channel's wavelength and width, and the zoomed-in window (centred on the middle slice, wide
    // enough for all three curves); up and down are the curve's widths towards shorter and longer waves (log10 cm),
    // apart: the bands aren't evenly spaced (the ultraviolet slot's neighbours are visible light and X-rays), and one
    // width for both sides stretched the blue curve into the infrared (the author, 2026-12-03)
    // (each channel: L its middle, lo/hi the ends of its flat top, up/dn the tails' widths, all log10 cm; the window has
    // room past the outer tails, so we see a little of what's around: the author, 2026-12-03, "don't zoom out as much
    // so that we can see a bit further than just the blue and red bands cover"; `tspan`, at least this many decades
    // each way)
    const tuning = (q) => {
      const g = Math.max(0.35, 0.45 * (q.s ?? 1));
      const ch = [[q.pr, q.hr], [q.pg, q.hg], [q.pb, q.hb]].map(([p, h]) => {
        const a = tunerLam(p + h), b = tunerLam(p - h);   // shorter, longer end
        return { L: tunerLam(p), a, b, up: a - tunerLam(p + h + g), dn: tunerLam(p - h - g) - b };
      });
      const top = Math.min(...ch.map(x => x.a - 2.4 * x.up)), bot = Math.max(...ch.map(x => x.b + 2.4 * x.dn)), Lm = (top + bot) / 2;
      // tfix (0–1): towards a set window instead, tmid ± tspan (the opening: wide enough that widening our eyes moves
      // only the curves, not the ruler: the author, 2026-12-03)
      const f = q.tfix ?? 0, half = Math.max(0.4, (bot - top) / 2 + 0.6);
      return { Lm: Lm + ((q.tmid ?? Lm) - Lm) * f, half: half + ((q.tspan ?? half) - half) * f, ch };
    };
    // While the tuning glides, the dial moves as one (the author, 2026-12-03: "it doesn't change all at once … it feels
    // like a snake wiggling"): every curve and the window go straight from where they were to where they're going, in
    // wavelength, on the glide's own clock, and the dial pulls back only as far as the jump needs, in the middle.
    // (Stepping through the bands, each curve sped up and slowed down with the bands' spacing.)
    let T = tuning(st), bump = 0;
    const TF = [...CH_F, "s", "tfix", "tmid", "tspan"];
    const cs = TF.flatMap(f => (specSegs[f] || []).filter(g => g.t0 <= t && t < g.t0 + g.dur)).sort((a, b) => b.t0 - a.t0)[0];
    if (cs) {
      const p = (SPEC_EASE[cs.ease] || d3.easeCubicInOut)(clamp01((t - cs.t0) / cs.dur));
      const end = (k) => Object.fromEntries(TF.map(f => { const g = (specSegs[f] || []).find(x => x.t0 === cs.t0); return [f, g ? (k ? g.to : g.from) : st[f]]; }));
      const A = tuning(end(0)), B = tuning(end(1)), mix = (a, b) => a + (b - a) * p;
      T = { Lm: mix(A.Lm, B.Lm), half: mix(A.half, B.half), ch: A.ch.map((q, i) => Object.fromEntries(Object.keys(q).map(k => [k, mix(q[k], B.ch[i][k])]))) };
      bump = Math.sin(Math.PI * p) * Math.min(1, Math.abs(B.Lm - A.Lm) / 2.5);
    }
    const zT = T.Lm - T.half, zB = T.Lm + T.half, tzE = tz * (1 - bump);
    const Ltop = fullT + (zT - fullT) * tzE, Lbot = fullB + (zB - fullB) * tzE;
    const Y = (L) => yt + (L - Ltop) / (Lbot - Ltop) * (yb - yt), inside = (y) => y >= yt - 1 && y <= yb + 1;
    // the band names in a column on the left, the scale beside them (the author, 2026-12-03: "put the categories …
    // to the left of the tuner"); the panel black at 50 % on the left fading to nothing on the right
    const xs = x0 + 26, ppd = (yb - yt) / (Lbot - Ltop);   // pixels per decade
    const grad = gSpec.append("linearGradient").attr("id", "narr-tuner-bg").attr("x1", 0).attr("x2", 1).attr("y1", 0).attr("y2", 0);
    grad.append("stop").attr("offset", 0).attr("stop-color", "#000").attr("stop-opacity", 0.5);
    grad.append("stop").attr("offset", 1).attr("stop-color", "#000").attr("stop-opacity", 0);
    gSpec.append("rect").attr("x", x0 - 8).attr("y", 0).attr("width", w + 8).attr("height", SH).attr("fill", "url(#narr-tuner-bg)");
    const clip = gSpec.append("g");
    clip.append("line").attr("x1", xs).attr("x2", xs).attr("y1", yt).attr("y2", yb).attr("class", "narr-tuner-scale");
    // the colours we see, on the scale
    for (let nm = 380; nm < 750; nm += 5) {
      const y0 = Y(Math.log10(nm * 1e-7)), y1 = Y(Math.log10((nm + 5) * 1e-7));
      if (inside(y0) || inside(y1)) clip.append("line").attr("x1", xs).attr("x2", xs).attr("y1", Math.max(yt, Math.min(yb, y0))).attr("y2", Math.max(yt, Math.min(yb, y1))).attr("stroke", seen(nm + 2.5)).attr("stroke-width", 6).attr("opacity", SCENE.tunerLegend === "rainbow" ? 0 : 1 - Math.max(0, Math.min(1, st.seven ?? 0)));   // (under the seven colours' rainbow, gone)
    }
    // the band names' size (scene `tunerNames`, default 1: a thumbnail's dial named in larger type, the author,
    // 2026-12-05); a band too short for its name standing up gets it lying down beside the scale instead (visible light,
    // a quarter of a decade), and the tick numbers next to it make room
    const NK = SCENE.tunerNames ?? 1, NFS = 11 * NK;
    // scene `tunerLabels`: band names shown otherwise, "" for none (the thumbnail: "visible light", no "infrared" under
    // it, which read "visible infrared": the author, 2026-12-05)
    const BANDS = TUNER_BANDS.map(([name, lo, hi]) => [SCENE.tunerLabels?.[name] ?? name, lo, hi]);
    const flat = NK > 1 ? BANDS.map(([name, lo, hi]) => {
      const y0 = Math.max(yt, Y(Math.max(lo, Ltop))), y1 = Math.min(yb, Y(Math.min(hi, Lbot)));
      return y1 - y0 >= 4 && y1 - y0 <= 7.5 * NK * name.length ? { name, y: (y0 + y1) / 2 } : null;
    }).filter(Boolean) : [];
    // ticks: every power of ten, then 2 and 5 between, numbered where there is room
    const steps = ppd > 160 ? [1, 2, 5] : [1];
    for (let L = Math.floor(Ltop) - 1; L <= Math.ceil(Lbot) + 1; L++) for (const m of steps) {
      const Lt = L + Math.log10(m), y = Y(Lt);
      if (!inside(y)) continue;
      const major = m === 1;
      clip.append("line").attr("x1", xs - (major ? 5 : 3)).attr("x2", xs + (major ? 5 : 3)).attr("y1", y).attr("y2", y).attr("class", "narr-tuner-tick");
      if (((major && ppd > 26) || (!major && ppd > 220)) && !flat.some(f => Math.abs(f.y - y) < 1.3 * NFS)) clip.append("text").attr("x", xs + 8).attr("y", y + 3.5).attr("class", "narr-tuner-num").text(tunerFmt(Lt));
    }
    // the bands, named in the left column
    const Lc = T.ch[1].L;
    for (const [name, lo, hi] of BANDS) {
      const y0 = Math.max(yt, Y(Math.max(lo, Ltop))), y1 = Math.min(yb, Y(Math.min(hi, Lbot)));
      if (y1 - y0 < 4) continue;
      const on = Lc >= lo && Lc < hi, xb = x0 + 14;
      clip.append("line").attr("x1", xb).attr("x2", xb).attr("y1", y0 + 2).attr("y2", y1 - 2).attr("class", "narr-tuner-band").attr("opacity", on ? 0.9 : 0.35);
      if (!name) continue;
      if (y1 - y0 > 7.5 * NK * name.length) clip.append("text").attr("transform", `translate(${xb - 4},${(y0 + y1) / 2}) rotate(-90)`).attr("text-anchor", "middle")
        .attr("class", "narr-tuner-name" + (on ? " on" : "")).style("font-size", NK !== 1 ? `${NFS}px` : null).text(name);
      else if (NK > 1 && y1 - y0 >= 4) clip.append("text").attr("x", xs + 9).attr("y", (y0 + y1) / 2 + NFS * 0.35)
        .attr("class", "narr-tuner-name" + (on ? " on" : "")).style("font-size", `${NFS}px`).text(name);
    }
    // each colour's slice as a bell curve off the scale (the author: "just colored curves to represent the ranges";
    // 2026-12-03: "just make it a normal curve"), as wide on screen as the channel's band span, and what it's tuned to
    // at its peak, in the ticks' size (the author: "make it inside and the size and style of the internal ticks").
    // (The bands aren't evenly spaced in wavelength, so a bell in band steps came out lopsided on the dial.)
    const labs = [];
    // the seven colours (st.seven, 0–1; the spectrum explorer's tune7, leak7, rest7, bright7): each band its colour,
    // filled as far as it's in focus, the three curves fading out under them
    const S7 = Math.max(0, Math.min(1, st.seven ?? 0));
    if (S7 > 0) {
      const COL7 = ["#ff3a2a", "#ff8a00", "#ffe100", "#22d63a", "#2a78ff", "#6438ff", "#c846ff"];
      const G7 = { radio: 0, microwaves: 1, infrared: 2, visible: 3, ultraviolet: 4, "X-rays": 5, "gamma rays": 6 };
      const r7 = st.rest7 ?? 1, l7 = st.leak7 ?? 1, t7 = st.tune7 ?? 0;
      // as one rainbow down the scale, the legend, like the visible light's colours on it before (the author, 2026-12-08:
      // "instead of the 2 columns … just start using the rainbow as we were using before … use the rainbow as a
      // legend"; it was a block of colour beside the scale per band, as wide as the band was in focus): each colour at
      // its band's middle, blending into the next; the band in focus full and a little wider, the rest dimmed
      const mids = TUNER_BANDS.map(([name, lo, hi]) => [G7[name], Y((Math.max(lo, fullT) + Math.min(hi, fullB)) / 2)]);
      const rg = gSpec.append("linearGradient").attr("id", "narr-tuner-rainbow").attr("gradientUnits", "userSpaceOnUse")
        .attr("x1", 0).attr("x2", 0).attr("y1", yt).attr("y2", yb);
      for (const [g, y] of [...mids].sort((p, q) => p[1] - q[1]))
        rg.append("stop").attr("offset", Math.max(0, Math.min(1, (y - yt) / (yb - yt)))).attr("stop-color", COL7[g]);
      for (const [name, lo, hi] of TUNER_BANDS) {
        const g = G7[name], f = r7 + (1 - r7) * (l7 > 0.01 ? Math.exp(-((g - t7) ** 2) / (2 * l7 * l7)) : +(Math.abs(g - t7) < 0.5));
        const y0 = Math.max(yt, Y(Math.max(lo, Ltop))), y1 = Math.min(yb, Y(Math.min(hi, Lbot)));
        if (y1 - y0 < 1) continue;
        const wd = 7 + 5 * f;
        clip.append("rect").attr("x", xs - wd / 2).attr("y", y0).attr("width", wd).attr("height", y1 - y0)
          .attr("fill", "url(#narr-tuner-rainbow)").attr("opacity", (SCENE.tunerLegend === "rainbow" ? Math.max(0, Math.min(1, (S7 - 0.85) / 0.15)) : S7) * (0.3 + 0.7 * f));
      }
    }
    // scene `tunerLegend: "rainbow"`: the eyes' range as one rainbow down the scale instead of the three bell curves
    // (the author, 2026-12-08: "In the beginning replace the bell curves with the rainbow legend we use in the rest of
    // the map"): violet at the blue channel's short end, blue, green and red at the three channels' middles, yellow
    // between green and red, deep red at the red channel's long end, fading out past the ends
    // (since 2026-12-08 in the seven colours themselves, the author: "make sure the rainbow in the axis in beginning is
    // the same as in the rest of the video and make it stretch to the log scale too": the same seven hues, squeezed
    // into the eyes' range (violet and indigo past the blue channel, blue, green and red at the channels' middles,
    // yellow and orange between green and red), and as the seven colours come in (st.seven) each hue glides from there
    // to its band's middle on the whole scale, the rainbow stretching out to the full spectrum; the seven colours'
    // own blocks take over only at the end)
    const LEG = SCENE.tunerLegend === "rainbow" && S7 < 1;
    if (LEG) {
      const [qR, qG, qB] = T.ch, yA = Y(qB.a - qB.up), yZ = Y(qR.b + qR.dn);
      const C7 = ["#ff3a2a", "#ff8a00", "#ffe100", "#22d63a", "#2a78ff", "#6438ff", "#c846ff"];
      const G7 = { radio: 0, microwaves: 1, infrared: 2, visible: 3, ultraviolet: 4, "X-rays": 5, "gamma rays": 6 };
      const eyeL = [qR.L, (qG.L + 3 * qR.L) / 4, (qG.L + qR.L) / 2, qG.L, qB.L, qB.a - 0.35 * qB.up, qB.a - 0.8 * qB.up];
      const mid = {};
      for (const [name, lo, hi] of TUNER_BANDS) mid[G7[name]] = Y((Math.max(lo, fullT) + Math.min(hi, fullB)) / 2);
      const k = S7 * S7 * (3 - 2 * S7), lerp = (p, q) => p + (q - p) * k;
      const top = lerp(yA, yt), bot = lerp(yZ, yb);
      if (bot - top > 2) {
        const at = (y) => Math.max(0, Math.min(1, (y - top) / (bot - top)));
        const lg = gSpec.append("linearGradient").attr("id", "narr-tuner-eyes").attr("gradientUnits", "userSpaceOnUse")
          .attr("x1", 0).attr("x2", 0).attr("y1", top).attr("y2", bot);
        const stops = C7.map((c, g) => [at(lerp(Y(eyeL[g]), mid[g] ?? Y(eyeL[g]))), c]).sort((p, q) => p[0] - q[0]);
        // (faded past the ends while it's the eyes' range, solid to the ends of the scale once stretched)
        lg.append("stop").attr("offset", 0).attr("stop-color", stops[0][1]).attr("stop-opacity", k);
        for (const [o, c] of stops) lg.append("stop").attr("offset", o).attr("stop-color", c).attr("stop-opacity", 1);
        lg.append("stop").attr("offset", 1).attr("stop-color", stops[stops.length - 1][1]).attr("stop-opacity", k);
        clip.append("rect").attr("x", xs - 5).attr("y", Math.max(yt, top)).attr("width", 10).attr("height", Math.max(0, Math.min(yb, bot) - Math.max(yt, top)))
          .attr("fill", "url(#narr-tuner-eyes)").attr("opacity", 1 - Math.max(0, Math.min(1, (S7 - 0.85) / 0.15)));
      }
    }
    CHANNELS.forEach(([col], j) => {
      if (S7 >= 1) return;
      const q = T.ch[j], pts = [], yc = Y(q.L), ya = Y(q.a), yb2 = Y(q.b);
      const sU = Math.max(6, q.up * ppd), sD = Math.max(6, q.dn * ppd);
      // a flat top across the channel's whole region (a lone band: a point), bell tails either side
      const push = (y, x) => { if (y >= yt && y <= yb) pts.push([xs + 2 + 58 * x, y]); };
      for (let i = -40; i <= 0; i++) { const y = ya + (i / 40) * 3.2 * sU; push(y, Math.exp(-((y - ya) ** 2) / (2 * sU * sU))); }
      for (let i = 1; i < 20; i++) push(ya + (yb2 - ya) * i / 20, 1);
      for (let i = 0; i <= 40; i++) { const y = yb2 + (i / 40) * 3.2 * sD; push(y, Math.exp(-((y - yb2) ** 2) / (2 * sD * sD))); }
      if (pts.length > 1 && !LEG) {
        const d = `M${xs + 2},${pts[0][1]}` + pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join("") + `L${xs + 2},${pts[pts.length - 1][1]}Z`;
        clip.append("path").attr("d", d).attr("fill", col).attr("fill-opacity", 0.16).attr("stroke", col).attr("stroke-width", 1.6).attr("class", "narr-tuner-curve").attr("opacity", 1 - S7);
      }
      // what it's tuned to: one wavelength, or a region's ends
      const text = yb2 - ya > 14 ? `${tunerFmt(q.a)}–${tunerFmt(q.b)}` : tunerFmt(q.L);
      if (tzE > 0.5 && inside(yc) && S7 < 0.5) labs.push({ col, y: yc, text });
    });
    labs.sort((p, q) => p.y - q.y);
    for (let i = 1; i < labs.length; i++) labs[i].y = Math.max(labs[i].y, labs[i - 1].y + 12);
    for (const l of labs) gSpec.append("text").attr("x", xs + 64).attr("y", l.y + 3.5).attr("class", "narr-tuner-chan").attr("fill", l.col)
      .attr("opacity", Math.min(1, (tzE - 0.5) * 4)).text(l.text);
  }
  function drawSpectrum(t) {
    if (!specFrame) return;
    const { show, line, st } = specFrame(t);
    // the split seven colours' places on the chart (the explorer's `split7to`): each band's middle on the Compton
    // line, log M = −37.45 − log R, in the frame's −1…1 (the author, 2026-12-18: "you put them on the Compton
    // wavelength, and then we keep going on the line")
    if (st.split7to > 0) {
      // (on the chart's own pictures of the seven kinds of light, at their size as drawn, a cue's `grow` included: the
      // author, 2026-12-18, "the balls aren't even on the same place or size"; `split7ball`: the whole ball's width as
      // a share of the frame's height, which the size is worked out from)
      const SW = layer.clientWidth, SH = layer.clientHeight, lr = layer.getBoundingClientRect(), scl = lr.width / SW;
      let R = 0;
      st.split7at = ["FM Radio", "Microwave", "Infrared", "Visible Light", "Ultraviolet", "X-ray", "Gamma Ray"].map(n => {
        const o = objByName.get(n), b = app.iconRect?.(n);
        if (b) R = Math.max(R, Math.max(b.w, b.h) / scl / 2);
        const x = b ? (b.x + b.w / 2 - lr.x) / scl : sx(o.logR), y = b ? (b.y + b.h / 2 - lr.y) / scl : sy(o.logM);
        return [2 * x / SW - 1, 1 - 2 * y / SH];
      });
      if (st.split7ball && R) st.split7k2 = 2 * R / (st.split7ball * SH);
    }
    if (SCENE.tuner) drawTuner(t, show * line, st); else drawSpecLine(t, show * line, st);   // follows the chart's camera, so every frame
    if (t === specLastT) return;
    specEl.style.opacity = show;
    specEl.style.visibility = show > 0 ? "visible" : "hidden";
    const api = specEl.contentWindow?.spectrumVideo;
    // set it while it shows, and once while hidden so it's ready to fade in
    if (api && (show > 0 || !(specLastT >= 0))) { api.set(st); specLastT = t; }
  }

  // ---------- the powers-of-ten zoom (tools/powers-of-ten.html, ?timeline=…) ----------
  // A scene can lay the zoom full-frame under the captions, as the spectrum explorer. The zoom isn't on main (its
  // pictures stay off GitHub): its page comes from ?zoom=<origin>, which the renderer sets to a frozen copy of the
  // zoom's checkout (scripts/render-zoom-queued.mjs); without it the scene plays on the chart alone. The scene's
  // `zoom: { timeline }` picks the zoom's script (e.g. "05c": tools/powers-of-ten/timeline-05c.js); a cue's
  // `zoom: { mark: "dive" }` hands that phrase's time to it (?at=dive:52.36,…), so a new take re-keys it, and
  // `zoom: { show: true | false, fade }` fades it in or out (default 1.2 s). The zoom draws by the take's
  // clock: the renderer drives its frame itself (another origin); the live player asks it by message.
  const ZOOM_ORIGIN = SCENE.zoom ? params.get("zoom") : null;
  const ZOOM_SHOW = cues.filter(c => c.zoom?.show != null).map(c => ({ t: c.time, on: c.zoom.show ? 1 : 0, fade: c.zoom.fade ?? 1.2 }));
  const zoomShow = (t) => {
    let v = 0;
    for (const k of ZOOM_SHOW) { if (k.t > t) break; const p = smooth(clamp01((t - k.t) / k.fade)); v = v + (k.on - v) * p; }
    return v;
  };
  // the background painting's opacity: a cue's `bg: 0..1` or `bg: { to, dur }` eases it there over dur s (default 1.5),
  // from where it is; a scene's `bgStart` is where it begins (long-02b-opening: the catalogue hands over to the bare chart,
  // the painting coming back as the camera reaches everyday sizes, the author, 2026-11-17)
  // (`edges` the same for the chart's edges, regions and names, scene `edgesStart`: app.setChartExtrasOpacity; both
  // may wait `after` s past their cue)
  const fadeKeys = (f) => cues.filter(c => c[f] != null).map(c => { const v = c[f], o = typeof v === "object";
    return { t: c.time + ((o && v.after) || 0), to: o ? v.to : v, dur: (o && v.dur) || 1.5 }; }).sort((a, b) => a.t - b.t);
  const fadeAt = (K, v0) => (t) => { let v = v0; for (const k of K) { if (k.t > t) break; v = v + (k.to - v) * smooth(clamp01((t - k.t) / k.dur)); } return v; };
  const BG_KEYS = fadeKeys("bg"), bgAt = fadeAt(BG_KEYS, SCENE.bgStart ?? 1);
  const EDGE_KEYS = fadeKeys("edges"), edgesAt = fadeAt(EDGE_KEYS, SCENE.edgesStart ?? 1);
  // (`grid` the grid and the paths, `things` the dots and pictures: scene `gridStart`, `thingsStart`)
  const GRID_KEYS = fadeKeys("grid"), gridAt = fadeAt(GRID_KEYS, SCENE.gridStart ?? 1), THING_KEYS = fadeKeys("things"), thingsAt = fadeAt(THING_KEYS, SCENE.thingsStart ?? 1);
  let zoomEl = null, zoomLastT = NaN;
  // (in a cut, the zoom's piece's own clock: ZT(t) is the time in its take, cutCues' zoomShift)
  const ZOOM_SHIFT = cues.zoomShift ?? 0, ZT = (t) => +(t - ZOOM_SHIFT).toFixed(4);
  if (ZOOM_ORIGIN) {
    const marks = cues.filter(c => c.zoom?.mark).map(c => `${c.zoom.mark}:${ZT(c.time).toFixed(2)}`).join(",");
    zoomEl = document.createElement("iframe");
    zoomEl.id = "narr-zoom";
    zoomEl.title = "Powers of ten";
    zoomEl.src = `${ZOOM_ORIGIN}/tools/powers-of-ten.html?canopytest=1&renderZoom=1&ui=0&roll=0&crossings=0&grid=1&labels=1&stage=${stage === "landscape" ? "16x9" : "9x16"}&timeline=${SCENE.zoom.timeline}&at=${marks}${SCENE.zoom.params || ""}`;
    layer.insertBefore(zoomEl, layer.firstChild);   // under the drawings and captions
  }
  function drawZoom(t) {
    if (!zoomEl) return;
    const show = zoomShow(t);
    zoomEl.style.opacity = show;
    zoomEl.style.visibility = show > 0 ? "visible" : "hidden";
    if (show > 0 && t !== zoomLastT && !RENDER) { zoomEl.contentWindow?.postMessage({ zoomAt: ZT(t) }, "*"); zoomLastT = t; }
  }

  // ---------- frame ----------
  let lastKey = -2, lastPhase = null;
  const creditsEl = document.getElementById("narr-credits");
  function renderAt(t) {
    window.__cmbIconTime = t;   // the live universe turns by the take's clock (src/cmb-icons.js)
    curT = t;
    const lying = REVEAL ? document.getElementById("chart") : null; if (lying) delete lying.dataset.turned;
    const turned = SCENE.overlay === "planck" ? document.getElementById("chart") : null;
    if (turned?.dataset.turned) { turned.style.transform = ""; delete turned.dataset.turned; }   // flat, while everything finds its place
    const co_ = CREDITS ? clamp01((t - speechEnd - 0.15 - (SCENE.creditsAfter ?? 0)) / 0.5) : 0;    // the end card fades in after the last word (`creditsAfter` s later: the picture finishes first)
    creditsEl.style.opacity = co_;
    creditsEl.style.visibility = co_ > 0 ? "visible" : "hidden";
    const { view, key } = camera(t);
    const co = classicOpacity(t);
    classicView = co > 0 ? coverView(t) || view : null;
    if (co > 0 && CLASSIC_TEXT !== 1) classicTextScale(CLASSIC_TEXT);
    narrClassic(co, classicView, classicParts(t));
    // a 16:9 video can open the figure's frame sideways (scene `classicWide`: [from, to] s)
    if (co > 0 && SCENE.classicWide) classicWiden(smooth(clamp01((t - SCENE.classicWide[0]) / (SCENE.classicWide[1] - SCENE.classicWide[0]))));
    // end the gesture once on arrival (full redraw + tiles); otherwise keep it open
    const arriving = view.phase === "hold" && (lastPhase === "fly" || key !== lastKey);
    app.setCamera(view, !arriving);
    lastKey = key; lastPhase = view.phase;
    applyTurn(t);
    applyBang(t);
    app.bgNoiseTime(t);    // the fractal background, drawn for this t (its clouds evolve by t)
    if (BG_KEYS.length || SCENE.bgStart != null) app.setBgOpacity?.(bgAt(t));
    if (EDGE_KEYS.length || SCENE.edgesStart != null) app.setChartExtrasOpacity?.(edgesAt(t));
    if (GRID_KEYS.length || SCENE.gridStart != null) app.setGridOpacity?.(gridAt(t));
    if (THING_KEYS.length || SCENE.thingsStart != null) app.setThingsOpacity?.(thingsAt(t));
    overlay();
    // a scene's star pictures (a `pic` of a live star) are drawn anew by overlay(), shown until the live stars hide
    // them on their next frame: draw the live stars now, or the renderer can catch the still picture (short-06b-atoms'
    // closing neutron star blinked blue, the author, 2026-12-01)
    app.drawLiveStars?.();
    // a chart lying on its side (`turn`): its live pictures (stars, Laniakea, particles) are placed by where things are on the
    // screen, on layers that turn with it, so they were turned twice and slid off the triangle (the author, 2026-12-30: "objects
    // that are stuck to the screen"): drawn with the chart flat, then turned with it
    if (lying && Math.abs(turnDeg) > 0.01) { const tr = lying.style.transform; lying.style.transform = ""; app.drawLiveIcons?.(); lying.style.transform = tr; lying.dataset.turned = 1; }
    // the whole chart turned over, like a card (src/narr-planck.js), its live pictures drawn flat first and turned with it
    if (turned) { const a = planckFlip(SPIN_T, t); if (a > 0.01) { app.drawLiveIcons?.(); turned.dataset.turned = 1; turned.style.transform = `perspective(1400px) rotateX(${a.toFixed(3)}deg)`; turned.style.transformOrigin = "50% 50%"; document.body.style.background = document.documentElement.style.background = "#0b0a1c"; } }
    if (chart3d) { const cv3 = layer.querySelector("#narr-chart3d"), dpr = Math.min(2, devicePixelRatio || 1), cw = Math.round(layer.clientWidth * dpr), chh = Math.round(layer.clientHeight * dpr);
      if (cv3.width !== cw || cv3.height !== chh) { cv3.width = cw; cv3.height = chh; }
      chart3d.draw(cv3.getContext("2d"), cw, chh, t, { cues, scene: SCENE }); }
  }
  // { black: true | false, fade?: s }: the whole picture to black and back, under the captions only (a change of
  // scene that would otherwise cross-fade two pictures: the author, 2026-12-19, "crossfade to black between these scenes")
  const BLACK = cues.filter(c => c.black != null).map(c => ({ t: c.time, on: c.black ? 1 : 0, fade: c.fade ?? 1.2 }));
  let blackEl = null;
  if (BLACK.length) {
    blackEl = document.createElement("div");
    blackEl.id = "narr-black";
    blackEl.style.cssText = "position:absolute;inset:0;background:#000;pointer-events:none;opacity:0;visibility:hidden";
    layer.insertBefore(blackEl, layer.querySelector("#narr-caption"));
  }
  function drawBlack(t) {
    if (!blackEl) return;
    let v = 0;
    for (const k of BLACK) { if (k.t > t) break; v = v + (k.on - v) * smooth(clamp01((t - k.t) / k.fade)); }
    blackEl.style.opacity = v.toFixed(3);
    blackEl.style.visibility = v > 0.001 ? "visible" : "hidden";
  }
  function overlay() {
    drawUnits(curT);
    drawEnergy(curT); drawRulerName(curT); drawReveal(curT);
    drawDolly(curT);       // first, so drawings over a dive's picture measure this frame's copy
    drawHighlights(curT);
    drawPhoto(curT);
    drawCover(curT);
    drawSpectrum(curT);
    if (SCENE.chartTempsFrom != null) document.body.classList.toggle("narr-no-bands", curT >= SCENE.chartTempsFrom);
    drawZoom(curT);
    drawBlack(curT);
    drawCaption(curT);
  }
  app.onRedraw(() => { gHl && overlay(); });

  renderAt(0);

  window.__narr = {
    duration,
    // where an object sits on the chart, [log r, log m] (for framing scenes)
    // the camera at time t: { r, m, span } (for checking framing)
    view: (t) => { const v = camera(t).view; return { r: v.r, m: v.m, span: v.span }; },
    where: (name) => { const o = objByName.get(name); return o ? [+o.logR.toFixed(2), +o.logM.toFixed(2)] : null; },
    cues: cues.map(c => ({ t: +c.time.toFixed(2), at: c.at })),
    // how far (css px) the fractal background's copy of each shadow trails the chart's, by picture
    shadowLag: () => app.bgNoiseShadowsLag?.() ?? {},
    // the objects the narration names (a labelled highlight), for checking they're in the frame
    named: cues.flatMap(c => (c.hl || []).filter(h => h.obj && h.label !== false && !h.instant).map(h => ({ t: +(c.time + (h.delay || 0)).toFixed(2), obj: h.obj, label: h.label || h.obj }))),
    /** where a named object's picture is on screen ({ x, y, w, h } css px), or null if it isn't drawn */
    shown: (name) => app.iconRect?.(name) ?? null,
    // the scene's sound cues resolved to times, for scripts/narration-sound.mjs
    timeline: () => ({
      duration: speechEnd,
      credits: CREDITS,
      sound: cues.sound,
      // the music bed follows the camera: [t, log r, log m, span] every 0.25 s
      bed: SCENE.bed ?? false,      // off by default for now; a scene opts in with bed: true
      backing: SCENE.backing ?? null,   // a real track under the take (video/music/)
      // a cut's own music, one track after another: [{ track, at, offset }] (scripts/narration-cut.py)
      music: take.music ?? null,
      path: Array.from({ length: Math.ceil(duration * 4) + 1 }, (_, i) => {
        const v = camera(i / 4).view;
        return [i / 4, +v.r.toFixed(3), +v.m.toFixed(3), +v.span.toFixed(3)];
      }),
    }),
    renderAt,
    // the zoom's frame, when it shows at t: the renderer draws it there too (scripts/narration-render.mjs)
    zoomAt: (t) => zoomEl && zoomShow(t) > 0 ? ZT(t) : null,
    now: () => curT,     // the take's time on screen (the live Hopf pictures animate by it)
    settle(t) { const { view } = camera(t); app.setCamera(view, false); app.bgNoiseSettle(); overlay(); },
    camera: (t) => camera(t).view,
    // where a place on the chart is in the frame, as shares of its width and height (to match the 3D chart's camera to it)
    pt: (r, m) => { const W2 = layer.clientWidth / 2, H2 = layer.clientHeight / 2, a = turnDeg * Math.PI / 180, S = REVEAL ? turnS() : 1, x = sx(r) - W2, y = sy(m) - H2; return [(W2 + S * (x * Math.cos(a) - y * Math.sin(a))) / (2 * W2), (H2 + S * (x * Math.sin(a) + y * Math.cos(a))) / (2 * H2)]; },
    pending: () => chart3dPending() + (Object.keys(SPIN_T).length ? (SCENE.overlay === "planck" ? planckPending(SPIN_T) : spinPending()) : 0) + elementCloudsPending() + (window.__cmbIconPending || 0) + diagramsPending(DIAGRAM_KINDS) + (DIAGRAM_KINDS.catalogue ? cataloguePending() : 0) + (DIAGRAM_KINDS.p10 ? p10Pending() : 0) + (DIAGRAM_KINDS.atoms ? atomsPending() : 0) + (DIAGRAM_KINDS.edge ? edgePending() : 0) + app.tilesPending() + app.iconsPending() + (app.dustReady() ? 0 : 1) +
      [...photoImgs.values()].filter(im => !im.complete).length +
      [...photoBox.querySelectorAll("img")].filter(im => !im.complete).length +
      [...photoBox.querySelectorAll("video"), ...layer.querySelectorAll("#narr-clips video")].filter(v => v.seeking || v.readyState < 2).length +
      (COVER && !coverImg.complete ? 1 : 0) + (specReady() ? 0 : 1) + tracesPending() + app.bgNoisePending() + (window.__laniakeaLoading ? 1 : 0),
    // the fractal background: { wanted, shown, failed, lost } (failed: "no WebGL2"; lost: GL contexts lost), for the renderer's log
    bgNoise: () => app.bgNoiseStatus(),
    liveStars: () => app.liveStarsStatus?.(),
    audio: base + take.audio,
  };
  if (RENDER) return;

  // ---------- live player ----------
  // every picture the scene names, fetched now: on a phone the camera can otherwise reach an
  // object before its picture has downloaded (the renderer waits for them, the live player can't)
  {
    const names = [];
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") { if (typeof v.obj === "string") names.push(v.obj); Object.values(v).forEach(walk); }
    };
    walk(SCENE.cues);
    app.prefetchIcons?.(names);
  }
  // One audio element for every take (app.audio): once a tap has started it,
  // mobile browsers let it play the next take without another tap.
  const audio = app.audio || new Audio();
  audio.muted = false;
  // Sound design (scripts/narration-sound.mjs): the voice with its bed, if the
  // take has one; the chip switches back to the bare voice, in place.
  const srcFor = () => audioBase + (take.mix && soundOn() ? take.mix : take.audio);
  audio.src = srcFor();
  audio.preload = "auto";
  // Then the whole file, played from memory: Safari streams long audio by byte
  // ranges, and a host that answers a range with the file from its start (the
  // preview's) made the voice jump back to the beginning about two minutes in,
  // while the picture carried on.
  const blobs = app.audioBlobs || (app.audioBlobs = new Map());
  const wholeFile = (url) => {
    if (!blobs.has(url)) blobs.set(url, fetch(url).then(r => r.ok ? r.blob() : null)
      .then(b => b ? URL.createObjectURL(b) : url).catch(() => url));
    return blobs.get(url);
  };
  const toWholeFile = () => {
    const url = srcFor();
    wholeFile(url).then(u => {
      if (u === url || srcFor() !== url || audio.src === u) return;
      const at = audio.currentTime, playing = !audio.paused;
      audio.src = u; audio.playbackRate = audio.defaultPlaybackRate;
      if (at > 0 || playing) audio.addEventListener("loadedmetadata", () => { audio.currentTime = at; if (playing) audio.play().catch(() => {}); }, { once: true });
    });
  };
  toWholeFile();
  // Speed: the pitch stays put (the browser time-stretches); every frame
  // follows audio.currentTime, so the camera and captions keep in step.
  // The buttons count from the pace it was spoken at: a take sped up to 1.2×
  // (scripts/narration-tempo.py) plays as-is at 1.2× and slows down at 1×.
  audio.preservesPitch = audio.mozPreservesPitch = audio.webkitPreservesPitch = true;
  const tempo = take.tempo || 1;
  const speedEl = document.getElementById("narr-speed");
  const setSpeed = (v, keep = true) => {
    speed = v; audio.defaultPlaybackRate = audio.playbackRate = v / tempo;
    if (keep) try { localStorage.setItem("narr-speed-v2", v); } catch {}
    speedEl.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.speed === v));
  };
  setSpeed(speed ?? (SPEEDS.includes(tempo) ? tempo : 1), false);
  speedEl.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("button[data-speed]");
    if (b) setSpeed(+b.dataset.speed);
  }, on);
  const ui = document.getElementById("narr-ui");
  const fill = document.getElementById("narr-bar-fill");
  const knob = document.getElementById("narr-knob");
  const bar = document.getElementById("narr-bar");
  const timeEl = document.getElementById("narr-time");
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const showTime = (t) => {
    const f = Math.min(1, t / duration) * 100;
    fill.style.width = f + "%"; knob.style.left = f + "%";
    timeEl.textContent = `${mmss(t)} / ${mmss(duration)}`;
    bar.setAttribute("aria-valuenow", Math.round(t));
  };
  bar.setAttribute("aria-valuemin", 0); bar.setAttribute("aria-valuemax", Math.round(duration));
  let raf = 0, countdown = 0;
  const loop = () => {
    renderAt(audio.currentTime);
    showTime(audio.currentTime);
    if (!audio.paused) raf = requestAnimationFrame(loop);
  };
  const hint = (text) => { ui.querySelector("span").textContent = text; };
  let playTry = 0;
  const play = () => {
    stopCountdown();
    ui.classList.add("hidden"); layer.classList.remove("paused");
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    // blocked (no tap yet on this page): back to the play button. Only for the latest
    // try, and only if nothing is playing: autoplay's attempt can fail after a tap has
    // already started the sound, which used to bring the controls back over the video
    const n = ++playTry;
    audio.play().catch(() => {
      if (n !== playTry || !audio.paused) return;
      ui.classList.remove("hidden"); layer.classList.add("paused"); hint("tap to play");
    });
  };
  // the sound actually started (it can lag behind play()): controls away, and the frame
  // loop running (its first frame may have seen the audio still paused and stopped)
  audio.addEventListener("playing", () => {
    ui.classList.add("hidden"); layer.classList.remove("paused");
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }, on);
  const pause = () => { audio.pause(); ui.classList.remove("hidden"); layer.classList.add("paused"); hint("paused · tap to resume"); window.__narr.settle(audio.currentTime); };
  layer.classList.add("paused");
  const seek = (t) => {
    t = Math.max(0, Math.min(duration - 0.05, t));
    audio.currentTime = t;
    renderAt(t); showTime(t);
    if (audio.paused) window.__narr.settle(t);
  };
  // Tap anywhere to play or pause. Taps are read from the pointer itself (a
  // short press that barely moves), not from "click": iOS Safari doesn't always
  // turn a tap on a plain full-screen area into a click (and may hold it back
  // waiting for a double-tap), which left the player deaf to taps once playing.
  const controls = "#narr-bar, #narr-next, #narr-chips, #narr-speed";
  let down = null, tappedAt = 0;
  layer.addEventListener("pointerdown", (e) => {
    down = e.target.closest(controls) || e.button > 0 ? null : { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  }, on);
  layer.addEventListener("pointerup", (e) => {
    const d = down; down = null;
    if (!d || d.id !== e.pointerId || e.target.closest(controls)) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 600) return;   // a drag or a long press
    tappedAt = performance.now();
    audio.paused ? play() : pause();
  }, on);
  layer.addEventListener("pointercancel", () => { down = null; }, on);
  layer.addEventListener("click", (e) => {     // keyboard activation of the play button (a pointer tap was handled above)
    if (e.target.closest(controls) || performance.now() - tappedAt < 800 || e.detail !== 0) return;
    audio.paused ? play() : pause();
  }, on);
  // the scrubber: press anywhere on the bar and drag; the scene follows the finger
  const at = (e) => { const r = bar.getBoundingClientRect(); return (e.clientX - r.left) / r.width * duration; };
  bar.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation();
    try { bar.setPointerCapture(e.pointerId); } catch {}
    layer.classList.add("scrubbing");
    seek(at(e));
  });
  bar.addEventListener("pointermove", (e) => { if (bar.hasPointerCapture(e.pointerId)) seek(at(e)); });
  const end = (e) => { if (bar.hasPointerCapture(e.pointerId)) bar.releasePointerCapture(e.pointerId); layer.classList.remove("scrubbing"); };
  bar.addEventListener("pointerup", end);
  bar.addEventListener("pointercancel", end);
  bar.addEventListener("click", (e) => e.stopPropagation());
  window.addEventListener("keydown", (e) => {
    if (e.key === " ") { e.preventDefault(); audio.paused ? play() : pause(); }
    else if (e.key === "[" || e.key === "]") {
      const i = SPEEDS.indexOf(speed) + (e.key === "]" ? 1 : -1);
      if (SPEEDS[i]) setSpeed(SPEEDS[i]);
    }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault(); e.stopImmediatePropagation();
      seek(audio.currentTime + (e.key === "ArrowRight" ? 5 : -5));
    }
  }, { capture: true, signal: ac.signal });
  showTime(0);

  // "Play next" on the end screen: the preview's grid order (window.__narrTakes),
  // or the shorts in name order on the dev server. With autoplay on, the end
  // screen counts down and the next short starts in place, on the same audio.
  // full screen (where the browser lets a page do it: not an iPhone), a 16:9 video turning the
  // phone sideways where it may (the author, 2026-10-31)
  const fullEl = document.getElementById("narr-full"), root = document.documentElement;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const fullLabel = () => { fullEl.textContent = isFull() ? "Exit full screen" : "Full screen"; };
  if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
    fullEl.hidden = false; fullLabel();
    document.addEventListener("fullscreenchange", fullLabel); document.addEventListener("webkitfullscreenchange", fullLabel);
    fullEl.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        if (isFull()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else {
          await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
          if (WIDE !== 1) await screen.orientation?.lock?.("landscape").catch(() => {});
        }
      } catch { /* refused: stays as it is */ }
    }, on);
  }
  const nextEl = document.getElementById("narr-next");
  const autoEl = document.getElementById("narr-auto");
  const order = window.__narrTakes ||
    Object.keys(SCENES).map(k => k.match(/([^/]+)\.js$/)[1]).filter(n => n.startsWith("short-")).sort().map(id => ({ id }));
  const next = order[order.findIndex(k => k.id === app.take) + 1];
  let nextTitle = next?.id;
  const goNext = () => { stopCountdown(); app.goto(next.id); };
  if (next) {
    (async () => {
      nextTitle = next.title || (SCENES[`./narration-scenes/${next.id}.js`] &&
        (await SCENES[`./narration-scenes/${next.id}.js`]()).default.title) || next.id;
      nextEl.textContent = `Play next: ${nextTitle}`;
    })();
    nextEl.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); goNext(); }, on);
  }
  const soundEl = document.getElementById("narr-sound");
  const showSound = () => {
    soundEl.textContent = `Sound design ${soundOn() ? "on" : "off"}`;
    soundEl.setAttribute("aria-pressed", soundOn());
  };
  if (take.mix) { soundEl.hidden = false; showSound(); }
  soundEl.addEventListener("click", (e) => {
    e.stopPropagation();
    setSoundOn(!soundOn()); showSound();
    const at = audio.currentTime, playing = !audio.paused;
    audio.src = srcFor(); audio.playbackRate = audio.defaultPlaybackRate;
    audio.addEventListener("loadedmetadata", () => { audio.currentTime = at; if (playing) audio.play().catch(() => {}); }, { once: true });
    toWholeFile();
  }, on);
  const showAuto = () => {
    autoEl.textContent = `Autoplay ${autoplayOn() ? "on" : "off"}`;
    autoEl.setAttribute("aria-pressed", autoplayOn());
  };
  if (app.playAll) setAutoplay(true);   // "Play all" on the grid
  showAuto();
  autoEl.addEventListener("click", (e) => {
    e.stopPropagation();
    setAutoplay(!autoplayOn()); showAuto();
    if (!autoplayOn() && countdown) { stopCountdown(); hint("the end · tap to replay"); }
  }, on);
  function stopCountdown() { clearInterval(countdown); countdown = 0; }
  audio.addEventListener("ended", () => {
    ui.classList.remove("hidden"); layer.classList.add("paused");
    hint("the end · tap to replay");
    renderAt(duration); showTime(duration);     // the credits card stays up behind the end screen
    if (!next) return;
    nextEl.hidden = false;
    if (!autoplayOn()) return;
    let n = 5;
    const tick = () => n ? hint(`${nextTitle} in ${n--}… · tap to replay`) : goNext();
    tick();
    countdown = setInterval(tick, 1000);
  }, on);
  audio.addEventListener("play", () => { nextEl.hidden = true; }, on);

  current = {
    destroy() {
      stopCountdown(); cancelAnimationFrame(raf); ac.abort();
      audio.pause(); layer.remove(); app.onRedraw(null);
    },
  };
  // Autoplay: start on load (the browser may still want a tap first)
  if (app.autoplay ?? autoplayOn()) play();
}

// Playback speeds; the choice is remembered per browser, &speed= overrides it
const SPEEDS = [1, 1.1, 1.2, 1.3, 1.4, 1.5];
let speed = (() => {   // null: the take's own tempo
  let v = +new URLSearchParams(location.search).get("speed");
  if (!SPEEDS.includes(v)) try { v = +localStorage.getItem("narr-speed-v2"); } catch {}
  return SPEEDS.includes(v) ? v : null;
})();

// The autoplay switch, remembered per browser; &autoplay=0 turns it off
let autoplayPref = null;
function autoplayOn() {
  if (autoplayPref == null) {
    try { autoplayPref = localStorage.getItem("narr-autoplay") !== "0"; } catch { autoplayPref = true; }
    if (params?.get("autoplay") === "0") autoplayPref = false;
  }
  return autoplayPref;
}
let soundPref = null;
function soundOn() {
  if (soundPref == null) try { soundPref = localStorage.getItem("narr-sound") !== "0"; } catch { soundPref = true; }
  return soundPref;
}
function setSoundOn(v) {
  soundPref = v;
  try { localStorage.setItem("narr-sound", v ? "1" : "0"); } catch {}
}
function setAutoplay(v) {
  autoplayPref = v;
  try { localStorage.setItem("narr-autoplay", v ? "1" : "0"); } catch {}
}

// End credits: every video, short or long, closes on this card for a few seconds.
// (`creditsSide` in the scene: at the right, over the picture, which stays: room for YouTube's end screen beside them)
const creditsHTML = (track) => `<div id="narr-credits" class="${window.__narrCreditsSide ? "nc-side" : ""}" aria-hidden="true"><div class="nc-in">
  <div class="nc-title">The Triangle<br>of Everything</div>
  <dl>
    <dt>Design and narration</dt><dd>Alex Van de Sande</dd>
    <dt>Inspired by the paper</dt><dd>“All objects and some questions”<span>Charles H. Lineweaver and Vihan M. Patel · Am. J. Phys. 2023</span></dd>
    <dt>Music</dt><dd>${track ? `${[].concat(track).map(t => `“${t}”`).join(", ").replace(/, ([^,]*)$/, " and $1")} by ` : ""}Kevin&nbsp;MacLeod<span>incompetech.com · CC BY 4.0</span></dd>
  </dl>
  <div class="nc-url"><span>More at</span>triangleofeverything.com</div>
</div></div>`;

const NARR_CSS = `
#narr-layer { position: fixed; inset: 0; z-index: 10001; pointer-events: auto; overflow: hidden;
  cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
  width: var(--app-w, 100vw); height: var(--app-h, 100vh); }
body.narrating #search-btn, body.narrating #search-box, body.narrating #settings-btn,
body.narrating #axes-toggle, body.narrating #minimap, body.narrating #scale-bar,
body.narrating .keyhint, body.narrating #key-hint, body.narrating #click-targets { display: none !important; }
/* a 16:9 long cut on a desktop-sized stage: the narration's own rulers, not the map's axis frames */
body.narrating g.axis-l, body.narrating g.axis-r, body.narrating g.axis-t, body.narrating g.axis-b,
body.narrating .minimap-group, body.narrating #keyhint, body.narrating #readout { display: none !important; }
#narr-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
#narr-svg text { font-family: Inter, system-ui, sans-serif; paint-order: stroke; stroke: rgba(0,0,0,0.85); stroke-width: 3px; stroke-linejoin: round; }
.narr-tag { font-size: calc(11.5px * var(--narr-text, 1)); font-weight: 700; letter-spacing: 0.08em; }
#narr-svg text.narr-sketch-num { font-size: calc(15px * var(--narr-text, 1)); font-weight: 700; fill: #fff; letter-spacing: 0.03em; }
#narr-svg text.narr-sketch-sub { font-size: calc(11.5px * var(--narr-text, 1)); font-weight: 600; fill: rgba(235,238,255,0.8); letter-spacing: 0.05em; }
#narr-svg text.narr-guide { font-size: calc(11px * var(--narr-text, 1)); font-weight: 600; fill: #e8ecff; letter-spacing: 0.03em; }
.narr-cand { font-size: calc(15px * var(--narr-text, 1)); }
.narr-hub { font-size: 30px; letter-spacing: 0.06em; }
body.narr-no-text #chart text { visibility: hidden; }
/* the chart's temperature arrows and band lines go with their names (they were left behind as orphan dotted lines while
   a callout faded the text: the author, 2026-12-02), and a scene's chartTemps: false hides them all */
body.narr-no-text #chart g.energy-bands :is(line, path) { visibility: hidden; }
body.narr-label-focus #chart g.energy-bands :is(line, path) { opacity: calc(1 - var(--narr-label-fade, 1)) !important; }
body.narr-no-bands #chart g.energy-bands { display: none; }
body.narr-turn #chart text { display: none !important; }
body.narr-reveal #chart :is(g.chart-content, g.chart-labels, g.picture-layer, g.chart-axes, rect.chart-border) { opacity: var(--narr-reveal, 1); }
body.narr-reveal #chart text:not(.reg-label) { opacity: var(--narr-reveal-text, 1); }   /* (the edges' big names keep their own faintness) */
body.narr-open #chart :is(g.chart-content, g.chart-labels, g.picture-layer) { opacity: var(--narr-open, 1); }
body.narr-open #chart :is(g.chart-axes, g.mobile-rulers, rect.chart-border) { opacity: var(--narr-reveal, 0); }
body.narr-open.narr-turn #chart text.obj-label { display: block !important; opacity: 1; transform-box: fill-box; transform-origin: 50% 50%; translate: var(--narr-push, 0px) calc(var(--narr-push, 0px) * -1); rotate: var(--narr-deg, 0deg); scale: var(--narr-unscale, 1); }
body.narr-open.narr-turn.narr-stage-wide #chart text.obj-label[display="none"] { display: none !important; }
body.narr-open.narr-turn.narr-stage-wide #chart text.obj-cluster-label { display: none !important; }
/* a wide frame's chart on its side (long video 4): each name upright right under its own dot */
body.narr-open.narr-turn.narr-stage-wide #chart text.obj-label { translate: calc(-50% + var(--narr-push, 0px) - 6px) calc(var(--narr-push, 0px) + 2px); }
body.narr-open.narr-turn.narr-stage-wide #chart text.obj-label[text-anchor="end"] { translate: calc(50% + var(--narr-push, 0px) + 6px) calc(var(--narr-push, 0px) + 2px); }
body.narr-bare #chart :is(g.chart-content, g.chart-labels, g.picture-layer, g.chart-axes, g.mobile-rulers, rect.chart-border, canvas.star-overlay, canvas.hopf-overlay, canvas.laniakea-overlay) { display: none !important; }
.narr-bgrid { stroke: #fff; stroke-width: 1; }
/* a cue's focus: every other object fades (pictures, dots, shadows, names, catalogue dust) */
body.narr-obj-focus #chart :is(g.icon-g, g.obj-g, g.icon-shadow, text.obj-label):not(.narr-keep),
body.narr-obj-focus #chart :is(.dust-layer, g.dust-picture, .dust-shadows, .dust-named, .dust-name) {
  opacity: calc(1 - var(--narr-obj-fade, 0)) !important; }
/* a callout on screen: every other chart label fades (axis text and the highlighted objects' own stay) */
body.narr-label-focus #chart text:not(.obj-label-related):not(.dust-name):not(.axis-label):not(.axis-title):not(.axis-subtitle):not(.axis-unit-link) {
  /* multiplies with each label's own opacity, so faint ones never brighten mid-fade */
  fill-opacity: calc(1 - var(--narr-label-fade, 1)) !important; stroke-opacity: calc(1 - var(--narr-label-fade, 1)) !important; }
#narr-svg text.narr-note { font-size: calc(12.5px * var(--narr-text, 1)); font-weight: 500; letter-spacing: 0.04em; fill: rgba(235,238,255,0.9); stroke-width: 3px; }
#narr-svg text.narr-title { font-family: "Barlow Condensed", "Arial Narrow", sans-serif !important; font-size: 42px; font-weight: 700;
  letter-spacing: 0.04em; fill: #ffd54f; stroke: rgba(0,0,0,0.9); stroke-width: 6px; }
#narr-svg .narr-score text { font-family: "Barlow Condensed", "DIN Condensed", "Arial Narrow", sans-serif !important; font-weight: 700;
  stroke: #000; stroke-width: 6px; paint-order: stroke fill; stroke-linejoin: round; }
#narr-svg .narr-score text.narr-score-name { fill: #fff; letter-spacing: 0.06em; stroke-width: 5px; }
#narr-svg .narr-score text.narr-score-n { fill: #ffe9a3; stroke-width: 8px; }
#narr-svg .narr-score text.narr-score-x { fill: rgba(255,255,255,0.85); }
.narr-linelabel { font-size: calc(11px * var(--narr-text, 1)); font-weight: 700; letter-spacing: 0.18em; }
.narr-axislabel { font-family: "Barlow Condensed", Inter, sans-serif !important; font-size: calc(22px * var(--narr-axis-text, 1)); font-weight: 700; letter-spacing: 0.12em; }
.narr-sidelabel { font-size: calc(15px * var(--narr-text, 1)); font-weight: 800; letter-spacing: 0.22em; }
.narr-sidenote { font-size: calc(12px * var(--narr-text, 1)); font-weight: 600; letter-spacing: 0.04em; }
.narr-axis { stroke: rgba(255,255,255,0.45); stroke-width: 1; }
.narr-tick { stroke: rgba(255,255,255,0.9); stroke-width: 1.2; }
.narr-unit { fill: rgba(255,255,255,0.92); font-size: calc(9.5px * var(--narr-axis-text, 1)); font-weight: 600; }
.narr-unit-minor { fill: rgba(255,255,255,0.6); font-size: calc(8.5px * var(--narr-axis-text, 1)); font-weight: 500; }
.narr-tlabel { fill: #ffe9a8; font-size: calc(13px * var(--narr-axis-text, 1)); font-weight: 700; paint-order: stroke; stroke: rgba(0,0,0,0.7); stroke-width: 3px; }
.narr-tuner-panel { fill: rgba(6, 8, 18, 0.55); stroke: rgba(255, 255, 255, 0.18); stroke-width: 1; }
.narr-tuner-scale { stroke: rgba(255, 255, 255, 0.55); stroke-width: 2; }
.narr-tuner-tick { stroke: rgba(255, 255, 255, 0.45); stroke-width: 1; }
.narr-tuner-band { stroke: #ffd54f; stroke-width: 2; }
.narr-tuner-name { fill: rgba(255, 255, 255, 0.55); font-size: calc(11px * var(--narr-axis-text, 1)); font-weight: 600; paint-order: stroke; stroke: rgba(0,0,0,0.7); stroke-width: 3px; }
.narr-tuner-name.on { fill: #ffd54f; font-weight: 800; }
.narr-tuner-needle { stroke: #fff6d0; stroke-width: 2; }
.narr-tuner-num { fill: rgba(255, 255, 255, 0.62); font-size: calc(9.5px * var(--narr-axis-text, 1)); font-weight: 600; paint-order: stroke; stroke: rgba(0,0,0,0.7); stroke-width: 2.5px; }
.narr-tuner-chan { font-size: calc(9.5px * var(--narr-axis-text, 1)); font-weight: 600; paint-order: stroke; stroke: rgba(0,0,0,0.7); stroke-width: 2.5px; }
.narr-tuner-glow { stroke: #ffd54f; stroke-width: 9; opacity: 0.35; filter: url(#narr-soft); }
.narr-tnote { fill: rgba(255,255,255,0.8); font-size: calc(11px * var(--narr-axis-text, 1)); font-weight: 600; paint-order: stroke; stroke: rgba(0,0,0,0.75); stroke-width: 3px; }
.narr-teq { fill: #ffd54f; font-size: calc(13px * var(--narr-axis-text, 1)); font-weight: 700; font-style: italic; paint-order: stroke; stroke: rgba(0,0,0,0.75); stroke-width: 3px; }
.narr-dial-big { fill: #ffd54f; font-size: calc(13px * var(--narr-axis-text, 1)); font-weight: 800; font-variant-numeric: tabular-nums; }
.narr-dial-sm { fill: #fff; font-size: calc(10px * var(--narr-axis-text, 1)); font-weight: 700; font-variant-numeric: tabular-nums; }
.narr-dial-xs { fill: rgba(255,255,255,0.7); font-size: calc(8.5px * var(--narr-axis-text, 1)); font-weight: 600; font-variant-numeric: tabular-nums; }
.narr-axbig { fill: #fff; font-size: calc(21px * var(--narr-axis-text, 1)); font-weight: 800; letter-spacing: 0.18em; paint-order: stroke; stroke: rgba(0,0,0,0.85); stroke-width: 5px; }
.narr-axname { fill: rgba(255,255,255,0.6); font-size: calc(9px * var(--narr-axis-text, 1)); font-weight: 800; letter-spacing: 0.2em; }
@font-face { font-family: "Barlow Condensed"; font-weight: 700; font-display: block;
  src: url("${import.meta.env.BASE_URL}fonts/barlow-condensed-700-latin.woff2") format("woff2"); }
#narr-caption { position: absolute; left: 6%; right: 6%; bottom: 8.5%; text-align: center; pointer-events: none;
  font: 700 38px/1.02 "Barlow Condensed", "DIN Condensed", "Arial Narrow", sans-serif; text-transform: uppercase;
  letter-spacing: 0.01em; color: #fff;
  -webkit-text-stroke: 6px #000; paint-order: stroke fill; }
#narr-caption span { color: #fff; }
#narr-cover { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
#narr-layer .narr-spec-line { stroke: #fff; stroke-width: 2; opacity: 0.6; }
#narr-layer .narr-spec-seen { stroke-width: 5; stroke-linecap: butt; }
#narr-layer .narr-spec-ch { stroke-width: 16; stroke-linecap: round; opacity: 0.5; mix-blend-mode: screen; }
#narr-layer .narr-spec-dot { stroke: #000; stroke-width: 1; }
#narr-layer .narr-spec-halo { opacity: 0.35; filter: blur(6px); mix-blend-mode: screen; }
#narr-layer .narr-spec-ph { fill: #fff; }
#narr-layer .narr-spec-name { fill: #fff; font: 600 15px "IBM Plex Sans", "Helvetica Neue", sans-serif; paint-order: stroke; stroke: #000; stroke-width: 3px; }
#narr-zoom { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #000; pointer-events: none; visibility: hidden; opacity: 0; }
#narr-spectrum { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #000; pointer-events: none; visibility: hidden; opacity: 0; }
#narr-cover img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; }
#narr-photo { position: absolute; inset: 0; background: #000; overflow: hidden; visibility: hidden; pointer-events: none; }
#narr-photo .np-imgs { position: absolute; inset: 0; will-change: transform; }
#narr-photo figure { position: absolute; inset: 0; margin: 0; }
#narr-clips { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
#narr-balls { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
#narr-diagram { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
#narr-clips .narr-clip { position: absolute; }
#narr-clips .narr-clip-src { position: absolute; width: 2px; height: 2px; opacity: 0; }
#narr-photo img, #narr-photo video { width: 100%; height: 100%; display: block; object-fit: contain; }
#narr-photo .np-stack { display: flex; flex-direction: column; justify-content: center; gap: 2%; padding: 15% 8% 30%; box-sizing: border-box; }
#narr-photo .np-stack figure { position: relative; flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; align-items: center; }
#narr-photo .np-stack img { flex: 1 1 0; min-height: 0; }
#narr-photo .np-row { flex-direction: row; align-items: center; gap: 3%; padding: 30% 3% 38%; }
#narr-photo .np-row figure { min-width: 0; height: 100%; justify-content: center; }
#narr-photo .np-row img, #narr-photo .np-row video { flex: 0 1 auto; width: 100%; height: auto; aspect-ratio: 1; }
#narr-layer.narr-wide #narr-photo .np-row { padding: 6% 26% 13%; }   /* 16:9: clear of the bottom of the screen, and of the captions */
#narr-photo .np-row figcaption { margin-top: 10px; text-align: center; line-height: 1.25; }
#narr-photo figcaption small { display: block; font-size: 14px; letter-spacing: 0.06em; color: rgba(255,255,255,0.8); }
#narr-photo figcaption { margin-top: 4px; font: 700 17px/1 "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing: 0.12em;
  text-transform: uppercase; color: #ffd54f; }
#narr-photo .np-cap { position: absolute; left: 6%; right: 6%; top: 6.5%; text-align: center;
  font: 600 15px/1.25 Inter, system-ui, sans-serif; letter-spacing: 0.02em; color: rgba(255,255,255,0.88);
  text-shadow: 0 1px 6px rgba(0,0,0,0.9), 0 0 2px #000; }
#narr-photo .np-cap b { display: block; margin-bottom: 3px; font: 700 26px/1 "Barlow Condensed", "Arial Narrow", sans-serif;
  letter-spacing: 0.06em; text-transform: uppercase; color: #ffd54f; }
/* in the player, the captions sit above the lifted scrubber */
#narr-layer.live #narr-caption { bottom: max(8.5%, calc(env(safe-area-inset-bottom, 0px) + 92px)); }
#narr-credits { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; visibility: hidden; opacity: 0;
  background: radial-gradient(ellipse at 50% 40%, rgba(16, 14, 52, 0.9), rgba(4, 4, 16, 0.97)); color: #eef0ff; pointer-events: none;
  font-family: Inter, system-ui, sans-serif; text-align: center; }
#narr-credits .nc-in { width: min(84%, 560px); container-type: inline-size; }
#narr-layer.narr-wide .nc-title { display: none; }
#narr-credits.nc-side { justify-content: flex-end; background: linear-gradient(90deg, rgba(4,4,16,0) 38%, rgba(4,4,16,0.82) 56%); }
#narr-credits.nc-side .nc-in { width: 46%; margin-right: 4%; text-align: left; }   /* the text starts at the middle of the screen */
#narr-layer.narr-wide #narr-caption { bottom: 14%; }   /* 16:9: above the raised size ruler */   /* 16:9: no room for the title above the credits */
.nc-title { font: 700 13.5cqi/0.92 "Barlow Condensed", "Arial Narrow", sans-serif; text-transform: uppercase; letter-spacing: 0.01em; margin-bottom: 7cqi; }
#narr-credits dl { margin: 0; }
#narr-credits dt { font: 700 3.6cqi/1 "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing: 0.16em; text-transform: uppercase; color: #ffd54f; margin-top: 4.6cqi; }
#narr-credits dd { margin: 1.4cqi 0 0; font-size: 5cqi; font-weight: 600; line-height: 1.2; }
#narr-credits dd span { display: block; margin-top: 0.8cqi; font-size: 3.4cqi; font-weight: 400; color: #a3a8d6; }
.nc-url { margin-top: 6cqi; font: 700 7cqi/1 "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing: 0.02em; color: #ffd54f; }
.nc-url span { display: block; margin-bottom: 1.2cqi; font: 500 3.2cqi/1 Inter, system-ui, sans-serif; letter-spacing: 0.04em; color: #a3a8d6; }
#narr-credits.nc-side dt { font-size: 4.3cqi; } #narr-credits.nc-side dd { font-size: 6.2cqi; } #narr-credits.nc-side dd span { font-size: 4.3cqi; line-height: 1.3; text-wrap: balance; }
#narr-credits.nc-side .nc-url { font-size: 9cqi; } #narr-credits.nc-side .nc-url span { font-size: 4.2cqi; }
#narr-caption span.now { color: #ffd54f; }
#narr-ui { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 18px; background: rgba(0,0,0,0.35); color: #fff; font-family: Inter, system-ui, sans-serif; }
#narr-ui.hidden { display: none; }
#narr-play { width: 84px; height: 84px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.8);
  background: rgba(255,255,255,0.12); color: #fff; font-size: 34px; padding-left: 8px; cursor: pointer; }
#narr-title { text-align: center; font-weight: 800; letter-spacing: 0.06em; font-size: 17px; }
#narr-title span { display: block; font-weight: 500; letter-spacing: 0.02em; font-size: 13px; opacity: 0.75; margin-top: 6px; }
#narr-next { font: 700 20px/1 "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing: 0.08em; text-transform: uppercase;
  color: #0b0c20; background: #ffd54f; border-radius: 999px; padding: 11px 18px 10px; text-decoration: none; margin-top: 4px; }
#narr-next::after { content: " ›"; }
#narr-next[hidden] { display: none; }
#narr-speed { display: flex; gap: 4px; padding: 3px; border-radius: 999px; background: rgba(0,0,0,0.4);
  border: 1px solid rgba(255,255,255,0.2); }
#narr-speed button { font: 600 13px/1 Inter, system-ui, sans-serif; font-variant-numeric: tabular-nums; color: #fff;
  background: none; border: 0; border-radius: 999px; padding: 8px 9px; min-width: 40px; cursor: pointer; }
#narr-speed button[aria-pressed="true"] { background: #ffd54f; color: #0b0c20; }
#narr-speed button:focus-visible { outline: 2px solid #ffd54f; outline-offset: 1px; }
#narr-chips { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
#narr-chips [hidden] { display: none; }
.narr-chip { font: 600 12px/1 Inter, system-ui, sans-serif; letter-spacing: 0.04em; color: #fff; cursor: pointer;
  background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.35); border-radius: 999px; padding: 7px 12px; }
.narr-chip[aria-pressed="true"] { border-color: #ffd54f; color: #ffd54f; }
/* the scrubber: a hairline while playing, a full track with a knob and the time
   when paused, hovered or dragged; the hit area is 44 px tall for fingers */
/* Lifted clear of the bottom edge, where phones put the home bar and the
   app-switch swipe, and inset from the side edges (back/forward swipes). */
#narr-bar { position: absolute; left: 10px; right: 10px; bottom: calc(env(safe-area-inset-bottom, 0px) + 38px); height: 44px;
  cursor: pointer; touch-action: none; }
#narr-track { position: absolute; left: 14px; right: 14px; bottom: 16px; height: 3px; border-radius: 2px;
  background: rgba(255,255,255,0.18); transition: height 0.15s, left 0.15s, right 0.15s, bottom 0.15s; }
#narr-bar-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 2px; background: #ffd54f; }
#narr-knob { position: absolute; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%;
  background: #ffd54f; box-shadow: 0 0 0 3px rgba(0,0,0,0.35); opacity: 0; transition: opacity 0.15s; }
#narr-time { position: absolute; right: 14px; bottom: 28px; font: 600 12px/1 Inter, system-ui, sans-serif;
  font-variant-numeric: tabular-nums; color: #fff; text-shadow: 0 1px 3px #000; opacity: 0; transition: opacity 0.15s; pointer-events: none; }
#narr-layer:not(.paused):not(.scrubbing) #narr-track { opacity: 0.55; }
#narr-layer.paused #narr-track, #narr-layer.scrubbing #narr-track, #narr-bar:hover #narr-track { height: 5px; }
#narr-layer.paused #narr-knob, #narr-layer.scrubbing #narr-knob, #narr-bar:hover #narr-knob,
#narr-layer.paused #narr-time, #narr-layer.scrubbing #narr-time, #narr-bar:hover #narr-time { opacity: 1; }
`;
