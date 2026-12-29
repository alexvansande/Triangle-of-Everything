// Long video 5, chapter 1: the black holes that spin (short-13-spinning-black-holes, whole), horizontal. Its three chapters are rendered
// apart and joined by scripts/narration-chapters.mjs (video/chapters/long-07-pixels.json).
import base from "./short-13-spinning-black-holes.js";
export default { ...base, captionBottomWide: "21%", credits: 0, poster: undefined,
  // the line's name further up it, clear of the spin labels
  cues: base.cues.map(c => ["And a spinning black", "exist beyond here"].includes(c.at) ? { ...c, hl: c.hl.map(h => ({ ...h, labelAt: [7.2, 35.028] })) } : c) };
