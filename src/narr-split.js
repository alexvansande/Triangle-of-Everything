// The split frame of "The universe as condensation" (the author, 2026-12-27: "split the screen in half (with a smooth fade in
// between). The bottom half will keep showing the chart, with units and the density line and popping new elements as they form
// and at the top half we will show the animation of them forming. The top fades in and out but I want the whole bottom to
// stay … I want the whole video to be one uncut video of the grid and the chart").
//   split3: { k: 0..1, dur }   1: the chart's middle is low in the frame, and what fs3 draws is seen in a circle above it, its edge soft (the author, 2026-12-27)
//   cmb3:   { on: 0..1, dur }  the light from the edge of what we can see, turning, in the upper half (src/cmb-object.js)
import { WIDE, VW } from "./narr-frame.js";
import { tracks } from "./narr-chart3d-theater.js";
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const CX = 360, CY = 372, CR = 350, AT = [-4.3, -18.6];   // the circle
export function makeSplit(cues) { const S = tracks(cues, "split3"), C = tracks(cues, "cmb3"); if (!S.any) return null;
  const t0 = cues.find(c => c.split3)?.time ?? 0; let obj = null, failed = false, M = null;
  if (C.any) import("./cmb-object.js").then(m => { obj = m.cmbObject(); failed = !obj; }).catch(() => { failed = true; });
  return { k: (t) => S.at("k", t), row: (t) => ease((t - t0) / 1.2), cmb: (t) => C.at("on", t), pending: () => C.any && !failed && !obj?.ready() ? 1 : 0,
    // the picture on `cv`, laid over the upper half, let go towards the middle
    lay(ctx, cv, w, h, a) { M ||= document.createElement("canvas"); if (M.width !== w || M.height !== h) { M.width = w; M.height = h; } const x = M.getContext("2d"); x.globalCompositeOperation = "copy"; x.drawImage(cv, 0, 0, w, h); x.globalCompositeOperation = "destination-in"; const u = w / VW, g = x.createRadialGradient(CX * u, CY * u, 0.74 * CR * u, CX * u, CY * u, CR * u); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${1 - ease(i / 8)})`); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over"; ctx.globalAlpha = a; ctx.drawImage(M, 0, 0); ctx.globalAlpha = 1; },
    drawCmb(c, t, a, HH, proj) { if (a < 0.004) return; const o = proj ? proj(AT[0], 0, -AT[1]) : [360, 372, 0], CX = clamp(o[0], 190, VW - 190), CY = clamp(o[1] - 120, WIDE ? 225 : 330, WIDE ? 420 : 620), CR = 200;   // (it stands on the map, by the line of its moment)
      const g = c.createRadialGradient(CX, CY, 0.74 * CR, CX, CY, CR); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(2,3,10,${0.6 * a * (1 - ease(i / 8))})`); c.fillStyle = g; c.fillRect(0, 0, VW, WIDE ? HH : 0.6 * HH);
      if (obj?.ready()) { const D = 300 * (0.94 + 0.06 * ease(a)), pic = obj.draw(Math.round(Math.min(1024, D * c.canvas.width / VW * 1.15)), t); c.globalAlpha = a; c.imageSmoothingQuality = "high"; c.drawImage(pic, CX - D / 2, CY - 10 - D / 2, D, D); c.globalAlpha = 1; }
      c.font = "700 24px Inter, sans-serif"; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = `rgba(0,0,0,${0.8 * a})`; c.strokeText("the edge of what we can see", WIDE ? CX : 360, CY + 184); c.fillStyle = `rgba(255,206,140,${a})`; c.fillText("the edge of what we can see", WIDE ? CX : 360, CY + 184); } }; }
