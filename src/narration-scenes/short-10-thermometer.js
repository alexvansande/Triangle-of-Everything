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
  title: "Up the thermometer",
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
  bare: { balls: true, wave: false },
  tempNotes: [
    { k: 195, label: "dry ice" }, { k: 273.15, label: "ice melts" }, { k: 310.15, label: "your body" }, { k: 373.15, label: "water boils" },
    { k: 600.6, label: "lead melts" }, { k: 798, label: "things start to glow" }, { k: 1337, label: "gold melts" }, { k: 1811, label: "iron melts" },
    { k: 3695, label: "tungsten melts" }, { k: 5772, label: "the Sun's surface" }, { k: 1e4, label: "plasma" }, { k: 3e4, label: "lightning" },
    { k: 1e6, label: "the Sun's corona" }, { k: 1.57e7, label: "the Sun's core" }, { k: 1.5e8, label: "fusion reactors" }, { k: 3e9, label: "a star about to explode" },
    { k: 5.93e9, label: "electron" }, { k: 1e10, label: "nuclei break apart" }, { k: 1e11, label: "the heart of a supernova" }, { k: 2e12, label: "protons melt" },
    { k: 5.5e12, label: "hottest made in a lab (LHC)" }, { k: 1.08e13, label: "proton" }, { k: 1.86e15, label: "the Higgs field" },
  ],
  credits: 3,
  chartTemps: false,
  // (`point`: the electron's place on the line, 6 billion K, where the two lines leave and the chart turns back upright)
  turn: { deg: 45, scale: TURN_SCALE, ceiling: "the black hole line", window: [273.15, 373.15], point: { r: -10.414, m: -27.04 }, pointName: "electron", revealDur: 2.6 },
  iconBoost: { from: -40, k: 0.6 },
  backing: "Soaring",
  // The cut of 2026-12-09 afternoon (rec92, "From 0 to higgs"): video 1, from ice to the quark soup and the question of
  // the Higgs. The first take's cues, up to the Planck temperature, are in git (8284b9c2) for video 2.
  cues: [
    // ── Ice, then the water window ──
    { at: "This is ice", energyAxis: true, tempAxis: true, energyFade: 0, tempMarks: [M(263.15, "−10 °C", "ice")] },
    { at: "If you warm it", cam: TAT(290, 1.5, 0.195, { glide: false }), dur: 5, ease: "gentle", tempMarks: [{ ...FREEZE, label: "ice melts" }] },
    { at: "small window", tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Some things only exist", tempMarks: [BOIL, { ...FREEZE, label: "waves · currents" }] },
    { at: "Waves", balls: { wave: 1 } },
    { at: "currents", balls: { wave: 0.45, current: 1 } },
    { at: "A boat only", tempMarks: [BOIL, { ...FREEZE, label: "boats" }] },
    { at: "most of the life", tempMarks: [BOIL, { ...FREEZE, label: "and most of life" }] },
    { at: "Freeze or boil", balls: { wave: 0, current: 0.3 } },
    { at: "not the only waves", balls: { wave: 1 } },
    { at: "Everything at this temperature", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "you: glowing in infrared")] },
    { at: "makes little waves", balls: { wave: 0, light: 1 } },
    { at: "is a particle", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "each wave: a photon")] },
    { at: "The hotter a", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "hotter: a shorter wave")] },
    // ── Boiling, glowing ──
    { at: "Past a hundred degrees", cam: TAT(480, 1.2), tempMarks: [{ ...BOIL, label: "water boils" }, FREEZE] },
    { at: "Keep going", cam: TAT(900, 1.1), tempMarks: [M(973, "700 °C", "things start to glow")] },
    { at: "fire shines", cam: TAT(1500, 1.2), tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Loose atoms ──
    { at: "At about six thousand", offset: -1.2, cam: TAT(5000, 1.6), tempMarks: [M(6273, "6,000 °C", "bonds between atoms break")] },
    { at: "there are no materials", tempMarks: [M(6273, "6,000 °C", "no materials left")] },
    { at: "periodic table", tempMarks: [M(6273, "6,000 °C", "the periodic table, a gas")] },
    // ── Plasma ──
    { at: "And at 10", offset: -0.8, cam: TAT(11000, 1.6), tempMarks: [M(10273, "10,000 °C", "atoms lose their electrons")] },
    { at: "This is plasma", tempMarks: [M(10273, "10,000 °C", "plasma"), M(5772, "5,500 °C", "the Sun's surface")] },
    { at: "glows in ultraviolet", tempMarks: [M(10273, "10,000 °C", "glows in ultraviolet")] },
    { at: "The core of the Sun", offset: -0.8, cam: TAT(1.2e7, 2.5), tempMarks: [M(1.57e7, "15 million K", "the core of the Sun")] },
    { at: "in X", tempMarks: [M(1.57e7, "15 million K", "glows in X-rays")] },
    // ── Light makes matter ──
    { at: "get to a billion", offset: -0.8, cam: TAT(5e9, 2.5), tempMarks: [M(1e9, "1 billion K", "gamma rays")] },
    { at: "If two photons collide", tempMarks: [M(5.93e9, "6 billion K", "two photons → electron + anti-electron")] },
    { at: "Light becomes matter", tempMarks: [M(5.93e9, "6 billion K", "light becomes matter")] },
    { at: "meet again", tempMarks: [M(5.93e9, "6 billion K", "and matter becomes light")] },
    { at: "Up to this point", tempMarks: [M(5.93e9, "6 billion K")] },
    // the two lines out of the electron's point, then the turn to the real chart: the line we climbed is its diagonal
    // (the author, 2026-12-09: "it's all too fast. First talk about it and show the two orthogonal lines. Then after a
    // few seconds we rotate everything 45°": the lines stay through the two sentences about them, each swelling as it
    // is named, and the chart turns only on "all the matter we know", then stays upright for three seconds, into the next line, before it turns back)
    { at: "Here we have mass", reveal: "mass" },
    { at: "Here we have size", reveal: "size" },
    { at: "Everything on this line", reveal: "massLit" },
    { at: "Everything on this one", reveal: "sizeLit" },
    { at: "All the matter", offset: -0.3, reveal: "turn", cam: { r: -9.6, m: -25.6, span: 12 }, dur: 2.6, ease: "gentle" },
    // ── Nuclei break, protons melt ──
    { at: "The same heat", offset: 0.9, reveal: "back", cam: TAT(1.3e10, 2.5, 0.195, { glide: false }), dur: 2.6, ease: "gentle", tempMarks: [M(1e10, "10 billion K", "nuclei break apart")] },
    { at: "At 2 trillion", offset: 0.4, cam: TAT(2.5e12, 2.5), tempMarks: [M(2e12, "2 trillion K", "protons and neutrons melt")] },
    { at: "quarks and gluons", tempMarks: [M(2e12, "2 trillion K", "a soup of quarks and gluons")] },
    { at: "A gluon is", tempMarks: [M(2e12, "2 trillion K", "gluons carry the strong force")] },
    { at: "Three quarks make", tempMarks: [M(2e12, "2 trillion K", "3 quarks: 1% of a proton")] },
    { at: "The rest is", tempMarks: [M(2e12, "2 trillion K", "99%: the gluons' energy")] },
    // ── Up to the Higgs ──
    { at: "So where does", cam: TAT(1.5e15, 3, 0.195, { glide: false }), dur: 9, ease: "gentle", tempMarks: false },
    { at: "called the Higgs", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "the Higgs field")] },
  ],
};
