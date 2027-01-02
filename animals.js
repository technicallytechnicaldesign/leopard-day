// Everybody else: friends to find from the top of the tree, and visitors at dinner time.
import * as THREE from './vendor/three.module.js';
import { MAKE, TUBE, DARK, col, b, s, eyes, mesh } from './models.js';
import { clamp } from './util.js';
import { store } from './facts.js';
import { groundHeight, PERCH, WATER, trunkR } from './savanna.js';

const shuffle = (l) => l.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
// A pile of cards that remembers: everybody gets a turn before anybody comes twice, also tomorrow.
function draw(key, pool, first = null) {
  let pile = store.read(key, null)?.filter((id) => pool.includes(id)); const last = store.read(key + '-last', null);
  if (!pile?.length) { const fresh = !pile; pile = shuffle(pool); if (fresh && first) pile = [...pile.filter((id) => id !== first), first]; else if (pile.length > 1 && pile[pile.length - 1] === last) pile.unshift(pile.pop()); }
  const id = pile.pop(); store.write(key, pile); store.write(key + '-last', id); return id;
}

// ---------- friends ----------
const W = (da, en, swatch, icon) => ({ da, en, swatch, icon });
const FRIENDS = {
  giraffe: { side: 0.5, h: 6.4, word: W('giraf', 'giraffe', '#f5c45e', '\u{1F992}'), sound: 'hum' },
  elephant: { side: 0.5, h: 4, word: W('elefant', 'elephant', '#a9adc4', '\u{1F418}'), sound: 'trumpet' },
  zebra: { side: 0.8, h: 3.3, word: W('zebra', 'zebra', '#5a4a5c', '\u{1F993}'), sound: 'whinny' },
  rhino: { side: 0.6, h: 2.6, size: 1.2, word: W('næsehorn', 'rhino', '#ff86be', '\u{1F98F}'), sound: 'snort' },
  ostrich: { side: 0.5, h: 3.9, word: W('struds', 'ostrich', '#ff4f6d', '\u{1F45F}'), sound: 'honk' },
  meerkats: { h: 5, size: 1.5, word: W('tre surikater', 'three meerkats', '#d9a86c', '\u{1F440}'), sound: 'giggle' },
  tortoise: { side: 0.4, h: 2.6, size: 1.3, word: W('skildpadde', 'tortoise', '#a5b46a', '\u{1F422}'), sound: 'hum' },
  hippo: { h: 2.2, size: 1.25, word: W('flodhest', 'hippo', '#c9a0b4', '\u{1F99B}'), sound: 'splash' },
  flamingo: { h: 3.3, size: 1.15, word: W('flamingo', 'flamingo', '#ff86ae', '\u{1F9A9}'), sound: 'quack' },
  crocodile: { h: 1.6, size: 1.25, side: 0.3, word: W('krokodille', 'crocodile', '#6fa35a', '\u{1F40A}'), sound: 'brush' },
  polarbear: { h: 3.6, size: 1.1, word: W('isbjørn på ferie!', 'polar bear on holiday!', '#5fc8e8', '\u{1F366}'), sound: 'burp' },
  cow: { side: 0.7, h: 3, size: 1.1, word: W('ko på rulleskøjter!', 'cow on roller skates!', '#ff5fa8', '\u{1F404}'), sound: 'moo' },
  dino: { side: 0.4, h: 4.3, word: W('dinosaur?!', 'dinosaur?!', '#7cc46a', '\u{1F996}'), sound: 'growl' },
  snowman: { h: 3, size: 1.15, word: W('snemand? Her?', 'snowman? Here?', '#9ad8ff', '\u{26C4}'), sound: 'aww' },
  whale: { h: 3.6, word: W('hval i vandhul!', 'whale in a waterhole!', '#5f8fd0', '\u{1F40B}'), sound: 'whale' },
  octopus: { h: 2.4, size: 1.05, word: W('blæksprutte!', 'octopus!', '#b48cff', '\u{1F419}'), sound: 'splash' },
  duck: { h: 2.9, word: W('kæmpe badeand!', 'giant rubber duck!', '#ffd84a', '\u{1F986}'), sound: 'squeak' },
  lion: { h: 2.7, size: 1.4, word: W('løve', 'lion', '#d99959', '🦁'), sound: 'growl' },
  hyena: { h: 2.1, size: 1.25, word: W('hyæne', 'hyena', '#c9a576', '🐾'), sound: 'giggle' },
  'penguin-case': { h: 2.4, word: W('faret vild!', 'very lost!', '#6aa8ff', '\u{1F427}'), sound: 'quack' },
  'penguin-sledge': { h: 2.4, word: W('leder efter sne!', 'looking for snow!', '#6aa8ff', '\u{1F427}'), sound: 'quack' },
  'penguin-beach': { h: 3.1, word: W('holder ferie!', 'on holiday!', '#6aa8ff', '\u{1F427}'), sound: 'quack' },
  'penguin-map': { h: 2.4, word: W('stadig faret vild!', 'still lost!', '#6aa8ff', '\u{1F427}'), sound: 'quack' },
};
const LAND = ['giraffe', 'elephant', 'zebra', 'rhino', 'ostrich', 'meerkats', 'tortoise'], ODD = ['polarbear', 'cow', 'dino', 'snowman'], WET = ['hippo', 'flamingo', 'crocodile'], ODDWET = ['whale', 'octopus', 'duck'];
const PENGUINS = Object.keys(FRIENDS).filter((id) => id.startsWith('penguin'));
const build = (id) => {
  if (id === 'lion') return beast({ fur: '#d89d60', mane: true, snout: '#f0d7a4' });
  if (id === 'hyena') return hyena();
  const [who, kit] = id.split('-');
  return MAKE[who](kit);
};
// where to look: degrees round from straight along the branch, and how far
const SPOTS = [[80, 12], [-5, 15], [50, 16], [14, 19], [-46, 19], [33, 22], [-24, 23]].map(([a, r]) => ({ r, x: PERCH.x + Math.cos(a * Math.PI / 180) * r, z: PERCH.z + Math.sin(a * Math.PI / 180) * r }));
const POOL = [-3.4, 2.6].map((d) => ({ x: WATER.x + d, z: WATER.z + 0.8 }));
export const PLACES = [...SPOTS, ...POOL].map((p) => [p.x, p.z]);

export class Friends {
  constructor(scene) { this.scene = scene; this.made = {}; this.list = []; }
  clear() {
    for (const f of this.list) f.g.visible = false;
    this.list = [];
  }
  watch({ land, water }) {
    this.clear();
    const spots = [SPOTS[1], SPOTS[3], SPOTS[2], SPOTS[0]];
    const dry = land.map((id) => id === 'penguin' ? draw('ld-lookout-penguin', PENGUINS, 'penguin-map') : id);
    this.list = [...dry.map((id, i) => this.place(id, spots[i])), ...water.map((id, i) => this.place(id, POOL[i], true))];
  }
  // a new crowd: four on the grass, one of them always the penguin, and two in the water
  deal() {
    for (const f of this.list) f.g.visible = false;
    const dry = [draw('ld-penguin', PENGUINS), draw('ld-odd', ODD), ...new Set([draw('ld-land', LAND), draw('ld-land', LAND)])].sort((p, q) => FRIENDS[p].h - FRIENDS[q].h); // the small ones stand closest
    const spots = shuffle(SPOTS).slice(0, 4).sort((p, q) => p.r - q.r), wet = shuffle([draw('ld-wet', WET), draw('ld-oddwet', ODDWET)]);
    this.list = [...dry.map((id, i) => this.place(id, spots[i])), ...wet.map((id, i) => this.place(id, POOL[i], true))];
  }
  place(id, { x, z }, swim = false) {
    const d = FRIENDS[id]; let g = this.made[id]; if (!g) { g = this.made[id] = build(id); this.scene.add(g); }
    const y = swim ? 0 : groundHeight(x, z), size = d.size || 1, turn = Math.atan2(PERCH.x - x, PERCH.z - z) + 0.35 + (d.side || 0);
    const head = g.userData.head;
    g.userData.restHead ??= head.position.clone();
    head.position.copy(g.userData.restHead);
    g.userData.arms?.forEach((arm) => { arm.rotation.z = 0; });
    g.visible = true; g.position.set(x, y, z); g.scale.setScalar(size); g.rotation.set(0, turn, 0);
    return { ...d, id, size, x, y, z, g, turn, swim, found: false, hopT: 9, top: new THREE.Vector3(x, d.h, z) };
  }
  update(dt, t) {
    for (const f of this.list) {
      f.hopT += dt; const k = f.hopT < 2 ? Math.exp(-f.hopT * 1.6) * Math.abs(Math.sin(f.hopT * 7)) : 0, z = f.size;
      f.g.position.y = f.y + (f.swim ? 0.05 * Math.sin(t * 1.4 + f.x) : 0) + k * 0.9; f.g.scale.set(z, z * (1 + 0.012 * Math.sin(t * 1.7 + f.x)), z);
      f.g.rotation.y = f.turn - (f.hopT < 3 ? 0.35 : 0) + (f.id.startsWith('penguin') ? 0.5 * Math.sin(t * 0.8) : 0);
      f.g.userData.head.rotation.set(0.07 * Math.sin(t * 1.1 + f.z), 0.22 * Math.sin(t * 0.6 + f.x), 0);
      if (f.motion) moveFriend(f, dt);
    }
  }
}

function moveFriend(f, dt) {
  const g = f.g, head = g.userData.head;
  f.motionTime = Math.min(1.8, f.motionTime + dt);
  const t = f.motionTime, arc = Math.sin(Math.PI * t / 1.8), shake = Math.sin(t * 20) * arc;
  g.position.x = f.x;
  g.position.z = f.z;
  g.rotation.z = 0;
  head.position.copy(g.userData.restHead);
  switch (f.motion) {
    case 'stretch': g.scale.y *= 1 + arc * 0.1; head.rotation.x -= arc * 0.3; break;
    case 'spray': head.rotation.x -= arc * 0.52; break;
    case 'turn': g.rotation.y += arc * 1.8; break;
    case 'surface': g.position.y += arc * 0.93; break;
    case 'peek': g.position.y -= arc * 0.52; break;
    case 'nod': head.rotation.x += shake * 0.22; break;
    case 'dash': g.position.z += arc * 2.9; g.rotation.y += arc * 1.7; g.position.y += Math.abs(shake) * 0.19; break;
    case 'stand': g.scale.y *= 1 + arc * 0.16; head.rotation.y += arc * 0.75; break;
    case 'tuck': head.position.z -= arc * 0.61; head.position.y -= arc * 0.24; break;
    case 'dip': g.rotation.z += arc * 0.58; head.rotation.x += arc * 0.65; break;
    case 'wiggle':
      if (g.userData.arms) g.userData.arms.forEach((arm, i) => { arm.rotation.z = Math.sin(t * 11 + i) * arc * 0.28; });
      else g.rotation.z += shake * 0.15;
      break;
    case 'squish': g.scale.y *= 1 - arc * 0.29; g.scale.x *= 1 + arc * 0.25; break;
    case 'melt': g.scale.y *= 1 - arc * 0.9; break;
  }
  if (t >= 1.8) f.motion = '';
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
const balloons = () => { const g = new THREE.Group(); ['#ff5f7e', '#ffd23f', '#5fc8e8'].forEach((c, i) => g.add(mesh([b(c, (i - 1) * 0.6, 1.5 + 0.35 * (i % 2), 0, 0.4, 0.48, 0.4), s(TUBE, '#fffaf0', (i - 1) * 0.3, 0.6, 0, 0.015, 1.3, 0.015, 0, 0, -(i - 1) * 0.45)]))); return g; };
const bush = () => mesh([...Array.from({ length: 13 }, (_, i) => b(i % 2 ? '#6f9440' : '#93b850', Math.cos(i * 2.4) * 0.75, 0.15 + 0.5 * ((i * 7) % 5) / 4, 0.1 + Math.sin(i * 2.4) * 0.45, 0.5)), ...[0, 1, 2, 3].map((i) => b(i % 2 ? '#ff86be' : '#fffaf0', -0.7 + i * 0.45, 0.65 + 0.2 * (i % 2), 0.75, 0.1))]);
// a guest is one of the friends, come to have a look at dinner
function guest(who, size = 1) { const g = new THREE.Group(), body = MAKE[who](), o = body.userData; body.scale.setScalar(size); g.add(body); g.userData = { head: o.head, legs: o.legs || [], body }; return g; }
const hyena = () => beast({ fur: '#c9a576', snout: '#6b4a3a', spots: true }), HY = W('hyæne', 'hyena', '#c9a576', '\u{1F43E}');
const twig = () => mesh([s(TUBE, '#8a6044', 0, -0.12, 0.72, 0.03, 1.3, 0.03, 0, 0, Math.PI / 2), ...[-3, -2, -1, 1, 2, 3].map((i) => b('#7fb848', i * 0.2, -0.12 + 0.13 * (i % 2 ? 1 : -1), 0.75, 0.15, 0.1, 0.08))]);

const THIEVES = {
  ladder: { make: hyena, prop: ladder, x: 3.2, z: 1.5, sec: 6, word: HY, fact: 'hyena', sound: 'giggle' },
  bounce: { make: hyena, prop: trampoline, x: 4, z: 1.7, sec: 7, word: HY, fact: 'hyena', sound: 'giggle' },
  balloons: { make: hyena, prop: balloons, x: 4.2, z: 1.7, sec: 6.4, word: HY, fact: 'hyena', sound: 'giggle' },
  bush: { make: hyena, prop: bush, x: 4.6, z: 1.8, sec: 6.6, word: W('en busk?', 'a bush?', '#93b850', '\u{1F33F}'), fact: 'hyena', sound: 'rustle' },
  lion: { make: () => beast({ fur: '#eab35a', snout: '#fbe6c0', mane: true }), x: 0.2, z: 1.6, sec: 6, word: W('løve', 'lion', '#eab35a', '\u{1F981}'), fact: 'lion', sound: 'sniff' },
};
// These do not want the meat at all. offer: what the button says; no: what they answer; then: what happens next.
const WANT = { icon: '\u{1F969}', da: "Vil du ha'?", en: 'Want some?' };
const GUESTS = {
  giraffe: { make: () => guest('giraffe', 1.1), prop: twig, x: 7.1, z: 1.8, wx: 4.7, word: FRIENDS.giraffe.word, sound: 'hum', offer: WANT, no: W('Adr! Kød!', 'Yuck! Meat!', '#ff8a6b', '\u{1F922}'), then: W('Mums! Blade!', 'Yum! Leaves!', '#7fb848', '\u{1F33F}'), thenSound: 'munch', fact: 'plant', stay: 5.6 },
  elephant: { make: () => guest('elephant'), x: 5.4, z: 3, wx: 4.2, word: FRIENDS.elephant.word, sound: 'trumpet', offer: WANT, no: W('Nej tak!', 'No thank you!', '#a9adc4', '\u{1F645}'), then: W("Vil I ha' et bad?", 'Want a shower?', '#5fc8e8', '\u{1F6BF}'), thenSound: 'splash', fact: 'trunk', stay: 5.2 },
  zebra: { make: () => guest('zebra', 1.1), x: 3.8, z: 2.4, word: FRIENDS.zebra.word, sound: 'munch', offer: WANT, no: W('En LEOPARD?!', 'A LEOPARD?!', '#5a4a5c', '\u{1F631}'), bolt: 1.2 },
  penguin: { make: () => guest('penguin', 1.35), x: 3.2, z: 2.6, word: W('Er det Antarktis?', 'Is this Antarctica?', '#6aa8ff', '\u{1F427}'), sound: 'quack', offer: { icon: '\u{1F449}', da: 'Den vej!', en: 'That way!' }, no: W('Tusind tak!', 'Thanks a lot!', '#6aa8ff', '\u{1F427}'), stay: 2.4 },
};

export class Visitors {
  constructor(scene) { this.scene = scene; this.kinds = {}; this.now = null; this.plan = []; }
  // three visits a dinner: two who are after the meat, and one who really is not
  lineup() { const T = Object.keys(THIEVES); this.plan = [draw('ld-thief', T), draw('ld-thief', T)]; this.plan.splice(Math.floor(Math.random() * 3), 0, draw('ld-guest', Object.keys(GUESTS), 'giraffe')); }
  get(id) {
    if (this.kinds[id]) return this.kinds[id]; const polite = id in GUESTS, d = polite ? GUESTS[id] : THIEVES[id], g = d.make(), prop = d.prop ? d.prop() : null; this.scene.add(g);
    if (prop) (id === 'giraffe' ? g.userData.head : this.scene).add(prop); return (this.kinds[id] = { ...d, id, polite, g, prop });
  }
  send(i) { const k = this.get(this.plan[i % 3]); this.now = k; Object.assign(k, { t: 0, state: 'come', px: 15, hit: 0, up: 0, said: 0, did: false }); k.g.visible = true; k.g.rotation.set(0, 0, 0); if (k.prop) { k.prop.visible = !k.polite; k.prop.scale.set(1, 1, 1); k.prop.rotation.set(0, 0, 0); for (const c of k.prop.children) c.visible = true; } return k; }
  scare() { const k = this.now; if (!k || k.state === 'flee' || k.state === 'leave') return false; k.state = 'flee'; k.t = 0; k.y0 = k.g.position.y; return true; }
  offer() { const k = this.now; if (!k?.polite || k.state !== 'try' || k.said) return false; k.said = k.t; return true; }
  clear() { for (const k of Object.values(this.kinds)) { k.g.visible = false; if (k.prop) k.prop.visible = false; } this.now = null; }
  // say(event): try, no, then, bolt, boing, scratch, rustle, pop, thud, fail, gone
  update(dt, t, say) {
    const k = this.now; if (!k) return; k.t += dt;
    const { head, legs: L, body } = k.g.userData, run = k.state !== 'try'; let y = 0, z = k.z;
    L.forEach((l, i) => { l.rotation.x = run ? Math.sin(t * (k.state === 'flee' ? 26 : k.polite ? 8 : 13) + (i % 3 ? Math.PI : 0)) * (k.polite ? 0.45 : 0.75) : 0; });
    head.rotation.set(0, 0, 0); body.rotation.set(0, 0, k.id === 'penguin' && run ? 0.16 * Math.sin(t * 12) : 0); body.position.y = 0;
    if (k.state === 'come') {
      k.px = Math.max(k.x, k.px - dt * 5.2); k.g.rotation.y = -Math.PI / 2;
      if (k.id === 'ladder') { k.prop.position.set(k.px + 1.2, 1.7, z); k.prop.rotation.set(0, 0, 1.35); } else if (k.id === 'bounce') { k.prop.position.set(k.px, 1.5, z); k.prop.rotation.set(0, 0, 0.1); } else if (k.id === 'balloons') k.prop.position.set(k.px, 1.4, z); else if (k.id === 'bush') k.prop.position.set(k.px, 0.75, z);
      if (k.px <= k.x) { k.state = 'try'; k.t = 0; say('try', k); }
    } else if (k.state === 'try' && k.polite) {
      if (!k.said && k.t > 5) k.said = k.t; const n = k.said ? k.t - k.said : -1; if (k.said && !k.hit) { k.hit = 1; say('no', k); }
      const shake = n >= 0 && n < 1.4 ? 0.55 * Math.sin(n * 15) : 0;
      if (k.id === 'penguin') { k.g.rotation.y = -0.4 + 0.5 * Math.sin(k.t * 1.6) * (n < 0 ? 1 : 0); head.rotation.x = -0.35; body.rotation.z = 0.05 * Math.sin(k.t * 5); if (n >= 0) y = 0.35 * Math.abs(Math.sin(n * 7)) * Math.max(0, 1 - n); }
      else if (k.id === 'zebra') { k.g.rotation.y = -1; head.rotation.x = n < 0 ? 0.75 + 0.12 * Math.sin(k.t * 9) : -0.45; if (n >= 0) y = 0.5 * Math.max(0, Math.sin(n * 9)) * Math.max(0, 1 - n * 1.5); }
      else { head.rotation.set(n < 0 ? 0.12 + 0.08 * Math.sin(k.t * 6) : k.did ? (k.id === 'giraffe' ? 0.1 * Math.sin(n * 14) : -0.45) : -0.1, shake, 0); }
      if (k.then && n > 2.7 && !k.did) { k.did = true; if (k.prop) k.prop.visible = true; say('then', k); }
      if (k.bolt && n > k.bolt) { this.scare(); say('bolt', k); } else if (k.stay && n > k.stay) { k.state = 'leave'; k.t = 0; }
    } else if (k.state === 'try') {
      const u = k.t;
      if (k.id === 'ladder') { // up all five rungs, and still nowhere near
        k.g.rotation.y = Math.PI; k.prop.position.set(k.x, 0, 0.75); k.prop.rotation.set(0.12, 0, 0); const up = clamp((u - 0.4) / 2, 0, 1), dn = clamp((u - 4.6) / 0.35, 0, 1);
        y = 1.55 * up * (1 - dn); body.rotation.x = -1.15 * up * (1 - dn); z = k.z + 0.1; L.forEach((l, i) => { l.rotation.x = up < 1 ? Math.sin(u * 12 + i * 2) * 0.6 : i < 2 ? -1.6 + 0.6 * Math.sin(u * 15 + i * 3) : 0; }); if (dn >= 1 && !k.hit) { k.hit = 1; say('thud', k); }
      } else if (k.id === 'lion') { // a little way up, and all the way down
        const n = u % 2.9, up = clamp(n / 1.2, 0, 1), dn = clamp((n - 1.6) / 1, 0, 1); k.g.rotation.y = Math.PI; y = 1.7 * up * (1 - dn); z = trunkR(y) + 0.62; body.rotation.x = -1.35 * Math.min(1, up * 2) * (1 - Math.max(0, dn * 5 - 4));
        L.forEach((l, i) => { l.rotation.x = -0.7 + 0.5 * Math.sin(u * (dn > 0 && dn < 1 ? 40 : 12) + i * 2); }); if (dn > 0 && dn < 1 && k.hit !== Math.floor(u / 2.9) + 1) { k.hit = Math.floor(u / 2.9) + 1; say('scratch', k); }
      } else if (k.id === 'balloons') { // up, up, pop, pop, pop
        const gone = clamp(Math.floor((u - 2.8) / 0.7) + 1, 0, 3); k.up += ([3.1, 2.2, 1.1, 0][gone] - k.up) * Math.min(1, dt * (gone > 2 ? 9 : 1.6)); y = k.up; k.g.rotation.y = -1.1 + 0.25 * Math.sin(u * 1.5); body.rotation.x = -0.35 * Math.min(1, y);
        L.forEach((l, i) => { l.rotation.x = Math.min(1, y) * 0.7 * Math.sin(u * 9 + i * 2); }); k.prop.position.set(k.x, y + 1.4, z); k.prop.rotation.z = 0.08 * Math.sin(u * 2);
        if (gone > k.hit) { k.hit = gone; k.prop.children[gone - 1].visible = false; say('pop', k); if (gone === 3) say('thud', k); }
      } else if (k.id === 'bush') { // nobody here but us bushes
        const n = u / 1.1, h = Math.floor(n), f = n - h; k.g.rotation.y = -Math.PI / 2; if (h > k.hit) { k.hit = h; say('rustle', k); }
        k.px = k.x - 0.55 * Math.min(4, h + clamp(f * 2, 0, 1)); y = f < 0.5 ? (h > 3 ? 1.5 : 0.45) * Math.sin(f * 2 * Math.PI) : 0; k.prop.position.set(k.px, 0.75 + y * 1.15, z); k.prop.rotation.z = f < 0.5 ? 0.06 * Math.sin(u * 20) : 0;
      } else { // so close, every single time
        k.prop.position.set(k.x, 0, z); k.prop.rotation.set(0, 0, 0); const n = (u % 1.15) / 1.15, h = 1.2 + Math.min(2.1, u * 0.6); y = 0.5 + 4 * n * (1 - n) * h; k.g.rotation.y = Math.PI * 0.12; body.rotation.x = -0.5 * Math.sin(n * Math.PI); L.forEach((l, i) => { l.rotation.x = Math.sin(n * Math.PI) * (i < 2 ? -2.2 : 0.9); });
        k.prop.scale.y = 1 - 0.25 * Math.max(0, 1 - n * 6); if (k.hit !== Math.floor(u / 1.15) + 1) { k.hit = Math.floor(u / 1.15) + 1; say('boing', k); }
      }
      if (k.id !== 'bush') head.rotation.x = -0.35; if (u > k.sec) { k.state = 'leave'; k.t = 0; say('fail', k); }
    } else {
      const fast = k.state === 'flee', hop = fast ? Math.max(0, 1 - k.t / 0.5) : 0; y = fast ? (k.y0 || 0) * hop + Math.sin(Math.min(1, k.t / 0.4) * Math.PI) * 0.8 : 0;
      if (!fast || k.t > 0.35) k.px += dt * (fast ? 11 : 3.4); k.g.rotation.y = Math.PI / 2; head.rotation.x = fast || k.polite ? 0 : 0.5; z = k.z + (k.polite ? 0 : 0.5);
      if (k.id === 'balloons') k.prop.position.y += dt * 4; if (k.id === 'bush') k.prop.position.y = Math.max(0.35, k.prop.position.y - dt * 3); // whatever they brought stays behind
      if (k.px > 17) { k.g.visible = false; if (k.prop) k.prop.visible = false; this.now = null; say('gone', k); return; }
    }
    k.g.position.set(k.px, y, z);
  }
}
