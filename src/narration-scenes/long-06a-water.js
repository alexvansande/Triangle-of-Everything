// Long video 4, chapter 1: from the fish to the electron (rec117, the author's take of 2026-12-29), horizontal, all of it on the 3D
// number line: the first half minute of short-12-forces-melt-3d, then what short-11-temperature-chart says up to the mass chart. The
// flight stays at water's temperatures until the voice leaves them, climbs through heat, fire, molecules, atoms and plasma to the
// electron (the author, 2026-12-30: "since 0:41 to 1:41 we should do an animation more similar to the rest of the video (like 0:33) where
// the number line is in 3d and moving up the temperature"), and never goes flat: the size chart, the proton off the line and the other
// nuclei are the same 3D line, the camera turning off it as they come ("keep some perspective … rotate the camera a little bit so that it's
// not aligned with the Compton line anymore"). It ends where long-06b-chart, the same chart in src/narr-chart3d.js, takes over: `HAND`.
import base from "./short-12-forces-melt-3d.js";
import chart from "./short-11-temperature-chart.js";
const pick = (at, to, o = {}) => ({ ...base.cues.find(c => c.at === at), at: to, ...o });
const EM = [0, 229, 255], M = (k, ruler, label = "") => ({ k, ruler, label });
const GOLDW = [255, 214, 102];
// a place `off` powers of ten to the right of the line, at 10^k kelvin; and the camera both chapters have as one becomes the other
const LN = (k, off) => ({ r: +(-k - 0.644 + off * Math.SQRT1_2).toFixed(3), m: +(k - 36.81 + off * Math.SQRT1_2).toFixed(3) });
export const HAND = { t: 127.633, a: { r: -11.7, m: -22.3, d: 5.6, yaw: -17, pitch: 46 }, b: { r: -10.6, m: -21.9, d: 7.4, yaw: -13, pitch: 48 }, dur: 3.2 };
export default { ...base, title: "What is water to a fish", captionBottomWide: "6%", credits: 0, creditsAfter: undefined, poster: undefined,
  // (the names along the line: the other video's, with more of them where this one goes slowly; none of the particles' until they are said)
  tempNotes: [...chart.tempNotes.filter(n => n.k > 300 && n.k < 5.9e9 && !["your body", "water boils", "plasma"].includes(n.label)), { k: 5.93e9, label: "electron" }, { k: 2.5e10, label: "up quark" }, { k: 5.45e10, label: "down quark" }, { k: 1.1e12, label: "strange quark" }, { k: 1.5e13, label: "charm quark" }, { k: 4.9e13, label: "bottom quark" }, { k: 2.0e15, label: "top quark" }],
  borders3: [...base.borders3.slice(0, 3), { k: 1e4, txt: "PLASMA" }],
  sound: [
    { at: "What is water", fx: "swish", offset: 0.2 }, { at: "it lives on it", fx: "bubble" }, { at: "also a carrier", fx: "swish" }, { at: "a fish probably", fx: "glug" },
    { at: "And water only exists", fx: "drops", offset: 0.3 }, { at: "And water only exists", fx: "bubble", offset: -1.2 }, { at: "it crystallizes", fx: "crack", offset: -0.2 }, { at: "Above a hundred", fx: "boil", offset: 0.2 }, { at: "Above a hundred", fx: "hiss", offset: 2.6 },
    { at: "gives off heat", fx: "swish" }, { at: "So this is also a wavelength", fx: "whoosh" }, { at: "why fire shines", fx: "boil", offset: -0.2 }, { at: "also an energy", fx: "swish" },
    { at: "bonds break", fx: "drop", offset: 0.4 }, { at: "lose their electrons", fx: "drop", offset: 0.4 }, { at: "At six billion", fx: "whoosh", offset: -0.2 }, { at: "they collide", fx: "boom", offset: 0.25, gain: -10 }, { at: "every fundamental particle", fx: "wind", offset: -0.4 }, { at: "Its mass is up", fx: "drop" }, { at: "its size down there", fx: "drop" }, { at: "was never a", fx: "whoosh", offset: -0.4 }, { at: "This is where the proton", fx: "drop", offset: 0.3 }, { at: "and here it is with", fx: "swish" }],
  cues: [
    { t: -9, energyAxis: true, glowAxis: false },   // (under water from the first frame: nothing of the map fades out behind it)
    base.cues.find(c => c.t === 0),
    pick("also a carrier", "also a carrier", { k3d: 0.9 }), pick("a fish probably", "a fish probably", { k3d: 1.35 }),
    // ── up through the surface: the line, and the fish under it; ice over it; and what boiling does to both ──
    { at: "even know it exists", offset: 0.7, field: ["lake", { arrows: true }], dive3: { dur: 4.6 }, k3d: 1.75 },
    { at: "And water only exists", offset: 0.9, axis3: true, k3d: 2.08 },
    { at: "brief temperature range", offset: 0, big3: ["TEMPERATURE", -12], marks: base.cues.find(c => c.at === "And water only exists").marks },
    { at: "Below it", offset: 0.1, field: ["lake", { phase: "ice" }], marks: base.cues.find(c => c.at === "Below zero").marks, k3d: 2.3 },
    { at: "Above a hundred", offset: 0, field: ["lake", { phase: "boil", gone: 3.75 }], marks: base.cues.find(c => c.at === "Above a hundred").marks, k3d: 2.4 },
    { at: "The force that decides", offset: -0.2, field: ["thick", { thick: 0, rgb: EM, solid: true }], k3d: 2.47 },
    { at: "is mostly the electromagnetic", offset: -0.1, field: ["thick", { thick: 0, rgb: EM, solid: true, name: "electromagnetic field" }], k3d: 2.50 },
    { at: "depending on the temperature", k3d: 2.53 },
    // ── a temperature chart: the numbers' own name along the line; then the stretch where life is ──
    { at: "So this is a temperature", offset: -0.1, big3: ["TEMPERATURE", -12], k3d: 2.55 },
    { at: "Most of the life", offset: -0.2, field: ["water"], waterOut3: true, range3: [273.15, 373.15], marks: [M(310.15, "37 °C", "life as we know it")], k3d: 2.57 },
    // ── heat is light: a warm block over the field, and the rings it sends out ──
    { at: "gives off heat", offset: -0.5, field: ["glow", {}], marks: [M(310.15, "37 °C", "gives off heat")], k3d: 2.60 },
    { at: "a kind of light", offset: -0.3, marks: [M(310.15, "37 °C", "infrared light")] },
    { at: "Actually, everything", offset: -0.2, range3: null, marks: [], k3d: 2.66 },
    { at: "the hotter it is", offset: -0.3, field: ["glow", { shown: true }], k3d: 2.76 },
    { at: "So this is also a wavelength", offset: -0.1, rail3: "wavelength", big3: ["WAVELENGTH", 43], k3d: 2.92 },
    { at: "a thousand degrees", offset: -0.4, marks: [M(1273.15, "1,000 °C", "visible light")], k3d: 3.06 },
    { at: "why fire shines", offset: -0.4, field: ["glow", { shown: true, fire: 0 }], marks: [M(1273.15, "1,000 °C", "fire")], k3d: 3.15 },
    { at: "A faster wave", offset: -0.1, marks: [M(1273.15, "1,000 °C", "more energy")], k3d: 3.24 },
    { at: "So this is also an energy", offset: -0.1, rail3: "energy", big3: ["ENERGY", -14, [255, 217, 160]], marks: [], k3d: 3.35 },
    // ── the sea of blue balls, its dents shallower and shallower ──
    { at: "So this is also an energy", offset: 0.6, field: ["bonds", { stage: 0, names: true, fire0: 1 }] },
    { at: "bonds break", offset: -0.1, field: ["bonds", { shown: true, stage: [0, 1, 4.6], names: true }], k3d: 3.60 },
    { at: "Past six thousand", offset: 0, marks: [M(6273, "6,000 °C", "no molecules")], k3d: 3.70 },
    { at: "molecules any more", offset: 0.4, field: ["bonds", { shown: true, stage: 1, names: true }], k3d: 3.82 },
    { at: "At ten thousand", offset: -0.1, marks: [M(1e4, "10,000 K", "≈ 10,000 °C")], k3d: 3.92 },
    { at: "Atoms lose their", offset: -0.1, field: ["bonds", { shown: true, stage: [1, 2, 2.6], names: true }], marks: [M(1e4, "10,000 K", "atoms come apart")], k3d: 4.0 },
    { at: "This is now plasma", offset: 0.4, field: ["bonds", { shown: true, stage: 2, names: true }], marks: [], k3d: 4.35 },
    // ── light becomes matter ──
    { at: "At six billion", offset: -0.9, k3d: 4.75, marks: [] },
    { at: "At six billion", offset: 0.3, field: ["pair", { at: 4.35, from: 1.0, cx: 10, out: 11.9 }], exact3: true },
    { at: "so energetic", offset: 0.4, marks: [M(5.93e9, "5.9 billion K", "gamma rays")], k3d: 9.62 },
    { at: "they will create", offset: -0.1, marks: [M(5.93e9, "5.9 billion K", "electron")], k3d: 9.70 },
    { at: "Light becomes matter", offset: -0.1, marks: [M(5.93e9, "5.9 billion K", "matter")], k3d: 9.76 },
    { at: "So this is also a mass", offset: -0.1, rail3: "mass", big3: ["MASS", -30, [255, 179, 138]], k3d: 9.86 },
    { at: "and in here we have", offset: -0.4, marks: [], k3d: 9.95 },
    // ── the same line a little higher up: it is a size chart too; then the proton has two places on it, and is on neither ──
    { at: "and in here we have", offset: 0.5, field: ["nuclei", {}], cam4: { ...LN(11.2, 1.15), d: 4.1, yaw: -45, pitch: 42, dur: 4.2 } },
    { at: "that has mass", offset: 0.5, k3d: 10.3 },
    { at: "For every particle", offset: 0.2, cam4: { ...LN(11.7, 1.15), d: 3.9, yaw: -45, pitch: 43, dur: 5 }, k3d: 10.45 },
    { at: "So this is also a size", offset: -0.1, big3: ["SIZE", 58, [150, 240, 200], 17, -30], k3d: 10.75 },
    { at: "But the proton", offset: -0.2, cam4: { ...LN(12.5, 0.95), d: 3.0, yaw: -45, pitch: 44, dur: 3.6 }, k3d: 11.15 },
    { at: "Its mass is up", offset: 0, marks: [M(10 ** 13.033, "11 trillion K", "a proton's mass")], k3d: 11.45 },
    { at: "its size down there", offset: 0, marks: [M(10 ** 13.033, "11 trillion K", "a proton's mass"), M(10 ** 12.416, "0.9 fm", "a proton's size")], k3d: 11.6 },
    { at: "They are separate", offset: 0, cam4: { ...LN(12.7, 0.85), d: 2.8, yaw: -41, pitch: 43, dur: 5 }, k3d: 11.7 },
    { at: "was never a", offset: -0.25, gridIn3: true },
    { at: "was never a", offset: -0.7, railsOut3: true, axes3: { on: 1, side: 1, dur: 1.6 }, cam4: { r: -13.1, m: -23.6, d: 3.0, yaw: -25, pitch: 42, dur: 3.6 }, k3d: 11.8 },
    { at: "This is where the proton", offset: -0.35, field: ["nuclei", { proton: 0.1, lines: 0.8, still: 1.5 }], marks: [M(10 ** 13.033, "a proton's mass"), M(10 ** 12.416, "a proton's size")], news3: { r: -13.06, m: -23.777 }, k3d: 11.9 },
    { at: "off the line", offset: 0.5, cam4: { r: -12.75, m: -23.1, d: 3.9, yaw: -21, pitch: 43, dur: 1.5 } },
    { at: "and here it is with", offset: -0.1, field: ["nuclei", { proton: -9, lines: -9, still: -9, nuclei: 0.1 }], marks: [], cam4: { ...HAND.a, dur: HAND.t - 124.733 }, k3d: 12.0 },
    { t: HAND.t, cam4: { ...HAND.b, dur: HAND.dur }, k3d: 12.1 },
  ] };
