// The gas after the first atoms (the author, 2026-12-23: "we zoom out of the atoms until they're just little dots and then
// they behave more like a fluid of gas and we pan towards the first star and the gas starts all compacting in a more classic
// spacetime diagram where we put a new star with a little burst"). Points in the plane of the sheet, one to a clump of
// atoms. They drift down the slopes of one smooth potential, which draws them out into threads and knots (Zel'dovich's
// way of growing the cosmic web), then those near a knot fall in, turning as they go, the near ones first.
//   cloud3: { web: 0..1, on: 0..1, dur }     how far the threads have formed; how much of it is seen
//   stars3: { C: [r, m], k, list: [[r, m, dt, R, rgb] …] }   the knots, on the chart: each lights dt after the cue; the gas
//     within R powers of ten falls in. A place p of the field simulation is at C + k p on the chart, so one picture can
//     take over from the other with every point where it was.
import * as THREE from "./vendor/three/three.module.min.js";
import { tracks } from "./narr-chart3d-theater.js";
const TAU = Math.PI * 2, hash = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, LIN = (rgb) => rgb.map(c => (c / 255) ** 2.2), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const N0 = 44000, N = 82800, FALL = 2.0;
export function readStars(cues) { const c = cues.find(q => q.stars3); return c ? { ...c.stars3, t0: c.time, list: c.stars3.list.map(([r, m, dt, R, rgb]) => ({ r, m, t: c.time + dt, R, rgb: LIN(rgb || [255, 220, 170]) })) } : null; }
let GEO = null; function geometry(st) { if (GEO) return GEO; const p = new Float32Array(N * 4), a = new Float32Array(N * 4), h = new Float32Array(N * 2), L = st.list.map(s => [(s.r - st.C[0]) / st.k, (s.m - st.C[1]) / st.k, s.R / st.k, s.t]);
  for (let i = 0; i < N; i++) { const x = (hash(i, 1) - 0.5) * 280, y = i < N0 ? -75 + (hash(i, 2) < 0.106 ? 20 * hash(i, 2) / 0.106 : 330 * hash(i, 2) ** 1.25) : -75 - 260 * (1 - (1 - hash(i, 2)) ** 0.667);   // (the rest: below, thinning out, so that no edge of it is seen on the way in)
    let best = null, bq = 1; for (const s of L) { const q = Math.hypot(x - s[0], y - s[1]) / s[2]; if (q < bq) { bq = q; best = s; } } p.set([x, y, hash(i, 3), hash(i, 4)], i * 4); a.set(best ? [best[0], best[1], best[3], bq] : [0, 0, 1e6, 9], i * 4); h.set([hash(i, 5) < 0.09 ? 1 : 0, hash(i, 6)], i * 2); }
  GEO = new THREE.BufferGeometry(); GEO.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); GEO.setAttribute("aP", new THREE.BufferAttribute(p, 4)); GEO.setAttribute("aA", new THREE.BufferAttribute(a, 4)); GEO.setAttribute("aH", new THREE.BufferAttribute(h, 2)); return GEO; }
export function makeGas(scene, cues) { const st = readStars(cues), T = tracks(cues, "cloud3"); if (!st || !T.any) return null; let o = null;
  const u = { uT: { value: 0 }, uWeb: { value: 0 }, uMap: { value: new THREE.Vector3() }, uA: { value: 0 }, uIn: { value: 1 }, uPx: { value: 1 }, uH: { value: 1 }, uFog: { value: 1 }, uClip: { value: 0 }, uWell: { value: new THREE.Vector4(0, 0, 1, 0) } };
  function build() { o = new THREE.Points(geometry(st), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `attribute vec4 aP, aA; attribute vec2 aH; uniform float uT, uWeb, uA, uIn, uPx, uH, uFog, uClip; uniform vec3 uMap; uniform vec4 uWell; varying vec3 vC; varying float vS;
      vec2 slope(vec2 p) { vec2 s = vec2(0.0); for (int i = 0; i < 9; i++) { float f = float(i), an = f * 2.399 + 0.4, k = 0.075 + 0.030 * f; vec2 d = vec2(cos(an), sin(an)); s += d * cos(dot(p, d) * k + f * 1.9) / (0.55 + 6.5 * k); } return s; }
      void main() { vec2 p = aP.xy; float in0 = step(abs(p.x), 10.5) * step(-7.0, p.y) * step(p.y, 23.0), vis = mix(1.0, uIn, in0);
        p += 0.5 * vec2(sin(0.6 * uT + 40.0 * aP.z), cos(0.5 * uT + 40.0 * aP.w)); p += slope(p) * 3.1 * uWeb;
        float t0 = aA.z - ${FALL.toFixed(1)} * (0.35 + 0.65 * (1.0 - aA.w * 0.75)), T1 = ${FALL.toFixed(1)} * (0.45 + 0.75 * aA.w), q = clamp((uT - t0) / T1, 0.0, 1.0), warm = 0.0;
        if (aA.w < 1.0) { vec2 d = p - aA.xy; float s = pow(1.0 - q * q, 0.66), an = 2.6 * (1.0 - s) + 0.5 * q; mat2 R = mat2(cos(an), sin(an), -sin(an), cos(an)); p = aA.xy + R * d * s; warm = smoothstep(0.45, 0.05, s); vis *= smoothstep(1.0, 0.93, q); }
        vec2 w = uMap.xy + uMap.z * p; float y = uMap.z * (0.4 + 1.4 * aP.z * aP.z); { vec2 d = w - uWell.xy; y -= uWell.w * exp(-dot(d, d) / (2.0 * uWell.z * uWell.z)); }
        vis *= smoothstep(140.0, 88.0, abs(p.x)) * (1.0 - uClip * smoothstep(-0.15, 0.1, w.y - w.x - 28.13));   // (its sides thin out: no edge of it is seen from far)
        vec4 v = modelViewMatrix * vec4(w.x, y, -w.y, 1.0); float z = max(-v.z, 1e-3), fd = length(v.xyz) / uFog; vS = aH.x; float px = uPx * uMap.z / z;
        gl_PointSize = clamp(px * (vS > 0.5 ? 9.0 + 9.0 * aH.y : mix(1.15, 0.6, uWeb) + 0.5 * aH.y), vS > 0.5 ? 4.0 : 2.4 * uH, 220.0 * uH);
        vec3 c = mix(mix(vec3(0.10, 0.28, 0.95), vec3(0.42, 0.16, 0.90), smoothstep(0.3, 0.7, 0.5 + 0.5 * sin(p.x * 0.035 + p.y * 0.05))), vec3(0.12, 0.62, 0.85), step(0.72, aH.y) * 0.8); c = mix(c, vec3(1.0, 0.62, 0.28), warm);
        vC = c * vis * uA * exp(-fd * fd) * (vS > 0.5 ? 0.030 * smoothstep(0.0, 0.5, uWeb) : mix(1.0, 0.62, uWeb) + 0.5 * warm); gl_Position = dot(vC, vec3(1.0)) < 0.0005 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,
    fragmentShader: `varying vec3 vC; varying float vS; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float k = vS > 0.5 ? (exp(-d * d * 3.2) - 0.04) : exp(-d * d * 4.5); gl_FragColor = vec4(vC * k, 0.0); }` })); o.frustumCulled = false; o.renderOrder = 3; scene.add(o); }
  return { stars: st, draw({ t, h, fov, fog, map, near = 1, clip = 0, well }) { const a = T.at("on", t); if (a < 0.004) { if (o) o.visible = false; return; } if (!o) build(); o.visible = true; u.uT.value = t; u.uWeb.value = T.at("web", t); u.uA.value = a; u.uIn.value = near; u.uMap.value.set(...map); u.uPx.value = h / (2 * Math.tan(fov / 2)); u.uH.value = h / 1280; u.uFog.value = fog; u.uClip.value = clip; if (well) u.uWell.value.set(...well); else u.uWell.value.set(0, 0, 1, 0); } }; }
