// Long video 4, chapter 1: the fish (rec117, the author's take of 2026-12-29). The first half minute of short-12-forces-melt-3d,
// horizontal. The four chapters (long-06a to long-06d) are rendered apart and joined by scripts/narration-chapters.sh.
import base from "./short-12-forces-melt-3d.js";
const pick = (at, to, o = {}) => ({ ...base.cues.find(c => c.at === at), at: to, ...o });
const EM = [0, 229, 255];
export default { ...base, title: "What is water to a fish", captionBottomWide: "6%", credits: 0, creditsAfter: undefined, sound: [
    { at: "What is water", fx: "swish", offset: 0.2 }, { at: "it lives on it", fx: "bubble" }, { at: "also a carrier", fx: "swish" }, { at: "a fish probably", fx: "glug" },
    { at: "And water only exists", fx: "drops", offset: 0.3 }, { at: "it crystallizes", fx: "crack", offset: -0.2 }, { at: "Above a hundred", fx: "boil", offset: 0.2 }, { at: "Above a hundred", fx: "hiss", offset: 2.6 }],
  cues: [
    base.cues.find(c => c.t === 0),
    pick("also a carrier", "also a carrier"), pick("a fish probably", "a fish probably"),
    pick("And water only exists", "And water only exists"),
    { at: "And water only exists", offset: 1.6, axis3: true },
    pick("Below zero", "Below it"), pick("Above a hundred", "Above a hundred"),
    { at: "The force that decides", offset: -0.2, field: ["thick", { thick: 0, rgb: EM, solid: true }], k3d: 2.6 },
    { at: "is mostly the electromagnetic", offset: -0.1, field: ["thick", { thick: 0, rgb: EM, solid: true, name: "electromagnetic field" }], k3d: 2.75 },
    { at: "depending on the temperature", k3d: 2.95 },
  ] };
