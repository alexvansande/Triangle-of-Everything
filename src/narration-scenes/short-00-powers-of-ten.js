// =============================================================
// Scene: short-00-powers-of-ten — From the Oldest Light to the Planck Scale: the three-minute zoom from the CMB down
// to the Planck length (the fresh take of 2026-11-30, words.json). No chart: the whole take is the powers-of-ten zoom
// laid under the captions (`zoom`, src/narration.js), on its own script (tools/powers-of-ten/zoom-timeline.js in the
// zoom's checkout, video/zoom-takes.json), which keys its moves to this take's word times itself. It rendered the
// zoom's page alone until 2026-12-07, without the captions every other video has (the author: "The powers of 10 video
// does not have the embedded captions"). Rendered only, like 5d.
// =============================================================
// Field reference: docs/narration.md, "Scene fields". Rules: video/plans/visual-rules.md.

import V5 from "./short-05-hubble-sphere.js";

const HS = "Our Universe";
export default {
  ...V5,
  title: "From the Oldest Light to the Planck Scale",
  blurb: "A three-minute zoom from the oldest light there is, down through galaxies, stars, life and atoms, to the Planck length.",
  start: { obj: HS, span: 8 },
  explorer: undefined,
  backing: "Dreamer",
  sound: [],
  captionFixes: {},   // (not video 5's)
  // the main zoom's own script (no ?timeline of 5c/5d), with the 3D DNA strand its page had (?strand=1)
  zoom: { timeline: "main", params: "&strand=1" },
  cues: [
    // the zoom from the first word to the last (its script runs on the take's own clock)
    { at: "as far as", offset: 0, cam: { obj: HS, span: 8 }, dur: 0.01, clear: true, hl: [], zoom: { show: true, fade: 0.01 } },
  ],
};
