// =============================================================
// Scene: short-06c-compton — Tiny Worlds, Short 3, particles and light (recorded 2026-11-30: "Particles and light",
// improvised, with "Where the two lines meet" spliced in and Short 1's map-and-limits opening; video/sources/2026-11-30/
// NOTES.md). The three edges, then down to the third: electron-volts and E = mc², everything with energy has a
// wavelength, the slope and why nothing can be smaller, the photon and every kind of light, then the line of ordinary
// matter meeting the line of particles right next to the electron, radioactive decay's gamma rays, and an electron
// meeting its antimatter twin. The shots are short-06-tiny-world's, re-anchored to this take's words; the electron's
// beats are new.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

import B from "./short-06-tiny-world.js";

const has = (c, at) => [].concat(c.at).includes(at);
const cue = (at) => B.cues.find(c => has(c, at));
const C = (r, m, span) => ({ r, m, span, glide: true });
const WATER = { line: "water" }, COMPTON = { line: "compton" };
// the wavelength-and-energy animation (the author, 2026-11-30): a panel where a particle bobs and its wave is measured,
// tied to a ring on the Compton line that starts on the electron; sliding up the line the energy rises and the wave
// tightens, sliding down it lengthens, and the stretch it swept is the slope (drawWave in src/narration.js)
const ELECTRON = { obj: "Electron", label: false };
const WAVE = (o = {}) => ({ wave: true, chain: "wave", on: [-10.41, -27.04], label: "everything vibrates", ...o });
// the atom lab's photon (the live Hopf particle: a ball end-on, a wave side-on), turning, sliding along the Compton line
// through the kinds of light as they're named (the author, 2026-11-30). On the line, log M = −37.45 − log R.
const ON = (r) => [r, +(-37.45 - r).toFixed(3)];
const PHOTON = { pic: "photon", chain: "photon", size: 104, spin: 1.6, slide: 1.4, along: -1,   // lying along the line (the author: "turn it 45°")
 
  path: [[0, ...ON(-5.053)], [1.6, ...ON(1.687)], [4.2, ...ON(-10.793)], [6.7, ...ON(1.687)]] };
const CROSS = { r: -9.52, m: -27.93 };
// the electron (log R = −10.41, log M = −27.04) and the crossing, both in frame
const NEAR = C(-9.95, -27.5, 7);   // wide enough that the 0.9 decades between them read as next door (the author, 2026-11-30: "it's quite far")

export default {
  ...B,
  title: "Tiny Worlds, part 3",
  blurb: "The third edge: the Compton line, where every particle and every kind of light sits, and where ordinary matter meets it, right next to the electron.",
  start: { r: -2.2, m: -4.8, span: 84 },
  // the YouTube thumbnail (scripts/narration-poster.mjs; 2026-12-01): the third edge, its photon, and where it meets
  // the line of ordinary matter, next to the electron, in the narration's words
  poster: { at: 3, cues: [{ t: 0, cam: { r: -10.1, m: -27.4, span: 7.4 }, dur: 0.1, drift: 0, labels: false, hl: [
    { ...WATER, label: "ordinary matter", draw: 0.01 },
    { ...COMPTON, label: "particles and light", labelAt: [-11.55, -25.9], draw: 0.01 },
    { obj: "Electron", label: "the electron", place: "right", labelSize: 16, instant: true },
    { pic: "photon", at: ON(-12.85), size: 150, spin: 0, along: -1, instant: true },
    { text: "a photon", at: [-12.15, -23.85], size: 20, color: "#a2fff0", instant: true },
    { text: "THE LIMIT OF\nHOW SMALL\nSOMETHING CAN BE", at: [-10.35, -22.3], size: 31, color: "#ffd54f", instant: true },
    // where the two lines meet (the author, 2026-12-01: an arrow and "what's here?")
    { text: "what's here?", at: [-8.35, -30.25], size: 26, color: "#ffe066", instant: true },
    { arrow: true, solid: true, width: 6, color: "#ffe066", from: { r: -8.75, m: -29.75 }, to: { r: -9.6, m: -27.72 }, draw: 0.01 },
    { text: "nothing can exist\nbelow the line", at: [-12.0, -30.6], size: 22, color: "#ff8a80", instant: true },
  ] }] },
  cues: [
    // ── The three edges ──
    { ...cue("in this series"), at: "you can make a map" },
    { at: "three limits", hl: [{ line: "triangle" }] },
    { ...cue("first is the black hole line"), at: "the black hole line" },
    { ...cue("there's a limit"), at: "more massive" },
    { ...cue("the second is the hubble radius"), at: ["the hubble radius", "the cosmic event horizon"] },
    cue("nothing can be bigger"),
    { ...cue("the third side"), at: "the third edge" },
    // ── Down to the Compton line ──
    // a move and a hold, not a glide waypoint: the glide's curve from the whole triangle (62 decades) overshot past this
    // frame into an empty zoom below the line (the author, 2026-11-30: "0:27 you are zooming into nothing")
    { at: "down here physicists", periodic: false, cam: { r: -9.6, m: -27.5, span: 4.4 }, dur: 3, drift: 0.03, clear: true, hl: [WATER, { ...COMPTON, label: "edge 3 · the Compton line" }] },
    cue("electron volts"),
    { ...cue("that's einstein"), at: "einstein famously" },
    // energy on the left, mass on the right: the same heights (the author, 2026-11-30)
    { at: "speed of light squared", offset: 0.4, units: true, unitsFor: 8, energyAxis: true,
      hl: [COMPTON, { level: -26.75, label: "1 MeV" }, { level: -25.75, label: "10 MeV", note: "energy ←→ mass", delay: 0.4 }] },
    { at: "has energy is vibrating", units: true, unitsFor: 21, hl: [COMPTON, ELECTRON, WAVE()] },
    { at: "its own wavelength", cam: C(-9.9, -27.3, 3.6), hl: [COMPTON, ELECTRON, WAVE({ measure: true })] },
    { at: "measure of size", hl: [COMPTON, ELECTRON, WAVE({ measure: true, size: true, label: "wavelength, a measure of size" })] },
    { at: "horizontal line", hl: [COMPTON, ELECTRON, { axis: "bottom", label: "size" }, WAVE({ measure: true, size: true, label: "wavelength, a measure of size" })] },
    { at: "the more energetic", cam: C(-11.0, -26.0, 3.9), hl: [COMPTON, ELECTRON, WAVE({ measure: true, size: true, up: 1.7, label: "more energetic, tighter" })] },
    { at: "the less energetic", hl: [COMPTON, ELECTRON, WAVE({ measure: true, size: true, up: -0.9, label: "less energetic, longer" })] },
    { ...cue("heavier something is"), at: "downward slope", hl: [...cue("heavier something is").hl.slice(0, 1).map(l => ({ ...l, label: "the quantum limit" })), ...cue("heavier something is").hl.slice(1), WAVE({ slope: true, label: null })] },
    { ...cue("no object can cross"), at: "nothing can exist below" },
    { ...cue("squeeze something smaller"), at: "squeeze something" },
    { ...cue("makes new particles"), at: "create new particles" },
    // ── Particles and light ──
    { ...cue("something very cool"), at: "very special particle" },
    { at: "a photon", hl: [COMPTON, PHOTON] },
    { ...cue("so does light"), at: "different type of light", hl: [...cue("so does light").hl, PHOTON] },
    { ...cue("gamma rays"), at: "from gamma rays", hl: [...cue("gamma rays").hl, PHOTON] },
    { ...cue("radio waves"), hl: [...cue("radio waves").hl, PHOTON] },
    // ── Where the two lines meet ──
    { ...cue("interesting question"), at: "two interesting lines", hl: [{ ...WATER, label: "ordinary matter" }, { ...COMPTON, label: "particles and light", delay: 0.6 }] },
    { at: "ordinary matter", hl: [{ ...WATER, label: "ordinary matter" }, { ...COMPTON, label: "particles and light" }] },
    { ...cue("crosses the compton line"), at: "if you extend this line" },
    { ...cue("gamma rays become"), at: "x-ray border" },
    { at: "why there", hl: [WATER, COMPTON, { cross: CROSS }] },
    { at: "drawn by the electrons", hl: [{ ...WATER, label: "drawn by electrons" }, COMPTON, { cross: CROSS }] },
    { at: "right next to the electron", cam: NEAR, hl: [WATER, COMPTON, { cross: CROSS }, { obj: "Electron", label: "the electron", delay: 0.3 }] },
    { ...cue("radioactive atom decays") },
    { at: "right around here", hl: [WATER, COMPTON, { obj: "Uranium", label: false }, { obj: "Gamma Ray", label: "gamma rays" }, { cross: CROSS }] },
    { at: "antimatter twin", cam: NEAR, hl: [COMPTON, { obj: "Electron", label: "electron + its antimatter twin" }] },
    { at: "two gamma ray photons", hl: [COMPTON, { obj: "Electron", label: "→ 2 gamma rays, 511 keV each" }] },
    // ── The hook: wavelengths ──
    { ...cue("light itself"), at: "own story to tell" },
  ],
};
