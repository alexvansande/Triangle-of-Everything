// The electrons (the author, 2026-12-23: "a swarm of blue dots … always everywhere since the beginning of the simulation,
// even more packed together, and then when everything expands they just keep glued to the protons, slowly separating as
// cherries being removed from a chocolate dip. As they separate finally the photons can move freely because everything was
// full before" … "the story we're telling is not that the electrons clumped together after they expanded, is that they
// stuck together as everything else expanded out of it" … "make the atoms separating leave a sort of electron kiss. Some
// stay stuck in that kiss and form molecules"). One sea of dots fills all the room between the balls. When the nuclei catch
// them, every dot belongs to the nucleus nearest to it, and stays where it is on it: a coat, packed against the next one.
// Then the room between the nuclei grows and the coats do not, so gaps open between them; where two touched they hold on to
// each other by a thread that thins and parts, and with some it never does: those are the molecules.
import * as THREE from "./vendor/three/three.module.min.js";
const NT = 1024, PER = 460, R0 = 0.57, TAU = Math.PI * 2;   // dots to a unit of area: as many to an atom as the cloud has
export const CYAN = [0.05, 0.44, 1.25], DEEP = [0.10, 0.20, 1.45];
let seed = 1; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function makeSea(scene, u, su, [x0, x1, y0, y1]) {
  seed = 7; const n = Math.round((x1 - x0) * (y1 - y0) * PER), home = new Float32Array(n * 3), aP = new Float32Array(n * 3), aS = new Float32Array(n * 4), aW = new Float32Array(n * 4), aN = new Float32Array(n * 4), aO = new Float32Array(n * 3), aR = new Float32Array(n);
  for (let i = 0; i < n; i++) { const lv = rnd(); home.set([x0 + (x1 - x0) * rnd(), y0 + (y1 - y0) * rnd(), lv < 0.12 ? 0.24 + 0.12 * rnd() : -0.10 + 0.34 * rnd()], 3 * i);
    let z = 2 * rnd() - 1, a = TAU * rnd(), q = Math.sqrt(1 - z * z); const r = rnd() < 0.66 ? 0.93 + 0.16 * (rnd() + rnd() - 1) : 0.28 + 0.62 * Math.sqrt(rnd()); aR[i] = r;
    z = 2 * rnd() - 1; a = TAU * rnd(); q = Math.sqrt(1 - z * z); aS.set([q * Math.cos(a), q * Math.sin(a), z, (0.7 + 0.9 * rnd()) / Math.max(0.5, r)], 4 * i); aW.set([rnd(), rnd(), rnd(), rnd()], 4 * i); aN.set([-1, 0, 0, 0], 4 * i); }
  const g = new THREE.BufferGeometry(); for (const [k, a, c] of [["position", home, 3], ["aP", aP, 3], ["aS", aS, 4], ["aW", aW, 4], ["aN", aN, 4], ["aO", aO, 3]]) g.setAttribute(k, new THREE.BufferAttribute(a, c));
  const data = new Float32Array(NT * 2 * 4), tex = new THREE.DataTexture(data, NT, 2, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter;
  const U = { uFog: u.uFog, uT: u.uT, uPx: su.uPx, uN: { value: tex }, uOn: { value: 0 }, uD: { value: 0.03 }, uR: { value: 0.42 }, uA: { value: 1 }, uT0: { value: 1e9 }, uW: { value: 1.25 }, uDip: { value: 0 } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    // aN = (its nucleus, when it lets go of the thread it is in, that thread's other nucleus or -1, when it starts to turn);
    // aP = its place on the coat, straight over where it lay; aO = its place in the thread: how far along, and across
    vertexShader: `attribute vec3 aP, aO; attribute vec4 aS, aW, aN; varying vec4 vC; uniform sampler2D uN; uniform float uFog, uT, uPx, uOn, uD, uR, uA, uT0, uW, uDip;
      void main() { vec3 w = 6.2832 * aW.xyz, s = position + vec3(0.11 * sin(uT * (0.9 + aW.w) + w.x) + 0.05 * sin(uT * (2.3 + 1.7 * aW.x) + w.y), 0.11 * cos(uT * (0.8 + aW.z) + w.y) + 0.05 * sin(uT * (2.1 + 1.9 * aW.y) + w.z), 0.03 * sin(uT * 1.7 + w.z)); s.xy -= (s.xy - uW * floor(s.xy / uW + 0.5)) * uDip * mix(0.8, 1.0, aW.w); vec3 p = vec3(s.x, s.z, -s.y); float near = 0.5, g = 0.0, up = smoothstep(0.0, 0.35, uOn * 1.35 - aW.w), he = 0.0;
        if (aN.x >= 0.0) { vec4 A = texelFetch(uN, ivec2(int(aN.x), 0), 0), B = texelFetch(uN, ivec2(int(aN.x), 1), 0); he = B.z; float R = uR * mix(1.0, 0.92, he), age = uT - uT0; vec3 rel = vec3(s.x - B.x, s.z, -(s.y - B.y)) * vec3(uR / ${R0.toFixed(2)}, 1.0, uR / ${R0.toFixed(2)});   // where it lies on its nucleus: the coat as it was packed
          g = smoothstep(0.0, 1.0, (uT - aN.w) / 2.0); float tu = max(0.0, uT - aN.w), a = aS.w * 1.3 * (tu < 2.0 ? tu * tu * 0.25 : tu - 1.0), c = cos(a), n = sin(a); vec3 q = R * (aP * c + cross(aS.xyz, aP) * n + aS.xyz * dot(aS.xyz, aP) * (1.0 - c)), f = mix(rel, q, g);
          if (aN.z >= 0.0) { vec2 D = texelFetch(uN, ivec2(int(aN.z), 0), 0).xy - A.xy; float l = length(D), gap = max(0.0, l - 2.0 * R) / R; D /= max(l, 1e-3);   // the kiss: each coat drawn out to a point, and the two points together
            float thin = mix(0.34, 0.045, smoothstep(0.1, 2.0, gap)), wd = R * mix(0.62, thin, pow(aO.x, 0.7)), al = 0.5 * l * mix(min(0.9, 1.5 * R / l), 1.0, aO.x); vec3 k = vec3(D.x * al - D.y * aO.y * wd, aO.z * wd * 0.8, -(D.y * al + D.x * aO.y * wd));
            float back = smoothstep(0.0, 1.0, (uT - aN.y) / 0.55); f = mix(f, k, smoothstep(0.2, 2.4, age) * (1.0 - back)); }
          p = vec3(A.x, A.z * smoothstep(0.0, 1.5, age), -A.y) + f; vec3 qv = (viewMatrix * vec4(q, 0.0)).xyz; near = mix(0.5, 0.5 + 0.5 * normalize(qv + 1e-5).z, g); up *= 1.0 - 0.8 * g * step(0.0, qv.z) * smoothstep(0.62, 0.38, length(qv.xy) / R); }   // (few in front of the nucleus, so that it shows)
        vec4 v = viewMatrix * vec4(p, 1.0); float z = -v.z, d = uD * uPx / z, m = 1.5 * uPx / 1500.0, F = length(v.xyz) / uFog; gl_PointSize = max(d, m); float k = min(1.0, d / m); vec3 c = mix(vec3(${CYAN}), vec3(${DEEP}), he * g);
        c = mix(c, vec3(0.35, 0.85, 1.5), step(0.86, aW.z) * 0.6); float al = uA * up * exp(-F * F) * (0.5 + 0.5 * k); vC = vec4(c * mix(0.62, 0.45 + 1.15 * near, g), 1.0) * al; gl_Position = projectionMatrix * v; if (al < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec4 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = smoothstep(1.0, 0.55, d); gl_FragColor = vec4(vC.rgb * a * (1.0 + 0.5 * smoothstep(0.6, 0.0, d)), 0.35 * vC.a * a); }` }));
  o.frustumCulled = false; o.renderOrder = 6.4; scene.add(o); let of = null;
  return {
    // each dot to the nucleus it is nearest to, once: nuclei = [{ x, y, he, mate }] as they stand at t0
    assign(key, nuclei, t0) { if (of === key) return; of = key; if (!nuclei) { for (let i = 0; i < n; i++) aN[4 * i] = -1; g.attributes.aN.needsUpdate = true; return; }
      U.uT0.value = t0; const C = 1.2, cells = new Map(), K = (x, y) => Math.floor(y / C + 50) * 400 + Math.floor(x / C + 50), hs = (v) => { const q = Math.sin(v * 12.9898) * 43758.5453; return q - Math.floor(q); }; nuclei.forEach((q, i) => { const k = K(q.x, q.y); (cells.get(k) || cells.set(k, []).get(k)).push(i); data.set([q.x, q.y, q.he ? 1 : 0, 0], (NT + i) * 4); });
      for (let i = 0; i < n; i++) { const x = home[3 * i], y = home[3 * i + 1]; let a = -1, b = -1, da = 9, db = 9; for (let v = -2; v <= 2; v++) for (let h = -2; h <= 2; h++) { const L = cells.get(K(x + h * C, y + v * C)); if (L) for (const j of L) { const d = Math.hypot(nuclei[j].x - x, nuclei[j].y - y) - (nuclei[j].he ? 0.08 : 0); if (d < da) { b = a; db = da; a = j; da = d; } else if (d < db) { b = j; db = d; } } }
        if (a < 0) { aN[4 * i] = -1; continue; }
        // straight over where it lies: an even disc of dots laid over a ball, the outer ones on its rim
        const A = nuclei[a], r0 = aW[4 * i + 1], ox = x - A.x, oy = y - A.y, r = Math.hypot(ox, oy) || 1e-3, u = Math.min(1, r / Math.max(0.5, (r + db - da + da) / 2 + 0.06)) ** 2, sn = Math.sqrt(1 - (1 - u) ** 2), R = aR[i]; aP.set([R * sn * ox / r, R * (1 - u) * (aW[4 * i] < 0.5 ? 1 : -1), -R * sn * oy / r], 3 * i);
        let mate = -1, snap = 1e9;
        // the kisses: near the line from one nucleus to the next, where the two are close enough to be neighbours
        if (b >= 0) { const B = nuclei[b], dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1e-3, off = ((x - A.x) * dy - (y - A.y) * dx) / l, far = ((x - A.x) * dx + (y - A.y) * dy) / l / (l / 2), pair = A.mate === b, W = pair ? 0.27 : 0.2; if (Math.abs(off) < W && far > 0.42 && l < 1.5) { mate = b; aO.set([Math.min(1, Math.max(0, (far - 0.42) / 0.55)), -off / W, 2 * aW[4 * i + 2] - 1], 3 * i); if (!pair) snap = t0 + 3.3 + 2.0 * hs(Math.min(a, b) * 1.7 + Math.max(a, b) * 0.31) + 0.22 * (1 - Math.min(1, far)) + 0.12 * r0; } }
        aN.set([a, snap, mate, t0 + 0.3 + 1.0 * hs(a) + 0.8 * r0], 4 * i); }
      for (const k of ["aN", "aP", "aO"]) g.attributes[k].needsUpdate = true; },
    draw({ cell, dip, on, size, ring, alpha, at }) { o.visible = on > 0 && alpha > 0.01; if (!o.visible) return; U.uOn.value = on; U.uW.value = cell; U.uDip.value = dip; U.uD.value = size; U.uR.value = ring; U.uA.value = alpha; if (at) at.forEach((q, i) => data.set([q[0], q[1], q[2], 0], i * 4)); tex.needsUpdate = true; } };
}
