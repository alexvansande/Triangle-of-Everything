// The ultraviolet sky from TD-1 (Thompson et al. 1978, VizieR II/59B):
// 31,215 stars measured at 156.5, 196.5, 236.5 and 274 nm by ESRO's TD-1A
// satellite, the only survey of the whole sky in the ultraviolet. No
// diffuse map covers it all (GALEX skipped the Galactic plane), so this is
// starlight only: mostly hot O, B and A stars along the Gould Belt and the
// plane. Each star's summed flux is log-scaled and drawn as a small spot on
// the galactic grid (l = 0 in the middle, l growing to the left, b = +90 on
// top), wider in x toward the poles so it stays round on the sphere.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

export const TD1_URL = "https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=II/59B&-out.max=unlimited&-out=TD1,HD,Vmag,SpT,F2740,F2365,F1965,F1565,_RA.icrs,_DE.icrs";

// ICRS → galactic (Hipparcos convention)
const G = [
  [-0.0548755604, -0.8734370902, -0.4838350155],
  [0.4941094279, -0.4448296300, 0.7469822445],
  [-0.8676661490, -0.1980763734, 0.4559837762],
];

export async function td1Stars(file) {
  if (!existsSync(file)) {
    const res = await fetch(TD1_URL, { signal: AbortSignal.timeout(5 * 60_000) });
    if (!res.ok) throw new Error(`TD-1: HTTP ${res.status}`);
    writeFileSync(file, await res.text());
  }
  const lines = readFileSync(file, "utf8").split("\n");
  const start = lines.findIndex((l) => l.startsWith("-----")) + 1;
  const stars = [];
  for (const line of lines.slice(start)) {
    const c = line.split("\t");
    if (c.length < 10) continue;
    const f = c.slice(4, 8).map(Number).filter((v) => Number.isFinite(v) && v > 0);
    const ra = +c[8] * Math.PI / 180, de = +c[9] * Math.PI / 180;
    if (!f.length || !Number.isFinite(ra) || !Number.isFinite(de)) continue;
    const v = [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)];
    const g = G.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    stars.push({ l: Math.atan2(g[1], g[0]), b: Math.asin(Math.max(-1, Math.min(1, g[2]))), flux: f.reduce((a, x) => a + x, 0) * 4 / f.length });
  }
  return stars;
}

// 0…255 brightness on the W × H grid
export function td1Grey(stars, W, H, { sigma = 0.85, floor = 0.14 } = {}) {
  const lf = stars.map((s) => Math.log10(s.flux)).sort((a, b) => a - b);
  const lo = lf[Math.floor(0.01 * (lf.length - 1))], hi = lf[Math.floor(0.999 * (lf.length - 1))];
  const img = new Float32Array(W * H);
  for (const s of stars) {
    const lev = floor + (1 - floor) * Math.max(0, Math.min(1, (Math.log10(s.flux) - lo) / (hi - lo)));
    const x0 = (0.5 - s.l / (2 * Math.PI)) * W - 0.5, y0 = (0.5 - s.b / Math.PI) * H - 0.5;
    const sx = sigma / Math.max(0.02, Math.cos(s.b)), rx = Math.ceil(3 * sx), ry = Math.ceil(3 * sigma);
    for (let dy = -ry; dy <= ry; dy++) {
      const y = Math.round(y0) + dy;
      if (y < 0 || y >= H) continue;
      for (let dx = -rx; dx <= rx; dx++) {
        const xr = Math.round(x0) + dx, x = ((xr % W) + W) % W;
        const v = lev * Math.exp(-0.5 * (((xr - x0) / sx) ** 2 + ((y - y0) / sigma) ** 2));
        const i = y * W + x;
        img[i] = 1 - (1 - img[i]) * (1 - v); // screen: overlapping stars add without clipping hard
      }
    }
  }
  const out = new Uint8Array(W * H);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(255 * img[i]);
  return out;
}
