// The light of the 3D chart (src/narr-chart3d.js): everything that makes it a place and not a diagram. The scene is
// drawn in linear light into a high-range picture, then through a lens: what is off the focus blurs, what is brighter
// than white spills (bloom), and the whole is brought back to the screen. Everything is a function of t alone.
//   heatOf(front): the universe's temperature from its density (radiation: ρ = 8.4e-36 T⁴ g/cm³), its glow 0..1 and
//   the colour a body that hot has (blue-white far above 10,000 K, white at 6,000, orange at 3,500, then dark).
import * as THREE from "./vendor/three/three.module.min.js";

export const NL = 48;   // lights the ground can take: the particles and the objects shine on it
export const NOISE = `float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }`;

const mix3 = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), c01 = (x) => Math.max(0, Math.min(1, x));
export function heatOf(front) {
  const lt = (front + 35.08) / 4, h = c01((lt - 3.2) / 9.5);
  const rgb = lt < 3.8 ? mix3([1, 0.42, 0.14], [1, 0.93, 0.86], c01((lt - 3.3) / 0.5)) : mix3([1, 0.93, 0.86], [0.5, 0.62, 1], c01((lt - 3.8) / 0.8));
  return { h, rgb, logT: lt };
}

const QUAD = new THREE.PlaneGeometry(2, 2), FLAT = new THREE.Camera(), VS = `varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const pass = (fs, uniforms, more = {}) => { const m = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...more })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return { s, u: uniforms }; };
const U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));

// what is behind it all: the glow of the hot universe, folding slowly; deep blue-black once it has cooled
export function skyMesh() {
  const u = U({ uInv: new THREE.Matrix4(), uT: 0, uHeat: 0, uHot: new THREE.Vector3(), uOff: new THREE.Vector2(), uOn: 1 });
  const o = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: true,
    vertexShader: `varying vec3 vD; uniform mat4 uInv; void main() { vec4 a = uInv * vec4(position.xy, 1.0, 1.0), b = uInv * vec4(position.xy, -1.0, 1.0); vD = a.xyz / a.w - b.xyz / b.w; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `varying vec3 vD; uniform float uT, uHeat, uOn; uniform vec3 uHot; uniform vec2 uOff; ${NOISE}
      void main() { vec3 d = normalize(vD); vec3 p = d * 3.2 + vec3(uOff.x, 0.0, uOff.y) * 0.25; float w = fbm(p + vec3(0.0, 0.05 * uT, 0.0)), f = fbm(p * 1.6 + 2.2 * w + vec3(0.04 * uT, 0.0, 9.0));
        float hz = exp(-abs(d.y) * 5.0), veil = smoothstep(0.35, 0.85, f);
        vec3 c = vec3(0.0022, 0.0026, 0.0075) * (1.0 + 3.0 * hz);
        c += uHot * uHeat * (0.05 * hz + 0.16 * veil * veil * (0.35 + hz)) + vec3(0.32, 0.05, 0.42) * uHeat * 0.1 * smoothstep(0.3, 0.8, w) * (0.4 + hz);
        c *= d.y < 0.0 ? mix(1.0, 0.3, smoothstep(0.0, 0.5, -d.y)) : 1.0;
        gl_FragColor = vec4(c * uOn, 1.0); }` }));
  o.frustumCulled = false; o.renderOrder = -100; return { o, u };
}

// ---- the lens
export function makeLens(R) {
  const HF = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let A = null, B = null, L = [], W = 0, H = 0;
  const dof = pass(`varying vec2 vU; uniform sampler2D uC, uZ; uniform vec2 uPx; uniform float uN, uF, uFoc, uK, uMax;
    float zAt(vec2 p) { float z = texture2D(uZ, p).r * 2.0 - 1.0; return 2.0 * uN * uF / (uF + uN - z * (uF - uN)); }
    float coc(float z) { return clamp(abs(1.0 - uFoc / z) * uK, 0.0, 1.0) * uMax; }
    void main() { float z0 = zAt(vU), c0 = coc(z0); vec3 s = texture2D(uC, vU).rgb; float w = 1.0;
      for (int i = 1; i < 44; i++) { float r = sqrt(float(i) / 44.0) * uMax, a = float(i) * 2.39996; vec2 q = vU + vec2(cos(a), sin(a)) * r * uPx;
        float z = zAt(q), c = coc(z); c = z > z0 ? min(c, max(c0, 0.0)) : c; float k = smoothstep(r - 1.0, r + 1.0, c); s += min(texture2D(uC, q).rgb, vec3(12.0)) * k; w += k; }
      gl_FragColor = vec4(s / w, 1.0); }`, U({ uC: null, uZ: null, uPx: new THREE.Vector2(), uN: 1, uF: 2, uFoc: 1, uK: 0, uMax: 10 }));
  const down = pass(`varying vec2 vU; uniform sampler2D uC; uniform vec2 uPx; uniform float uCut;
    vec3 g(vec2 o) { vec3 c = min(texture2D(uC, vU + o * uPx).rgb, vec3(16.0)); float m = max(c.r, max(c.g, c.b)); return c * (uCut > 0.0 ? max(m - uCut, 0.0) / max(m, 1e-4) : 1.0); }
    void main() { gl_FragColor = vec4(g(vec2(0.0)) * 0.25 + 0.125 * (g(vec2(-1,-1)) + g(vec2(1,-1)) + g(vec2(-1,1)) + g(vec2(1,1))) + 0.0625 * (g(vec2(-2,0)) + g(vec2(2,0)) + g(vec2(0,-2)) + g(vec2(0,2))), 1.0); }`, U({ uC: null, uPx: new THREE.Vector2(), uCut: 0 }));
  const up = pass(`varying vec2 vU; uniform sampler2D uC; uniform vec2 uPx; vec3 g(float x, float y) { return texture2D(uC, vU + vec2(x, y) * uPx).rgb; }
    void main() { gl_FragColor = vec4((g(0.,0.) * 4.0 + 2.0 * (g(-1.,0.) + g(1.,0.) + g(0.,-1.) + g(0.,1.)) + g(-1.,-1.) + g(1.,-1.) + g(-1.,1.) + g(1.,1.)) / 16.0, 1.0); }`,
    U({ uC: null, uPx: new THREE.Vector2() }), { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const last = pass(`varying vec2 vU; uniform sampler2D uC, uB; uniform float uT, uBloom, uVig;
    vec3 enc(vec3 c) { return mix(12.92 * c, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main() { vec3 c = texture2D(uC, vU).rgb + texture2D(uB, vU).rgb * uBloom; vec2 q = vU - 0.5; c *= 1.0 - uVig * smoothstep(0.12, 0.62, dot(q, q) * 1.6);
      c = mix(c, 0.7 + 0.3 * (1.0 - exp(-(c - 0.7) / 0.3)), step(0.7, c));   // the top of the range rolls off to white; below it the chart keeps its colours
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;   // (a still dither: no banding in the dark)
      gl_FragColor = vec4(enc(c) + n / 200.0, 1.0); }`, U({ uC: null, uB: null, uT: 0, uBloom: 0.2, uVig: 0.5 }));
  const go = (p, to) => { R.setRenderTarget(to); R.render(p.s, FLAT); };
  return {
    size(w, h) { if (w === W && h === H) return; W = w; H = h; A?.dispose(); B?.dispose(); L.forEach(l => l.dispose());
      A = new THREE.WebGLRenderTarget(w, h, { ...HF, depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); B = new THREE.WebGLRenderTarget(w, h, HF);
      L = []; let a = w, b = h; for (let i = 0; i < 7; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); L.push(new THREE.WebGLRenderTarget(a, b, HF)); } },
    draw(scene, cam, o) {
      R.autoClear = false; R.setRenderTarget(A); R.setClearColor(0x000000, 1); R.clear(); R.render(scene, cam);
      let src = A;
      if (o.dof > 0.01) { const u = dof.u; u.uC.value = A.texture; u.uZ.value = A.depthTexture; u.uPx.value.set(1 / W, 1 / H); u.uN.value = cam.near; u.uF.value = cam.far; u.uFoc.value = o.focus; u.uK.value = o.dof; u.uMax.value = H * 0.017; go(dof, B); src = B; }
      let s = src; L.forEach((l, i) => { down.u.uC.value = s.texture; down.u.uPx.value.set(1 / s.width, 1 / s.height); down.u.uCut.value = i ? 0 : 0.55; go(down, l); s = l; });
      for (let i = L.length - 1; i > 0; i--) { up.u.uC.value = L[i].texture; up.u.uPx.value.set(1 / L[i].width, 1 / L[i].height); go(up, L[i - 1]); }
      last.u.uC.value = src.texture; last.u.uB.value = L[0].texture; last.u.uT.value = o.t; last.u.uBloom.value = o.bloom; last.u.uVig.value = o.vig; go(last, null);
    } };
}

// ---- what is on the chart: balls, the strings between quarks, the skin of a proton, the sparks of the soup
const FADE = `uniform float uFog; float fade(vec3 v) { float d = length(v) / uFog; return exp(-d * d); }`;
export function makeParticles(NB) {
  const u = { ...U({ uT: 0, uFog: 1, uKey: new THREE.Vector3(-0.45, 0.75, 0.35).normalize(), uHeat: 0, uHot: new THREE.Vector3() }) };
  const inst = (geo, n, attrs, mat) => { const o = new THREE.InstancedMesh(geo, mat, n), A = {}; for (const [k, s] of Object.entries(attrs)) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); geo.setAttribute(k, A[k]); } o.frustumCulled = false; o.count = 0; return { o, A, n: 0 }; };
  const V3 = `attribute vec3 aRgb; attribute vec2 aFx; varying vec3 vN, vV, vC, vP, vK; varying vec2 vF; uniform vec3 uKey;
    void main() { vec4 q = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vV = -q.xyz; vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); vC = aRgb; vF = aFx; vP = position; vK = normalize(mat3(viewMatrix) * uKey); gl_Position = projectionMatrix * q; }`;
  // a ball: aFx = (glow 0..1, its own number). Glowing, it is light held in a skin; not glowing, a lit solid
  const balls = inst(new THREE.IcosahedronGeometry(0.5, 5), NB, { aRgb: 3, aFx: 2, aA: 1 }, new THREE.ShaderMaterial({ uniforms: u, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,   // (aA: how much of what is behind it a ball hides)
    vertexShader: V3.replace("attribute vec3 aRgb;", "attribute vec3 aRgb; attribute float aA; varying float vA;").replace("vF = aFx;", "vF = aFx; vA = aA;"),
    fragmentShader: `varying float vA; varying vec3 vN, vV, vC, vP, vK; varying vec2 vF; uniform float uT, uHeat; uniform vec3 uHot; ${FADE} ${NOISE}
      void main() { vec3 n = normalize(vN), v = normalize(vV); float nv = max(dot(n, v), 0.0), fr = pow(max(0.0, 1.0 - nv), 2.5), g = vF.x;
        float s = fbm(vP * 5.0 + vF.y * 17.0 + vec3(0.0, 0.5 * uT, 0.0)), s2 = fbm(vP * 9.0 + 3.0 * s - vec3(0.4 * uT, 0.0, vF.y)), veins = pow(max(0.0, 1.0 - abs(2.0 * s2 - 1.0)), 9.0);
        float dif = max(dot(n, vK), 0.0), sp = pow(max(dot(n, normalize(vK + v)), 0.0), 70.0);
        vec3 solid = vC * (0.10 + 0.95 * dif) * (0.75 + 0.5 * s) + sp * 0.9 + fr * (vC * 0.5 + uHot * uHeat * 0.6);
        vec3 light = vC * (0.16 + 0.75 * s * s * nv + 1.9 * fr) + mix(vC, vec3(1.0), 0.18) * (0.8 * veins * nv + 0.5 * pow(nv, 9.0)) + sp * 0.8;
        gl_FragColor = vec4(mix(solid, light, g) * fade(vV) * vA, vA); }` }));
  // strings (aFx.x their strength) and skins (aFx.x, and aFx.y > 0.5 for a skin): light only
  const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
  const strings = inst(new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 10, true), NB, { aRgb: 3, aFx: 2 }, new THREE.ShaderMaterial({ uniforms: u, ...add,
    vertexShader: V3.replace("vec4(position, 1.0)", "vec4(position * vec3(1.0 - 0.35 * cos(3.14159 * position.y), 1.0, 1.0 - 0.35 * cos(3.14159 * position.y)), 1.0)"),
    fragmentShader: `varying vec3 vN, vV, vC, vP; varying vec2 vF; uniform float uT; ${FADE}
      void main() { float nv = abs(dot(normalize(vN), normalize(vV))), run = 0.7 + 0.5 * sin(26.0 * vP.y - 9.0 * uT + vF.y * 6.0); gl_FragColor = vec4(mix(vC, vec3(1.0), 0.5 * (0.5 + vP.y)) * (0.25 + 1.5 * nv * nv) * run * vF.x * fade(vV), 0.0); }` }));
  const skins = inst(new THREE.IcosahedronGeometry(0.5, 5), 1400, { aRgb: 3, aFx: 2 }, new THREE.ShaderMaterial({ uniforms: u, ...add, vertexShader: V3,
    fragmentShader: `varying vec3 vN, vV, vC, vP; varying vec2 vF; uniform float uT; ${FADE} ${NOISE}
      void main() { float nv = max(dot(normalize(vN), normalize(vV)), 0.0), fr = pow(max(0.0, 1.0 - nv), 2.2), s = fbm(vP * 5.0 + vF.y * 9.0 + vec3(0.3 * uT)); gl_FragColor = vec4(vC * vF.x * (0.05 + 0.75 * fr * (0.5 + s)) * smoothstep(0.0, 0.12, nv) * fade(vV), 0.0); }` }));
  // nucleons: the twisted three-lobed die of the other videos and of the atom lab's nuclei (src/narr-diagrams.js protonDice,
  // public/hopf/atom-cloud.js), red, green and blue with a bright seam; a neutron is the same ball in grey. aN = (how far it
  // is squished: 0 three balls just pressed together, 1 the die; grey; -1 where its colours run the other way; alpha)
  const DIE = `const float TH = 2.0943951; float die(vec3 p, float s, float w, float g) { float sx = sqrt(max(0.0, 1.0 - p.z * p.z)); return 1.0 + mix(0.36, mix(0.13, 0.07, g), s) * cos(3.0 * (atan(p.y, p.x) * w - 2.1 * s * p.z)) * pow(sx, 1.5) - 0.10 * (1.0 - s) * p.z * p.z; }`;
  const nucs = inst(new THREE.IcosahedronGeometry(1, 14), 900, { aN: 4 }, new THREE.ShaderMaterial({ uniforms: u, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 aN; varying vec3 vN, vV, vP, vK; varying vec4 vA; uniform vec3 uKey; ${DIE}
      void main() { vec3 p = normalize(position), a = normalize(abs(p.z) < 0.9 ? cross(p, vec3(0, 0, 1)) : cross(p, vec3(1, 0, 0))), b = cross(p, a); float e = 0.03; vec3 p1 = normalize(p + e * a), p2 = normalize(p + e * b); vec3 q0 = p * die(p, aN.x, aN.z, aN.y), q1 = p1 * die(p1, aN.x, aN.z, aN.y), q2 = p2 * die(p2, aN.x, aN.z, aN.y); vec3 n = normalize(cross(q1 - q0, q2 - q0));
        vP = p; vA = aN; vec4 q = modelViewMatrix * instanceMatrix * vec4(q0 * 0.5, 1.0); vV = -q.xyz; vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * n); vK = normalize(mat3(viewMatrix) * uKey); gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec3 vN, vV, vP, vK; varying vec4 vA; ${FADE} ${DIE}
      void main() { vec3 p = normalize(vP), n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.0) n = -n; float U = mod((atan(p.y, p.x) * vA.z - 2.1 * vA.x * p.z) / TH + 0.5 * (1.0 - vA.x), 3.0), f = fract(U), w = max(fwidth(vP.x) + fwidth(vP.y), 0.004), seam = smoothstep(0.045 + w, 0.0, min(f, 1.0 - f)) * smoothstep(1.0, 0.8, abs(p.z));
        vec3 c = U < 1.0 ? vec3(1.0, 0.022, 0.022) : U < 2.0 ? vec3(0.022, 0.76, 0.08) : vec3(0.038, 0.17, 1.0); c = mix(c, vec3(0.50, 0.53, 0.62), vA.y);
        float dif = max(dot(n, vK), 0.0), sp = pow(max(dot(n, normalize(vK + v)), 0.0), 40.0), rim = pow(max(0.0, 1.0 - max(dot(n, v), 0.0)), 2.0); vec3 L = c * (0.20 + 1.05 * dif) + 0.55 * sp + c * 0.45 * rim; L = mix(L, vec3(1.0), 0.42 * seam);
        gl_FragColor = vec4(L * fade(vV) * vA.w, vA.w); }` }));
  // atoms as the atom lab has them: a cloud of dots, each a place the electron is, going round its nucleus. aC place and
  // radius; aE where the electron came in from, and how far it has spread into the cloud (0..1); aH colour and strength
  const ND = 620, NCL = 420, cg = new THREE.InstancedBufferGeometry(), cp = new Float32Array(ND * 3), cs = new Float32Array(ND * 4), rn = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
  for (let i = 0; i < ND; i++) { const z = 2 * rn(i, 1) - 1, a = 6.2832 * rn(i, 2), q = Math.sqrt(1 - z * z), skin = rn(i, 3) < 0.66, r = skin ? 0.93 + 0.16 * (rn(i, 4) + rn(i, 5) - 1) : 0.28 + 0.62 * Math.sqrt(rn(i, 4)); cp.set([r * q * Math.cos(a), r * q * Math.sin(a), r * z], 3 * i); const z2 = 2 * rn(i, 6) - 1, b = 6.2832 * rn(i, 7), q2 = Math.sqrt(1 - z2 * z2); cs.set([q2 * Math.cos(b), q2 * Math.sin(b), z2, (0.7 + 0.9 * rn(i, 8)) / Math.max(0.5, r)], 4 * i); }
  cg.setAttribute("position", new THREE.BufferAttribute(cp, 3)); cg.setAttribute("aS", new THREE.BufferAttribute(cs, 4)); const cA = {}; for (const k of ["aC", "aE", "aH"]) cg.setAttribute(k, cA[k] = new THREE.InstancedBufferAttribute(new Float32Array(NCL * 4), 4)); cg.instanceCount = 0;
  const cu = { uFog: u.uFog, uT: u.uT, uPx: { value: 1 }, uFoc: { value: 1 } };
  const cloudPts = new THREE.Points(cg, new THREE.ShaderMaterial({ uniforms: cu, ...add,
    vertexShader: `attribute vec4 aS, aC, aE, aH; varying vec3 vC; uniform float uPx, uFoc, uT; ${FADE}
      void main() { float id = aC.x * 0.0 + float(gl_VertexID) * 0.618, g = smoothstep(0.0, 0.45, aE.w * 1.45 - fract(id)); vec3 k = aS.xyz, p = position; float a = aS.w * (uT * 1.5 + aH.w * 0.0) , c = cos(a), s = sin(a); p = p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c);
        vec3 w = aC.xyz + mix(aE.xyz, p * aC.w, g); vec4 q = modelViewMatrix * vec4(w, 1.0); float z = -q.z, R = aC.w * uPx / z, d = clamp(0.034 * R, 1.6 * uPx / 1500.0, 7.0 * uPx / 1500.0), few = clamp(R / 34.0 * 1500.0 / uPx, 0.12, 1.0); float near = 0.5 + 0.5 * dot(normalize(q.xyz - (modelViewMatrix * vec4(aC.xyz, 1.0)).xyz + 1e-5), vec3(0.0, 0.0, 1.0));
        gl_PointSize = d; vC = aH.rgb * aH.w * (0.7 + 1.3 * near) * mix(2.2, 1.0, g) * fade(q.xyz); gl_Position = projectionMatrix * q; if (fract(id * 7.31) > few || aE.w <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * smoothstep(1.0, 0.45, d), 0.0); }` })); cloudPts.frustumCulled = false; let nc = 0;
  // sparks: soft points, sized in the world
  const NS = 5200, sg = new THREE.BufferGeometry(), sp = new THREE.BufferAttribute(new Float32Array(NS * 3), 3), sc = new THREE.BufferAttribute(new Float32Array(NS * 4), 4); sg.setAttribute("position", sp); sg.setAttribute("aC", sc);
  const su = { uFog: u.uFog, uPx: { value: 1 }, uFoc: { value: 1 } };
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: su, ...add,
    vertexShader: `attribute vec4 aC; varying vec3 vC; uniform float uPx, uFoc; ${FADE} void main() { vec4 q = modelViewMatrix * vec4(position, 1.0); float z = -q.z, s = aC.w * uPx / z, b = uPx * 0.010 * abs(1.0 - uFoc / z), r = s + b; gl_PointSize = clamp(r, 1.5, 90.0); vC = aC.rgb * min(1.0, (s * s) / (r * r) * 2.0) * fade(q.xyz) * smoothstep(0.02, 0.2, z / uFoc); gl_Position = projectionMatrix * q; }`,
    fragmentShader: `varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, k = exp(-d * d * 4.5) - 0.011; if (k <= 0.0) discard; gl_FragColor = vec4(vC * k, 0.0); }` }));
  sparks.frustumCulled = false; nucs.o.renderOrder = 3.5; cloudPts.renderOrder = 6.5; [balls.o, strings.o, skins.o, sparks].forEach((o, i) => { o.renderOrder = [3, 5, 6, 7][i]; });
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
  const put = (k, rgb, fx, id) => { const i = k.n++; k.o.setMatrixAt(i, M); k.A.aRgb.setXYZ(i, rgb[0], rgb[1], rgb[2]); k.A.aFx.setXY(i, fx, id); };
  let ns = 0, al = 1; const Q2 = new THREE.Quaternion(), E3 = new THREE.Euler(), LAY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), Z = new THREE.Vector3(0, 0, 1), UPW = new THREE.Vector3(0, 1, 0);
  return { meshes: [balls.o, nucs.o, strings.o, skins.o, cloudPts, sparks], u, su,
    alpha(a) { al = a; },   // for all that is drawn from here on
    begin() { al = 1; balls.n = strings.n = skins.n = nucs.n = nc = ns = 0; },
    // a proton (grey 1: a neutron), d across. From three balls lying flat round it, the first at `ang`, `sq` 0, to the die, tumbling, 1; squash: wider and flatter
    nucleon(x, y, z, d, { id = 0, sq = 1, ang = 0, flip = 1, grey = 0, squash = 0, spin = 0 } = {}) { if (nucs.n >= 900 || d <= 0 || al < 0.004) return; const t = u.uT.value, s = Math.min(1, Math.max(0, sq)); Q.copy(LAY).multiply(Q2.setFromAxisAngle(Z, ang)); E3.set(1.05 + 0.35 * Math.sin(0.5 * t + id * 1.7) + id * 0.9, 0.5 * t + id * 2.4, 0.9 * t + id * 1.3); Q.slerp(Q2.setFromEuler(E3), s); if (spin) Q.premultiply(Q2.setFromAxisAngle(UPW, spin));
      M.compose(P.set(0, 0, 0), Q, S.setScalar(d)); if (squash) M.premultiply(M2.makeScale(1 + squash, 1 - squash * 1.3, 1 + squash)); M.setPosition(x, y, z); nucs.A.aN.setXYZW(nucs.n, s, grey, flip, al); nucs.o.setMatrixAt(nucs.n++, M); },
    // an electron cloud of radius R; from: where its electron came from (relative), g: how far it has spread
    cloud(x, y, z, R, rgb, k, g = 1, from = [0, 0, 0]) { if (nc >= NCL || k * al < 0.004 || g <= 0) return; cA.aC.setXYZW(nc, x, y, z, R); cA.aE.setXYZW(nc, from[0], from[1], from[2], g); cA.aH.setXYZW(nc++, rgb[0], rgb[1], rgb[2], k * al); },
    ball(x, y, z, d, rgb, glow, id) { if (balls.n >= NB) return; Q.identity(); M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, id * 2.4), S.setScalar(d)); balls.A.aA.setX(balls.n, al); put(balls, rgb, glow, id); },
    string(a, b, d, rgb, k, id) { if (strings.n >= NB || k < 0.01) return; D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = D.length(); if (l < 1e-6) return; Q.setFromUnitVectors(Y, D.divideScalar(l)); M.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, S.set(d, l, d)); put(strings, rgb, k * al, id); },
    skin(x, y, z, d, rgb, k, id) { if (skins.n >= 1400 || k < 0.004) return; M.compose(P.set(x, y, z), Q.identity(), S.setScalar(d)); put(skins, rgb, k * al, id); },
    spark(x, y, z, d, rgb, k) { if (ns >= NS || k < 0.004) return; sp.setXYZ(ns, x, y, z); sc.setXYZW(ns, rgb[0] * k * al, rgb[1] * k * al, rgb[2] * k * al, d); ns++; },
    end() { cu.uPx.value = su.uPx.value; cg.instanceCount = nc; cloudPts.visible = nc > 0; for (const a of Object.values(cA)) a.needsUpdate = true; for (const k of [balls, strings, skins, nucs]) { k.o.count = k.n; k.o.visible = k.n > 0; k.o.instanceMatrix.needsUpdate = true; for (const a of Object.values(k.A)) a.needsUpdate = true; } sg.setDrawRange(0, ns); sp.needsUpdate = sc.needsUpdate = true; sparks.visible = ns > 0; } };
}
