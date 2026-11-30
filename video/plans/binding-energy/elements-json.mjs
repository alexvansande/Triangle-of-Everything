// The narration's element circles (src/narration-elements.json): every element's chart position, symbol,
// energy colour and glow, and its cells in the long and the classroom tables. The colours are
// table-sequence.mjs's BAKED ones (the author, 2026-11-01): cyan → blue → green → yellow for the light
// ones, light grey at iron, greys, browns and dark reds up to bismuth; the radioactive ones red to magenta
// by half-life, with a glow that grows the faster they decay.
// Run from the repo: node video/plans/binding-energy/elements-json.mjs
import fs from "node:fs";
import * as d3 from "d3";
import { ELEMENTS_BY_Z, periodicCell } from "../../../src/data.js";

const SP = new URL(".", import.meta.url).pathname;
const ROOT = new URL("../../../", import.meta.url).pathname;
const dust = JSON.parse(fs.readFileSync(ROOT + "src/dust.json"));
const objs = JSON.parse(fs.readFileSync(ROOT + "src/objects.json"));
const SL = JSON.parse(fs.readFileSync(SP + "slope.json"));
const HL = JSON.parse(fs.readFileSync(SP + "halflife.json"));
const pos = new Map(), isObj = new Set();
dust.name.forEach((n, i) => { if (dust.s[i] === 2) pos.set(n, [dust.r[i], dust.m[i]]); });
for (const o of objs) if (o.cat === "atomic" && o.subcat === "atom") { pos.set(o.name, [o.logR, o.logM]); isObj.add(o.name); }

const STOPS = [[1, "#3fe6ff"], [2, "#2bc4f2"], [6, "#1d3fd6"], [11, "#0fb57f"], [16, "#4cc742"],
  [22, "#f2cc12"], [26, "#dcdcdc"], [27, "#c4c6ca"], [36, "#8e939b"], [46, "#6b6b70"],
  [50, "#8a6a4c"], [62, "#7c4e2c"], [71, "#6b3a22"], [75, "#6e2a20"], [83, "#7a1414"], [118, "#7a1414"]];
const radCol = (x) => d3.color(d3.piecewise(d3.interpolateLab, ["#e8222a", "#ff2f74", "#e83ce8", "#b42ae0"])(x)).formatHex();
const zCol = (z) => {
  const i = STOPS.findIndex(([zz]) => zz >= z);
  if (STOPS[i][0] === z) return d3.color(STOPS[i][1]).formatHex();
  const [z0, c0] = STOPS[i - 1], [z1, c1] = STOPS[i];
  return d3.color(d3.interpolateLab(c0, c1)((z - z0) / (z1 - z0))).formatHex();
};
const ink = (c) => (d3.lab(c).l > 62 ? "#111" : "#fff");
const r2 = (v) => Math.round(v * 1000) / 1000;

const els = [];
for (let z = 1; z < ELEMENTS_BY_Z.length; z++) {
  const name = ELEMENTS_BY_Z[z], [r, m] = pos.get(name), c = periodicCell(z);
  const radio = z === 43 || z === 61 || z >= 84;
  const lt = Math.log10(HL[z] || 1e30);
  const glow = radio ? Math.max(0.12, Math.min(1, (17.7 - lt) / 21)) : 0;
  const col = radio ? radCol(Math.max(0, Math.min(1, (17.7 - lt) / 21))) : zCol(z);
  // long table: s (2) + f (14) + d (10) + p (6) = 32 columns; classroom: 18, the f-block in two rows under it
  const lcol = c.f == null ? (c.group <= 2 ? c.group - 1 : c.group + 13) : c.f + 2;
  const scol = c.f == null ? c.group - 1 : c.f + 3, srow = c.f == null ? c.period - 1 : c.period + 1.6;
  els.push({ z, sym: SL.els[z].sym, name, obj: isObj.has(name), r: r2(r), m: r2(m), c: col, ink: ink(col), glow: r2(glow),
    period: c.period, lcol, scol, srow: r2(srow) });
}
fs.writeFileSync(ROOT + "src/narration-elements.json", JSON.stringify(els));
console.log(els.length, "elements;", els.filter(e => e.obj).length, "are chart objects");
