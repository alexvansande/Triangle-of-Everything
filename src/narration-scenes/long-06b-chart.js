// Long video 4, chapter 2: the whole chart (rec117), in three dimensions all the way (the author, 2026-12-30: "when we zoom out to the whole
// triangle keep it 3d but far away. Then when I start talking about the chart being the history of the universe show the density line moving
// from one side to the other and rotate the camera so that now density is vertical"). src/narr-chart3d.js, the engine of the condensation
// chapter, takes over the camera long-06a-water leaves (`HAND`), backs away as things find their places, turns until size and mass are
// square to the frame by "wrong all this time", and then until the lines of one density stand upright. long-06c-forces dives from `FAR`.
import { HAND } from "./long-06a-water.js";
export const UP = 18.435, FAR = { r: 1.5, m: 1.5, d: 158, yaw: UP, pitch: 55 };
const NOW = -29.63, tag = (txt, at, o = {}) => ({ txt, at, px: 28, rgb: [255, 214, 102], dy: 0, ...o });
const T_NOW = tag("the universe now", [28.2, 50], { dy: 6, align: "left", dx: 26 }), T_FUT = tag("its future", [28.2, -44], { dy: 6, dx: 26, align: "left" }), T_BEG = tag("the beginning", [-32.79, -4.66], { dx: -24, dy: 8, align: "right" });
const NUCLEI = [["helium", -12.445, -23.177], ["carbon", -12.561, -22.7], ["iron", -12.338, -22.03], ["uranium", -12.129, -21.403]].map(([n, r, m], i) => ({ id: n, kind: "nucleus", r: i ? r : -12.72, m, size: 30 + 6 * i, label: `${n} nucleus`, lp: 13, side: "up", quiet: 1 }));
export default {
  title: "This is the real chart", credits: 0, poster: undefined, chart3d: true, captionBottomWide: "6%", start: { r: -2.2, m: -4.8, span: 92 },
  sound: [{ at: "we can place", fx: "swish" }, { at: "humans, animals", fx: "swish" }, { at: "planets, stars", fx: "swish" }, { at: "wrong all this", fx: "whoosh", offset: -0.6 }, { at: "it contains everything", fx: "wind", offset: -0.5 }, { at: "history of a cooling", fx: "wind", offset: -0.3 }, { at: "we increase temperature", fx: "wind", offset: -0.2 }],
  cues: [
    { t: -9, cam3: HAND.a, ground3: 1, grid3: 1, wake3: 0, ripple3: 0.12, ahead3: 1, front3: -48, fig3: { element: 0, size: 0.62, tight: 0.75, name: 1, dur: 0.01 }, axes3: { on: 1, side: 1, dur: 0.01 }, lines3: { compton: { to: 1, from: 1, dur: 0.01, w: 0.5 }, bh: { to: 1, from: 1, dur: 0.01, w: 0.7 } }, objs3: { Proton: { size: 60 } }, icon3: NUCLEI },
    { t: 0.02, cam3: { ...HAND.b, dur: HAND.dur } },
    { at: "we can place", offset: -0.3, cam3: { r: -8.0, m: -20.4, d: 11, yaw: -10, pitch: 50, dur: 2.6 }, fig3: { element: 1, particle: 1, tight: 0.5, dur: 1 }, dust3: { rest: 0.8, dur: 1 }, lines3: { edge: { to: 1, dur: 0.1 } } },
    { at: "Other atoms", offset: -0.1, cam3: { r: -7.2, m: -21.3, d: 7, yaw: -8, pitch: 46, dur: 2.8 }, icon3: NUCLEI.map(q => ({ id: q.id, off: 1 })) },
    { at: "humans, animals", offset: -0.7, fig3: { all: 1, size: 1, tight: 0.5, dur: 0.5 }, dust3: { rest: 0.35, dur: 0.6 }, objs3: { Proton: false, Human: { size: 92 }, Elephant: { size: 96 }, "Blue Whale": { size: 128, hh: 0.2 } }, cam3: { r: 2.6, m: 6.0, d: 9, yaw: -6, pitch: 44, dur: 1.5 } },
    { at: "planets, stars", offset: -0.4, objs3: { Human: false, Elephant: false, "Blue Whale": false }, cam3: { r: 13, m: 34, d: 46, yaw: -4, pitch: 52, dur: 1.7 } },
    { at: "Turns out", offset: -0.2, fig3: { size: 1.35, name: 0, tight: 0.42, dur: 2.6 }, cam3: { r: 1, m: 9, d: 128, yaw: 0, pitch: 57, dur: 3.4 } },
    { at: "This is the real", offset: -0.1, cam3: { r: 0.5, m: 5.2, d: 150, yaw: 1.5, pitch: 60, dur: 4.4 } },
    // ── now, to come, and at first ──
    { at: "It contains the whole", offset: 0.6, front3: NOW, dur: 1.2, lines3: { front: { to: 1, dur: 1, w: 1.5 } }, label3: [T_NOW] },
    { at: "It contains the whole", offset: 0.1, axes3: { on: 0, dur: 1.2 }, cam3: { r: 2, m: -3, d: 176, yaw: 4, pitch: 58, dur: 6.5 } },
    { at: "as it will become", offset: -0.1, label3: [T_FUT] },
    { at: "as it was in", offset: -0.1, label3: [T_BEG] },
    // ── its history: back to the corner, the camera turning so that one density is one upright line; out to now, and back again ──
    { at: "Because this is also", offset: -0.3, cam3: { ...FAR, dur: 3.4 }, label3: [T_BEG], ahead3: 0.16, wake3: 0.7, front3: 91, dur: 1.9, axes3: { on: 0, dur: 1 } },
    { at: "Because the Big Bang", offset: -0.2, moment3: { on: 1, dur: 0.6 } },
    { at: "history of a cooling", offset: -0.2, front3: NOW, dur: 3.5, label3: [] },
    { at: "when we increase", offset: 0.1, front3: 17.65, dur: 4.6 },
  ] };
