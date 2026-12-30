// Long video 5, chapter 3: the pixels (short-15-planck-pixels from "See, here we are"; its questions close chapter 2), horizontal.
import base from "./short-15-planck-pixels.js";
const GONE = new Set(["One Planck length", "One Planck time", "one Planck of temperature", "and one Planck mass", "just in the middle", "measuring everything wrong"]);
// The ending (the author, 2026-12-30: "some breathing for the conclusion, then credits (with some space for the overlays YouTube adds)"):
// after the last word the triangle leans back and draws slowly away with the music alone, goes to black, then the credits; 20 s without words.
const END = [{ t: 123.2, spin: "away" }, { t: 135, black: true, fade: 2.6 }];
export default { ...base, credits: 5, backings: ["Immersed", "Mesmerize"], poster: undefined, cues: base.cues.filter(c => !GONE.has(c.at) && c.t !== 0).concat(END) };
