// Long video 4, chapter 1: from the fish to the electron (rec117, the author's take of 2026-12-29), horizontal, all of it on the 3D
// number line: the first half minute of short-12-forces-melt-3d, then what short-11-temperature-chart says up to the mass chart. The
// flight stays at water's temperatures until the voice leaves them, climbs through heat, fire, molecules, atoms and plasma to the
// electron, and ends looking straight down: the flat chart of long-06b-chart (the author, 2026-12-30: "since 0:41 to 1:41 we should do an
// animation more similar to the rest of the video (like 0:33) where the number line is in 3d and moving up the temperature").
import base from "./short-12-forces-melt-3d.js";
import chart from "./short-11-temperature-chart.js";
const pick = (at, to, o = {}) => ({ ...base.cues.find(c => c.at === at), at: to, ...o });
const EM = [0, 229, 255], M = (k, ruler, label = "") => ({ k, ruler, label });
const GOLDW = [255, 214, 102];
export default { ...base, title: "What is water to a fish", captionBottomWide: "6%", credits: 0, creditsAfter: undefined, poster: undefined,
  // (the names along the line: the other video's, with more of them where this one goes slowly; none of the particles' until they are said)
  tempNotes: [...chart.tempNotes.filter(n => n.k > 300 && n.k < 5.9e9 && !["your body", "water boils", "plasma"].includes(n.label)), { k: 5.93e9, label: "electron" }, { k: 2.5e10, label: "up quark" }, { k: 5.45e10, label: "down quark" }, { k: 1.1e12, label: "strange quark" }, { k: 1.5e13, label: "charm quark" }],
  borders3: [...base.borders3.slice(0, 3), { k: 1e4, txt: "PLASMA" }],
  sound: [
    { at: "What is water", fx: "swish", offset: 0.2 }, { at: "it lives on it", fx: "bubble" }, { at: "also a carrier", fx: "swish" }, { at: "a fish probably", fx: "glug" },
    { at: "And water only exists", fx: "drops", offset: 0.3 }, { at: "it crystallizes", fx: "crack", offset: -0.2 }, { at: "Above a hundred", fx: "boil", offset: 0.2 }, { at: "Above a hundred", fx: "hiss", offset: 2.6 },
    { at: "gives off heat", fx: "swish" }, { at: "So this is also a wavelength", fx: "whoosh" }, { at: "why fire shines", fx: "boil", offset: -0.2 }, { at: "also an energy", fx: "swish" },
    { at: "bonds break", fx: "drop", offset: 0.4 }, { at: "lose their electrons", fx: "drop", offset: 0.4 }, { at: "At six billion", fx: "whoosh", offset: -0.2 }, { at: "they collide", fx: "boom", offset: 0.25, gain: -10 }, { at: "every fundamental particle", fx: "wind", offset: -0.4 }],
  cues: [
    base.cues.find(c => c.t === 0),
    pick("also a carrier", "also a carrier", { k3d: 0.9 }), pick("a fish probably", "a fish probably", { k3d: 1.35 }),
    pick("And water only exists", "And water only exists", { k3d: 2.08 }),
    { at: "And water only exists", offset: 1.6, axis3: true, big3: ["TEMPERATURE", -12] },
    pick("Below zero", "Below it", { k3d: 2.3 }), pick("Above a hundred", "Above a hundred", { k3d: 2.4 }),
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
    // ── up, to look straight down on the line: the flat chart takes over from here ──
    { at: "and in here we have", offset: -0.1, top3: { view: { k: 11, sx: 0.3798, sy: 0.5797, h: 199.7, roll: 0 }, from: 0, to: 1, dur: 3.9 } },
    { at: "that has mass", offset: 0.5, k3d: 10.3 },
  ] };
