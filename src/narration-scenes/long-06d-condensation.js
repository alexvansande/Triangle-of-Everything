// Long video 4, chapter 4: the Big Bang (rec117, a few sentences of rec116): long-05-condensation on the new words, horizontal.
import base from "./long-05-condensation.js";
const AT = { "really a history of decreasing": "really a story of decreasing", "And as density": "And as that density", "But we can’t start": "But you can’t start", "And there’s a second": "And there is a second",
  "and exploded, and mixed": "exploded and mixed", "but life may": "but life might", "life may still": "life might still" };
export default { ...base, backings: ["Space X-plorers", "Dreamer"], title: "The Big Bang as condensation", cues: [
    // the dot that everyone pictures, going off into a void; then the endless sheet instead
    base.cues[0], { at: "a dot exploding", offset: -0.2, paper3: { ring: 0.22, dur: 2.6 } },
    { at: "think about infinity", offset: -0.2, paper3: { ring: 1, dur: 4 }, cam3: base.cues[1].cam3 },
    ...base.cues.slice(2).map(c => (AT[c.at] ? { ...c, at: AT[c.at] } : c))] };
