// Long video 4, chapter 3: from the proton to the bang (rec117): the climb of short-12-forces-melt-3d on the new words, horizontal.
// It ends on white, a few seconds of it, where the Big Bang starts (the author, in the take: "wait a few seconds … turns white").
import base from "./short-12-forces-melt-3d.js";
const PROTON = "what's holding the proton";
const AT = { "if light is water": "if light flows", "protons melt": "The protons melt", "And the field that decides": "Mass is just a number", "That's what mass is": "how hard it is", "Liquefy it": null,
  "It has however been frozen": "a field that has been frozen", "except inside": "except sometimes", "It has no up": "Has no up", "probably lasting": "lasting probably", "lasting for the smallest": "lasting probably" };
const words = (list) => list.map(c => (AT[c.at] === null ? null : AT[c.at] ? { ...c, at: AT[c.at] } : c)).filter(Boolean);
// the corner's name, written while the voice describes it: the next video starts from it (each phrase is looked for from the one before)
const inOrder = (L) => { const i = L.findIndex(c => c.at === "the highest energy state" || c.at === "Has no up"); L.splice(i, 0, { at: "singularity, made", offset: 0.2, edge3: { top: ["the Planck point", [255, 255, 255], 34] } }); return L; };
export default { ...base, title: "From the proton to the bang", credits: 0, creditsAfter: undefined, poster: undefined, captionBottomWide: "6%", bangHold: true,
  sound: words(base.sound.slice(base.sound.findIndex(c => c.at === PROTON))),
  cues: inOrder([
    { t: 0, energyAxis: true, glowAxis: false, axis3: true, k3d: 9.4, field: ["atom", { shown: true, name: "electromagnetic field" }] },
    ...words(base.cues.slice(base.cues.findIndex(c => c.at === PROTON))),
  ]) };
