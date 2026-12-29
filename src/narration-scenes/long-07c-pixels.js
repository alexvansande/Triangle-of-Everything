// Long video 5, chapter 3: the pixels (short-15-planck-pixels from "See, here we are"; its questions close chapter 2), horizontal.
import base from "./short-15-planck-pixels.js";
const GONE = new Set(["One Planck length", "One Planck time", "one Planck of temperature", "and one Planck mass", "just in the middle", "measuring everything wrong"]);
export default { ...base, credits: 3, backings: ["Mesmerize", "Dreamer"], poster: undefined, cues: base.cues.filter(c => !GONE.has(c.at) && c.t !== 0) };
