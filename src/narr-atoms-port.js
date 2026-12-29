// A round window on the map with the atoms in it (the author, 2026-12-28: "I really dont like the two atoms bumping into each
// other … a little smooth circular window here playing just the bit of the atoms separating and some of them sticking together").
// What plays is the first Big Bang video's own simulation (narr-fieldsim.js, long-04-big-bang), on a clock of its own: the same
// hot start, run unseen, then the coats parting, and right after it the pair that stays together.
//   port3: { catch: true } the cue where the nuclei have caught their electrons and the room between them starts to grow
//   port3: { on, dur, from: [r, m] }   it opens out of that place on the map (on: 1) and closes back into it (on: 0)
import { WIDE, VW } from "./narr-frame.js";
import { makeFieldSim } from "./narr-fieldsim.js";
import { tracks } from "./narr-chart3d-theater.js";
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
// seconds from the catch
const SIM = [[-43.8, { on: 1, rain: 1, gz: 0, gain: 1, own: 1, ab: 1, flat: 1, dur: 0.05 }, { x: 0, y: 1, d: 6, yaw: 0, pitch: 58 }],
  [-32.4, { hero: 1, follow: 1, dur: 0.8 }], [-28.9, { pool: 1, q: 0.62, e: 0.5, l: 0.38, p: 0.56, heat: 0.2, gain: 0.3, dur: 0.05 }],
  [-26.2, { crowd: 1, cells: 1, own: 0, hero: 0, heat: 0.6, follow: 0, rain: 1, flat: 0.28, dur: 2.2 }], [-22.9, { sp: 1, q: 0.31, dur: 3.4 }],
  [-22.9, { e: 0.16, l: 0.15, gain: 0.8, flat: 0.2, dur: 4 }], [-22.9, { dip: 0.5, dur: 2.6 }], [-22.2, { trio: 1, strong: 1, dur: 0.6 }], [-20.3, { dip: 0, dur: 2.2 }],
  [-19.7, { push: 0.9, dur: 1.2 }], [-13.1, { q: 0.29, heat: 0.45, rain: 0.8, dur: 6 }], [-9.7, { solid: 1, dur: 2.6 }], [-6.4, { sp: 2, p: 0.28, q: 0.145, dur: 3 }],
  [-6.4, { nuc: 1, e: 0.15, l: 0.14, dur: 3 }], [-6.4, { dip: 0.5, dur: 2.2 }], [-4, { dip: 0, dur: 2.2 }], [-1.5, { strong: 0, push: 0, lod: 1, dur: 1.4 }],
  [-1.3, { sea: 1, p: 0.32, e: 0.14, l: 0.12, ring: 0.57, em: 0, heat: 0.3, rain: 0.6, dur: 1.2 }, { x: 0.1, y: 0.0, d: 6.2, yaw: 0, pitch: 62 }], [0, { atom: 1, dur: 0.1 }],
  [0.4, { sp: 3, ring: 0.39, p: 0.2, e: 0.1, dur: 3.4 }, { x: -0.1, y: -0.2, d: 6.6, yaw: 3, pitch: 62, dur: 3.6 }],
  [4.3, { mol: 1, sp: 4, ring: 0.195, p: 0.1, e: 0.04, heat: 0.2, rain: 0.45, dur: 2.6 }, { x: -0.12, y: -0.22, d: 3.3, yaw: -2, pitch: 62, dur: 2.8 }]];

export function makeAtomsPort(cues) {
  const c0 = cues.find(c => c.port3?.catch); if (!c0) return null;
  const T = tracks(cues, "port3"), from = cues.find(c => c.port3?.from)?.port3.from, to = cues.findLast(c => c.port3?.from)?.port3.from;
  const sim = makeFieldSim(SIM.map(([t, fs3, fcam3]) => ({ time: c0.time + t, fs3, ...(fcam3 ? { fcam3 } : {}) }))), open = cues.find(c => c.port3?.on === 1)?.time ?? 0, shut = cues.find(c => c.port3?.on === 0)?.time ?? 1e9; let buf = null;
  return { draw(ctx, { R, lens, cam, cv, w, h, t, HH, proj }) { const k = T.at("on", t); if (k < 0.004) return;
    cam.aspect = w / h; cam.fov = 46; cam.clearViewOffset(); sim.draw({ R, lens, cam, w, h, HH, t });
    const s = w / VW, P = proj ? proj((t < shut ? from : to)[0], 0, -(t < shut ? from : to)[1]) : [330, 470], u = ease(k), x = lerp(P[0], WIDE ? VW * 0.42 : 322, u) * s, y = lerp(P[1], (WIDE ? 0.42 : 0.365) * HH, u) * s, r = (WIDE ? 250 : 212) * s * (t < shut ? 1 - (1 - k) ** 2 : u);
    // the middle of the picture, in a circle whose rim melts into the map
    const n = Math.max(2, Math.ceil(2 * r)); buf ||= document.createElement("canvas"); if (buf.width !== n) buf.width = buf.height = n; const b = buf.getContext("2d"); b.globalCompositeOperation = "source-over"; b.fillStyle = "#05060f"; b.fillRect(0, 0, n, n);
    const q = 0.86 * Math.min(w, h * 9 / 16) * lerp(1.25, 1, u); b.drawImage(cv, (cv.width - q) / 2, (cv.height - q) / 2, q, q, 0, 0, n, n);
    b.globalCompositeOperation = "destination-in"; const g = b.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, "#000"); g.addColorStop(0.88, "#000"); g.addColorStop(0.95, "rgba(0,0,0,.72)"); g.addColorStop(1, "rgba(0,0,0,0)"); b.fillStyle = g; b.fillRect(0, 0, n, n);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * 5); const hl = ctx.createRadialGradient(x, y, r * 0.86, x, y, r * 1.22); hl.addColorStop(0, "rgba(120,190,255,0)"); hl.addColorStop(0.32, "rgba(130,200,255,.30)"); hl.addColorStop(1, "rgba(120,190,255,0)"); ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(x, y, r * 1.22, 0, 7); ctx.fill();
    ctx.drawImage(buf, x - n / 2, y - n / 2); ctx.restore(); } };
}
