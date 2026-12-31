// =============================================================
// Scene: long-07-pixels — only the YouTube thumbnail of long video 5 ("The Triangle of Everything: The Planck Point");
// the video itself is its three chapters (video/chapters/long-07-pixels.json). The imports are what it shows, for the
// photo credits (scripts/youtube-publish.py). Title and subtitle: video/thumbnails/src/long-vertices-title.mjs.
// The thumbnail: close on the corner, and over it the bars of the units chapter (the author, 2026-12-31: "overlay that image with
// the Planck units"): one Planck is the smallest length, the shortest time, the hottest temperature, and a grain of sand.
// =============================================================
import spin from "./long-07a-spin.js";
import units from "./long-07b-units.js";
import pixels from "./long-07c-pixels.js";
export const CHAPTERS = [spin, units, pixels];

export default {
  start: { r: -2.2, m: -4.8, span: 84 },
  posterWide: { at: 3, set: { iconSize: 60 }, cues: [{ t: 0, labels: false, quiet: true, cam: { r: -31.12, m: -3.88, span: 10 }, dur: 0.1, drift: 0, bg: { to: 1, dur: 0.01 }, hl: [
    { line: "schwarzschild", instant: true },
    { line: "compton", instant: true },
  ] }] },
};
