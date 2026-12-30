// Long video 5, chapter 2: units for an alien (short-14-planck-units without the two limits, which chapter 1 has just told), horizontal.
import base from "./short-14-planck-units.js";
const GONE = new Set(["talking about black holes", "a limit on how much", "it becomes a black hole", "The less mass", "There is a similar", "The more massive", "And in fact the", "I think the answer", "tiny black holes"]);   // (the last two: chapter 1 has told the black holes, the author, 2026-12-30)
export default { ...base, credits: 0, poster: undefined, sound: [], cues: base.cues.filter(c => !GONE.has(c.at)).flatMap(c => c.spin === "hist" ? [{ at: c.at, offset: -0.75, spin: "ans", zoom: { show: false, fade: 0.4 } }, c] : [c]) };
