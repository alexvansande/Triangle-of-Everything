// The first half minute of the Big Bang video, before there is space or time to draw in (the author, 2026-12-22: "I need
// to come up with something to show the first 30 seconds so its not all white. Hard to show something when neither space
// or time exists"). What it shows is each idea being taken away: the dot bursting into a void is a picture, and the
// light of it opens until there is only white (the author, 2026-12-23: "expand the circle … and let all flood in white");
// on it, a space without end, flown through from inside, whose lines come together as a clock; the
// clock loses its hands, a ruler loses its marks; and the white begins to come apart into inks.
// Cue pre3: { burst, flood, space, trip, morph, clock, noclock, ruler, noruler, split, off, dur }.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;
import { drawSpace } from "./narr-dodeca.js";
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const INK = "22,26,44", CLK = 190, HANDS = [[98, 0.9, 11, 0.1], [142, -0.55, 7, 0]];
// the clock as straight strokes, and what the lines of that space turn into
function clockLines(X, Y) { const L = []; for (const [l, a, w] of HANDS) L.push([X, Y, X + l * Math.sin(a), Y - l * Math.cos(a), w]); for (let i = 0; i < 12; i++) { const a = TAU * i / 12, r = CLK - (i % 3 ? 32 : 42); L.push([X + (CLK - 18) * Math.sin(a), Y - (CLK - 18) * Math.cos(a), X + r * Math.sin(a), Y - r * Math.cos(a), i % 3 ? 4 : 7]); }
  for (let i = 0; i < 44; i++) { const a = TAU * i / 44, b = TAU * (i + 1) / 44; L.push([X + CLK * Math.sin(a), Y - CLK * Math.cos(a), X + CLK * Math.sin(b), Y - CLK * Math.cos(b), 7]); } return L; }
export function drawPre(ctx, P, { t, HH, late }) { if (!P.any) return; const g = (k) => P.at(k, t), off = g("off"); if (off > 0.99) return; const CX = 360, CY = HH * 0.45;
  const flood = P.at("flood", t); ctx.save();
  // the picture most people have: a dot in a void. It opens as one round light, its edge a thin shell of every colour, with
  // fainter shells running ahead of it; it does not stop: it takes the frame, and there is only white
  if (!late && flood < 0.999) { ctx.fillStyle = "#020309"; ctx.fillRect(0, 0, 720, HH); const b = g("burst"), f = P.at("burst", t), grow = f ** 2.7, r = 15 + 2.2 * Math.sin(5 * t) * (1 - clamp(f * 12)) + 1080 * grow, W = 16 + 0.20 * r, disc = (r0, stops) => { const G = ctx.createRadialGradient(CX, CY, 0, CX, CY, r0); for (const [x, c] of stops) G.addColorStop(clamp(x), c); ctx.fillStyle = G; ctx.fillRect(0, 0, 720, HH); };
    ctx.globalCompositeOperation = "lighter"; const out = r + W, e = r / out;
    disc(out * 1.9, [[0, "rgba(255,170,90,0.42)"], [0.5, "rgba(255,120,70,0.24)"], [1, "rgba(120,40,120,0)"]]);
    for (let i = 1; i <= 4; i++) { const q = r * (1 + 0.16 * i + 0.05 * i * i * (1 - f)) + 5 * i, al = 0.34 / i * clamp(b * 8); if (q > 1500 || al < 0.01) continue; ctx.strokeStyle = `rgba(${["", "255,214,160", "255,150,120", "190,120,255", "110,150,255"][i]},${al})`; ctx.lineWidth = 2 + 0.018 * r; ctx.beginPath(); ctx.arc(CX, CY, q, 0, TAU); ctx.stroke(); }
    disc(out, [[0, "#fff"], [e * 0.96, "#fff"], [e, "rgba(255,244,214,1)"], [lerp(e, 1, 0.14), "rgba(255,196,96,0.9)"], [lerp(e, 1, 0.32), "rgba(255,98,64,0.55)"], [lerp(e, 1, 0.55), "rgba(190,60,190,0.28)"], [lerp(e, 1, 0.78), "rgba(70,90,255,0.14)"], [1, "rgba(40,60,255,0)"]]);
    ctx.globalCompositeOperation = "source-over"; if (flood > 0) { ctx.fillStyle = `rgba(255,255,255,${flood})`; ctx.fillRect(0, 0, 720, HH); } }
  if (!late) { ctx.restore(); return; }
  // no end: a space of rooms, flown through (narr-dodeca.js); then its lines come together as the clock
  const seen = P.at("space", t), morph = P.at("morph", t); if (seen > 0.001 && morph < 0.999) drawSpace(ctx, { p: P.at("trip", t), pEnd: 4, seen, HH, cx: CX, cy: CY, ink: INK, morph, alpha: 1, to: clockLines(CX, CY) });
  // on the white: time has no hands to it, length has no marks
  const clock = g("clock") * (1 - off); if (clock > 0.01) { const no = g("noclock"), R = CLK, out = g("clockout"), al = clock * (1 - out); ctx.save(); ctx.translate(CX, CY); ctx.strokeStyle = `rgba(${INK},${al})`; ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * ease(clock)); ctx.stroke();
    for (let i = 0; i < 12; i++) { const k = 1 - ease(no * 2.4 - 0.1 * i), an = TAU * i / 12; ctx.strokeStyle = `rgba(${INK},${al * k})`; ctx.lineWidth = i % 3 ? 4 : 7; ctx.beginPath(); ctx.moveTo((R - 18) * Math.sin(an), -(R - 18) * Math.cos(an)); ctx.lineTo((R - (i % 3 ? 32 : 42)) * Math.sin(an), -(R - (i % 3 ? 32 : 42)) * Math.cos(an)); ctx.stroke(); }
    for (const [L, an, w, d] of HANDS) { const f = clamp(no * 1.5 - d), y = 900 * f * f; ctx.save(); ctx.translate(40 * f * (L > 100 ? 1 : -1), y); ctx.rotate(an + 2.4 * f * (L > 100 ? 1 : -1)); ctx.strokeStyle = `rgba(${INK},${al * clamp(3 - 3 * f)})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L); ctx.stroke(); ctx.restore(); } ctx.restore(); }
  const ruler = g("ruler") * (1 - off); if (ruler > 0.01) { const no = g("noruler"), out = g("rulerout"), al = ruler * (1 - out), hw = 420 * ease(ruler); ctx.strokeStyle = `rgba(${INK},${al})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(CX - hw, CY); ctx.lineTo(CX + hw, CY); ctx.stroke(); ctx.font = "600 34px Inter, sans-serif"; ctx.textAlign = "center";
    for (let i = -10; i <= 10; i++) { const x = CX + i * 38, f = clamp(no * 1.7 - 0.7 * hash(i + 20, 5)), k = clamp((hw - Math.abs(x - CX)) / 60) * clamp(2.5 - 2.5 * f), y = CY + 620 * f * f; if (k <= 0) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(2 * f * (hash(i + 20, 6) - 0.5)); ctx.strokeStyle = `rgba(${INK},${al * k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, i % 5 ? 26 : 46); ctx.stroke(); if (i % 5 === 0) { ctx.fillStyle = `rgba(${INK},${al * k})`; ctx.fillText(String(i + 10), 0, 86); } ctx.restore(); } }
  // it starts separating: the white is every ink at once, and they begin to slide off each other
  const sp = g("split") * (1 - off); if (sp > 0.004) { ctx.globalCompositeOperation = "multiply"; [["120,232,246", 0], ["250,150,220", 2.1], ["255,238,120", 4.2]].forEach(([rgb, ph], i) => { for (let k = 0; k < 3; k++) { const an = ph + 0.5 * t + k * 2.4, d = (0.45 + 0.55 * sp) * (190 + 120 * k), x = CX + d * Math.cos(an), y = CY + 1.5 * d * Math.sin(an * 0.9 + k), r = 330 + 90 * k, G = ctx.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${rgb},${0.62 * sp})`); G.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = G; ctx.fillRect(0, 0, 720, HH); } }); }
  ctx.restore(); }
