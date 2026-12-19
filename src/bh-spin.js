// Black hole spin (docs/black-hole-spin.md). A black hole's horizon is (GM/c²)(1 + √(1 − a²)): the Schwarzschild
// radius with no spin (a = 0), half of it at maximum spin (a = 1, the chart's edge). So each black hole sits between
// the dotted no-spin line and the edge, by its spin. src/bh-spins.json has the published spins (X-ray binaries,
// active galaxies, merger remnants) with their sources, and for each class the range a black hole without a
// measurement is given: a value inside that range, fixed by its name, so the catalogue spreads over the band the way
// the measured ones do instead of piling on one line (the author, 2026-12-19).
import table from "./bh-spins.json";

const norm = (s) => String(s).toLowerCase().replace(/\s+bh$/, "").replace(/[^a-z0-9+*]/g, "");
const BY_NAME = new Map();
for (const o of table.objects) for (const nm of [o.name, ...(o.aliases || [])]) if (!BY_NAME.has(norm(nm))) BY_NAME.set(norm(nm), o);

// name → a number in [0, 1), the same every time (FNV-1a, then mulberry32's mixer)
function unit(name) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
  h = (h + 0x6D2B79F5) | 0;
  let t = Math.imul(h ^ (h >>> 15), 1 | h);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Spin of a black hole by name; cls is a key of bh-spins.json's defaults ("merger_remnant", "smbh", "xrb"). */
export function bhSpin(name, cls) {
  const o = BY_NAME.get(norm(name));
  if (o) return { a: Math.min(0.998, Math.max(0, Math.abs(o.a))), measured: true, ref: o.ref };
  const [lo, hi] = table.defaults[cls]?.range || [0, 0];
  return { a: lo + (hi - lo) * unit(name), measured: false };
}

/** The measured black holes that have a mass, for the catalogue to add where it has no dot of that name. */
export function measuredBlackHoles() {
  return table.objects.filter((o) => o.m).map((o) => ({ name: o.name, aliases: o.aliases || [], cls: o.c, logM: Math.log10(o.m * 1.989e33), key: norm(o.name), keys: [o.name, ...(o.aliases || [])].map(norm) }));
}
export const bhKey = norm;
