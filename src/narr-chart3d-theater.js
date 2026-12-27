// The theater of the Big Bang video (the author, 2026-12-22): "we will be following the compton line closely but in the
// bottom so we mostly see the empty colored rug and we will use that for our theater. We keep our separate axis for size,
// energy, density and time … Mass and size have a grid of numbers pass by, but density and time work more like a car
// odometer … Everything is dense with quarks (RGB) and small dots of white light, and then they start getting smaller and
// everything is less dense now, but the quarks somehow stay at the same density … as if they were sitting on an elastic
// sheet … the one in the correct proton position now suddenly becomes white … a ring forms around it, another ripple
// outwards … That proton now stays the same as everything else is theater".
//
// The particles are fixed to the chart, spaced by the zoom the camera has when it gets there (scaleAt), and only exist
// behind the front. What they do is set by the cue `th3: { on, q, trio, p, solid, nuc, ele, atom, a, mol, light, free,
// dent, dur }`, all sizes in units of that zoom. Everything is a function of t alone.
import * as THREE from "./vendor/three/three.module.min.js";

const Q = Math.sqrt(10), BH = 28.13, CO = -37.45, K43 = Math.log10(4 * Math.PI / 3), TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const LIN = (rgb) => rgb.map(c => (c / 255) ** 2.2);
const RGBQ = [[255, 62, 58], [52, 224, 92], [58, 112, 255]].map(LIN), PRO = LIN([255, 150, 96]), NEU = LIN([140, 170, 255]), ELE = LIN([90, 190, 255]), HCOL = LIN([120, 210, 255]), HECOL = LIN([255, 205, 130]), WHITE = [1, 1, 1];
export const rhoAt = (r, m) => m - 3 * r - K43;

// numbers set by cues, each easing from the value before
export function tracks(cues, key) { const by = {};
  for (const c of cues.filter(c => c[key]).sort((a, b) => a.time - b.time)) for (const [k, to] of Object.entries(c[key])) if (k !== "dur") (by[k] ||= []).push({ t: c.time, to, dur: c[key].dur ?? 1.5 });
  return { any: cues.some(c => c[key]), at: (k, t, d0 = 0) => { let v = d0; for (const s of by[k] || []) { if (s.t > t) break; v = lerp(v, s.to, ease((t - s.t) / s.dur)); } return v; } }; }

// the camera's distance when it passes a density, so the particles there look the same size as everywhere
const ZOOM = [[36, 3.6], [27, 4], [14, 5], [6, 8], [0, 13], [-6, 17], [-40, 19]];
export function scaleAt(rho) { if (rho >= ZOOM[0][0]) return ZOOM[0][1]; for (let i = 1; i < ZOOM.length; i++) if (rho >= ZOOM[i][0]) { const [a, da] = ZOOM[i - 1], [b, db] = ZOOM[i]; return da * (db / da) ** ((a - rho) / (a - b)); } return ZOOM.at(-1)[1]; }

// ---- where they are: columns along the lines of density, from the Compton line up
// Up a line of density everything grows: twice the size every half a view, seven times at most, so each line is a band of
// its own, small things at the Compton line and large ones above (the author, 2026-12-22: "make the size of the elements
// in the theather larger as they go up the line so we can feel that there are different density bands")
const STEP = 0.074, SEEDS = [["proton", -13.06, -23.78], ["hydrogen", -8.28, -23.78], ["helium", -8.52, -23.18]], GROW = (u, D) => Math.min(7, 2 ** (u / (0.5 * D)));
function people() { const G = []; let v = -(36 + K43) / Q, col = 0; const end = (21.5 - K43) / Q;
  while (v < end) { const rho = -v * Q - K43, D0 = scaleAt(rho), c = rho + K43, r0 = (CO - c) / 4, m0 = CO - r0, top = Math.min(3 * D0, Math.hypot((BH - c) / 2 - r0, (BH - c) / 2 + BH - m0));
    for (let u0 = 0.6 * STEP * D0, L = -1, row = 0; u0 < top; row++) { const F = GROW(u0, D0), D = D0 * F, s = STEP * D, l = Math.floor(Math.log2(F) + 1e-6); if (l !== L) { L = l; row = 0; }
      if (col % 2 ** L === 0) { const id = G.length, cc = col / 2 ** L, u = u0 + (0.5 * (cc & 1) + 0.34 * (hash(id, 1) - 0.5)) * s, w = 0.34 * (hash(id, 2) - 0.5) * s; G.push({ id, col: cc, row, L, D, r: r0 + (u + 3 * w) / Q, m: m0 + (3 * u - w) / Q, h: hash(id, 3), n: hash(id, 4) < 0.14 }); }   // (seven protons to a neutron)
      u0 += s; }
    v += STEP * D0; col++; }
  // helium: one block of four in four, so that twelve in sixteen stay hydrogen, as the universe did
  const at = new Map(G.map(g => [g.L + ":" + g.col + "," + g.row, g]));
  for (const g of G) { const bc = g.col >> 1, br = g.row >> 1; if ((bc + 2 * br) % 4 !== 1) continue; const L = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => at.get(`${g.L}:${2 * bc + i},${2 * br + j}`)); if (L.some(x => !x)) continue; g.block = L[0].id; g.k = L.indexOf(g); g.c = [L.reduce((a, x) => a + x.r, 0) / 4, L.reduce((a, x) => a + x.m, 0) / 4]; }
  for (const [name, r, m] of SEEDS) { let b = null, bd = 9; for (const g of G) { if (g.seed || (name === "helium") !== (g.block === g.id)) continue; const d = Math.hypot((g.c?.[0] ?? g.r) - r, (g.c?.[1] ?? g.m) - m); if (d < bd) { bd = d; b = g; } }
    if (name === "helium") for (const g of G) { if (g.block === b.id) g.c = [r, m], g.seed = name; } else { b.r = r; b.m = m; b.seed = name; b.n = false; } }
  // pairs that will bond: neighbours along a column, both hydrogen
  for (const g of G) if (g.block == null && !g.seed && g.mate == null) { const o = at.get(`${g.L}:${g.col},${g.row + 1}`); if (o && o.block == null && !o.seed && o.mate == null && hash(g.id, 9) < 0.75) { g.mate = o; o.mate = g; } }
  return G; }

// ---- the shape of the sheet beyond its waves: dents under what sits on it, rings running out from what is new
const NM = 384;
export function makeBumps() { const H = new Float32Array(NM * NM), data = new Float32Array(NM * NM * 4), tex = new THREE.DataTexture(data, NM, NM, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  let cx = 0, cm = 0, ext = 1, on = false; const cell = () => 2 * ext / (NM - 1);
  return { tex, get on() { return on; }, box: () => [cx, cm, ext],
    begin(x, m, e) { cx = x; cm = m; ext = e; if (on) H.fill(0); on = false; },
    dent(x, m, w, dep) { const c = cell(), R = Math.max(2, Math.ceil(2.8 * w / c)), i0 = Math.round((x - cx + ext) / c), j0 = Math.round((m - cm + ext) / c); if (i0 < -R || j0 < -R || i0 > NM + R || j0 > NM + R || dep === 0) return; on = true;
      for (let j = Math.max(2, j0 - R); j <= Math.min(NM - 3, j0 + R); j++) for (let i = Math.max(2, i0 - R); i <= Math.min(NM - 3, i0 + R); i++) { const dx = cx - ext + i * c - x, dm = cm - ext + j * c - m; H[j * NM + i] -= dep * Math.exp(-(dx * dx + dm * dm) / (2 * w * w)); } },
    wave(fn, x, m) { on = true; const c = cell(); for (let j = 2; j < NM - 2; j++) for (let i = 2; i < NM - 2; i++) { const e = Math.min(i, j, NM - 1 - i, NM - 1 - j) / (NM * 0.1); H[j * NM + i] += fn(Math.hypot(cx - ext + i * c - x, cm - ext + j * c - m)) * Math.min(1, e); } },
    end() { if (!on) return; const c = cell(); for (let j = 1; j < NM - 1; j++) for (let i = 1; i < NM - 1; i++) { const p = j * NM + i, q = p * 4; data[q] = H[p]; data[q + 1] = (H[p + 1] - H[p - 1]) / (2 * c); data[q + 2] = (H[p + NM] - H[p - NM]) / (2 * c); } tex.needsUpdate = true; },
    at(x, m) { if (!on) return 0; const c = cell(), fx = (x - cx + ext) / c, fm = (m - cm + ext) / c, i = Math.floor(fx), j = Math.floor(fm); if (i < 0 || j < 0 || i >= NM - 1 || j >= NM - 1) return 0; const a = fx - i, b = fm - j, p = j * NM + i; return (H[p] * (1 - a) + H[p + 1] * a) * (1 - b) + (H[p + NM] * (1 - a) + H[p + NM + 1] * a) * b; } }; }

let G = null;
export function makeTheater(cues) { const T = tracks(cues, "th3"); if (T.any) G ||= people();
  // where each is at t, and how big: worked out before the sheet is shaped, drawn after it
  function plan(t, front, view, icons) { if (!T.any) return null; const g = (k, d) => T.at(k, t, d), on = g("on"); if (on < 0.01) return null;
    const S = { front, on, q: g("q", 0.045), p: g("p", 0.062), solid: g("solid"), ele: g("ele"), a: g("a", 0.055), light: g("light"), dent: g("dent"), mol: g("mol"), atom: g("atom"), trio: g("trio"), nuc: g("nuc"), free: g("free"), list: [] };
    const late = (u, h) => ease(clamp(u * 1.6 - 0.6 * h));
    for (const o of G) { const D = o.D, k0 = clamp((rhoAt(o.r, o.m) - front) / (Q * 0.05 * D)) * on; if (k0 < 0.02) continue; const nuc = o.block != null ? late(S.nuc, hash(o.block, 5)) : 0, bond = o.mate ? late(S.mol, hash(Math.min(o.id, o.mate.id), 6)) : 0;
      let x = o.r, m = o.m; if (o.block != null) { x = lerp(x, o.c[0], nuc); m = lerp(m, o.c[1], nuc); }
      const as = S.a * D; if (bond > 0) { const mx = (o.r + o.mate.r) / 2, mm = (o.m + o.mate.m) / 2, an = hash(Math.min(o.id, o.mate.id), 7) * TAU + 0.35 * t, sg = o.id < o.mate.id ? 1 : -1; x = lerp(x, mx + sg * Math.cos(an) * as * 0.42, bond); m = lerp(m, mm + sg * Math.sin(an) * as * 0.42, bond); }
      if (!view(x, m, D * 0.1)) continue;
      let k = k0; for (const ic of icons) { if (ic.a < 0.01) continue; const d = Math.hypot(x - ic.r, m - ic.m), R = ic.wide * 0.62; if (o.seed === ic.id) k *= 1 - clamp(ic.age / 0.25); else k *= lerp(1, clamp((d - R * 0.7) / (R * 0.5)), ic.a); } if (k < 0.02) continue;
      S.list.push({ o, x, m, k, nuc, bond, trio: late(S.trio, o.seed ? 0.35 : o.h), atom: late(S.atom, o.seed ? 0.3 : hash(o.block ?? o.id, 8)) }); }
    return S; }
  function dents(S, B) { if (S.dent < 0.001) return; for (const e of S.list) { if (e.o.k && e.nuc > 0.5) continue; const D = e.o.D, w = lerp(0.62 * S.p, 0.5 * S.a, e.atom) * D * (e.o.k === 0 ? 1.25 : 1); B.dent(e.x, e.m, Math.max(w, 0.012 * D), S.dent * D * e.k * e.trio * (e.o.k === 0 && e.nuc > 0.5 ? 1.7 : 1)); } }
  function draw(S, t, parts, lift, shine) { parts.alpha(0.5);   // (half there: what is real on the chart is what is solid)

    for (const e of S.list) { const { o, k } = e, D = o.D, id = o.id, y0 = lift(e.x, e.m), ps = S.p * D * k, sk = o.n ? NEU : PRO, tight = e.trio;
      // the quarks: loose, then three by three
      const qk = 1 - S.solid; let mx = e.x, mm = e.m, my = y0 + ps * 0.5;
      if (o.block != null && e.nuc > 0.02) { const an = TAU * o.k / 3 + 0.8 * t + o.block, R = 0.62 * ps * e.nuc; if (o.k === 3) my += R * 1.25; else { mx += R * Math.cos(an); mm += R * Math.sin(an); } }
      if (qk > 0.02) for (let i = 0; i < 3; i++) { const j = id * 3 + i, an = TAU * i / 3 + 1.1 * t * (0.7 + 0.6 * o.h) + id, lx = e.x + ((i - 1) * 0.024 + 0.02 * (hash(j, 11) - 0.5) + 0.007 * Math.sin(1.9 * t + j)) * D, lm = e.m + ((i === 1 ? 0.014 : -0.012) + 0.022 * (hash(j, 12) - 0.5) + 0.007 * Math.cos(2.3 * t + 3 * j)) * D;
          const sz = lerp(S.q, S.p * 0.42, tight) * D * k * qk, r = 0.27 * ps; parts.ball(lerp(lx, mx + r * Math.cos(an), tight), lerp(lift(lx, lm) + sz * 0.5, my + r * 0.5 * Math.sin(an + 1), tight), -lerp(lm, mm + r * Math.sin(an), tight), sz, RGBQ[i], 0.55, j); }
      if (tight > 0.3) parts.skin(mx, my, -mm, ps * 1.12, sk, (tight - 0.3) * 1.5 * (0.4 + 0.6 * qk), id);
      if (S.solid > 0.02) { parts.ball(mx, my, -mm, ps * S.solid, sk, 0.6, id + 9000); }
      if (o.k > 0 && e.nuc > 0.5) continue;   // (a nucleus has one cloud)
      // the electrons: loose, then round a nucleus, a cloud closing about them
      const nE = o.k === 0 && e.nuc > 0.5 ? 2 : 1, as = S.a * D * k, cy = y0 + lerp(ps * 0.5, as * 0.36, e.atom);
      if (S.ele > 0.02) for (let i = 0; i < nE; i++) { const j = id * 2 + i, w = 5 + 2 * hash(j, 21), ph = w * t + TAU * hash(j, 22), tl = 0.5 + 0.8 * hash(j, 23), R = as * 0.42, bx = e.x + D * 0.045 * (Math.sin(1.7 * t + 7 * j) + 0.6 * Math.sin(3.1 * t + j)), bm = e.m + D * 0.045 * (Math.cos(1.5 * t + 5 * j) + 0.6 * Math.cos(2.7 * t + 2 * j));
          parts.ball(lerp(bx, e.x + R * Math.cos(ph), e.atom), lerp(y0 + 0.008 * D, cy + R * Math.sin(ph) * Math.sin(tl) * 0.7, e.atom), -lerp(bm, e.m + R * Math.sin(ph) * Math.cos(tl), e.atom), 0.0075 * D * k * S.ele * lerp(1, clamp(S.a / 0.045), e.atom), ELE, 1, j); }
      if (e.atom > 0.05) { const c = o.k === 0 && e.nuc > 0.5 ? HECOL : HCOL; parts.skin(e.x, cy, -e.m, as * (1 + 0.25 * e.bond), c, 1.15 * e.atom, id + 500); if (e.atom > 0.4 && e.k > 0.5) shine(e.x, cy, -e.m, as * 0.8, c, 0.5 * e.atom); }
      if (e.bond > 0.4 && o.id < o.mate.id) { const f = S.list.find(q => q.o === o.mate); if (f) parts.string([e.x, cy, -e.m], [f.x, cy, -f.m], as * 0.22, HCOL, 1.2 * (e.bond - 0.4), id); }
      if (tight > 0.6 && S.p > 0.03 && qk > 0.5) shine(mx, my, -mm, ps * 1.1, sk, 0.6 * tight * k);
      // light: white dots everywhere, knocked about; free, they run straight and are gone
      if (S.light > 0.02) for (let i = 0; i < 3; i++) { const j = id * 5 + i, an = TAU * hash(j, 31), v = 0.5 + hash(j, 32), fl = S.free * v * 1.5 * D, wob = 0.03 * D * (1 - clamp(S.free * 4)), x = o.r + (hash(j, 33) - 0.5) * STEP * D * 1.6 + wob * (Math.sin(4.1 * v * t + j) + 0.5 * Math.sin(9.3 * v * t + 2 * j)) + fl * Math.cos(an), m = o.m + (hash(j, 34) - 0.5) * STEP * D * 1.6 + wob * (Math.cos(3.7 * v * t + 3 * j) + 0.5 * Math.cos(8.1 * v * t + j)) + fl * Math.sin(an);
          if (m < CO - x || m > x + BH || rhoAt(x, m) < S.front) continue; parts.spark(x, lift(x, m) + 0.012 * D + 0.25 * fl, -m, 0.0085 * D * (0.7 + 0.6 * v), WHITE, 2.6 * S.light * k * (0.75 + 0.25 * Math.sin(6 * v * t + j))); } } parts.alpha(1); }
  return { plan, dents, draw }; }

// ---- the icons: what is new, at its true place; it flashes, a ring closes on it, the sheet ripples, and it stays the
// same size while everything round it goes on shrinking. Cue icon3: { id, r, m, kind, size, label, sub, side, off }
export function readIcons(cues) { const by = new Map(); for (const c of cues.filter(c => c.icon3).sort((a, b) => a.time - b.time)) for (const q of [c.icon3].flat()) (by.get(q.id) || by.set(q.id, []).get(q.id)).push({ t: c.time, ...q }); return by; }
export function iconsAt(by, t) { const L = []; for (const [id, st] of by) { if (st[0].t > t) continue; let o = {}, sz = 0, a = 1, lab = 1; for (const s of st) { if (s.t > t) break; sz = o.id ? lerp(sz, s.size ?? sz, ease((t - s.t) / (s.dur ?? 1.6))) : s.size ?? 90; if (s.off) a = 1 - ease((t - s.t) / 0.8); if (s.quiet === 0) lab = ease((t - s.t) / 0.6); else if (s.quiet) lab = 1 - ease((t - s.t) / 0.6); o = { ...o, ...s }; } if (o.bounce) { const v = o.bounce, q = o.r + (v.amp ?? 0.8) * (0.25 + 0.75 * Math.abs(Math.cos((v.w ?? 2.2) * (t - st[0].t)))); o = { ...o, r: q }; } if (a > 0.01) L.push({ ...o, id, age: t - st[0].t, a, lab, px: sz }); } return L; }
export function drawIcon(ic, t, parts, shine) { const { r: x, y3: y, m, wide: w, age, a, kind } = ic, z = -m, fl = Math.exp(-age * 2.6) * clamp(age / 0.12), up = ease(age / 0.25), W = w * (kind === "top" ? 1 : up) * a;
  const mixw = (c, k) => c.map(v => lerp(v, 1.6, k));
  if (kind === "top") { parts.ball(x, y, z, W * 0.8, mixw(RGBQ[0], fl * 0.7), 0.25, 901); parts.skin(x, y, z, W * (1 + 0.5 * fl), RGBQ[0], 0.7 + 4 * fl, 901); shine(x, y, z, W * 1.2, RGBQ[0], 1.2 + 6 * fl); }
  else if (kind === "proton") { parts.nucleon(x, y, z, W * (1 + 0.2 * fl), { id: 2, squash: 0.25 * fl * Math.cos(9 * age) }); shine(x, y, z, W * 1.1, [1, 0.8, 0.9], 1.0 + 4 * fl); }
  else if (kind === "nucleus") { for (let i = 0; i < 4; i++) { const an = TAU * i / 3 + 0.8 * t, R = 0.27 * W; parts.nucleon(x + (i < 3 ? R * Math.cos(an) : 0), y + (i === 3 ? R : -0.3 * R), z + (i < 3 ? R * Math.sin(an) : 0), 0.52 * W, { id: 4 + i, grey: i % 2 }); } shine(x, y, z, W * 1.1, [1, 0.85, 0.8], 1.0 + 4 * fl); }
  else if (kind === "h2") { for (const q of [-1, 1]) { const an = 0.5 * t, X = x + q * 0.27 * W * Math.cos(an), Z = z + q * 0.27 * W * Math.sin(an); parts.nucleon(X, y, Z, 0.24 * W, { id: 8 + q }); parts.cloud(X, y, Z, 0.36 * W * (1 + 0.2 * fl), HCOL.map(v => v * 1.5), 1.2 + 2 * fl); } parts.skin(x, y, z, W, HCOL, 0.4 + 3 * fl, 921); shine(x, y, z, W * 1.1, HCOL, 1.0 + 4 * fl); }
  else if (kind === "atom") { parts.nucleon(x, y, z, 0.34 * W, { id: 3 }); parts.cloud(x, y, z, 0.5 * W * (1 + 0.2 * fl), HCOL.map(v => v * 1.5), 1.2 + 2 * fl); parts.skin(x, y, z, W, HCOL, 0.4 + 3 * fl, 920); shine(x, y, z, W * 1.1, HCOL, 1.0 + 4 * fl); }
  else if (kind === "proton-quarks") { RGBQ.forEach((c, i) => { const an = TAU * i / 3 + 0.9 * t, R = 0.26 * W, p = [x + R * Math.cos(an), y + R * Math.sin(an) * 0.8, z + R * Math.sin(an) * 0.6]; parts.ball(...p, 0.33 * W, mixw(c, fl), 0.8, 910 + i); parts.string(p, [x, y, z], 0.09 * W, c, a, i); }); parts.skin(x, y, z, W * (1 + 0.25 * fl), mixw(PRO, fl), 1.4 + 4 * fl, 910); shine(x, y, z, W * 1.1, mixw(PRO, fl), 1.4 + 5 * fl); }
  else if (kind === "atom" || kind === "helium") { const he = kind === "helium", c = he ? HECOL : HCOL; if (he) for (let i = 0; i < 4; i++) { const an = TAU * i / 3 + 0.8 * t, R = 0.055 * W; parts.ball(x + (i < 3 ? R * Math.cos(an) : 0), y + (i === 3 ? R * 1.3 : 0), z + (i < 3 ? R * Math.sin(an) : 0), 0.11 * W, i % 2 ? NEU : PRO, 0.7, 930 + i); } else parts.ball(x, y, z, 0.15 * W, mixw(PRO, 0.3 + fl), 0.9, 920);
    for (let i = 0; i < (he ? 2 : 1); i++) { const ph = 4.4 * t + Math.PI * i, tl = 0.5 + 0.9 * i, R = 0.4 * W; parts.ball(x + R * Math.cos(ph), y + R * Math.sin(ph) * Math.sin(tl), z + R * Math.sin(ph) * Math.cos(tl), 0.085 * W, mixw(ELE, 0.3), 1, 940 + i); }
    parts.skin(x, y, z, W * (1 + 0.25 * fl), mixw(c, fl), 1.5 + 3.5 * fl, 920); shine(x, y, z, W * 1.1, mixw(c, fl), 1.0 + 4 * fl); }
  else if (kind === "bond") { const an = 0.7 + 0.25 * Math.sin(0.8 * t), ux = Math.cos(an), uz = -Math.sin(an) * 0.6, d = 0.24 * W, A = [x - ux * d, y, z - uz * d], B = [x + ux * d * 1.2, y, z + uz * d * 1.2]; parts.ball(...A, 0.13 * W, mixw(NEU, 0.4), 0.9, 950); parts.ball(...B, 0.10 * W, mixw(PRO, 0.4), 0.9, 951); parts.string(A, B, 0.12 * W, HCOL, 1.4 * a, 3);
    parts.skin(...A, W * 0.78 * (1 + 0.25 * fl), mixw(HECOL, fl), 1.7 + 6 * fl, 950); parts.skin(...B, W * 0.6 * (1 + 0.25 * fl), mixw(HCOL, fl), 1.7 + 6 * fl, 951); for (let i = 0; i < 2; i++) { const ph = 4 * t + Math.PI * i, R = 0.46 * W; parts.ball(x + R * Math.cos(ph) * ux, y + 0.25 * W * Math.sin(ph), z + R * Math.cos(ph) * uz, 0.07 * W, mixw(ELE, 0.3), 1, 955 + i); } shine(x, y, z, W * 1.1, HCOL, 1.0 + 4 * fl); } }

// ---- the frame round the theater: size and energy pass by under the Compton line; time along the top and the density at
// the wave's edge turn like a car's odometer
const UNITS = [[0, "seconds"], [Math.log10(60), "minutes"], [Math.log10(3600), "hours"], [Math.log10(86400), "days"], [7.499, "years"], [10.499, "thousand years"], [13.499, "million years"], [16.499, "billion years"]];
const EN = ["eV", "keV", "MeV", "GeV", "TeV", "PeV"], energy = (e) => { const g = e + 9, k = Math.floor(g / 3); return EN[k] ? `${10 ** (g - 3 * k)} ${EN[k]}` : null; };
const sup = (n) => String(n).replace("-", "−");
export function drawHud(ctx, H, { t, front, proj, dist, crest, row = 0 }) { const a = H.at("on", t); if (a < 0.01) return; const low = H.at("low", t, 1) * a, F = (px, w = 700) => { ctx.font = `${w} ${px}px Inter, sans-serif`; };
  ctx.save(); ctx.lineJoin = "round";
  const word = (s, x, y, px, rgb, al, align = "left", w = 600) => { if (al < 0.02) return; F(px, w); ctx.textAlign = align; ctx.lineWidth = px * 0.24; ctx.strokeStyle = `rgba(0,0,0,${0.75 * al})`; ctx.strokeText(s, x, y); ctx.fillStyle = `rgba(${rgb},${al})`; ctx.fillText(s, x, y); };
  // one wheel: p a number whose whole part is the digit showing, its fraction how far it has turned to the next
  const CW = 27, CHH = 42, wheel = (x, y, p, blank = false) => { ctx.save(); const g = ctx.createLinearGradient(0, y, 0, y + CHH); g.addColorStop(0, "#07090f"); g.addColorStop(0.5, "#2a3040"); g.addColorStop(1, "#07090f"); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 1, y, CW - 2, CHH, 4); ctx.fill(); ctx.clip(); F(31, 700); ctx.textAlign = "center"; ctx.fillStyle = "#fff"; const d = Math.floor(p), f = ease((p - d - 0.7) / 0.3);   // (it rests on a digit, then turns)
    if (!blank) for (const q of [0, 1]) ctx.fillText(String((((d + q) % 10) + 10) % 10), x + CW / 2, y + 32 + (q - f) * -CHH * -1); ctx.restore(); return x + CW; };
  // 10^L as d.d × 10^nn
  const sci = (L, x, y, unit) => { const e = Math.floor(L), M = 10 ** (L - e), last = (M * 10) % 10, carry = clamp(last - 9), first = Math.floor(M) + carry; x = wheel(x, y, first); word(".", x + 3, y + 32, 28, "255,255,255", a, "center"); x = wheel(x + 6, y, last); word("× 10", x + 7, y + 32, 25, "255,255,255", a); F(25, 600); x += 9 + ctx.measureText("× 10").width; word(sup(e), x + 2, y + 18, 19, "255,255,255", a, "left", 700); F(19, 700); x += ctx.measureText(sup(e)).width + 9; word(unit, x, y + 32, 22, "200,208,224", a); F(22, 600); return x + ctx.measureText(unit).width; };
  const plate = (x, y, w, h, rgb) => { ctx.fillStyle = `rgba(6,8,16,${0.72 * a})`; ctx.strokeStyle = `rgba(${rgb},${0.55 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke(); };
  ctx.globalAlpha = 1;
  // time
  { const lt = (5.65 - front) / 2, y = 140, xm = 300, w = 62, W2 = 268; ctx.strokeStyle = `rgba(226,231,245,${0.75 * a})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(720, y); ctx.stroke(); word("TIME", 40, y - 18, 21, "226,231,245", a, "left", 700);
    for (let i = Math.ceil(lt - 6); i <= lt + 8; i++) { const x = xm + (i - lt) * w; if (x < -30 || x > 750) continue; ctx.beginPath(); ctx.moveTo(x, y - (i % 5 ? 5 : 9)); ctx.lineTo(x, y + (i % 5 ? 5 : 9)); ctx.stroke(); if (i % 5 === 0 && i < 0) { const al = a * clamp((x - 150) / 40) * clamp((Math.abs(x - xm) - 40) / 30) * clamp((690 - x) / 40); F(18, 600); const w0 = ctx.measureText("10").width; word("10", x - 24, y - 16, 18, "200,208,224", al); word(sup(i), x - 24 + w0 + 1, y - 24, 13, "200,208,224", al, "left", 700); F(13, 700); word("s", x - 24 + w0 + ctx.measureText(sup(i)).width + 6, y - 16, 18, "200,208,224", al); } }
    ctx.fillStyle = `rgba(255,214,102,${a})`; ctx.beginPath(); ctx.moveTo(xm, y + 4); ctx.lineTo(xm - 10, y - 14); ctx.lineTo(xm + 10, y - 14); ctx.fill();
    ctx.globalAlpha = a; plate(xm - W2 / 2 - 8, y + 16, W2 + 16, 58, "255,214,102"); const X = xm - W2 / 2 + 6, Y = y + 24;
    if (lt < 0) sci(lt, X, Y, "s"); else { let u = 0; while (u + 1 < UNITS.length && lt >= UNITS[u + 1][0]) u++; const V = Math.min(10 ** (lt - UNITS[u][0]), 999), D3 = 3; let x = X; const f = V - Math.floor(V), ds = [Math.floor(V / 100), Math.floor(V / 10), V], one = V % 10; x = wheel(x, Y, ds[0], V < 100); x = wheel(x, Y, ds[1] + (one > 9 ? one - 9 : 0), V < 9); x = wheel(x, Y, one); word(UNITS[u][1], x + 9, Y + 31, UNITS[u][1].length > 9 ? 21 : 25, "235,238,245", a); } ctx.globalAlpha = 1; }
  // density, on the edge of the wave (held at the frame's side once the wave is out of it)
  { const W2 = 262, out = !crest, y = lerp(clamp((crest?.[1] ?? 238) + 44, 282, 985), 156, ease(row)), x = lerp(720 - W2 - 34, 720 - W2 - 6, ease(row)); ctx.globalAlpha = a * clamp(1 - 2 * row); if (!out) { const [xe, ye] = crest; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xe, ye); ctx.lineTo(clamp(xe, x + 20, x + W2 - 20), y); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(xe, ye, 6, 0, 7); ctx.fill(); }
    ctx.globalAlpha = a; plate(x, y, W2, 58, "255,255,255"); word("DENSITY", x + 4, out && row < 0.5 ? y - 10 : y + 78, 19, "226,231,245", 1, "left", 700); sci(front, x + 12, y + 8, "g/cm³"); ctx.globalAlpha = 1; }
  // size and energy, standing along the Compton line, on its dark side: they go by as the camera does
  if (low > 0.02) { const L = [], put = (r, kind, s) => { const p = proj(r, 0, -(CO - r)); if (p[2] > 1 || p[2] < -1 || p[0] < 20 || p[0] > 800 || p[1] < 235 || p[1] > 1075) return; const q = proj(r - 0.03 * dist, 0, -(CO - r - 0.03 * dist)); L.push({ p, q, kind, s, z: p[1] }); };
    for (let n = -20; n <= 2; n++) put(n, 0, n); for (let e = -8; e <= 7; e++) if (energy(e)) put(CO + 23.749 - e, 1, energy(e));
    L.sort((x, y) => y.z - x.z); let last = 1e9; for (const k of L) { const gap = clamp((last - k.z - 24) / 14); if (gap <= 0) continue; last = k.z; const col = k.kind ? "255,190,110" : "130,215,255", al = low * gap * clamp((k.p[1] - 235) / 60) * clamp((1075 - k.p[1]) / 40), px = lerp(16, 25, (k.z - 260) / 600), x = k.q[0] - 8, y = k.q[1] + px * 0.35;
      ctx.strokeStyle = `rgba(${col},${al})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k.p[0], k.p[1]); ctx.lineTo(k.q[0], k.q[1]); ctx.stroke();
      if (k.kind) word(k.s, x, y, px, col, al, "right"); else { word("cm", x, y, px * 0.9, col, al, "right"); F(px * 0.9, 600); let w = ctx.measureText("cm").width + 5; F(px * 0.68, 700); word(sup(k.s), x - w, y - px * 0.4, px * 0.68, col, al, "right", 700); w += ctx.measureText(sup(k.s)).width + 1; word("10", x - w, y, px, col, al, "right"); } }
    word("SIZE", 40, 1046, 19, "130,215,255", low, "left", 700); word("ENERGY", 40, 1072, 19, "255,190,110", low, "left", 700); }
  ctx.restore(); }
