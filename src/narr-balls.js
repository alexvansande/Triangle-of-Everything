// =============================================================
// The thermometer's little balls (short-10-thermometer, the scene's `bare: { balls: true }`)
// =============================================================
// The author, 2026-12-09: "we can do almost everything with just little balls … they are solid as a block of ice …
// they swoosh around, and then they go up … this is not animated, this is all simulated."
//
// A box of water at the temperature the thermometer reads at mid-frame, simulated, not drawn by hand:
//   * the molecules are a 2-D Lennard-Jones fluid with gravity and a thermostat. Cold, the block keeps its lattice;
//     in the liquid range it slumps into a puddle that sloshes; past boiling it fills the box as a gas;
//   * hotter, each thing comes apart at its own temperature (the thresholds are spread over the real ranges):
//     molecules into atoms (3,000 to 5,500 K), atoms into nuclei and electrons (hydrogen by 20,000 K, oxygen's
//     eight electrons one by one up to 3 million K), oxygen nuclei into protons and neutrons (5 to 12 billion K),
//     protons and neutrons into quarks (about 2 trillion K);
//   * everything glows: photons leave the balls as short wave packets, their wavelength and colour those of the
//     thermometer's reading; past 3 billion K two photons that meet make an electron and a positron, and a
//     positron that meets an electron becomes two photons again.
// The state is stepped from the last frame's; a jump in time (a seek, a still) builds the box anew for that
// temperature and lets it settle, so a frame depends on the time it shows and a few seconds before it.

const N_MOL = 60, SIG = 0.055;           // molecules; a molecule's size, in box widths
const TAU_PER_S = 6, DT = 0.008;         // Lennard-Jones time units per second of video; the step
const G0 = 0.22;                         // gravity, in LJ units
const lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
const rng32 = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const logU = (u, a, b) => a * (b / a) ** u;

// what the thermostat aims at, and how much gravity is left, at k kelvin
const phase = (k) => k < 273.15 ? { T: lerp(0.03, 0.16, k / 273.15), g: G0, slosh: 0 }
  : k < 373.15 ? { T: lerp(0.47, 0.52, (k - 273.15) / 100), g: G0, slosh: 1 }
  : { T: lerp(0.6, 1.4, (k - 373.15) / 60), g: lerp(G0, 0.01, (k - 373.15) / 80), slosh: 0 };

export function createBalls() {
  let S = null, lastT = null, lastK = null;

  function init(k, aspect) {
    const rnd = rng32(7), Lx = 1 / SIG, Ly = aspect / SIG;
    S = { rnd, Lx, Ly, P: [], ph: [], clock: 0, emit: 0, pair: 0, flashes: [] };
    // the block of ice: a hexagonal lattice, ten wide, sitting on the floor
    const a = 1.12, cols = 10;
    for (let i = 0; i < N_MOL; i++) { const row = Math.floor(i / cols), col = i % cols;
      const p = { kind: "mol", x: Lx / 2 + (col - (cols - 1) / 2 + (row % 2) * 0.5) * a, y: 0.6 + row * a * 0.866, vx: 0, vy: 0, a: rnd() * 6.283, w: (rnd() - 0.5) * 2,
        tSplit: logU(rnd(), 3000, 5500), tH: [logU(rnd(), 7000, 2e4), logU(rnd(), 7000, 2e4)], tO: Array.from({ length: 8 }, (_, j) => logU((j + rnd()) / 8, 9000, 3e6)),
        tNuc: logU(rnd(), 5e9, 1.2e10), tQ: logU(rnd(), 1.5e12, 2.5e12) };
      if (k > 373.15) { p.x = 0.6 + rnd() * (Lx - 1.2); p.y = 0.6 + rnd() * (Ly - 1.2); }
      const th = rnd() * 6.283, v = Math.sqrt(2 * phase(k).T); p.vx = v * Math.cos(th); p.vy = v * Math.sin(th);
      S.P.push(p); }
    transform(k, true);
    const warm = k > 373.15 ? 2 : 30;
    for (let i = 0, n = Math.round(warm / DT); i < n; i++) step1(k);
  }

  // things come apart, each at its own temperature
  const free = (p, kind, sp, extra = {}) => { const th = S.rnd() * 6.283; return { kind, x: p.x, y: p.y, vx: sp * Math.cos(th), vy: sp * Math.sin(th), ...extra }; };
  function transform(k, scatter) {
    const out = []; let changed = false;
    for (const p of S.P) {
      if (p.kind === "mol" && k > p.tSplit) { changed = true;
        out.push(free(p, "O", 1.6, { e: 8, tO: p.tO, tNuc: p.tNuc, tQ: p.tQ }), free(p, "H", 2.4, { e: 1, tH: p.tH[0], tQ: p.tQ * 0.97 }), free(p, "H", 2.4, { e: 1, tH: p.tH[1], tQ: p.tQ * 1.03 })); continue; }
      if (p.kind === "H" && p.e && k > p.tH) { changed = true; p.e = 0; p.kind = "p"; out.push(p, free(p, "e", 4.5)); continue; }
      if (p.kind === "O") { while (p.e > 0 && k > p.tO[8 - p.e]) { p.e--; changed = true; out.push(free(p, "e", 4.5)); }
        if (k > p.tNuc) { changed = true; for (let i = 0; i < 16; i++) out.push(free(p, i % 2 ? "n" : "p", 2.6, { tQ: p.tQ * (0.9 + 0.2 * S.rnd()) })); continue; } }
      if ((p.kind === "p" || p.kind === "n") && k > p.tQ) { changed = true; const ud = p.kind === "p" ? "uud" : "udd"; for (const q of ud) out.push(free(p, q, 3.4)); continue; }
      out.push(p);
    }
    S.P = out;
    if (scatter && changed) for (const p of S.P) if (p.kind !== "mol") { p.x = 0.4 + S.rnd() * (S.Lx - 0.8); p.y = 0.4 + S.rnd() * (S.Ly - 0.8); }
  }

  function step1(k) {
    const { P, Lx, Ly } = S, ph = phase(k), mols = P.filter(p => p.kind === "mol"), n = mols.length;
    S.clock += DT;
    // Lennard-Jones between the molecules (cut at 2.5), gravity, the sea's slow rocking
    const ax = ph.slosh * 0.1 * Math.sin(S.clock * 0.45);
    for (const p of mols) { p.fx = ax; p.fy = -ph.g; }
    for (let i = 0; i < n; i++) { const a = mols[i]; for (let j = i + 1; j < n; j++) { const b = mols[j], dx = a.x - b.x, dy = a.y - b.y, r2 = dx * dx + dy * dy;
      if (r2 > 6.25) continue; const s2 = 1 / Math.max(r2, 0.64), s6 = s2 * s2 * s2, f = 24 * s6 * (2 * s6 - 1) * s2;
      a.fx += f * dx; a.fy += f * dy; b.fx -= f * dx; b.fy -= f * dy; } }
    let ke = 0;
    for (const p of mols) { p.vx += p.fx * DT; p.vy += p.fy * DT; ke += p.vx * p.vx + p.vy * p.vy; }
    if (n) { const T = ke / (2 * n), lam = Math.sqrt(1 + DT / 0.15 * (ph.T / Math.max(T, 1e-6) - 1)); for (const p of mols) { p.vx *= lam; p.vy *= lam; } }
    for (const p of P) {
      if (p.kind !== "mol" && S.rnd() < 0.01) { const c = Math.cos(0.5), s = Math.sin(S.rnd() < 0.5 ? 0.5 : -0.5), vx = p.vx; p.vx = vx * c - p.vy * s; p.vy = vx * s + p.vy * c; }   // a knock from a neighbour
      p.x += p.vx * DT; p.y += p.vy * DT; if (p.a != null) p.a += p.w * DT * Math.min(3, 0.4 + ph.T * 2);
      const pad = p.kind === "mol" ? 0.5 : 0.15;
      if (p.x < pad) { p.x = pad; p.vx = Math.abs(p.vx); } else if (p.x > Lx - pad) { p.x = Lx - pad; p.vx = -Math.abs(p.vx); }
      if (p.y < pad) { p.y = pad; p.vy = Math.abs(p.vy); } else if (p.y > Ly - pad) { p.y = Ly - pad; p.vy = -Math.abs(p.vy); }
    }
    // the glow: a photon leaves a ball now and then
    const hot = k > 3e9, rate = (hot ? 12 : lerp(4, 8, Math.log10(k / 250) / 2)) / TAU_PER_S;
    S.emit += rate * DT;
    while (S.emit > 1 && P.length) { S.emit--; const p = P[Math.floor(S.rnd() * P.length)], th = S.rnd() * 6.283;
      S.ph.push({ x: p.x, y: p.y, dx: Math.cos(th), dy: Math.sin(th), age: 0, life: hot ? 4 + 5 * S.rnd() : 12, in: hot }); }
    for (const f of S.ph) { f.age += DT; f.x += f.dx * 5.5 * DT; f.y += f.dy * 5.5 * DT;
      if (f.in) { if (f.x < 0.3 || f.x > Lx - 0.3) f.dx = -f.dx; if (f.y < 0.3 || f.y > Ly - 0.3) f.dy = -f.dy; } }
    S.ph = S.ph.filter(f => f.age < f.life);
    // light makes matter: two photons that meet become an electron and a positron; a positron that meets an electron
    // becomes two photons
    if (hot) { const want = lerp(0, 26, Math.log10(k / 3e9) / 0.5), pos = P.filter(p => p.kind === "e+");
      if (pos.length < want) for (let i = 0; i < S.ph.length && pos.length < want; i++) { const a = S.ph[i]; if (a.age < 0.5) continue;
        for (let j = i + 1; j < S.ph.length; j++) { const b = S.ph[j], dx = a.x - b.x, dy = a.y - b.y; if (b.age < 0.5 || dx * dx + dy * dy > 0.5) continue;
          const th = S.rnd() * 6.283, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, c = Math.cos(th) * 4.5, s = Math.sin(th) * 4.5;
          P.push({ kind: "e", x, y, vx: c, vy: s, born: S.clock }, { kind: "e+", x, y, vx: -c, vy: -s, born: S.clock });
          S.flashes.push({ x, y, at: S.clock, col: "#ffffff" }); a.age = b.age = 1e9; pos.push(0); break; } }
      else if (pos.length > want + 2 || S.rnd() < 0.002 * pos.length) { const q = P.find(p => p.kind === "e+" && S.clock - p.born > 1.5), e = q && P.find(p => p.kind === "e" && (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < 4);
        if (q && e) { const th = S.rnd() * 6.283; q.kind = e.kind = "gone";
          S.ph.push({ x: q.x, y: q.y, dx: Math.cos(th), dy: Math.sin(th), age: 0, life: 5, in: true }, { x: q.x, y: q.y, dx: -Math.cos(th), dy: -Math.sin(th), age: 0, life: 5, in: true });
          S.flashes.push({ x: q.x, y: q.y, at: S.clock, col: "#7dffb0" }); S.P = P.filter(p => p.kind !== "gone"); } }
      S.flashes = S.flashes.filter(f => S.clock - f.at < 1.2); }
    else if (P.some(p => p.kind === "e+")) S.P = P.filter(p => p.kind !== "e+" && p.born == null);
  }

  // one frame: the box x0…x1, y0…y1 (px) at video time t, k kelvin; `lamPx` and `col` are the glow's wave on screen
  function draw(g, t, k, box, glow) {
    const W = box.x1 - box.x0, H = box.y1 - box.y0, aspect = H / W;
    const dt = lastT == null ? null : t - lastT;
    if (!S || dt == null || dt < -0.12 || dt > 0.6 || Math.abs(Math.log10(k / lastK)) > 0.5) init(k, aspect);
    else if (dt > 0) { const n = Math.round(dt * TAU_PER_S / DT); for (let i = 0; i < n; i++) { if (i % 8 === 0) transform(lastK * (k / lastK) ** (i / n)); step1(lastK * (k / lastK) ** (i / n)); } transform(k); }
    lastT = t; lastK = k;
    const u = W / S.Lx, X = (x) => box.x0 + x * u, Y = (y) => box.y1 - y * u, f1 = (v) => v.toFixed(1);
    const disc = (x, y, r) => `M${f1(X(x) - r)},${f1(Y(y))}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0`;
    const paths = {}, add = (key, d) => { paths[key] = (paths[key] || "") + d; };
    const R = u * 0.5;
    for (const p of S.P) {
      if (p.kind === "mol") { add("molH", disc(p.x + 0.46 * Math.cos(p.a + 0.91), p.y + 0.46 * Math.sin(p.a + 0.91), R * 0.42) + disc(p.x + 0.46 * Math.cos(p.a - 0.91), p.y + 0.46 * Math.sin(p.a - 0.91), R * 0.42)); add("molO", disc(p.x, p.y, R * 0.8)); }
      else if (p.kind === "O") { if (p.e) add("cloudO", disc(p.x, p.y, R * (0.34 + 0.44 * p.e / 8))); add("nucO", disc(p.x, p.y, R * 0.3)); }
      else if (p.kind === "H") { add("cloudH", disc(p.x, p.y, R * 0.46)); add("p", disc(p.x, p.y, R * 0.2)); }
      else if (p.kind === "p" || p.kind === "n") add(p.kind, disc(p.x, p.y, R * 0.2));
      else if (p.kind === "e" || p.kind === "e+") add(p.kind, disc(p.x, p.y, R * 0.13));
      else add(p.kind, disc(p.x, p.y, R * 0.15));
    }
    const STYLE = { molH: ["#e9f3ff", 0.95], molO: ["#59b7f2", 0.95], cloudO: ["#ff8f7a", 0.5], cloudH: ["#e9f3ff", 0.5], nucO: ["#ff7a66", 1], p: ["#8be28f", 1], n: ["#c7cfd6", 1], e: ["#6fd0ff", 1], "e+": ["#ff7ad9", 1],
      u: ["#ffb347", 1], d: ["#ff7d4d", 1] };
    g.append("rect").attr("x", box.x0).attr("y", box.y0).attr("width", W).attr("height", H).attr("rx", 6).attr("fill", "#05070f").attr("opacity", 0.28);
    g.append("path").attr("d", `M${box.x0},${box.y0}V${box.y1 - 6}a6,6 0 0,0 6,6H${box.x1 - 6}a6,6 0 0,0 6,-6V${box.y0}`).attr("fill", "none").attr("stroke", "#cfd8ff").attr("stroke-width", 1.2).attr("opacity", 0.45);
    for (const key of ["cloudO", "cloudH", "molH", "molO", "nucO", "n", "p", "u", "d", "e", "e+"]) if (paths[key]) g.append("path").attr("d", paths[key]).attr("fill", STYLE[key][0]).attr("opacity", STYLE[key][1]);
    for (const f of S.flashes) { const a = (S.clock - f.at) / 1.2; g.append("circle").attr("cx", X(f.x)).attr("cy", Y(f.y)).attr("r", R * (0.3 + 1.6 * a)).attr("fill", "none").attr("stroke", f.col).attr("stroke-width", 1.5).attr("opacity", 0.9 * (1 - a)); }
    // photons: short wave packets
    const lam = glow.lamPx, amp = Math.min(lam * 0.32, 4.5), len = lam * 3.2;
    for (const f of S.ph) { if (f.age > f.life) continue; const fade = Math.min(1, f.age / 0.25) * Math.min(1, (f.life - f.age) / (f.in ? 0.6 : 5)), hx = X(f.x), hy = Y(f.y), dx = f.dx, dy = -f.dy;
      if (fade <= 0.02 || hx < box.x0 - 40 || hx > box.x1 + 40 || hy < box.y0 - 70 || hy > box.y1 + 20) continue;
      const back = Math.min(len, f.age * 5.5 * u); let d = "";
      for (let s = 0; s <= back; s += Math.max(0.8, lam / 10)) { const env = Math.sin(Math.PI * s / len), o = amp * env * Math.sin(2 * Math.PI * s / lam);
        d += `${d ? "L" : "M"}${f1(hx - dx * s - dy * o)},${f1(hy - dy * s + dx * o)}`; }
      if (d) g.append("path").attr("d", d).attr("fill", "none").attr("stroke", glow.col).attr("stroke-width", 1.7).attr("stroke-linecap", "round").attr("opacity", 0.9 * fade); }
    return S.P.reduce((c, p) => (c[p.kind] = (c[p.kind] || 0) + 1, c), {});
  }
  return { draw };
}
