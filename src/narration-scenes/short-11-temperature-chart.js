// =============================================================
// Scene: short-11-temperature-chart — "This is a temperature chart" (rec95, the author's take of 2026-12-11; the cut is
// video/short-11-temperature-chart/edl.py, notes in video/sources/2026-12-11/NOTES.md, the script and storyboard in
// video/plans/thermometer-two-videos.md). The first half of the thermometer as its own video: the chart opens already
// turned, as one upright line (the author: "We don't see it being rotated. That is sort of a surprise"); each "this is
// also a … chart" adds a ruler; the proton has its mass in one place and its size in another, so the line opens into
// two dimensions; the chart turns back upright and is the Triangle of Everything.
//
// The rulers stand on dark panels at the frame's sides (`bare.panels`), each new one cutting the chart narrower; at
// "never a one-dimensional chart" all but mass and size slide away (`openChart`).
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

const LOGK = 36.81, TURN_SCALE = 1.96;
const mOf = (k) => Math.log10(k) - LOGK;
// a frame of the turned chart: temperature k at mid-height, `dec` decades of temperature from top to bottom of a
// 9:16 frame, the line at `fx` of the frame's width (the camera's own r, m, span are the flat chart's)
// (fx 0.195: the chart's own edge, where its background turns from dark to lighter, sits under the temperature axis:
// the author, 2026-12-09, "the axis should be on the point between dark and lighter background")
const TAT = (k, dec, fx = 0.195, o = {}) => { const m = mOf(k), span = Math.SQRT2 * TURN_SCALE * (9 / 16) * dec, d = (0.5 - fx) * span * Math.SQRT1_2 / TURN_SCALE;
  return { r: +(-37.454 - m + d).toFixed(3), m: +(m + d).toFixed(3), span: +span.toFixed(2), glide: true, ...o }; };
const M = (k, ruler, label) => ({ k, ruler, label });
const BOIL = M(373.15, "100 °C"), FREEZE = M(273.15, "0 °C");
// where the line stands in the frame: FX at first, FX2 once the energy column has slid in left of the temperatures
// (the ruler moves right to make room, and the chart's edge stays under it); HOLD: the camera stops where it's sent
const FX = 0.195, FX2 = 0.357, HOLD = { glide: false };
const FULL = { r: -2.2, m: -4.8, span: 74 };   // the whole triangle (as the hook's)
// the line's place in the frame as the panels close in: with the energy column, with mass and grams too, and once
// the chart has opened (the chart's own edge stays under the line: xL / 432 − 0.032)
const FXE = 0.315, FXM = 0.468, FXO = 0.186;
// the ending: the whole triangle with room round it, its three corners pointed at, then the history diagonals
// (the density of the universe at each age: 3 / (32πG t²) while light ruled it, the measured densities after)
const OUT = { r: -2.2, m: -4.8, span: 80 };
// (the three corners' names large, each written at its arrow's tail, inside the frame: the author, 2026-12-18, "deserves a
// better bigger label because they're easy to miss")
const BIGTAG = { arrow: true, solid: true, width: 4, color: "#ffd54f", labelPos: "start", labelSize: 2.1, draw: 0.8 };
const NOW = { ...BIGTAG, from: { r: 12, m: 41 }, to: { obj: "Our Universe" }, label: "the universe now", labelAnchor: "end", labelDx: -6, labelDy: 18 };
const FUTURE = { ...BIGTAG, from: { r: 22, m: -34 }, to: { obj: "Heat Death" }, label: "its future", labelAnchor: "end", labelDx: 30 };
const BEGIN = { ...BIGTAG, from: { r: -24, m: 9 }, to: { r: -32.79, m: -4.66, mark: true }, label: "the beginning", labelAnchor: "start", labelDx: -40 };
const HISTORY = [{ density: 17.65, label: "a millionth of a second" }, { density: 1.14, label: "3 minutes" }, { density: -29.07, label: "now" }];
// the chart's own atoms and molecules, left off while the scene places its three (hydrogen, helium, water) by name
const NEAR = ["Hydrogen", "Helium", "Carbon", "Oxygen", "Iron", "Gold", "Uranium", "Oganesson", "Water (H₂O)", "Glucose", "Fullerene C₆₀", "ATP", "Insulin", "Hemoglobin", "Antibody (IgG)", "Adenine (A)", "Guanine (G)", "Cytosine (C)", "Thymine (T)", "DNA", "Ribosome"];
const BLUE = { thick: 0, rgb: [111, 182, 255] };   // the electromagnetic field, running free

const scene = {
  title: "This is a temperature chart",
  blurb: "A temperature chart that is also a wavelength chart, an energy chart and a mass chart, until the proton doesn't fit on the line.",
  // (opens on a little more than 0 to 100 °C: over the window alone a log scale reads as an even one, 273 to 373 K is
  // a seventh of a decade; from −70 to 330 °C the 10 °C steps visibly close up. The author: "this is not a log scale")
  // (and wider again, 90 to 1,200 K, so two kelvin decades, 100 K and 1,000 K, frame the water window: the author,
  // 2026-12-09, after seeing that a log of kelvins barely bends between 0 and 100 °C)
  start: TAT(263, 1.68, 0.195, { glide: false }),
  // the circles: water at the mid-frame temperature, simulated (src/narr-balls.js), drawn as the Dance of the Forces'
  // atoms, filling the frame behind the two rulers. No cup, no wave, no labels over them (the author, 2026-12-09).
  // Then (same day): slower, the ice a crystal, the water flowing, a sound wave through it when the voice says waves
  // (the cues' `balls`), and "more labels for things. Just the labels and dots": `tempNotes`, and the lit marks' names.
  bare: { balls: true, fields: true, wave: false, panels: true },
  tempNotes: [
    { k: 195, label: "dry ice" }, { k: 273.15, label: "ice melts" }, { k: 310.15, label: "your body" }, { k: 373.15, label: "water boils" },
    { k: 600.6, label: "lead melts" }, { k: 798, label: "things start to glow" }, { k: 1337, label: "gold melts" }, { k: 1811, label: "iron melts" },
    { k: 3695, label: "tungsten melts" }, { k: 5772, label: "the Sun's surface" }, { k: 1e4, label: "plasma" }, { k: 3e4, label: "lightning" },
    { k: 1e6, label: "the Sun's corona" }, { k: 1.57e7, label: "the Sun's core" }, { k: 1.5e8, label: "fusion reactors" }, { k: 3e9, label: "a star about to explode" },
    { k: 5.93e9, label: "electron", p: true }, { k: 1e10, label: "nuclei break apart" }, { k: 2.5e10, label: "up quark", p: true, strip: true }, { k: 5.45e10, label: "down quark", p: true, strip: true }, { k: 1e11, label: "the heart of a supernova" }, { k: 1.1e12, label: "strange quark", p: true, strip: true }, { k: 1.23e12, label: "muon", p: true }, { k: 1.57e12, label: "mesons" }, { k: 2e12, label: "protons melt" },
 { k: 1.08e13, label: "proton" }, { k: 1.5e13, label: "charm quark", p: true }, { k: 2.06e13, label: "tau", p: true }, { k: 4.9e13, label: "bottom quark", p: true }, { k: 9.3e14, label: "W", p: true }, { k: 1.06e15, label: "Z", p: true }, { k: 1.45e15, label: "Higgs boson", p: true }, { k: 1.86e15, label: "the Higgs field" }, { k: 2e15, label: "top quark", p: true },
  ],
  credits: 3,
  chartTemps: false,
  // (`point`: the electron's place on the line, 6 billion K, where the two lines leave and the chart turns back upright)
  turn: { deg: 45, scale: TURN_SCALE, fit: true, open: true, ceiling: "the black hole line", window: [273.15, 373.15], point: { r: -10.414, m: -27.04 }, pointName: "electron", revealDur: 2.6 },
  iconBoost: { from: -40, k: 0.6 },
  backing: { track: "Space X-plorers", loop: true },   // (the author, 2026-12-11; 1:42 long, so it comes round once)
  // The cut of 2026-12-10 (rec93, "Up to the Higgs boson"): every force a field of circles (src/narr-fields.js, the
  // cues' `field: [scene, options]`), one set of circles pulled from picture to picture. The author's notes on the
  // storyboard: video/sources/2026-12-10/NOTES.md. `field: null`: the molecules and atoms of the last cut
  // (src/narr-balls.js) for the stretch where bonds break and atoms lose their electrons. The rec92 cut's cues are in
  // git (754885cc).
  // The author's notes on the second draft (2026-12-10) are in the cues' comments: the scales slide in as they are
  // named (`glowAxis`, `energyCol`), the fire is the matter's own circles, molecules with letters and blue lines, the
  // atom with its electrons on strings, the electron carried to its mark, the proton off the line with its two lines.
  // The cut of the afternoon (rec94) keeps them all and adds the curved arrows from the proton to quarks and gluons.
  cues: [
    // (the author on the first draft, 2026-12-11: a stronger border between chart and not-chart, black at 80%; every
    // "this is also a … chart" adds an axis and both sides cut the chart; the pictures timed to the words; the ending
    // pulled right back: humans, the universe now, its heat death, its beginning, the history diagonals)
    // (no lines of equal mass and size out of the electron at the turn: they belong to another cut)
    { t: 9999, reveal: "mass" }, { t: 9998, reveal: "size" },
    // ── The water window: one ruler ──
    { t: 0, dial: 323, energyAxis: true, tempAxis: true, energyFade: 0, glowAxis: false, field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Below it freezes", offset: -0.2, dial: 253, field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice" }] },
    { at: "above it boils", offset: -0.2, dial: 393, field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "steam" }, FREEZE] },
    // (the author, 2026-12-11: "I mean the temperature range, not the water itself": the name sits in the middle of the lit window)
    { at: ["Most of life", "Most of the life"], offset: -0.2, dial: 310.15, field: ["water"], tempMarks: [BOIL, FREEZE, M(320, "", "life as we know it")] },
    { at: ["everything gives off", "gives off heat"], offset: -0.3, field: ["shape", { shape: "square" }], tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "gives off heat")] },
    { at: "a kind of light", offset: -0.3, tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "infrared light")] },
    { at: "Actually, everything", offset: -0.2, dial: null, tempMarks: [BOIL, FREEZE] },
    // ── Wavelength: the second ruler, on the right; its panel cuts the chart ──
    { at: "the hotter it is", offset: -0.4, cam: TAT(600, 2.2, FX, HOLD), dur: 2.6, ease: "gentle", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "hotter: a faster wave" }, FREEZE] },
    { at: ["So this is a wavelength", "this is also a wavelength"], offset: -0.1, glowAxis: true, tempMarks: [BOIL, FREEZE] },
    { at: "a thousand degrees", offset: -0.9, dial: 1273.15, cam: TAT(1000, 2.2, FX, HOLD), dur: 1.4, field: ["fire"], tempMarks: [M(1273, "1,000 °C", "visible light")] },
    { at: "fire shines", offset: -0.2, tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Energy: the third ruler, left of the temperatures ──
    { at: "A faster wave carries", offset: -0.2, tempMarks: [M(1273, "1,000 °C", "more energy")] },
    { at: "So this is also an energy", offset: -0.1, energyCol: "energy", cam: TAT(1000, 2.2, FXE, HOLD), dur: 1.2, field: ["matter", { stage: "mol" }], tempMarks: false },
    { at: "And as that energy", offset: -0.2, dial: null, cam: TAT(6000, 3, FXE, HOLD), dur: 2.2, ease: "gentle", tempMarks: [M(6273, "6,000 °C", "bonds")] },
    { at: "bonds break", offset: 0.0, field: ["matter", { stage: "atoms" }], tempMarks: [M(6273, "6,000 °C", "bonds break")] },
    { at: ["Past 6", "Past six"], offset: -0.1, dial: 6273, tempMarks: [M(6273, "6,000 °C", "no molecules")] },
    { at: "there are no molecules", offset: 0.6, field: ["matter", { stage: "atom", since: 0.75 }] },
    { at: ["tens of thousands", "Celsius and Kelvin"], offset: -1.2, dial: 10000, tempMarks: [M(10000, "10,000 K", "atoms come apart")] },
    { at: "lose their electrons", offset: -0.1, field: ["matter", { stage: "plasma" }] },
    { at: "This is plasma", offset: -0.1, tempMarks: [M(30000, "30,000 K", "plasma")] },
    // ── Light becomes matter (the two waves meet on "collide": the scene's own 2.5 s) ──
    // (the author, 2026-12-11: "This is plasma - the animation should last another second": the photons come in a second later)
    { at: "billion degrees", offset: -0.4, glowExact: true, dial: 5.93e9, cam: TAT(2e7, 8.5, FXE, HOLD), dur: 3, ease: "gentle", field: ["pair", { t0: -6 }], tempMarks: [M(5.93e9, "6 billion K", "gamma rays")] },
    { at: "if they collide", offset: -1.9, field: ["pair", { labels: true }] },
    { at: "they will create", offset: -0.1, tempMarks: [M(5.93e9, "", "electron")] },
    { at: "Light becomes matter", offset: -0.1, tempMarks: [M(5.93e9, "6 billion K", "matter")] },
    // ── Mass: eV/c² and grams, two more rulers; the chart is a strip; the electron goes to its place on the line ──
    { at: "So this is also a mass", offset: -0.1, dialOff: true, massCol: true, cam: TAT(2e7, 8.5, FXM, HOLD), dur: 1.2, field: ["chart"], tempMarks: [M(5.93e9, "", "electron")] },
    { at: "in here we have", offset: -0.2, cam: TAT(2.5e11, 5, FXM, HOLD), dur: 3, ease: "gentle", tempMarks: false },
    // ── Size: the sixth ruler, on the right ──
    { at: "For every particle", offset: -0.1, tempMarks: [M(5.93e9, "", "electron")] },
    { at: "So this is also a size", offset: -0.1, sizeCol: true },
    // ── The proton: its mass up here, its size down there ──
    { at: "The proton, however", offset: -0.3, cam: TAT(6e12, 3.2, FXM, HOLD), dur: 2, ease: "gentle", tempMarks: false },
    { at: ["The mass is up", "Its mass is up"], offset: -0.2, tempMarks: [M(1.09e13, "", "a proton's mass")] },
    { at: "its size", offset: -0.3, tempMarks: [M(1.09e13, "", "a proton's mass"), M(2.7e12, "", "a proton's size")] },
    // ── The chart opens: every ruler but mass and size slides away; the proton's two marks meet off the line ──
    { at: "it turns out", offset: -0.2, hideObjects: NEAR, openChart: true, glowAxis: false, cam: TAT(8e12, 4.2, FXO, HOLD), dur: 2.2, ease: "gentle" },
    { at: "This is where the proton", offset: -0.3, field: ["chart", { t0: 50, proton: true, own: true }], tempMarks: false },
    { at: "here are all the other", offset: -0.4, cam: TAT(1.5e13, 5.5, FXO, HOLD), dur: 2, ease: "gentle", field: ["chart", { t0: 100, proton: true, own: true, nuclei: true }] },
    // (wider, to where whole atoms sit: some 100,000 times bigger than their nuclei, as heavy)
    { at: ["since we now have", "since now we have"], offset: -0.2, cam: TAT(6e12, 11, FXO, HOLD), dur: 3, ease: "gentle", field: ["chart", { t0: 200, proton: true, own: true, nuclei: "done" }] },
    // ("here's a water molecule - zoom out so we can see it")
    { at: "Here's hydrogen", offset: -0.3, cam: TAT(6e12, 14, FXO, HOLD), dur: 2.2, ease: "gentle", field: ["chart", { t0: 300, proton: true, own: true, nuclei: "done", atoms: 0, atomAt: [0.3, 1.2, 2.4] }] },
    // ── The chart turns back upright, and it is the triangle ──
    { at: "Turns out we've", offset: -0.2, field: ["chart", { t0: 400, proton: true, own: true, nuclei: "done", atoms: -9, fade: true }] },
    { at: "This is the real", offset: -0.9, hideObjects: [], reveal: "turn", cam: { r: -10.5, m: -23.5, span: 6.5 }, dur: 2.6, ease: "gentle" },
    { at: "a triangle", offset: -0.5, cam: { r: -7, m: -17, span: 18 }, dur: 3, ease: "gentle" },
    { at: "it contains everything", offset: -0.2, cam: { r: 1.9, m: 4.9, span: 26 }, dur: 2.4, ease: "gentle", hl: [{ obj: "Human" }] },
    { at: "planets", offset: -0.2, cam: { r: 6, m: 18, span: 46 }, dur: 2.6, ease: "gentle" },
    { at: "black holes", offset: -0.6, cam: FULL, dur: 3, ease: "gentle" },
    // (right back, past the triangle's edges, to point at its corners: now, the heat death, the beginning)
    { at: "the whole universe", offset: -0.3, cam: OUT, dur: 2.5, ease: "gentle", hl: [NOW] },
    { at: "as it will become", offset: -0.2, hl: [NOW, FUTURE] },
    { at: "as it was in", offset: -0.2, hl: [NOW, FUTURE, BEGIN] },
    { at: "because this is also", offset: -0.2, hl: [NOW, FUTURE, BEGIN, ...HISTORY] },
  ],
};
// the YouTube thumbnail (scripts/narration-poster.mjs): candidates sent to the author, 2026-12-18
scene.poster = { at: 59.6, cues: scene.cues };
export default scene;
