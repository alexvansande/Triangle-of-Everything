// =============================================================
// Scene: short-06b-atoms — Tiny Worlds, Short 2, the periodic table (recorded 2026-11-30; video/sources/2026-11-30/
// NOTES.md). The map, then down to the atoms: hydrogen, helium, lithium, the sawtooth that is the periodic table, what
// the colours say, where heavy elements are made, palladium, the lanthanides, oganesson, an island of stability, and
// the neutron star way up the chart as the heaviest "element". The shots are short-06-tiny-world's, re-anchored to
// this take's words; the colours, the island and the neutron star are new.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

import B from "./short-06-tiny-world.js";

const has = (c, at) => [].concat(c.at).includes(at);
const cue = (at) => B.cues.find(c => has(c, at));
const C = (r, m, span) => ({ r, m, span, glide: true });
const FULL = { r: -2.2, m: -4.8, span: 74 };
const few = (names, label, delay = 0.15) => names.map((obj, i) => ({ obj, label: i === names.length - 1 ? label : false, delay: i * delay }));
import ELS from "../narration-elements.json" with { type: "json" };
// element symbols from z0 to z1 (radio false: only the stable ones)
const syms = (z0, z1, radio = true) => ELS.filter(e => e.z >= z0 && e.z <= z1 && (radio || !e.glow)).map(e => e.sym);
const WATER = { line: "water" };
// along the water line (m = 3r + 0.62), the atoms a little above it: the line stays put on screen
// a neutron star's picture on its dot: PSR J0740+6620 (0) or PSR J0030+0451 (1)
const NS_AT = [[6.1, 33.62], [6.1, 33.45]];
const NS = (i, delay = 0, label = false, instant = false, size = 64) => ({ pic: "neutron-star", at: NS_AT[i], size, label, delay, instant });
const TRACK = (r, span = 2.4) => ({ r, m: +(3 * r + 1.4).toFixed(2), span });

// the horizontal frame (the long video): closer shots, the circles there being half the size (`wideZoom`), and up the
// periods the camera climbs towards the heavy elements and closes in on them, instead of backing off to hold them all
// ("we are zooming out when we should be zooming in towards the heaviest elements so they have more space": the author,
// 2026-12-18)
const TIGHT = { "here we have the atoms": 0.72, "you get helium": 0.72, "actually smaller": 0.72, "you get lithium": 0.72, "start a new shell": 0.72,
  "atoms do stand out": 0.6, "is palladium": 0.7, "the lanthanides": 0.7, "every element is radioactive": 0.75 };
const CLIMB = { "keeps happening": { r: -8.0, m: -22.74, span: 1.9, glide: true }, "periodic intervals": { r: -7.95, m: -21.56, span: 1.15, glide: true },
  "atoms do stand out": { r: -7.95, m: -21.62, span: 1.3 }, "is palladium": { r: -7.92, m: -21.73, span: 0.9, glide: true },
  "the lanthanides": { r: -7.9, m: -21.66, span: 0.9, glide: true }, "every element is radioactive": { r: -7.88, m: -21.42, span: 0.7, glide: true } };

export default {
  ...B,
  title: "Tiny Worlds, part 2",
  blurb: "Atoms on the chart draw the periodic table themselves, and where the heavy ones come from.",
  start: { r: -2.2, m: -4.8, span: 84 },
  // the YouTube thumbnail (scripts/narration-poster.mjs; 2026-12-01): the atoms on the chart, each period's
  // sawtooth drawn through them, in the narration's words
  poster: { at: 3, cues: [{ t: 0, cam: { r: -8.1, m: -22.45, span: 2.2 }, dur: 0.1, drift: 0, labels: false, elements: "rows", elementsDur: 0.01, hl: [
    { text: "WHERE THE\nPERIODIC TABLE\nCOMES FROM", at: [-8.1, -20.92], size: 34, color: "#ffd54f", instant: true },
    { text: "bigger and smaller,\nover and over", at: [-7.84, -23.62], size: 20, color: "#a2fff0", instant: true },
  ] }] },
  cues: [
    // the map, whole, then down to the atoms' corner
    { at: "this is a map", cam: FULL, dur: 6, drift: 0.02, hl: [{ line: "triangle", delay: 1.2 }] },
    { at: "down here", cam: C(-8.0, -22.6, 6), hl: [] },
    { at: "here we have the atoms", cam: C(-8.1, -23.0, 2.2), elements: "chart", hl: [{ el: ["H", "C", "Fe", "Au", "U"], label: "atoms", labelAt: "U" }] },
    cue("here's hydrogen"),
    // the nucleus's label above its dot, and the frame a little further left: it ran off the left edge (the author,
    // 2026-12-01)
    { ...cue("for any atom the mass"), cam: { ...cue("for any atom the mass").cam, r: -11.3 },
      hl: cue("for any atom the mass").hl.map(h => h.obj === "Proton" ? { ...h, place: "above" } : h.obj === "Hydrogen" ? { ...h, place: "left" } : h) },
    cue("but the size comes"),
    cue("cloud of electrons"),
    cue("you get helium"),
    cue("actually smaller"),
    cue("you get lithium"),
    cue("start a new shell"),
    cue("keeps happening"),
    { ...cue("regular intervals"), at: "periodic intervals" },
    // the circles draw each period's sawtooth, then turn into the long table upside down, which flips over
    // into the classroom one as the voice says so (the author, 2026-11-30)
    { at: "periods of the periodic", elements: "rows", clear: true },
    { at: "this is the poster", elements: "long", hl: [] },
    { at: "upside down", offset: -0.4, elements: "table" },
    // what the colours say, on the table: blue and green fuse, browns and dark reds split, the glowing ones
    // decay, grey iron in the middle
    { at: "blue and green", hl: [{ el: syms(1, 25), dim: true, ring: false, label: "fusing gives energy", labelAt: "Ne" }] },
    { at: "brown and red", hl: [{ el: syms(44, 83, false), dim: true, ring: false, label: "splitting gives energy", labelAt: "Ag" }] },
    { at: "glowing ones are radioactive", hl: [{ el: "radioactive", dim: true, ring: false, label: "radioactive", labelAt: "Rn" }] },
    { at: "grey middle", hl: [{ el: ["Fe"], label: "iron: holds on tightest" }] },
    { at: "fusing towards it", hl: [{ el: ["Fe"], arrows: [["He", "Fe"], ["U", "Fe"]] }] },
    // back onto the chart, then along the water line, kept in place like a rail, up to the stars
    { at: "elements up to iron", cam: TRACK(-8.0), dur: 2.4, drift: 0, elements: "chart", hl: [WATER, { el: ["Fe"], label: "iron" }] },
    { at: "cores of stars", offset: 0, cam: { ...TRACK(10.8), whip: true, overshoot: 0.12 }, dur: 3.2,
      hl: [WATER, { line: "mainsequence", delay: 2.6 }, { obj: "Sun", label: "stars forge them", delay: 2.9 }] },
    // which stars burn what (the author, 2026-11-30): a step back along the rail so the red dwarfs and R136a1 are both in
    // frame; small stars only ever burn hydrogen, Sun-like ones go on to helium, the biggest all the way to iron
    { at: "biggest star burns helium", cam: TRACK(10.8, 4.0), dur: 2.4, drift: 0,
      hl: [WATER, { line: "mainsequence" }, { obj: "Red Dwarf", label: "small stars: hydrogen only", place: "right", delay: 0.3 },
        { obj: "Sun", label: "sun-like: then helium", delay: 0.9 }] },
    { at: "all the way up to iron", hl: [WATER, { line: "mainsequence" }, { obj: "Red Dwarf", label: "small stars: hydrogen only", place: "right" },
      { obj: "Sun", label: "sun-like: then helium" }, { obj: "R136a1", label: "the biggest: on to iron", place: "left" }] },
    { at: "flood of neutrons", cam: C(11.9, 33.7, 4.2), hl: [{ line: "mainsequence" }, { obj: "Red Giant", label: "old giants: slowly", place: "left", delay: 1.2 }] },
    // the neutron stars as pictures (their dots have none; the author, 2026-11-30: "neutron stars are not showing their image")
    { at: "neutron stars colliding", cam: C(6.15, 33.5, 1.8), hl: [NS(0, 1.0), NS(1, 1.2, "neutron stars")] },
    { at: "nuclear power plant", hl: [NS(0, 0, false, true), NS(1, 0, "where uranium was made", true)] },
    // and back down to the table
    { at: "atoms do stand out", cam: { r: -8.0, m: -21.75, span: 1.4 }, dur: 3.4, elements: "rows", clear: true },
    // from palladium on, one slow zoom into the heavy rows: the light ones leave at the bottom, the heavy ones spread
    // apart (the author, 2026-11-30: "zoom in more, we don't need to see the bottom … keep smoothly zooming in")
    { ...cue("palladium jumps over"), at: "is palladium", cam: { r: -7.95, m: -21.5, span: 0.85 }, dur: 2.2,
      hl: cue("palladium jumps over").hl.map(h => h.obj === "Palladium" ? { ...h, place: "right" } : h) },
    { ...cue("almost as compact"), hl: cue("almost as compact").hl.map(h => h.obj === "Palladium" ? { ...h, place: "right" } : h) },
    { ...cue("the lanthanides"), cam: C(-7.88, -21.47, 0.76) },
    { ...cue("every element is radioactive"), cam: C(-7.82, -21.43, 0.7) },
    // the second half re-recorded (2026-12-01): "this here is the heaviest element we've ever made. Oganesson."
    // and on in, into the heaviest ones, so they come apart (the author, 2026-12-01: "keep on zooming in … it's all
    // clubbed together")
    { ...cue("this is oganesson"), at: "this here is the heaviest", cam: C(-7.89, -21.33, 0.38) },
    { ...cue("a few atoms at a time"), at: "oganesson", cam: C(-7.91, -21.32, 0.27) },
    { at: "fraction of a second", cam: C(-7.915, -21.315, 0.21), hl: [{ obj: "Oganesson", label: "gone in under a millisecond" }] },
    { at: "island of stability", cam: C(-7.92, -21.29, 0.13), hl: [{ obj: "Oganesson", label: false },
      { text: "island of\nstability?", at: [-7.905, -21.245], size: 22, color: "#ffd54f", delay: 0.3 }] },
    // a long climb up the chart, from the atoms to the neutron stars
    { at: "we do know that", elements: false, cam: { r: 0, m: 6, span: 40 }, dur: 5, clear: true, hl: [] },
    { at: "way up here", cam: { obj: "PSR J0740+6620", span: 6 }, dur: 2.5, hl: [{ obj: "PSR J0740+6620", label: false }, { ...NS(0, 1.2, false, false, 84), chain: "ns-end" }] },
    { at: "neutron star", hl: [{ obj: "PSR J0740+6620", label: false }, { ...NS(0, 0, "a neutron star", false, 84), chain: "ns-end" }] },
  // (on the horizontal frame the atoms' shots come closer: the author, 2026-12-18, "zoom in more, we have space")
  ].map(c => !c.cam || typeof c.at !== "string" ? c : CLIMB[c.at.toLowerCase()] ? { ...c, camWide: CLIMB[c.at.toLowerCase()] }
    : TIGHT[c.at.toLowerCase()] ? { ...c, wideZoom: TIGHT[c.at.toLowerCase()] } : c),
};
