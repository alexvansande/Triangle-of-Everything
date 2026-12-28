import {revealIcon,exitReveal} from "./icon-reveal.js";
import {blackHoleMask} from "./black-hole-frames.js";
// =============================================================
// DUST.JS — thousands of real catalogue objects as background texture
// =============================================================
//
// Dust is deliberately humble. Each dot is a real, named object from a
// published catalogue (src/dust.json, built and checked by
// scripts/build-dust.mjs), but it has no description, no link and no
// click action. It exists to show TRENDS: how stars scatter off the main
// sequence, the exoplanet mass–radius curve, nuclei at nuclear density,
// molecular clouds following Larson's law, black holes pinned to the
// Schwarzschild line.
//
// Rules:
//   - drawn under the curated objects, as small faint dots
//   - a dot only appears where there is room: never on top of a curated
//     dot, icon or label, and never closer than DUST_GAP px to another
//     dust dot. Dust is always the first thing to give way.
//   - its name appears only on hover (pickDust → main.js tooltip)
//
// Which dots survive thinning is decided by a fixed per-object random
// rank, so the same dots stay put while you pan instead of flickering.
// =============================================================

import dustUrl from "./dust.json?url";
import { bhSpin, measuredBlackHoles, bhKey } from "./bh-spin.js";
import { spinHorizonR } from "./data.js";
import {spaceEdgeMask} from "./space-art.js";
import {animateIconGrowth} from "./icon-hover.js";
import {priorityCircles} from "./visibility-hierarchy.js";
import { PARALLAX, planePoint, unprojectPlane, planeTransform, iconPoint } from "./parallax.js";
import { applyBulkDust } from "./bulk-density.js";
import { select as d3sel } from "d3";
// The most recognisable objects of each mass band (three decades wide), picked
// by hand: [{ band, rank, source, name, kind }]. They are drawn and named
// before anything else, with their specific kind ("ocean liner", "axolotl").
import FAMOUS from "./dust-famous.json";

const DUST_GAP = 5;        // px — minimum spacing between dust dots
const DUST_R = 1.15;       // px — dot radius
const CLEAR_DOT = 9;       // px — keep-out radius around curated dots
const MAX_DOTS_DESKTOP = 7000;
const MAX_DOTS_MOBILE = 3000;
// Named dust: a few dots get their name written next to them, like a map
// showing more towns as you zoom in. Sparse on purpose.
const LABEL_MAX_DESKTOP = 10;   // incidental labels; selected pictures always keep their names
const LABEL_MAX_MOBILE = 5;
const LABEL_GAP_DESKTOP = 110;  // px — clear radius around each labelled dot
const LABEL_GAP_MOBILE = 90;
const LABEL_FONT = 10;          // px, before the font-size setting — as curated labels
const LABEL_MAX_CHARS = 24;    // longer names are skipped, not cut (~90% of names fit)
// Named famous dots with a picture are promoted once more, map-style: the
// picture replaces the dot when it would be big enough and has room.
const ICON_MIN = 30;            // px — smallest picture a dot is promoted to
const ICON_ROOM = 1.3;          // pictures keep 30% of their radii clear between them
// Catalogue designations (Gaia DR3 4057…, 2MASS J0523…, MD17 cloud 6573)
// aren't worth reading.
const ID_LIKE = /\d{5,}|^(Gaia|2MASS|TIC|KIC|EPIC|HIP|HD|TYC|WISE|SDSS|UGC|PGC|NGC|IC|GJ|LHS|NLTT|MD17)\b/i;
// One-word acronyms (EOFdMKM) read as noise; S-125 or MAZ-537 still pass.
const ACRONYM = /^(?=\S+$)(?:[^A-Z]*[A-Z]){5}/;
// What each catalogue's things are, added as "Twike (car)" unless the name
// already says it. Missing = no label for that catalogue.
const LABEL_KIND = {
  hadron: "particle", element: "element", molecule: "molecule", protein: "protein",
  bacterium: "microbe", cell: "microalga", insect: "insect", lepidoptera: "moth or butterfly",
  moth: "moth", amphibian: "amphibian", mammal: "mammal",
  vehicle: "vehicle", rail: "train", armour: "military vehicle", ship: "ship",
  aircraft: "aircraft", spacecraft: "spacecraft", artefact: "artefact",
  lake: "lake", glacier: "glacier", icesheet: "ice sheet",
  meteorite: "meteorite", "asteroid-boulder": "boulder", impactor: "impactor",
  smallbody: "asteroid", "smallbody-measured": "asteroid", moon: "moon",
  exoplanet: "exoplanet", browndwarf: "brown dwarf",
  debcat: "binary star", host: "star", wd: "white dwarf", neutronstar: "neutron star",
  oc: "star cluster", gc: "globular cluster", galaxy: "galaxy", cluster: "galaxy cluster",
};
// Wikidata files drones as aircraft: below ~100 kg they all are (the
// lightest crewed one, the 1909 Demoiselle, is 110 kg), bar museum models.
function labelKind(id, name, logM) {
  if (id === "aircraft" && logM < 5.02) return /\bmodel\b/i.test(name) ? "model" : "drone";
  return LABEL_KIND[id];
}

// Catalogue entries dropped at load: [source id, name, why]. Also listed in
// the source's build script so the next dust build leaves them out.
const DUST_EXCLUDE = [
  ["artefact", "Untitled", "an artwork's title, not a name"],
  ["exoplanet", "Kepler-51 d", "hand-placed as the Super-puff (objects.json)"],
];

let _data = null;          // { names, r, m, src, rank, sources }
let _loading = null;
let _kept = [];            // [{ i, sx, sy }] drawn this frame
let _keptGrid = new Map(); // cell key → indices into _kept (hover lookup)
let _labelled = new Set(); // dust indices labelled last frame: kept first, so labels don't flicker
let _priorityIcons = new Map(); // fixed-rank catalogue pictures, independent of dot/label thinning
const _priorityIconDecisions = new Map();
let _iconShapes = [];      // [{ i, name, sx, sy, r, blend }] of those pictures, for the map's cast shadows; blend = luminous (no shadow)
let _visibilityEpoch = null;
const _dotDecisions = new Map();
const _nameDecisions = new Map(); // null means deliberately hidden, not undecided
let _view = null;
const _iconGrowth = new Map();
function iconClearance(radius, name) {
  return _view.parallax ? PARALLAX.icon * (1 + PARALLAX.variation) * (_view.bodySizeAt?.(radius * 2, name) ?? radius * 2) : 0;
}
function picturePoint(p, k = _iconGrowth.get(p.i) || 1) {
  return iconPoint(p.sx, p.sy, _view.cw, _view.ch, _view.bodySizeAt?.(p.r * 2, p.name) ?? p.r * 2, k, _view.parallax, _view.depthKeyOf?.(p.name) || p.name);
}
let _focused = null;
let _pictured = new Set(); // indices a narration scene shows as pictures (view.pictures)
let _searchEntries = null;

/** Search uses the same loaded, bulk-adjusted coordinates as the renderer. */
export function dustSearchEntries() {
  if (!_data) return [];
  return _searchEntries ??= _data.names.map((name, i) => {
    const source = _data.sources[_data.src[i]], famous = _data.fame.get(i);
    return { name: famous?.label || name, aliases: [name], dustIndex: i,
      logR: _data.r[i], logM: _data.m[i], cat: source.cat, sourceId: source.id,
      kind: famous?.kind || labelKind(source.id, name, _data.m[i]) || source.label };
  });
}

export function focusDust(index = null) {
  for (const i of [_focused, index]) {
    _dotDecisions.delete(i); _nameDecisions.delete(i);
  }
  _focused = index;
}

export function dustReady() { return !!_data; }

export function dustPictureCandidates(view) {
  if (!_data || view.hidden || !view.iconOf || !(view.labels || view.fillPictures)) return [];
  const {r,m,src,sources} = _data;
  const candidates = [];
  for (const [i,famous] of _data.fame) {
    const name=famous.label || _data.names[i], cat=sources[src[i]].cat;
    const size=view.iconSizeAt(r[i],name,cat), url=view.iconOf(name,size,cat);
    if (url) candidates.push({i,name,url,rank:famous.rank,sx:view.px(r[i]),sy:view.py(m[i]),r:size/2,
      imagePriority:view.imagePriorityOf?.(name,cat) ?? 1,room:size/2*(view.roomOf?.(name, cat, r[i]) ?? 1),blend:view.iconBlend?.(cat)});
  }
  return candidates.sort((a,b)=>a.imagePriority-b.imagePriority || a.rank-b.rank || a.i-b.i);
}

/** Lazy-load the catalogue (≈300 KB gzipped) off the critical path. */
export function loadDust() {
  if (_loading) return _loading;
  // Fetched as a content-hashed JSON asset (not a JS chunk): it is data,
  // parses faster as JSON, and stays out of the JS byte budget.
  _loading = fetch(dustUrl).then((res) => {
    if (!res.ok) throw new Error(`dust.json: HTTP ${res.status}`);
    return res.json();
  }).then(({ sources, name, r: rr, m: mm, s: ss }) => {
    // Black holes with a measured spin that the catalogue lacks (X-ray binaries, active galaxies): added as two more
    // sources, at mass only; their radius is set below with every other black hole's (bh-spin.js)
    {
      const NAMED = new Set(["sgra*", "sagittariusa*", "m87*"]);       // chart objects of their own (objects.json)
      const have = new Set(name.filter((_, i) => sources[ss[i]].cat === "blackhole").map(bhKey));
      const add = { xrb: ["bhxrb", "Black hole · X-ray binary with a measured spin"], smbh: ["bhagn", "Supermassive black hole · active galaxy with a measured spin"], merger_remnant: ["bhgw", "Black hole · merger remnant with a measured spin"] };
      const at = {};
      for (const o of measuredBlackHoles()) {
        if (o.keys.some((k) => have.has(k) || NAMED.has(k))) continue;
        if (at[o.cls] == null) {
          at[o.cls] = sources.length;
          sources.push({ id: add[o.cls][0], label: add[o.cls][1], cat: "blackhole", cite: "Published spins and masses: docs/data/bh-spins-sources.json (Reynolds 2021; Draghis et al. 2024; GWOSC)", radius: "", n: 0, pre: "", suf: "" });
        }
        sources[at[o.cls]].n++;
        name.push(o.name); rr.push(0); mm.push(+o.logM.toFixed(3)); ss.push(at[o.cls]);
      }
    }
    const drop = new Set(DUST_EXCLUDE.map(([id, nm]) => `${id}|${nm}`));
    const keep = [];
    for (let i = 0; i < name.length; i++) if (!drop.has(`${sources[ss[i]].id}|${name[i]}`)) keep.push(i);
    const n = keep.length;
    const names = new Array(n);
    const raw = keep.map((i) => name[i]);
    const r = Float32Array.from(keep, (i) => rr[i]), m = Float32Array.from(keep, (i) => mm[i]);
    const src = Uint8Array.from(keep, (i) => ss[i]);
    // Non-round things to their bulk-density ball radius (bulk-density.js);
    // rSpan keeps the catalogue's half-longest-dimension radius.
    const rSpan = applyBulkDust(r, m, src, sources, raw);
    // Black holes: from the catalogue's Schwarzschild radius to their own horizon, by spin (bh-spin.js)
    const BH_CLASS = { gw: "merger_remnant", bhgw: "merger_remnant", smbh: "smbh", bhagn: "smbh" };
    for (const so of sources) if (so.cat === "blackhole") so.radius = "Horizon radius (GM/c²)(1 + √(1 − a²)), by spin a: published where measured, else a value in the range expected for its kind";
    for (let i = 0; i < n; i++) {
      const so = sources[src[i]];
      if (so.cat === "blackhole") r[i] = spinHorizonR(m[i], bhSpin(raw[i], BH_CLASS[so.id] || "xrb").a);
    }
    for (let i = 0; i < n; i++) {
      const so = sources[src[i]];
      names[i] = so.pre + raw[i] + so.suf;
    }
    // The famous few first (each band's no. 1, then each band's no. 2…), then
    // the rest in a deterministic shuffle (mulberry32): stable thinning priority
    const famousKey = new Map(FAMOUS.map((f) => [`${f.source}|${f.name}`, f]));
    const fame = new Map();     // dust index → { rank, kind }
    for (let i = 0; i < n; i++) {
      const f = famousKey.get(`${sources[src[i]].id}|${raw[i]}`);
      if (f) fame.set(i, f);
    }
    const rank = new Uint32Array(n);
    for (let i = 0; i < n; i++) rank[i] = i;
    let s = 0x9e3779b9;
    const rnd = () => {
      s |= 0; s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = rank[i]; rank[i] = rank[j]; rank[j] = t;
    }
    const first = [...fame.keys()].sort((a, b) => fame.get(a).rank - fame.get(b).rank);
    const rest = rank.filter((i) => !fame.has(i));
    rank.set(first, 0); rank.set(rest, first.length);
    _data = { names, r, rSpan, m, src, rank, sources, fame };
    return _data;
  }).catch(error => {
    _loading = null;
    throw error;
  });
  return _loading;
}

// Retain rank order. The inner edge includes the existing 256 px hysteresis
// for accepted dots. Try the larger window again only when an edge is exposed.
// The last per-dot projection still decides the exact inclusive boundaries.
let windowCache;
function ranksInView(data, view) {
  const { r, m, rank } = data;
  const { invertX, invertY, cw, ch } = view;
  if (!invertX || !invertY || !(cw > 0 && ch > 0)) return rank;
  const left = invertX(-257), right = invertX(cw + 257);
  const bottom = invertY(ch + 257), top = invertY(-257);
  if (!(left < right && bottom < top)) return rank;
  const prev = windowCache;
  if (prev && prev.data === data && left >= prev.x0 && right <= prev.x1 &&
      bottom >= prev.y0 && top <= prev.y1) return prev.list;
  const x0 = invertX(-417), x1 = invertX(cw + 417);
  const y0 = invertY(ch + 417), y1 = invertY(-417);
  const list = [];
  for (let j = 0; j < rank.length; j++) {
    const i = rank[j];
    if (r[i] >= x0 && r[i] <= x1 && m[i] >= y0 && m[i] <= y1) list.push(i);
  }
  windowCache = { data, x0, x1, y0, y1, list };
  return list;
}

// Preserve the editor's rank and the extra margin for remembered dots.
// The interactive pass supplies the inverse scales, including on a pan.
function visibleDotOrder(view, rank, r, m, lead) {
  const { cw, ch } = view;
  // A new dot must land inside the viewport. Retained ones still get
  // 256px of margin. Reject clear misses before projection, leaving
  // one pixel for roundoff. The exact screen test below is unchanged.
  const left = view.invertX(-1), right = view.invertX(cw + 1);
  const bottom = view.invertY(ch + 1), top = view.invertY(-1);
  const retainedDots = [];
  const newDots = [];
  for (let j = 0; j < rank.length; j++) {
    const i = rank[j];
    const saved = _dotDecisions.get(i);
    if (saved === false) continue;
    if (!saved && (r[i] < left || r[i] > right || m[i] < bottom || m[i] > top)) continue;
    if (lead(i) || _priorityIcons.has(i)) continue;
    if (saved) retainedDots.push(i);
    else newDots.push(i);
  }
  return [...(_focused == null ? [] : [_focused]),
    ...[..._pictured].filter(i => i !== _focused),
    ...[..._priorityIcons.keys()].filter(i => !lead(i)),
    ...retainedDots, ...newDots];
}

/**
 * Draw the dust layer.
 * @param layer    d3 selection of the <g> to draw into
 * @param view     { px, py, cw, ch, mobile, hidden, labels, fontScale, labelColorOf }
 *                 — labelColorOf (catKey, sourceId): full colour for named dust
 * @param blockers { dots: [{sx, sy}], rects: [{x, y, w, h}], circles: [{sx, sy, r}] }
 *                 — curated dots, labels and (round) icons dust must stay clear of
 * @param colorOf  (catKey, sourceId) → css colour
 */
export function drawDust(layer, view, blockers, colorOf) {
  _view = view;
  if (_visibilityEpoch !== view.visibilityEpoch) {
    _visibilityEpoch = view.visibilityEpoch;
    _dotDecisions.clear(); _nameDecisions.clear(); _priorityIconDecisions.clear();
  }
  _kept = [];
  _keptGrid = new Map();
  if (!_data || view.hidden) { view.iconLayer?.selectAll("g.dust-picture").remove(); _iconGrowth.clear(); layer.selectAll("path, g.dust-named").remove(); _labelled = new Set(); _priorityIcons.clear(); _iconShapes = []; return; }

  const { px, py, cw, ch } = view;
  const { r, m, src, sources } = _data;
  const rank = view.invertX ? ranksInView(_data, view) : _data.rank;
  const cap = view.mobile ? MAX_DOTS_MOBILE : MAX_DOTS_DESKTOP;

  // Promote pictures against a world-wide fixed hierarchy, before viewport
  // thinning and labels. Hidden higher ranks still reserve their footprint;
  // neither a new label nor a viewport quota can replace an existing picture.
  _priorityIcons = new Map();
  // (videos: view.fillPictures shows them without the names, packed by view.iconRoom)
  if ((view.labels || view.fillPictures) && view.iconOf) {
    const candidates = dustPictureCandidates(view);
    if (view.pictureChoice) {
      // chosen by the map in one pass with the objects' pictures
      for (const p of candidates) if (view.pictureChoice.has(p.i)) _priorityIcons.set(p.i, p);
    } else {
    const selected = priorityCircles(candidates, p=>p.room ?? p.r, view.iconRoom ?? ICON_ROOM, blockers.priorityCircles || []);
    // a remembered picture still gives way to a picture showing now (pictures never overlap)
    const showing = (blockers.priorityCircles || []).filter(o => o.imagePriority === -Infinity);
    const overlapsShowing = p => showing.some(o => (p.sx-o.sx)**2 + (p.sy-o.sy)**2 < ((p.room ?? p.r)+o.r)**2);
    for (const p of candidates) {
      if (!_priorityIconDecisions.has(p.i)) _priorityIconDecisions.set(p.i, selected.has(p) && p.r*2 >= (view.iconMin ?? ICON_MIN));
      if (_priorityIconDecisions.get(p.i) && !overlapsShowing(p)) _priorityIcons.set(p.i,p);
    }
    }
  }
  // Pictures a narration scene asks for by name (view.pictures): shown whatever
  // the labels or the hierarchy say, like the focused dot.
  _pictured = new Set();
  if (view.pictures?.size && view.iconOf)
    for (const [i, famous] of _data.fame) if (view.pictures.has(famous.label || _data.names[i])) _pictured.add(i);

  // --- occupancy grid of things dust must not touch ---
  const OC = 4; // px per occupancy cell
  const gw = Math.ceil(cw / OC) + 1, gh = Math.ceil(ch / OC) + 1;
  const occ = new Uint8Array(gw * gh);
  const fill = (x0, y0, x1, y1) => {
    const a = Math.max(0, Math.floor(x0 / OC)), b = Math.min(gw - 1, Math.floor(x1 / OC));
    const c = Math.max(0, Math.floor(y0 / OC)), d = Math.min(gh - 1, Math.floor(y1 / OC));
    if (a > b || c > d) return;
    for (let y = c; y <= d; y++) occ.fill(1, y * gw + a, y * gw + b + 1);
  };
  for (const o of blockers.dots) fill(o.sx - CLEAR_DOT, o.sy - CLEAR_DOT, o.sx + CLEAR_DOT, o.sy + CLEAR_DOT);
  for (const b of blockers.rects) fill(b.x - 2, b.y - 2, b.x + b.w + 2, b.y + b.h + 2);
  for (const c of blockers.circles || []) {
    // row-by-row disc fill
    const R = c.r + 1;
    for (let y = Math.max(0, Math.floor((c.sy - R) / OC)); y <= Math.min(gh - 1, Math.floor((c.sy + R) / OC)); y++) {
      const dy = Math.abs((y + 0.5) * OC - c.sy);
      if (dy > R) continue;
      const hw = Math.sqrt(R * R - dy * dy);
      const a = Math.max(0, Math.floor((c.sx - hw) / OC)), b = Math.min(gw - 1, Math.floor((c.sx + hw) / OC));
      if (b >= a) occ.fill(1, y * gw + a, y * gw + b + 1);
    }
  }

  // --- thinning: spatial hash with cell = DUST_GAP ---
  const G = DUST_GAP, G2 = G * G;
  const paths = new Map(); // srcIdx → path string parts
  // Existing visible decisions reserve their space before new arrivals.
  // Existing hidden decisions remain hidden until the next zoom epoch.
  const lead = (i) => i === _focused || _pictured.has(i);
  const order = view.invertX && view.invertY ? visibleDotOrder(view, rank, r, m, lead) : [...(_focused == null ? [] : [_focused]),
    ...[..._pictured].filter(i => i !== _focused),
    ...[..._priorityIcons.keys()].filter(i => !lead(i)),
    ...rank.filter(i => !lead(i) && !_priorityIcons.has(i) && _dotDecisions.get(i) === true),
    ...rank.filter(i => !lead(i) && !_priorityIcons.has(i) && !_dotDecisions.has(i))];
  for (const i of order) {
    const retained = lead(i) || _priorityIcons.has(i) || _dotDecisions.get(i) === true;
    const pad = retained ? 256 : 0;
    const sx = px(r[i]);
    if (sx < -pad || sx > cw + pad) continue;
    const sy = py(m[i]);
    if (sy < -pad || sy > ch + pad) continue;
    if (!retained) {
      _dotDecisions.set(i, false);
      if (_kept.length >= cap || occ[Math.floor(sy / OC) * gw + Math.floor(sx / OC)]) continue;
    }
    const cx = Math.floor(sx / G), cy = Math.floor(sy / G);
    let clash = false;
    for (let dy = -1; !retained && dy <= 1 && !clash; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cell = _keptGrid.get((cx + dx) * 65536 + (cy + dy));
        if (!cell) continue;
        for (const j of cell) {
          const q = _kept[j];
          if ((q.sx - sx) ** 2 + (q.sy - sy) ** 2 < G2) { clash = true; break; }
        }
        if (clash) break;
      }
    }
    if (clash) continue;
    _dotDecisions.set(i, true);
    const key = cx * 65536 + cy;
    if (!_keptGrid.has(key)) _keptGrid.set(key, []);
    _keptGrid.get(key).push(_kept.length);
    _kept.push({ i, sx, sy });
    const s = src[i];
    if (!paths.has(s)) paths.set(s, []);
    paths.get(s).push(`M${sx.toFixed(1)} ${sy.toFixed(1)}h0`);
  }

  // One <path> per source: round caps on zero-length segments render as
  // dots, so thousands of dots cost a handful of DOM nodes.
  const groups = [...paths.entries()].map(([s, parts]) => ({ s, d: parts.join("") }));
  layer.selectAll("path.dust")
    .data(groups, (g) => g.s)
    .join((enter) => enter.append("path")
      .attr("class", "dust")
      .attr("fill", "none")
      .attr("stroke-linecap", "round")
      .attr("stroke-width", DUST_R * 2)
      .attr("opacity", 0.7)
      .attr("stroke", (g) => colorOf(sources[g.s].cat, sources[g.s].id)))
    .attr("d", (g) => g.d)
    .attr("transform", planeTransform(cw, ch, view.parallax ? PARALLAX.dust : 0));

  drawDustLabels(layer, view, occ, gw, gh, OC, colorOf);
}

/** Render fixed-priority catalogue pictures first, with persistent labels.
 *  Then name a sparse few incidental dots in the remaining text space.
 *  Label placement never decides which catalogue picture is visible. */
function drawDustLabels(layer, view, occ, gw, gh, OC, colorOf) {
  const { names, src, sources } = _data;
  const placed = [];
  if (view.labels || view.fillPictures || _focused != null || _pictured.size) {
    const max = view.mobile ? LABEL_MAX_MOBILE : LABEL_MAX_DESKTOP;
    const gap2 = (view.mobile ? LABEL_GAP_MOBILE : LABEL_GAP_DESKTOP) ** 2;
    const fs = LABEL_FONT * (view.fontScale || 1);
    // Names placed so far, so no two overlap (a name keeps its side across
    // frames, but yields to an earlier one that now sits where it would go).
    const labOcc = new Uint8Array(gw * gh);
    const free = (x0, y0, x1, y1, grid = null) => {
      // The viewport clips artwork; its edge is not a visibility blocker.
      for (let y = Math.max(0,Math.floor(y0 / OC)); y <= Math.min(gh-1,Math.floor(y1 / OC)); y++)
        for (let x = Math.max(0,Math.floor(x0 / OC)); x <= Math.min(gw-1,Math.floor(x1 / OC)); x++)
          if ((grid ? grid[y * gw + x] : occ[y * gw + x] || labOcc[y * gw + x])) return false;
      return true;
    };
    const textBox = (q, anchor, off, w, h) => anchor === "start"
      ? [q.sx + off, q.sy - h / 2, q.sx + off + 3 + w, q.sy + h / 2] : [q.sx - off - 3 - w, q.sy - h / 2, q.sx - off, q.sy + h / 2];
    const takeText = (x0, y0, x1, y1) => {
      const a = Math.max(0, Math.floor(x0 / OC)), b = Math.min(gw - 1, Math.floor(x1 / OC));
      for (let y = Math.max(0, Math.floor(y0 / OC)); y <= Math.min(gh - 1, Math.floor(y1 / OC)); y++)
        if (b >= a) labOcc.fill(1, y * gw + a, y * gw + b + 1);
    };
    // a remembered name: on its side if no earlier name is there, else the other, else unnamed this frame
    const keepText = (p, off) => {
      if (!p.text) return p;
      const w = p.text.length * fs * 0.62, h = fs * 1.2;
      for (const anchor of [p.anchor, p.anchor === "start" ? "end" : "start"]) {
        const box = textBox(p, anchor, off, w, h);
        if (free(...box, labOcc)) { takeText(...box); return anchor === p.anchor ? p : { ...p, anchor }; }
      }
      return { ...p, text: "" };
    };
    // Fixed-priority pictures precede incidental labels. Label collisions
    // can change the text side, but never demote a selected picture to a dot.
    const lead = (q) => q.i === _focused || _pictured.has(q.i);
    const order = [..._kept.filter(q => q.i === _focused),
      ..._kept.filter(q => q.i !== _focused && _pictured.has(q.i)),
      ..._kept.filter(q => !lead(q) && _priorityIcons.has(q.i)),
      ..._kept.filter(q => !lead(q) && !_priorityIcons.has(q.i) && _nameDecisions.get(q.i)),
      ..._kept.filter(q => !lead(q) && !_priorityIcons.has(q.i) && !_nameDecisions.has(q.i))];
    const occupyIcon = (q, r, name) => {
      // Reserve existing and newly selected silhouettes equally.
      const R = r + iconClearance(r, name) + 1;
      for (let y = Math.max(0, Math.floor((q.sy - R) / OC)); y <= Math.min(gh - 1, Math.floor((q.sy + R) / OC)); y++) {
        const dy = Math.abs((y + 0.5) * OC - q.sy);
        if (dy > R) continue;
        const hw = Math.sqrt(R * R - dy * dy);
        const a = Math.max(0, Math.floor((q.sx - hw) / OC)), b = Math.min(gw - 1, Math.floor((q.sx + hw) / OC));
        if (b >= a) occ.fill(1, y * gw + a, y * gw + b + 1);
      }
    };
    for (const q of order) {
      if (q.i === _focused) {
        const name = _data.fame.get(q.i)?.label || names[q.i];
        const size = Math.max(64, view.iconSizeAt(_data.r[q.i], name, sources[src[q.i]].cat));
        const url = view.iconOf?.(name, size, sources[src[q.i]].cat);
        const icon = url ? { url, r: size / 2, name, blend: view.iconBlend?.(sources[src[q.i]].cat) } : null;
        if (icon) occupyIcon(q, icon.r, icon.name);
        placed.push({ ...q, text: name, anchor: 'start', fs, icon });
        continue;
      }
      if (_pictured.has(q.i)) {
        const name = _data.fame.get(q.i)?.label || names[q.i];
        const size = view.iconSizeAt(_data.r[q.i], name, sources[src[q.i]].cat);
        const url = view.iconOf?.(name, size, sources[src[q.i]].cat);
        const icon = url ? { url, r: size / 2, name, blend: view.iconBlend?.(sources[src[q.i]].cat) } : null;
        if (icon) occupyIcon(q, icon.r, icon.name);
        placed.push({ ...q, text: "", anchor: 'start', fs, icon });   // the scene names it
        continue;
      }
      const chosen = _priorityIcons.get(q.i);
      if (!view.labels && !(view.fillPictures && chosen)) continue;
      if (chosen) {
        const famous=_data.fame.get(q.i), name=chosen.name;
        const text=famous.kind && !name.toLowerCase().includes(famous.kind.split(' ').pop()) ? `${name} (${famous.kind})` : name;
        const icon={url:chosen.url,r:chosen.r,name,blend:chosen.blend};
        const saved=_nameDecisions.get(q.i);
        const off=chosen.r+4+iconClearance(chosen.r,name),w=text.length*fs*.62,h=fs*1.2;
        const anchor=saved?.anchor || (free(q.sx+off,q.sy-h/2,q.sx+off+w,q.sy+h/2)?'start':'end');
        const placement={...q,text:view.labels?text:"",anchor,fs,icon};   // a video's picture goes unnamed
        occupyIcon(q,icon.r,name);placed.push(keepText(placement,off));_nameDecisions.set(q.i,placement);
        continue;
      }
      const saved = _nameDecisions.get(q.i);
      if (saved) {
        const p = { ...saved, sx:q.sx, sy:q.sy };
        if (saved.icon) {
          const size = view.iconSizeAt(_data.r[q.i], saved.icon.name, sources[src[q.i]].cat);
          const url = view.iconOf(saved.icon.name,size,sources[src[q.i]].cat);
          if (url) { p.icon = { ...saved.icon, r:size/2, url }; occupyIcon(q, p.icon.r, p.icon.name); }
          else p.icon = null;   // its pictures are off (the periodic table)
        }
        placed.push(keepText(p, p.icon ? p.icon.r + 4 + iconClearance(p.icon.r, p.icon.name) : 6));
        continue;
      }
      _nameDecisions.set(q.i, null);
      if (placed.length >= max) continue;
      const so = sources[src[q.i]], famous = _data.fame.get(q.i);
      let text;
      if (famous) {
        // hand-picked: its popular name ("Andromeda", "Hedgehog") and kind ("" = none)
        const name = famous.label || names[q.i];
        text = famous.kind && !name.toLowerCase().includes(famous.kind.split(" ").pop()) ? `${name} (${famous.kind})` : name;
      } else {
        const kind = labelKind(so.id, names[q.i], _data.m[q.i]);
        if (!kind || so.suf) continue;           // black holes (ticks), clouds, nuclei…
        const name = names[q.i];
        if (!name || name.length > LABEL_MAX_CHARS || ID_LIKE.test(name) || ACRONYM.test(name)) continue;
        text = name.toLowerCase().includes(kind.split(" ").pop()) ? name : `${name} (${kind})`;
      }
      if (placed.some((p) => (p.sx - q.sx) ** 2 + (p.sy - q.sy) ** 2 < gap2)) continue;
      const w = text.length * fs * 0.62, h = fs * 1.2;
      // the text beside a dot (off = 6) or beside a picture of radius r (off = r + 2)
      const side = (off) => free(q.sx + off, q.sy - h / 2, q.sx + off + 3 + w, q.sy + h / 2) ? "start"
        : free(q.sx - off - 3 - w, q.sy - h / 2, q.sx - off, q.sy + h / 2) ? "end" : null;
      const icon = null, anchor = side(6);
      if (!anchor) continue;
      const placement = { i: q.i, sx: q.sx, sy: q.sy, text, anchor, fs, icon };
      takeText(...textBox(q, anchor, 6, w, h));
      placed.push(placement);
      _nameDecisions.set(q.i, placement);
    }
  }
  _labelled = new Set(placed.map((p) => p.i));
  _iconShapes = placed.filter((p) => p.icon).map((p) => ({ i: p.i, name: p.icon.name, cat: sources[src[p.i]].cat, logM:_data.m[p.i], sx: p.sx, sy: p.sy, r: p.icon.r, blend: p.icon.blend, color:(view.labelColorOf || colorOf)(sources[src[p.i]].cat,sources[src[p.i]].id) }));
  const color = (p) => (view.labelColorOf || colorOf)(sources[src[p.i]].cat, sources[src[p.i]].id);
  layer.selectAll("g.dust-named")
    .data(placed, (p) => p.i)
    .join((enter) => {
      const g = enter.append("g").attr("class", "dust-named");
      g.append("circle").attr("class", "dn-glow").attr("r", 6).attr("opacity", 0.1);
      g.append("circle").attr("class", "dn-dot").attr("r", 2.8).attr("opacity", 0.85);

      g.append("text").attr("class", "dust-name")
        .attr("font-family", "Inter, sans-serif").attr("font-weight", 600).attr("letter-spacing", "0.5px")
        .attr("paint-order", "stroke").attr("stroke", "rgba(6,6,26,0.85)")
        .attr("stroke-width", 3).attr("stroke-linejoin", "round")
        .attr("dominant-baseline", "central");
      return g;
    })
    .each(function (p) {
      const g = d3sel(this), c = color(p);
      const dot = planePoint(p.sx, p.sy, view.cw, view.ch, view.parallax ? PARALLAX.dust : 0);
      const label = planePoint(p.sx, p.sy, view.cw, view.ch, view.parallax ? PARALLAX.labels : 0);
      g.selectAll("circle").attr("transform", `translate(${dot.x-p.sx},${dot.y-p.sy})`);
      g.select("text").attr("transform", `translate(${label.x-p.sx},${label.y-p.sy})`);
      g.selectAll("circle").attr("cx", p.sx).attr("cy", p.sy).attr("fill", c)
        .attr("display", p.icon ? "none" : null);
      const off = p.icon ? p.icon.r + 4 + iconClearance(p.icon.r, p.icon.name) : 8;
      g.select("text")
        .attr("x", p.sx + (p.anchor === "start" ? off : -off)).attr("y", p.sy)
        .attr("text-anchor", p.anchor).attr("font-size", p.fs)
        .attr("fill", c).text(p.text);
    });
  const dustRevealOptions=p=>{
    const picture=picturePoint(p),dot=planePoint(p.sx,p.sy,view.cw,view.ch,view.parallax?PARALLAX.dust:0);
    return {x:p.sx,y:p.sy,dx:dot.x-picture.x,dy:dot.y-picture.y,size:p.r*2,color:p.color||"#aaa",dot:2.8,reducedMotion:view.reducedMotion,
      onProgress:t=>layer.selectAll('g.dust-named').filter(q=>q.i===p.i).selectAll('circle').style('opacity',t<1?0:null),
      onDone:()=>layer.selectAll('g.dust-named').filter(q=>q.i===p.i).selectAll('circle').style('opacity',null)};
  };
  const imageLayer = view.iconLayer || layer;
  imageLayer.selectAll("g.dust-picture").data(_iconShapes, p => p.i)
    // luminous pictures carry their dark backing inside the picture (src/luminous-art.js)
    .join(enter => { const g = enter.append("g").attr("class", "dust-picture");
      g.append("image").attr("class", "dn-icon").attr("preserveAspectRatio", "xMidYMid meet"); return g; },update=>update,exit=>exitReveal(exit,(p,node)=>{
      const now={...p,sx:view.px(_data.r[p.i]),sy:view.py(_data.m[p.i])};const point=picturePoint(now);
      d3sel(node).attr('transform',`translate(${point.x-p.sx},${point.y-p.sy})`);
      return dustRevealOptions(p);
    }))
    .each(function(p) {
      const g = d3sel(this), point = picturePoint(p);
      g.attr("transform", "translate(" + (point.x-p.sx) + "," + (point.y-p.sy) + ")");
      const source = placed.find(q => q.i === p.i).icon;
      const soft=view.softSpaceOf?.(p.cat,p.name);
      g.select("image").style("transform",(_iconGrowth.get(p.i)||1)===1?null:`scale(${_iconGrowth.get(p.i)})`).attr("href", source.url)
        .attr("x", p.sx-p.r).attr("y", p.sy-p.r).attr("width", p.r*2).attr("height", p.r*2)
        .attr("mask",blackHoleMask(view.depthKeyOf?.(p.name))||(soft?spaceEdgeMask(view.depthKeyOf?.(p.name)):null));
      revealIcon(this,true,dustRevealOptions(p));
    });
}

/** The dust picture under (x, y), if any: { i, name, sx, sy, r, blend }. */
export function pickDustIcon(x, y) {
  let best = null, bestD = Infinity;
  for (const p of _iconShapes) {
    const point = picturePoint(p);
    const d = (point.x - x) ** 2 + (point.y - y) ** 2;
    const radius = p.r * (_iconGrowth.get(p.i) || 1);
    if (d <= radius * radius && d < bestD) { bestD = d; best = p; }
  }
  return best;
}

/** Grow (k > 1) or restore (k = 1) dust picture i, as curated icons do on hover. */
export function setDustIconScale(layer, i, k) {
  const group = layer.selectAll("g.dust-picture").filter(p => p.i === i);
  if (k > 1) group.raise();
  animateIconGrowth(group,k,(node,growth)=>{
    const p=node.__data__,g=d3sel(node);
    if(growth>1)_iconGrowth.set(i,growth);else _iconGrowth.delete(i);
    const point=picturePoint(p,growth);
    g.attr('transform',`translate(${point.x-p.sx},${point.y-p.sy})`);
    g.select('.dn-icon').style('transform',growth===1?null:`scale(${growth})`);
  },_view.reducedMotion);

}

/** The dust pictures drawn last frame: [{ i, name, sx, sy, r, blend }]. */
export function dustIcons() { return _iconShapes; }

/** The dots drawn last frame: [{ i, sx, sy }] (the map casts their shadows). */
export function dustDots() { return _kept; }

/** Map of name → [logR, logM] for one dust source (e.g. "element"). */
const _bySource = new Map();
export function dustPositions(sourceId) {
  if (!_data) return null;
  if (_bySource.has(sourceId)) return _bySource.get(sourceId);
  const idx = _data.sources.findIndex((s) => s.id === sourceId);
  const map = new Map();
  if (idx >= 0) {
    for (let i = 0; i < _data.src.length; i++)
      if (_data.src[i] === idx) map.set(_data.names[i], [_data.r[i], _data.m[i]]);
  }
  _bySource.set(sourceId, map);
  return map;
}

/** Nearest drawn dust dot within `radius` px of (x, y), or null. */
export function pickDust(x, y, radius = 6) {
  if (!_data || !_kept.length) return null;
  ({x,y} = unprojectPlane(x,y,_view.cw,_view.ch,_view.parallax ? PARALLAX.dust : 0));
  const G = DUST_GAP;
  const reach = Math.ceil(radius / G);
  const cx = Math.floor(x / G), cy = Math.floor(y / G);
  let best = null, bestD = radius * radius;
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      const cell = _keptGrid.get((cx + dx) * 65536 + (cy + dy));
      if (!cell) continue;
      for (const j of cell) {
        const q = _kept[j];
        const d = (q.sx - x) ** 2 + (q.sy - y) ** 2;
        if (d <= bestD) { bestD = d; best = q; }
      }
    }
  }
  if (!best) return null;
  const src = _data.sources[_data.src[best.i]];
  return {
    i: best.i,
    name: _data.names[best.i],
    source: src.label,
    cat: src.cat,
    logR: _data.r[best.i], logM: _data.m[best.i],
    sx: planePoint(best.sx,best.sy,_view.cw,_view.ch,_view.parallax ? PARALLAX.dust : 0).x,
    sy: planePoint(best.sx,best.sy,_view.cw,_view.ch,_view.parallax ? PARALLAX.dust : 0).y,
  };
}

/** Where dust dot i is drawn now (chart px, its depth plane included), or null. */
export function dustPoint(i) {
  const icon = _iconShapes.find(p => p.i === i);
  if (icon) return picturePoint(icon);
  const q = _kept.find(q => q.i === i);
  return q ? planePoint(q.sx, q.sy, _view.cw, _view.ch, _view.parallax ? PARALLAX.dust : 0) : null;
}

/** The named dust under (x, y): a picture, or a dot showing its name, within
 *  `radius` px (a finger's reach); { i, name, logR, logM } or null. */
export function pickNamedDust(x, y, radius = 22) {
  if (!_data) return null;
  let best = null, bestD = radius * radius;
  const consider = (i, pt) => { const d = (pt.x - x) ** 2 + (pt.y - y) ** 2; if (d <= bestD) { bestD = d; best = i; } };
  for (const p of _iconShapes) consider(p.i, picturePoint(p));
  for (const q of _kept) if (_labelled.has(q.i)) consider(q.i, planePoint(q.sx, q.sy, _view.cw, _view.ch, _view.parallax ? PARALLAX.dust : 0));
  return best == null ? null : { i: best, name: _data.fame.get(best)?.label || _data.names[best], logR: _data.r[best], logM: _data.m[best] };
}

/** Every dust dot of one category as [logR, logM] pairs (e.g. all the known
 *  black holes, for the narration), or null before the dust has loaded. */
const _byCat = new Map();
export function dustOfCat(cat) {
  if (!_data) return null;
  if (_byCat.has(cat)) return _byCat.get(cat);
  const out = [];
  for (let i = 0; i < _data.src.length; i++)
    if (_data.sources[_data.src[i]].cat === cat) out.push([_data.r[i], _data.m[i]]);
  _byCat.set(cat, out);
  return out;
}

/** Dots of the given catalogue sources (ids from dust.json's sources), as
 *  [r, m, sourceId]. */
export function dustOfSrc(ids) {
  if (!_data) return null;
  const want = new Set(ids), out = [];
  for (let i = 0; i < _data.src.length; i++) {
    const id = _data.sources[_data.src[i]].id;
    if (want.has(id)) out.push([_data.r[i], _data.m[i], id]);
  }
  return out;
}

/** A catalogue dot by its shown name, where the map draws it: { r, m } or null. */
export function dustByName(name) {
  if (!_data) return null;
  let i = _data.names.indexOf(name);
  // a named dot also answers to its label (the Bullet Cluster is "RXCJ0658.5-5556")
  if (i < 0) for (const [j, f] of _data.fame) if (f.label === name) { i = j; break; }
  return i < 0 ? null : { r: _data.r[i], m: _data.m[i] };
}

/** Raw positions { r, m } (log radius, log mass) once loaded, else null. */
export function dustArrays() {
  return _data ? { r: _data.r, m: _data.m } : null;
}
