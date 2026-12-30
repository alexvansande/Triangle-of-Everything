// The chart's own axes at the frame's edges (the author, 2026-12-23: "whenever we show The Chart keep an axis on the
// bottom for size, on the left for energy (for particles) and on the bottom (wavelength for particle) or on the right for
// mass (for objects above a planck mass when we dont show energy) … all aligned on the bottom but with the tick actually
// inclined to match the angle of the axis coming in"). Every tick is where a line of one size, or of one mass, leaves the
// frame, and leans as that line does, from whatever side the camera looks.
//   axes3: { on: 0..1, side, dur }     side 0: energy, at the left (and wavelength along the foot); 1: mass, at the right. One
//   or the other, never both (the author, 2026-12-23).     what has just been put on the chart is read on both, for two seconds
import { WIDE, VW } from "./narr-frame.js";
import { tracks } from "./narr-chart3d-theater.js";
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const PLANCK = -4.66, EV = 32.749, CY = "130,215,255", OR = "255,190,110";   // log10 g; 1 g is 10^32.749 eV
const SUP = (n) => String(n).replace(/[-0-9]/g, (c) => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
const pick = (L, U) => { let u = U[0]; for (const q of U) if (L >= (q[3] ?? q[0]) - 0.003) u = q; return u; };
const num = (v) => v >= 1e3 ? Math.round(+v.toPrecision(2)).toLocaleString("en-US") : String(+v.toPrecision(2));
const say = (L, U) => { const u = pick(L, U), n = num(10 ** (L - u[0])); return `${n} ${n === "1" ? u[1].replace(/^(ton|Sun|Earth)s$/, "$1") : u[1]}`; };
const LEN = [[-13, "fm"], [-10, "pm"], [-7, "nm"], [-4, "µm"], [-1, "mm"], [2, "m"], [5, "km"], [11, "M km"], [13.175, "AU", 0, 12.4], [17.976, "ly", 0, 17.4], [23.976, "M ly"], [26.976, "B ly"]];
const ENE = [[-3, "meV"], [0, "eV"], [3, "keV"], [6, "MeV"], [9, "GeV"], [12, "TeV"], [15, "PeV"], [18, "EeV"]];
const WGT = [[-18, "ag"], [-15, "fg"], [-12, "pg"], [-9, "ng"], [-6, "µg"], [-3, "mg"], [0, "g"], [3, "kg"], [6, "tons"], [12, "M tons"], [15, "B tons"], [18, "T tons"], [27.776, "Earths", 0, 26.4], [33.299, "Suns", 0, 31.8], [39.299, "M Suns"], [42.299, "B Suns"], [45.299, "T Suns"]];
export const sizeOf = (r) => r < -15 ? `10${SUP(Math.round(r - 2))} m` : say(r, LEN), energyOf = (m) => m + EV > 20.5 ? `10${SUP(Math.round(m + EV))} eV` : say(m + EV, ENE), massOf = (m) => m < -18 ? `${WIDE && Math.abs(m - Math.round(m)) > 0.02 ? `${(10 ** (m - Math.floor(m))).toFixed(1)}×10${SUP(Math.floor(m))}` : `10${SUP(Math.round(m))}`} g` : say(m, WGT);
// [where, words, rank]: the first ranks are there from afar, the others come in as there is room
const rank = (n, a, b) => n % a === 0 ? 0 : n % b === 0 ? 1 : 2;
const SIZE = [], ENERGY = [], MASS = [];
for (let n = -34; n <= 12; n++) SIZE.push([n, sizeOf(n), n < -15 ? (n % 6 === -4 ? 0 : n % 3 === -1 ? 1 : 2) : (n + 10) % 6 === 0 ? 0 : (n + 10) % 3 === 0 ? 1 : 2]);
for (const [k, r] of [[13.175, 1], [14.175, 2], [15.175, 1], [16.175, 2], [17.976, 0], [18.976, 2], [19.976, 2], [20.976, 1], [21.976, 2], [22.976, 2], [23.976, 0], [24.976, 2], [25.976, 2], [26.976, 1]]) SIZE.push([k, sizeOf(k), r]);
for (let e = -6; e <= 28; e++) ENERGY.push([e - EV, energyOf(e - EV), rank(e, 6, 3)]);
for (let n = -30; n <= 21; n++) MASS.push([n, massOf(n), rank(n, 6, 3)]);
for (const [k, s, r] of [[25.87, "Moon", 2], [27.776, "Earth", 0], [30.278, "Jupiter", 1], [33.299, "Sun", 0], [34.299, "10 Suns", 2], [35.299, "100 Suns", 2], [36.299, "1,000 Suns", 1], [37.299, "10k Suns", 2], [38.299, "100k Suns", 2], [39.299, "1M Suns", 0], [42.299, "1B Suns", 1], [45.299, "1T Suns", 0], [48.299, "10¹⁵ Suns", 1], [51.299, "10¹⁸ Suns", 0], [54.299, "10²¹ Suns", 1]]) MASS.push([k, s, r]);
for (const q of SIZE) if ([-28, -10, 2, 17.976].includes(q[0])) q[2] = -1;   // (the few that stay when the whole chart is in view)
// how far each is from the nearest of its own rank or a higher one
for (const L of [SIZE, ENERGY, MASS]) for (const q of L) q.gap = Math.min(99, ...L.filter(o => o !== q && o[2] <= q[2]).map(o => Math.abs(o[0] - q[0])));

export function makeAxes(cues) { const T = tracks(cues, "axes3"); if (!T.any) return null;
  return { on: (t) => T.at("on", t), side: (t) => T.at("side", t), draw(c, { t, HH, proj, cr, cm, dist, temp = 0, news = [], paper = 0, top = 296 }) { const on = T.at("on", t), ON = on, side = T.at("side", t), kE = ease(1 - 2 * side), kM = ease(2 * side - 1); if (on < 0.004 || !proj) return; let HALO = true;
    const FY = WIDE ? 662 : 1176, XL = WIDE ? 104 : 80, XR = WIDE ? VW - 116 : 626, TOP = top, LOW = WIDE ? 640 : 1052, h = 0.12 * dist;
    const word = (s, x, y, px, rgb, al, align = "left", w = 600) => { if (al < 0.02) return; c.font = `${w} ${px}px Inter, sans-serif`; c.textAlign = align; c.lineJoin = "round"; c.lineWidth = px * 0.24; c.strokeStyle = `rgba(0,0,0,${0.8 * al})`; if (HALO) c.strokeText(s, x, y); c.fillStyle = `rgba(${rgb},${al})`; c.fillText(s, x, y); };
    const stroke = (x0, y0, x1, y1, rgb, al, w = 2, dash) => { if (al < 0.01) return; c.strokeStyle = `rgba(${rgb},${al})`; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); };
    // where the line of one size (or one mass) meets an edge, and how it leans there
    const sizeAt = (r) => { const a = proj(r, 0, -(cm - h)), b = proj(r, 0, -(cm + h)); if (a[2] > 1 || b[2] > 1 || Math.abs(b[1] - a[1]) < 1e-6) return null; const k = (b[0] - a[0]) / (b[1] - a[1]), l = Math.hypot(k, 1); return { x: a[0] + k * (FY - a[1]), y: FY, ux: -k / l, uy: -1 / l }; };
    const massAt = (m, X) => { const a = proj(cr - h, 0, -m), b = proj(cr + h, 0, -m); if (a[2] > 1 || b[2] > 1 || Math.abs(b[0] - a[0]) < 1e-6) return null; const k = (b[1] - a[1]) / (b[0] - a[0]), l = Math.hypot(1, k), s = X < VW / 2 ? 1 : -1; return { x: X, y: a[1] + k * (X - a[0]), ux: s / l, uy: s * k / l }; };
    const read = (L, at, along, need, lim) => { const p0 = at(L === SIZE ? cr : cm), p1 = at((L === SIZE ? cr : cm) + 1); if (!p0 || !p1) return []; const s = Math.abs(along(p1) - along(p0)), out = []; for (const q of L) { const p = at(q[0]); if (!p) continue; const al = clamp((q.gap * s - need * (q[2] < 0 ? 0.7 : 1)) / (0.35 * need)) * lim(p, q[0]); out.push({ p, al, s: q[1], r: q[2], tick: lim(p, q[0]) * clamp((q.gap * s - 11) / 6) }); } return out; };
    const E = temp > 0.5 ? [] : read(ENERGY, (m) => massAt(m, XL), (p) => p.y, 27, (p, m) => clamp((p.y - TOP - 14) / 24) * clamp((LOW - p.y) / 24) * clamp((PLANCK + 0.4 - m) / 0.8) * (1 - 2 * temp));
    const M = read(MASS, (m) => massAt(m, XR), (p) => p.y, 27, (p, m) => clamp((p.y - TOP - 14) / 24) * clamp((LOW - p.y) / 24)); for (const q of E) { q.al *= kE; q.tick *= kE; } for (const q of M) { q.al *= kM; q.tick *= kM; }
    const sum = (L) => clamp(L.reduce((a, q) => a + q.al, 0) / 1.5), eK = on * kE * (temp > 0.5 ? 0 : 1 - 2 * temp), mK = on * kM * sum(M), x0 = lerp(lerp(14, XL, eK), 138, 2 * temp), x1 = lerp(VW - 14, XR, mK);
    const S = read(SIZE, sizeAt, (p) => p.x, 64, (p) => clamp((p.x - x0 - 14) / 22) * clamp((x1 + 20 - p.x) / 22));
    // (a number that is read out clears the ones next to it)
    const L = news.filter(q => q.age >= 0 && q.age < 2.8).sort((a, b) => a.age - b.age).slice(0, 2), clearing = (q, at, along, room) => { if (!L[0]) return 1; const k = ease((L[0].age - 0.45) / 0.35) * (1 - ease((L[0].age - 2.1) / 0.6)), p = at(L[0]); return p ? 1 - k * clamp((room - Math.abs(along(p) - along(q.p))) / 12) : 1; };
    for (const q of S) q.al *= clearing(q, (o) => sizeAt(o.r), (p) => p.x, 88); for (const q of M) q.al *= clearing(q, (o) => side > 0.5 && massAt(o.m, XR), (p) => p.y, 34); for (const q of E) q.al *= clearing(q, (o) => side < 0.5 && o.m < PLANCK && massAt(o.m, XL), (p) => p.y, 34);
    // no strips: white where it is dark, black where it is white, each line turning where the ground behind it does (the
    // author, 2026-12-23: "they have a ugly black rectangle … just make the axis white when it's on a black background and
    // vice versa"). On the white sheet that is a difference with white; over the lit chart, plain white with a dark edge
    const P0 = [[SIZE, sizeAt(-32.79), ["Planck length", "1.6×10⁻³⁵ m"]], [ENERGY, massAt(PLANCK, XL), ["Planck", "energy", "10²⁸ eV", "10³² K"]], [MASS, massAt(PLANCK, XR), ["Planck", "mass", "22 µg"]]].map(([L0, p, s]) => ({ L0, p, s, al: !p ? 0 : L0 === SIZE ? clamp((p.x - x0 + 20) / 22) * clamp((x1 + 10 - p.x) / 22) : clamp((p.y - TOP - 14) / 24) * clamp((LOW - p.y) / 24) * (L0 === MASS ? kM : temp > 0.5 ? 0 : kE * (1 - 2 * temp)) }));
    const shift = (x) => lerp(66, -70, ease((x - 90) / 100));   // (beside the line that comes down there, not under it)
    for (const [Q, k, room] of [[S, 0, 100], [E, 1, 0], [M, 2, 48]]) for (const q of Q) if (P0[k].al > 0) q.al *= 1 - P0[k].al * clamp(k === 1 ? Math.min((q.p.y - P0[1].p.y + 92) / 10, (P0[1].p.y + 20 - q.p.y) / 10) : (room - Math.abs(k ? P0[k].p.y - q.p.y : P0[k].p.x + shift(P0[k].p.x) - q.p.x)) / 10);
    const INK = "255,255,255"; const ink = (on, flip) => { if (on < 0.01) return; HALO = !flip; c.save(); if (flip) c.globalCompositeOperation = "difference"; const eK1 = eK * on / ON, mK1 = mK * on / ON;
    stroke(x0 === 138 ? 138 : 0, FY, VW, FY, INK, 0.8 * on, 2.2); stroke(XL, TOP - 26, XL, FY, INK, 0.8 * eK1, 2.2); stroke(XR, TOP - 26, XR, FY, INK, 0.8 * mK1, 2.2);
    const tick = (q, rgb, a) => { const L = q.r === 2 ? 15 : 30, al = a * Math.max(q.al, 0.4 * q.tick); stroke(q.p.x, q.p.y, q.p.x + q.p.ux * L, q.p.y + q.p.uy * L, rgb, al, q.al > 0.3 ? 2.6 : 1.6); if (q.al > 0.02) stroke(q.p.x + q.p.ux * L, q.p.y + q.p.uy * L, q.p.x + q.p.ux * (L + 60), q.p.y + q.p.uy * (L + 60), rgb, 0.16 * a * q.al, 1.4); };
    const fit = (s, x, y, room, rgb, al, align) => { let f = 17; c.font = `600 ${f}px Inter, sans-serif`; const w = c.measureText(s).width; if (w > room) f *= room / w; word(s, x, y, f, rgb, al, align); };
    for (const q of S) { tick(q, INK, on); fit(q.s, q.p.x, FY + 25, 86, INK, on * q.al, "center"); }
    for (const q of E) { tick(q, INK, on); fit(q.s, XL - 8, q.p.y + 6, XL - 12, INK, on * q.al, "right"); }
    for (const q of M) { tick(q, INK, on); fit(q.s, XR + 8, q.p.y + 6, VW - XR - 12, INK, on * q.al, "left"); }
    word("ENERGY", XL - 8, TOP - 34, 16, INK, eK1, "right", 700); word("MASS", XR + 8, TOP - 34, 16, INK, mK1, "left", 700);
    for (const [s, a] of [["SIZE", 1 - kE], ["SIZE · WAVELENGTH", kE]]) word(s, VW - 14, FY + (WIDE ? 48 : 58), 17, INK, on * a, "right", 700);
    // the Planck length, energy (and temperature) and mass, marked where they cross
    for (const q of P0) { const al = on * q.al; if (al < 0.02) continue; stroke(q.p.x, q.p.y, q.p.x + q.p.ux * 46, q.p.y + q.p.uy * 46, INK, al, 5); const f = q.L0 === SIZE, X = f ? q.p.x + shift(q.p.x) : q.L0 === ENERGY ? XL - 8 : XR + 8, y0 = f ? FY + 26 : q.L0 === ENERGY ? q.p.y - 8 - 18 * (q.s.length - 1) : q.p.y + 6 - 9 * (q.s.length - 1); q.s.forEach((w, i) => word(w, X, y0 + (f ? 20 : 18) * i, 16.5, INK, al, f ? "center" : q.L0 === ENERGY ? "right" : "left", i < (f ? 1 : 2) ? 800 : 600)); }
    c.restore(); HALO = true; }; ink(ON, paper > 0.5);   // (one or the other: on black both are white, so nothing dims as the sheet fades)
    // what is new on the chart, read on both: the lines it stands on, out to the edges, and its numbers there
    L.forEach((q, i) => { const al = on * ease(q.age / 0.3) * (1 - ease((q.age - 2.1) / 0.6)) * (i ? 1 - ease(L[0].age / 0.3) : 1); if (al < 0.02) return; const o = proj(q.r, 0, -q.m), a = sizeAt(q.r), part = side < 0.5, b = part && (temp > 0.02 || q.m > PLANCK) ? null : massAt(q.m, part ? XL : XR); if (o[2] > 1) return; const k = ease(q.age / 0.7), kv = ease((q.age - 0.45) / 0.35);
      const pill = (s, x, y, rgb, align) => { c.font = "700 20px Inter, sans-serif"; const w = c.measureText(s).width + 18; x = align === "left" ? x : align === "right" ? x - w : x - w / 2; x = clamp(x, 5, VW - 5 - w); const v = al * kv; if (v < 0.02) return; c.fillStyle = `rgba(6,8,16,${0.96 * v})`; c.strokeStyle = `rgba(${rgb},${v})`; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y - 17, w, 34, 9); c.fill(); c.stroke(); c.textAlign = "left"; c.fillStyle = `rgba(${rgb},${v})`; c.fillText(s, x + 9, y + 7); };
      if (a && a.x > x0 - 6 && a.x < x1 + 60) { stroke(o[0], o[1], lerp(o[0], a.x, k), lerp(o[1], FY, k), CY, 0.85 * al, 2.2, [8, 7]); pill(sizeOf(q.r), a.x, FY + 20, CY, "center"); }
      if (b && b.y > TOP - 20 && b.y < FY - 30) { stroke(o[0], o[1], lerp(o[0], b.x, k), lerp(o[1], b.y, k), OR, 0.85 * al, 2.2, [8, 7]); pill(part ? energyOf(q.m) : massOf(q.m), part ? 5 : VW - 5, b.y, OR, part ? "left" : "right"); } });
  } }; }
