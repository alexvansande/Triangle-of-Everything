// Long video 4, chapter 4: the Big Bang (rec117, a few sentences of rec116): long-05-condensation on the new words, horizontal.
import base from "./long-05-condensation.js";
const AT = { "really a history of decreasing": "really a story of decreasing", "And as density": "And as that density", "But we can’t start": "But you can’t start", "And there’s a second": "And there is a second",
  "and exploded, and mixed": "exploded and mixed", "but life may": "but life might", "life may still": "life might still" };
// after the last word (179.6 s): the empty grid and the music alone, then the whole chart comes back where the eye already is, everything on it,
// and draws slowly away into the dark; Dreamer plays to its own end over the credits (the author, 2026-12-30: "Leave some seconds with no
// narration just music, then fade the triangle chart again (still on the same angle) and zoom out slowly then fade to black then credits").
// Draft 5: it never goes; the credits stand at its side ("keep the triangle visible on the background until the very end … put them on the
// side so theres space for youtubes overlays"). The last 20 s are free of words: room for YouTube's end screen.
const ALL_OFF = Object.fromEntries(["bh", "star", "planet", "life", "element", "galaxy", "sun", "earth", "particle", "light"].map(g => [g, 0]));
const L4 = (to, dim, dur) => ({ to, dim, dur });
const END = [
  { t: 183.2, bare3: 0, dur: 3.2 },
  { t: 183.2, ground3: 1, grid3: 0.6, ahead3: 1, wake3: 0, dur: 3.4, lines3: { bh: L4(1, 1, 3), compton: L4(1, 1, 3), edge: L4(1, 1, 3) } },
  { t: 183.0, cam3: { r: 66, m: 14, d: 240, yaw: 12, pitch: 38, dur: 19 } },
  { t: 183.0, back3: true, fig3: { ...ALL_OFF, all: 0, name: 0, dur: 0.01 }, dust3: { stars: 0, worlds: 0, rest: 0, dur: 0.01 } },
  { t: 184.6, fig3: { all: 1, name: 0, size: 1, tight: 0.36, dur: 3 }, dust3: { stars: 1, worlds: 1, rest: 0.8, dur: 3 } },
];
export default { ...base, credits: 5, creditsAfter: -3.8, creditsSide: true, backings: ["Fresh Air", "Dreamer"], title: "The Big Bang as condensation", cues: [
    // the dot that everyone pictures, going off into a void; then the endless sheet instead
    { ...base.cues[0], t: -0.1 },   // (a hair before 0: at 0 the white sheet was not there yet, one black frame at 4:56 of draft 5)
    { at: "a dot exploding", offset: -0.2, paper3: { ring: 0.22, dur: 2.6 } },
    { at: "think about infinity", offset: -0.2, paper3: { ring: 1, dur: 4 }, cam3: base.cues[1].cam3 },
    ...base.cues.slice(2).filter(c => !(c.at === "for the last time" && c.bare3 === 0)).map(c => (AT[c.at] ? { ...c, at: AT[c.at] } : c)), ...END] };
