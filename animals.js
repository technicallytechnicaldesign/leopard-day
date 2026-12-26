// Everybody else: friends to find from the top of the tree, and visitors who would like some dinner.
import * as THREE from './vendor/three.module.js';
import { gardenMat } from './materials.js';
import { mergeColored, M, clamp } from './util.js';
import { groundHeight, PERCH, WATER, BRANCH, trunkR } from './savanna.js';

const BALL = new THREE.SphereGeometry(1, 20, 14), FINE = new THREE.SphereGeometry(1, 72, 56), TUBE = new THREE.CylinderGeometry(1, 1, 1, 14), CONE = new THREE.ConeGeometry(1, 1, 14);
const col = (h) => new THREE.Color(h), DARK = col('#2a1f30'), WHITE = col('#ffffff');
const b = (c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => ({ geo: BALL, matrix: M(x, y, z, rx, ry, rz, sx, sy, sz), color: typeof c === 'string' ? col(c) : c });
const s = (geo, c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => ({ ...b(c, x, y, z, sx, sy, sz, rx, ry, rz), geo });
const eyes = (x, y, z, r) => [-1, 1].flatMap((k) => [b(WHITE, k * x, y, z, r, r * 1.1, r * 0.7), b(DARK, k * x, y, z + r * 0.45, r * 0.6, r * 0.7, r * 0.4), b(WHITE, k * x + r * 0.2, y + r * 0.3, z + r * 0.8, r * 0.18)]);
const MAT = gardenMat({ side: THREE.DoubleSide }, { self: 0.18 });
const mesh = (parts) => { const m = new THREE.Mesh(mergeColored(parts), MAT); m.castShadow = true; return m; };
const legs = (c, foot, x, z, h, r) => [[-x, z], [x, z], [-x, -z], [x, -z]].flatMap(([a, d]) => [s(TUBE, c, a, h / 2, d, r, h, r), b(foot, a, 0.1, d + r * 0.3, r * 1.25, 0.13, r * 1.4)]);
const _c = new THREE.Color();

const MAKE = {
  giraffe() { // with a scarf, because that is a lot of neck to keep warm
    const gold = col('#f5c45e'), brown = col('#b06a34'), pat = (v) => (Math.sin(v.x * 7 + 1) + Math.sin(v.y * 8 + v.z * 3) + Math.sin(v.z * 9) > 0.35 ? brown : gold);
    const h = new THREE.Group(); h.position.set(0, 5.5, 1.75);
    h.add(mesh([b(gold, 0, 0, 0.1, 0.32, 0.3, 0.42), b('#fbe3b0', 0, -0.1, 0.5, 0.22, 0.18, 0.26), b(DARK, -0.08, -0.04, 0.74, 0.03), b(DARK, 0.08, -0.04, 0.74, 0.03), ...eyes(0.24, 0.1, 0.3, 0.1),
      ...[-1, 1].flatMap((k) => [s(TUBE, gold, k * 0.12, 0.4, 0, 0.035, 0.35, 0.035), b(brown, k * 0.12, 0.6, 0, 0.07), b(gold, k * 0.4, 0.18, -0.05, 0.2, 0.08, 0.05, 0, 0, k * 0.3)])]));
    const g = new THREE.Group(); g.add(h, mesh([s(FINE, pat, 0, 2.6, 0, 0.7, 0.72, 1.15), s(new THREE.CylinderGeometry(0.2, 0.42, 3.2, 32, 60), pat, 0, 4.05, 1.25, 1, 1, 1, 0.34), ...legs(gold, '#6b4a3a', 0.38, 0.75, 2.4, 0.13),
      ...[0, 1, 2].map((i) => s(new THREE.TorusGeometry(0.34, 0.11, 8, 20), i % 2 ? '#ffffff' : '#ff4f6d', 0, 3.5 + i * 0.17, 1.06 + i * 0.06, 1, 1, 1, Math.PI / 2 + 0.34)), b('#ff4f6d', 0.32, 3.1, 1.25, 0.13, 0.5, 0.07, 0, 0, 0.2)]));
    g.userData.head = h; return g;
  },
  elephant() { // in a rubber ring
    const grey = '#a9adc4', h = new THREE.Group(); h.position.set(0, 2.5, 1.35);
    const trunk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.1, 0.55], [0, -0.7, 0.95], [0, -0.9, 1.35], [0, -0.35, 1.6], [0, 0.1, 1.55]].map((p) => new THREE.Vector3(...p))), 20, 0.17, 10);
    h.add(mesh([b(grey, 0, 0.1, 0.15, 0.68, 0.7, 0.62), s(trunk, grey, 0, 0, 0, 1), ...eyes(0.34, 0.22, 0.62, 0.11), ...[-1, 1].flatMap((k) => [b(grey, k * 0.95, 0.15, -0.1, 0.62, 0.72, 0.1, 0, k * 0.35), b('#e3b3c2', k * 0.96, 0.12, -0.02, 0.45, 0.54, 0.08, 0, k * 0.35), s(CONE, '#fffaf0', k * 0.28, -0.35, 0.85, 0.08, 0.5, 0.08, 1.9)])]));
    const g = new THREE.Group(), ring = (v) => (Math.sin(Math.atan2(v.y, v.x) * 5) > 0 ? _c.set('#ff5f7e') : _c.set('#ffffff'));
    g.add(h, mesh([b(grey, 0, 1.9, 0, 1.12, 1.1, 1.45), ...legs(grey, '#8a8ea8', 0.6, 0.75, 1.5, 0.32), s(new THREE.TorusGeometry(1.2, 0.28, 12, 40), ring, 0, 1.7, -0.1, 1, 1, 1, Math.PI / 2), s(TUBE, grey, 0, 1.7, -1.55, 0.04, 0.9, 0.04, 0.2)]));
    g.userData.head = h; return g;
  },
  zebra() { // still in its nightcap
    const st = (v) => (Math.sin(v.z * 13 + Math.abs(v.x) * 3 + v.y * 2) > 0 ? WHITE : DARK), h = new THREE.Group(); h.position.set(0, 1.95, 1.1);
    h.add(mesh([s(FINE, st, 0, 0, 0.1, 0.23, 0.26, 0.42, 0.4), b('#5a4a5c', 0, -0.2, 0.48, 0.17, 0.15, 0.17), ...eyes(0.17, 0.08, 0.27, 0.08), b(WHITE, -0.17, 0.32, -0.1, 0.07, 0.16, 0.04), b(WHITE, 0.17, 0.32, -0.1, 0.07, 0.16, 0.04),
      s(CONE, (v) => (Math.sin(v.y * 20) > 0 ? _c.set('#6aa8ff') : _c.set('#ffffff')), 0.1, 0.52, -0.06, 0.2, 0.6, 0.2, 0, 0, -0.45), b(WHITE, 0.27, 0.82, -0.06, 0.09)]));
    const g = new THREE.Group(); g.add(h, mesh([s(FINE, st, 0, 1.25, 0, 0.45, 0.47, 0.85), s(new THREE.CylinderGeometry(0.18, 0.3, 0.9, 24, 30), st, 0, 1.65, 0.85, 1, 1, 1, 0.55), ...legs(WHITE, DARK, 0.24, 0.55, 1, 0.085), s(TUBE, DARK, 0, 1.15, -0.9, 0.04, 0.7, 0.04, 0.25)]));
    g.userData.head = h; return g;
  },
  hippo() { // bath time
    const p = '#a98aa8', h = new THREE.Group(); h.position.set(0, 0.55, 0.9);
    h.add(mesh([b(p, 0, 0.1, 0, 0.62, 0.52, 0.55), b('#c9a0b4', 0, -0.05, 0.55, 0.62, 0.38, 0.45), b(DARK, -0.2, 0.2, 0.86, 0.06), b(DARK, 0.2, 0.2, 0.86, 0.06), ...eyes(0.3, 0.52, 0.2, 0.13), b(p, -0.42, 0.6, -0.1, 0.13), b(p, 0.42, 0.6, -0.1, 0.13),
      b((v) => (Math.sin(v.x * 12) * Math.sin(v.z * 12) > 0.3 ? _c.set('#ff6fb1') : _c.set('#d6f3ff')), 0, 0.68, -0.18, 0.52, 0.36, 0.45)]));
    const g = new THREE.Group(); g.add(h, mesh([b(p, 0, 0.35, -0.6, 1, 0.75, 1.4), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => b('#f4fbff', Math.cos(i * 0.8) * (1.2 + 0.2 * (i % 2)), 0.12, Math.sin(i * 0.8) * 1.7 - 0.4, 0.24 + 0.08 * (i % 3)))])); g.userData.head = h; return g;
  },
  flamingo() { // one welly is enough when you only stand on one leg
    const pink = '#ff86ae', h = new THREE.Group(); h.position.set(0, 2.55, 0.62);
    h.add(mesh([b(pink, 0, 0, 0, 0.17, 0.17, 0.2), s(CONE, '#fff0e0', 0, -0.06, 0.25, 0.07, 0.24, 0.07, 1.9), b(DARK, 0, -0.14, 0.35, 0.05, 0.06, 0.05), ...eyes(0.11, 0.05, 0.12, 0.05)]));
    const neck = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 1.7, 0.4], [0, 1.95, 0.85], [0, 2.3, 0.5], [0, 2.55, 0.6]].map((p) => new THREE.Vector3(...p))), 18, 0.075, 8);
    const g = new THREE.Group(); g.add(h, mesh([b(pink, 0, 1.6, 0, 0.36, 0.34, 0.55), b('#ff5f94', 0, 1.62, -0.4, 0.25, 0.18, 0.35), s(neck, pink, 0, 0, 0, 1), s(TUBE, '#ff6f8f', 0.08, 0.75, 0, 0.035, 1.4, 0.035), s(TUBE, '#ff6f8f', -0.1, 1.2, 0.15, 0.03, 0.6, 0.03, 1), s(TUBE, '#ffd23f', 0.08, 0.28, 0, 0.12, 0.5, 0.12), b('#ffd23f', 0.08, 0.08, 0.1, 0.13, 0.1, 0.22)])); g.userData.head = h; return g;
  },
  penguin() { // very lost, with a suitcase
    const ink = '#3a3f5c', h = new THREE.Group(); h.position.set(0, 1.45, 0);
    h.add(mesh([b(ink, 0, 0, 0, 0.32, 0.3, 0.3), b(WHITE, 0, -0.04, 0.13, 0.24, 0.2, 0.2), s(CONE, '#ffa53b', 0, -0.04, 0.4, 0.08, 0.24, 0.08, Math.PI / 2), ...eyes(0.12, 0.07, 0.27, 0.07), b('#f7e08a', 0, 0.24, 0, 0.5, 0.05, 0.5), b('#f7e08a', 0, 0.32, 0, 0.25, 0.16, 0.25)]));
    const g = new THREE.Group(); g.add(h, mesh([b(ink, 0, 0.75, 0, 0.46, 0.68, 0.42), b(WHITE, 0, 0.7, 0.12, 0.36, 0.58, 0.35), b(ink, -0.5, 0.85, 0, 0.1, 0.4, 0.2, 0, 0, -0.35), b(ink, 0.52, 0.8, 0, 0.1, 0.42, 0.2, 0, 0, 0.25), b('#ffa53b', -0.18, 0.06, 0.15, 0.17, 0.07, 0.25), b('#ffa53b', 0.18, 0.06, 0.15, 0.17, 0.07, 0.25),
      s(new THREE.BoxGeometry(1, 1, 1), '#c9603f', 0.85, 0.32, 0.05, 0.3, 0.55, 0.75), s(new THREE.BoxGeometry(1, 1, 1), '#ffd23f', 0.85, 0.32, 0.05, 0.31, 0.57, 0.1), s(new THREE.TorusGeometry(0.12, 0.03, 8, 16), '#6b3a2a', 0.85, 0.64, 0.05, 1, 1, 1, 0, Math.PI / 2)])); g.userData.head = h; return g;
  },
};
// where to look (degrees round from straight along the branch) and how far
const FRIENDS = [
  { id: 'giraffe', side: 0.5, a: 14, r: 19, h: 6.4, word: { da: 'giraf', en: 'giraffe', swatch: '#f5c45e', icon: '\u{1F992}' }, sound: 'hum' },
  { id: 'elephant', side: 0.5, a: -24, r: 23, h: 4, word: { da: 'elefant', en: 'elephant', swatch: '#a9adc4', icon: '\u{1F418}' }, sound: 'trumpet' },
  { id: 'zebra', side: 0.8, a: 50, r: 16, h: 3.3, word: { da: 'zebra', en: 'zebra', swatch: '#5a4a5c', icon: '\u{1F993}' }, sound: 'whinny' },
  { id: 'hippo', x: WATER.x - 0.5, z: WATER.z + 0.5, size: 1.25, h: 2.2, word: { da: 'flodhest', en: 'hippo', swatch: '#c9a0b4', icon: '\u{1F99B}' }, sound: 'splash' },
  { id: 'flamingo', x: WATER.x - 7, z: WATER.z + 1.5, size: 1.15, h: 3.3, word: { da: 'flamingo', en: 'flamingo', swatch: '#ff86ae', icon: '\u{1F9A9}' }, sound: 'quack' },
  { id: 'penguin', a: 80, r: 12, size: 1.1, h: 2.4, word: { da: 'faret vild!', en: 'very lost!', swatch: '#6aa8ff', icon: '\u{1F427}' }, sound: 'quack' },
].map((f) => ({ ...f, x: f.x ?? PERCH.x + Math.cos(f.a * Math.PI / 180) * f.r, z: f.z ?? PERCH.z + Math.sin(f.a * Math.PI / 180) * f.r }));
export const PLACES = FRIENDS.map((f) => [f.x, f.z]);

export class Friends {
  constructor(scene) {
    this.list = FRIENDS.map((f) => {
      const g = MAKE[f.id](); g.scale.setScalar(f.size || 1); g.position.set(f.x, f.id === 'hippo' ? 0 : groundHeight(f.x, f.z), f.z); g.rotation.y = Math.atan2(PERCH.x - f.x, PERCH.z - f.z) + 0.35 + (f.side || 0); scene.add(g);
      return { ...f, g, turn: g.rotation.y, found: false, hopT: 9, top: new THREE.Vector3(f.x, f.h, f.z) };
    });
  }
  reset() { for (const f of this.list) f.found = false; }
  update(dt, t) {
    for (const f of this.list) {
      f.hopT += dt; const k = f.hopT < 2 ? Math.exp(-f.hopT * 1.6) * Math.abs(Math.sin(f.hopT * 7)) : 0, z = f.size || 1;
      f.g.position.y = (f.id === 'hippo' ? 0.05 * Math.sin(t * 1.4) : groundHeight(f.x, f.z)) + k * 0.9; f.g.scale.set(z, z * (1 + 0.012 * Math.sin(t * 1.7 + f.x)), z);
      f.g.rotation.y = f.turn - (f.hopT < 3 ? 0.35 : 0) + (f.id === 'penguin' ? 0.5 * Math.sin(t * 0.8) : 0);
      f.g.userData.head.rotation.set(0.07 * Math.sin(t * 1.1 + f.z), 0.22 * Math.sin(t * 0.6 + f.x), 0);
    }
  }
}

// ---------- visitors who can smell dinner ----------
function beast({ fur, mane, snout, spots }) {
  const f = col(fur), sp = (v) => (spots && Math.sin(v.x * 9 + 2) * Math.sin(v.y * 8) * Math.sin(v.z * 10 + 1) > 0.28 ? col('#6b4a3a') : f), g = new THREE.Group(), h = new THREE.Group(), body = new THREE.Group(); h.position.set(0, spots ? 1.42 : 1.35, 0.95);
  h.add(mesh([...(mane ? Array.from({ length: 13 }, (_, i) => b('#a8562c', Math.cos(i * 0.483) * 0.42, 0.04 + Math.sin(i * 0.483) * 0.42, -0.1, 0.2, 0.2, 0.22)) : []), b(f, 0, 0, 0, 0.33, 0.31, 0.32), b(snout, 0, -0.1, 0.32, 0.18, 0.15, 0.24), b(DARK, 0, -0.03, 0.55, 0.07, 0.05, 0.05), ...eyes(0.13, 0.1, 0.27, 0.085),
    ...[-1, 1].map((k) => b(f, k * 0.26, 0.32, -0.02, 0.12, spots ? 0.17 : 0.12, 0.05, 0, 0, -k * 0.3)), b('#ff8fa8', 0.05, -0.24, 0.42, 0.06, 0.11, 0.03, 0.5)]));
  body.add(h, mesh([b(sp, 0, spots ? 1.05 : 0.98, 0.35, 0.4, 0.44, 0.55), b(sp, 0, spots ? 0.88 : 0.95, -0.4, 0.36, 0.36, 0.6), b(sp, 0, 1.25, 0.72, 0.24, 0.27, 0.3), s(TUBE, f, 0, 0.8, -1.05, 0.04, spots ? 0.4 : 0.8, 0.04, 0.4), b(mane ? '#a8562c' : '#4a3038', 0, spots ? 0.6 : 0.42, spots ? -1.16 : -1.24, 0.1, 0.15, 0.1)]));
  g.add(body); const L = [];
  for (const [x, z] of [[-0.22, 0.55], [0.22, 0.55], [-0.2, -0.65], [0.2, -0.65]]) { const l = new THREE.Group(); l.position.set(x, 0.75, z); l.add(mesh([s(TUBE, f, 0, -0.33, 0, 0.09, 0.7, 0.09), b(f, 0, -0.68, 0.05, 0.12, 0.08, 0.16)])); body.add(l); L.push(l); }
  g.userData = { head: h, legs: L, body }; return g;
}
const ladder = () => mesh([...[-0.55, 0.55].map((x) => s(TUBE, '#ff5fa8', x, 1.3, 0, 0.07, 2.6, 0.07)), ...[0, 1, 2, 3, 4].map((i) => s(TUBE, '#ffd23f', 0, 0.3 + i * 0.5, 0, 0.05, 1.1, 0.05, 0, 0, Math.PI / 2))]);
const trampoline = () => mesh([s(TUBE, '#3a3f5c', 0, 0.5, 0, 1.05, 0.04, 1.05), s(new THREE.TorusGeometry(1.1, 0.11, 10, 36), '#ff5fa8', 0, 0.52, 0, 1, 1, 1, Math.PI / 2), ...[0, 1, 2, 3].map((i) => s(TUBE, '#ffd23f', Math.cos(i * 1.57 + 0.8), 0.25, Math.sin(i * 1.57 + 0.8), 0.05, 0.5, 0.05))]);

export class Visitors {
  constructor(scene) {
    this.scene = scene; this.kinds = [
      { id: 'ladder', g: beast({ fur: '#c9a576', snout: '#6b4a3a', spots: true }), prop: ladder(), x: 3.2, z: 1.5, sec: 6 },
      { id: 'lion', g: beast({ fur: '#eab35a', snout: '#fbe6c0', mane: true }), prop: null, x: 0.2, z: 1.6, sec: 6 },
      { id: 'bounce', g: beast({ fur: '#c9a576', snout: '#6b4a3a', spots: true }), prop: trampoline(), x: 4, z: 1.7, sec: 7 },
    ];
    for (const k of this.kinds) { k.g.visible = false; scene.add(k.g); if (k.prop) { k.prop.visible = false; scene.add(k.prop); } }
    this.now = null;
  }
  send(i) { const k = this.kinds[i % 3]; this.now = k; k.t = 0; k.state = 'come'; k.px = 15; k.hit = 0; k.g.visible = true; k.g.rotation.set(0, 0, 0); k.g.userData.body.rotation.set(0, 0, 0); if (k.prop) k.prop.visible = true; return k; }
  scare() { const k = this.now; if (!k || k.state === 'flee' || k.state === 'leave') return false; k.state = 'flee'; k.t = 0; k.y0 = k.g.position.y; return true; }
  clear() { for (const k of this.kinds) { k.g.visible = false; if (k.prop) k.prop.visible = false; } this.now = null; }
  // say(event): boing, scratch, fail, gone
  update(dt, t, say) {
    const k = this.now; if (!k) return; k.t += dt;
    const { head, legs: L, body } = k.g.userData, run = k.state !== 'try'; let y = 0, z = k.z;
    L.forEach((l, i) => { l.rotation.x = run ? Math.sin(t * (k.state === 'flee' ? 26 : 13) + (i % 3 ? Math.PI : 0)) * 0.75 : 0; });
    head.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0); body.position.y = 0;
    if (k.state === 'come') {
      k.px = Math.max(k.x, k.px - dt * 5.2); k.g.rotation.y = -Math.PI / 2; if (k.prop) { k.prop.position.set(k.px + (k.id === 'ladder' ? 0 : 0), k.id === 'ladder' ? 1.7 : 1.5, z); k.prop.rotation.set(0, 0, k.id === 'ladder' ? 1.35 : 0.1); if (k.id === 'ladder') k.prop.position.x += 1.2; }
      if (k.px <= k.x) { k.state = 'try'; k.t = 0; say('try', k); }
    } else if (k.state === 'try') {
      const u = k.t;
      if (k.id === 'ladder') { // up all five rungs, and still nowhere near
        k.g.rotation.y = Math.PI; k.prop.position.set(k.x, 0, 0.75); k.prop.rotation.set(0.12, 0, 0); const up = clamp((u - 0.4) / 2, 0, 1), dn = clamp((u - 4.6) / 0.35, 0, 1);
        y = 1.55 * up * (1 - dn); body.rotation.x = -1.15 * up * (1 - dn); z = k.z + 0.1; L.forEach((l, i) => { l.rotation.x = up < 1 ? Math.sin(u * 12 + i * 2) * 0.6 : i < 2 ? -1.6 + 0.6 * Math.sin(u * 15 + i * 3) : 0; }); if (dn >= 1 && !k.hit) { k.hit = 1; say('thud', k); }
      } else if (k.id === 'lion') { // a little way up, and all the way down
        const n = u % 2.9, up = clamp(n / 1.2, 0, 1), dn = clamp((n - 1.6) / 1, 0, 1); k.g.rotation.y = Math.PI; y = 1.7 * up * (1 - dn); z = trunkR(y) + 0.62; body.rotation.x = -1.35 * Math.min(1, up * 2) * (1 - Math.max(0, dn * 5 - 4));
        L.forEach((l, i) => { l.rotation.x = -0.7 + 0.5 * Math.sin(u * (dn > 0 && dn < 1 ? 40 : 12) + i * 2); }); if (dn > 0 && dn < 1 && k.hit !== Math.floor(u / 2.9) + 1) { k.hit = Math.floor(u / 2.9) + 1; say('scratch', k); }
      } else { // so close, every single time
        k.prop.position.set(k.x, 0, z); k.prop.rotation.set(0, 0, 0); const n = (u % 1.15) / 1.15, h = 1.2 + Math.min(2.1, u * 0.6); y = 0.5 + 4 * n * (1 - n) * h; k.g.rotation.y = Math.PI * 0.12; body.rotation.x = -0.5 * Math.sin(n * Math.PI); L.forEach((l, i) => { l.rotation.x = Math.sin(n * Math.PI) * (i < 2 ? -2.2 : 0.9); });
        k.prop.scale.y = 1 - 0.25 * Math.max(0, 1 - n * 6); if (k.hit !== Math.floor(u / 1.15) + 1) { k.hit = Math.floor(u / 1.15) + 1; say('boing', k); }
      }
      head.rotation.x = -0.35; if (u > k.sec) { k.state = 'leave'; k.t = 0; say('fail', k); }
    } else {
      const fast = k.state === 'flee', hop = fast ? Math.max(0, 1 - k.t / 0.5) : 0; y = fast ? (k.y0 || 0) * hop + Math.sin(Math.min(1, k.t / 0.4) * Math.PI) * 0.8 : 0;
      if (!fast || k.t > 0.35) k.px += dt * (fast ? 11 : 3.4); k.g.rotation.y = Math.PI / 2; head.rotation.x = fast ? 0 : 0.5; z = k.z + 0.5;
      if (k.px > 17) { k.g.visible = false; if (k.prop) k.prop.visible = false; this.now = null; say('gone', k); return; }
    }
    k.g.position.set(k.px, y, z);
  }
}
