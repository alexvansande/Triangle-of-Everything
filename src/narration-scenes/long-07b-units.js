// Long video 5, chapter 2: units for an alien (short-14-planck-units without the two limits, which chapter 1 has just told), horizontal.
import base from "./short-14-planck-units.js";
const GONE = new Set(["talking about black holes", "a limit on how much", "it becomes a black hole", "The less mass", "There is a similar", "The more massive", "And in fact the", "I think the answer", "tiny black holes"]);   // (the last two: chapter 1 has told the black holes, the author, 2026-12-30)
// the rulers in the old measures until the word "metric" (the author, 2026-12-30): each with the thing it came from, then all the others
const HIST = [{ at: "a finger", spin: "old", old: ["inch"] }, { at: "a foot", offset: 0.05, old: ["foot"] }, { at: "a stride", offset: 0.05, old: ["yard"] }, { at: "a stride", offset: 0.55, old: "size" },
  { at: "And mass is based", offset: 0.9, old: "mass" }, { at: "a barley grain", offset: 0.1, old: ["grain"] }, { at: "or a stone", offset: 0.3, old: ["stone"] }, { at: "The metric system attempted", offset: 0.2, old: false }];
const MOVED = { "Historically when we|hist": { cam: { r: 0.95, m: 0.95, span: 3.2 } }, "And mass is based|mass": { cam: { r: 1.0, m: 1.3, span: 5.6 }, dur: 2.6 }, "The metric system attempted|metric": { offset: 0.42 }, "This happens because|scales": { spin: ["scales", "plk"] } };
// (the cues' phrases are looked up in order: each of these goes right after the scene's last cue on the same words)
function withOld(cues) { const out = [...cues]; for (const h of HIST) { let i = -1; out.forEach((c, j) => { if (c.at === h.at) i = j; }); if (i < 0) throw new Error(`long-07b: no cue at "${h.at}"`); out.splice(i + 1, 0, h); } return out; }
export default { ...base, credits: 0, poster: undefined, sound: [], cues: withOld(base.cues.filter(c => !GONE.has(c.at)).map(c => MOVED[[c.at, c.spin || ""].join("|")] ? { ...c, ...MOVED[[c.at, c.spin || ""].join("|")] } : c)
  .flatMap(c => c.spin === "hist" ? [{ at: c.at, offset: -0.75, spin: "ans", zoom: { show: false, fade: 0.4 } }, c] : [c])) };
