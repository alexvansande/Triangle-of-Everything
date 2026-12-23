// The thermometer at the frame's side, as in "This is a temperature chart" (the author, 2026-12-23: "we keep an axis of
// temperature on the side going up … in this case we are going down. As new objects form we circle these and place them on
// the axis, as new pictures which stay stuck and move up out of the camera"; then, on the draft that also had mass–energy
// and size: "remove the mass/energy/size axis and keep the temp axis only").
//   rail3: { on, dur }     flabel3: { …, pin: { kind, name, k, lane, wait } }   what is circled flies to its temperature `k`
//   (kelvin) and stays there.     pin3: { r, m, kind, name, k, wait }   the same, from a place on the chart
import { tracks } from "./narr-chart3d-theater.js";
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// the temperature at a time (log10 s → log10 K), through what is measured or computed: the Higgs field sets in at 160 GeV,
// quarks are caught at 1.8 trillion K, 15 billion K/√t while light rules, 9,300 K where matter takes over, 3,000 K at
// 380,000 years, then as the universe stretches (t^2/3), 2.7 K now
const TT = [[-43, 31.8], [-11.1, 15.27], [-4.7, 12.26], [0, 10.17], [2.26, 9.0], [12.2, 3.97], [13.08, 3.473], [15.62, 1.777], [17.64, 0.435]];
export const tempAt = (front) => { const x = (5.65 - front) / 2; let i = 0; while (i < TT.length - 2 && x > TT[i + 1][0]) i++; const [a, A] = TT[i], [b, B] = TT[i + 1]; return A + (B - A) * (x - a) / (b - a); };
const YN = 800, S = 112;   // where the universe is now, and the px of a power of ten
const UN = [[15, "quadrillion"], [12, "trillion"], [9, "billion"], [6, "million"]], kelvin = (L) => { for (const [e, s] of UN) if (L >= e - 0.003) { const v = 10 ** (L - e); return `${v < 9.95 ? +v.toFixed(1) : Math.round(v / (v < 99.5 ? 1 : 10)) * (v < 99.5 ? 1 : 10)} ${s} K`; } const v = 10 ** L, q = 10 ** Math.max(0, Math.floor(L) - 1); return `${(Math.round(v / q) * q).toLocaleString("en-US")} K`; };

// what is pinned, drawn as it looked when it was circled: the atom lab's own cloud and nucleons (`lab`), on a canvas of its own
let PC = null; const MODELS = {};
function picture(c, kind, x, y, D, t, al, lab) { c.save(); c.globalAlpha = al; const ball = (bx, by, d, rgb) => { const g = c.createRadialGradient(bx - d * 0.16, by - d * 0.2, d * 0.03, bx, by, d * 0.52); g.addColorStop(0, "#fff"); g.addColorStop(0.28, `rgb(${rgb})`); g.addColorStop(1, `rgb(${rgb.map(v => Math.round(v * 0.55))})`); c.fillStyle = g; c.beginPath(); c.arc(bx, by, d / 2, 0, TAU); c.fill(); };
  if (kind === "quark") ball(x, y, D * 0.8, [255, 74, 66]);
  else if (kind === "star") { const g = c.createRadialGradient(x, y, 0, x, y, D * 0.62); g.addColorStop(0, "rgba(160,205,255,0.9)"); g.addColorStop(1, "rgba(90,150,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, D * 0.62, 0, TAU); c.fill(); ball(x, y, D * 0.6, [120, 185, 255]); }
  else if (lab) { const N = 128, H = N / 2; PC ||= Object.assign(document.createElement("canvas"), { width: N, height: N }); const g = PC.getContext("2d"), of = (z) => MODELS[z] ||= lab.atomCloud(z, { show: "atom", fibres: 0, points: 5200 }), turn = { yaw: 0.8 * t, pitch: 0.35 };
    const nucleus = (z, cx, cy, d) => lab.drawAtomNucleus(g, of(z), cx, cy, d * 36 * (z > 1 ? 4 ** 0.18 : 1), turn), atom = (z, cx, cy, w, d) => { lab.drawAtomCloud(g, of(z), cx - w / 2, cy - w / 2, w, w, { ...turn, nucleus: false }); for (const o of [1.3, 2.6, 4]) lab.drawAtomCloud(g, of(z), cx - w / 2, cy - w / 2, w, w, { ...turn, yaw: turn.yaw + o, nucleus: false }); const R = w / 4.1, h = g.createRadialGradient(cx, cy, 0, cx, cy, R); h.addColorStop(0, "rgba(60,190,230,0.16)"); h.addColorStop(0.85, "rgba(60,190,230,0.34)"); h.addColorStop(1, "rgba(60,190,230,0)"); g.fillStyle = h; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); nucleus(z, cx, cy, d); };
    g.clearRect(0, 0, N, N); if (kind === "proton") nucleus(1, H, H, N * 0.8); else if (kind === "nucleus") nucleus(2, H, H, N * 0.42); else if (kind === "hydrogen") atom(1, H, H, N * 1.7, N * 0.3); else if (kind === "helium") atom(2, H, H, N * 1.7, N * 0.19); else if (kind === "h2") for (const q of [-1, 1]) atom(1, H + q * N * 0.2, H, N * 1.15, N * 0.2);
    c.imageSmoothingQuality = "high"; c.drawImage(PC, x - D / 2, y - D / 2, D, D); }
  c.restore(); }

export function makeRails(cues) { const T = tracks(cues, "rail3"); if (!T.any) return null; const own = cues.filter(c => c.pin3).map(c => ({ ...c.pin3, t: c.time }));
  return { on: (t) => T.at("on", t), draw(c, { t, HH, front, pins, proj, lab }) { const on = T.at("on", t); if (on < 0.004) return; const tA = on, a = on;
    const word = (s, x, y, px, rgb, al, align = "left", w = 600) => { if (al < 0.02) return; c.font = `${w} ${px}px Inter, sans-serif`; c.textAlign = align; c.lineJoin = "round"; c.lineWidth = px * 0.22; c.strokeStyle = `rgba(0,0,0,${0.75 * al})`; c.strokeText(s, x, y); c.fillStyle = `rgba(${rgb},${al})`; c.fillText(s, x, y); };
    const stroke = (x0, y0, x1, y1, rgb, al, w = 1.6, dash) => { if (al < 0.01) return; c.strokeStyle = `rgba(${rgb},${al})`; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); };
    const dot = (x, y, r, rgb, al) => { if (al < 0.01) return; c.fillStyle = `rgba(${rgb},${al})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    const TOP = 258, FOOT = 1090, WH = "226,231,245", YE = "255,214,102", vis = (y) => clamp((y - TOP) / 36) * clamp((FOOT - y) / 50);
    const go = ease(on), XL = lerp(-40, 138, go), L = tempAt(front), Y = (k) => YN - (k - L) * S;
    // the panel
    c.fillStyle = `rgba(5,7,16,${0.8 * a})`; c.fillRect(0, 0, XL, HH); stroke(XL, 0, XL, HH, WH, 0.75 * a, 2.2);
    if (tA > 0.01) { word("TEMPERATURE", XL - 8, TOP + 26, 15.5, WH, tA, "right", 700);
      const v2 = (y) => vis(y) * clamp((y - TOP - 44) / 30), scale = (x, dir, rgb, of, name, hold) => { const lo = Math.floor(of(L - 2.8)), hi = Math.ceil(of(L + 5.2)); for (let n = Math.min(lo, hi) - 1; n <= Math.max(lo, hi) + 1; n++) { const inv = of(1) < of(0), yo = (e) => YN - ((inv ? of(0) - e : e - of(0)) - L) * S; for (let j = 2; j < 10; j++) { const y = yo(n + Math.log10(j)), al = tA * v2(y); stroke(x, y, x + dir * (j === 5 ? 9 : 6), y, rgb, 0.45 * al, 1.3); } const y = yo(n), al = tA * v2(y) * (hold ? clamp((Math.abs(y - YN) - 24) / 14) : 1); stroke(x, y, x + dir * 13, y, rgb, 0.9 * tA * v2(y), 2); const nm = name(n); let f = 16.5; c.font = `600 ${f}px Inter, sans-serif`; const room = dir < 0 ? x - 24 : 720 - x - 20, wd = c.measureText(nm).width; if (wd > room) f *= room / wd; word(nm, x + dir * 17, y + 6, f, rgb, al, dir < 0 ? "right" : "left"); } };
      scale(XL, -1, WH, (k) => k, (n) => kelvin(n), true);
      // here and now
      stroke(XL, YN, 720, YN, YE, 0.22 * tA, 1.4, [3, 7]); c.font = "700 19px Inter, sans-serif"; const s = kelvin(L), w = Math.min(134, c.measureText(s).width + 16); c.fillStyle = `rgba(8,10,20,${0.96 * tA})`; c.strokeStyle = `rgba(${YE},${tA})`; c.lineWidth = 2.2; c.beginPath(); c.roundRect(XL - w - 5, YN - 18, w, 36, 9); c.fill(); c.stroke(); let px = 19; while (c.measureText(s).width > w - 12 && px > 13) c.font = `700 ${--px}px Inter, sans-serif`; c.fillStyle = `rgba(${YE},${tA})`; c.textAlign = "center"; c.fillText(s, XL - 5 - w / 2, YN + 6.5); dot(XL, YN, 6, YE, tA); }
    // what has been pinned: it leaves its circle, lands at its temperature, and goes up with the scale
    for (const p of [...(pins || []), ...own.map(q => { const v = proj ? proj(q.r, 0, -q.m) : [0, 0, 9]; return { ...q, x: v[0], y: v[1], px: q.px || 60 }; })]) { const age = t - p.t - (p.wait ?? 0.9); if (age <= 0 || tA < 0.01) continue; const u = ease(age / 0.85), kL = Math.log10(p.k), yT = Y(kL), D = 58, xT = XL + 40 + (p.lane || 0) * 66, x = lerp(p.x, xT, u), y = lerp(p.y, yT, u) - 60 * Math.sin(Math.PI * u), d = lerp(p.px * (p.kind === "h2" ? 0.8 : 1), D, u), al = tA * clamp(age / 0.2) * (u < 1 ? 1 : clamp((yT - TOP + 6) / 40));
      if (al < 0.01) continue; const land = clamp((age - 0.85) / 0.35);
      stroke(xT, yT, XL, yT, YE, land * al * 0.9, 2); dot(XL, yT, 5, YE, land * al);
      c.strokeStyle = `rgba(255,236,180,${al * (0.35 + 0.6 * (1 - land))})`; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, d * 0.62, 0, TAU); c.fillStyle = `rgba(6,8,18,${0.55 * al * u})`; c.fill(); c.stroke(); picture(c, p.kind, x, y, d, t, al, lab); if (p.under) word(p.name, Math.max(x, XL + 46), y - D * 0.62 - 9, 17, YE, al * land, "center"); else word(p.name, x + D * 0.62 + 7, y + 6, 17, YE, al * land, "left"); }
  } }; }
