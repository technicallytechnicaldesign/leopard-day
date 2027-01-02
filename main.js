// Leopard Day: sneak through the grass, carry dinner up the tree, look out over everything, keep dinner safe, and have a nap.
import * as THREE from './vendor/three.module.js';
import { Savanna, groundHeight, BRANCH, PERCH, TRAIL, trunkR } from './savanna.js';
import { Leopard, Steak, KINDS, portraits } from './leopard.js';
import { Friends, Visitors, PLACES } from './animals.js';
import { LeoSfx } from './sounds.js';
import { FACTS, QUIZ, Teacher, voice, store } from './facts.js';
import { Sparkles, Confetti, Words, Hearts } from './effects.js';
import { clamp, easeInOut } from './util.js';
import { AnimalLookout } from './lookout.js';

const $ = (id) => document.getElementById(id), BITES = 7, FIND = 5;
const canvas = $('game'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.1, 700);
const land = new Savanna(scene, PLACES), friends = new Friends(scene), visitors = new Visitors(scene), steak = new Steak();
const sparkles = new Sparkles(scene), confetti = new Confetti(scene), words = new Words(scene), hearts = new Hearts(scene), sfx = new LeoSfx(), teacher = new Teacher(showFact);
scene.add(steak.group);

const S = { mode: 'menu', phase: 'menu', t: 0, days: 0, bites: 0, found: 0, answered: true, asked: 0, marks: new Set(), hold: false, x: 0, y: 0, idle: 0 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), _v = V(), _w = V(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const later = []; const after = (sec, fn) => later.push({ in: sec, fn });
const cam = { p: V(0, 3, 50), l: V(0, 1, 40), wp: V(), wl: V(), k: 3, fov: 60, zoom: 1, wz: 1 };
const once = (id, fn) => { if (!S.marks.has(id)) { S.marks.add(id); fn(); } };

// ---------- who ----------
let kind = KINDS[store.read('ld-kind', 'plet')] ? store.read('ld-kind', 'plet') : 'plet', leo, cub = null;
function setKind(k) {
  kind = k; store.write('ld-kind', k);
  for (const l of [leo, cub]) if (l) { scene.remove(l.group); l.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }
  steak.group.removeFromParent(); scene.add(steak.group);
  leo = new Leopard(k); cub = KINDS[k].cub ? new Leopard(k, { cub: true }) : null;
  scene.add(leo.group); if (cub) scene.add(cub.group);
}

// ---------- picture quality steps down by itself on slower devices ----------
const LEVELS = [{ dpr: 2, grass: 1, shadows: true }, { dpr: 1.5, grass: 0.6, shadows: true }, { dpr: 1.1, grass: 0.4, shadows: false }]; let level = 0; const pace = { t: 0, n: 0, slow: 0 };
function resize() {
  const w = innerWidth, h = innerHeight, q = LEVELS[level];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); renderer.setSize(w, h); land.grass.count = Math.floor(land.GRASS * q.grass); land.sun.castShadow = q.shadows;
  cam.fov = w < h ? 66 : 50; camera.aspect = w / h; camera.updateProjectionMatrix(); document.body.classList.toggle('portrait', h > w);
}
function setQuality(i) { level = clamp(i, 0, 2); resize(); }
function watchPace(raw) {
  if (raw > 0.25 || document.hidden || S.mode === 'menu') { pace.t = pace.n = 0; return; }
  pace.t += raw; pace.n++; if (pace.t < 2) return;
  pace.slow = pace.t / pace.n > 0.027 ? pace.slow + 1 : 0; pace.t = pace.n = 0;
  if (pace.slow >= 2 && level < 2) { pace.slow = 0; setQuality(level + 1); }
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));

// ---------- words on the screen ----------
const both = (l) => (voice.lang === 'da' ? `<b>${l.da}</b>` : voice.lang === 'en' ? `<b>${l.en}</b>` : `<b>${l.da}</b><small>${l.en}</small>`);
function hint(l) { $('hint').hidden = !l; if (l) $('hint').innerHTML = both(l); }
const wildlife = new AnimalLookout({
  both, sfx,
  deal(visit) {
    land.set(visit.sky, 0.8);
    friends.watch(visit);
    wildlife.friends = friends.list;
    Object.assign(S, { yaw: -0.12, pitch: -0.21, on: null });
    cam.wz = 1;
    lookCam();
  },
  pan(friend) { S.on = friend; hint(null); },
  see(friend) {
    S.on = friend;
    hint(null);
    sfx.chime(wildlife.friends.filter((f) => f.found).length);
    hearts.burst(friend.top, 6, 1.6, 2);
  },
  play(friend, info) {
    friend.motion = info.motion;
    friend.motionTime = 0;
    sfx[friend.sound]();
    const water = info.effect === '💦' || info.effect === '🫧';
    const at = _v.copy(friend.top);
    sparkles.burst(at, water ? '#7ddfff' : friend.word.swatch, water ? 42 : 22, water ? 3.2 : 1.4);
    const action = { ...info.action, icon: info.effect, swatch: friend.word.swatch };
    words.show(action, at, upright() ? 2.45 : 2);
  },
});
function act(l, cls = '') { const b = $('act'), key = l ? l.icon + l.da + cls + voice.lang : ''; b.hidden = !l; if (!l || b.dataset.key === key) return; b.dataset.key = key; b.className = cls; b.innerHTML = `<span>${l.icon}</span>${both(l)}`; }
const FACT_SEC = 8; let factFor = 0, fact = null, factPart = '';
// While there is something to do a fact is a slim strip, one language at a time; at nap time there is room for both.
function drawFact() {
  const slim = S.phase !== 'nap', l = voice.lang === 'both' ? (factFor > FACT_SEC / 2 ? 'da' : 'en') : voice.lang, part = slim ? l : 'full';
  if (part === factPart) return; factPart = part; $('fact').classList.toggle('slim', slim);
  $('fact').innerHTML = `<i>${fact.icon}</i><p>${slim ? `<b>${fact[l]}</b>` : both(fact)}</p>${fact.isNew && !slim ? '<em>\u{1F4D6}+1</em>' : ''}`;
}
function showFact(f, isNew) { fact = { ...f, isNew }; factPart = ''; factFor = FACT_SEC; drawFact(); $('fact').hidden = false; }
function meter(icon, n, max) { $('meter').hidden = !max; if (!max) return; $('meter').innerHTML = Array.from({ length: max }, (_, i) => `<i data-i="${icon}" class="${i < n ? 'on' : ''}"></i>`).join(''); }
const word = (w, at, size = 1) => { words.show(w, at, innerWidth < innerHeight ? size * 0.8 : size); voice.say(w); };
const blink = $('blink'); let blinking = false;
function cut(fn) { if (blinking) return; blinking = true; blink.classList.add('on'); after(0.45, () => { fn(); aim(1); blink.classList.remove('on'); blinking = false; }); }

// ---------- the camera ----------
function look(px, py, pz, lx, ly, lz, k = 3) { cam.wp.set(px, py, pz); cam.wl.set(lx, ly, lz); cam.k = k; }
function aim(dt) {
  const k = dt >= 1 ? 1 : 1 - Math.exp(-cam.k * dt); cam.p.lerp(cam.wp, k); cam.l.lerp(cam.wl, k); cam.zoom += (cam.wz - cam.zoom) * (dt >= 1 ? 1 : 1 - Math.exp(-3.5 * dt));
  camera.position.copy(cam.p); camera.lookAt(cam.l); const f = cam.fov * cam.zoom; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
}
const upright = () => innerWidth < innerHeight;

// ---------- sneaking ----------
const prey = { z: 0, state: 'trot', t: 0, spooks: 0 };
function toSneak() {
  S.phase = 'sneak'; S.t = 0; S.held = false; S.marks.clear(); S.idle = 0; land.set('dawn', 0.5); visitors.clear(); confetti.stop(); cam.wz = 1;
  Object.assign(prey, { z: TRAIL - 15, state: 'trot', t: -2, spooks: 0 }); steak.group.removeFromParent(); scene.add(steak.group); steak.setBites(0); steak.limp = 0; steak.peek = 0; steak.group.scale.setScalar(1.35); steak.group.visible = true;
  Object.assign(leo, { lie: 0, climb: 0, crouch: 0, walk: 0, full: 0, sleepy: 0, party: 0, wild: 0, lookX: 0, lookY: 0 }); leo.inner.quaternion.identity(); leo.group.position.set(0, 0, TRAIL); leo.group.rotation.set(0, Math.PI, 0); leo.fade(1);
  if (cub) { Object.assign(cub, { lie: 0, climb: 0, sleepy: 0, party: 0, full: 0 }); cub.inner.quaternion.identity(); cub.group.visible = true; cub.group.position.set(0.5, 0, TRAIL + 2.6); cub.group.rotation.set(0, Math.PI, 0); cub.fade(1); }
  sneakCam(); meter('', 0, 0); $('paws').hidden = true; $('lookarrow').hidden = true;
  hint({ da: 'Hold fingeren nede og snig dig frem', en: 'Hold your finger down and sneak' });
}
const sneakCam = () => { const p = leo.group.position; if (upright()) look(p.x * 0.6, 4 + (cub ? 0.4 : 0), p.z + 5.6 + (cub ? 0.9 : 0), p.x * 0.8, -0.3, p.z - 5.5, 4); else look(p.x * 0.6, 2.9, p.z + 6, p.x * 0.8, 1, p.z - 6, 4); };
function sneak(dt) {
  const p = leo.group.position, looking = prey.state === 'look', going = S.hold || S.tap > 0; S.tap -= dt; prey.t += dt; S.idle = going ? 0 : S.idle + dt;
  leo.walk += ((going ? 1 : 0) - leo.walk) * Math.min(1, dt * 9); leo.crouch += ((going ? 0.35 : 0.85) - leo.crouch) * Math.min(1, dt * 6);
  const hidden = !going && (looking || prey.state === 'warn'); S.fade = (S.fade ?? 1) + ((hidden ? 0.45 : 1) - (S.fade ?? 1)) * Math.min(1, dt * 4); leo.fade(S.fade); cub?.fade(S.fade);
  if (going) { p.z -= 3.1 * leo.walk * dt; p.x = clamp(p.x + S.x * 1.4 * dt, -3, 3); if ((S.stepIn = (S.stepIn || 0) - dt) < 0) { S.stepIn = 0.3; sfx.step(Math.random()); } }
  // dinner trots along, then turns round to check
  const slow = prey.spooks > 2 ? 0.45 : 1;
  if (prey.state === 'trot') { if (prey.z > 8) prey.z -= 1.3 * slow * dt; steak.trot = prey.z > 8 ? 0.6 : 0.15; steak.alert = 0; if (prey.t > 2.6 + (prey.gap || 0)) { prey.state = 'warn'; prey.t = 0; sfx.huh(); hint({ da: 'Stå stille, når den kigger!', en: 'Freeze when it looks!' }); } }
  else if (prey.state === 'warn') { steak.trot = 0; steak.alert = 1; if (prey.t > 1.15) { prey.state = 'look'; prey.t = 0; } }
  else if (looking) {
    if (going && prey.t > 0.3 && leo.walk > 0.5) { // seen!
      prey.state = 'dash'; prey.t = 0; prey.spooks++; sfx.boing(); sfx.wheee(); word({ da: 'hov!', en: 'whoops!', swatch: '#ff5f7e', icon: '\u{1F62E}' }, _v.set(0, 2.5, prey.z), 1.7);
      hint({ da: 'Stå stille, når den kigger!', en: 'Freeze when it looks!' });
    } else if (prey.t > 2) { prey.state = 'trot'; prey.t = 0; prey.gap = Math.random() * 1.4; hint(null); if (!going || prey.spooks > 2) { S.froze = 1; once('hid', () => { teacher.tell('spots'); hint(null); word({ da: 'usynlig!', en: 'invisible!', swatch: '#8fd66a', icon: '\u{1F33E}' }, _v.copy(p).add(_w.set(0, 1.7, 0)), 1.3); }); } }
  } else { steak.trot = 1.6; steak.alert = 1; if (prey.z > 8) prey.z -= 7 * dt; if (prey.t > 0.8) { prey.state = 'trot'; prey.t = 0; } }
  // it stops, turns where you can see it turn, and out come the eyes
  const about = prey.state === 'look' || prey.state === 'warn' && prey.t > 0.4, gap = wrap((about ? 0 : Math.PI) - steak.group.rotation.y); steak.group.rotation.y += clamp(gap, -6.5 * dt, 6.5 * dt); steak.peek = about && Math.abs(gap) < 1.2 ? 1 : 0; steak.group.position.set(Math.sin(prey.z * 0.35) * 0.7, groundHeight(0, prey.z), prey.z);
  if (looking || prey.state === 'warn') act({ icon: '\u{270B}', da: 'STOP!', en: 'FREEZE!' }, 'stop'); else act({ icon: '\u{1F43E}', da: 'Hold!', en: 'Hold!' }, 'go');
  if (S.idle > 9 && !looking) { S.idle = 0; hint({ da: 'Hold fingeren nede og snig dig frem', en: 'Hold your finger down and sneak' }); }
  if (cub) followMum(dt, going);
  sneakCam(); if (p.z - prey.z < 4.6 && !looking && prey.state !== 'warn') pounce();
}
function followMum(dt, going) { const c = cub.group.position, p = leo.group.position; c.x += (p.x + 0.95 + 0.2 * Math.sin(S.t * 1.5) - c.x) * Math.min(1, dt * 3); c.z += (p.z + 1.7 - c.z) * Math.min(1, dt * 3); cub.walk += ((going ? 1 : 0) - cub.walk) * Math.min(1, dt * 7); cub.crouch = leo.crouch * 0.8; once('tip', () => after(1.5, () => teacher.tell('tip'))); }
function pounce() {
  S.phase = 'pounce'; S.t = 0; S.from = leo.group.position.clone(); S.to = steak.group.position.clone(); steak.peek = 0; act(null); hint(null); leo.fade(1); cub?.fade(1); sfx.wheee(); leo.say(0.7); leo.wild = 1;
}
function leap(dt) {
  const k = clamp(S.t / 0.65, 0, 1), to = S.to; leo.group.position.lerpVectors(S.from, to, k); leo.group.position.y = Math.sin(k * Math.PI) * 2.1; leo.walk = 0; leo.crouch = 0; leo.climb = 0.5 * Math.sin(k * Math.PI); steak.alert = 1;
  if (k >= 1) once('pof', () => { // a cartoon cloud, and it is over
    sfx.thud(); sfx.pop(0.05); const at = _v.copy(to).setY(1.2); sparkles.burst(at, '#fff0c8', 90, 3.4); sparkles.burst(at, '#ffd23f', 40, 2.4); word({ da: 'HAPS!', en: 'GOTCHA!', swatch: '#ff5f7e', icon: '\u{1F969}' }, at.setY(2.3), 2); leo.climb = 0;
    S.held = true; steak.group.scale.setScalar(0.72); steak.trot = 0; steak.alert = 0; steak.limp = 1; teacher.tell('food');
  });
  const p = leo.group.position; look(p.x + 3.4, 2.4, p.z + (upright() ? 6.4 : 5), p.x, 1.1, p.z, 3); if (S.t > 3) { S.phase = 'carry'; S.t = 0; S.from = p.clone(); }
  if (cub) { cub.walk = 0; cub.wild = 1; }
}
// Dinner hangs from her mouth and always the right way up, also when she climbs.
function hang() {
  leo.group.updateMatrixWorld(true); leo.mouth.getWorldPosition(steak.group.position); const c = leo.climb * (S.phase === 'climb' ? 1 : 0);
  steak.group.position.add(_w.set(0.62 * c, -1.02 - 0.05 * c, 0.42 * c)); steak.group.rotation.set(0, leo.group.rotation.y * (1 - c) + 0.35 * c, 0.1 * Math.sin(S.t * 3));
}
function carry(dt) {
  const k = clamp(S.t / (S.from.z / 7), 0, 1), p = leo.group.position; p.set(S.from.x * (1 - k), 0, S.from.z + (2.6 - S.from.z) * k); leo.walk = k < 1 ? 1.15 : 0; leo.wild = 0.2; leo.lookX = -0.25;
  if (cub) followMum(dt, k < 1); if (upright()) look(p.x + 1.5, 4.2, p.z + 7, 0, 2.4, p.z - 5, 4); else look(p.x + 2, 3, p.z + 7, 0, 2, p.z - 5, 4);
  if (k >= 1) toClimb();
}

// ---------- up the tree ----------
const UP = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)));
function toClimb() {
  S.phase = 'climb'; S.t = 0; S.idle = 0; S.h = 0.2; S.want = 0.2; S.paw = 0; act(null); $('paws').hidden = false; paws(); leo.walk = 0; leo.lookX = -0.1; meter('', 0, 0); land.set('day', 0.12);
  hint({ da: 'Tryk på poterne og klatr op!', en: 'Tap the paws and climb!' });
  if (S.mode === 'watch') look(1.4, 1.9, upright() ? 9 : 8, 0.2, 1.1, 0, 3);
  else teacher.tell('strong');
}
const paws = () => $('paws').querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i === S.paw));
function pull(x, auto = false) {
  const good = auto || (x > 0 ? 1 : 0) === S.paw; S.want = Math.min(BRANCH, S.want + (good ? 0.68 : 0.4)); S.paw = 1 - S.paw; paws(); S.idle = 0; S.swing = 1;
  sfx.claw(); if (good && !auto) sfx.bell(392 * Math.pow(2, S.want * 2 / 12), 0, 0.5, 0.06); sparkles.burst(_v.set((S.paw ? -1 : 1) * 0.4, S.h + 1.6, trunkR(S.h) + 0.3), '#c99a6a', 7, 1.2); leo.gait += Math.PI; if (S.want > 2) hint(null); if (S.want > 3) teacher.tell('tail');
}
function climbUp(dt) {
  S.idle += dt; if (S.idle > 4) pull(0, true); S.h += (S.want - S.h) * Math.min(1, dt * 5); S.swing = Math.max(0, (S.swing || 0) - dt * 1.4); leo.climb = Math.min(1, leo.climb + dt * 4); leo.wild = 0.5 + S.swing;
  const y = S.h, sway = Math.sin(S.t * 2.2) * 0.12 + (S.paw ? 1 : -1) * 0.13 * S.swing;
  leo.group.position.set(sway * 0.7, y - 0.1, trunkR(y + 0.6) + 0.2); leo.group.rotation.set(0, 0, 0); leo.inner.quaternion.slerp(UP, Math.min(1, dt * 7)); leo.inner.rotateY(-sway * 0.25);
  if (cub) { cub.group.rotation.set(0, 0, 0); cub.climb = leo.climb; cub.walk = 0; cub.crouch = 0; cub.gait = leo.gait; cub.wild = 0.7; cub.inner.quaternion.slerp(UP, Math.min(1, dt * 7)); const cy = Math.max(0, y - 2.1); cub.group.position.set(-sway + 0.25, cy, trunkR(cy + 0.3) + 0.1); }
  look(1.4, y + 1.7, upright() ? 9 : 8, 0.2, y + 0.9, 0, 3); if (S.h > BRANCH - 0.35 && !S.marks.has('top')) { S.marks.add('top'); sfx.magic(); hint(null); $('paws').hidden = true; after(0.7, () => cut(toLookout)); }
}

// ---------- the lookout ----------
const ears = new THREE.Group(); camera.add(ears); scene.add(camera);
function dressEars() { ears.clear(); const l = new Leopard(kind); l.update(0.01, 0); l.head.position.set(0, 0, 0); l.head.rotation.set(0.1, Math.PI, 0); l.head.scale.setScalar(0.62); l.eyes.visible = false; ears.add(l.head); }
function toLookout() {
  S.phase = 'lookout'; S.t = 0; S.found = 0; S.yaw = -0.12; S.pitch = -0.2; S.seek = 0; S.on = null; S.onT = S.since = 0; S.hush = 0; leo.group.visible = false; if (cub) cub.group.visible = false; dressEars();
  act(null);
  if (S.mode === 'watch') {
    wildlife.open();
    hint({ da: 'Træk og kig. Tryk, når du ser noget!', en: 'Drag to look. Tap when you spot something!' });
    after(5, () => hint(null));
  } else {
    land.set('day', 0.8); friends.deal();
    meter('\u{1F440}', 0, FIND); hint({ da: 'Træk for at kigge rundt', en: 'Drag to look around' }); teacher.tell('view');
    lookCam();
  }
}
const lookCam = () => { const c = Math.cos(S.pitch); look(PERCH.x, PERCH.y, PERCH.z, PERCH.x + Math.cos(S.yaw) * c * 5, PERCH.y + Math.sin(S.pitch) * 5, PERCH.z + Math.sin(S.yaw) * c * 5, 14); };
const angleTo = (f) => Math.atan2(f.z - PERCH.z, f.x - PERCH.x);
function drag(dx, dy) {
  if (S.phase !== 'lookout' || (S.mode === 'watch' && wildlife.covered)) return;
  if (S.mode === 'watch') { S.on = null; hint(null); }
  S.yaw = clamp(S.yaw - dx * 0.0042, -1.75, 1.65); S.pitch = clamp(S.pitch + dy * 0.003, -0.5, 0.15); if (Math.abs(dx) > 1) { S.moved = true; S.seek = 0; }
}
function watchAnimals(dt) {
  if (keys.has('ArrowLeft')) drag(9, 0);
  if (keys.has('ArrowRight')) drag(-9, 0);
  const reading = !$('encounter').hidden;
  if (S.on) {
    const f = S.on, ease = Math.min(1, dt * 6);
    // keep the animal clear of the card: above it on an upright phone, left of it on a sideways one
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const lift = reading && upright() ? Math.atan(0.35 * half) : 0;
    const aside = reading && !upright() && innerHeight <= 520 ? Math.atan(0.22 * half * camera.aspect) : 0;
    S.yaw += wrap(angleTo(f) + aside - S.yaw) * ease;
    S.pitch += (Math.atan2(f.y + f.h * 0.65 - PERCH.y, Math.hypot(f.x - PERCH.x, f.z - PERCH.z)) - lift - S.pitch) * ease;
  }
  cam.wz = reading ? 0.78 : 1;
  poseEars();
  lookCam();
}
function poseEars() {
  const h = upright() ? -0.95 : -0.78;
  ears.position.set(0.05 * Math.sin(S.t * 1.2), h * cam.zoom + 0.012 * Math.sin(S.t * 2), -1.45);
  ears.scale.setScalar(cam.zoom);
}
function lookAround(dt) {
  if (S.mode === 'watch') { watchAnimals(dt); return; }
  S.seek += dt; S.hush -= dt; S.since = S.hush > 0 ? 0 : (S.since || 0) + dt; const easy = clamp((S.since - 6) / 14, 0, 1); // wild swiping finds friends too, the longer it takes
  if (keys.has('ArrowLeft')) drag(9, 0); if (keys.has('ArrowRight')) drag(-9, 0);
  const left = friends.list.filter((f) => !f.found); let near = null, d = 9; for (const f of left) { const a = Math.abs(wrap(angleTo(f) - S.yaw)); if (a < d) { d = a; near = f; } }
  if (S.on && S.hush > 0) { S.yaw += wrap(angleTo(S.on) - S.yaw) * Math.min(1, dt * 4); S.pitch += (Math.atan2(S.on.h * 0.85 - PERCH.y, Math.hypot(S.on.x - PERCH.x, S.on.z - PERCH.z)) - S.pitch) * Math.min(1, dt * 4); cam.wz = 0.62; } else cam.wz = 1;
  if (S.found < FIND && S.hush <= 0 && near && d < 0.13 + 0.4 * easy && S.t > 1.2) { if ((S.onT += dt) > 0.35 - 0.3 * easy) find(near); } else S.onT = 0;
  const arrow = $('lookarrow'), lost = S.seek > 4 && near && S.hush <= 0 && S.found < FIND; arrow.hidden = !lost; if (lost) { const right = wrap(angleTo(near) - S.yaw) > 0; arrow.className = right ? 'r' : 'l'; arrow.textContent = right ? '\u{1F449}' : '\u{1F448}'; }
  if (S.since > 11 && near) S.yaw += clamp(wrap(angleTo(near) - S.yaw) * 3, -0.6, 0.6) * dt; // still nothing? her head turns by itself
  poseEars(); lookCam();
}
function find(f) {
  f.found = true; f.hopT = 0; S.found++; S.on = f; S.onT = 0; S.hush = 2.4; S.seek = 0; hint(null); meter('\u{1F440}', S.found, FIND); sfx[f.sound](); sfx.chime(S.found); word(f.word, _v.copy(f.top), upright() ? 3.4 : 3); sparkles.burst(f.top, f.word.swatch, 40, 3); hearts.burst(f.top, 6, 1.6, 2);
  if (S.found === 3) teacher.tell('print'); if (S.found >= FIND) after(3, () => cut(toGuard));
}

// ---------- dinner time, with visitors ----------
function toGuard() {
  S.phase = 'guard'; S.t = 0; S.biteIn = 0; S.roarIn = 0; S.bites = 0; S.sent = 0; S.idle = 0; visitors.lineup(); cam.wz = 1; ears.clear(); $('lookarrow').hidden = true; leo.group.visible = true; perch(); meter('\u{1F969}', 0, BITES); hint({ da: 'Tryk og tag en bid!', en: 'Tap and take a bite!' }); teacher.tell('safe'); eatButton();
}
function perch() {
  S.held = false;
  Object.assign(leo, { climb: 0, walk: 0, crouch: 0, lie: 1, wild: 0.1, lookX: 0.05, lookY: 0.35 }); leo.inner.quaternion.identity(); leo.group.position.set(2.1, BRANCH - 0.02, 0); leo.group.rotation.set(0, Math.PI / 2, 0); leo.fade(1);
  steak.group.removeFromParent(); scene.add(steak.group); steak.group.visible = true; steak.group.scale.setScalar(1.05); steak.group.position.set(4.1, BRANCH - 0.72, 0.32); steak.group.rotation.set(0, 0.25, 0.08); steak.limp = 1; steak.peek = 0;
  if (cub) { Object.assign(cub, { climb: 0, walk: 0, lie: 1, wild: 0.2, lookY: 0.5 }); cub.inner.quaternion.identity(); cub.group.visible = true; cub.group.position.set(0.1, BRANCH + 0.95, 0.25); cub.group.position.set(5.6, BRANCH + 0.16, 0); cub.group.rotation.set(0, -Math.PI / 2, 0); }
  guardCam();
}
const guardCam = () => (upright() ? look(3, 5, 12.8, 2.9, 4.2, 0, 3) : look(3, 4.8, 11.5, 3, 4.3, 0, 3));
const eatButton = () => act({ icon: '\u{1F969}', da: 'Mums!', en: 'Yum!' }), roarButton = () => act({ icon: '\u{1F43E}', da: 'SAV-SAV!', en: 'ROAR!' }, 'stop');
function guard(dt) {
  guardCam(); S.idle += dt; const v = visitors.now;
  if (v) { leo.lookX += (0.5 - leo.lookX) * dt * 4; leo.lookY += (0.55 - leo.lookY) * dt * 4; leo.wild = 0.7; if (v.state === 'try' && v.t > 1 && !v.said) { if (v.polite) act(v.offer); else roarButton(); } else act(null); }
  else { leo.lookX += (0.05 - leo.lookX) * dt * 4; leo.lookY += (0.25 - leo.lookY) * dt * 4; leo.wild = 0.1; if (S.bites < BITES) eatButton(); else act(null); }
  if (!v && S.idle > 7) bite();
}
function bite() {
  if (S.bites >= BITES || S.t < 0.8 || (S.biteIn && S.t < S.biteIn)) return; S.biteIn = S.t + (S.bites % 2 ? 1.3 : 0.7); S.idle = 0; S.bites++; steak.setBites(S.bites); sfx.munch(); leo.say(0.5); leo.hop(); leo.full = S.bites / BITES; cub && S.bites % 2 === 0 && (cub.hop(), cub.say(0.5), cub.full = S.bites / BITES);
  meter('\u{1F969}', S.bites, BITES); sparkles.burst(_v.copy(steak.group.position).add(_w.set(-0.3, 1, 0.3)), '#ff8f86', 16, 1.6); hint(null);
  if ([2, 4, 6].includes(S.bites)) after(1.1, () => { if (S.phase === 'guard') { visitors.send(S.sent++); S.idle = 0; } });
  if (S.bites === BITES) { after(0.9, () => { sfx.burp(true); leo.say(1); word({ da: 'BØVS!', en: 'BURP!', swatch: '#a8f08a', icon: '\u{1F4A8}' }, _v.set(3.6, BRANCH + 2, 0.5), 2); }); after(3, toNap); }
}
function roar() {
  if (S.roarIn && S.t < S.roarIn) return; S.roarIn = S.t + 1; sfx.saw(); leo.say(1.2); leo.hop(); if (cub) after(0.9, () => { sfx.saw(true); cub.say(0.7); cub.hop(); }); word({ da: 'sav-sav-sav!', en: 'saw-saw-saw!', swatch: '#c98a4a', icon: '\u{1FA9A}' }, _v.set(3, BRANCH + 1.9, 0.6), 2.1); teacher.tell('saw');
  after(0.35, () => { if (visitors.scare()) { sfx.boing(); hearts.burst(_v.set(2.4, BRANCH + 1.5, 0.4), 8, 1.4, 1.4); } });
}
function visitorSays(what, v) {
  const card = (w, size = 2.2) => word(w, _v.set(Math.min(v.x + 0.6, v.wx ?? 4.3), v.id === 'giraffe' ? 3.6 : 2.8, v.z + 1.2), size);
  if (what === 'try') { sfx[v.sound](); card(v.word); if (v.polite) hint(null); else { teacher.tell(v.fact); once('roar', () => after(1.2, () => hint({ da: 'Tryk og brøl!', en: 'Tap and roar!' }))); } }
  if (what === 'no') { card(v.no, 2.6); hint(null); if (v.id === 'zebra') sfx.whinny(); else if (v.id === 'penguin') sfx.quack(); else sfx.snort(); }
  if (what === 'then') {
    sfx[v.thenSound](); card(v.then, 2.6); after(1.4, () => teacher.soon(v.fact));
    if (v.id === 'elephant') for (const s of [0, 0.35, 0.7, 1.05]) after(s, () => { sparkles.burst(_v.set(3 + Math.random() * 2, BRANCH + 1.5, 0.8), '#5fc8e8', 60, 2.6); leo.hop(); cub?.hop(); });
    else for (const s of [0.5, 1.1]) after(s, () => { sfx.munch(); sparkles.burst(_v.set(4.8, 5.9, 2), '#7fb848', 14, 1.4); });
  }
  if (what === 'bolt') sfx.boing(); if (what === 'rustle') sfx.rustle(); if (what === 'pop') { sfx.pop(); sparkles.burst(_v.set(v.x, v.g.position.y + 2.9, v.z), '#ffd23f', 24, 2.2); }
  if (what === 'boing') sfx.boing(); if (what === 'scratch') sfx.scratch(); if (what === 'thud') { sfx.thud(); sparkles.burst(_v.set(v.x, 0.5, 2), '#e8c88a', 20, 2); }
  if (what === 'fail') { sfx.aww(); word({ da: 'øv!', en: 'oh, bother!', swatch: '#9ad8ff', icon: '\u{1F61E}' }, _v.set(v.x + 0.6, 2.6, 2.6), 1.7); } if (what === 'gone') { S.idle = 0; hint(null); }
}

// ---------- nap time: a party, three questions, and sleep ----------
function toNap() { S.phase = 'nap'; S.t = 0; S.marks.clear(); S.answered = true; S.asked = 0; S.days++; visitors.clear(); act(null); meter('', 0, 0); hint(null); sfx.party(); confetti.start(_v.set(2.5, BRANCH + 1, 2)); leo.party = 1; if (cub) cub.party = 1; }
function nap(dt) {
  guardCam(); const at = (sec, fn) => { if (S.t >= sec) once(sec, fn); };
  for (const l of [leo, cub]) if (l) { l.party += ((S.t < 4.5 ? 1 : 0) - l.party) * Math.min(1, dt * 3); l.lookX += (0.1 - l.lookX) * dt * 3; }
  for (const s of [0.5, 1.5, 2.5, 3.5]) at(s, () => { hearts.burst(_v.set(1 + Math.random() * 4, BRANCH + 1, 0.5), 9, 1.5, 1.4); sparkles.burst(_v.set(Math.random() * 6, BRANCH + 1.5, 0.5), ['#ff5fa8', '#ffd23f', '#9ad8ff'][Math.floor(Math.random() * 3)], 30, 2.6); });
  at(4.8, () => { confetti.stop(); ask(); }); if (!S.answered) { S.t = Math.min(S.t, 5); return; }
  at(5.4, () => { sfx.lullaby(); word({ da: 'godnat!', en: 'nighty night!', swatch: '#ffd23f', icon: '\u{1F634}' }, _v.set(3, BRANCH + 2, 0.6), 2); teacher.now('rest'); land.set('sunset', 0.5); }); at(8, () => sfx.purr()); at(11, () => { sfx.setDay('night'); land.set('night', 0.7); }); at(13, () => sfx.purr());
  if (S.t > 5.4) for (const l of [leo, cub]) if (l) { l.sleepy = Math.min(1, l.sleepy + dt * 0.4); l.full = Math.max(0.3, l.full - dt * 0.05); l.wild = 0; }
  at(17.5, () => cut(() => { sfx.setDay('sunny'); toSneak(); }));
}
let deck = store.read('ld-deck', []).filter((i) => QUIZ[i]); // every question once before any comes back
function ask() {
  if (!deck.length) { deck = QUIZ.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
  const q = QUIZ[deck.pop()], box = $('quiz'), swap = Math.random() < 0.5; store.write('ld-deck', deck); S.asked++; S.answered = false; box.hidden = false; $('fact').hidden = true; factFor = 0;
  const btn = (o, ok) => `<button data-ok="${ok}"><i>${o.icon}</i>${both(o)}</button>`; box.innerHTML = `<h2>${both(q)}</h2><div>${swap ? btn(q.no, 0) + btn(q.yes, 1) : btn(q.yes, 1) + btn(q.no, 0)}</div><p></p>`; voice.stop(); voice.say(q, true);
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    voice.stop();
    if (b.dataset.ok === '1') {
      box.querySelectorAll('button').forEach((x) => { x.disabled = true; x.classList.toggle('yes', x === b); }); sfx.magic(); leo.hop(); hearts.burst(_v.set(3, BRANCH + 1.2, 0.5), 16, 1.6, 1.4); const yes = { da: 'Ja! Kloge leopard!', en: 'Yes! Clever leopard!' }; box.querySelector('p').innerHTML = both(yes); voice.say(yes);
      after(2.4, () => { if (S.phase !== 'nap') return; if (S.asked < 3) ask(); else { box.hidden = true; S.answered = true; } });
    } else { b.classList.add('no'); b.disabled = true; sfx.boing(); leo.hop(); box.querySelector('p').innerHTML = both(q.oops); voice.say(q.oops, true); }
  }));
}

// ---------- fingers and keys ----------
const keys = new Set(); let last = null, origin = null;
function press(x) { S.tap = S.phase === 'sneak' ? 0.35 : 0; if (S.phase === 'climb') { if (S.t > 0.4 && S.want < BRANCH) pull(x); } else if (S.phase === 'guard') { const v = visitors.now; if (!v) bite(); else if (v.state === 'try') { if (!v.polite) roar(); else if (v.t > 1 && visitors.offer()) { leo.say(0.7); leo.hop(); } } } else if (S.phase === 'nap' && S.t < 5) leo.hop(); }
function down(e) { if (S.mode === 'menu' || (S.mode === 'watch' && wildlife.covered)) return; S.hold = true; S.x = e.clientX / innerWidth * 2 - 1; origin = last = [e.clientX, e.clientY]; if (S.phase === 'lookout' && S.mode !== 'watch') spot(S.x, 1 - e.clientY / innerHeight * 2); press(S.x); }
// pointing straight at a friend works as well
function spot(x, y) {
  if (S.hush > 0 || S.found >= FIND) return; const r = innerWidth / innerHeight; let near = null, d = 0.3;
  for (const f of friends.list) if (!f.found) { _v.set(f.x, f.h * 0.55, f.z).project(camera); const k = Math.hypot((_v.x - x) * Math.min(1, r), (_v.y - y) * Math.min(1, 1 / r)); if (_v.z < 1 && k < d) { d = k; near = f; } }
  if (near) find(near);
}
canvas.addEventListener('pointerdown', (e) => { down(e); canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!last) return; S.x = e.clientX / innerWidth * 2 - 1; drag(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (S.mode !== 'watch' || S.phase !== 'lookout' || !origin || Math.hypot(origin[0] - e.clientX, origin[1] - e.clientY) > 9) return;
  let near, distance = 46;
  for (const f of friends.list) {
    _v.set(f.x, f.y + f.h * 0.49, f.z).project(camera);
    const d = Math.hypot((_v.x + 1) * innerWidth / 2 - e.clientX, (1 - _v.y) * innerHeight / 2 - e.clientY);
    if (_v.z > -1 && _v.z < 1 && d < distance) { near = f; distance = d; }
  }
  if (near) wildlife.discover(near, $('visit-help'));
});
const up = () => { S.hold = false; last = origin = null; };
$('act').addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.mode === 'menu') return; S.hold = true; S.x = 0; press(0); });
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up);
addEventListener('keydown', (e) => { if (S.mode === 'menu' || !$('quiz').hidden) return; if (e.key === 'Escape') { if (wildlife.covered) wildlife.dismiss(); else toMenu(); return; } if (S.mode === 'watch' && (wildlife.covered || (e.key === ' ' && e.target instanceof HTMLButtonElement))) return; keys.add(e.key); if ([' ', 'ArrowUp'].includes(e.key)) { S.hold = true; S.x = 0; } if (!e.repeat && [' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)) press(e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : S.paw ? 1 : -1); if (e.key === ' ') e.preventDefault(); });
addEventListener('keyup', (e) => { keys.delete(e.key); if ([' ', 'ArrowUp'].includes(e.key)) S.hold = false; });

// ---------- menu ----------
function start(mode = 'play') {
  sfx.start(); S.mode = mode; later.length = 0; blinking = false; blink.classList.remove('on'); voice.stop(); $('menu').hidden = true; $('hud').hidden = false; $('fact').hidden = true; $('quiz').hidden = true;
  if (mode === 'watch') {
    up(); keys.clear(); friends.clear(); S.marks.clear(); S.held = false; S.swing = 0; steak.group.visible = false;
    for (const cat of [leo, cub]) {
      if (!cat) continue;
      Object.assign(cat, { climb: 0, lie: 0, walk: 0, crouch: 0, full: 0, sleepy: 0, party: 0 });
      cat.group.visible = true; cat.group.position.set(0, 0, trunkR(0.6) + 0.2);
      cat.group.rotation.set(0, 0, 0); cat.inner.quaternion.identity(); cat.fade(1);
    }
    toClimb();
  } else toSneak();
  cam.p.copy(cam.wp).add(_v.set(3, 4, 6)); cam.l.copy(cam.wl);
}
function toMenu() {
  if (S.mode === 'watch') friends.clear();
  wildlife.stop();
  S.mode = 'menu'; S.phase = 'menu'; up(); keys.clear(); later.length = 0; blinking = false; blink.classList.remove('on'); voice.stop(); confetti.stop(); visitors.clear(); ears.clear(); teacher.queue.length = 0; factFor = 0; S.answered = true; cam.wz = 1; land.set('day', 0.8); sfx.setDay('sunny');
  leo.group.visible = true; Object.assign(leo, { sleepy: 0, party: 0, full: 0.2 }); if (cub) Object.assign(cub, { sleepy: 0, party: 0 }); steak.setBites(0); perch(); $('menu').hidden = false; $('hud').hidden = true; for (const i of ['quiz', 'fact', 'paws', 'lookarrow']) $(i).hidden = true; drawBook();
}
const pics = portraits();
for (const [k, sp] of Object.entries(KINDS)) { const b = document.createElement('button'); b.dataset.k = k; b.innerHTML = `<img src="${pics[k]}" alt=""><b>${sp.name}</b><span>${sp.da}<br>${sp.en}</span>`; b.addEventListener('click', () => { setKind(k); pick(); perch(); sfx.start(); sfx.saw(k === 'mille'); leo.say(0.8); leo.hop(); voice.say(sp); if (k === 'skygge') teacher.tell('black'); }); $('cats').append(b); }
const pick = () => document.querySelectorAll('#cats button').forEach((b) => b.classList.toggle('on', b.dataset.k === kind));
function setLang(l) { voice.lang = l; store.write('ld-lang', l); document.querySelectorAll('#lang button').forEach((b) => b.classList.toggle('on', b.dataset.l === l)); drawBook(); }
document.querySelectorAll('#lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.l)));
function drawBook() {
  $('bookn').textContent = `${teacher.book.size}/${FACTS.length}`; $('pages').innerHTML = FACTS.map((f, i) => (teacher.book.has(f.id) ? `<button data-i="${i}">${f.icon}</button>` : '<span>?</span>')).join('');
  $('page').innerHTML = both(teacher.book.size ? { da: 'Tryk på et billede.', en: 'Tap a picture.' } : { da: 'Tag på tur, så kommer der noget i bogen.', en: 'Go for a walk and the book fills up.' });
  $('pages').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { const f = FACTS[b.dataset.i]; voice.stop(); voice.say(f, true); $('page').innerHTML = both(f); $('pages').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }));
}
$('play').addEventListener('click', () => start()); $('watch-play').addEventListener('click', () => start('watch')); $('home').addEventListener('click', toMenu); $('bookbtn').addEventListener('click', () => { drawBook(); $('book').hidden = false; }); $('bookx').addEventListener('click', () => { voice.stop(); $('book').hidden = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { up(); sfx.suspend(); voice.stop(); } else if (S.mode !== 'menu') sfx.resume(); });

// ---------- loop ----------
const clock = new THREE.Clock(), _px = new THREE.Vector2(); let t = 0;
const STEP = { sneak, pounce: leap, carry, climb: climbUp, lookout: lookAround, guard, nap };
function frame(dt) {
  t += dt; S.t += dt; const due = []; for (let i = later.length - 1; i >= 0; i--) if ((later[i].in -= dt) <= 0) due.unshift(...later.splice(i, 1)); for (const d of due) d.fn();
  if (STEP[S.phase]) STEP[S.phase](dt); else { guardCam(); cam.wp.x += Math.sin(t * 0.3) * 0.6; leo.lookY = 0.5 + 0.3 * Math.sin(t * 0.5); }
  $('watch').classList.toggle('on', S.phase === 'sneak' && (prey.state === 'look' || prey.state === 'warn'));
  aim(dt); leo.update(dt, t); cub?.update(dt, t); steak.update(dt, t); if (S.held) hang(); friends.update(dt, t); visitors.update(dt, t, visitorSays); land.update(dt, t, camera.position, S.phase === 'lookout' ? V(12, 0, 0) : leo.group.position);
  if (S.mode === 'play') teacher.update(dt, $('quiz').hidden && S.phase !== 'pounce'); if (factFor > 0) { if ((factFor -= dt) <= 0) $('fact').hidden = true; else drawFact(); }
  sparkles.update(dt); confetti.update(dt, t); words.update(dt); hearts.update(dt, t, renderer.getDrawingBufferSize(_px).y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2))); renderer.render(scene, camera);
  if (wildlife.active) wildlife.placeMarkers(camera);
}
setKind(kind); pick(); resize(); toMenu(); aim(1); setLang(voice.lang);
renderer.setAnimationLoop(() => { const raw = clock.getDelta(); watchPace(raw); frame(Math.min(raw, 0.05)); });

// Handles for testing from the console.
window.LG = { S, prey, land, camera, friends, visitors, teacher, renderer, setKind, setQuality, start, menu: toMenu, press, drag, later, go: { toSneak, toClimb, toLookout, toGuard, toNap, cut, pounce }, get leo() { return leo; }, get level() { return level; }, advance(sec, fps = 30) { for (let i = 0, n = Math.round(sec * fps); i < n; i++) frame(1 / fps); return S.phase; } };
