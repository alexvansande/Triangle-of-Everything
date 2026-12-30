// Long video 4, chapter 3: from the proton to the bang (rec117): the climb of short-12-forces-melt-3d on the new words, horizontal.
// It starts on the whole chart, far away, as long-06b-chart left it (`FAR`, with that chart's own picture on the ground, `decal3`) and dives to
// the proton's place on the temperature line, turning on the way: one chart (the author, 2026-12-30: "truly transition it by zooming in and rotating").
// It ends on white, a few seconds of it, where the Big Bang starts (the author, in the take: "wait a few seconds … turns white").
import base from "./short-12-forces-melt-3d.js";
import { FAR } from "./long-06b-chart.js";
// the picture (flat.webp): the chart from straight above, 1 : 1 with the frame; its apex at these shares of it, this many units from top to bottom
const FLAT = { apex: true, sx: 0.37355, sy: 0.42767, h: 4125.8, roll: -45 };
const PROTON = "what's holding the proton";
const AT = { "if light is water": "if light flows", "protons melt": "The protons melt", "And the field that decides": "Mass is just a number", "That's what mass is": "how hard it is", "Liquefy it": null,
  "It has however been frozen": "a field that has been frozen", "except inside": "except sometimes", "It has no up": "Has no up", "probably lasting": "lasting probably", "lasting for the smallest": "lasting probably" };
const words = (list) => list.map(c => (AT[c.at] === null ? null : AT[c.at] ? { ...c, at: AT[c.at] } : c)).filter(Boolean);
// the corner's name, written while the voice describes it: the next video starts from it (each phrase is looked for from the one before)
// from the highest energy in a lab to the best theories, twelve powers of ten at one constant pace (the author, 2026-12-30: "keep moving up at a
// constant pace so we don't need to rush to get where we want to")
const CLIMB = [{ t: 63.4, k3d: 17.15 }, { t: 65.2, k3d: 18.15 }, { t: 71, k3d: 22.95 }, { t: 76.4, k3d: 27.4 }, { t: 77.75, k3d: 28.45 }];
const steady = (L) => [...L.map(c => (["Beyond this", "only theories", "And our best theories"].includes(c.at) && c.k3d != null ? { ...c, k3d: undefined } : c.at === PROTON && c.field ? { ...c, offset: -0.3 } : c)), ...CLIMB];
const inOrder = (L) => { const i = L.findIndex(c => c.at === "the highest energy state" || c.at === "Has no up"); L.splice(i, 0, { at: "singularity, made", offset: 0.2, edge3: { top: ["the Planck point", [255, 255, 255], 34] } }); return L; };
export default { ...base, title: "From the proton to the bang", credits: 0, creditsAfter: undefined, poster: undefined, captionBottomWide: "6%", bangHold: true, borders3: base.borders3.map(b => (["LIMITS OF EXPERIMENTS", "GRAND UNIFIED FORCE"].includes(b.txt) ? { ...b, x: 20 } : b)),   // (clear of the mark's own words on the axis)
  decal3: { src: "flat.webp", view: FLAT },
  sound: words(base.sound.slice(base.sound.findIndex(c => c.at === PROTON))),
  cues: steady(inOrder([
    { t: -9, energyAxis: true, glowAxis: false, axis3: true, k3d: 9.1, field: ["atom", { shown: true, name: "electromagnetic field" }] },
    { t: -9, cam4: { ...FAR, dur: 1 } }, { t: 0.05, home4: 4.3 },   // (the dive has the music alone for its first two seconds: the author, 2026-12-30)
    { t: 3.2, k3d: 9.5 },
    ...words(base.cues.slice(base.cues.findIndex(c => c.at === PROTON))),
  ])) };
