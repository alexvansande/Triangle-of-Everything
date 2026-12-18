// =============================================================
// The element circles (video 6, Tiny Worlds part 2; the author, 2026-11-30): every element drawn as one
// circle in its energy colour (src/narration-elements.json, from video/plans/binding-energy/elements-json.mjs:
// blue and green fuse, grey iron, browns and dark reds split, the radioactive ones glowing red to magenta),
// so the atoms don't read as the chart's moving dots. On the chart ("chart", "rows") each is its atom, the orbital
// cloud of public/hopf/atom-cloud.js at the size of the chart's pictures; on a table, where the talk is about the
// colours, the clouds fade into the plain coloured circles (the author, 2026-12-08: "when we start talking about
// the color of the circles, we fade them and just show the dots to simplify it"). A cue's `elements` sets where they are:
//   "chart"  on the chart at their own size and mass, following the camera
//   "rows"   the same, with each period's sawtooth line drawn through them
//   "long"   the 32-column long table (lanthanides and actinides inline), upside down: hydrogen at the
//            bottom right, as the chart has it (a staggered morph, light elements first)
//   "table"  the classroom table: the long one turns 180°, then the f-block slides out to its two rows
//   false    fade out
// `elementsDur` overrides the move's seconds. Element highlights, as hl entries:
//   { el: ["H", "He"] | "radioactive", label?, labelAt?: "Fe", dim?: true, ring?: false,
//     arrows?: [["He", "Fe"], …] } — rings round those circles wherever they are (chart or table),
//   the rest dimmed with dim, curved arrows between circles, the label over labelAt (default the last).
// =============================================================
import ELS from "./narration-elements.json" with { type: "json" };

const BY = new Map(ELS.map(e => [e.sym, e]));
const RADIO = ELS.filter(e => e.glow > 0).map(e => e.sym);
const DUR = { off: 0.7, chart: 2.6, rows: 1.0, long: 3.2, table: 2.8 };
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const cl = (t) => Math.max(0, Math.min(1, t));
const lerp = (a, b, t) => a + (b - a) * t;

// the atom clouds: loaded once, a small cloud per element built when first drawn
let CLOUDS = null, cloudsAsked = false;
const cloudOf = new Map();
const cloudsOff = () => new URLSearchParams(location.search).get("atomclouds") === "0";
function loadClouds() {
  if (cloudsAsked) return;
  cloudsAsked = true;
  if (cloudsOff()) return;
  import(/* @vite-ignore */ `${import.meta.env.BASE_URL}hopf/atom-cloud.js`).then(m => { CLOUDS = m; }, err => { cloudsAsked = "failed"; console.warn("Atom clouds unavailable, keeping the circles:", err.message); });
}
/** Still to load before a render may capture frames. */
export const elementCloudsPending = () => (cloudsAsked === true && !CLOUDS && !cloudsOff() ? 1 : 0);

export function makeElements({ cues, d3, sx, sy, size, root, defs, layer }) {
  const steps = cues.filter(c => c.elements !== undefined).map(c => {
    const s = c.elements === false ? "off" : c.elements;
    return { t: c.time + (c.elementsDelay || 0), s, dur: c.elementsDur ?? DUR[s] };
  });
  const objNames = ELS.filter(e => e.obj).map(e => e.name);
  let canvas = null;
  if (steps.length && layer) {
    loadClouds();
    canvas = document.createElement("canvas");
    canvas.className = "narr-el-clouds";
    canvas.style.cssText = "position:absolute; inset:0; width:100%; height:100%; pointer-events:none;";
    layer.insertBefore(canvas, layer.querySelector("#narr-svg"));
  }
  // the chart's pictures' size on screen, so an atom is as big as its neighbours' icons
  const iconSize = (G) => {
    const ws = [...document.querySelectorAll("#chart image.obj-icon")].map(i => i.getBoundingClientRect().width).filter(w => w > 4).sort((a, b) => a - b);
    return ws.length ? ws[ws.length >> 1] : G.RC * 2.6;
  };
  if (steps.length) {
    const g = defs.append("radialGradient").attr("id", "narr-el-glow");
    [[0, "#e8ff7a", 1], [45, "#c8ff4a", 0.7], [100, "#c8ff4a", 0]].forEach(([o, c, a]) =>
      g.append("stop").attr("offset", o + "%").attr("stop-color", c).attr("stop-opacity", a));
  }
  /** The state now: { from, to, p } (p: 0..1 through the move into `to`). */
  function state(t) {
    let i = -1;
    while (i + 1 < steps.length && steps[i + 1].t <= t) i++;
    if (i < 0) return { from: "off", to: "off", p: 1 };
    const k = steps[i];
    return { from: i ? steps[i - 1].s : "off", to: k.s, p: cl((t - k.t) / Math.max(0.01, k.dur)) };
  }
  const on = (t) => { const s = state(t); return !(s.to === "off" && s.p >= 1) && !(s.from === "off" && s.to === "off"); };

  function geo() {
    const { w: W, h: H } = size();
    const CX = W / 2, CY = H * 0.46;
    const LC = W * 0.96 / 32, S = W * 0.96 / 18;
    // (on the horizontal frame the circles on the chart are half the size: twice as wide a frame made them a clump,
    // the author, 2026-12-18, "make them half as big")
    return { W, H, CX, CY, LC, S, RC: Math.max(7, W * 0.021) * (layer?.classList.contains("narr-wide") ? 0.5 : 1) };
  }
  // each layout's place for an element: [x, y, radius]
  function at(e, s, G) {
    if (s === "chart" || s === "rows" || s === "off") return [sx(e.r), sy(e.m), G.RC];
    const lx = (G.W - 32 * G.LC) / 2 + (31 - e.lcol) * G.LC + G.LC / 2, ly = G.CY + 3.5 * G.LC - (e.period - 1) * G.LC - G.LC / 2;
    if (s === "long") return [lx, ly, G.LC / 2 - 1];
    if (s === "flipped") return [2 * G.CX - lx, 2 * G.CY - ly, G.LC / 2 - 1];
    const sw = 18 * G.S, sh = 9.6 * G.S;
    return [(G.W - sw) / 2 + e.scol * G.S + G.S / 2, G.CY - sh / 2 + e.srow * G.S + G.S / 2, G.S / 2 - 2];
  }
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const tableness = (s) => s === "long" || s === "table" ? 1 : 0;
  /** Where every element is at t: Map sym → { x, y, r, a } (a: opacity). */
  function layout(t, G) {
    const S = state(t), out = new Map();
    for (const e of ELS) {
      let q, a = 1;
      const A = at(e, S.from, G), B = at(e, S.to, G);
      if (S.to === "off") { q = A; a = 1 - ease(S.p); }
      else if (S.from === "off") { q = B; a = ease(S.p); }
      else if (S.from === "long" && S.to === "table") {
        // turn the long table over, then slide the f-block out to its rows
        if (S.p < 0.5) {
          const ang = Math.PI * ease(S.p / 0.5), dx = A[0] - G.CX, dy = A[1] - G.CY;
          q = [G.CX + dx * Math.cos(ang) - dy * Math.sin(ang), G.CY + dx * Math.sin(ang) + dy * Math.cos(ang), A[2]];
        } else q = mix(at(e, "flipped", G), B, ease((S.p - 0.5) / 0.5));
      } else {
        // light elements lead, heavy ones follow
        const d = (e.z - 1) / 117 * 0.3;
        q = mix(A, B, ease(cl((S.p - d) / 0.7)));
      }
      out.set(e.sym, { x: q[0], y: q[1], r: q[2], a });
    }
    // the backdrop behind a table, and the period lines (on "rows" and through the long table)
    const back = lerp(tableness(S.from), tableness(S.to), ease(S.p));
    const lineOf = (s) => s === "rows" || s === "long" ? 1 : 0;
    let lines = S.to === "table" && S.from === "long" ? 1 - cl(S.p * 2.2) : lerp(lineOf(S.from), lineOf(S.to), ease(S.p));
    if (S.to === "off") lines *= 1 - ease(S.p);
    return { pos: out, back: S.to === "off" ? back * (1 - ease(S.p)) : back, lines };
  }

  let last = null;   // this frame's layout, for the element highlights
  function draw(t) {
    root.selectAll("*").remove();
    last = null;
    const ctx = canvas?.getContext("2d");
    if (ctx) { const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } else ctx.clearRect(0, 0, w, h); }
    if (!steps.length || !on(t)) return;
    const G = geo(), L = layout(t, G);
    last = L;
    // clouds on the chart only where an atom is big enough on screen to show its orbitals; dots otherwise, and circles
    // on a table (L.back: how far onto a table we are). The author, 2026-12-08: "Small as they are every atom looks like
    // a ball we don't see the orbitals … too crowded so we should switch atoms off anyway and use dots here"
    const icon = CLOUDS && ctx ? iconSize(G) : 0, big = Math.max(0, Math.min(1, (icon - 64) / 26));
    const cloudy = (1 - L.back) * big, flat = 1 - cloudy;
    if (cloudy > 0.001) {
      const dpr = canvas.width / Math.max(1, canvas.clientWidth), box = icon * 2.1;   // (the cloud fills about half its box)
      for (const e of [...ELS].reverse()) {
        const q = L.pos.get(e.sym), a = q.a * cloudy * (dimmed.has(e.sym) ? 0.22 : 1);
        if (a <= 0.004 || q.x < -box || q.y < -box || q.x > G.W + box || q.y > G.H + box) continue;
        let c = cloudOf.get(e.z);
        if (!c) cloudOf.set(e.z, c = CLOUDS.atomCloud(e.z, { points: 3600, fibres: 7 }));
        // each turned its own way, slowly (the same in every render worker)
        CLOUDS.drawAtomCloud(ctx, c, (q.x - box / 2) * dpr, (q.y - box / 2) * dpr, box * dpr, box * dpr, { yaw: e.z * 2.399 + 0.12 * t, pitch: 0.32 + 0.25 * Math.sin(e.z * 1.7), alpha: a, back: 0.8 });
      }
    }
    if (L.back > 0.001) root.append("rect").attr("width", G.W).attr("height", G.H).attr("fill", "#06061a").attr("opacity", 0.86 * L.back);
    if (L.lines > 0.001) for (let p = 1; p <= 7; p++) {
      const row = ELS.filter(e => e.period === p).sort((a, b) => a.lcol - b.lcol);
      if (row.length < 2) continue;
      root.append("path").attr("d", "M" + row.map(e => { const q = L.pos.get(e.sym); return q.x.toFixed(1) + "," + q.y.toFixed(1); }).join("L"))
        .attr("fill", "none").attr("stroke", "#a2fff0").attr("stroke-width", 1.4).attr("stroke-linejoin", "round")
        .attr("opacity", 0.45 * L.lines * L.pos.get(row[0].sym).a);
    }
    for (const e of [...ELS].reverse()) {
      const q = L.pos.get(e.sym);
      if (q.a <= 0.001 || q.x < -40 || q.y < -40 || q.x > G.W + 40 || q.y > G.H + 40) continue;
      if (flat <= 0.001) continue;
      const g = root.append("g").attr("opacity", q.a * flat * (dimmed.has(e.sym) ? 0.22 : 1));
      if (e.glow > 0) g.append("circle").attr("cx", q.x).attr("cy", q.y).attr("r", q.r * (1.15 + 1.1 * e.glow))
        .attr("fill", "url(#narr-el-glow)").attr("opacity", e.glow);
      g.append("circle").attr("cx", q.x).attr("cy", q.y).attr("r", q.r).attr("fill", e.c)
        .attr("stroke", "#06061a").attr("stroke-width", 1);
      if (q.r >= 6.5) g.append("text").attr("x", q.x).attr("y", q.y + q.r * 0.34).attr("text-anchor", "middle")
        .style("stroke", "none").style("paint-order", "normal").style("font-family", "Inter, system-ui, sans-serif").style("font-weight", 700).style("font-size", (q.r * 0.9).toFixed(1) + "px").attr("fill", e.ink).text(e.sym);
    }
  }
  // dimmed by the element highlight on screen (set by the hl pass before the next draw)
  let dimmed = new Set();
  const symsOf = (el) => el === "radioactive" ? RADIO : [].concat(el);
  /** Element highlights for this frame: dims are read by the next draw (one frame late is invisible). */
  function setDim(live) {
    dimmed = new Set();
    for (const h of live) if (h.el && h.dim) {
      const keep = new Set(symsOf(h.el));
      for (const e of ELS) if (!keep.has(e.sym)) dimmed.add(e.sym);
    }
  }
  function drawHl(el, h, age) {
    if (!last) return;
    const syms = symsOf(h.el), P = (s) => last.pos.get(s);
    if (h.ring !== false) for (const [i, s] of syms.entries()) {
      const q = P(s);
      if (!q) continue;
      el.append("circle").attr("cx", q.x).attr("cy", q.y).attr("r", q.r + 2.5).attr("fill", "none")
        .attr("stroke", "#fff").attr("stroke-width", 1.6).attr("opacity", cl((age - i * 0.012) / 0.4));
    }
    for (const [i, [a, b]] of (h.arrows || []).entries()) {
      const p = P(a), q = P(b), u = cl((age - 0.3 - i * 1.1) / 0.9);
      if (!p || !q || u <= 0) continue;
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
      const cx = mx - dy * 0.25, cy = my + dx * 0.25;   // a gentle bow
      const x1 = p.x + dx / len * (p.r + 3), y1 = p.y + dy / len * (p.r + 3);
      const ang = Math.atan2(q.y - cy, q.x - cx), x2 = q.x - Math.cos(ang) * (q.r + 5), y2 = q.y - Math.sin(ang) * (q.r + 5);
      const path = el.append("path").attr("d", `M${x1},${y1}Q${cx},${cy} ${x2},${y2}`).attr("fill", "none")
        .attr("stroke", "#ffe9a3").attr("stroke-width", 2.4).attr("stroke-linecap", "round");
      const L = path.node().getTotalLength();
      path.attr("stroke-dasharray", `${L * u} ${L}`);
      if (u > 0.92) {
        const hd = 8;
        el.append("path").attr("d", `M${x2},${y2}L${x2 - hd * Math.cos(ang - 0.45)},${y2 - hd * Math.sin(ang - 0.45)}M${x2},${y2}L${x2 - hd * Math.cos(ang + 0.45)},${y2 - hd * Math.sin(ang + 0.45)}`)
          .attr("stroke", "#ffe9a3").attr("stroke-width", 2.4).attr("stroke-linecap", "round").attr("fill", "none");
      }
    }
    if (h.label) {
      let q = P(h.labelAt || syms[syms.length - 1]);
      if (!q) return;
      const { w: W } = size();
      const below = h.place === "below";
      // a group's name on a table goes over the table's top, in the middle, clear of its circles
      if (h.dim && last.back > 0.5) {
        let top = Infinity;
        for (const p of last.pos.values()) top = Math.min(top, p.y - p.r);
        q = { x: W / 2, y: top - 8, r: 0 };
      }
      el.append("text").attr("class", "narr-tag").attr("text-anchor", "middle")
        .attr("x", Math.max(70, Math.min(W - 70, q.x))).attr("y", below ? q.y + q.r + 20 : q.y - q.r - 10)
        .attr("fill", h.color || "#ffe9a3").attr("opacity", cl(age / 0.5)).text(h.label.toUpperCase());
    }
  }
  return { draw, drawHl, setDim, on, objNames, pos: (s) => last?.pos.get(s) };
}
