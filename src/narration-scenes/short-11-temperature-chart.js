// =============================================================
// Scene: short-11-temperature-chart — "This is a temperature chart" (rec95, the author's take of 2026-12-11; the cut is
// video/short-11-temperature-chart/edl.py, notes in video/sources/2026-12-11/NOTES.md, the script and storyboard in
// video/plans/thermometer-two-videos.md). The first half of the thermometer as its own video: the chart opens already
// turned, as one upright line (the author: "We don't see it being rotated. That is sort of a surprise"); each "this is
// also a … chart" adds a ruler; the proton has its mass in one place and its size in another, so the line opens into
// two dimensions; the chart turns back upright and is the Triangle of Everything.
//
// FIRST DRAFT: the pictures of short-10-thermometer on the new voice, then the turn (`reveal`) and the pull back.
// Still to build, from the author's directions in the take: the lit window narrowing and everything outside it darker
// with each new ruler; grams beside eV/c²; size and wavelength at the right, the rest at the left; the rulers pushed
// out when the chart opens; hydrogen, helium and a water molecule placed off the line.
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
const BLUE = { thick: 0, rgb: [111, 182, 255] };   // the electromagnetic field, running free

export default {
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
  bare: { balls: true, fields: true, wave: false },
  tempNotes: [
    { k: 195, label: "dry ice" }, { k: 273.15, label: "ice melts" }, { k: 310.15, label: "your body" }, { k: 373.15, label: "water boils" },
    { k: 600.6, label: "lead melts" }, { k: 798, label: "things start to glow" }, { k: 1337, label: "gold melts" }, { k: 1811, label: "iron melts" },
    { k: 3695, label: "tungsten melts" }, { k: 5772, label: "the Sun's surface" }, { k: 1e4, label: "plasma" }, { k: 3e4, label: "lightning" },
    { k: 1e6, label: "the Sun's corona" }, { k: 1.57e7, label: "the Sun's core" }, { k: 1.5e8, label: "fusion reactors" }, { k: 3e9, label: "a star about to explode" },
    { k: 5.93e9, label: "electron" }, { k: 1e10, label: "nuclei break apart" }, { k: 1e11, label: "the heart of a supernova" }, { k: 1.23e12, label: "muon" }, { k: 1.57e12, label: "mesons" }, { k: 2e12, label: "protons melt" },
 { k: 1.08e13, label: "proton" }, { k: 1.5e13, label: "charm quark" }, { k: 4.9e13, label: "bottom quark" }, { k: 9.3e14, label: "W" }, { k: 1.06e15, label: "Z" }, { k: 1.45e15, label: "Higgs boson" }, { k: 1.86e15, label: "the Higgs field" }, { k: 2e15, label: "top quark" },
  ],
  credits: 3,
  chartTemps: false,
  // (`point`: the electron's place on the line, 6 billion K, where the two lines leave and the chart turns back upright)
  turn: { deg: 45, scale: TURN_SCALE, ceiling: "the black hole line", window: [273.15, 373.15], point: { r: -10.414, m: -27.04 }, pointName: "electron", revealDur: 2.6 },
  iconBoost: { from: -40, k: 0.6 },
  backing: "Soaring",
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
    // ── The water window ──
    { t: 0, energyAxis: true, tempAxis: true, energyFade: 0, glowAxis: false, field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Below it freezes", field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice" }] },
    { at: "above it boils", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "steam" }, FREEZE] },
    { at: "Most of life", field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "most of life" }] },
    { at: "everything in this range", field: ["shape", { shape: "square" }], tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "heat: infrared light")] },
    // ── Wavelength: the right ruler slides in when it's named ──
    { at: "the hotter it is", offset: -0.4, cam: TAT(600, 2.2, FX, HOLD), dur: 3, ease: "gentle", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "hotter: a faster wave" }, FREEZE] },
    { at: "a wavelength chart", offset: -0.7, glowAxis: true },
    { at: "a thousand degrees", offset: -0.8, cam: TAT(1000, 2.2, FX, HOLD), field: ["fire"], tempMarks: [M(1273, "1,000 °C", "visible light")] },
    { at: "fire shines", tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Energy: its column slides in left of the temperatures; molecules, then atoms, then plasma ──
    { at: "A faster wave carries", tempMarks: [M(1273, "1,000 °C", "a faster wave: more energy")] },
    { at: "also an energy", offset: -0.6, energyCol: "energy", cam: TAT(1000, 2.2, FX2, HOLD), dur: 1.2, field: ["matter", { stage: "mol" }] },
    { at: "And as that energy", cam: TAT(6000, 3, FX2, HOLD), dur: 3.5, ease: "gentle", tempMarks: [M(6273, "6,000 °C", "bonds")] },
    { at: "bonds break", offset: -0.15, field: ["matter", { stage: "atoms" }], tempMarks: [M(6273, "6,000 °C", "bonds break")] },
    { at: "bonds break", offset: 0.9, field: ["matter", { stage: "atom", since: 0.75 }] },
    { at: "there are no molecules", tempMarks: [M(6273, "6,000 °C", "no molecules left")] },
    { at: "atoms lose", offset: -1.0, tempMarks: [M(30000, "30,000 K", "atoms lose their electrons")] },
    { at: "lose their electrons", offset: -0.1, field: ["matter", { stage: "plasma" }] },
    { at: "This is plasma", tempMarks: [M(30000, "30,000 K", "plasma")] },
    // ── Light becomes matter ──
    { at: "billion degrees", offset: -1.2, cam: TAT(2e7, 8.5, FX2, HOLD), dur: 3.5, ease: "gentle", field: ["pair", { t0: -6 }], tempMarks: [M(5.93e9, "6 billion K", "gamma rays")] },
    { at: "if they collide", offset: -1.9, field: ["pair", { labels: true }] },
    { at: "they will create", tempMarks: [M(5.93e9, "6 billion K", "electron + anti-electron")] },
    { at: "Light becomes matter", tempMarks: [M(5.93e9, "6 billion K", "light becomes matter")] },
    // ── Mass: the electron goes to its place on the line; the camera opens to everything with mass ──
    { at: "also a mass chart", offset: -0.6, energyCol: "mass", field: ["chart"], tempMarks: [M(5.93e9, "6 billion K", "electron: the lightest with mass")] },
    { at: "in here we have", offset: -0.3, cam: TAT(2.5e11, 5, FX2, HOLD), dur: 3.5, ease: "gentle", tempMarks: false },
    // ── Size: the right ruler is the particle's own size ──
    { at: "For every particle", tempMarks: [M(5.93e9, "6 billion K", "electron: its wavelength is its size")] },
    { at: "also a size chart", tempMarks: [M(5.93e9, "6 billion K", "wavelength = size")] },
    // ── The proton: mass in one place, size in another; its two lines, at right angles ──
    { at: "The proton, however", offset: -0.4, cam: TAT(8e12, 4.2, FX2, HOLD), dur: 3, ease: "gentle", field: ["chart", { t0: 50, proton: true }], tempMarks: false },
    { at: "never a one", offset: -0.3, cam: TAT(1.5e13, 5.5, FX2, HOLD), dur: 2.5, ease: "gentle" },
    { at: "here are all the other", offset: -0.4, field: ["chart", { t0: 100, proton: true, nuclei: true }] },
    { at: "since we now have", field: ["chart", { t0: 200, proton: true, nuclei: "done" }] },
    // ── The chart turns back upright, and it is the triangle ──
    { at: "looking at this", offset: -0.6, glowAxis: false, field: ["chart", { t0: 300, proton: true, nuclei: "done", fade: true }] },
    { at: "a rotated", offset: -0.9, reveal: "turn", cam: { r: -11.6, m: -24.4, span: 9 }, dur: 2.6, ease: "gentle" },
    { at: "a triangle", offset: -0.6, cam: { r: -8, m: -18, span: 26 }, dur: 4, ease: "gentle" },
    { at: "Humans, animals", offset: -0.3, cam: { r: 2, m: 8, span: 56 }, dur: 5, ease: "gentle" },
    { at: "the whole universe", offset: -0.5, cam: FULL, dur: 7, ease: "gentle" },
  ],
};
