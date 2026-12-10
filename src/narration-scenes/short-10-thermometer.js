// =============================================================
// Scene: short-10-thermometer — Up the thermometer (the author's take of 2026-12-09, rec90 + rec91; the cut is
// video/short-10-thermometer/edl.py, notes in video/sources/2026-12-09/NOTES.md, the plan in
// video/plans/up-the-thermometer.md). From the window where water is liquid up to the Planck temperature: things come
// apart, the glow climbs from infrared to gamma rays, forces let go and merge, and the line ends at a ceiling, the
// black hole line.
//
// The author, 2026-12-09: "We'll start the video with the whole triangle rotated 45° and we focusing on a thin slice of
// the temperature scale now as a vertical line in which we go up … and then here we see the black hole line as the
// horizontal line." So the whole chart is turned (the scene's `turn`, docs/narration.md): the Compton line stands
// upright, hotter is up, and the black hole line lies flat across the top. In the take: "on the left you should have
// the temperature scale, on the right the wavelength": the right ruler is what a thing that hot glows in (the peak
// of its glow), so it reads infrared at our temperature and gamma rays at billions of degrees, as the voice says.
// Over a turned chart only the thermometer is drawn: no chart-space highlights here, every name is a mark on the line.
//
// The author, 2026-12-09, on the first draft: "let's start by removing most of the things on the chart … the grid lines,
// the density lines, the dots … All I want is the background with the moving warp fractal … the axis of temperature and
// the axis of the wavelength. And probably we could draw like a sine wave somewhere there … I want to start the video
// close enough that we see from 0 to 100, and we can see the subgrid lines of the log chart … then we zoom just a
// little bit … and we go slowly up the line as we say these things." So the scene is `bare`: the fractal background,
// the two rulers with their sub-lines, a wave between them at the frame's middle temperature, and the camera climbs
// with never more than a few decades in view. Still to come (the author, same message): the photon as a particle, the
// lines of constant mass and constant size meeting at an electron, how particles turn into each other.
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
const BLUE = { thick: 0, rgb: [111, 182, 255] };   // the electromagnetic field, running free

export default {
  title: "Up to the Higgs boson",
  blurb: "From the window where water is liquid up to the hottest anything can be: what comes apart, what the glow turns into, and where the forces merge.",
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
    // (the take of 2026-12-10 afternoon, rec94: the same pictures on the author's new wording)
    // ── The water window ──
    { t: 0, energyAxis: true, tempAxis: true, energyFade: 0, glowAxis: false, field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Below it freezes", field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice" }] },
    { at: "above it boils", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "steam" }, FREEZE] },
    { at: "Most of the life", field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "most of life" }] },
    { at: "for water creatures", tempMarks: [BOIL, { ...FREEZE, label: "waves · currents · buoyancy" }] },
    // ── Fields; everything gives off light ──
    { at: "But water is not the only", field: ["thick", BLUE], tempMarks: [BOIL, FREEZE] },
    { at: "For example", field: ["shape", { shape: "square" }], tempMarks: [BOIL, FREEZE] },
    { at: "That wave is happening", field: ["thick", BLUE], tempMarks: [BOIL, FREEZE] },
    { at: "called a photon", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "each wave: a photon")] },
    { at: "That field is what", field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice: held in a crystal" }] },
    { at: "makes the bonds", field: ["water", { bonds: true }], tempMarks: [BOIL, { ...FREEZE, label: "molecules: held together" }] },
    { at: "And light", field: ["thick", BLUE], tempMarks: [BOIL, FREEZE] },
    // ── Wavelength (the right ruler slides in when it's named), then fire: the matter's own circles ──
    // (from here the camera zooms out instead of running up the line: the author, 2026-12-10, "don't run too quickly
    // to reach new temperatures … Instead just zoom out more")
    { at: "But the hotter", offset: -0.2, cam: TAT(600, 2.2, FX, HOLD), dur: 3, ease: "gentle", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "hotter: a faster wave" }, FREEZE] },
    { at: "also a wavelength chart", offset: -0.5, glowAxis: true },
    { at: "a thousand degrees", offset: -0.8, cam: TAT(1000, 2.2, FX, HOLD), field: ["fire"], tempMarks: [M(1273, "1,000 °C", "visible light")] },
    { at: "fire shines", tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Energy (its column slides in left of the temperatures): molecules, held by blue lines; the lines break ──
    { at: "A faster wave carries", tempMarks: [M(1273, "1,000 °C", "a faster wave: more energy")] },
    { at: "also an energy", offset: -0.6, energyCol: "energy", cam: TAT(1000, 2.2, FX2, HOLD), dur: 1.2, field: ["matter", { stage: "mol" }] },
    { at: "And as that energy", cam: TAT(6000, 3, FX2, HOLD), dur: 4, ease: "gentle", tempMarks: [M(6273, "6,000 °C", "held by electromagnetism")] },
    { at: "bonds will break", offset: -0.15, field: ["matter", { stage: "atoms" }], tempMarks: [M(6273, "6,000 °C", "bonds break")] },
    // (closer right after, as the lines are still breaking: the atom, each electron on its yellow orbit)
    { at: "will break", offset: 0.55, field: ["matter", { stage: "atom", since: 0.75 }] },
    { at: "there are no molecules", tempMarks: [M(6273, "6,000 °C", "no molecules left")] },
    { at: "periodic table", tempMarks: [M(6273, "6,000 °C", "the periodic table, a gas")] },
    // ── Plasma: the orbits break, the electrons go loose ──
    { at: "atoms lose", offset: -1.0, tempMarks: [M(30000, "30,000 K", "atoms lose their electrons")] },
    { at: "lose their electrons", offset: -0.1, field: ["matter", { stage: "plasma" }] },
    { at: "this is plasma", tempMarks: [M(30000, "30,000 K", "plasma")] },
    // ── Light becomes matter (the two waves meet on "collide": the scene's own 2.5 s) ──
    { at: "billion degrees", offset: -1.2, cam: TAT(2e7, 8.5, FX2, HOLD), dur: 3.5, ease: "gentle", field: ["pair", { t0: -6 }], tempMarks: [M(5.93e9, "6 billion K", "gamma rays")] },
    { at: "if they collide", offset: -1.9, field: ["pair", { labels: true }] },
    { at: "they will create", tempMarks: [M(5.93e9, "6 billion K", "electron + anti-electron")] },
    { at: "Light becomes matter", tempMarks: [M(5.93e9, "6 billion K", "light becomes matter")] },
    // ── Mass (eV turns to eV/c²; the wavelength ruler leaves): the electron goes to its place on the line ──
    { at: "also a mass chart", offset: -0.6, energyCol: "mass", glowAxis: false, field: ["chart"], tempMarks: [M(5.93e9, "6 billion K", "electron: the lightest with mass")] },
    { at: "in here we have", offset: -0.3, cam: TAT(2.5e11, 5, FX2, HOLD), dur: 3.5, ease: "gentle", tempMarks: false },
    // ── The proton, off the line: its two lines, at right angles; then the other nuclei ──
    { at: "but for the proton", offset: -0.4, cam: TAT(8e12, 4.2, FX2, HOLD), dur: 3, ease: "gentle", field: ["chart", { t0: 50, proton: true }] },
    { at: "So does every atomic", offset: -0.9, cam: TAT(1.5e13, 5.5, FX2, HOLD), dur: 2.5, ease: "gentle", field: ["chart", { t0: 100, proton: true, nuclei: true }] },
    // ── The strong force ── (the nuclei stay 2 s more, then fade over 2: the author, 2026-12-10)
    { at: "made of many fields", offset: 1.4, field: ["chart", { t0: 200, proton: true, nuclei: "done", fade: true }] },
    { at: "The strong force", offset: -1.2, cam: TAT(1e12, 2.5, FX2, HOLD), dur: 3, ease: "gentle", field: ["thick", BLUE], tempMarks: false },
    { at: "the one that holds", field: ["thick", { thick: 1, name: "strong force" }] },
    { at: "A disturbance", offset: -0.3, field: ["thick", { thick: 1, name: "strong force", push: true }] },
    { at: "When heated to", offset: -0.3, cam: TAT(2.5e12, 2.5, FX2, HOLD), field: ["thick", { thick: [1, 0.08, 3], name: "strong force" }], tempMarks: [M(2e12, "2 trillion K", "the strong force lets go")] },
    // (the proton comes apart: curved arrows from it to the up quark, the down quark and the gluons, each at its own
    // place on the line; the author, in the take: "arrows with semicircles. I want them to connect to the things")
    { at: "protons melt", offset: -0.5, cam: TAT(5e11, 4.4, FX2, HOLD), dur: 2, ease: "gentle", field: ["thick", { thick: 0.08, quarks: true }], tempMarks: [M(2.5e10, "25 billion K", "up quark"), M(5.45e10, "55 billion K", "down quark")] },
    // ── The weak force, then the two as one (one scene: the weak field doesn't fade in twice) ──
    { at: "The weak force", offset: -0.4, cam: TAT(1e13, 3, FX2, HOLD), field: ["electroweak", { u: 0, labels: true }], tempMarks: false },
    { at: "a thousand times hotter", offset: -0.5, cam: TAT(1.5e15, 3, FX2, HOLD), dur: 5, ease: "gentle", field: ["electroweak", { u: [0, 1, 4], labels: true }] },
    { at: "can be considered one", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "one force: electroweak")] },
    // ── The Higgs ──
    { at: "the last stiff field", field: ["higgs"], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the Higgs field")] },
    { at: "what we call mass", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "mass")] },
    { at: "if you liquefy", field: ["higgs", { u: [0, 1, 3] }], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "melted: nothing weighs anything")] },
    { at: "that field has been frozen", field: ["higgs", { u: [1, 0, 2] }], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "frozen since the Big Bang")] },
    { at: "strong enough", offset: -0.3, field: ["higgs", { hit: 0.6, hold: 10, labels: true, labelAfter: 4 }] },   // (its name comes with "that little crater")
    { at: "little crater", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the Higgs boson")] },
    { at: "Large Hadron", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "at the Large Hadron Collider")] },
  ],
};
