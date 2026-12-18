// =============================================================
// Scene: short-08-coldest — The coldest temperatures (the fire video): take two of 2026-12-02 (rec81, the author reading
// draft 3 of video/scripts/fire-2026-12-01.md back in their own words), the Short cut (video/short-08-coldest/
// edl-t2-short.py; notes in video/sources/2026-12-02/NOTES.md). The map, mass is energy (arrows marked E = mc² from the
// mass ruler across to the energy ruler), particles and light on the Compton line, where matter becomes light; then the
// energy ruler becomes a thermometer (temperature on its other side, the author's spoken note in rec80) and the camera
// walks down the Compton line from a billion degrees to the stars, the Sun, fire (a simulation, src/narr-fire.js, the
// author's design, 2026-12-02), the window where water is liquid, us, the CMB, and on down to the floor: the triangle's
// bottom corner, where a wavelength is as big as the universe.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.
//
// The thermometer reads E = kT, as the chart does everywhere (its hover, its temperature arrows, its liquid-water
// bracket); the chart's own temperature arrows are hidden here (`chartTemps: false`), the thermometer names them.
// A thing at temperature T glows brightest a little up the line (about 5 kT): the Sun's 5,800 K row is in the near
// infrared, its glow's peak in visible light.

const LOGK = 36.81;                                                 // log K at 1 g: E = kT
const mOf = (k) => Math.log10(k) - LOGK;                            // the height of a temperature
const ON = (m) => [+(-37.454 - m).toFixed(3), +m.toFixed(3)];      // the Compton line at that height
// a frame on the Compton line at a temperature: the point a little right of the middle, so the dashed guide from the
// thermometer on the left runs across to it
const AT = (k, span, o = {}) => { const [r, m] = ON(mOf(k)); return { r: r - 0.12 * span, m: m - 0.05 * span, span, glide: true, ...o }; };
const WATER = { line: "water" }, COMPTON = { line: "compton" };
const CROSS = { r: -9.52, m: -27.93 };
const PHOTON = { pic: "photon", chain: "photon", size: 96, spin: 1.6, slide: 1.4, along: -1,
  path: [[0, ...ON(-28.66)], [2.2, ...ON(-27.2)], [4.4, ...ON(-31.66)]] };
// E = mc²: arrows from the mass ruler (right) across to the energy ruler (left), at three heights of the frame
const MC2 = (rc, mc, span) => [-0.32, 0, 0.32].map((f, i) => ({ arrow: true, solid: true, width: 3, color: "#ffd54f",
  from: { r: rc + 0.36 * span, m: mc + f * span }, to: { r: rc - 0.33 * span, m: mc + f * span }, label: i === 1 ? "E = mc²" : undefined, delay: 0.15 * i }));
const FLOOR = { r: 28.14, m: -65.59 };   // the Compton line meets the Hubble radius: the triangle's bottom corner

const scene = {
  title: "The coldest temperatures",
  blurb: "The chart is also a thermometer: from a billion degrees at the gamma rays, down past the stars, fire, water and us, to the coldest anything in our universe can be.",
  start: { r: -2.2, m: -4.8, span: 84 },
  credits: 3,
  chartTemps: false,
  // always on the thermometer, as on the app's chart (the author, 2026-12-02)
  tempNotes: [{ k: 1.7e-7, label: "Bose–Einstein condensate" }, { k: 3.8e-11, label: "lowest temperature reached in a lab" }],
  backing: "Promises to Keep",   // (not "Universal": the author, 2026-12-02, "don't use it again")
  // the fire catching as the gas lights up (the only sound effect)
  sound: [{ at: "they glow", fx: "ignite", offset: -0.2 }],
  cues: [
    // ── The map ──
    // never a static open: a slow push towards the line of ordinary matter
    { at: "We started this journey", cam: { r: -4, m: -10, span: 62 }, dur: 9, ease: "gentle", drift: 0.02 },
    // the big axis names, as in the hook (the author, 2026-12-02)
    { at: "big chart", hl: [{ axis: "right", label: "mass" }, { axis: "bottom", label: "size", delay: 0.6 }] },
    { at: "this diagonal line", hl: [{ ...WATER, label: "the density of atoms" }] },
    // ── Mass is energy ──
    // both rulers through it: mass on the right, energy on the left (the author, 2026-12-02)
    { at: "But then", cam: { r: -9.0, m: -28.6, span: 15 }, dur: 2.6, units: true, unitsUntil: "also find light", hl: [WATER, { axis: "right", label: "mass" }] },
    { at: "speed of light squared", hl: [WATER, { axis: "right", label: "mass" }, ...MC2(-9.0, -28.6, 15)] },
    { at: "all mass is also energy", energyAxis: true, rulerName: "energy", hl: [WATER, { axis: "right", label: "mass" }, ...MC2(-9.0, -28.6, 15)] },
    { at: "don't really have a size", rulerName: false, hl: [WATER, { ...COMPTON, label: "a wavelength, not a size" }] },
    { at: "inversely proportional", hl: [WATER, { ...COMPTON, label: "all particles" }, { obj: "Electron", label: "the electron" }] },
    // ── Light ──
    { at: "also find light", cam: { r: -9.2, m: -28.8, span: 11, glide: true }, hl: [WATER, { ...COMPTON, label: "and light" }, PHOTON] },
    { at: "both a particle and a wave", spectrum: true },
    { at: "a line for matter", spectrum: false, cam: { r: -9.6, m: -28.3, span: 7, glide: true },
      hl: [{ ...WATER, label: "a line for matter" }, { ...COMPTON, label: "a line for light", delay: 0.8 }] },
    { at: "where they meet", hl: [{ ...WATER, label: "matter" }, { ...COMPTON, label: "light" }, { cross: CROSS }] },
    { at: "matter becomes light", hl: [WATER, COMPTON, { cross: CROSS }, { obj: "Gamma Ray", label: "gamma rays" }, { obj: "X-ray", label: "X-rays", delay: 0.3 }] },
    // ── The thermometer ──
    { at: "another twist", cam: AT(1e9, 12, { glide: false }), dur: 2.4, hl: [COMPTON] },
    { at: "Energy is also temperature", tempAxis: true, energyFade: 5, rulerName: "energy", hl: [COMPTON] },
    { at: "also a thermometer", rulerName: "temperature", hl: [{ ...COMPTON, label: "a thermometer" }] },
    { at: "right here at the gamma rays", rulerName: false, cam: AT(1e9, 8), tempMarks: [{ k: 1e9, label: "a billion degrees" }], hl: [COMPTON, { obj: "Gamma Ray", label: false, wide: { grow: 3 } }] },
    { at: "kelvin and Celsius", tempMarks: [{ k: 1e9, ruler: "1 billion K", label: "1 billion °C" }] },
    // Fahrenheit: close in on a billion degrees, 1 billion °F lit just under 1 billion K (the author, 2026-12-02: "it's
    // not very far from the other units"); °F stays where there's room, kelvins first; the camera only ever goes
    // down the line here (the author, 2026-12-02: back and forth at 1:00 was dizzying). On the horizontal frame the shot is
    // closer (`camWide`, three decades high): at the vertical one's height there was no room for 1 billion °F under
    // 1 billion K (the author, 2026-12-18: "we don't see F")
    { at: "Fahrenheit", cam: AT(7e8, 4), camWide: AT(7e8, 5.3), dur: 2, fTicks: { lit: [1e9] }, tempMarks: [{ k: 1e9, ruler: "1 billion K", label: "1 billion °C" }] },
    { at: "this hot", fTicks: true, tempMarks: [{ k: 1e9, label: "very few things this hot" }] },
    // ── Down the stars: one glide down the line ──
    { at: "A million degrees", cam: AT(1e6, 9), tempMarks: [{ k: 1e6, label: "a million degrees" }], hl: [COMPTON] },
    { at: "outer atmosphere of stars", tempMarks: [{ k: 1e6, label: "stars' outer atmospheres" }], hl: [COMPTON, { obj: "Soft X-ray", label: "X-rays", wide: { grow: 3 } }] },
    { at: "you find blue stars", offset: -0.9, cam: AT(8e3, 7), camWide: AT(8e3, 6.5),   // (closer on the horizontal frame: "blue stars" and "the Sun's surface" lay on each other)
      tempMarks: [{ k: 1e4, label: "blue stars" }], hl: [COMPTON] },
    { at: "our Sun", tempMarks: [{ k: 1e4, label: "blue stars" }, { k: 5800, ruler: "6,000 K", label: "the Sun's surface" }] },
    { at: "glowing brightly", hl: [COMPTON, { obj: "Visible Light", label: "what our eyes see", wide: { grow: 3 } }] },
    // ── Fire: the simulation, full screen (white balls on black; colour comes in on "they glow") ──
    { at: "If you take something", offset: -0.4, hold: 999, hl: [{ fire: { phase: "start" } }] },
    { at: "like wood", offset: 0, hold: 999, hl: [{ fire: { phase: "heat" }, instant: true }] },
    // behind the fire, the camera goes on down to the water window
    { at: "Some of that gas", cam: AT(320, 3.2, { glide: false }), dur: 3, tempAxis: true, tempMarks: false },
    { at: "they glow", offset: 0, hold: 999, hl: [{ fire: { phase: "color" }, instant: true, out: 0.9 }] },
    // ── The window for life ──
    { at: "Further down", hl: [COMPTON, { poly: [[-12, mOf(273.15)], [6, mOf(273.15)], [6, mOf(373.15)], [-12, mOf(373.15)]], fill: "#4fc3f7", opacity: 0.32 }],
      tempMarks: [{ k: 373.15, ruler: "100 °C" }, { k: 273.15, ruler: "0 °C" }] },
    { at: "water can be liquid", hl: [COMPTON, { poly: [[-12, mOf(273.15)], [6, mOf(273.15)], [6, mOf(373.15)], [-12, mOf(373.15)]], fill: "#4fc3f7", opacity: 0.32, label: "liquid water", labelAt: [-3.2, mOf(330) + 0.35] }] },
    { at: "look where it falls", cam: AT(320, 4.5), hl: [COMPTON, { obj: "Far Infrared", label: "infrared", wide: { grow: 3 } }] },
    { at: "You, me", tempMarks: [{ k: 310, ruler: "37 °C", label: "you" }] },
    { at: "everything warm", tempMarks: [{ k: 310, ruler: "37 °C", label: "you, me, the walls…" }] },
    // ── Colder ──
    { at: "Below zero", cam: AT(60, 6), tempMarks: [{ k: 273.15, ruler: "0 °C", label: "still infrared" }], hl: [COMPTON] },
    { at: "into the microwave", cam: AT(5, 7), hl: [COMPTON, { obj: "Microwave", label: "microwaves", wide: { grow: 3, label: false } }] },
    { at: "The whole universe", tempMarks: [{ k: 2.725, ruler: "2.7 K", label: "the whole universe" }] },
    { at: "cosmic microwave background", tempMarks: [{ k: 2.725, ruler: "2.7 K", label: "the cosmic microwave background" }] },
    // ── The floor: one long glide down the line to the bottom corner ──
    { at: "This is a log chart", cam: { ...AT(1e-12, 16), glide: false }, dur: 4.6, ease: "gentle", tempMarks: false,
      hl: [COMPTON, { text: "every square divides by 10\ncan't reach 0", sub: 0.85, at: [0.56, 0.3], screen: true, size: 17 }] },
    { at: "but there is a floor", cam: { r: FLOOR.r - 3.2, m: FLOOR.m + 1.2, span: 13 }, dur: 3.2, ease: "gentle", hl: [COMPTON, { line: "hubble" }] },
    { at: "bottom corner", hl: [COMPTON, { line: "hubble", label: "the size of the universe" }, { cross: FLOOR }] },
    { at: "as big as the universe", tempMarks: [{ k: 1.7e-29, ruler: "10⁻²⁹ K", label: "the floor" }] },
    { at: "Nothing in our universe", hl: [COMPTON, { line: "hubble" }, { cross: FLOOR }, { text: "nothing colder", at: [FLOOR.r - 5.5, FLOOR.m - 2.2], size: 22, color: "#ff8a80" }] },
    { at: "where the universe is heading", cam: { r: FLOOR.r - 4, m: FLOOR.m + 2, span: 16, glide: true }, dur: 6 },
    { at: "heat death", tempMarks: [{ k: 1.7e-29, ruler: "10⁻²⁹ K", label: "the heat death" }], drift: 0.03 },
  ],
};
// the YouTube thumbnail (scripts/narration-poster.mjs): the fire on its thermometer, "fire is the smoke"
scene.poster = { at: 93.6, cues: scene.cues };
export default scene;
