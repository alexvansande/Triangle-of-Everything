// "Spinning black holes" (the author, 2026-12-27): what the chart can't draw by itself, on the canvas over it, as one run from
// the first cue with `spin: "phase"` (or several) to the end, so nothing cuts: the picture of a radius against a diameter; the speed needed
// to escape the Earth, ring by ring, and on in to where it is light's (8.9 mm, for all of the Earth's mass); the Earth squeezed
// into that; the black hole it makes, spinning up; then, with the chart back under it, the hole climbing from the no-spin line
// to the edge, the same size, up to twice the mass; and at the Planck point a particle that becomes one.
//   phases (each the time of its cue): dia, rad, units-off · esc, mass, dist, deep, light, trap, squeeze, hole ·
//   energy, same, turn · chart, pack, limit, fmass, fsize, fspeed, c, line, leave · particle, become
// The numbers: v = √(2GM/r) with the Earth's GM; the black hole's horizon r = (GM/c²)(1 + √(1 − a²)), so at one size
// its mass is 2 / (1 + √(1 − a²)) times the one that doesn't spin.
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * clamp(u), lg = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
const GM = 398600.44, C = 299792.458, RE = 6371, RS = 2 * GM / (C * C);   // km, s: RS = 8.87e-6 km
const vAt = (km) => Math.sqrt(2 * GM / km);
const BHC = 28.129, NOSPIN = Math.log10(2);   // log m = log r + BHC at the edge; the no-spin line, that less log 2
export const HOLE = { r: 6.472 };             // ten Suns without spin
export const holeM = (a) => HOLE.r + BHC - Math.log10(1 + Math.sqrt(Math.max(0, 1 - a * a)));
const APEX = [-32.79, -4.66];
let earth = null;
export const spinPending = () => { if (!earth) { earth = new Image(); earth.src = new URL("../content/icons/resolutions/1024/earth.webp", import.meta.url).href; } return earth.complete ? 0 : 1; };
const far = (km) => km >= 1 ? `${km.toLocaleString("en-US")} km` : km >= 0.001 ? `${Math.round(km * 1e3).toLocaleString("en-US")} m` : `${+(km * 1e5).toPrecision(1)} cm`;
const fast = (v) => v < 100 ? `${v.toPrecision(2)} km/s` : `${Math.round(+v.toPrecision(2)).toLocaleString("en-US")} km/s`;

// Light sent square to the radius, from r0 (1: the horizon, no spin): the true path, u = 1/r, u'' = 3/2 u^2 - u (Schwarzschild).
// From more than 1.5 it gets away, bent; at 1.5 it goes round; from nearer it falls in. Inside nothing can keep its distance, not
// even light: there the path is that of the light that goes the most sideways it can (E = 0, u'^2 = u^3 - u^2).
const RAYS = [[2.35, -2.5], [1.8, 0.2], [1.5, 1.5], [1.22, -1.2], [0.9, 2.5], [0.62, 0.75]].map(([r0, a0]) => { let u = 1 / r0, v = r0 < 1 ? Math.sqrt(u ** 3 - u * u) : 0, p = 0, s = 0; const h = 0.004, P = [[r0, 0, 0]], f = (x) => 1.5 * x * x - x; for (let i = 0; i < 4000; i++) { const k1 = f(u), um = u + h / 2 * v, vm = v + h / 2 * k1; u += h * vm; v += h * f(um); p += h; if (u < 0.12) break; const r = 1 / u, [q] = P[P.length - 1]; s += Math.hypot(r - q, r * h); P.push([r, p, s]); if (r < 0.04) break; } return { r0, a0, P, end: Math.abs(r0 - 1.5) < 1e-9 ? "round" : r0 > 1.5 ? "out" : "in" }; });

export function drawSpin(ctx, W, H, T, t, chart) {
  const S = W > H ? H / 720 : W / 432, cx = W / 2, cy = H * 0.44, on = (k, d = 0.5, o = 0) => T[k] == null ? 0 : sm((t - T[k] - o) / d);
  const word = (s, x, y, px, col, al, align = "center", w = 700) => { if (al < 0.01) return; ctx.globalAlpha = al; ctx.font = `${w} ${px * S}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 5 * S; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.globalAlpha = 1; };
  const line = (x0, y0, x1, y1, col, al, w = 2, dash = []) => { if (al < 0.01) return; ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w * S; ctx.lineCap = "round"; ctx.setLineDash(dash.map(v => v * S)); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; };
  const head = (x, y, dx, dy, col, al, s = 9) => { if (al < 0.01) return; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (dx * 1.5 + dy * 0.8) * s * S, y - (dy * 1.5 - dx * 0.8) * s * S); ctx.lineTo(x - (dx * 1.5 - dy * 0.8) * s * S, y - (dy * 1.5 + dx * 0.8) * s * S); ctx.fill(); ctx.globalAlpha = 1; };
  const ring = (x, y, r, col, al, w = 1.6, dash = []) => { if (al < 0.01 || r < 1) return; ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w * S; ctx.setLineDash(dash.map(v => v * S)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; };
  // a black hole, its horizon R px across its radius, spinning at `a`: space dragged round it, faster close in; ph: how far it has turned
  const hole = (x, y, R, a, al, ph) => { if (al < 0.01) return; ctx.save(); ctx.globalAlpha = al;
    const g = ctx.createRadialGradient(x, y, R * 0.98, x, y, R * 2.3); g.addColorStop(0, "rgba(255,214,150,.75)"); g.addColorStop(0.1, "rgba(255,170,90,.42)"); g.addColorStop(0.4, "rgba(255,130,60,.12)"); g.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.3, 0, TAU); ctx.fill();
    ctx.lineCap = "round"; for (let i = 0; i < 7; i++) { const f = 1.1 + 0.17 * i, w = ph / (f * f * f), n = 3; for (let j = 0; j < n; j++) { const g0 = w + j * TAU / n + i * 1.7, len = 0.25 + 1.25 * a; for (let s = 0; s < 8; s++) { ctx.globalAlpha = al * (0.12 + 0.75 * a) * (1 - i / 8) * (1 - s / 8); ctx.strokeStyle = i % 2 ? "#ffd9a0" : "#ffab66"; ctx.lineWidth = Math.max(0.8 * S, R * 0.035 * (1 - s / 10)); ctx.beginPath(); ctx.arc(x, y, R * f, g0 - len * (s + 1) / 8, g0 - len * s / 8); ctx.stroke(); } } }
    ctx.globalAlpha = al; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(255,226,180,.95)"; ctx.lineWidth = Math.max(1.2 * S, R * 0.03); ctx.stroke(); ctx.restore(); };
  ctx.save();

  // ── a matter of units: one circle, its diameter, its radius
  { const a = on("dia", 0.6, -0.9) * (1 - on("units-off", 0.6)), y = H * 0.2, R = 80 * S, u = on("rad", 0.45); if (a > 0.01) {
    ctx.globalAlpha = 0.72 * a; ctx.fillStyle = "#05060f"; ctx.beginPath(); ctx.arc(cx, y, R * 1.02, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ring(cx, y, R, "#ffffff", a, 2.6);
    const d = on("dia", 0.5), x0 = lerp(cx - R, cx, u), x1 = lerp(cx - R, cx + R, d); line(x0, y, x1, y, "#ffd54f", a * d, 4); ctx.globalAlpha = a; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, y, 4 * S, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    word("diameter: 2", cx, y - 20 * S, 21, "#ffd54f", a * d * (1 - u)); word("radius: 1", cx, y - 20 * S, 21, "#ffd54f", a * u); } }

  // ── the speed needed to escape
  const bg = T.esc == null || t < T.esc ? 0 : sm((t - T.esc) / 0.8) * (1 - on("chart", 1.3));
  const HZ = lerp(74, 96, on("squeeze", 0.9)) * S;   // (smaller while light's paths are drawn round it)
  const HR = 96 * S;   // the horizon's radius on the frame once we are in
  if (bg > 0.002) { ctx.globalAlpha = bg; ctx.fillStyle = "#02030a"; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 150; i++) { const p = Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, q = Math.abs(Math.sin(i * 311.7) * 24634.6) % 1; ctx.globalAlpha = bg * (0.12 + 0.4 * (p * 7 % 1)); ctx.fillStyle = "#cfdcff"; ctx.fillRect(((p * W + 3 * S * (t - T.esc)) % W), q * H, 1.2 * S, 1.2 * S); } ctx.globalAlpha = 1; }
  if (T.esc != null && t >= T.esc && t < T.hole + 0.1) {
    const al = bg, k0 = lg(118 * S / RE, 150 * S / 50000, sm((t - T.esc) / (T.deep - T.esc - 1.2))), k = t < T.deep ? k0 : lg(150 * S / 50000, HZ / RS, sm((t - T.deep) / (T.light + 0.9 - T.deep)));
    const X = Math.max(W, H), sq = T.squeeze, gone = on("deep", 1.6, 0.2);
    // the Earth: itself at first; as we go in past its surface, only its mass, at the middle
    const er = RE * k; if (er < X * 3 && t < sq && earth?.complete) { ctx.globalAlpha = al * (1 - gone) * sm((X * 3 - er) / (X * 2.2)); /* gone by the size it stops being drawn at: it blinked out half lit, 2026-12-29 */ ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, er, 0, TAU); ctx.clip(); const z = er * 2.06; ctx.drawImage(earth, cx - z / 2, cy - z / 2, z, z); ctx.restore(); ctx.globalAlpha = 1; }
    if (gone > 0.01 && t < sq) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26 * S); g.addColorStop(0, `rgba(190,225,255,${0.95 * al * gone})`); g.addColorStop(0.2, `rgba(120,190,255,${0.5 * al * gone})`); g.addColorStop(1, "rgba(90,160,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 26 * S, 0, TAU); ctx.fill(); word("all of the Earth’s mass", cx, cy + 40 * S, 19, "#cfe6ff", al * on("deep", 0.6, 0.9) * (1 - on("light", 0.5))); }
    // the rings, a distance and the speed needed there
    const RINGS = [50000, 20000, 10000, 1000, 100, 10, 1, 0.1, 0.01, 0.001, 1e-4, 1e-5]; let i = 0;
    for (const km of RINGS) { const r = km * k, first = km >= 10000, a = al * clamp((r - 34 * S) / (30 * S)) * clamp((X * 0.75 - r) / (X * 0.2)) * (first ? on("esc", 0.7, 0.9 + 0.5 * (2 - i)) : 1) * (1 - on("light", 0.6)); i++; if (a < 0.01) continue; const lit = first ? on("dist", 0.4) * (1 - on("deep", 0.8)) : 0; ring(cx, cy, r, lit > 0.5 ? "#ffe082" : "#78beff", a * 0.85, 1.5 + lit, [6, 6]);
      const la = a * clamp((W * 0.62 - r) / (30 * S)), an = -0.95, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; if (la > 0.01) { word(far(km), Math.min(x + 6 * S, W - 100 * S), y - 12 * S, 17, "#cfe6ff", la, "left"); word(fast(vAt(km)), Math.min(x + 6 * S, W - 100 * S), y + 8 * S, 21, "#ffffff", la, "left"); } }
    word("speed needed to escape", cx, H * 0.105, 25, "#9fd3ff", al * on("esc", 0.6, 0.9) * (1 - on("light", 0.5)));
    // two throws from the ground, exact in time and height: one falls back, the other never does
    { const tt = t - T.esc - 3.0, a = al * sm(tt / 0.3) * (1 - on("deep", 0.6)); if (a > 0.01) { const SL = 3000, s = tt * SL, RM = 20000, sc = Math.sqrt(RM ** 3 / (8 * GM)), e0 = Math.acos(2 * RE / RM - 1), up = sc * (e0 + Math.sin(e0)); let r1 = RE; if (s < 2 * up) { const y = Math.abs(up - s) / sc; let e = y / 2; for (let n = 0; n < 12; n++) e -= (e + Math.sin(e) - y) / (1 + Math.cos(e) + 1e-6); r1 = RM / 2 * (1 + Math.cos(e)); }
      const r2 = (RE ** 1.5 + 1.5 * Math.sqrt(2 * GM) * s) ** (2 / 3); for (const [r, an, col, txt] of [[r1, 2.55, "#ff9e8a", "9.2 km/s: falls back"], [r2, 0.75, "#a5f3b0", "11.2 km/s: escapes"]]) { const ux = Math.cos(an), uy = Math.sin(an), x = cx + ux * r * k, y = cy + uy * r * k; line(cx + ux * er, cy + uy * er, x, y, col, a * 0.5, 2); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 5 * S, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      word("9.2 km/s: falls back", cx - 98 * S, cy + 195 * S, 20, "#ff9e8a", a); word("11.2 km/s: escapes", cx + 98 * S, cy + 195 * S, 20, "#a5f3b0", a); } }
    word("mass: 6 × 10²⁴ kg", cx, cy + Math.max(er, 20 * S) + 22 * S, 20, "#ffffff", al * on("mass", 0.4) * (1 - on("deep", 0.5)));
    // where it is light's: the ring, gold; light sent sideways, from far to near: bent, caught, and inside always falling
    { const r = RS * k, a = al * on("light", 0.6), txt = a * (1 - sm((t - sq) / 0.5)); if (a > 0.01) { ctx.globalAlpha = a * 0.35 * on("trap", 0.8); ctx.fillStyle = "#3a1206"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ring(cx, cy, r, "#ffd54f", a, 3.2); const tl = txt * (1 - on("light", 0.45, 1.5)); word("8.9 mm from the center", cx, cy - r - 46 * S, 22, "#ffe082", tl); word("the speed of light", cx, cy - r - 22 * S, 27, "#ffd54f", tl);
      // light sent sideways, square to the radius, at each distance: the dots are the way it goes (RAYS)
      const out = t > sq ? sm((t - sq) / 0.6) : 0, tr = al * (1 - out); if (tr > 0.01) RAYS.forEach(({ r0, P, a0, end }, j) => { const t0 = T.light + 1.35 + 0.28 * j, s = (t - t0) * 1.75, a = tr * sm((t - t0) / 0.3); if (a < 0.01) return; const col = end === "out" ? "#a5f3b0" : end === "round" ? "#ffffff" : "#ff9e8a", at = (p) => [cx + Math.cos(a0 - p[1]) * p[0] * r, cy + Math.sin(a0 - p[1]) * p[0] * r];
        const L = end === "round" ? 1.5 * TAU : P[P.length - 1][2], find = (d) => { let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; P[m][2] > d ? hi = m : lo = m; } const A = P[lo], B = P[hi], u = clamp((d - A[2]) / (B[2] - A[2] || 1)); return A.map((v, q) => v + (B[q] - v) * u); };
        const e = Math.min(Math.max(0, s), L), gap = 0.095; ctx.fillStyle = col; for (let d = gap; d < e; d += gap) { const [x, y] = at(find(d)); ctx.globalAlpha = a * 0.8; ctx.beginPath(); ctx.arc(x, y, 1.7 * S, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
        // where it starts, and which way it was sent: square to the radius
        const [x0, y0] = at(P[0]), tx = Math.sin(a0), ty = -Math.cos(a0), q = 25 * S; line(cx + Math.cos(a0) * r * 0.06, cy + Math.sin(a0) * r * 0.06, x0, y0, "#ffffff", a * 0.16, 1.2); line(x0, y0, x0 + tx * q, y0 + ty * q, col, a, 3); head(x0 + tx * (q + 7 * S), y0 + ty * (q + 7 * S), tx, ty, col, a, 7); ctx.globalAlpha = a; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x0, y0, 3.6 * S, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        if (s > 0) { const w = end === "round" ? s % L : s; if (w < L) { const [x, y] = at(find(w)); ctx.globalAlpha = a; ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(x, y, 4.4 * S, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } } });
      const kk = tr * on("light", 0.5, 1.6); word("light, sent out sideways", cx, H * 0.105, 25, "#ffffff", kk); word("escapes", cx - 92 * S, cy + 212 * S, 23, "#a5f3b0", kk); word("falls in", cx + 92 * S, cy + 212 * S, 23, "#ff9e8a", kk); } }
    // the squeeze: the whole Earth, from far outside the frame down to that ring
    if (t >= sq && earth?.complete) { const u = clamp((t - sq) / (T.hole - sq)), r = lg(X * 1.4, HR * 0.98, 1 - (1 - u) ** 1.6), sh = u * 3 * S, x = cx + sh * Math.sin(71 * t), y = cy + sh * Math.cos(53 * t); ctx.globalAlpha = al * sm(u / 0.12); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const z = r * 2.06; ctx.drawImage(earth, x - z / 2, y - z / 2, z, z); ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = `rgba(255,${Math.round(120 + 100 * u)},60,${0.65 * u * u})`; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); ctx.globalAlpha = 1; for (let j = 0; j < 8; j++) { const an = j * TAU / 8 + 0.2, q = r + (46 - 14 * Math.sin(9 * t)) * S; line(cx + Math.cos(an) * (q + 34 * S), cy + Math.sin(an) * (q + 34 * S), cx + Math.cos(an) * q, cy + Math.sin(an) * q, "#ff8a65", al * sm((u - 0.3) / 0.3), 3.4); head(cx + Math.cos(an) * (q - 6 * S), cy + Math.sin(an) * (q - 6 * S), -Math.cos(an), -Math.sin(an), "#ff8a65", al * sm((u - 0.3) / 0.3), 8); } }
  }

  // ── the black hole it makes: still, then spinning; then on the chart, climbing
  if (T.hole != null && t >= T.hole) {
    const u = on("chart", 1.5), a = T.turn == null ? 0 : 0.62 * on("turn", 2.6) * (1 - on("chart", 1.0)) + (T.pack != null ? 0.96 * sm((t - T.pack) / 3.6) : 0) + 0.04 * on("limit", 1.4), M = holeM(Math.min(1, a) * (t < T.chart + 1.5 && t < T.pack ? 0 : 1));
    const px = chart.X(HOLE.r), py = chart.Y(M), x = lerp(cx, px, u), y = lerp(cy, py, u), Rc = 27 * S, R = lg(HR, Rc, u), out = on("leave", 1.2), al = 1 - out, up = clamp(a);
    // (its turning: the running sum of its spin, in closed steps so any frame can be drawn by itself)
    let ph = 0; for (let q = T.hole; q < t; q += 0.05) { const s = 0.62 * (T.turn == null ? 0 : sm((q - T.turn) / 2.6) * (1 - sm((q - T.chart) / 1))) + (T.pack != null ? 0.96 * sm((q - T.pack) / 3.6) : 0); ph += Math.min(0.05, t - q) * (0.15 + 6.5 * s); }
    const wob = on("limit", 0.6, 1.0) * (1 - on("fmass", 0.5)) * 2.2 * S;   // held at the limit
    if (u > 0.01 && al > 0.01) { const y0 = chart.Y(holeM(0)), g = al * on("pack", 0.5); ring(px, y0, Rc, "#ffffff", g * 0.8, 1.8, [4, 4]); word("no spin", px + Rc + 12 * S, y0 + 4 * S, 20, "#e6e9f0", g, "left"); line(px - Rc, y0, px - Rc, py, "#9fd3ff", g * 0.6, 1.4, [3, 5]); line(px + Rc, y0, px + Rc, py, "#9fd3ff", g * 0.6, 1.4, [3, 5]); word("same size", px, y0 + Rc + 20 * S, 21, "#9fd3ff", al * on("size", 0.4) * (1 - on("fmass", 0.5)));
      const v = al * on("twice", 0.5) * (1 - on("limit", 0.6)); line(px - Rc - 26 * S, y0, px - Rc - 26 * S, py + 10 * S, "#ffd54f", v, 4); head(px - Rc - 26 * S, py, 0, -1, "#ffd54f", v, 9); word("up to", px - Rc - 40 * S, (y0 + py) / 2 - 15 * S, 19, "#ffd54f", v, "right"); word("2× the mass", px - Rc - 40 * S, (y0 + py) / 2 + 7 * S, 24, "#ffd54f", v, "right"); }
    hole(x + wob * Math.sin(83 * t), y + wob * Math.cos(61 * t), R, up, al, ph);
    if (u > 0.5) word(`spin ${Math.round(100 * Math.min(1, a))}%`, px + Rc + 12 * S, py - 2 * S, 23, a > 0.995 ? "#ffd54f" : "#ffffff", al * on("pack", 0.5) * sm((chart.Y(holeM(0)) - py) / (18 * S)) , "left");
    // the flash
    { const f = clamp((t - T.hole) / 1.0); if (f < 1) { const fr = HR + 300 * S * Math.sqrt(f), g = ctx.createRadialGradient(cx, cy, HR * 0.9, cx, cy, fr); g.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - f)})`); g.addColorStop(0.5, `rgba(255,210,150,${0.4 * (1 - f)})`); g.addColorStop(1, "rgba(255,190,120,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, fr, 0, TAU); ctx.arc(cx, cy, HR, 0, TAU, true); ctx.fill(); } }
    const b = bg; word("black hole", cx, cy + HR + 40 * S, 28, "#ffffff", b * on("hole", 0.5, 0.3) * (1 - on("talk", 0.5)));
    // what it holds: matter falling in, then light; they are the same
    const m = b * on("masses", 0.5) * (1 - on("turn", 0.6)), e = b * on("energy", 0.5) * (1 - on("turn", 0.6)); for (let j = 0; j < 22; j++) { const li = j % 2, A = li ? e : m; if (A < 0.01) continue; const f = ((t * (li ? 0.75 : 0.42) + j * 0.618) % 1), an = j * 2.39996 + 0.7 * f, rr = HR * (3.1 - 2.1 * f), X = cx + Math.cos(an) * rr, Y = cy + Math.sin(an) * rr, q = A * sm(f / 0.2); if (li) line(X, Y, X + Math.cos(an) * 22 * S, Y + Math.sin(an) * 22 * S, "#ffe082", q, 3); else { ctx.globalAlpha = q; ctx.fillStyle = "#9fb4d8"; ctx.beginPath(); ctx.arc(X, Y, (3.5 + 2.5 * ((j * 0.37) % 1)) * S, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } }
    const j = on("same", 0.6), y1 = cy + HR + 62 * S; word("mass", cx - lerp(70, 62, j) * S, y1, 32, "#b9cbea", m); word("energy", cx + lerp(70, 62, j) * S, y1, 32, "#ffe082", e); word("=", cx - 6 * S, y1, 34, "#ffffff", b * j * (1 - on("turn", 0.6)));
    word("spin is energy too", cx, y1, 30, "#ffe082", b * on("spinen", 0.5));
    // how spin is measured, and what caps it
    { const F = 1 - on("line", 0.7, 0.3), y2 = H * 0.13, c = on("c", 0.5); word("spin =", cx, y2 - 34 * S, 30, "#ffffff", F * on("fspin", 0.4)); word("mass", cx - 122 * S, y2, 34, "#b9cbea", F * on("fmass", 0.4)); word("×", cx - 72 * S, y2, 26, "#ffffff", F * on("fsize", 0.4)); word("size", cx - 32 * S, y2, 34, "#9fd3ff", F * on("fsize", 0.4)); word("×", cx + 10 * S, y2, 26, "#ffffff", F * on("fspeed", 0.4)); word("speed", cx + 76 * S, y2, 34, c > 0.5 ? "#ffd54f" : "#ffffff", F * on("fspeed", 0.4)); word("at most, light’s", cx + 76 * S, y2 + 30 * S, 22, "#ffd54f", F * c); }
  }

  // ── the Planck point: the heaviest particle, up the Compton line, and what it becomes
  if (T.particle != null && t >= T.particle) { const u = sm((t - T.particle) / (T.become - T.particle)), a = on("particle", 0.5), b = on("become", 0.7), r = lerp(APEX[0] + 1.05, APEX[0], u), m = lerp(APEX[1] - 1.05, APEX[1], u), x = chart.X(r), y = chart.Y(m), R = lerp(26, 15, u) * S;
    if (b < 0.99) { const q = a * (1 - b), g = ctx.createRadialGradient(x, y, 0, x, y, R * 2.4); g.addColorStop(0, `rgba(255,255,255,${q})`); g.addColorStop(0.25, `rgba(130,230,245,${0.8 * q})`); g.addColorStop(1, "rgba(77,208,225,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.4, 0, TAU); ctx.fill(); ctx.strokeStyle = "#e0fbff"; ctx.lineWidth = 2 * S; ctx.globalAlpha = q; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const v = (i / 60 - 0.5) * 2, n = lerp(3, 7, u), Y = y + R * 0.9 * Math.exp(-3 * v * v) * Math.sin(v * n * Math.PI - 9 * t), X = x + v * R * 2.1; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.globalAlpha = 1; word("a particle, heavier and smaller", W * 0.52, H * 0.7, 21, "#9ff0fb", q * on("particle", 0.6, 0.6)); }
    if (b > 0.01) { const X = chart.X(APEX[0]), Y = chart.Y(APEX[1]), f = clamp((t - T.become) / 0.9); if (f < 1) ring(X, Y, (20 + 130 * Math.sqrt(f)) * S, "#ffe9c4", 1 - f, 3); hole(X, Y, 30 * S * lerp(0.4, 1, b), 1, b, 1 + 7 * (t - T.become)); } }
  ctx.restore();
}
