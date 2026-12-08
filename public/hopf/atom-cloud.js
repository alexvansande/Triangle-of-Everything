// Atoms as electron clouds of dots (the author, 2026-12-08, after tools/atom-lab.html: "this is beautiful …
// we're going to have to re-render everything that uses atoms now"). One model for the videos' turning
// atoms (src/hopf-icons.js draws it in place of the Hopf fibre atoms) and the site's stills
// (scripts/atom-cloud-icons.mjs). No imports, plain Canvas 2D.
//
//   const cloud = atomCloud(82)                       // lead: the orbital of its last electron, as hollow shells
//   drawAtomCloud(ctx, cloud, x, y, w, h, { yaw, pitch })
//
// The physics: hydrogen-like orbital shapes (real spherical harmonics), each subshell sized by Slater's
// screening rules (lead's 6p at 165 pm), electrons placed by Hund's rule. Each dot is a place the electron
// could be. The dots come from a seeded generator, so every render worker draws the same atom.

// symbol, name, the periodic-table video's energy colour, log10 radius on the chart (cm):
// from src/narration-elements.json (video/plans/binding-energy/elements-json.mjs). Regenerate with that file.
export const ELEMENTS = [["H","Hydrogen","#3fe6ff",-8.28],["He","Helium","#2bc4f2",-8.52],["Li","Lithium","#39a2ec",-7.785],["Be","Beryllium","#3a81e5",-7.965],["B","Boron","#3261de",-8.076],["C","Carbon","#1d3fd6",-8.19],["N","Nitrogen","#3958c6",-8.267],["O","Oxygen","#4270b6",-8.34],["F","Fluorine","#4287a5",-8.392],["Ne","Neon","#379e93",-8.442],["Na","Sodium","#0fb57f",-7.747],["Mg","Magnesium","#27b974",-7.864],["Al","Aluminum","#34bc69",-7.848],["Si","Silicon","#3ec05d",-7.94],["P","Phosphorus","#46c350",-8.011],["S","Sulfur","#4cc742",-8.068],["Cl","Chlorine","#73c93c",-8.118],["Ar","Argon","#91ca36",-8.163],["K","Potassium","#abcb30",-7.64],["Ca","Calcium","#c4cc28",-7.737],["Sc","Scandium","#dbcc1f",-7.768],["Ti","Titanium","#f2cc12",-7.792],["V","Vanadium","#f0d05a",-7.812],["Cr","Chromium","#ecd488",-7.813],["Mn","Manganese","#e6d8b2",-7.848],["Fe","Iron","#dcdcdc",-7.87],["Co","Cobalt","#c4c6ca",-7.884],["Ni","Nickel","#bec0c5",-7.9],["Cu","Copper","#b8babf",-7.872],["Zn","Zinc","#b2b5ba",-7.929],["Ga","Gallium","#acafb5",-7.859],["Ge","Germanium","#a6a9b0",-7.924],["As","Arsenic","#a0a4aa",-7.975],["Se","Selenium","#9a9ea5",-8.016],["Br","Bromine","#9499a0",-8.052],["Kr","Krypton","#8e939b",-8.084],["Rb","Rubidium","#8a8f97",-7.611],["Sr","Strontium","#878b92",-7.696],["Y","Yttrium","#83878e",-7.732],["Zr","Zirconium","#808389",-7.757],["Nb","Niobium","#7c7f85",-7.775],["Mo","Molybdenum","#797b81",-7.795],["Tc","Technetium","#f42850",-7.813],["Ru","Ruthenium","#727378",-7.818],["Rh","Rhodium","#6e6f74",-7.827],["Pd","Palladium","#6b6b70",-8.234],["Ag","Silver","#746b67",-7.841],["Cd","Cadmium","#7c6b5e",-7.885],["In","Indium","#836a55",-7.816],["Sn","Tin","#8a6a4c",-7.863],["Sb","Antimony","#896849",-7.903],["Te","Tellurium","#886547",-7.937],["I","Iodine","#876344",-7.967],["Xe","Xenon","#866141",-7.994],["Cs","Cesium","#845e3f",-7.566],["Ba","Barium","#835c3c",-7.644],["La","Lanthanum","#825a39",-7.676],["Ce","Cerium","#815737",-7.682],["Pr","Praseodymium","#805534",-7.668],["Nd","Neodymium","#7e5331",-7.674],["Pm","Promethium","#fb3294",-7.681],["Sm","Samarium","#7c4e2c",-7.687],["Eu","Europium","#7a4c2b",-7.693],["Gd","Gadolinium","#784a2a",-7.721],["Tb","Terbium","#764729",-7.705],["Dy","Dysprosium","#744528",-7.711],["Ho","Holmium","#734326",-7.717],["Er","Erbium","#714125",-7.723],["Tm","Thulium","#6f3e24",-7.729],["Yb","Ytterbium","#6d3c23",-7.734],["Lu","Lutetium","#6b3a22",-7.767],["Hf","Hafnium","#6c3621",-7.79],["Ta","Tantalum","#6d3221",-7.809],["W","Tungsten","#6d2e20",-7.827],["Re","Rhenium","#6e2a20",-7.843],["Os","Osmium","#70281e",-7.86],["Ir","Iridium","#71261d",-7.875],["Pt","Platinum","#73231b",-7.878],["Au","Gold","#74211a",-7.89],["Hg","Mercury","#761e18",-7.915],["Tl","Thallium","#771b17",-7.837],["Pb","Lead","#791815",-7.856],["Bi","Bismuth","#7a1414",-7.883],["Po","Polonium","#fd3186",-7.911],["At","Astatine","#ec3adb",-7.938],["Rn","Radon","#f138c9",-7.962],["Fr","Francium","#e43ae7",-7.578],["Ra","Radium","#ff2f74",-7.647],["Ac","Actinium","#fb3292",-7.683],["Th","Thorium","#e8222b",-7.71],["Pa","Protactinium","#fb2c66",-7.701],["U","Uranium","#ea2330",-7.71],["Np","Neptunium","#f52953",-7.716],["Pu","Plutonium","#f02643",-7.704],["Am","Americium","#fd2e6d",-7.711],["Cm","Curium","#f2274a",-7.738],["Bk","Berkelium","#ff2f75",-7.725],["Cf","Californium","#ff2f78",-7.731],["Es","Einsteinium","#f834a6",-7.738],["Fm","Fermium","#f635b1",-7.745],["Md","Mendelevium","#f536b6",-7.751],["No","Nobelium","#e73ce8",-7.757],["Lr","Lawrencium","#ed3ad9",-7.695],["Rf","Rutherfordium","#e83ce8",-7.814],["Db","Dubnium","#ee39d2",-7.836],["Sg","Seaborgium","#dc38e6",-7.854],["Bh","Bohrium","#e33ae7",-7.876],["Hs","Hassium","#e33ae7",-7.892],["Mt","Meitnerium","#da37e6",-7.91],["Ds","Darmstadtium","#da37e6",-7.923],["Rg","Roentgenium","#e23ae7",-7.934],["Cn","Copernicium","#e23ae7",-7.953],["Nh","Nihonium","#d435e5",-7.892],["Fl","Flerovium","#d636e5",-7.869],["Mc","Moscovium","#cb32e4",-7.851],["Lv","Livermorium","#c530e3",-7.874],["Ts","Tennessine","#c32fe2",-7.909],["Og","Oganesson","#b42ae0",-7.93]];

// the chart's atoms (hopf-core.js CHART_ICONS slugs) and their atomic numbers
export const ATOM_SLUGS = { hydrogen: 1, deuterium: 1, helium: 2, carbon: 6, oxygen: 8, iron: 26, gold: 79, uranium: 92, oganesson: 118 };

const LETTER = "spdf", CAP = [2, 6, 10, 14], A0 = 52.918; // Bohr radius, pm
const ORDER = ["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"];
// where the real filling order departs from the textbook one
const EXC = { 24:{"3d":5,"4s":1}, 29:{"3d":10,"4s":1}, 41:{"4d":4,"5s":1}, 42:{"4d":5,"5s":1}, 44:{"4d":7,"5s":1},
  45:{"4d":8,"5s":1}, 46:{"4d":10,"5s":0}, 47:{"4d":10,"5s":1}, 57:{"4f":0,"5d":1}, 58:{"4f":1,"5d":1},
  64:{"4f":7,"5d":1}, 78:{"5d":9,"6s":1}, 79:{"5d":10,"6s":1}, 89:{"5f":0,"6d":1}, 90:{"5f":0,"6d":2},
  91:{"5f":2,"6d":1}, 92:{"5f":3,"6d":1}, 93:{"5f":4,"6d":1}, 96:{"5f":7,"6d":1}, 103:{"6d":0,"7p":1} };
const NSTAR = [0, 1, 2, 3, 3.7, 4.0, 4.2, 4.3];

/** Element Z's occupied subshells, in filling order: { key "6p", n, l, e electrons, zeff, rmax pm }. */
export function configuration(z) {
  const c = {}; let left = z;
  for (const k of ORDER) { const n = Math.min(CAP[LETTER.indexOf(k[1])], left); c[k] = n; left -= n; }
  Object.assign(c, EXC[z] || {});
  const cfg = ORDER.filter(k => c[k] > 0).map(k => ({ key: k, n: +k[0], l: LETTER.indexOf(k[1]), e: c[k] }));
  for (const sub of cfg) {   // Slater's rules: the charge this subshell's electron feels
    let S = 0;
    for (const o of cfg) {
      if (sub.l <= 1) {
        if (o.n === sub.n && o.l <= 1) S += (o.e - (o.key === sub.key ? 1 : 0)) * (sub.n === 1 ? 0.30 : 0.35);
        else if (o.n === sub.n - 1) S += o.e * 0.85;
        else if (o.n < sub.n - 1) S += o.e;
      } else {
        if (o.key === sub.key) S += (o.e - 1) * 0.35;
        else if (o.n < sub.n || (o.n === sub.n && o.l < sub.l)) S += o.e;
      }
    }
    sub.zeff = z - S;
    sub.rmax = NSTAR[sub.n] * NSTAR[sub.n] * A0 / sub.zeff;   // where the electron is most likely to be
  }
  return cfg;
}

const radial = {};
function radialTable(n, l, nodes) {
  const k = n + "" + l + (nodes ? "h" : "s"); if (radial[k]) return radial[k];
  const ns = NSTAR[n], N = 2400, R = nodes ? 3 * n * n + 24 : 4 * ns + 8, dr = R / N, P = new Float64Array(N), R2 = new Float64Array(N), cdf = new Float64Array(N);
  const a = 2 * l + 1, q = n - l - 1;
  let sum = 0, peak = 0;
  for (let i = 0; i < N; i++) {
    const r = (i + 0.5) * dr, x = 2 * r / n;
    let L0 = 1, L1 = 1 + a - x, L = q === 0 ? L0 : L1;
    for (let j = 1; j < q; j++) { L = ((2 * j + 1 + a - x) * L1 - (j + a) * L0) / (j + 1); L0 = L1; L1 = L; }
    // without nodes: Slater's own orbital, one smooth shell peaking at r = n*; with: the hydrogen one, inner ripples and all
    const f = nodes ? Math.pow(x, l) * Math.exp(-x / 2) * L : Math.pow(r, ns - 1) * Math.exp(-r);
    R2[i] = f * f; P[i] = r * r * f * f; sum += P[i]; cdf[i] = sum;
  }
  for (let i = N - 2; i > 0; i--) if (P[i] > P[i - 1] && P[i] >= P[i + 1] && P[i] > 1e-9 * sum) { peak = (i + 0.5) * dr; break; }
  return (radial[k] = { N, dr, R2, cdf, sum, peak });
}
// real spherical harmonics, each scaled so its largest value is 1; z is the upright axis
const Y = [
  [(x, y, z) => 1],
  [(x, y, z) => z, (x, y, z) => x, (x, y, z) => y],
  [(x, y, z) => (3 * z * z - 1) / 2, (x, y, z) => 2 * x * z, (x, y, z) => 2 * y * z, (x, y, z) => x * x - y * y, (x, y, z) => 2 * x * y],
  [(x, y, z) => z * (5 * z * z - 3) / 2, (x, y, z) => x * (5 * z * z - 1) / 1.378, (x, y, z) => y * (5 * z * z - 1) / 1.378,
   (x, y, z) => z * (x * x - y * y) / 0.385, (x, y, z) => 2 * x * y * z / 0.385, (x, y, z) => x * (x * x - 3 * y * y), (x, y, z) => y * (3 * x * x - y * y)],
];
const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function sampleOrbital(rnd, n, l, mi, count, scale, look, nodes, out) {
  const T = radialTable(n, l, nodes), f = Y[l][mi], want = look === "shell" ? count * 8 : count;
  const pts = new Float32Array(want * 3), dens = look === "shell" ? new Float32Array(want) : null;
  for (let k = 0; k < want; k++) {
    const u = rnd() * T.sum; let lo = 0, hi = T.N - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (T.cdf[mid] < u) lo = mid + 1; else hi = mid; }
    const r = (lo + rnd()) * T.dr;
    let x, y, z, v;
    do { z = 2 * rnd() - 1; const ph = 6.2831853 * rnd(), s = Math.sqrt(1 - z * z); x = s * Math.cos(ph); y = s * Math.sin(ph); v = f(x, y, z); } while (rnd() > v * v);
    pts[3 * k] = x * r * scale; pts[3 * k + 1] = y * r * scale; pts[3 * k + 2] = z * r * scale;
    if (dens) dens[k] = T.R2[lo] * v * v;
  }
  if (!dens) { for (let i = 0; i < pts.length; i++) out.push(pts[i]); return midDensity(mulberry(n * 97 + l * 13 + mi), T, f); }
  // hollow shells: keep only the dots where the density sits in one narrow band, the skin round each lobe
  const sorted = Float32Array.from(dens).sort(), lo = sorted[Math.floor(want * 0.40)], hi = sorted[Math.floor(want * 0.525)];
  for (let k = 0; k < want; k++) if (dens[k] >= lo && dens[k] < hi) out.push(pts[3 * k], pts[3 * k + 1], pts[3 * k + 2]);
  return sorted[Math.floor(want * 0.46)];
}
// the same level for the true-density look, from a small sample of its own
function midDensity(rnd, T, f) {
  const d = new Float32Array(600);
  for (let k = 0; k < 600; k++) {
    const u = rnd() * T.sum; let lo = 0, hi = T.N - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (T.cdf[mid] < u) lo = mid + 1; else hi = mid; }
    let x, y, z, v;
    do { z = 2 * rnd() - 1; const ph = 6.2831853 * rnd(), q = Math.sqrt(1 - z * z); x = q * Math.cos(ph); y = q * Math.sin(ph); v = f(x, y, z); } while (rnd() > v * v);
    d[k] = T.R2[lo] * v * v;
  }
  return d.sort()[276];
}
// Fibres (the author, 2026-12-08: "I like the fibers glow … a little bit of the fibers but on the orbitals
// shape"): each is where a plane through the nucleus cuts the orbital's skin (the surface of one density),
// so a closed glowing loop round a lobe, a plain circle on an s orbital. Pushed to out as Float32Arrays of xyz.
function fibreLoops(rnd, n, l, mi, count, scale, nodes, level, out) {
  const T = radialTable(n, l, nodes), f = Y[l][mi], STEPS = 120;
  const root = (target) => {   // outer and inner radius where the radial density crosses target
    let i = T.N - 1;
    while (i >= 0 && T.R2[i] < target) i--;
    if (i < 0) return null;
    const o = i + 1 < T.N ? i + (T.R2[i] - target) / (T.R2[i] - T.R2[i + 1] || 1) : i;
    let j = i;
    while (j >= 0 && T.R2[j] >= target) j--;
    const inn = j < 0 ? 0 : j + (target - T.R2[j]) / (T.R2[j + 1] - T.R2[j] || 1);
    return [(o + 0.5) * T.dr * scale, (inn + 0.5) * T.dr * scale];
  };
  for (let c = 0; c < count; c++) {
    // a plane through the nucleus, any way round
    const nz = 2 * rnd() - 1, ph = 6.2831853 * rnd(), q = Math.sqrt(1 - nz * nz), N = [q * Math.cos(ph), q * Math.sin(ph), nz];
    const a = Math.abs(N[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let U = [N[1] * a[2] - N[2] * a[1], N[2] * a[0] - N[0] * a[2], N[0] * a[1] - N[1] * a[0]];
    const ul = Math.hypot(...U); U = U.map(v => v / ul);
    const W = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
    const ring = [];
    for (let k = 0; k < STEPS; k++) {
      const t = 6.2831853 * k / STEPS, ct = Math.cos(t), st = Math.sin(t);
      const d = [U[0] * ct + W[0] * st, U[1] * ct + W[1] * st, U[2] * ct + W[2] * st], v = f(d[0], d[1], d[2]);
      ring.push({ d, r: v * v > 1e-6 ? root(level / (v * v)) : null });
    }
    if (ring.every(p => p.r) && l === 0) {   // a whole circle
      const loop = []; for (const p of ring) loop.push(p.d[0] * p.r[0], p.d[1] * p.r[0], p.d[2] * p.r[0]);
      loop.push(loop[0], loop[1], loop[2]); out.push(Float32Array.from(loop)); continue;
    }
    // each run of directions that meet the skin is one lobe: out along its far side, back along the near one
    let start = ring.findIndex((p, k) => p.r && !ring[(k + STEPS - 1) % STEPS].r);
    if (start < 0) continue;
    for (let k = 0, run = []; k <= STEPS; k++) {
      const p = ring[(start + k) % STEPS];
      if (p.r && k < STEPS) { run.push(p); continue; }
      if (run.length > 2) {
        const loop = [];
        for (const e of run) loop.push(e.d[0] * e.r[0], e.d[1] * e.r[0], e.d[2] * e.r[0]);
        for (let i = run.length - 1; i >= 0; i--) { const e = run[i]; loop.push(e.d[0] * e.r[1], e.d[1] * e.r[1], e.d[2] * e.r[1]); }
        loop.push(loop[0], loop[1], loop[2]); out.push(Float32Array.from(loop));
      }
      run = [];
    }
  }
}

/** A dark table colour lifted until it reads as dots on the dark ground: [r, g, b]. */
export function cloudColor(hex) {
  let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const m = Math.max(...c), k = m < 205 ? 205 / m : 1;
  return c.map(v => Math.min(255, v * k)).map(v => Math.round(v + (255 - v) * 0.14));
}

/**
 * Element z's cloud. show: "atom" (the last electron's subshell, and round it, fainter, the outermost one
 * where that is another: iron's 3d flower inside its 4s sphere, the atom's real edge), "last" (the last
 * electron's subshell alone), "whole" (every subshell), or a subshell key ("3d"); look: "shell" (each orbital's hollow skin, lobes visible) or "cloud" (the true density, where a
 * full or half-full subshell is a plain sphere); nodes: the inner ripples of a real orbital; points: dots in
 * all; ring: frame the chart's radius too. Distances are in pm; `half` is half the picture's width.
 */
export function atomCloud(z, { show = "atom", look = "shell", nodes = false, points = 9000, ring = false, seed = z, fibres = 18 } = {}) {
  const el = ELEMENTS[z - 1], cfg = configuration(z), rnd = mulberry(seed * 7919 + 13);
  const last = cfg[cfg.length - 1], outer = cfg.reduce((a, s) => (s.rmax > a.rmax ? s : a), cfg[0]);
  const picked = show === "whole" ? cfg : show === "atom" ? [...new Set([last, outer])] : [cfg.find(s => s.key === show) || last];
  const main = show === "whole" ? outer : picked[0], big = picked.reduce((a, s) => (s.rmax > a.rmax ? s : a), picked[0]);
  // dots per subshell: by its electrons and by the room it takes, so tiny inner shells don't pile into a white blob
  const wt = (s) => show === "atom" ? (s === main ? 1 : 0.4) : s.e * Math.pow(s.rmax / main.rmax, 1.5), total = picked.reduce((a, s) => a + wt(s), 0);
  const groups = picked.map(s => {
    const T = radialTable(s.n, s.l, nodes), scale = s.rmax / T.peak, out = [], loops = [];
    const frnd = mulberry(seed * 104729 + s.n * 31 + s.l);   // the fibres' own generator: the dots stay as they were
    const count = Math.max(picked.length > 1 ? 90 : 260, Math.round(points * wt(s) / total));
    const m = 2 * s.l + 1;
    Y[s.l].forEach((_, mi) => {   // Hund's rule: one electron in each orbital first, then pairs
      const o = (s.e > mi ? 1 : 0) + (s.e > m + mi ? 1 : 0);
      if (!o) return;
      const level = sampleOrbital(rnd, s.n, s.l, mi, Math.round(count * o / s.e), scale, look, nodes, out);
      const nf = Math.round(fibres * (s === main ? 1 : 0.35) * o / s.e);
      if (nf > 0) fibreLoops(frnd, s.n, s.l, mi, Math.max(1, nf), scale, nodes, level, loops);
    });
    // shuffled, so drawing only the first part of the list (a small picture) thins every lobe alike
    const pts = Float32Array.from(out);
    for (let i = pts.length / 3 - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      for (let k = 0; k < 3; k++) { const t = pts[3 * i + k]; pts[3 * i + k] = pts[3 * j + k]; pts[3 * j + k] = t; }
    }
    // a small bright core piles its dots up into a white blob: dimmed by how small it is next to the outer cloud
    const rank = s === main ? (show === "atom" ? Math.min(1, Math.pow(s.rmax / big.rmax, 1.3) * 1.15) : 1) : show === "atom" ? 0.7 : Math.max(0.3, 0.8 * Math.sqrt(s.rmax / main.rmax));
    // a small core's loops crowd too: thinner light, so iron's flower keeps its colour
    return { key: s.key, pts, loops, fibre: s === main && show === "atom" ? Math.min(1, s.rmax / big.rmax + 0.15) : 1, alpha: (look === "shell" ? 0.75 : 0.6) * rank };
  });
  const chartR = Math.pow(10, el[3]) * 1e10;   // cm → pm
  return { z, sym: el[0], name: el[1], rgb: cloudColor(el[2]), cfg, main, groups, chartR, nucleus: buildNucleus(z, mulberry(seed * 31337 + 5)),
    half: Math.max(big.rmax * 2.15, ring ? chartR * 1.2 : 0) };
}

/**
 * Draw a cloud into the box (x, y, w, h) of a 2D context. yaw turns it about its upright axis, pitch tips it
 * towards the viewer (radians). alpha scales the whole picture (it also takes the context's globalAlpha).
 * ring: a dashed circle at the atom's radius on the chart; nucleus: the white dot at the centre. A small box
 * gets fewer, smaller dots, so the atom keeps its look from a chart icon up to a full frame.
 */

// The nucleus as its own small 3D model inside the cloud (the author, 2026-12-08: "atoms have lots of protons …
// much smaller and inside the model … merging both 3d models"): z protons and the neutrons of the stable
// isotope, balls packed touching as in the forces video's nuclei. Positions in nucleon diameters, each ball
// turned its own way.
function buildNucleus(z, rnd) {
  let A = 1;
  if (z > 1) { A = 2 * z; for (let i = 0; i < 8; i++) A = z * (1.98 + 0.0155 * Math.pow(A, 2 / 3)); A = Math.floor(A + 0.3); }
  // close packing (fcc), the A sites nearest the middle
  const sites = [], S = 5, g = Math.SQRT1_2;
  for (let a = -S; a <= S; a++) for (let b = -S; b <= S; b++) for (let c = -S; c <= S; c++) if ((a + b + c) % 2 === 0) sites.push([a * g, b * g, c * g]);
  const off = A === 1 ? [0, 0, 0] : [0.31, 0.17, 0.23];   // off a site, so no shell of 12 ties at one distance
  sites.sort((p, q) => Math.hypot(p[0] - off[0], p[1] - off[1], p[2] - off[2]) - Math.hypot(q[0] - off[0], q[1] - off[1], q[2] - off[2]));
  const pick = sites.slice(0, A), mid = [0, 1, 2].map(k => pick.reduce((t, q) => t + q[k], 0) / A);
  // which are protons: z of them, mixed through
  const order = pick.map((_, i) => i);
  for (let i = A - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const isP = new Uint8Array(A); for (let i = 0; i < z; i++) isP[order[i]] = 1;
  const balls = pick.map((q, i) => {
    // a turn of its own: any axis, any angle (a rotation matrix from a quaternion)
    let a = rnd() * 2 - 1, b = rnd() * 2 - 1, c = rnd() * 2 - 1, d = rnd() * 2 - 1; const n = Math.hypot(a, b, c, d) || 1; a /= n; b /= n; c /= n; d /= n;
    return { p: [(q[0] - mid[0]) * 0.94, (q[1] - mid[1]) * 0.94, (q[2] - mid[2]) * 0.94], proton: !!isP[i],
      m: [1 - 2 * (c * c + d * d), 2 * (b * c - a * d), 2 * (b * d + a * c), 2 * (b * c + a * d), 1 - 2 * (b * b + d * d), 2 * (c * d - a * b), 2 * (b * d - a * c), 2 * (c * d + a * b), 1 - 2 * (b * b + c * c)] };
  });
  return { A, balls, radius: Math.max(...balls.map(q => Math.hypot(...q.p))) + 0.5 };
}

// The proton's three colours, twist and seam: the twisted three-lobe die of the forces video and the zoom
// (src/narr-diagrams.js protonDice, tools/powers-of-ten/proton-dice.js). The neutron: the same ball, grey.
const QUARK = [[255, 45, 45], [45, 225, 80], [55, 115, 255]], NEUTRON = [206, 210, 222], TWIST = 2.1, THIRD = 2.0943951;
const LIGHT = (() => { const v = [-0.45, 0.6, 0.66], n = Math.hypot(...v); return v.map(q => q / n); })();
const HALF = (() => { const v = [LIGHT[0], LIGHT[1], LIGHT[2] + 1], n = Math.hypot(...v); return v.map(q => q / n); })();
let nucCanvas = null;

// A nucleon across, on screen. Thousands of times too big (to scale the whole nucleus is a hundred-thousandth
// of the atom), and less so the more of them there are, so hydrogen's one proton still reads and uranium's
// 238 stay a small knot in the middle.
const nucleonSize = (cloud, size) => Math.max(1.3, size / 36 * Math.pow(cloud.nucleus.A, -0.18));

// the nucleus drawn as lit balls with a depth buffer, turned by the same yaw and pitch as the dots
function drawNucleus(ctx, cloud, cx, cy, size, ca, sa, ct, st, alpha) {
  const N = cloud.nucleus, d = nucleonSize(cloud, size), SS = d < 6 ? 3 : 2, r = d / 2 * SS;   // d: a nucleon across, on screen
  const B = Math.ceil(N.radius * d * 2 * SS) + 4, c0 = B / 2;
  if (!nucCanvas) nucCanvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(B, B) : document.createElement("canvas");
  if (nucCanvas.width !== B) nucCanvas.width = nucCanvas.height = B;
  const g = nucCanvas.getContext("2d"), img = g.createImageData(B, B), px = img.data, zb = new Float32Array(B * B).fill(-1e9);
  for (const b of N.balls) {
    const [X, Y, Z] = b.p, vx = X * ca + Y * sa, d0 = -X * sa + Y * ca, vy = Z * ct - d0 * st, vd = Z * st + d0 * ct;
    const sx = c0 + vx * d * SS, sy = c0 - vy * d * SS, sd = vd * d * SS, m = b.m;
    for (let j = Math.max(0, Math.floor(sy - r)); j <= Math.min(B - 1, Math.ceil(sy + r)); j++) for (let i = Math.max(0, Math.floor(sx - r)); i <= Math.min(B - 1, Math.ceil(sx + r)); i++) {
      const dx = (i + 0.5 - sx) / r, dy = -(j + 0.5 - sy) / r, q = 1 - dx * dx - dy * dy;
      if (q <= 0) continue;
      const dz = Math.sqrt(q), depth = sd + dz * r, o = j * B + i;
      if (depth <= zb[o]) continue;
      zb[o] = depth;
      let col = NEUTRON, seam = 0;
      if (b.proton) {
        // the normal back in the atom's frame, then in the ball's own: which lobe is this
        const e0 = dz * ct - dy * st, az = dy * ct + dz * st, ax = dx * ca - e0 * sa, ay = dx * sa + e0 * ca;
        const lx = m[0] * ax + m[1] * ay + m[2] * az, ly = m[3] * ax + m[4] * ay + m[5] * az, lz = m[6] * ax + m[7] * ay + m[8] * az;
        const u = (((Math.atan2(ly, lx) - TWIST * lz) / THIRD) % 3 + 3) % 3, fr = u - Math.floor(u);
        col = QUARK[Math.floor(u) % 3]; seam = Math.max(0, 1 - Math.min(fr, 1 - fr) / 0.05);
      }
      const diff = Math.max(0, dx * LIGHT[0] + dy * LIGHT[1] + dz * LIGHT[2]), spec = Math.pow(Math.max(0, dx * HALF[0] + dy * HALF[1] + dz * HALF[2]), 28), rim = (1 - dz) * (1 - dz);
      for (let n = 0; n < 3; n++) {
        let c = col[n] * (0.3 + 0.9 * diff) + 255 * 0.5 * spec + col[n] * 0.35 * rim;
        px[4 * o + n] = Math.min(255, c * (1 - 0.5 * seam) + 255 * 0.4 * seam);
      }
      px[4 * o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const side = B / SS;
  ctx.save();
  // the cloud's light thinned out just round it (the fibres all cross here, and their knot would bury it)
  const Rn = N.radius * d, R = Rn * 1.35 + d * 0.6;
  ctx.globalCompositeOperation = "destination-out";
  const gl = ctx.createRadialGradient(cx, cy, Rn * 0.85, cx, cy, R);
  gl.addColorStop(0, `rgba(0,0,0,${0.92 * alpha})`); gl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha *= alpha; ctx.imageSmoothingQuality = "high";
  ctx.drawImage(nucCanvas, cx - side / 2, cy - side / 2, side, side);
  ctx.restore();
}

/**
 * Draws a cloud into the box (x, y, w, h) of a 2D context. yaw turns it about its upright axis, pitch tips it
 * towards the viewer (radians). alpha scales the whole picture (it also takes the context's globalAlpha).
 * ring: the chart's radius as a dashed circle. nucleus: false leaves it out. back: a dark ball under it. A small box
 * gets fewer, smaller dots, so the atom keeps its look from a chart icon up to a full frame.
 * Drawn back to front: the far dots and fibres, the nucleus, the near dots and fibres over it.
 */
export function drawAtomCloud(ctx, cloud, x, y, w, h, { yaw = 0.6, pitch = 0.32, alpha = 1, ring = false, nucleus = true, half = cloud.half, back = 0 } = {}) {
  const size = Math.min(w, h), cx = x + w / 2, cy = y + h / 2, k = size / 2 / half;
  const ca = Math.cos(yaw), sa = Math.sin(yaw), ct = Math.cos(pitch), st = Math.sin(pitch);
  const share = Math.max(0.06, Math.min(1, Math.pow(size / 330, 1.5))), base = Math.max(0.7, size / 300);
  ctx.save();
  if (back > 0) {
    // a dark ball under it (back: its strength), where clouds overlap: the nearer one hides the one behind
    // instead of their light adding up to a white blob
    const R = cloud.half / 2.15 * k * 1.12, bg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R);
    bg.addColorStop(0, `rgba(6,6,26,${back * alpha})`); bg.addColorStop(1, "rgba(6,6,26,0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
  }
  if (ring) {
    ctx.strokeStyle = `rgba(200,204,240,${0.75 * alpha})`; ctx.lineWidth = Math.max(1, size / 280); ctx.setLineDash([size / 85, size / 68]);
    ctx.beginPath(); ctx.arc(cx, cy, cloud.chartR * k, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalCompositeOperation = "lighter";
  ctx.lineJoin = ctx.lineCap = "round";
  const [cr, cg, cb] = String(cloud.rgb).split(",").map(Number), hot = [cr, cg, cb].map(v => Math.round(v + (255 - v) * 0.45)).join(",");
  // each fibre once: its path on screen and how near it is on the whole
  const fibres = [];
  for (const g of cloud.groups) for (const p of g.loops || []) {
    let depth = 0; const path = new Path2D();
    for (let i = 0; i < p.length; i += 3) {
      const px = p[i] * ca + p[i + 1] * sa, d0 = -p[i] * sa + p[i + 1] * ca;
      const py = p[i + 2] * ct - d0 * st; depth += p[i + 2] * st + d0 * ct;
      if (i) path.lineTo(cx + px * k, cy - py * k); else path.moveTo(cx + px * k, cy - py * k);
    }
    depth /= p.length / 3;
    fibres.push({ path, far: depth < 0, a: g.alpha * alpha * (0.55 + 0.45 * Math.max(-1, Math.min(1, depth / (half * 0.25)))) * (g.fibre ?? 1) });
  }
  for (const far of [true, false]) {
    // the far half dimmer, so the turning shape reads as solid
    for (const g of cloud.groups) {
      const p = g.pts, n = Math.floor(p.length / 3 * share) * 3;
      ctx.fillStyle = `rgba(${cloud.rgb},${g.alpha * alpha * (far ? 0.4 : 1)})`;
      for (let i = 0; i < n; i += 3) {
        // the orbital's z is upright on screen; turn about it, then tip towards the viewer
        const px = p[i] * ca + p[i + 1] * sa, d0 = -p[i] * sa + p[i + 1] * ca;
        const py = p[i + 2] * ct - d0 * st, d = p[i + 2] * st + d0 * ct;
        if ((d < 0) !== far) continue;
        const s = base * (1 + 0.45 * d / half);
        ctx.fillRect(cx + px * k - s / 2, cy - py * k - s / 2, s, s);
      }
    }
    // the fibres: a wide faint stroke under a thin bright one, the glow of the Hopf atoms
    for (const f of fibres) if (f.far === far) {
      // (thin enough on a chart icon that the loops stay lines, not a glow over the whole ball)
      ctx.strokeStyle = `rgba(${cloud.rgb},${0.10 * f.a})`; ctx.lineWidth = Math.max(0.8, size / 55); ctx.stroke(f.path);
      ctx.strokeStyle = `rgba(${cloud.rgb},${0.22 * f.a})`; ctx.lineWidth = Math.max(0.5, size / 130); ctx.stroke(f.path);
      ctx.strokeStyle = `rgba(${hot},${0.8 * f.a})`; ctx.lineWidth = Math.max(0.35, size / 420); ctx.stroke(f.path);
    }
  }
  if (nucleus && cloud.nucleus) {
    drawNucleus(ctx, cloud, cx, cy, size, ca, sa, ct, st, alpha);
    // and the near dots that pass in front of it, over it again, thinner
    const Rn = cloud.nucleus.radius * nucleonSize(cloud, size) * 1.25;
    for (const g of cloud.groups) {
      const p = g.pts, n = Math.floor(p.length / 3 * share) * 3;
      ctx.fillStyle = `rgba(${cloud.rgb},${g.alpha * alpha * 0.5})`;
      for (let i = 0; i < n; i += 3) {
        const px = p[i] * ca + p[i + 1] * sa, d0 = -p[i] * sa + p[i + 1] * ca;
        const py = p[i + 2] * ct - d0 * st, d = p[i + 2] * st + d0 * ct;
        if (d < 0 || Math.hypot(px, py) * k > Rn) continue;
        ctx.fillRect(cx + px * k - base / 2, cy - py * k - base / 2, base, base);
      }
    }
  }
  ctx.restore();
}

/** The nucleus alone, centred on (cx, cy), for a picture `size` px across (as drawAtomCloud would draw it). */
export function drawAtomNucleus(ctx, cloud, cx, cy, size, { yaw = 0.6, pitch = 0.32, alpha = 1 } = {}) {
  if (cloud.nucleus) drawNucleus(ctx, cloud, cx, cy, size, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), alpha);
}

/**
 * The same cloud seen by a camera in space, for a scene that flies past atoms or into one (the powers-of-ten
 * zoom's DNA): dots and fibres in true perspective, so they pass the lens as the camera goes in.
 *   centre: the atom's place; scale: scene units per pm; rot: its own turn (9 numbers, row-major) or null
 *   eye, right, up, fwd: the camera (fwd points from the eye into the scene); f: focal length in px
 *   cx, cy: the picture's centre on the canvas; nucleus: draw it (false where the scene has its own)
 * A dot or fibre nearer than `near` (scene units) is left out; a dot grown past maxDot px thins out.
 * lines: the fibres' strength (0 none); lineShare: the share of the fibres drawn (the rest come in one by one);
 * dotSize: the dots' size, 1 as modelled; bloom: how many maxDots wide a dot passing the lens may grow; spin: an angle (rad) that carries the dots and fibres round the nucleus,
 * a third of them about each of three axes, each at its own rate (right for an s cloud, which is the same all round).
 */
export function drawAtomCloudAt(ctx, cloud, { centre = [0, 0, 0], scale = 1, rot = null, eye, right, up, fwd, f, cx, cy, alpha = 1, nucleus = true, near = 0, maxDot = 9, color = cloud.rgb, dots = 1, lines = 1, lineShare = 1, dotSize = 1, bloom = 6, spin = null }) {
  const R = cloud.half / 2.15 * scale, ex = centre[0] - eye[0], ey = centre[1] - eye[1], ez = centre[2] - eye[2];
  const zc0 = ex * fwd[0] + ey * fwd[1] + ez * fwd[2], dist = Math.hypot(ex, ey, ez);
  if (zc0 < -1.3 * R) return;   // wholly behind the camera
  // how big it is on screen: as drawAtomCloud's box, were it drawn flat at this distance
  const size = 2 * f * cloud.half * scale / Math.max(dist, 0.35 * R);
  const share = Math.max(0.06, Math.min(1, Math.pow(size / 330, 1.5))) * dots, dotW = 0.0143 * R * dotSize;
  const m0 = rot || [1, 0, 0, 0, 1, 0, 0, 0, 1], minZ = Math.max(near, 1e-6);
  // the three turns of `spin` (about z, x and y), each times the atom's own turn
  const mul = (a, b) => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]));
  const turns = spin == null ? null : [[2, 1], [0, -0.8], [1, 1.3]].map(([ax, rate]) => {
    const c = Math.cos(spin * rate), s = Math.sin(spin * rate);
    return mul(m0, ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : [c, 0, s, 0, 1, 0, -s, 0, c]);
  });
  let m = m0;
  const [cr, cg, cb] = String(color).split(",").map(Number), hot = [cr, cg, cb].map(v => Math.round(v + (255 - v) * 0.45)).join(",");
  ctx.save();
  ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = ctx.lineCap = "round";
  const fibres = [];
  let li = 0; const nLoops = cloud.groups.reduce((n, g) => n + (g.loops || []).length, 0) * lineShare;
  if (lines > 0.003) for (const g of cloud.groups) for (const p of g.loops || []) {
    const part = Math.min(1, nLoops - li); if (part <= 0) break;
    if (turns) m = turns[li % 3]; li++;
    const path = new Path2D(); let depth = 0, n = 0, pen = false;
    for (let i = 0; i < p.length; i += 3) {
      const x = (m[0] * p[i] + m[1] * p[i + 1] + m[2] * p[i + 2]) * scale + ex, y = (m[3] * p[i] + m[4] * p[i + 1] + m[5] * p[i + 2]) * scale + ey, z = (m[6] * p[i] + m[7] * p[i + 1] + m[8] * p[i + 2]) * scale + ez;
      const zc = x * fwd[0] + y * fwd[1] + z * fwd[2];
      if (zc <= minZ) { pen = false; continue; }
      const X = cx + f * (x * right[0] + y * right[1] + z * right[2]) / zc, Y = cy - f * (x * up[0] + y * up[1] + z * up[2]) / zc;
      if (pen) path.lineTo(X, Y); else path.moveTo(X, Y);
      pen = true; depth += zc; n++;
    }
    if (n > 1) fibres.push({ path, far: depth / n > zc0, a: g.alpha * alpha * (depth / n > zc0 ? 0.55 : 1) * (g.fibre ?? 1) * lines * part });
  }
  const w1 = Math.min(7, Math.max(2, size / 55)), w2 = Math.min(3.2, Math.max(1.2, size / 130)), w3 = Math.min(1.6, Math.max(0.6, size / 420));
  for (const far of [true, false]) {
    for (const g of cloud.groups) {
      const p = g.pts, n = Math.floor(p.length / 3 * Math.min(1, share)) * 3, a0 = g.alpha * alpha * (far ? 0.4 : 1);
      ctx.fillStyle = `rgba(${color},${a0})`;
      for (let i = 0; i < n; i += 3) {
        if (turns) m = turns[i / 3 % 3];
        const x = (m[0] * p[i] + m[1] * p[i + 1] + m[2] * p[i + 2]) * scale + ex, y = (m[3] * p[i] + m[4] * p[i + 1] + m[5] * p[i + 2]) * scale + ey, z = (m[6] * p[i] + m[7] * p[i + 1] + m[8] * p[i + 2]) * scale + ez;
        const zc = x * fwd[0] + y * fwd[1] + z * fwd[2];
        if (zc <= minZ || (zc > zc0) !== far) continue;
        let s = Math.max(0.7, f * dotW / zc);
        const X = cx + f * (x * right[0] + y * right[1] + z * right[2]) / zc, Y = cy - f * (x * up[0] + y * up[1] + z * up[2]) / zc;
        if (s > maxDot) {   // a dot passing the lens: a soft disc, thinner the bigger it gets
          ctx.globalAlpha = Math.min(1, maxDot / s) ** 1.5; s = Math.min(s, maxDot * bloom);
          ctx.beginPath(); ctx.arc(X, Y, s / 2, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
        } else if (s > 2.5) { ctx.beginPath(); ctx.arc(X, Y, s / 2, 0, 6.2832); ctx.fill(); }   // (round once it's big enough to show its corners)
        else ctx.fillRect(X - s / 2, Y - s / 2, s, s);
      }
    }
    for (const q of fibres) if (q.far === far) {
      ctx.strokeStyle = `rgba(${color},${0.10 * q.a})`; ctx.lineWidth = w1; ctx.stroke(q.path);
      ctx.strokeStyle = `rgba(${color},${0.22 * q.a})`; ctx.lineWidth = w2; ctx.stroke(q.path);
      ctx.strokeStyle = `rgba(${hot},${0.8 * q.a})`; ctx.lineWidth = w3; ctx.stroke(q.path);
    }
    if (far && nucleus && cloud.nucleus && zc0 > minZ && size < 6000) {
      const X = cx + f * (ex * right[0] + ey * right[1] + ez * right[2]) / zc0, Y = cy - f * (ex * up[0] + ey * up[1] + ez * up[2]) / zc0;
      drawNucleus(ctx, cloud, X, Y, size * (nucleus === true ? 0.14 : nucleus), 1, 0, 1, 0, alpha);   // (a speck: an atom filling the frame would show a ball-sized nucleus otherwise)
      ctx.globalCompositeOperation = "lighter";
    }
  }
  ctx.restore();
}
