// =============================================================
// Scene: long-06-temperature — only the YouTube thumbnail of long video 4 ("The Triangle of Everything: The Big Bang Vertex");
// the video itself is its four chapters (video/chapters/long-06-temperature.json). The imports are what it shows, for the
// photo credits (scripts/youtube-publish.py). Title and subtitle: video/thumbnails/src/long-vertices-title.mjs.
// The thumbnail, as the Outer Limit's: the left corner of the chart, the two limits meeting at the Planck point, and down
// the quantum line what condensed as the universe cooled.
// =============================================================
import water from "./long-06a-water.js";
import chart from "./long-06b-chart.js";
import forces from "./long-06c-forces.js";
import bang from "./long-06d-condensation.js";
export const CHAPTERS = [water, chart, forces, bang];

const T = (text, at, size, color) => ({ text, at, size, ...(color ? { color } : {}), instant: true });

export default {
  start: { r: -2.2, m: -4.8, span: 84 },
  posterWide: { at: 3, set: { iconSize: 30 }, cues: [{ t: 0, labels: false, quiet: true, cam: { r: -28, m: -1.6, span: 58 }, dur: 0.1, drift: 0, bg: { to: 1, dur: 0.01 }, hl: [
    { line: "schwarzschild", instant: true },
    { line: "compton", instant: true },
  ] }] },
};
