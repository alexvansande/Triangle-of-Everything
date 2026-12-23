// The Big Bang video's opening, drawn on the white frame (the author, 2026-12-22): "when we say 'and space' add horizontal
// lines and when I say 'and time' add vertical lines to the white screen. Don't wobble anything yet … add vertical labels
// for the density lines (vertical lines) and an axis for time on top … highlight the first vertical line in red and write
// 'Planck density' … a new lighter opacity axis for size and mass (diagonal in our view) … highlight just the value
// 'Planck length' and 'Planck energy' … draw [the Schwarzschild radius] along the mass-size axis and turn everything
// outside of it black. When I talk about the Compton line do the same. Now we have our triangle chart, all white on the
// remaining black … now fade the white triangle into the color background".
// The camera looks straight down with the density lines upright, so the plane is flat and everything goes through the
// same `proj` as the 3D chart under it: as `paint` clears the white, the colours are already in place.
// Coordinates here: u along a density line (upwards), v across them (to the right, thinner and later).
const Q = Math.sqrt(10), BH = 28.13, CO = -37.45, RU = 28.2, K43 = Math.log10(4 * Math.PI / 3);
const AP = [(CO - BH) / 2, (CO + BH) / 2], AU = (AP[0] + 3 * AP[1]) / Q, AV = (3 * AP[0] - AP[1]) / Q;
const vOf = (rho) => -(rho + K43) / Q, RHO0 = -Q * AV - K43, TODAY = -29.5;
const timeOf = (lt) => 5.65 - 2 * lt;   // log10 density at 10^lt s: ρ = 4.5e5 / t² (radiation; today's 13.8 Gyr falls on it too)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const INK = [22, 26, 44], PALE = [226, 231, 245], RED = [226, 28, 44];

export function openTracks(cues) { const by = {};
  for (const c of cues.filter(c => c.open3).sort((a, b) => a.time - b.time)) for (const [k, to] of Object.entries(c.open3)) if (k !== "dur") (by[k] ||= []).push({ t: c.time, to, dur: c.open3.dur ?? 1.5 });
  return { any: cues.some(c => c.open3), at: (k, t) => { let v = 0; for (const s of by[k] || []) { if (s.t > t) break; v = lerp(v, s.to, ease((t - s.t) / s.dur)); } return v; } }; }

// text with ^{…} for a raised part, drawn at the origin of the current transform
function rich(ctx, str, px, rgb, a, { align = "left", weight = 600, halo = null } = {}) { if (a < 0.02) return;
  const parts = str.split(/\^\{([^}]*)\}/).map((s, i) => ({ s, up: i % 2 })), font = (p) => { ctx.font = `${weight} ${p.up ? px * 0.66 : px}px Inter, sans-serif`; };
  let w = 0; for (const p of parts) { font(p); w += p.w = ctx.measureText(p.s).width; }
  let x = align === "center" ? -w / 2 : align === "right" ? -w : 0; ctx.textAlign = "left"; ctx.lineJoin = "round";
  for (const p of parts) { font(p); const y = p.up ? -px * 0.38 : 0; if (halo) { ctx.lineWidth = px * 0.3; ctx.strokeStyle = `rgba(${halo},${a})`; ctx.strokeText(p.s, x, y); } ctx.fillStyle = `rgba(${rgb.map(Math.round)},${a})`; ctx.fillText(p.s, x, y); x += p.w; } }

const NUMS = false;   // the numbers are on the axes at the frame's edges (src/narr-axes.js; the author, 2026-12-23), not along the lines
let LAYER = null;   // the white sheet is drawn whole on its own canvas, then laid over the chart: fading, nothing under it on the sheet shows through
export function drawOpening(out, proj, O, { t, HH, white, front }) {
  if (!O.any) { if (white > 0.01) { out.fillStyle = `rgba(255,255,255,${white})`; out.fillRect(0, 0, 720, HH); } return; }
  let ctx = out; const g = (k) => O.at(k, t), paint = g("paint"), A = white * (1 - paint);
  const fade = g("fade"), time = g("time"), dens = g("dens"); if (A < 0.004 && time < 0.01 && dens < 0.01) return;
  const P = (u, v) => proj((u + 3 * v) / Q, 0, -(3 * u - v) / Q), C = (r, m) => proj(r, 0, -m), [ax, ay] = P(AU, AV), U1 = P(AU + 1, AV), V1 = P(AU, AV + 1), sc = V1[0] - ax, uy = U1[1] - ay;   // px to a unit across, and up
  const uAt = (y) => AU + (y - ay) / uy, X = (rho) => ax + (vOf(rho) - AV) * sc;
  const bh = g("bh"), co = g("co"), ru = g("ru"), blk = (p) => ease((p - 0.35) / 0.65), line = (p) => ease(p / 0.45);
  // how dark the paper is at a place, for what is written on it
  const dark = (u, v) => { const r = (u + 3 * v) / Q, m = (3 * u - v) / Q; return Math.max(paint, 1 - white, ease(fade * 1.6), m > r + BH ? ease(blk(bh) * 3) : 0, m < CO - r ? ease(blk(co) * 3) : 0, r > RU ? ease(blk(ru) * 3) : 0); };
  const tone = (d, a = INK, b = PALE) => a.map((c, i) => lerp(c, b[i], d));
  const seg = (a, b, k, rgb, al, w) => { if (al < 0.01 || k <= 0) return; ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); ctx.stroke(); };
  out.save();
  if (A > 0.004) {
    if (A < 0.999) { LAYER ||= document.createElement("canvas"); if (LAYER.width !== out.canvas.width || LAYER.height !== out.canvas.height) { LAYER.width = out.canvas.width; LAYER.height = out.canvas.height; } ctx = LAYER.getContext("2d"); ctx.setTransform(out.getTransform()); }
    ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 720, HH);
    // space: level lines, each drawn from the middle out; more of them open between the old
    const h = g("h"), more = g("more"), v = g("v"), faint = 1 - g("axes"), STEP = 10 / Q, gone = 1 - Math.max(blk(bh), 0);
    const hl = (u, k, a) => { const y = ay + (u - AU) * uy; if (y < -5 || y > HH + 5 || k <= 0) return; ctx.fillStyle = `rgba(${INK},${a})`; ctx.fillRect(360 - 360 * k, y - 0.9, 720 * k, 1.8); };
    for (let i = -14; i <= 14; i++) { const u = AU + i * STEP, stag = Math.abs(u - 5) / 60; hl(u, ease(h * 2.2 - stag), 0.42 * faint * gone); hl(u + STEP / 2, ease(more * 2.5 - stag - 0.3 * ((i * 7) & 1)), 0.26 * faint * gone); }
    // time: upright lines, one to each ten powers of ten of density, the first at the Planck density
    for (let i = 0; i < 26; i++) { const rho = i ? 90 - 10 * i : RHO0, x = X(rho), k = ease(v * 1.5 - Math.abs(x - 360) / 1500) * (rho < -31 ? 1 - time : 1); if (x < -5 || x > 725 || k <= 0) continue;
      const y0 = HH / 2 * (1 - k), key = i % 3 ? 0 : dens * (1 - bh), wd = lerp(1.8, 3.6, key); ctx.fillStyle = `rgba(${INK},${lerp(lerp(0.42, lerp(0.26, 0.95, key), i % 3 ? dens : 1), 0.16, bh)})`; ctx.fillRect(x - wd / 2, y0, wd, HH - 2 * y0); }   // (once they have names, the named ones, one in three, are the dark ones)
    // size and energy (the author, 2026-12-23: "it's important not to have that origin point … start with a line saying
    // Planck length, and then a line of Planck energy, and then from each we run the numbers"): two lines right across the
    // frame, then the chart's own grid opening out from them, its numbers written along the two
    const axes = g("axes");
    if (axes > 0.01) { const k1 = ease(axes / 0.3), k2 = ease((axes - 0.28) / 0.3), run = 62 * ease((axes - 0.55) / 0.45), Z = 90, off = 1 - blk(bh), angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), aS = angOf(C(AP[0], AP[1]), C(AP[0] + 5, AP[1])), aM = angOf(C(AP[0], AP[1]), C(AP[0], AP[1] - 5)), wide = clamp((sc * 5 / Q - 14) / 16);
      const put = (p, an, dx, dy, s, px, rgb, a, o2) => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(an); ctx.translate(dx, dy); rich(ctx, s, px, rgb, a, { ...o2, halo: "255,255,255" }); ctx.restore(); }, SZ = [0, 104, 178], EN = [178, 84, 0];
      for (let i = 1; i <= 12; i++) for (const sg of [1, -1]) { const al = clamp((run - i * 5) / 6 + 0.4) * (sg > 0 ? 1 : 0.45) * axes; if (al < 0.02) continue; const e = lerp(0, Z, clamp((run - i * 5) / 20 + 0.3));
          seg(C(AP[0] + sg * i * 5, AP[1] - e), C(AP[0] + sg * i * 5, AP[1] + e), 1, SZ, 0.4 * al, 1.8); seg(C(AP[0] - e, AP[1] - sg * i * 5), C(AP[0] + e, AP[1] - sg * i * 5), 1, EN, 0.4 * al, 1.8);
          if (NUMS && sg > 0 && off > 0.02) { if (i % 2) put(C(AP[0] + i * 5, AP[1]), aS, 6, -9, `10^{${String(Math.round(-32.8 + i * 5)).replace("-", "−")}} cm`, 24, SZ, 0.95 * al * off * wide); put(C(AP[0], AP[1] - i * 5), aS, 8, -9, `10^{${String(19 - i * 5).replace("-", "−")}} GeV`, 24, EN, 0.95 * al * off * wide); } }
      const mL = C(AP[0], AP[1]), eL = [C(AP[0], AP[1] - Z), C(AP[0], AP[1] + Z)], eE = [C(AP[0] - Z, AP[1]), C(AP[0] + Z, AP[1])]; for (const [q, k, c] of [[eL, k1, SZ], [eE, k2, EN]]) { seg(mL, q[0], k, c, axes, 5); seg(mL, q[1], k, c, axes, 5); }
      put(C(AP[0], AP[1] + 9), aM, 0, 38, "Planck length", 32, SZ, ease(k1 * 2 - 1) * axes * off, { weight: 700, align: "center" }); put(C(AP[0] + 13, AP[1]), aS, 0, 38, "Planck energy", 32, EN, ease(k2 * 2 - 1) * axes * off, { weight: 700, align: "center" }); }
    // the first line
    const pk = g("planck"); if (pk > 0.01) { ctx.shadowColor = `rgba(${RED},0.6)`; ctx.shadowBlur = 16; seg([ax, HH / 2], [ax, -10], pk, RED, 1, 6); seg([ax, HH / 2], [ax, HH + 10], pk, RED, 1, 6); ctx.shadowBlur = 0;
      ctx.save(); ctx.translate(ax + 40, 560); ctx.rotate(-Math.PI / 2); rich(ctx, "Planck density", 38, RED, ease(pk * 2 - 1) * (1 - blk(bh)), { weight: 700, halo: "255,255,255" }); ctx.restore(); }
    // the sheet going back into the dark, with only the moment's line left on it
    if (fade > 0.002) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, 720, HH); }
    // the moment's density, running from it: the same red line, cut to the triangle
    if (front < RHO0 - 0.05) { const c = front + K43, r1 = (BH - c) / 2, r2 = (CO - c) / 4, a = C(Math.min(r1, RU), Math.min(r1, RU) + BH), b = C(r2, CO - r2); seg(a, b, 1, RED.map((c) => Math.round(lerp(c, 255, fade))), 1, 6); }
    // the limits: the line first, then the dark spills out from it
    const limit = (p, a, d, n, rgb) => { if (p <= 0) return; const k = 170 * blk(p) ** 1.5, S = 200, q = [[-S, 0], [S, 0], [S, k], [-S, k]].map(([s, o]) => C(a[0] + d[0] * s + n[0] * o, a[1] + d[1] * s + n[1] * o));
      if (k > 0) { ctx.fillStyle = "#000"; ctx.beginPath(); q.forEach((e, i) => ctx[i ? "lineTo" : "moveTo"](e[0], e[1])); ctx.fill(); }
      if (rgb) { const e = C(a[0] + d[0] * 86.25, a[1] + d[1] * 86.25); seg(C(...a), e, line(p), rgb, 1, 6); } };
    const s2 = Math.SQRT1_2; limit(ru, [RU, 0], [0, 1], [1, 0], null); limit(bh, AP, [s2, s2], [-s2, s2], [240, 84, 76]); limit(co, AP, [s2, -s2], [-s2, -s2], [64, 124, 255]);
    const name = (p, d, s, dy, big, small, rgb) => { const al = ease((p - 0.62) / 0.3); if (al < 0.01) return; const a = C(AP[0] + d[0] * s, AP[1] + d[1] * s), b = C(AP[0] + d[0] * (s + 5), AP[1] + d[1] * (s + 5)); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.translate(0, dy); rich(ctx, big, 34, rgb, al, { align: "center", weight: 700 }); ctx.translate(0, dy < 0 ? -42 : 34); rich(ctx, small, 24, PALE, al * 0.85, { align: "center" }); ctx.restore(); };
    const nm = 1 - g("quiet"); if (nm > 0.01) { ctx.globalAlpha = nm; name(bh, [s2, s2], 25, -20, "Schwarzschild radius", "relativity: past it, a black hole", [255, 128, 120]); name(co, [s2, -s2], 18, 46, "Compton wavelength", "quantum mechanics: past it, no size", [120, 170, 255]); ctx.globalAlpha = 1; }
    const ap = g("apex"); if (ap > 0.01) { const pu = 0.5 + 0.5 * Math.sin(3 * t); ctx.fillStyle = `rgba(${RED},${0.16 * ap})`; ctx.beginPath(); ctx.arc(ax, ay, 30 + 16 * pu, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(${RED},${ap})`; ctx.beginPath(); ctx.arc(ax, ay, 12, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(ax + 62, ay - 4); rich(ctx, "our theories", 32, RED, ap, { weight: 700, halo: "255,255,255" }); ctx.translate(0, 38); rich(ctx, "stop here", 32, RED, ap, { weight: 700, halo: "255,255,255" }); ctx.restore(); }
    ctx.restore(); if (ctx !== out) { out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = A; out.drawImage(LAYER, 0, 0); out.restore(); ctx = out; }
  }
  // each density written along its line
  const fit = clamp((sc * 10 / Q - 14) / 24);   // closer lines, smaller words
  // above the corner on the white sheet; once the limits are drawn, at the foot of each line, in the dark under Compton's
  if (dens > 0.01) for (let i = 3; i < 13; i += 3) { const rho = 90 - 10 * i, x = X(rho); if (x > 740 || x < 0) continue; const foot = co > 0.9, y = foot ? P(AU - (vOf(rho) - AV) / 2, vOf(rho))[1] + 14 : 565, al = ease(dens * 2.2 - i * 0.1) * (foot ? clamp((950 - y) / 60) : 1);
    ctx.save(); ctx.translate(x + (foot ? 6 : -6), y); ctx.rotate(-Math.PI / 2); rich(ctx, `10^{${String(rho).replace("-", "−")}} g/cm³`, lerp(22, 32, fit), foot ? PALE : INK, al * 0.9, { align: foot ? "right" : "left" }); ctx.restore(); }
  // time, along the top
  if (time > 0.01) { const y = 178, x0 = ax, x1 = X(TODAY), k = ease(time), xe = lerp(x0, x1, k), ut = uAt(y), dAt = (x) => dark(ut, AV + (x - ax) / sc), a = clamp(time * 4), px = lerp(17, 23, fit);
    const css = (x) => `rgba(${tone(dAt(x)).map(Math.round)},${a})`, xb = clamp(ax + (ut - AU) / 2 * sc, x0, xe);   // (it can cross the black hole line: dark on the white side, pale on the black)
    ctx.fillStyle = css(xb - 3); ctx.fillRect(x0, y - 1.5, xb - x0, 3); ctx.fillStyle = css(xb + 3); ctx.fillRect(xb, y - 1.5, xe - xb, 3); ctx.fillStyle = css(xe); ctx.beginPath(); ctx.moveTo(xe + 14, y); ctx.lineTo(xe - 4, y - 9); ctx.lineTo(xe - 4, y + 9); ctx.fill();
    ctx.save(); ctx.translate(Math.max(x0 + 14, 24), y - 22); rich(ctx, "TIME", px * 1.25, tone(dAt(x0 + 14)), a, { weight: 700 }); ctx.restore();
    for (const [lt, s, big] of [[-40, "10^{−40} s", 1], [-30, "10^{−30} s", 0], [-20, "10^{−20} s", 1], [-10, "10^{−10} s", 0], [0, "1 s", 1], [7.5, "1 year", 0], [17.6, "today", 1]]) { const x = X(timeOf(lt)), al = a * clamp((xe - x) / 30 + 0.4) * (big ? 1 : ease((fit - 0.85) * 8)); if (al < 0.02 || x < 0 || x > 716) continue;
      const rgb = tone(dAt(x)); ctx.fillStyle = `rgba(${rgb.map(Math.round)},${al})`; ctx.fillRect(x - 1.2, y - 8, 2.4, 16); ctx.save(); ctx.translate(Math.min(x, 720 - 34), y + 34); rich(ctx, s, px, rgb, al, { align: "center" }); ctx.restore(); }
    if (front < RHO0 - 0.05) { const x = X(Math.max(front, TODAY)), d = dAt(x); ctx.fillStyle = `rgba(${lerp(RED[0], 255, d)},${lerp(RED[1], 90, d)},${lerp(RED[2], 90, d)},${a})`; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); } }
  ctx.restore();
}
