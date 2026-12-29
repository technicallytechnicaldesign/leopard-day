// Savanna noises, on top of the shared bells and birds. Everything is made here with Web Audio.
import { Sfx } from './audio.js';

export class LeoSfx extends Sfx {
  // One shaped tone. f: [start, end] Hz, or a list of [seconds, Hz]
  tone({ f, dur, vol = 0.15, type = 'sine', when = 0, pan = 0, wob = 0, wobHz = 20, filter = 0, q = 1 }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = this.now + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    const pts = Array.isArray(f[0]) ? f : [[0, f[0]], [dur, f[1]]];
    o.frequency.setValueAtTime(pts[0][1], t);
    for (const [s, hz] of pts.slice(1)) o.frequency.exponentialRampToValueAtTime(hz, t + s);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2));
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (wob) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = wobHz; lg.gain.value = wob; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur);
    }
    let out = o;
    if (filter) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = filter; b.Q.value = q; out = out.connect(b); }
    out = out.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; out = out.connect(p); }
    out.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  puff({ hz = 900, dur = 0.12, vol = 0.15, when = 0, q = 1.2 }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = this.now + when, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur);
  }

  munch() { for (let i = 0; i < 3; i++) { this.puff({ hz: 1300 - i * 250, dur: 0.09, vol: 0.32, when: i * 0.13, q: 2 }); this.tone({ f: [260, 130], dur: 0.08, vol: 0.1, when: i * 0.13, type: 'triangle' }); } }
  plop() { this.tone({ f: [240, 620], dur: 0.1, vol: 0.2 }); }
  rustle() { for (let i = 0; i < 4; i++) this.puff({ hz: 3200 + Math.random() * 1600, dur: 0.05, vol: 0.05, when: i * 0.07, q: 0.8 }); }
  wheee() { this.tone({ f: [[0, 700], [0.3, 1500], [0.9, 500]], dur: 0.9, vol: 0.09, type: 'triangle', wob: 25, wobHz: 9 }); }
  quack() { for (const w of [0, 0.2]) this.tone({ f: [[0, 820], [0.05, 1150], [0.16, 700]], dur: 0.16, vol: 0.1, when: w, type: 'square', filter: 2300, q: 3 }); }
  sniff() { for (let i = 0; i < 4; i++) this.puff({ hz: 1900 + (i % 2) * 700, dur: 0.07, vol: 0.13, when: i * 0.11, q: 3 }); }
  lullaby() { [12, 9, 7, 9, 5, 4, 0].forEach((n, i) => this.bell(523.25 * Math.pow(2, n / 12), i * 0.42, 1.8, 0.09)); }
  burp(big = false) {
    const d = big ? 0.95 : 0.4;
    this.tone({ f: big ? [[0, 95], [0.25, 150], [0.6, 105], [0.95, 62]] : [[0, 120], [0.12, 175], [0.4, 90]], dur: d, vol: 0.26, type: 'sawtooth', wob: 26, wobHz: 31, filter: 620, q: 4 });
  }
  // The sawing roar: in, out, in, out, like somebody cutting a plank.
  saw(small = false) {
    const k = small ? 1.9 : 1;
    for (let i = 0; i < 6; i++) { const out = i % 2; this.tone({ f: out ? [92 * k, 66 * k] : [70 * k, 88 * k], dur: 0.2, vol: out ? 0.3 : 0.17, when: i * 0.23, type: 'sawtooth', wob: 16, wobHz: 34, filter: 620 * k, q: 3 }); this.puff({ hz: out ? 520 : 820, dur: 0.18, vol: out ? 0.3 : 0.16, when: i * 0.23, q: 0.9 }); }
  }
  step(k = 0) { this.puff({ hz: 1500 + 500 * k, dur: 0.05, vol: 0.05, q: 0.8 }); }
  claw() { for (let i = 0; i < 3; i++) this.puff({ hz: 2300 - i * 300, dur: 0.05, vol: 0.2, when: i * 0.035, q: 2.5 }); }
  scratch() { for (let i = 0; i < 11; i++) this.puff({ hz: 2700 - i * 130, dur: 0.06, vol: 0.13, when: i * 0.085, q: 3 }); }
  thud() { this.tone({ f: [130, 45], dur: 0.22, vol: 0.35 }); this.puff({ hz: 300, dur: 0.15, vol: 0.25 }); }
  huh() { this.tone({ f: [420, 760], dur: 0.16, vol: 0.12, type: 'triangle' }); }
  giggle() { for (let i = 0; i < 6; i++) this.tone({ f: [760 + 90 * (i % 2), 560], dur: 0.09, vol: 0.1, when: i * 0.11, type: 'triangle' }); }
  aww() { this.tone({ f: [[0, 330], [0.25, 300], [0.8, 170]], dur: 0.8, vol: 0.14, type: 'triangle', wob: 5, wobHz: 6 }); }
  hum() { this.tone({ f: [[0, 150], [0.4, 190], [1.1, 140]], dur: 1.1, vol: 0.2, type: 'triangle', wob: 4, wobHz: 5 }); }
  trumpet() { this.tone({ f: [[0, 260], [0.12, 520], [0.5, 640], [0.9, 380]], dur: 0.9, vol: 0.13, type: 'sawtooth', wob: 24, wobHz: 28, filter: 2100, q: 2 }); }
  whinny() { this.tone({ f: [[0, 900], [0.15, 1250], [0.9, 420]], dur: 0.9, vol: 0.09, type: 'sawtooth', wob: 110, wobHz: 13, filter: 2600, q: 2 }); }
  snort() { for (const w of [0, 0.22]) this.puff({ hz: 520, dur: 0.17, vol: 0.32, when: w, q: 1 }); }
  honk() { for (const w of [0, 0.25]) this.tone({ f: [[0, 300], [0.05, 390], [0.2, 280]], dur: 0.2, vol: 0.14, when: w, type: 'sawtooth', filter: 1500, q: 3 }); }
  moo() { this.tone({ f: [[0, 130], [0.3, 185], [1.2, 118]], dur: 1.2, vol: 0.2, type: 'sawtooth', wob: 4, wobHz: 6, filter: 700, q: 3 }); }
  growl() { this.tone({ f: [[0, 150], [0.2, 240], [0.9, 80]], dur: 0.9, vol: 0.2, type: 'sawtooth', wob: 40, wobHz: 27, filter: 900, q: 3 }); }
  squeak() { for (const w of [0, 0.3]) this.tone({ f: [[0, 900], [0.08, 1700], [0.2, 1000]], dur: 0.2, vol: 0.1, when: w, type: 'triangle' }); }
  brush() { for (let i = 0; i < 6; i++) this.puff({ hz: 3400 + (i % 2) * 900, dur: 0.09, vol: 0.12, when: i * 0.12, q: 2 }); }
  purr() { for (let i = 0; i < 4; i++) this.tone({ f: [62, 56], dur: 0.62, vol: 0.13, when: i * 0.72, type: 'sawtooth', wob: 9, wobHz: 25, filter: 260, q: 2 }); }
}
