import * as THREE from './vendor/three.module.js';
import { store, voice } from './facts.js';
import { animals, visits } from './lookout-animals.js';

const $ = (id) => document.getElementById(id);
const pair = (da, en) => ({ da, en });
const idOf = (friend) => friend.id.startsWith('penguin-') ? 'penguin' : friend.id;
const label = (l) => voice.lang === 'both' ? l.da + ' · ' + l.en : l[voice.lang];
const saved = store.read('ld-lookout-book', []);
const pages = new Map(Array.isArray(saved) ? saved.filter((entry) => Array.isArray(entry) && Object.hasOwn(animals, entry[0])) : []);
const total = Object.keys(animals).length;

export class AnimalLookout {
  constructor({ both, see, play, pan, deal, sfx }) {
    Object.assign(this, { both, see, play, pan, deal, sfx });
    this.area = 0;
    this.markers = new Map();
    this.point = new THREE.Vector3();
    this.active = false;
    $('visit-next').onclick = () => this.open((this.area + 1) % visits.length);
    $('visit-help').onclick = () => this.clue();
    $('visit-book').onclick = () => this.book();
    $('encounter-close').onclick = () => this.dismiss();
    $('guide-close').onclick = () => this.dismiss();
  }

  open(area = 0) {
    this.dismiss();
    this.active = true;
    this.area = area;
    const visit = visits[area];
    this.deal(visit);
    $('watch-tools').hidden = false;
    $('visit-name').innerHTML = '<i>' + visit.icon + '</i><div>' + this.both(visit.name) + '</div><span class="visit-total" aria-live="polite"></span>';
    $('visit-next').innerHTML = '↻ ' + this.both(pair('Ny tur', 'New visit'));
    $('visit-help').innerHTML = '👆 ' + this.both(pair('Et spor', 'A clue'));
    this.markers.clear();
    this.target = null;
    $('animal-spots').replaceChildren();
    $('animal-spots').hidden = false;
    for (const friend of this.friends) {
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.onclick = () => this.discover(friend);
      this.markers.set(friend, marker);
      this.mark(friend, marker);
      $('animal-spots').append(marker);
    }
    this.updateCount();
  }

  stop() {
    this.active = false;
    this.target = null;
    this.dismiss();
    this.markers.clear();
    $('animal-spots').replaceChildren();
    $('animal-spots').hidden = $('watch-tools').hidden = true;
  }

  dismiss() {
    if (!$('encounter').hidden || !$('field-guide').hidden) voice.stop();
    $('encounter').hidden = $('field-guide').hidden = true;
    this.returnFocus?.focus({ preventScroll: true });
    this.returnFocus = null;
  }

  get covered() { return !$('encounter').hidden || !$('field-guide').hidden; }

  mark(friend, marker) {
    marker.textContent = friend.found ? friend.word.icon : '?';
    const name = animals[idOf(friend)].name;
    marker.setAttribute('aria-label', label(friend.found ? name : pair('Kig nærmere', 'Look closer')));
    marker.classList.toggle('found', friend.found);
  }

  updateCount() {
    $('visit-book').innerHTML = '📒 ' + this.both(pair('Dyrebog', 'Field book')) + '<span>' + pages.size + '/' + total + '</span>';
    const seen = this.friends.filter((friend) => friend.found).length;
    $('visit-name').querySelector('.visit-total').textContent = seen + '/' + this.friends.length;
  }

  placeMarkers(camera) {
    for (const [friend, marker] of this.markers) {
      this.point.set(friend.g.position.x, friend.y + friend.h * 0.86, friend.g.position.z).project(camera);
      const { x, y, z } = this.point;
      marker.hidden = this.covered || z < -1 || z >= 1 || Math.abs(x) > 0.89 || y > 0.65 || y < -0.78;
      marker.classList.toggle('clue', friend === this.target);
      if (!marker.hidden) {
        marker.style.left = (x + 1) * 50 + '%';
        marker.style.top = (1 - y) * 50 + '%';
      }
    }
  }

  clue() {
    if (this.covered) this.dismiss();
    const unseen = this.friends.filter((f) => !f.found);
    const targets = unseen.length ? unseen : this.friends;
    this.target = targets[(targets.indexOf(this.target) + 1) % targets.length];
    this.pan(this.target);
    this.sfx.chime(1);
  }

  discover(friend, returnFocus = this.markers.get(friend)) {
    if (this.covered) return;
    const id = idOf(friend), info = animals[id];
    const first = !friend.found;
    this.returnFocus = returnFocus;
    this.target = null;
    friend.found = true;
    this.mark(friend, this.markers.get(friend));
    if (!pages.has(id)) {
      pages.set(id, friend.word.icon);
      store.write('ld-lookout-book', [...pages]);
    }
    this.updateCount();
    this.see(friend);
    $('encounter').hidden = false;
    $('encounter-title').innerHTML = '<i>' + friend.word.icon + '</i><div>' + this.both(info.name) + '</div>';
    this.story(friend, info);
    this.play(friend, info);
    if (first && this.friends.every((f) => f.found)) this.sfx.magic();
    voice.say(info.name, true);
    $('encounter-close').focus({ preventScroll: true });
  }

  story(friend, info) {
    const body = $('encounter-body');
    body.innerHTML = '<p class="animal-fact">' + this.both(info.fact) + '</p><div class="lookout-buttons">' +
      '<button data-action="replay">' + info.effect + this.both(info.action) + '</button>' +
      '<button data-action="listen">🔊' + this.both(pair('Hør', 'Listen')) + '</button>' +
      '<button data-action="quiz">❓' + this.both(pair('Gæt!', 'Guess!')) + '</button></div>';
    body.querySelector('[data-action="replay"]').onclick = () => { voice.stop(); this.play(friend, info); };
    body.querySelector('[data-action="listen"]').onclick = () => voice.say(info.fact, true);
    body.querySelector('[data-action="quiz"]').onclick = () => this.quiz(friend, info);
  }

  quiz(friend, info) {
    const body = $('encounter-body');
    const button = (option, good) => '<button data-answer="' + good + '"><i>' + option.icon + '</i>' + this.both(option) + '</button>';
    const choices = Math.random() < 0.5 ? button(info.yes, 'yes') + button(info.no, 'no') : button(info.no, 'no') + button(info.yes, 'yes');
    body.innerHTML = '<p class="animal-fact">' + this.both(info.question) + '</p>' +
      '<div class="lookout-buttons">' + choices + '</div><p class="quiz-reply" role="status" hidden></p>' +
      '<button class="lookout-back">↩ ' + this.both(pair('Tilbage', 'Back')) + '</button>';
    voice.say(info.question, true);
    body.querySelector('.lookout-back').onclick = () => {
      voice.stop();
      this.story(friend, info);
      body.querySelector('[data-action="quiz"]').focus({ preventScroll: true });
    };
    const reply = body.querySelector('.quiz-reply'), yes = body.querySelector('[data-answer="yes"]'), no = body.querySelector('[data-answer="no"]');
    yes.parentElement.tabIndex = -1;
    yes.parentElement.focus({ preventScroll: true });
    yes.onclick = () => {
      yes.classList.add('right');
      yes.disabled = no.disabled = true;
      this.sfx.magic();
      reply.hidden = false;
      reply.innerHTML = this.both(info.fact);
      reply.scrollIntoView({ block: 'nearest' });
      voice.say(info.fact, true);
      body.querySelector('.lookout-back').focus({ preventScroll: true });
    };
    no.onclick = () => {
      no.classList.add('tried');
      no.disabled = true;
      this.sfx.boing();
      reply.hidden = false;
      reply.innerHTML = this.both(info.joke);
      reply.scrollIntoView({ block: 'nearest' });
      voice.say(info.joke, true);
      yes.focus({ preventScroll: true });
    };
  }

  book() {
    if (this.covered) this.dismiss();
    this.returnFocus = $('visit-book');
    $('field-guide').hidden = false;
    $('guide-title').innerHTML = '<div>' + this.both(pair('Dyrebog', 'Field book')) + '</div>';
    const grid = $('guide-pages'), fact = $('guide-fact');
    grid.replaceChildren();
    fact.innerHTML = this.both(pages.size ? pair('Tryk på et dyr.', 'Tap an animal.') : pair('Find et dyr fra træet.', 'Find an animal from the tree.'));
    for (const [id, info] of Object.entries(animals)) {
      if (!pages.has(id)) {
        const blank = document.createElement('span');
        blank.textContent = '?';
        grid.append(blank);
        continue;
      }
      const b = document.createElement('button');
      b.textContent = pages.get(id);
      b.setAttribute('aria-label', label(info.name));
      b.onclick = () => {
        fact.innerHTML = this.both(info.name) + '<p>' + this.both(info.fact) + '</p>';
        voice.say(info.fact, true);
      };
      grid.append(b);
    }
    $('guide-close').focus({ preventScroll: true });
  }
}
