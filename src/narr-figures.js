// The whole chart as a place with things standing on it, for "The universe as condensation" (the author, 2026-12-27: "Make
// stars 3d, make the images of galaxies and large things as flat things parallel to the chart, and make everything else (like
// humans and elephants) like a Doom figurine that always turns to the viewer … our real chart is rich of detail").
// Every object of the chart that has a picture, and the catalogue's own that do. The stars are the Star Forge's, live.
//   fig3:  { all | <group>: 0..1, size, tight, name, dur }   what stands there; size: how large; tight: how close they may
//          stand (1 = apart); name: 0..1 their names. Groups: see GROUP.
//   stars3.names (narr-gas.js): the chart's own stars that light up there, each from its moment on, with a ring going out from it
//   gone3: { groups: [..] | names: [..], keep: [..], over, dur, k }   they go, from that cue on, one after the other over `over` s, each
//          taking `dur` s: it blurs, swells a little and is not there; `k` how high the ring is that it leaves on the sheet
import * as THREE from "./vendor/three/three.module.min.js";
import { tracks } from "./narr-chart3d-theater.js";
import { STARS, createStarForge, discFraction } from "./star-forge.js";
import { ICON_BY_SLUG, iconUrlForSize } from "./assets.js";
import { STAR_BODY_FRAMES } from "./star-light.js";
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * clamp(u), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, RAD = Math.PI / 180;
const hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const slugify = (s) => s.toLowerCase().replace(/[()₂*]/g, "").trim().replace(/\s+/g, "-"), FORGE = new Map(STARS.map(s => [s.slug, s]));
// chart stars without a forge entry of their own: the nearest kind, with its own pattern
const LIKE = { "TRAPPIST-1": "proxima-cen", "LHS 2065": "proxima-cen", "VB 10": "proxima-cen", "T Tauri": "red-giant", "Alpha Centauri A": "sun", "Subgiant (Procyon A)": "vega", "Horizontal Branch": "vega", "ASAS J180057−2333.8": "red-giant", "AGB Star": "red-giant", "Mira Variable": "betelgeuse", "Red Supergiant": "betelgeuse", "Procyon B": "white-dwarf", "Massive WD": "sirius-b", "CSS 41177 A": "white-dwarf", "PSR J0030+0451": "neutron-star", "PSR J0437−4715": "neutron-star", "SGR 1806−20": "neutron-star", "PSR J0740+6620": "neutron-star", "HESS J1731−347": "neutron-star", "4U 1702−429": "neutron-star", "Wolf-Rayet": "wolf-rayet", "White Dwarf": "white-dwarf", "Sirius B": "sirius-b" };
export const forgeOf = (ob, slug) => FORGE.get(LIKE[ob.name] ?? slug) || null;
const FLAT = /Nebula|NGC|Barnard|Remnant|Nursery|Protostar|Proto-PN/;
export const isFlat = (ob) => ob.cat === "galaxy" || ob.cat === "largescale" || (ob.cat !== "star" || /Nursery|Protostar/.test(ob.name)) && FLAT.test(ob.name);
const LIGHT = /Ray|Ultraviolet|Visible|Infrared|Microwave|Radio|Submilli|21 cm/, DUST_CAT = { asteroid: "planet" };
const GROUP = (q) => q.cat === "blackhole" ? "bh" : q.name === "Sun" ? "sun" : q.name === "Earth" ? "earth" : q.name === "Moon" ? "earth" : LIGHT.test(q.name) && q.cat === "particle" ? "light" : q.cat === "particle" || q.cat === "composite" ? "particle" : q.cat === "atomic" ? (q.bio ? "life" : "element") : q.cat === "micro" || q.cat === "macro" ? "life" : q.cat === "planet" ? "planet" : q.cat === "star" ? "star" : q.cat === "remnant" ? "star" : "galaxy";
const BIO = /Glucose|ATP|Insulin|Hemoglobin|Antibody|Adenine|Guanine|Cytosine|Thymine|DNA|Ribosome/;
const FIRST = ["Sgr A*", "Ton 618", "Stellar BH", "Sun", "Earth", "Milky Way", "Human", "Blue Supergiant", "Red Dwarf", "Betelgeuse", "M87*", "Elephant", "Bacterium", "Jupiter", "Galaxy Cluster", "Hydrogen", "Proton", "Laniakea", "DNA", "Great Pyramid", "Red Blood Cell", "Moon", "White Dwarf", "PSR J0030+0451", "Crab Nebula", "Andromeda (M31)", "Whale", "Ant", "Carbon", "Iron", "COVID Virus", "Saturn", "Amoeba", "Mt. Everest", "Tardigrade", "Globular Cluster", "Stellar Nursery", "Visible Light", "FM Radio", "Pluto", "Mars", "Neptune", "Uranium"];

export function makeFigures(scene, cues, OBJECTS, fog) { const F = tracks(cues, "fig3"); if (!F.any) return null;
  const back = cues.find(c => c.back3)?.time ?? 1e9;   // (`back3: true`: from there on what had gone can be shown again, by a new fig3)
  const gone = cues.filter(c => c.gone3).sort((a, b) => a.time - b.time); const SB = cues.find(c => c.stars3?.names), birth = SB ? new Map(SB.stars3.names.map((n, i) => [n, SB.time + SB.stars3.list[i][2]])) : null; let L = null, forge = null; const TEX = new Map(), LIVE = new Map();
  const geo = new THREE.PlaneGeometry(1, 1), shadeTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(0.5, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; return t; })();
  const mat = (tex) => new THREE.ShaderMaterial({ uniforms: { uC: { value: tex }, uA: { value: 1 }, uB: { value: 0 }, uGain: { value: 1 }, uFog: fog }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `varying vec2 vU; varying vec3 vV; void main() { vU = uv; vec4 q = modelViewMatrix * vec4(position, 1.0); vV = q.xyz; gl_Position = projectionMatrix * q; }`,
    // going, it is read from ever smaller copies of itself, five taps round, so it blurs with no blocks showing
    fragmentShader: `varying vec2 vU; varying vec3 vV; uniform sampler2D uC; uniform float uA, uB, uGain, uFog; vec4 rd(vec2 u) { return texture2D(uC, u, uB * 4.5) * step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0); }
      void main() { vec2 u = (vU - 0.5) * (1.0 + 0.5 * uB) + 0.5; float e = 0.09 * uB; vec4 c = uB < 0.003 ? texture2D(uC, vU) : (rd(u) * 2.0 + rd(u + vec2(e, 0.0)) + rd(u - vec2(e, 0.0)) + rd(u + vec2(0.0, e)) + rd(u - vec2(0.0, e))) / 6.0;
        vec3 l = pow(c.rgb / max(c.a, 1e-3), vec3(2.2)); float d = length(vV) / uFog; gl_FragColor = vec4(l * c.a * uGain * exp(-d * d), c.a) * uA; }` });
  const mesh = (tex) => { const o = new THREE.Mesh(geo, mat(tex)); o.visible = false; o.frustumCulled = false; scene.add(o); return o; };
  const picture = (slug) => { let q = TEX.get(slug); if (!q) { const im = new Image(), tex = new THREE.Texture(im); tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8; q = { im, tex, ok: false }; im.onload = () => { tex.needsUpdate = true; q.ok = true; q.wide = im.naturalWidth / im.naturalHeight; }; im.src = iconUrlForSize(slug, 256, 1); TEX.set(slug, q); } return q; };
  function build(dust) { L = []; const seen = new Set();
    const put = (q) => { if (q.m > q.r + 28.13 + 0.6 || q.m < -37.45 - q.r - 0.6 || /Singularity|Heat Death|Hubble Sphere|Observable|Our Universe/.test(q.name) || q.name.endsWith("*") && q.cat === "particle") return; seen.add(q.slug); L.push(q); };
    for (const ob of OBJECTS) { const slug = ob.slug || slugify(ob.name), star = forgeOf(ob, slug); if (!star && !ICON_BY_SLUG[slug]) continue; put({ name: ob.name, slug, r: ob.logR, m: ob.logM, cat: ob.cat, star, flat: isFlat(ob), bio: BIO.test(ob.name), z: ob.z ?? 5 }); }
    // the catalogue's own that have a picture (Titanic, the Eiffel Tower, Pandora's Cluster …)
    if (dust) { const by = new Map(); dust.name.forEach((n, i) => { const s = slugify(n); if (!seen.has(s) && ICON_BY_SLUG[s] && !by.has(s)) by.set(s, i); });
      for (const [slug, i] of by) { const cat = dust.sources[dust.s[i]].cat; put({ name: dust.name[i], slug, r: dust.r[i], m: dust.m[i], cat: DUST_CAT[cat] || cat, star: FORGE.get(slug) || null, flat: cat === "galaxy" || cat === "largescale", z: 6 }); } }
    const rank = (q) => { const i = FIRST.indexOf(q.name); return i < 0 ? 50 + q.z : i; }; L.sort((a, b) => rank(a) - rank(b));
    // S: up to how large a spacing (powers of ten) it still finds room among those that come before it
    L.forEach((q, i) => { q.i = i; q.g = GROUP(q); q.S = 99; for (let j = 0; j < i; j++) { const p = L[j], d = Math.hypot(p.r - q.r, p.m - q.m); if (d < p.S && d < q.S) q.S = d; }
      q.end = []; for (const c of gone) { const G = c.gone3; if ((G.groups?.includes(q.g) || G.names?.includes(q.name)) && !G.keep?.includes(q.name)) { const k = G.names?.includes(q.name) && G.names.length > 1 ? G.names.indexOf(q.name) / (G.names.length - 1) : G.by === "mass" ? null : hash(i, 9); q.end.push({ t: c.time, k, over: G.over ?? 1, dur: G.dur ?? 1, h: G.k ?? 0.4 }); } }
      q.end = q.end.length ? { ...q.end[0], t: q.end[0].t + (q.end[0].k ?? 0.5) * q.end[0].over } : null; });
    L.forEach(q => { q.mesh = q.shade = null; }); }
  let NOW = [];
  return { birth, get list() { return L; },
    // a bright ring on the sheet, out from each that comes and from each that goes
    rings(ctx, t, proj, sitY, dist) { if (!L) return; const ring = (r, m, R1, a, rgb, w) => { ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 48; i++) { const an = i * Math.PI / 24, x = r + R1 * Math.cos(an), y = m + R1 * Math.sin(an), p = proj(x, sitY(x, y), -y); if (p[2] > 1) return; ctx[i ? "lineTo" : "moveTo"](p[0], p[1]); } ctx.stroke(); };
      for (const q of L) { const b = birth?.get(q.name), a0 = b == null ? -1 : t - b; if (a0 > 0 && a0 < 1.8) for (const lag of [0, 0.22]) { const a = a0 - lag; if (a > 0) ring(q.r, q.m, 0.17 * dist * (1 - Math.exp(-1.5 * a)), 0.85 * Math.exp(-2.2 * a) * clamp(a / 0.06), "255,240,205", 4 * Math.exp(-a) + 1); }
        if (!q.end || q.end.h < 0.3 || q.S * 1508 / dist < 12) continue; const a = t - q.end.t - 0.2 * q.end.dur; if (a > 0 && a < 2.2) ring(q.r, q.m, 0.12 * dist * (1 - Math.exp(-1.2 * a)), 0.8 * Math.exp(-1.9 * a) * clamp(a / 0.08), "215,228,255", 3.4 * Math.exp(-a) + 0.8); } }, pending: () => [...TEX.values()].filter(q => !q.ok && !q.im.complete).length,
    on: (t) => Math.max(...["all", "bh", "star", "planet", "life", "element", "galaxy", "sun", "earth", "particle", "light"].map(g => F.at(g, t)), birth ? clamp((t - SB.time) / 0.1) * (t < SB.time + 12 ? 1 : 0) : 0),
    // the rings they leave: worked out before the sheet is shaped
    waves(t, dist, dust, bumps) { if (!L) build(dust); const D = clamp(dist, 8, 150); let n = 0; for (const q of L) { const b0 = birth?.get(q.name), ab = b0 == null ? -1 : t - b0; if (ab > 0 && ab < 3.5) { const R2 = 0.2 * D * ab, w2 = 0.03 * D, A2 = 0.006 * D * Math.exp(-1.3 * ab) * clamp(ab / 0.15); bumps.wave((d) => { const u = (d - R2) / w2; return Math.abs(u) > 3 ? 0 : A2 * Math.cos(2.4 * u) * Math.exp(-u * u); }, q.r, q.m); } if (!q.end || q.S * 1508 / dist < 12) continue; const a = t - q.end.t - 0.25 * q.end.dur; if (a < 0 || a > 4.5 || q.end.h < 0.01) continue; if (n++ > 11 && q.end.h < 0.9) continue; const h = q.end.h, R1 = 0.17 * D * a * (h > 0.9 ? 1.25 : 1), w = 0.035 * D * (h > 0.9 ? 1.4 : 1), A = h * 0.009 * D * Math.exp(-a * (h > 0.9 ? 0.55 : 0.9)) * clamp(a / 0.2); bumps.wave((d) => { const u = (d - R1) / w; return Math.abs(u) > 3 ? 0 : A * Math.cos(2.4 * u) * Math.exp(-u * u); }, q.r, q.m); } },
    draw({ t, cam, dist, pitch, yaw, pp, sitY, proj, HH, skip, dust, gate = null }) { if (!L) build(dust); NOW = []; const every = F.at("all", t), size = F.at("size", t, 1), tight = F.at("tight", t, 0.62), U = pp / dist, base = clamp(2.3 * U, 24, 110) * size, kinds = {}, V = new THREE.Vector3(), up = pitch * 0.62 * RAD, ys = yaw * RAD;
      for (const q of L) { if (q.mesh) q.mesh.visible = q.shade.visible = false; const bt = birth?.get(q.name), born = bt != null && t >= bt && dist < 30 && t < SB.time + 8.6, pop = born ? ease((t - bt) / 0.45) * (1 + 0.6 * Math.exp(-3 * (t - bt))) : 1; let A = Math.max(kinds[q.g] ??= F.at(q.g, t), every, born ? clamp((t - bt) / 0.12) : 0); if (gate != null) A *= clamp((q.m - 3 * q.r - 0.622 - gate) / 0.4);   // (not before the universe is down to its density)
        if (A < 0.01 || skip.has(q.name.toLowerCase())) continue;
        const big = q.flat ? 1.5 : q.star ? 1 : q.g === "bh" ? 1.3 : q.g === "light" ? 0.6 : 1, s = base * big * Math.max(0.05, pop); if (!born) A *= clamp((q.S * U - tight * base) / (0.2 * tight * base)); if (A < 0.01) continue;
        const b = q.end && t < back ? clamp((t - q.end.t) / q.end.dur) : 0; if (b >= 1) continue; const p = proj(q.r, 0, -q.m); if (p[2] > 1 || p[2] < -1 || p[0] < -120 || p[0] > 840 || p[1] < -120 || p[1] > HH + 120) continue;
        const w = s / U, y0 = sitY(q.r, q.m), zv = -V.set(q.r, y0, -q.m).applyMatrix4(cam.matrixWorldInverse).z; NOW.push({ q, A: A * (1 - ease(b * 1.05)), b: ease(b), w, y0, zv, px: s * dist / zv }); }
      NOW.sort((a, b) => b.zv - a.zv); let n = 0;
      for (const e of NOW) { const { q, w } = e; if (!q.mesh) { q.mesh = mesh(null); q.shade = mesh(shadeTex); } let k = 1, tex, asp = 1;
        if (q.star) { let v = LIVE.get(q.i); if (!v) { const c = document.createElement("canvas"); c.width = c.height = 256; const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.NoColorSpace; T.premultiplyAlpha = true; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; v = { c, T }; LIVE.set(q.i, v); }
          forge ||= createStarForge(); const N = e.px > 70 ? 512 : e.px > 34 ? 256 : 128; if (forge.render(q.star, t, N, { target: v.c, alpha: true, view: [-ys + 0.012 * (q.r - cam.position.x), pitch * RAD * 0.5], seed: LIKE[q.name] ? 1 + (q.i % 97) * 0.73 : 0 })) { if (v.n !== N) { v.T.dispose(); v.n = N; } v.T.needsUpdate = true; } tex = v.T; k = 0.86 / discFraction(q.star) * (q.star.slug === "neutron-star" ? 0.7 : 1); }
        else { const pc = picture(q.slug); if (!pc.ok) { continue; } tex = pc.tex; asp = pc.wide; const bf = STAR_BODY_FRAMES[q.slug]; if (bf) k = 0.86 / (2 * bf.r); }
        const o = q.mesh, sw = w * k; o.material.uniforms.uC.value = tex; o.material.uniforms.uA.value = e.A; o.material.uniforms.uB.value = e.b; o.material.uniforms.uGain.value = q.star ? 1.5 : q.flat ? 1.25 : 1.1; o.visible = true; o.renderOrder = 4.2 + n * 0.002; const grow = 1 + 0.5 * e.b;
        o.scale.set(sw * grow * Math.min(1, asp), sw * grow / Math.max(1, asp), 1);
        if (q.flat) { o.rotation.set(-Math.PI / 2, 0, 0.05 * t * (hash(q.i, 4) < 0.5 ? 1 : -1) * (q.cat === "galaxy" ? 1 : 0.2), "YXZ"); o.position.set(q.r, e.y0 + 0.10 * w, -q.m); e.top = 0.3; }
        else if (q.star) { o.quaternion.copy(cam.quaternion); o.position.set(q.r, e.y0 + 0.5 * w, -q.m); e.top = 0.5; }
        else { o.rotation.set(-up, -ys, 0, "YXZ"); o.position.set(q.r, e.y0 + 0.46 * w * Math.cos(up), -q.m); e.top = 0.5; }
        const sh = q.shade; sh.visible = true; sh.rotation.set(-Math.PI / 2, 0, 0); sh.scale.set(w * (q.flat ? 1 : 0.9), w * (q.flat ? 1 : 0.5), 1); sh.position.set(q.r, e.y0 + 0.01 * w, -q.m); sh.renderOrder = 4.1; sh.material.uniforms.uA.value = 0.8 * e.A; n++; }
      return NOW; },
    // their names, where there is room; in the frame's own words
    names(t, text, proj, U0) { const nm = F.at("name", t); if (nm < 0.02 || !NOW.length) return; for (const e of NOW) { const room = clamp((e.q.S * U0 - e.px * 1.0 - 62) / 24); const a = nm * e.A * room; if (a < 0.03) continue; const [x, y] = proj(e.q.r, e.y0, -e.q.m); text(e.q.name.replace(/ \(.*|\*$/g, ""), x, y + (e.q.flat ? e.px * 0.42 : 0.1 * e.px) + 17, [225, 230, 242], 10.5, a); } } }; }
