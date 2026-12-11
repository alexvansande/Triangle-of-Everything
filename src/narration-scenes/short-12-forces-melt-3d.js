// "How the forces melt", the experiment in three dimensions (the author, 2026-12-11: "Keep the old video, but let's do
// one experiment"): the same voice, cues and camera as short-12-forces-melt, with the fields drawn as shaded spheres
// (src/narr-fields3d.js). Its sound is the other take's (public/narration/short-12-forces-melt-3d is a link to it).
import base from "./short-12-forces-melt.js";

const cues = base.cues.map(c =>
  // the fish's spheres gather into a drop of water before they freeze into a cube
  c.at === "And water only exists" ? { ...c, field: ["fish", { phase: "drop" }] } : c);

export default { ...base, bare: { ...base.bare, fields: "3d", look: "bubble" }, cues };
