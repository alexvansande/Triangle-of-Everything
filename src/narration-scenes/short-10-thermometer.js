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
    { k: 5.5e12, label: "hottest made in a lab (LHC)" }, { k: 1.08e13, label: "proton" }, { k: 1.5e13, label: "charm quark" }, { k: 4.9e13, label: "bottom quark" }, { k: 9.3e14, label: "W" }, { k: 1.06e15, label: "Z" }, { k: 1.45e15, label: "Higgs boson" }, { k: 1.86e15, label: "the Higgs field" }, { k: 2e15, label: "top quark" },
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
  // Not built yet: the zoom to two molecules and their link; the proton's two lines and the other nuclei; the arrows
  // from the proton to quarks and gluons.
  cues: [
    // ── The water window ──
    { t: 0, energyAxis: true, tempAxis: true, energyFade: 0, field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Below, it freezes", field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice" }] },
    { at: "Above it", field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "steam" }, FREEZE] },
    { at: "If you live on the water", field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "waves · currents · buoyancy" }] },
    { at: "So does most of life", tempMarks: [BOIL, { ...FREEZE, label: "and most of life" }] },
    // ── Everything gives off light ──
    { at: "Everything made of matter", field: ["shape", { shape: "square" }], tempMarks: [BOIL, FREEZE] },
    { at: "Even you", field: ["shape", { shape: "person" }], tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "you: glowing in infrared")] },
    { at: "A wave in the sea", field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "a wave carries a surfer" }] },
    { at: "A wave of light carries", field: ["shape", { shape: "person" }], tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "light carries information")] },
    { at: "is called a", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "each wave: a photon")] },
    // ── The field that holds things ──
    { at: "Light is a wave in a field", field: ["thick", { thick: 0, rgb: [111, 182, 255] }], tempMarks: [BOIL, FREEZE] },
    { at: "That field is a force", field: ["water", { phase: "ice" }], tempMarks: [BOIL, { ...FREEZE, label: "ice: held in a crystal" }] },
    { at: "how it determines", field: ["water"], tempMarks: [BOIL, { ...FREEZE, label: "water: held loosely" }] },
    { at: "even what keeps", field: ["water", { bonds: true }] },
    { at: "like a liquid with no friction", field: ["thick", { thick: 0, rgb: [111, 182, 255] }], tempMarks: [BOIL, FREEZE] },
    // ── Frequency, then fire ──
    { at: "The hotter a thing", cam: TAT(480, 1.2), field: ["water", { phase: "boil" }], tempMarks: [{ ...BOIL, label: "hotter: a faster wave" }, FREEZE] },
    { at: "At a thousand degrees", offset: -0.6, cam: TAT(1100, 1.2), field: ["fire"], tempMarks: [M(1273, "1,000 °C", "visible light")] },
    { at: "fire shines", tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Energy: bonds break ──
    { at: "A faster wave carries", tempMarks: [M(1273, "1,000 °C", "a faster wave: more energy")] },
    { at: "And as that energy", offset: -0.4, cam: TAT(5000, 1.6), field: null, tempMarks: [M(6273, "6,000 °C", "bonds break")] },
    { at: "there are no molecules", tempMarks: [M(6273, "6,000 °C", "no molecules left")] },
    { at: "periodic table", tempMarks: [M(6273, "6,000 °C", "the periodic table, a gas")] },
    { at: "At tens of thousands", offset: -0.6, cam: TAT(30000, 1.6), tempMarks: [M(30000, "30,000 K", "atoms lose their electrons")] },
    { at: "This is plasma", tempMarks: [M(30000, "30,000 K", "plasma")] },
    // ── Light becomes matter (the two waves meet on "collide": the scene's own 2.5 s) ──
    { at: "At 6 billion degrees", offset: -0.6, cam: TAT(5e9, 2.5), field: ["pair", { t0: -6 }], tempMarks: [M(5.93e9, "6 billion K", "gamma rays")] },
    { at: "if they collide", offset: -1.9, field: ["pair", { labels: true }] },
    { at: "they will create", tempMarks: [M(5.93e9, "6 billion K", "electron + anti-electron")] },
    { at: "Light becomes matter", tempMarks: [M(5.93e9, "6 billion K", "light becomes matter")] },
    { at: "mass chart", tempMarks: [M(5.93e9, "6 billion K", "electron: the lightest with mass")] },
    // ── The proton, off the line (its two lines and the other nuclei: to build) ──
    { at: "The proton will be", offset: -0.5, cam: TAT(2e12, 4.2), dur: 3.5, ease: "gentle", field: ["thick", { thick: 0, rgb: [111, 182, 255] }], tempMarks: [M(1.08e13, "10 trillion K", "proton")] },
    // ── The strong force ──
    { at: "The universe is made of many fields", cam: TAT(1e12, 2.5), tempMarks: false },
    { at: "The strong force", field: ["thick", { thick: 1, name: "strong force" }] },
    { at: "but heated to", offset: -0.3, cam: TAT(2.5e12, 2.5), field: ["thick", { thick: [1, 0.12, 3], name: "strong force" }], tempMarks: [M(2e12, "2 trillion K", "the strong force lets go")] },
    { at: "Protons melt", tempMarks: [M(2e12, "2 trillion K", "a soup of quarks and gluons")] },
    // ── The weak force, then the two as one ──
    { at: "The weak force", offset: -0.4, cam: TAT(1e13, 3), field: ["electroweak", { u: 0, labels: true }], tempMarks: false },
    { at: "a thousand times hotter", offset: -0.5, cam: TAT(1.5e15, 3, 0.195, { glide: false }), dur: 5, ease: "gentle", field: ["electroweak", { u: [0, 1, 4], labels: true }] },
    { at: "can be considered one", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "one force: electroweak")] },
    // ── The Higgs ──
    { at: "The last stiff field", field: ["higgs"], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the Higgs field")] },
    { at: "what we call mass", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "mass")] },
    { at: "If you melt that field", field: ["higgs", { u: [0, 1, 3] }], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "melted: nothing weighs anything")] },
    { at: "That field has been frozen", field: ["higgs", { u: [1, 0, 2] }], tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "frozen since the Big Bang")] },
    { at: "hard enough", offset: -1.1, field: ["higgs", { hit: 0.6, hold: 7, labels: true }] },
    { at: "That dent is", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the Higgs boson")] },
    { at: "highest energy", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the highest energy reached in a lab")] },
  ],
};
