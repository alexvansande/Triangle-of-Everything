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
import OBJECTS from "../objects.json";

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
  // the little balls: a box of water at the mid-frame temperature, simulated (src/narr-balls.js), its photons the wave
  bare: { balls: true, wave: false },
  credits: 3,
  chartTemps: false,
  turn: { deg: 45, scale: TURN_SCALE, ceiling: "the black hole line", window: [273.15, 373.15] },
  // the chart's own labels would be tilted with it: none show, the thermometer's marks name things
  hideLabels: OBJECTS.map(o => o.name),
  iconBoost: { from: -40, k: 0.6 },
  backing: "Soaring",
  cues: [
    // ── The water window: from the whole turned triangle down to a thin slice of its upright edge ──
    { at: "In this small window", offset: -60, cam: TAT(290, 1.5, 0.195, { glide: false }), dur: 30, ease: "gentle", energyAxis: true, tempAxis: true, energyFade: 0 },
    { at: "water can be liquid", tempMarks: [BOIL, { ...FREEZE, label: "liquid water" }] },
    { at: "Some things only exist here", tempMarks: [BOIL, { ...FREEZE, label: "waves · currents" }] },
    { at: "most of the life", tempMarks: [BOIL, { ...FREEZE, label: "and most of life" }] },
    { at: "emits light", tempMarks: [BOIL, FREEZE, M(310.15, "37 °C", "you: glowing in infrared")] },
    // ── Boiling, glowing ──
    { at: "Turn up the heat", cam: TAT(480, 1.2), tempMarks: [{ ...BOIL, label: "water boils" }, FREEZE] },
    { at: "Keep going", cam: TAT(900, 1.1), tempMarks: [M(973, "700 °C", "things start to glow")] },
    { at: "fire shines", cam: TAT(1500, 1.2), tempMarks: [M(1273, "1,000 °C", "fire")] },
    // ── Everything a gas ──
    { at: "we are past the boiling point", offset: -2.2, cam: TAT(5000, 1.6), tempMarks: [M(6273, "6,000 °C", "everything has boiled")] },
    { at: "The shaking is now stronger", tempMarks: [M(6273, "6,000 °C", "bonds between atoms break")] },
    { at: "just loose atoms", tempMarks: [M(6273, "6,000 °C", "loose atoms")] },
    { at: "periodic table", tempMarks: [M(6273, "6,000 °C", "the periodic table, a gas")] },
    // ── Plasma ──
    { at: "atoms lose their grip", offset: -2.2, cam: TAT(11000, 1.6), tempMarks: [M(10273, "10,000 °C", "atoms lose their electrons")] },
    { at: "Now it's plasma", tempMarks: [M(10273, "10,000 °C", "plasma")] },
    { at: "what stars are made of", tempMarks: [M(5772, "5,500 °C", "the Sun's surface"), M(3e4, "30,000 K", "blue stars")] },
    { at: "its glow has moved", tempMarks: [M(10273, "10,000 °C", "glows in ultraviolet")] },
    // ── The Sun's core ──
    { at: "At a few million degrees", offset: -1.2, cam: TAT(1.2e7, 2.5), tempMarks: [M(1.57e7, "15 million K", "the core of the Sun")] },
    { at: "shines in", tempMarks: [M(1.57e7, "15 million K", "glows in X-rays")] },
    // ── A giant star's last seconds: light makes matter, nuclei break ──
    { at: "Past a billion degrees", offset: -1.2, cam: TAT(4e9, 2.5), tempMarks: [M(3e9, "3 billion K", "a giant star's last seconds")] },
    { at: "The glow is in gamma", tempMarks: [M(3e9, "3 billion K", "glows in gamma rays")] },
    { at: "turns into matter", tempMarks: [M(5.93e9, "6 billion K", "light makes electrons")] },
    { at: "The force of the shaking", tempMarks: [M(1e10, "10 billion K", "heat beats the strong force")] },
    { at: "They break into", tempMarks: [M(1e10, "10 billion K", "nuclei break apart")] },
    // ── Protons melt; the hottest thing ever made ──
    { at: "two trillion degrees", offset: -1.4, cam: TAT(2.5e12, 2.5), tempMarks: [M(2e12, "2 trillion K", "protons and neutrons melt")] },
    { at: "soup of quarks", tempMarks: [M(2e12, "2 trillion K", "a soup of quarks and gluons")] },
    { at: "We have seen this", tempMarks: [M(2e12, "2 trillion K", "protons melt"), M(5.5e12, "5 trillion K", "hottest ever made: the LHC")] },
    // ── Mass melts: the weak force and electromagnetism become one ──
    { at: "thousand times hotter", offset: -0.6, cam: TAT(1.5e15, 2.5), tempMarks: false },
    { at: "Mass", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "mass melts")] },
    { at: "Every force has a carrier", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "every force has a carrier")] },
    { at: "carried by two particles", tempMarks: [M(1e15, "10¹⁵ K", "the W and the Z: heavy")] },
    { at: "barely reaches", tempMarks: [M(1e15, "10¹⁵ K", "reach: 1/1000 of a proton")] },
    { at: "Above", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "above: W and Z weigh nothing")] },
    { at: "one force", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "electroweak: one force")] },
    { at: "forces are now three", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "four forces → three")] },
    // ── Only theory: one long glide through the empty part of the line ──
    { at: "From here up", cam: TAT(2e28, 4, 0.195, { glide: false }), dur: 12, ease: "gentle", tempMarks: [M(1.86e15, "2 × 10¹⁵ K", "beyond our experiments")] },
    { at: "our best guess", tempMarks: false },
    { at: "the X and the Y", tempMarks: [M(1.1e29, "10²⁹ K", "X and Y: a guess")] },
    { at: "strong force joins", tempMarks: [M(1.1e29, "10²⁹ K", "the strong force joins?")] },
    { at: "One single force", tempMarks: [M(1.1e29, "10²⁹ K", "one force + gravity: a guess")] },
    // ── The ceiling ──
    { at: "Finally", cam: TAT(1e31, 3.5, 0.195, { glide: false }), dur: 3.5, tempMarks: false },
    { at: "Planck temperature", tempMarks: [M(1e32, "10³² K", "the Planck temperature")] },
    { at: "this whole time", tempMarks: [M(1e30, "10³⁰ K", "more energy, shorter wave")] },
    { at: "relativity sets a limit", tempMarks: [M(1e32, "10³² K", "the limit")] },
    { at: "any more energy", tempMarks: [M(1e32, "10³² K", "any more: a black hole")] },
    { at: "What happens here", cam: TAT(3e31, 3), dur: 8, tempMarks: [M(1e32, "10³² K", "unknown")] },
    { at: "If anything was ever", tempMarks: [M(1e32, "10³² K", "the Big Bang's first instant?")] },
  ],
};
