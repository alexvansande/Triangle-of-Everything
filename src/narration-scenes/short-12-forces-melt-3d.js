// "How the forces melt", the experiment in three dimensions (the author, 2026-12-11: "Keep the old video, but let's do
// one experiment"; then: "make the whole chart 3D … the camera is moving towards larger and larger temperatures slowly
// … always the same zoom … on the final moment … we rotate it so that now the forbidden zone is ahead of us … a white
// wall coming towards the camera"). The voice and the words' cues are short-12-forces-melt's; everything seen is drawn
// by src/narr-fields3d.js: the chart as the ground, the spheres stuck to it, the axis's numbers floating over it.
// Its sound is the other take's (public/narration/short-12-forces-melt-3d is a link to it).
import base from "./short-12-forces-melt.js";

// the temperature (log10 K) under the middle of the frame when each line starts: the flight's path, never going back
const K3D = { "like buoyancy": 0.95, "Yet, a fish": 1.55, "And water only exists": 2.36, "Freeze it": 2.42, "Above a hundred": 2.47, "Our universe is made": 2.7,
  "How molecules and atoms": 3.2, "if they hold": 3.4, "or flow like": 3.55, "is all set": 3.75, "It's also the field": 4.1, "Its waves": 5.2,
  "The proton is held": 11.5, "And if light is water": 11.95, "But heat it": 12.1, "protons melt": 12.35, "The weak force": 13.1, "a thousand times hotter": 14.8,
  "can be now considered": 15.15, "The toughest field": 15.25, "what we call mass": 15.35, "Liquefy it": 15.5, "It has been frozen": 15.8, "except inside": 16.5, "we hit it": 16.98, "That's the Higgs boson": 17.03,
  "This is the highest energy": 17.1, "Beyond this": 17.3, "only theories": 19, "And our best theories": 28.5, "the strong force will join": 29.2, "And hotter still": 30.4,
  "Here, any particle": 31.5, "Nothing can go": 31.75, "This is where quantum": 31.9, "Beyond here, we": 32.0 };
const DROP = ["cam", "dur", "ease", "tempAxis", "tempMarks", "ceiling", "lineLabel", "reveal", "hl", "bang", "fieldsOut", "energyFade"];

const seen = new Set(), LHC_K = 1.6e17, WEAK3 = [255, 110, 235], HIGGS3 = [22, 165, 76];
const cues = base.cues.filter(c => !c.bang && !(c.hl && !c.field && !c.tempMarks && c.cam)).map(c => {
  const n = Object.fromEntries(Object.entries(c).filter(([k]) => !DROP.includes(k)));
  // (the borders name the water's states now: the marks keep their temperatures only)
  if (c.tempMarks !== undefined) n.marks = (c.tempMarks || []).map(m => ["ice", "liquid water", "steam"].includes(m.label) ? { ...m, label: "" } : m);
  if (c.ceiling !== undefined) n.ceil3 = c.ceiling;
  if (c.lineLabel !== undefined) n.line3 = c.lineLabel;
  // (the author, 2026-12-11: "the Higgs should be a darker green so it's more different than the others"; its columns
  // rise where the quarks were as they fade)
  if (c.field?.[0] === "higgs") n.field = ["higgs", { ...c.field[1], rgb: HIGGS3, fade: c.at === "The toughest field" }];
  if (c.t === 0) n.k3d = 0.3;   // (the author, 2026-12-11: start colder, "so we can already move forward")
  if (c.at && K3D[c.at] != null && !seen.has(c.at)) { seen.add(c.at); n.k3d = K3D[c.at]; }
  // the fish's spheres gather into a drop of water before they freeze into a cube
  if (c.at === "And water only exists") n.field = ["fish", { phase: "drop" }];
  // (the author, in rec99, 2026-12-12: the fish's forces are not named any more: "create some 3D arrows. Like a 3D arrow
  // moving up is buoyancy. One against the fish, that's hydrodynamics. One to the side of the fish, that's a current.")
  if (c.at === "like buoyancy") n.field = ["fish", { form: -9, arrows: 0.3 }];
  if (c.at === "Yet, a fish") n.field = ["fish", { form: -9, arrows: -9 }];
  // (the author, 2026-12-11: "keep the bubbles until the end"; "don't show the united electroweak force until we mention
  // it, before show just the weak"; "have the Higgs boson hit it at exactly the LHC line, and keep it there")
  if (c.fieldsOut) { n.field = ["unified", { solid: true, w: 1, s: 1, names: [], calm: [0, 3] }]; }
  // (the author, 2026-12-11: in place of the molecules, the crystal and the water here, one hydrogen atom held by the
  // electromagnetic field; then the field lets go: plasma)
  if (c.at === "How molecules and atoms") n.field = ["atom", {}];
  if (c.at === "if they hold" || c.at === "or flow like") n.field = ["atom", { shown: true }];
  if (c.at === "is all set") n.field = ["atom", { shown: true, name: "electromagnetic field" }];
  if (c.at === "It's also the field") n.field = ["atom", { shown: true, name: "electromagnetic field", push: true }];
  if (c.at === "Its waves") n.field = ["atom", { shown: true, name: "electromagnetic field", }];
  // (the author, 2026-12-11: "we can barely see the weak field. Show the weak field first, and then only when it says
  // it flows like the electromagnetic, then we show the electromagnetic": the weak alone, bright on the purple ground,
  // stiff, then flowing; the two mixed from "In fact, the electromagnetic and the weak")
  if (c.at === "The weak force") n.field = ["thick", { thick: 1, rgb: WEAK3, body: 0.12, name: "weak force", decay: 2.2, site: 33 }];
  // (the author, 2026-12-11: a dotted line at "the highest energy we have ever reached", and at the ceiling "the limits of the theory")
  // (the author, 2026-12-11: "Add the quark gluon plasma line as a dotted line with a label")
  if (c.at === "a thousand times hotter") n.field = ["thick", { thick: [1, 0, 2.4], rgb: WEAK3, body: 0.12, name: "weak force", soup: true }];
  if (c.at === "we hit it") n.field = ["higgs", { ...c.field[1], rgb: HIGGS3, hitK: LHC_K, hold: 99 }];
  if (c.at === "Beyond this") n.field = ["higgs", { ...c.field[1], rgb: HIGGS3, hit: -9, hold: 99, labels: true, hitK: LHC_K }];
  if (["except inside", "That's the Higgs boson"].includes(c.at)) n.marks = n.marks.map(m => ({ ...m, k: LHC_K, ruler: "10¹⁷ K" }));
  // (the author, 2026-12-18: the two names along the two edges that meet at the apex, not floating beside them)
  if (c.at === "This is where quantum") { n.ceil3 = ""; n.line3 = ""; n.edge3 = { left: ["quantum mechanics", [235, 238, 245], 30, 225], right: ["relativity", [255, 150, 145], 30, 160] }; }
  if (c.reveal === "turn") n.turn3d = true;
  if (c.at === "Nothing can go") n.zoom3d = true;   // the turn and the zoom start here, together (the author, 2026-12-11: "at 2:18")
  return n; });
// the flight reaches the apex 8 s into the turn; the bang on its word
cues.splice(cues.findIndex(c => c.turn3d) + 1, 0, { at: "Beyond here, we", offset: 8, k3d: 32.152 });
// the bang on its word: a flash, a second of white, then the spheres again in one wave from the apex
// the axis only appears when it is named: "in a brief temperature range" (the author, 2026-12-11)
cues.splice(cues.findIndex(c => c.at === "And water only exists") + 1, 0, { at: "And water only exists", offset: 2.1, axis3: true });
cues.splice(cues.findIndex(c => c.at === "a thousand times hotter") + 1, 0, { at: "In fact", offset: -0.2, field: ["unified", { w: 1, strong: 0, soup: true, rgb: { weak: WEAK3 },
  names: [["electromagnetic force", [0, 229, 255]], ["+ weak force", WEAK3], ["= electroweak force", [255, 255, 255], 38, 4.2]] }] });
// the bang, picture and sound, on the word "big" (the author, 2026-12-12); the zoom has arrived by "it can do one thing"
// the 10³² K mark goes when it has nothing more to say; the three Planck units, each on its words, along its own axis
// (energy up the temperature axis, length along the size axis, time over the apex): the author, 2026-12-18
// (phrases are looked for in the list's order, each from the one before: these go in at their places)
const before = (name, cue) => { const i = cues.findIndex(c => c.at === name); i < 0 ? cues.push(cue) : cues.splice(i, 0, cue); };
before("probably lasting", { at: "It's possible", offset: 0.3, marksOut3: true });
before("probably lasting", { at: "the highest energy state", offset: -0.1, edge3: { left: ["1 Planck energy", [255, 214, 102], 30, 190] } });
before("probably lasting", { at: "smallest possible space", offset: -0.3, edge3: { right: ["1 Planck length", [159, 232, 200], 30, 190] } });
cues.push({ at: "lasting for the smallest", offset: 0.2, edge3: { top: ["1 Planck time", [255, 255, 255], 30] } });
cues.push({ at: "From here on", offset: 1.0, zoomEnd3d: true });
cues.push({ at: "very big bang", offset: 0.7, bang3d: true, field: ["bang"] });

// The recordings since rec99 (2026-12-12) say most lines differently: each cue keeps its name above (the keys of K3D and
// of the overrides) and is anchored here to the wording of the take in the video (rec102, 2026-12-18; it has no
// "Nothing can go beyond that", so the turn and the zoom start on "will instantly become a black hole").
const AT99 = { "like buoyancy": "also a carrier", "Yet, a fish": "a fish probably", "Freeze it": "Below zero", "How molecules and atoms": "The force mostly responsible",
  "if they hold": "what state water is", "or flow like": "how atoms and molecules bond", "is all set": "is the electromagnetic field", "Its waves": "Its waves running",
  "The proton is held": "what's holding the proton", "And if light is water": "if light is water", "The weak force": "What can turn one quark", "In fact": "So exactly",
  "can be now considered": "can now be considered", "The toughest field": "And the field that decides", "what we call mass": "That's what mass is",
  "It has been frozen": "It has however been frozen", "the strong force will join": "the strong force finally joins", "And hotter still": "Increase the temperature", "Nothing can go": "will instantly become",
  "probably lasting": "lasting for the smallest" };
const at99 = (c) => (AT99[c.at] ? { ...c, at: AT99[c.at] } : c);

// The borders (the author, 2026-12-12): lines across the chart, each with the name of what lies past it lying flat over
// the waves; they take the place of the three dotted limits. (Water at one atmosphere; hydrogen ionised by about
// 10,000 K; the quark-gluon plasma from 2 trillion K; the electroweak crossover at 160 GeV; the collider's 13.6 TeV;
// grand unification near 10¹⁶ GeV; the ceiling at the Planck temperature as the chart draws it.)
const borders3 = [{ k: 273.15, txt: "SOLID WATER", near: true, noLine: true }, { k: 273.15, txt: "LIQUID WATER" }, { k: 373.15, txt: "GAS" }, { k: 1e4, txt: "PLASMA" },
  { k: 2e12, txt: "QUARK GLUON PLASMA" }, { k: 1.86e15, txt: "ELECTROWEAK" }, { k: LHC_K, txt: "LIMITS OF EXPERIMENTS", near: true }, { k: 1.16e29, txt: "GRAND UNIFIED FORCE" },
  { k: 1.42e32, txt: "LIMITS OF THEORY", near: true, x: -14 + 9 }];

// (the title is the author's, 2026-12-18; the blurb in the narration's words)
const scene = { ...base, title: "From zero to Planck, the highest temperature in the universe",
  blurb: "What is water to a fish? Our universe is made of fields that carry forces, and they act differently depending on the temperature. Heat them and protons melt away in a soup of quarks and gluons, the weak force flows exactly like light, and at the ceiling made of gravity there is only one thing left to do: one very big bang.",
  borders3, bare: { ...base.bare, fields: "3d", look: "bubble" }, turn: { ...base.turn, line: undefined }, cues: cues.map(at99),
  // the picture goes on 6 s after the last word (the wave of spheres lighting up), then the end card
  credits: 7.4, creditsAfter: 6.2,
  sound: [
    { at: "What is water", fx: "swish", offset: 0.2 }, { at: "it lives on it", fx: "bubble" }, { at: "like buoyancy", fx: "swish" }, { at: "Yet, a fish", fx: "glug" },
    { at: "And water only exists", fx: "drops", offset: 0.3 }, { at: "Freeze it", fx: "crack", offset: 0.1 }, { at: "Above a hundred", fx: "boil", offset: 0.2 }, { at: "Above a hundred", fx: "hiss", offset: 2.6 },
    { at: "Our universe is made", fx: "wave" }, { at: "or flow like", fx: "swish" }, { at: "It's also the field", fx: "wave" },
    { at: "The proton is held", fx: "whoosh", offset: -1.0 }, { at: "And if light is water", fx: "glug", offset: 0.6 }, { at: "But heat it", fx: "boil", offset: 0.3 },
    { at: "a thousand times hotter", fx: "wave" }, { at: "Liquefy it", fx: "boil" }, { at: "we hit it", fx: "drop", offset: 0.1 },
    { at: "And our best theories", fx: "whoosh", offset: -0.5 }, { at: "And hotter still", fx: "wind" },
    { at: "very big bang", fx: "boom", offset: 0.7 }, { at: "very big bang", fx: "wave", offset: 1.3 },
  ].map(at99) };
// the YouTube thumbnail: the frame at 104 s, then drawn over by hand (the author, 2026-12-18: a yellow arrow at the Higgs
// boson, its label bigger, "Where mass itself melts" on top). scripts/narration-poster.mjs would overwrite it with the bare frame.
scene.poster = { at: 104, cues: scene.cues };
export default scene;
