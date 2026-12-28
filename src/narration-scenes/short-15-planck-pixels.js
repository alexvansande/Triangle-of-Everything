// =============================================================
// Scene: short-15-planck-pixels — "It's all just pixels" (rec115, the author's take of 2026-12-28, second half; the cut is
// video/short-15-planck-pixels/edl.py, the script video/scripts/planck-units-2026-12-28.md, notes in video/sources/2026-12-28/NOTES.md).
// The author's picture: at the bottom of it all a living screen, an imperfect honeycomb of cells that light up; a particle is a
// pattern going in circles on it, one cell a frame, and seen with time as the third dimension a spiral, and from the side a wave.
// All of that is src/narr-planck.js (`spin:` phases, `overlay: "planck"`). At the end the chart itself turns over.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.
const APEX = [-32.79, -4.66], PLANCK = { mark: APEX, label: "Planck point", place: "left", color: "#ffffff" };
const COMPTON = { line: "compton" };

export default {
  title: "It’s all just pixels",
  blurb: "One Planck is the smallest size, but the highest temperature. Maybe we are measuring everything upside down.",
  overlay: "planck",
  start: { r: -2.2, m: -4.8, span: 84 },
  icons: "all", pbhWindow: false, credits: 3,
  backing: "Dreamer",
  sound: [{ at: "but it’s not In", fx: "drop", offset: 0.1 }],
  cues: [
    { t: 0, labels: false, quiet: true, cam: { r: -5, m: -4.8, span: 66 }, dur: 5, ease: "gentle", hl: [{ line: "triangle", delay: 0.5 }] },
    { at: "One Planck length", offset: -0.4, spin: "scales", clear: true, quiet: true, cam: { r: -10, m: -14, span: 44 }, dur: 17, ease: "gentle" },
    { at: "One Planck length", offset: 0, spin: "sLen" }, { at: "One Planck time", spin: "sTime" }, { at: "one Planck of temperature", spin: "sTemp" }, { at: "and one Planck mass", spin: "sMass" }, { at: "just in the middle", spin: "sMid" },
    { at: "measuring everything wrong", spin: "wrong" },
    // ── mass, which is nearly all energy
    { at: "See here we are", offset: -0.5, spin: "sOff", labels: true, units: true, cam: { obj: "Proton", span: 8 }, dur: 3, ease: "gentle", hl: [{ axis: "right", label: "mass" }] },
    { at: "inside a proton", offset: 0, spin: "proton", clear: true },
    { at: "most of its mass", spin: "most" }, { at: "but actually the energy", spin: "gluons" },
    { at: "So most of the stuff", offset: 0, units: false, quiet: true, cam: { r: -16, m: -21, span: 9 }, dur: 7, ease: "gentle" },
    { at: "So we should really", offset: -0.2, spin: "stuff2", energyAxis: true, hl: [COMPTON] },
    // ── up the line to where one Planck of energy is
    { at: "But one Planck of energy", offset: -0.2, quiet: true, cam: { r: -31.4, m: -5.4, span: 7 }, dur: 4, ease: "gentle", hl: [COMPTON, PLANCK] },
    { at: "So maybe we should not", quiet: true, cam: { r: -31.9, m: -4.9, span: 4.6 }, dur: 4.4, ease: "gentle", hl: [COMPTON, PLANCK, { text: "1 ÷ energy ?", at: [0.5, 0.13], screen: true, size: 34, color: "#ffd54f", delay: 1.6 }] },
    { at: "Everything in the universe", offset: -0.2, spin: "wave", energyAxis: false, clear: true, quiet: true, cam: { r: -31.9, m: -4.9, span: 4.2 }, dur: 60, ease: "gentle" },
    { at: "The more energy it has", spin: "faster" },
    { at: "So the inverse", offset: 0.6, spin: "size" },
    // ── not a computer
    { at: "Now despite this", spin: "toy" },
    { at: "is not some kind", spin: "not" },
    { at: "But it can be", spin: "useful" },
    // ── down to the living screen
    { at: "If we zoom all", offset: -0.7, spin: "dive" },
    { at: "you see the particles", offset: -0.5, spin: "field" },
    { at: "And that patterns", spin: "frame" }, { at: "speed of light This", spin: "light" }, { at: "This shows naturally", spin: "limit" }, { at: "it’s the speed limit", spin: "slimit" },
    // ── a particle: a pattern in a circle; more energy, a smaller one
    { at: "Here we have a", offset: 0, spin: "ring" },
    { at: "That’s a particle", spin: "isp" }, { at: "The circle is", spin: "isz" },
    { at: "The more energy it has the faster it goes", offset: 0.6, spin: "faster2" }, { at: "so it needs a", offset: 0.3, spin: "smaller" }, { at: "can be is one pixel", offset: 0.4, spin: "one" }, { at: "This is the hottest", spin: "hot" },
    // ── and time
    { at: "And if you could see", offset: 0.6, spin: "time" }, { at: "spirals going through", spin: "spiral" }, { at: "And from the side", spin: "side" },
    { at: "And we can also", offset: 0.4, spin: "frames" }, { at: "its wavelength we", spin: "wl" }, { at: "its frequency its", spin: "fq" }, { at: "its size So", spin: "sz" },
    // ── the chart, turned over
    { at: "So the chart was", offset: -0.7, spin: "back", labels: false, quiet: true, cam: { r: -2.2, m: -4.8, span: 78 }, dur: 0.05, ease: "gentle", drift: 0 },
    { at: "was really upside", offset: 0, spin: "flip", quiet: true, cam: { r: -2.2, m: -4.8, span: 74 }, dur: 14, ease: "gentle" },
    { at: "chart of mass energy", spin: "names" }, { at: "energy temperature wavelength", spin: "nEn" }, { at: "temperature wavelength but", spin: "nTe" }, { at: "wavelength but it’s", spin: "nWa" },
    { at: "but it’s not", offset: 0.2, spin: "nope" },
    { at: "deep down", offset: -0.4, spin: "pixels" },
    { at: "a measure of pixels", spin: "last" },
  ],
};
