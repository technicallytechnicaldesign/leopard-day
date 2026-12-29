// The leopards, built facing +z with their paws at y = 0, about two units long without the tail.
import * as THREE from './vendor/three.module.js';
import { gardenMat } from './materials.js';
import { mergeColored, M, clamp, lerp } from './util.js';

export const KINDS = {
  plet: { name: 'Plet', da: 'leopard', en: 'leopard', top: '#e8a94c', low: '#fff0d2', spot: '#3d2418', mid: '#c9802f', nose: '#d9777c', eye: '#b8d957' },
  skygge: { name: 'Skygge', da: 'sort leopard', en: 'black leopard', top: '#3f3852', low: '#544b69', spot: '#17131f', mid: '#2d273c', nose: '#8a6478', eye: '#ffd84a' },
  mille: { name: 'Mille', da: 'mor og unge', en: 'mum and cub', top: '#efb75e', low: '#fff4dd', spot: '#4a2b1b', mid: '#d18d3c', nose: '#e2868b', eye: '#8fd6c4', cub: true },
};
const BALL = new THREE.SphereGeometry(1, 26, 18), SMALL = new THREE.SphereGeometry(1, 12, 9);
const col = (h) => new THREE.Color(h), _c = new THREE.Color();

// Fur with rosettes: rings of dark blotches with a darker gold inside, worked out for every pixel.
function furMat(k, scale, solid) {
  const m = gardenMat({}, { self: 0.16 }), base = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    base(s);
    Object.assign(s.uniforms, { uSpot: { value: col(k.spot) }, uMid: { value: col(k.mid) }, uScale: { value: scale }, uSolid: { value: solid } });
    s.vertexShader = s.vertexShader.replace('varying vec3 vGW;', 'varying vec3 vGW; varying vec3 vOP; varying vec3 vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vON = normal;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vGW;', `varying vec3 vGW; varying vec3 vOP; varying vec3 vON;
      uniform vec3 uSpot, uMid; uniform float uScale, uSolid;
      vec3 hash3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
      vec2 rosette(vec3 p){ // x: dark blotch, y: inside the ring
        vec3 i = floor(p), f = fract(p), q = vec3(9.0); float best = 9.0, seed = 0.0;
        for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
          vec3 g = vec3(float(a), float(b), float(c)), h = hash3(i + g), r = g + 0.3 + 0.4 * h - f; float d = dot(r, r);
          if (d < best) { best = d; q = r; seed = h.x; }
        }
        // flatten onto the skin, so every rose is a whole ring and not a slice of a ball
        vec3 n = normalize(vON), a1 = normalize(cross(n, abs(n.y) < 0.8 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0))), a2 = cross(n, a1);
        vec2 e = vec2(dot(q, a1), dot(q, a2)); float d = length(e), an = atan(e.y, e.x) + seed * 20.0;
        float ring = smoothstep(0.17, 0.21, d) * (1.0 - smoothstep(0.32 + 0.04 * sin(an * 4.0), 0.36 + 0.04 * sin(an * 4.0), d)) * smoothstep(-0.92, -0.72, sin(an * 3.0));
        return mix(vec2(ring, 1.0 - smoothstep(0.19, 0.3, d)), vec2(1.0 - smoothstep(0.2, 0.26, d), 0.0), uSolid);
      }`).replace('float up = inverse', `vec2 ros = rosette(vOP * uScale);
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, uMid, ros.y * 0.65), uSpot, ros.x * 0.93);
        float up = inverse`);
  };
  m.customProgramCacheKey = () => 'leopard-fur';
  return m;
}

export class Leopard {
  constructor(kind = 'plet', { cub = false } = {}) {
    const k = KINDS[kind], top = col(k.top), low = col(k.low), dark = col('#231824'), white = col('#fffaf0');
    this.group = new THREE.Group(); this.inner = new THREE.Group(); this.group.add(this.inner);
    this.size = cub ? 0.46 : 1; this.group.scale.setScalar(this.size);
    const fur = furMat(k, cub ? 4.6 : 3.7, cub ? 1 : 0), small = furMat(k, 7, 1), plain = gardenMat({}, { self: 0.2 });
    this.mats = [fur, small, plain];
    const shade = (v) => _c.copy(low).lerp(top, clamp(v.y * 1.5 + 0.75, 0, 1));
    const add = (to, parts, mat) => { const m = new THREE.Mesh(mergeColored(parts), mat); m.castShadow = true; to.add(m); return m; };

    this.body = new THREE.Group(); this.body.position.y = 0.9; this.inner.add(this.body);
    const fine = new THREE.SphereGeometry(1, 40, 28);
    add(this.body, [
      { geo: fine, matrix: M(0, 0.02, 0.42, 0, 0, 0, 0.34, 0.36, 0.55), color: shade },
      { geo: fine, matrix: M(0, 0, -0.1, 0, 0, 0, 0.32, 0.32, 0.7), color: shade },
      { geo: fine, matrix: M(0, 0.02, -0.55, 0, 0, 0, 0.33, 0.36, 0.42), color: shade },
      { geo: fine, matrix: M(0, 0.2, 0.82, -0.7, 0, 0, 0.22, 0.24, 0.36), color: shade },
    ], fur);
    // a tummy that grows with dinner
    this.tummy = add(this.body, [{ geo: BALL, matrix: M(), color: (v) => _c.copy(low).lerp(top, clamp(v.y * 1.4 + 0.2, 0, 1)) }], small);

    this.head = new THREE.Group(); this.head.position.set(0, 0.36, 1.06); this.body.add(this.head);
    const big = cub ? 1.3 : 1.08; this.head.scale.setScalar(big);
    add(this.head, [
      { geo: BALL, matrix: M(0, 0.04, 0, 0, 0, 0, 0.29, 0.26, 0.27), color: shade },
      { geo: SMALL, matrix: M(-0.21, 0.25, -0.05, 0, 0, 0.5, 0.1, 0.11, 0.045), color: top }, { geo: SMALL, matrix: M(0.21, 0.25, -0.05, 0, 0, -0.5, 0.1, 0.11, 0.045), color: top },
    ], small);
    const face = [
      { geo: BALL, matrix: M(-0.075, -0.06, 0.23, 0, 0, 0, 0.115, 0.085, 0.1), color: white }, { geo: BALL, matrix: M(0.075, -0.06, 0.23, 0, 0, 0, 0.115, 0.085, 0.1), color: white },
      { geo: BALL, matrix: M(0, -0.13, 0.19, 0, 0, 0, 0.1, 0.06, 0.1), color: white },
      { geo: SMALL, matrix: M(0, 0.0, 0.325, 0, 0, 0, 0.055, 0.037, 0.03), color: col(k.nose) },
      { geo: SMALL, matrix: M(-0.21, 0.25, -0.01, 0, 0, 0.5, 0.06, 0.07, 0.03), color: col('#f2a9a0') }, { geo: SMALL, matrix: M(0.21, 0.25, -0.01, 0, 0, -0.5, 0.06, 0.07, 0.03), color: col('#f2a9a0') },
      { geo: SMALL, matrix: M(-0.21, 0.255, -0.075, 0, 0, 0.5, 0.092, 0.1, 0.035), color: dark }, { geo: SMALL, matrix: M(0.21, 0.255, -0.075, 0, 0, -0.5, 0.092, 0.1, 0.035), color: dark },
      { geo: SMALL, matrix: M(-0.225, 0.26, -0.105, 0, 0, 0.5, 0.06, 0.022, 0.012), color: white }, { geo: SMALL, matrix: M(0.225, 0.26, -0.105, 0, 0, -0.5, 0.06, 0.022, 0.012), color: white },
    ];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) face.push({ geo: SMALL, matrix: M(s * 0.28, -0.05 + (i - 1) * 0.045, 0.25, 0, s * 0.35, s * (i - 1) * 0.22, 0.16, 0.005, 0.005), color: white });
    add(this.head, face, plain);
    this.eyes = add(this.head, [-1, 1].flatMap((s) => [
      { geo: SMALL, matrix: M(s * 0.115, 0, 0, 0, 0, 0, 0.066, 0.07, 0.04), color: dark }, { geo: SMALL, matrix: M(s * 0.115, 0, 0.012, 0, 0, 0, 0.055, 0.058, 0.036), color: col(k.eye) },
      { geo: SMALL, matrix: M(s * 0.113, 0, 0.032, 0, 0, 0, 0.03, 0.04, 0.02), color: dark }, { geo: SMALL, matrix: M(s * 0.113 + 0.014, 0.02, 0.05, 0, 0, 0, 0.013, 0.013, 0.006), color: white }]), plain);
    this.eyes.position.set(0, 0.095, 0.225);
    this.jaw = add(this.head, [{ geo: SMALL, matrix: M(0, 0, 0, 0, 0, 0, 0.075, 0.06, 0.03), color: col('#7c1f3c') }, { geo: SMALL, matrix: M(0, -0.025, 0.012, 0, 0, 0, 0.045, 0.03, 0.025), color: col('#ff8fa8') }], plain);
    this.jaw.position.set(0, -0.125, 0.275);
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -0.14, 0.42); this.head.add(this.mouth); // dinner hangs here

    this.legs = [];
    for (const [x, z, f] of [[-0.2, 0.55, 1], [0.2, 0.55, 1], [-0.21, -0.6, 0], [0.21, -0.6, 0]]) {
      const hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(x, -0.08, z); knee.position.y = -0.4; hip.add(knee); this.body.add(hip);
      add(hip, [{ geo: BALL, matrix: M(0, -0.16, 0, 0, 0, 0, f ? 0.135 : 0.16, 0.3, f ? 0.16 : 0.2), color: top }], small);
      add(knee, [{ geo: BALL, matrix: M(0, -0.17, 0, 0, 0, 0, 0.095, 0.25, 0.105), color: top }, { geo: BALL, matrix: M(0, -0.37, 0.06, 0, 0, 0, 0.115, 0.075, 0.16), color: low }], small);
      this.legs.push({ hip, knee, x, front: f });
    }
    // eight links, the last one white: "follow me"
    this.tail = []; let at = this.body; const link = 0.165;
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group(); g.position.set(0, i ? 0 : 0.12, i ? -link : -0.9); at.add(g); at = g; this.tail.push(g);
      const r = 0.075 - i * 0.003;
      add(g, [{ geo: SMALL, matrix: M(0, 0, -link / 2, 0, 0, 0, r, r, link), color: i === 7 ? white : i > 4 && i % 2 ? col(k.spot) : top }], i > 4 ? plain : small);
    }
    this.gait = 0; this.walk = 0; this.crouch = 0; this.lie = 0; this.climb = 0; this.full = 0; this.sleepy = 0; this.party = 0; this.wild = 0; this.wag = 0; this.tailPh = 0;
    this.lookY = 0; this.lookX = 0; this.openFor = 0; this.open = 0; this.blinkT = 2; this.hopT = 9; this.ph = cub ? 2 : 0;
  }
  say(sec) { this.openFor = sec; }
  hop() { this.hopT = 0; }
  fade(o) { for (const m of this.mats) { m.transparent = o < 0.99; m.opacity = o; } }

  update(dt, t) {
    this.openFor -= dt; this.hopT += dt; this.blinkT -= dt;
    if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 3;
    this.open += ((this.openFor > 0 ? 1 : 0) - this.open) * Math.min(1, dt * 16);
    this.gait += dt * (this.walk * 9 + this.climb * 0);
    const { walk: w, crouch: c, lie: l, climb: u } = this, sw = Math.sin(this.gait), hop = this.hopT < 0.6 ? Math.sin(this.hopT / 0.6 * Math.PI) : 0;
    this.body.position.y = 0.9 - c * 0.3 - l * 0.58 + Math.abs(sw) * 0.04 * w + hop * 0.22;
    this.body.rotation.x = -hop * 0.1;
    this.body.rotation.z = this.party * Math.sin(t * 7) * 0.12;
    this.legs.forEach((g, i) => {
      const s = Math.sin(this.gait + (i === 0 || i === 3 ? 0 : Math.PI)), cs = Math.cos(this.gait + (i === 0 || i === 3 ? 0 : Math.PI)), side = Math.sign(g.x);
      const reach = Math.sin(this.gait + (i === 0 || i === 3 ? 0 : Math.PI));
      const dangle = 0.12 * Math.sin(t * 1.3 + i * 1.7 + this.ph) + this.party * 0.5 * Math.sin(t * 7 + i * 2);
      g.hip.position.x = g.x + side * l * 0.13;
      g.hip.rotation.x = (s * 0.55 * w + (g.front ? -0.75 : 0.75) * c) * (1 - l) * (1 - u) + u * (g.front ? -1.1 + reach * 0.45 : 0.5 + reach * 0.5) + l * (g.front ? -1.25 + dangle * 0.3 : 0.2 + dangle);
      g.hip.rotation.z = side * (l * 0.2 + u * 0.4);
      g.knee.rotation.x = (Math.max(0, cs) * 0.7 * w + (g.front ? 1.35 : -1.35) * c * 0.9) * (1 - l) * (1 - u) + u * (g.front ? 0.3 : 0.5) + l * 0.15;
    });
    // the swing keeps its own time, so a change of mood changes the pace and never the place
    this.wag += (Math.min(1, this.wild + w * 0.2) - this.wag) * Math.min(1, dt * 2.5); this.tailPh += dt * (1.3 + this.wag * 1.7); const wag = this.wag;
    this.tail.forEach((g, i) => {
      const k = i / 7;
      g.rotation.x = lerp(i < 3 ? 0.18 : -0.2, i < 3 ? -0.42 : 0.06, l) * (1 - u) + 0.05 * Math.sin(t * 1.7 - i * 0.6) - (i > 3 ? 0.12 : 0) * w;
      g.rotation.y = Math.sin(this.tailPh - i * 0.45 + this.ph) * (0.05 + 0.07 * k + wag * 0.08);
    });
    this.head.rotation.set(this.lookX + c * 0.1 + l * 0.08 + this.sleepy * 0.35 - u * 0.5 + 0.02 * Math.sin(t * 1.1), this.lookY, 0.06 * Math.sin(t * 0.9 + this.ph) + this.sleepy * 0.18);
    this.head.position.y = 0.36 - c * 0.18 - this.sleepy * 0.14;
    const g = 0.27 + this.full * 0.13;
    this.tummy.scale.set(g * 1.12, g, g * 1.75); this.tummy.position.set(0, -0.09 - this.full * 0.08, -0.12);
    const br = 1 + 0.018 * Math.sin(t * 1.9 + this.ph); this.inner.scale.set(1, br, 1);
    this.jaw.scale.setScalar(0.05 + this.open * 1.25); this.jaw.visible = this.open > 0.06;
    this.eyes.scale.y = this.blinkT < 0.12 ? 0.1 : Math.max(0.1, 1 - this.sleepy);
  }
}

// ---------- dinner: a steak with legs ----------
const outline = (bites) => {
  const pts = [];
  for (let i = 0; i < 96; i++) {
    const a = i / 96 * Math.PI * 2, slot = Math.floor(((a / (Math.PI * 2) + 0.03) % 1) * 7);
    let r = 0.6 + 0.09 * Math.sin(a * 2 + 0.6) + 0.045 * Math.sin(a * 3);
    if ((slot * 3) % 7 < bites) r = 0.2 + 0.035 * Math.abs(Math.sin(a * 13)); // teeth marks down to the bone
    pts.push(new THREE.Vector2(Math.cos(a) * r * 1.12, Math.sin(a) * r));
  }
  return pts;
};
export class Steak {
  constructor() {
    this.group = new THREE.Group(); this.inner = new THREE.Group(); this.group.add(this.inner);
    this.mat = gardenMat({ side: THREE.DoubleSide }, { self: 0.22 });
    this.meat = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.meat.castShadow = true; this.meat.position.y = 0.95; this.inner.add(this.meat);
    const parts = [], sock = [col('#ff5fa8'), col('#ffffff')], hoof = col('#3b2a30');
    this.legs = [];
    for (const [x, z] of [[-0.32, 0.1], [0.32, 0.1], [-0.3, -0.1], [0.3, -0.1]]) {
      const g = new THREE.Group(); g.position.set(x, 0.52, z);
      const m = new THREE.Mesh(mergeColored([
        { geo: new THREE.CylinderGeometry(0.045, 0.04, 0.44, 10), matrix: M(0, -0.2, 0), color: col('#d9a06a') },
        { geo: new THREE.CylinderGeometry(0.062, 0.062, 0.18, 12, 6), matrix: M(0, -0.32, 0), color: (v) => sock[v.y > 0.02 ? 0 : v.y > -0.04 ? 1 : 0] },
        { geo: SMALL, matrix: M(0, -0.45, 0.02, 0, 0, 0, 0.075, 0.06, 0.09), color: hoof }]), this.mat);
      m.castShadow = true; g.add(m); this.inner.add(g); this.legs.push(g);
    }
    this.ears = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.3, 1.45, 0);
      g.add(new THREE.Mesh(mergeColored([{ geo: SMALL, matrix: M(0, 0.16, 0, 0, 0, 0, 0.075, 0.19, 0.035), color: col('#d9a06a') }, { geo: SMALL, matrix: M(0, 0.15, 0.022, 0, 0, 0, 0.045, 0.14, 0.022), color: col('#ffc4b8') }]), this.mat));
      this.inner.add(g); this.ears.push([g, s]);
    }
    // from behind: a curly tail with a bow. From the front, and only while it is looking: two enormous eyes and a !
    this.bow = new THREE.Mesh(mergeColored([{ geo: new THREE.TorusGeometry(0.13, 0.04, 8, 20), matrix: M(0, 0.95, -0.27, 0, 1.2, 0), color: col('#d9a06a') }, ...[-1, 1].map((s) => ({ geo: SMALL, matrix: M(s * 0.17, 1.12, -0.2, 0, 0, s * 0.4, 0.17, 0.11, 0.05), color: col('#5fc8e8') })), { geo: SMALL, matrix: M(0, 1.12, -0.22, 0, 0, 0, 0.06), color: col('#ffffff') }]), this.mat); this.inner.add(this.bow);
    this.eyes = new THREE.Mesh(mergeColored([-1, 1].flatMap((s) => [{ geo: BALL, matrix: M(s * 0.25, 0.1, 0, 0, 0, 0, 0.25, 0.29, 0.16), color: col('#ffffff') }, { geo: SMALL, matrix: M(s * 0.23, 0.08, 0.12, 0, 0, 0, 0.12, 0.15, 0.07), color: col('#2a1f30') }, { geo: SMALL, matrix: M(s * 0.23 + 0.05, 0.15, 0.18, 0, 0, 0, 0.04), color: col('#ffffff') }])), this.mat); this.eyes.position.set(0, 1.3, 0.2);
    this.bang = new THREE.Mesh(mergeColored([{ geo: new THREE.CylinderGeometry(0.19, 0.12, 0.67, 14), matrix: M(0, 0.42, -0.14), color: col('#ffffff') }, { geo: SMALL, matrix: M(0, 0, -0.14, 0, 0, 0, 0.15), color: col('#ffffff') }, { geo: new THREE.CylinderGeometry(0.13, 0.06, 0.55, 14), matrix: M(0, 0.42, 0), color: col('#ff3b30') }, { geo: SMALL, matrix: M(0, 0, 0, 0, 0, 0, 0.09), color: col('#ff3b30') }]), this.mat); this.bang.position.set(0, 2.2, 0); this.inner.add(this.eyes, this.bang);
    this.trot = 0; this.alert = 0; this.limp = 0; this.peek = 0; this.peekNow = 0; this.ph = 0; this.setBites(0);
  }
  setBites(n) {
    this.bites = n; this.meat.geometry.dispose();
    const pts = outline(n), sh = new THREE.Shape(pts), rim = new THREE.Shape(pts.map((p) => p.clone().multiplyScalar(1.07)));
    const ex = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 });
    const red = col('#d8434e'), pale = col('#f08a86'), fat = col('#fff0dc'), bone = col('#fffaf0');
    const parts = [
      { geo: ex(rim, 0.13, 0.03), matrix: M(0, 0, -0.065), color: fat },
      { geo: ex(sh, 0.18, 0.02), matrix: M(0, 0, -0.09, 0, 0, 0, 0.93), color: (v) => _c.copy(red).lerp(pale, clamp(Math.sin(v.x * 11 + Math.sin(v.y * 9) * 1.6) * 3 - 1.9, 0, 1)) },
    ];
    for (const z of [-0.12, 0.12]) parts.push({ geo: BALL, matrix: M(0, 0.2, z, 0, 0, 0, 0.3, 0.07, 0.045), color: bone }, { geo: BALL, matrix: M(0, -0.02, z, 0, 0, 0, 0.065, 0.27, 0.045), color: bone });
    this.meat.geometry = mergeColored(parts);
    for (const [g] of this.ears) g.visible = n < 1; this.bow.visible = n < 1;
  }
  update(dt, t) {
    this.ph += dt * 13 * this.trot;
    this.peekNow += (this.peek - this.peekNow) * Math.min(1, dt * 14); const e = this.peekNow * 1.5; this.eyes.visible = this.bang.visible = e > 0.04; this.eyes.scale.setScalar(Math.max(0.01, e * (1 + 0.06 * Math.sin(t * 16)))); this.bang.scale.setScalar(Math.max(0.01, e * (1 + 0.14 * Math.sin(t * 9))));
    this.legs.forEach((g, i) => { g.rotation.x = Math.sin(this.ph + (i % 3 ? Math.PI : 0)) * 0.7 * this.trot + this.limp * (0.25 * Math.sin(t * 2.4 + i)); g.rotation.z = this.limp * 0.1 * Math.sin(t * 1.9 + i * 2); });
    this.inner.position.y = Math.abs(Math.sin(this.ph)) * 0.12 * this.trot;
    this.inner.rotation.z = Math.sin(this.ph) * 0.07 * this.trot;
    for (const [g, s] of this.ears) g.rotation.set(0, 0, -s * (0.75 - this.alert * 0.7 + this.limp * 0.9) + 0.06 * Math.sin(t * 3));
  }
}

// The pictures on the menu buttons, drawn with the game itself.
export function portraits(size = 260) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 30), out = {};
  for (const kind of Object.keys(KINDS)) {
    const scene = new THREE.Scene(), b = new Leopard(kind);
    scene.add(new THREE.HemisphereLight('#fff6e6', '#d9a878', 2.4)); const sun = new THREE.DirectionalLight('#fff0d0', 2); sun.position.set(2, 4, 4); scene.add(sun);
    b.group.rotation.y = -0.62; b.lookY = 0.45; b.blinkT = 9; b.update(0.001, 0.4); scene.add(b.group);
    if (KINDS[kind].cub) { const c = new Leopard(kind, { cub: true }); c.group.position.set(0.95, 0, 0.9); c.group.rotation.y = -0.3; c.blinkT = 9; c.update(0.001, 0.4); scene.add(c.group); }
    cam.position.set(0, 1.5, 6.4); cam.lookAt(0, 0.85, 0.2); r.render(scene, cam); out[kind] = r.domElement.toDataURL();
  }
  r.dispose(); return out;
}
