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
const LIGHTS = ["Hydrogen", "Helium", "Carbon", "Oxygen"];
const HEAVY = ["Gold", "Lead", "Bismuth"];

export default {
  ...B,
  title: "Tiny Worlds, part 2",
  blurb: "Atoms on the chart draw the periodic table themselves, and where the heavy ones come from.",
  start: { r: -2.2, m: -4.8, span: 84 },
  cues: [
    // the map, whole, then down to the atoms' corner
    { at: "this is a map", cam: FULL, dur: 6, drift: 0.02, hl: [{ line: "triangle", delay: 1.2 }] },
    { at: "down here", cam: C(-8.0, -22.6, 6), hl: [] },
    { at: "here we have the atoms", cam: C(-8.1, -23.0, 2.2), hl: few(["Hydrogen", "Carbon", "Iron", "Gold", "Uranium"], "atoms", 0.25) },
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
    cue("periodic table"),
    { ...cue("chemistry class"), at: "this is the poster" },
    // what the colours say: light ones give energy fusing, heavy ones splitting, iron in the middle, the glowing ones
    { at: "the colors here", hl: few(LIGHTS, "fuse: give off energy", 0.2) },
    { at: "brown and red", hl: [...few(LIGHTS, false, 0), ...few(HEAVY, "split: give off energy", 0.2)] },
    { at: "glowing ones are radioactive", hl: [{ obj: "Uranium", label: "radioactive" }, { obj: "Radon", label: false, delay: 0.3 }] },
    { at: "middle is iron", cam: C(-7.9, -21.9, 1.8), hl: [{ obj: "Iron", label: "iron: holds on tightest" }] },
    { at: "fusing towards it", hl: [{ obj: "Iron", label: false }, { arrow: true, from: { obj: "Helium" }, to: { obj: "Iron" } },
      { arrow: true, from: { obj: "Uranium" }, to: { obj: "Iron" }, delay: 1.2 }] },
    { ...cue("up to iron"), at: "elements up to iron" },
    { ...cue("gold or uranium"), at: "flood of neutrons" },
    { ...cue("colliding neutron stars"), at: "neutron stars colliding" },
    { at: "nuclear power plant", hl: [{ obj: "Gold", label: false }, { obj: "Uranium", label: "a power plant's fuel" }] },
    { ...cue("a little weird"), at: "some atoms stand out" },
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
    { at: "trillions of trillions", cam: { r: 0, m: 6, span: 40 }, dur: 5, clear: true, hl: [] },
    { at: "way up here", cam: { obj: "PSR J0740+6620", span: 6 }, dur: 2.5, hl: [{ obj: "PSR J0740+6620", label: false }] },
    { at: "neutron star", hl: [{ obj: "PSR J0740+6620", label: "a neutron star" }] },
  ],
};
