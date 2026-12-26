// The savanna: golden grass, flat-topped acacias, a waterhole, and one very good climbing tree.
import * as THREE from './vendor/three.module.js';
import { gardenMat, U } from './materials.js';
import { mergeColored, M, clamp, rng, glowTexture } from './util.js';

export const BRANCH = 6.2;                       // how high the branch is
export const PERCH = new THREE.Vector3(6.1, BRANCH + 1.45, 0);
export const WATER = { x: 12, z: -18, r: 5.6 };
export const TRAIL = 46;                         // where the sneaking starts (z)
export const trunkR = (y) => 1.25 - 0.45 * clamp(y / 7, 0, 1) + 0.5 * Math.exp(-y * 1.6);
export function groundHeight(x, z) {
  const r = Math.hypot(x, z), far = clamp((r - 50) / 60, 0, 1);
  return 0.07 * Math.sin(x * 0.35) * Math.sin(z * 0.31) + far * far * (7 + 5 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05));
}
const LUMP = new THREE.IcosahedronGeometry(1, 2), BALL = new THREE.SphereGeometry(1, 14, 10);
const col = (h) => new THREE.Color(h), _c = new THREE.Color();

const LOOKS = {
  dawn: { top: '#7fa9e8', mid: '#ffc9a0', horizon: '#ffdf9e', sky: '#ffe9cf', ground: '#d99a5c', hemi: 1.45, sunCol: '#ffb765', sun: 2.6, dir: [-30, 17, 22], halo: 110, stars: 0 },
  day: { top: '#3f9fe8', mid: '#a8dcf5', horizon: '#ffeec2', sky: '#f4f8ff', ground: '#e2b878', hemi: 1.7, sunCol: '#fff0cf', sun: 2.3, dir: [16, 40, 22], halo: 80, stars: 0 },
  sunset: { top: '#5a4a9c', mid: '#ff8a6b', horizon: '#ffc25e', sky: '#ffcfae', ground: '#b06a50', hemi: 1.2, sunCol: '#ff8f4a', sun: 2, dir: [26, 9, -30], halo: 190, stars: 0.25 },
  night: { top: '#12163f', mid: '#2c2f78', horizon: '#6a5599', sky: '#98a4ff', ground: '#4a4468', hemi: 0.75, sunCol: '#b9c4ff', sun: 0.6, dir: [20, 30, 24], halo: 45, stars: 1 },
};
const COLS = ['top', 'mid', 'horizon', 'sky', 'ground', 'sunCol'], NUMS = ['hemi', 'sun', 'halo', 'stars'];

export class Savanna {
  constructor(scene, keep = []) { // keep: places that must stay in view from the tree
    this.scene = scene; const rnd = rng(11);
    this.now = { dir: new THREE.Vector3(0, 1, 0) }; for (const c of COLS) this.now[c] = new THREE.Color(); for (const n of NUMS) this.now[n] = 0;
    scene.fog = new THREE.Fog('#ffffff', 45, 170);
    this.hemi = new THREE.HemisphereLight(); this.sun = new THREE.DirectionalLight();
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -15; sc.right = sc.top = 15; sc.near = 10; sc.far = 130;
    this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.radius = 5; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.04; this.sun.shadow.intensity = 0.6;
    scene.add(this.hemi, this.sun, this.sun.target);
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: this.now.top }, mid: { value: this.now.mid }, low: { value: this.now.horizon }, stars: { value: 0 }, uTime: U.uTime },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform vec3 top, mid, low; uniform float stars, uTime;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.7))) * 43758.5); }
        void main(){ vec3 d = normalize(vD); vec3 c = mix(low, mid, smoothstep(0.0, 0.22, d.y)); c = mix(c, top, smoothstep(0.15, 0.75, d.y));
          vec3 g = floor(d * 70.0), f = fract(d * 70.0) - 0.5; float s = step(0.985, h(g)) * smoothstep(0.3, 0.0, length(f)) * smoothstep(0.05, 0.3, d.y);
          c += s * stars * (0.6 + 0.4 * sin(uTime * 2.0 + h(g + 3.0) * 40.0)); gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }` }));
    this.dome.renderOrder = -10; scene.add(this.dome);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), fog: false, depthWrite: false, transparent: true })); this.halo.renderOrder = -9; scene.add(this.halo);
    this.set('dawn', 1); this.ease(1);

    const gold = col('#e0b254'), olive = col('#b7b455'), mud = col('#c08a5a');
    const tone = (x, z, c) => { c.copy(gold).lerp(olive, 0.5 + 0.5 * Math.sin(x * 0.11 + 2) * Math.sin(z * 0.09)); return c.lerp(mud, clamp(1.5 - Math.hypot(x - WATER.x, z - WATER.z) / (WATER.r * 0.95), 0, 1) * 0.9 + clamp(1 - Math.hypot(x, z) / 4, 0, 0.6)); };
    const gg = new THREE.PlaneGeometry(320, 320, 120, 120).rotateX(-Math.PI / 2), p = gg.attributes.position, cs = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { p.setY(i, groundHeight(p.getX(i), p.getZ(i))); tone(p.getX(i), p.getZ(i), _c).toArray(cs, i * 3); }
    gg.setAttribute('color', new THREE.BufferAttribute(cs, 3)); gg.computeVertexNormals();
    const ground = new THREE.Mesh(gg, gardenMat({}, { self: 0.05 })); ground.receiveShadow = true; scene.add(ground);

    // grass, thickest and tallest where there is sneaking to be done
    const gp = [], gc = [], gn = [];
    for (let b = 0; b < 6; b++) {
      const a = b / 6 * 6.28 + rnd(), h = 0.6 + rnd() * 0.45, w = 0.03, l = 0.12 + rnd() * 0.18, dx = Math.cos(a), dz = Math.sin(a), bx = dx * 0.12, bz = dz * 0.12;
      const q = [[bx - dz * w, 0, bz + dx * w, 0.55], [bx + dz * w, 0, bz - dx * w, 0.55], [bx + dx * l, h, bz + dz * l, 1.25]];
      for (const o of [[0, 1, 2], [0, 2, 1]]) for (const i of o) { gp.push(q[i][0], q[i][1], q[i][2]); gc.push(q[i][3], q[i][3], q[i][3] * 0.9); gn.push(0, 1, 0); }
    }
    const geo = new THREE.BufferGeometry(); for (const [n, a] of [['position', gp], ['color', gc], ['normal', gn]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
    this.GRASS = 13000; this.grass = new THREE.InstancedMesh(geo, gardenMat({}, { sway: 0.1, self: 0.06 }), this.GRASS);
    const order = [];
    for (let i = 0; i < this.GRASS; i++) {
      let x, z; const trail = i % 2;
      do { if (trail) { x = (rnd() - 0.5) * 20; z = 4 + rnd() * (TRAIL + 6); } else { const r = 4 + Math.pow(rnd(), 0.6) * 60, a = rnd() * 6.28; x = Math.cos(a) * r; z = Math.sin(a) * r; } } while (Math.hypot(x - WATER.x, z - WATER.z) < WATER.r + 0.6 || Math.hypot(x, z) < 2.4);
      const s = (trail ? 0.75 : 0.6) * (Math.abs(x) < 1.9 && z > 2 && z < TRAIL + 4 ? 0.5 : 1) + rnd() * (Math.abs(x) < 1.9 && z > 2 ? 0.2 : 0.5);
      this.grass.setMatrixAt(i, M(x, groundHeight(x, z) - 0.03, z, 0, rnd() * 6.28, 0, s * 1.5, s, s * 1.5)); this.grass.setColorAt(i, tone(x, z, _c).multiplyScalar(0.92 + rnd() * 0.25));
    }
    this.grass.receiveShadow = true; this.grass.frustumCulled = false; scene.add(this.grass);

    // acacias, but never in front of something worth finding
    const wood = [], leaves = [], bark = col('#8a6044'), lo = col('#6f9440'), hi = col('#bcd465');
    const blocks = (x, z) => keep.some(([kx, kz]) => { const a = Math.atan2(z - PERCH.z, x - PERCH.x), b = Math.atan2(kz - PERCH.z, kx - PERCH.x), d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); return Math.hypot(x - kx, z - kz) < 5 || (d < 0.24 && Math.hypot(x - PERCH.x, z - PERCH.z) < Math.hypot(kx - PERCH.x, kz - PERCH.z) + 3); });
    for (let i = 0, n = 0; n < 34 && i < 900; i++) {
      const r = 20 + Math.sqrt(rnd()) * 62, a = rnd() * 6.28, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (blocks(x, z) || (Math.abs(x) < 8 && z > 0 && z < TRAIL + 14) || Math.hypot(x - WATER.x, z - WATER.z) < 9) continue;
      n++; const y = groundHeight(x, z), s = 0.8 + rnd() * 0.7;
      wood.push({ geo: new THREE.CylinderGeometry(0.16, 0.3, 4, 7), matrix: M(x, y + 1.9 * s, z, 0, 0, (rnd() - 0.5) * 0.25, s), color: bark });
      for (const o of [-1, 1]) wood.push({ geo: new THREE.CylinderGeometry(0.08, 0.13, 2, 6), matrix: M(x + o * 0.7 * s, y + 4.3 * s, z, 0, 0, -o * 0.8, s), color: bark });
      for (let k = 0; k < 6; k++) { const b = k * 2.4 + i, q = k ? 1.9 * s : 0; leaves.push({ geo: LUMP, matrix: M(x + Math.cos(b) * q, y + (5 + 0.25 * Math.sin(k * 3)) * s, z + Math.sin(b) * q, 0, b, 0, 1.7 * s, 0.55 * s, 1.7 * s), color: (v) => _c.copy(lo).lerp(hi, clamp(v.y * 0.6 + 0.5, 0, 1)) }); }
    }
    // rocks
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = 14 + rnd() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 6 && z > 0 || blocks(x, z)) continue; const s = 0.5 + rnd(); wood.push({ geo: LUMP, matrix: M(x, 0.1, z, 0, i, 0, s * 1.3, s * 0.7, s), color: col('#c9a184') }); }
    // the climbing tree
    const tone2 = (v) => _c.set('#7a5642').lerp(col('#b98c66'), 0.5 + 0.5 * Math.sin(v.x * 9 + v.z * 8) * Math.sin(v.y * 2.4));
    const pts = []; for (let i = 0; i <= 18; i++) pts.push(new THREE.Vector2(trunkR(i * 0.55), i * 0.55)); wood.push({ geo: new THREE.LatheGeometry(pts, 22), matrix: M(0, -0.1, 0), color: tone2 });
    wood.push({ geo: BALL, matrix: M(0, 9.7, 0, 0, 0, 0, 0.84, 0.7, 0.84), color: tone2 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; wood.push({ geo: BALL, matrix: M(Math.cos(a) * 1.7, 0.05, Math.sin(a) * 1.7, 0, -a, 0, 1.1, 0.35, 0.35), color: tone2 }); }
    const limb = (l, r) => wood.push({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((q) => new THREE.Vector3(...q))), 26, r, 10), matrix: M(), color: tone2 }, { geo: BALL, matrix: M(...l[l.length - 1], 0, 0, 0, r), color: tone2 });
    limb([[0, BRANCH - 1.2, 0], [0.9, BRANCH - 0.25, 0], [2.4, BRANCH - 0.05, 0], [4.4, BRANCH - 0.05, 0], [6.3, BRANCH + 0.15, 0]], 0.24);
    limb([[0, 7.5, 0], [-2, 9.4, 0.4], [-3.6, 10.6, 0.2]], 0.3); limb([[0, 8, 0], [1.6, 10, -0.6], [3.2, 11, -0.4]], 0.3); limb([[0, 8, 0], [0.2, 10.4, 1], [0.2, 11.2, 2]], 0.24);
    for (let i = 0; i < 30; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 30), r = 6.2 * q; leaves.push({ geo: LUMP, matrix: M(Math.cos(a) * r, 11.4 + (1 - q * q) * 2.6 + 0.4 * Math.sin(i * 5), Math.sin(a) * r, i, a, 0, 1.75, 1.15, 1.75), color: lo.clone().lerp(hi, 0.35 + 0.5 * (1 - q)) }); }
    for (const [x, y, s] of [[6.5, 0.05, 0.3], [6.75, 0.2, 0.22], [6.3, -0.2, 0.2]]) leaves.push({ geo: LUMP, matrix: M(x, BRANCH + y, 0, x, 0, 0, s), color: hi });
    const w = new THREE.Mesh(mergeColored(wood), gardenMat({}, { self: 0.12 })), l = new THREE.Mesh(mergeColored(leaves), gardenMat({}, { trans: 0.5, self: 0.12 }));
    w.castShadow = w.receiveShadow = l.castShadow = true; scene.add(w, l);

    const water = new THREE.Mesh(new THREE.CircleGeometry(WATER.r, 48).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: '#58b6d8', shininess: 90, specular: '#ffffff' })); water.position.set(WATER.x, 0.14, WATER.z); water.receiveShadow = true; scene.add(water);
    // flat-bottomed clouds
    const puffs = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + rnd(), r = 130 + rnd() * 60, y = 34 + rnd() * 34; for (let k = 0; k < 5; k++) puffs.push({ geo: LUMP, matrix: M(Math.cos(a) * r + (k - 2) * 5, y + (k % 2) * 1.5, Math.sin(a) * r, 0, k, 0, 7 - Math.abs(k - 2) * 1.6, 3 - Math.abs(k - 2) * 0.6, 5), color: col('#ffffff') }); }
    this.clouds = new THREE.Mesh(mergeColored(puffs), new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#ffffff', emissiveIntensity: 0.35 })); scene.add(this.clouds);
  }
  set(name, pace = 0.5) { const d = LOOKS[name]; this.name = name; this.pace = pace; this.to = { dir: new THREE.Vector3(...d.dir).normalize() }; for (const c of COLS) this.to[c] = col(d[c]); for (const n of NUMS) this.to[n] = d[n]; }
  ease(k) { for (const c of COLS) this.now[c].lerp(this.to[c], k); for (const n of NUMS) this.now[n] += (this.to[n] - this.now[n]) * k; this.now.dir.lerp(this.to.dir, k).normalize(); }
  update(dt, t, cam, focus) {
    U.uTime.value = t; this.ease(1 - Math.exp(-this.pace * dt)); const n = this.now;
    this.dome.position.copy(cam); this.dome.material.uniforms.stars.value = n.stars; this.scene.fog.color.copy(n.horizon);
    this.hemi.color.copy(n.sky); this.hemi.groundColor.copy(n.ground); this.hemi.intensity = n.hemi; this.sun.color.copy(n.sunCol); this.sun.intensity = n.sun;
    this.sun.target.position.set(Math.round(focus.x * 2) / 2, 2, Math.round(focus.z * 2) / 2); this.sun.position.copy(this.sun.target.position).addScaledVector(n.dir, 60);
    this.halo.material.color.copy(n.sunCol); this.halo.scale.setScalar(n.halo); this.halo.position.copy(cam).addScaledVector(n.dir, 240);
    this.clouds.rotation.y = t * 0.003; this.clouds.material.emissive.copy(n.horizon); this.clouds.material.color.copy(n.sky);
  }
}
