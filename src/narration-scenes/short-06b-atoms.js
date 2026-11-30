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
import ELS from "../narration-elements.json";
// element symbols from z0 to z1 (radio false: only the stable ones)
const syms = (z0, z1, radio = true) => ELS.filter(e => e.z >= z0 && e.z <= z1 && (radio || !e.glow)).map(e => e.sym);
const WATER = { line: "water" };
// along the water line (m = 3r + 0.62), the atoms a little above it: the line stays put on screen
const TRACK = (r, span = 2.4) => ({ r, m: +(3 * r + 1.4).toFixed(2), span });

export default {
  ...B,
  title: "Tiny Worlds, part 2",
  blurb: "Atoms on the chart draw the periodic table themselves, and where the heavy ones come from.",
  start: { r: -2.2, m: -4.8, span: 84 },
  cues: [
    // the map, whole, then down to the atoms' corner
    { at: "this is a map", cam: FULL, dur: 6, drift: 0.02, hl: [{ line: "triangle", delay: 1.2 }] },
    { at: "down here", cam: C(-8.0, -22.6, 6), hl: [] },
    { at: "here we have the atoms", cam: C(-8.1, -23.0, 2.2), elements: "chart", hl: [{ el: ["H", "C", "Fe", "Au", "U"], label: "atoms", labelAt: "U" }] },
    cue("here's hydrogen"),
    cue("for any atom the mass"),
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
    { at: "biggest stars burn helium", hl: [WATER, { line: "mainsequence" }, { obj: "Sun", label: "helium, carbon … iron" }] },
    { at: "flood of neutrons", cam: C(11.9, 33.7, 4.2), hl: [{ line: "mainsequence" }, { obj: "Red Giant", label: "old giants: slowly", place: "left", delay: 1.2 }] },
    { at: "neutron stars colliding", cam: C(6.15, 33.5, 1.8), hl: [{ obj: "PSR J0740+6620", label: "neutron stars", delay: 1.2 }, { obj: "PSR J0030+0451", label: false, delay: 1.4 }] },
    { at: "nuclear power plant", hl: [{ obj: "PSR J0740+6620", label: "where uranium was made" }, { obj: "PSR J0030+0451", label: false }] },
    // and back down to the table
    { at: "some atoms stand out", cam: { r: -8.0, m: -21.75, span: 1.4 }, dur: 3.4, elements: "rows", clear: true },
    { ...cue("palladium jumps over"), at: "is palladium" },
    cue("almost as compact"),
    cue("the lanthanides"),
    cue("every element is radioactive"),
    { ...cue("this is oganesson"), at: "is oganesson" },
    cue("a few atoms at a time"),
    { at: "fraction of a second", hl: [{ obj: "Oganesson", label: "gone in under a millisecond" }] },
    { at: "island of stability", hl: [{ obj: "Oganesson", label: false },
      { text: "island of\nstability?", at: [-7.82, -21.12], size: 22, color: "#ffd54f", delay: 0.3 }] },
    // a long climb up the chart, from the atoms to the neutron stars
    { at: "trillions of trillions", elements: false, cam: { r: 0, m: 6, span: 40 }, dur: 5, clear: true, hl: [] },
    { at: "way up here", cam: { obj: "PSR J0740+6620", span: 6 }, dur: 2.5, hl: [{ obj: "PSR J0740+6620", label: false }] },
    { at: "neutron star", hl: [{ obj: "PSR J0740+6620", label: "a neutron star" }] },
  ],
};
