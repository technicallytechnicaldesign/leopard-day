// Everybody who can turn up, built from balls, tubes and cones, facing +z with their feet at y = 0.
import * as THREE from './vendor/three.module.js';
import { gardenMat } from './materials.js';
import { mergeColored, M } from './util.js';

const BALL = new THREE.SphereGeometry(1, 20, 14), FINE = new THREE.SphereGeometry(1, 72, 56), TUBE = new THREE.CylinderGeometry(1, 1, 1, 14), CONE = new THREE.ConeGeometry(1, 1, 14);
const col = (h) => new THREE.Color(h), DARK = col('#2a1f30'), WHITE = col('#ffffff');
const b = (c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => ({ geo: BALL, matrix: M(x, y, z, rx, ry, rz, sx, sy, sz), color: typeof c === 'string' ? col(c) : c });
const s = (geo, c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => ({ ...b(c, x, y, z, sx, sy, sz, rx, ry, rz), geo });
const eyes = (x, y, z, r) => [-1, 1].flatMap((k) => [b(WHITE, k * x, y, z, r, r * 1.1, r * 0.7), b(DARK, k * x, y, z + r * 0.45, r * 0.6, r * 0.7, r * 0.4), b(WHITE, k * x + r * 0.2, y + r * 0.3, z + r * 0.8, r * 0.18)]);
const MAT = gardenMat({ side: THREE.DoubleSide }, { self: 0.18 });
const mesh = (parts) => { const m = new THREE.Mesh(mergeColored(parts), MAT); m.castShadow = true; return m; };
const legs = (c, foot, x, z, h, r) => [[-x, z], [x, z], [-x, -z], [x, -z]].flatMap(([a, d]) => [s(TUBE, c, a, h / 2, d, r, h, r), b(foot, a, 0.1, d + r * 0.3, r * 1.25, 0.13, r * 1.4)]);
// the same legs, but each one can swing
const walkers = (g, c, foot, x, z, h, r) => { g.userData.legs = [[-x, z], [x, z], [-x, -z], [x, -z]].map(([a, d]) => { const l = new THREE.Group(); l.position.set(a, h, d); l.add(mesh([s(TUBE, c, 0, -h / 2, 0, r, h, r), b(foot, 0, 0.1 - h, r * 0.3, r * 1.25, 0.13, r * 1.4)])); g.add(l); return l; }); };
const shades = (x, y, z, r) => [b(DARK, -x, y, z, r, r * 0.8, r * 0.4), b(DARK, x, y, z, r, r * 0.8, r * 0.4), s(TUBE, '#ff5fa8', 0, y + r * 0.5, z, r * 0.2, x * 2 + r * 1.6, r * 0.2, 0, 0, Math.PI / 2)];
const tube = (pts, r, n = 18) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 9);
const ring = (R, r) => new THREE.TorusGeometry(R, r, 9, 30), BOX = new THREE.BoxGeometry(1, 1, 1);
const _c = new THREE.Color();

const KIT = {
  case: () => [s(new THREE.BoxGeometry(1, 1, 1), '#c9603f', 0.85, 0.32, 0.05, 0.3, 0.55, 0.75), s(new THREE.BoxGeometry(1, 1, 1), '#ffd23f', 0.85, 0.32, 0.05, 0.31, 0.57, 0.1), s(new THREE.TorusGeometry(0.12, 0.03, 8, 16), '#6b3a2a', 0.85, 0.64, 0.05, 1, 1, 1, 0, Math.PI / 2)],
  sledge: () => [...[-0.2, 0.2].map((k) => s(tube([[0.9 + k, 0.05, 0.1], [0.9 + k, 1.2, 0.1], [0.9 + k, 1.55, 0.4]], 0.05), '#c9603f', 0, 0, 0, 1)), ...[0.3, 0.6, 0.9, 1.2].map((y) => s(BOX, '#ffd23f', 0.9, y, 0.16, 0.62, 0.2, 0.06)), s(ring(0.3, 0.1), '#ff4f6d', 0, 1.2, 0, 1, 1, 1, Math.PI / 2)],
  beach: () => [s(ring(0.55, 0.17), (v) => (Math.sin(Math.atan2(v.y, v.x) * 5) > 0 ? _c.set('#ffd23f') : _c.set('#ff5fa8')), 0, 0.62, 0, 1, 1, 1, Math.PI / 2), s(TUBE, '#fffaf0', 1.15, 1.3, -0.2, 0.05, 2.6, 0.05), s(CONE, (v) => (Math.sin(Math.atan2(v.z, v.x) * 4) > 0 ? _c.set('#5fc8e8') : _c.set('#ffffff')), 1.15, 2.6, -0.2, 1.05, 0.55, 1.05)],
  map: () => [s(BOX, (v) => (v.x * v.y > 0 ? _c.set('#7fc48a') : _c.set('#d8f0ff')), 0, 0.85, 0.62, 1.15, 0.72, 0.03, -0.35), b('#ff4f6d', 0.25, 1.0, 0.6, 0.07)],
};
export const MAKE = {
  giraffe() { // with a scarf, because that is a lot of neck to keep warm
    const gold = col('#f5c45e'), brown = col('#b06a34'), pat = (v) => (Math.sin(v.x * 7 + 1) + Math.sin(v.y * 8 + v.z * 3) + Math.sin(v.z * 9) > 0.35 ? brown : gold);
    const h = new THREE.Group(); h.position.set(0, 5.5, 1.75);
    h.add(mesh([b(gold, 0, 0, 0.1, 0.32, 0.3, 0.42), b('#fbe3b0', 0, -0.1, 0.5, 0.22, 0.18, 0.26), b(DARK, -0.08, -0.04, 0.74, 0.03), b(DARK, 0.08, -0.04, 0.74, 0.03), ...eyes(0.24, 0.1, 0.3, 0.1),
      ...[-1, 1].flatMap((k) => [s(TUBE, gold, k * 0.12, 0.4, 0, 0.035, 0.35, 0.035), b(brown, k * 0.12, 0.6, 0, 0.07), b(gold, k * 0.4, 0.18, -0.05, 0.2, 0.08, 0.05, 0, 0, k * 0.3)])]));
    const g = new THREE.Group(); g.add(h, mesh([s(FINE, pat, 0, 2.6, 0, 0.7, 0.72, 1.15), s(new THREE.CylinderGeometry(0.2, 0.42, 3.2, 32, 60), pat, 0, 4.05, 1.25, 1, 1, 1, 0.34),
      ...[0, 1, 2].map((i) => s(new THREE.TorusGeometry(0.34, 0.11, 8, 20), i % 2 ? '#ffffff' : '#ff4f6d', 0, 3.5 + i * 0.17, 1.06 + i * 0.06, 1, 1, 1, Math.PI / 2 + 0.34)), b('#ff4f6d', 0.32, 3.1, 1.25, 0.13, 0.5, 0.07, 0, 0, 0.2)]));
    walkers(g, gold, '#6b4a3a', 0.38, 0.75, 2.4, 0.13); g.userData.head = h; return g;
  },
  elephant() { // in a rubber ring
    const grey = '#a9adc4', h = new THREE.Group(); h.position.set(0, 2.5, 1.35);
    const trunk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.1, 0.55], [0, -0.7, 0.95], [0, -0.9, 1.35], [0, -0.35, 1.6], [0, 0.1, 1.55]].map((p) => new THREE.Vector3(...p))), 20, 0.17, 10);
    h.add(mesh([b(grey, 0, 0.1, 0.15, 0.68, 0.7, 0.62), s(trunk, grey, 0, 0, 0, 1), ...eyes(0.34, 0.22, 0.62, 0.11), ...[-1, 1].flatMap((k) => [b(grey, k * 0.95, 0.15, -0.1, 0.62, 0.72, 0.1, 0, k * 0.35), b('#e3b3c2', k * 0.96, 0.12, -0.02, 0.45, 0.54, 0.08, 0, k * 0.35), s(CONE, '#fffaf0', k * 0.28, -0.35, 0.85, 0.08, 0.5, 0.08, 1.9)])]));
    const g = new THREE.Group(), ring = (v) => (Math.sin(Math.atan2(v.y, v.x) * 5) > 0 ? _c.set('#ff5f7e') : _c.set('#ffffff'));
    g.add(h, mesh([b(grey, 0, 1.9, 0, 1.12, 1.1, 1.45), s(new THREE.TorusGeometry(1.2, 0.28, 12, 40), ring, 0, 1.7, -0.1, 1, 1, 1, Math.PI / 2), s(TUBE, grey, 0, 1.7, -1.55, 0.04, 0.9, 0.04, 0.2)]));
    walkers(g, grey, '#8a8ea8', 0.6, 0.75, 1.5, 0.32); g.userData.head = h; return g;
  },
  zebra() { // still in its nightcap
    const st = (v) => (Math.sin(v.z * 13 + Math.abs(v.x) * 3 + v.y * 2) > 0 ? WHITE : DARK), h = new THREE.Group(); h.position.set(0, 1.95, 1.1);
    h.add(mesh([s(FINE, st, 0, 0, 0.1, 0.23, 0.26, 0.42, 0.4), b('#5a4a5c', 0, -0.2, 0.48, 0.17, 0.15, 0.17), ...eyes(0.17, 0.08, 0.27, 0.08), b(WHITE, -0.17, 0.32, -0.1, 0.07, 0.16, 0.04), b(WHITE, 0.17, 0.32, -0.1, 0.07, 0.16, 0.04),
      s(CONE, (v) => (Math.sin(v.y * 20) > 0 ? _c.set('#6aa8ff') : _c.set('#ffffff')), 0.1, 0.52, -0.06, 0.2, 0.6, 0.2, 0, 0, -0.45), b(WHITE, 0.27, 0.82, -0.06, 0.09)]));
    const g = new THREE.Group(); g.add(h, mesh([s(FINE, st, 0, 1.25, 0, 0.45, 0.47, 0.85), s(new THREE.CylinderGeometry(0.18, 0.3, 0.9, 24, 30), st, 0, 1.65, 0.85, 1, 1, 1, 0.55), s(TUBE, DARK, 0, 1.15, -0.9, 0.04, 0.7, 0.04, 0.25)]));
    walkers(g, WHITE, DARK, 0.24, 0.55, 1, 0.085); g.userData.head = h; return g;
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
  penguin(kit = 'case') { // very lost, and packed for something else every time
    const ink = '#3a3f5c', h = new THREE.Group(); h.position.set(0, 1.45, 0);
    h.add(mesh([b(ink, 0, 0, 0, 0.32, 0.3, 0.3), b(WHITE, 0, -0.04, 0.13, 0.24, 0.2, 0.2), s(CONE, '#ffa53b', 0, -0.04, 0.4, 0.08, 0.24, 0.08, Math.PI / 2), ...eyes(0.12, 0.07, 0.27, 0.07), b('#f7e08a', 0, 0.24, 0, 0.5, 0.05, 0.5), b('#f7e08a', 0, 0.32, 0, 0.25, 0.16, 0.25)]));
    const g = new THREE.Group(); g.add(h, mesh([b(ink, 0, 0.75, 0, 0.46, 0.68, 0.42), b(WHITE, 0, 0.7, 0.12, 0.36, 0.58, 0.35), b(ink, -0.5, 0.85, 0, 0.1, 0.4, 0.2, 0, 0, -0.35), b(ink, 0.52, 0.8, 0, 0.1, 0.42, 0.2, 0, 0, 0.25), b('#ffa53b', -0.18, 0.06, 0.15, 0.17, 0.07, 0.25), b('#ffa53b', 0.18, 0.06, 0.15, 0.17, 0.07, 0.25),
      ...KIT[kit]()])); g.userData.head = h; return g;
  },
  rhino() { // ballet practice
    const g = new THREE.Group(), h = new THREE.Group(), grey = '#9c9aa8'; h.position.set(0, 1.35, 1.2);
    h.add(mesh([b(grey, 0, 0, 0.1, 0.42, 0.44, 0.5), b(grey, 0, -0.14, 0.6, 0.32, 0.28, 0.38), s(CONE, '#fff3dc', 0, 0.36, 0.82, 0.12, 0.75, 0.12, 0.3), s(CONE, '#fff3dc', 0, 0.42, 0.42, 0.09, 0.35, 0.09, 0.15), ...eyes(0.3, 0.14, 0.42, 0.09), ...[-1, 1].map((k) => b(grey, k * 0.3, 0.5, -0.1, 0.1, 0.2, 0.06, 0, 0, -k * 0.3))]));
    g.add(h, mesh([b(grey, 0, 1.3, -0.1, 0.8, 0.76, 1.2), ...[0, 1, 2].map((i) => b(i % 2 ? '#ffd3e8' : '#ff86be', 0, 1.32, -0.45 + i * 0.17, 1.22 - i * 0.1, 1.16 - i * 0.1, 0.09)), s(TUBE, grey, 0, 1.3, -1.35, 0.04, 0.6, 0.04, 0.3)]));
    walkers(g, grey, '#77758a', 0.42, 0.68, 0.95, 0.19); g.userData.head = h; return g;
  },
  ostrich() { // new running shoes
    const g = new THREE.Group(), h = new THREE.Group(), ink = '#3b3444', skin = '#f0b8a4'; h.position.set(0, 3.25, 0.62);
    h.add(mesh([b(skin, 0, 0, 0, 0.17, 0.17, 0.2), s(CONE, '#ffa53b', 0, -0.05, 0.28, 0.09, 0.26, 0.06, Math.PI / 2), ...eyes(0.12, 0.06, 0.1, 0.09), ...[-1, 0, 1].map((k) => s(CONE, ink, k * 0.06, 0.24, -0.03, 0.02, 0.22, 0.02, 0, 0, -k * 0.4))]));
    g.add(h, mesh([b(ink, 0, 1.75, 0, 0.58, 0.5, 0.75), b(WHITE, -0.5, 1.75, -0.25, 0.16, 0.3, 0.45), b(WHITE, 0.5, 1.75, -0.25, 0.16, 0.3, 0.45), b(WHITE, 0, 2.0, -0.75, 0.28, 0.35, 0.25), s(tube([[0, 1.9, 0.5], [0, 2.4, 0.85], [0, 2.9, 0.6], [0, 3.25, 0.6]], 0.1), skin, 0, 0, 0, 1), b('#ff4f6d', -0.14, 2.35, 0.95, 0.15, 0.1, 0.06), b('#ff4f6d', 0.14, 2.35, 0.95, 0.15, 0.1, 0.06),
      ...[-1, 1].flatMap((k) => [s(TUBE, skin, k * 0.22, 0.75, 0, 0.06, 1.4, 0.06), b('#ff4f6d', k * 0.22, 0.12, 0.12, 0.15, 0.14, 0.3), b(WHITE, k * 0.22, 0.04, 0.12, 0.16, 0.05, 0.32)])])); g.userData.head = h; return g;
  },
  meerkats() { // one lookout on top of another, on top of another
    const g = new THREE.Group(), fur = '#d9a86c';
    const face = (y) => [b(fur, 0, y + 0.95, 0.03, 0.19, 0.17, 0.18), b('#f6deb4', 0, y + 0.9, 0.18, 0.09, 0.07, 0.13), b(DARK, 0, y + 0.92, 0.31, 0.035), ...[-1, 1].map((n) => b('#6b4a3a', n * 0.08, y + 0.99, 0.16, 0.06, 0.05, 0.04)), ...eyes(0.08, y + 0.99, 0.18, 0.045), ...[-1, 1].map((n) => b('#6b4a3a', n * 0.18, y + 1.0, -0.02, 0.05))];
    const one = (y) => [b(fur, 0, y + 0.42, 0, 0.2, 0.42, 0.18), b('#f6deb4', 0, y + 0.4, 0.07, 0.13, 0.32, 0.14), ...[-1, 1].flatMap((n) => [b(fur, n * 0.11, y + 0.05, 0.08, 0.07, 0.06, 0.15), b(fur, n * 0.2, y + 0.5, 0.1, 0.05, 0.2, 0.05, -0.5, 0, n * 0.3)]), ...face(y)];
    const h = new THREE.Group(); h.position.set(0, 2.05, 0); h.add(mesh([...one(0), s(CONE, '#5fc8e8', 0, 1.25, 0, 0.13, 0.35, 0.13), b('#ff5fa8', 0, 1.44, 0, 0.05)]));
    g.add(h, mesh([...one(0), ...one(1.02), s(tube([[0, 0.1, -0.1], [0.1, 0.05, -0.4], [0.5, 0.05, -0.5]], 0.04), fur, 0, 0, 0, 1)])); g.userData.head = h; return g;
  },
  tortoise() { // a hundred today
    const g = new THREE.Group(), h = new THREE.Group(), skin = '#a5b46a'; h.position.set(0, 0.62, 0.95);
    h.add(mesh([b(skin, 0, 0.1, 0.15, 0.22, 0.22, 0.27), ...eyes(0.13, 0.2, 0.3, 0.07), s(TUBE, skin, 0, -0.05, -0.15, 0.13, 0.5, 0.13, 1.2)]));
    g.add(h, mesh([s(FINE, (v) => (Math.sin(v.x * 8) * Math.sin(v.z * 8 + 1) > 0.05 ? _c.set('#8a6a3a') : _c.set('#c9a05a')), 0, 0.5, 0, 0.82, 0.68, 0.98), b(skin, 0, 0.35, 0, 0.78, 0.18, 0.95), ...legs(skin, '#8a9450', 0.55, 0.55, 0.4, 0.17),
      s(TUBE, '#fff0dc', 0, 1.3, 0, 0.45, 0.3, 0.45), s(ring(0.44, 0.07), '#ff86be', 0, 1.45, 0, 1, 1, 1, Math.PI / 2), ...[0, 1, 2, 3, 4].flatMap((i) => { const x = Math.cos(i * 1.257) * 0.28, z = Math.sin(i * 1.257) * 0.28; return [s(TUBE, i % 2 ? '#5fc8e8' : '#ff5fa8', x, 1.6, z, 0.035, 0.32, 0.035), b('#ffd23f', x, 1.83, z, 0.05, 0.09, 0.05)]; })])); g.userData.head = h; return g;
  },
  crocodile() { // remembers to brush
    const g = new THREE.Group(), h = new THREE.Group(), gr = '#6fa35a'; h.position.set(0, 0.35, 0.9);
    h.add(mesh([b(gr, 0, 0.1, 0, 0.42, 0.28, 0.45), b(gr, 0, 0.32, 0.85, 0.3, 0.12, 0.85, -0.22), b('#ff9aa8', 0, 0.12, 0.8, 0.26, 0.05, 0.75, -0.1), b(gr, 0, 0.0, 0.8, 0.3, 0.1, 0.8), ...[-1, 1].flatMap((k) => [b(gr, k * 0.2, 0.36, 0.1, 0.15), ...[0, 1, 2, 3, 4].map((i) => s(CONE, WHITE, k * 0.24, 0.16, 0.45 + i * 0.24, 0.05, 0.16, 0.05))]), ...eyes(0.2, 0.42, 0.18, 0.1),
      s(TUBE, '#ff5fa8', 0.75, 0.3, 1.1, 0.05, 1.3, 0.05, 0, 0, Math.PI / 2 - 0.15), s(BOX, WHITE, 0.28, 0.32, 1.1, 0.4, 0.2, 0.12), b('#d6f3ff', 0.1, 0.42, 1.2, 0.17), b('#f4fbff', -0.12, 0.38, 1.35, 0.13)]));
    g.add(h, mesh([b(gr, 0, 0.22, -0.4, 0.62, 0.38, 1.3), b(gr, 0.25, 0.16, -1.9, 0.28, 0.2, 0.9, 0, -0.3), ...[0, 1, 2, 3, 4, 5].map((i) => s(CONE, '#4f7f45', 0.03 * i, 0.62 - i * 0.03, 0.4 - i * 0.4, 0.12, 0.28, 0.12))])); g.userData.head = h; return g;
  },
  whale() { // the waterhole is a bit tight
    const g = new THREE.Group(), h = new THREE.Group(), blue = '#5f8fd0'; h.position.set(0, 0.6, 0);
    h.add(mesh([b(blue, 0, 0.35, 0, 1.5, 1.25, 1.9), b('#dff0ff', 0, -0.1, 0.5, 1.32, 0.95, 1.6), ...eyes(1.02, 0.5, 1.25, 0.17), s(tube([[-0.55, 0.02, 2.0], [0, -0.17, 2.12], [0.55, 0.02, 2.0]], 0.05), '#33507f', 0, 0, 0, 1), s(TUBE, '#d6f3ff', 0, 2.1, -0.2, 0.09, 1.2, 0.09), ...[0, 1, 2, 3, 4, 5].map((i) => b('#d6f3ff', Math.cos(i * 1.05) * 0.42, 2.65 - 0.12 * (i % 2), -0.2 + Math.sin(i * 1.05) * 0.42, 0.2)), b('#eafaff', 0, 2.85, -0.2, 0.3)]));
    g.add(h, mesh([s(TUBE, blue, 0, 0.55, -2.3, 0.22, 1.3, 0.22, -0.5), b(blue, -0.5, 1.25, -2.65, 0.6, 0.13, 0.3, 0, 0, 0.35), b(blue, 0.5, 1.25, -2.65, 0.6, 0.13, 0.3, 0, 0, -0.35)])); g.userData.head = h; return g;
  },
  octopus() { // eight arms, eight cups of cocoa
    const g = new THREE.Group(), h = new THREE.Group(), pu = '#b48cff'; h.position.set(0, 0.9, 0);
    h.add(mesh([b(pu, 0, 0.45, 0, 0.72, 0.82, 0.7), ...eyes(0.26, 0.35, 0.58, 0.18), s(tube([[-0.18, 0.02, 0.66], [0, -0.07, 0.7], [0.18, 0.02, 0.66]], 0.035), '#6a4bb0', 0, 0, 0, 1)]));
    const arms = Array.from({ length: 8 }, (_, i) => {
      const a = i * Math.PI / 4 + 0.39, y = 0.95 + 0.35 * (i % 2);
      const arm = mesh([
        s(tube([[0.4, 0.5, 0], [1.1, 0.15, 0], [1.65, 0.5, 0], [1.6, y, 0]], 0.13), pu, 0, 0, 0, 1),
        s(TUBE, ['#ff5fa8', '#ffd23f', '#5fc8e8', '#ffffff'][i % 4], 1.6, y + 0.2, 0, 0.17, 0.3, 0.17),
        b('#7a4a32', 1.6, y + 0.35, 0, 0.14, 0.03, 0.14),
      ]);
      const joint = new THREE.Group();
      joint.rotation.y = -a;
      joint.add(arm);
      g.add(joint);
      return arm;
    });
    g.add(h); g.userData = { head: h, arms }; return g;
  },
  duck() { // somebody forgot to pull the plug
    const g = new THREE.Group(), h = new THREE.Group(), y = '#ffd84a'; h.position.set(0, 1.85, 0.55);
    h.add(mesh([b(y, 0, 0.1, 0, 0.72, 0.68, 0.68), b('#ff8a3b', 0, 0, 0.72, 0.36, 0.11, 0.36), b('#ff8a3b', 0, -0.1, 0.66, 0.28, 0.08, 0.28), ...eyes(0.3, 0.28, 0.55, 0.15)]));
    g.add(h, mesh([b(y, 0, 0.65, 0, 1.15, 0.85, 1.4), b(y, 0, 1.2, -1.25, 0.4, 0.45, 0.4, -0.6), b('#f5c030', -1.0, 0.85, -0.15, 0.25, 0.42, 0.75), b('#f5c030', 1.0, 0.85, -0.15, 0.25, 0.42, 0.75)])); g.userData.head = h; return g;
  },
  polarbear() { // took a wrong turn, decided to stay
    const g = new THREE.Group(), h = new THREE.Group(), w = '#f6f8ff'; h.position.set(0, 2.05, 0.12);
    h.add(mesh([b(w, 0, 0, 0, 0.47, 0.42, 0.42), b(WHITE, 0, -0.1, 0.38, 0.22, 0.18, 0.25), b(DARK, 0, -0.03, 0.62, 0.08, 0.06, 0.05), b(w, -0.36, 0.36, -0.05, 0.13), b(w, 0.36, 0.36, -0.05, 0.13), ...shades(0.18, 0.1, 0.41, 0.17)]));
    g.add(h, mesh([b(w, 0, 0.95, 0, 0.82, 0.98, 0.7), ...[-1, 1].flatMap((k) => [b(w, k * 0.42, 0.25, 0.75, 0.26, 0.25, 0.6), b('#ffc4d0', k * 0.42, 0.28, 1.34, 0.13, 0.14, 0.04)]), b(w, -0.8, 1.15, 0.2, 0.2, 0.5, 0.22, -0.4, 0, -0.4), b(w, 0.72, 1.3, 0.42, 0.2, 0.22, 0.52), s(TUBE, '#e2b878', 0.72, 1.45, 0.92, 0.035, 0.4, 0.035), b('#ff5fa8', 0.72, 1.85, 0.92, 0.15, 0.32, 0.1), b('#ffd23f', 0.72, 1.7, 0.92, 0.155, 0.12, 0.105), s(BOX, '#5fc8e8', 0, 0.05, 0.35, 2.3, 0.05, 2.9),
      s(TUBE, '#fffaf0', -1.25, 1.6, -0.5, 0.05, 3.2, 0.05), s(CONE, (v) => (Math.sin(Math.atan2(v.z, v.x) * 4) > 0 ? _c.set('#ff5f7e') : _c.set('#ffffff')), -1.25, 3.2, -0.5, 1.3, 0.65, 1.3)])); g.userData.head = h; return g;
  },
  cow() { // on roller skates
    const pat = (v) => (Math.sin(v.x * 5 + 1) + Math.sin(v.y * 6) + Math.sin(v.z * 5 + 2) > 0.7 ? DARK : WHITE), g = new THREE.Group(), h = new THREE.Group(); h.position.set(0, 2.0, 1.15);
    h.add(mesh([b(WHITE, 0, 0, 0.1, 0.3, 0.32, 0.38), b('#ffb3c0', 0, -0.14, 0.45, 0.27, 0.19, 0.2), b('#c96a80', -0.1, -0.12, 0.64, 0.04), b('#c96a80', 0.1, -0.12, 0.64, 0.04), ...eyes(0.19, 0.1, 0.36, 0.09), b(DARK, -0.42, 0.12, 0, 0.2, 0.09, 0.05, 0, 0, 0.3), b(DARK, 0.42, 0.12, 0, 0.2, 0.09, 0.05, 0, 0, -0.3), b('#ff5fa8', 0, 0.28, 0.02, 0.33, 0.2, 0.35), b('#ffd23f', 0, 0.47, 0.02, 0.1, 0.05, 0.3)]));
    const skates = [[-0.32, 0.65], [0.32, 0.65], [-0.32, -0.65], [0.32, -0.65]].flatMap(([x, z]) => [s(TUBE, WHITE, x, 0.68, z, 0.1, 0.8, 0.1), s(BOX, '#ff5fa8', x, 0.28, z + 0.05, 0.24, 0.16, 0.42), ...[-0.12, 0.2].map((k) => s(TUBE, '#ffd23f', x, 0.1, z + k, 0.1, 0.24, 0.1, 0, 0, Math.PI / 2))]);
    g.add(h, mesh([s(FINE, pat, 0, 1.45, 0, 0.55, 0.55, 1), b(WHITE, 0, 1.75, 0.85, 0.24, 0.3, 0.32), b('#ffb3c0', 0, 0.98, -0.45, 0.24, 0.16, 0.24), s(TUBE, WHITE, 0, 1.35, -1.02, 0.035, 0.8, 0.035, 0.15), b(DARK, 0, 0.92, -1.08, 0.08, 0.14, 0.08), ...skates])); g.userData.head = h; return g;
  },
  dino() { // sixty-six million years late
    const g = new THREE.Group(), h = new THREE.Group(), gr = '#7cc46a', belly = '#e6f0a8'; h.position.set(0, 3.0, 0.6);
    h.add(mesh([b(gr, 0, 0.05, 0.05, 0.42, 0.4, 0.5), b(gr, 0, 0.0, 0.55, 0.34, 0.22, 0.45), b(belly, 0, -0.2, 0.45, 0.3, 0.11, 0.42), ...[-2, -1, 0, 1, 2].map((k) => s(CONE, WHITE, k * 0.11, -0.13, 0.86 - Math.abs(k) * 0.07, 0.045, 0.13, 0.045, Math.PI)), ...eyes(0.24, 0.24, 0.36, 0.13), s(CONE, (v) => (Math.sin(v.y * 20) > 0 ? _c.set('#ff5fa8') : _c.set('#ffd23f')), 0, 0.72, -0.05, 0.24, 0.65, 0.24), b(WHITE, 0, 1.05, -0.05, 0.09)]));
    g.add(h, mesh([b(gr, 0, 1.55, 0, 0.75, 0.95, 0.75, 0.25), b(belly, 0, 1.5, 0.22, 0.55, 0.8, 0.62, 0.25), b(gr, 0, 2.4, 0.35, 0.36, 0.6, 0.38, 0.35), s(tube([[0, 1.3, -0.4], [0, 0.7, -1.2], [0.3, 0.3, -2], [0.8, 0.35, -2.5]], 0.27), gr, 0, 0, 0, 1), ...[-1, 1].flatMap((k) => [b(gr, k * 0.5, 0.75, 0, 0.3, 0.55, 0.4), b(gr, k * 0.5, 0.14, 0.25, 0.27, 0.15, 0.45), b(gr, k * 0.5, 2.0, 0.68, 0.09, 0.09, 0.28, 0.4)]), ...[0, 1, 2, 3].map((i) => s(CONE, '#ffa53b', 0, 2.5 - i * 0.42, -0.2 - i * 0.24, 0.14, 0.4, 0.14, -1))])); g.userData.head = h; return g;
  },
  snowman() { // in a hurry to get home
    const g = new THREE.Group(), h = new THREE.Group(); h.position.set(0, 2.05, 0);
    h.add(mesh([b(WHITE, 0, 0, 0, 0.42, 0.4, 0.42), s(CONE, '#ff8a3b', 0, -0.02, 0.6, 0.08, 0.5, 0.08, Math.PI / 2 + 0.25), b(DARK, -0.15, 0.12, 0.38, 0.055), b(DARK, 0.15, 0.12, 0.38, 0.055), ...[-2, -1, 0, 1, 2].map((k) => b(DARK, k * 0.08, -0.22 + Math.abs(k) * -0.02, 0.36, 0.03)), s(TUBE, '#3a3f5c', 0, 0.33, 0, 0.5, 0.06, 0.5, 0, 0, 0.12), s(TUBE, '#3a3f5c', -0.04, 0.6, 0, 0.32, 0.5, 0.32, 0, 0, 0.12)]));
    g.add(h, mesh([b(WHITE, 0, 0.55, 0, 0.85, 0.62, 0.85), b(WHITE, 0, 1.35, 0, 0.6, 0.55, 0.6), b('#bfe6f7', 0, 0.06, 0.1, 1.5, 0.05, 1.35), s(ring(0.4, 0.12), '#ff4f6d', 0, 1.75, 0, 1, 1, 1, Math.PI / 2), ...[0, 1].map((i) => b(DARK, 0, 1.2 + i * 0.28, 0.58, 0.05)), s(TUBE, '#8a6044', -0.8, 1.55, 0, 0.035, 0.9, 0.035, 0, 0, 0.9), s(TUBE, '#8a6044', 0.8, 1.55, 0.1, 0.035, 0.9, 0.035, 0, 0, -0.9), s(TUBE, '#ffd23f', 1.15, 1.95, 0.15, 0.03, 0.5, 0.03), b('#ff86be', 1.15, 2.4, 0.15, 0.3, 0.34, 0.03)])); g.userData.head = h; return g;
  },
};
export { TUBE, DARK, col, b, s, eyes, mesh };
