// What the game teaches. Each fact turns up when it has just happened, and then goes in the leopard book.
export const FACTS = [
  { id: 'spots', icon: '🌾', da: 'Pletterne gemmer leoparden i græsset. Står den stille, er den svær at se!', en: 'The spots hide the leopard in the grass. When it stands still, it is hard to see!' },
  { id: 'rose', icon: '🌹', da: 'Leopardens pletter ligner små roser. De hedder rosetter.', en: "A leopard's spots look like little roses. They are called rosettes." },
  { id: 'print', icon: '👆', da: 'Alle leoparder har deres helt egne pletter, ligesom dit fingeraftryk.', en: 'Every leopard has its very own spots, just like your fingerprint.' },
  { id: 'food', icon: '🥩', da: 'Leoparden er et rovdyr. Den spiser andre dyr for at leve, og det gør mange mennesker også.', en: 'The leopard is a predator. It eats other animals to live, and many people do too.' },
  { id: 'menu', icon: '🪲', da: 'En leopard spiser næsten alt fra små biller til store antiloper.', en: 'A leopard eats almost anything, from little beetles to big antelopes.' },
  { id: 'strong', icon: '💪', da: 'Leoparden er så stærk, at den kan bære et dyr, der vejer næsten lige så meget som den selv, op i et træ!', en: 'A leopard is so strong that it can carry an animal almost as heavy as itself up a tree!' },
  { id: 'tail', icon: '🪢', da: 'Den lange hale hjælper leoparden med at holde balancen.', en: 'The long tail helps the leopard keep its balance.' },
  { id: 'view', icon: '👀', da: 'Leoparden ligger tit oppe i træer. Der kan den hvile sig og holde øje.', en: 'Leopards often lie up in trees. There they can rest and keep a lookout.' },
  { id: 'safe', icon: '🌳', da: 'Leoparden gemmer mad i træet, så de andre ikke tager den.', en: 'A leopard keeps its food in a tree so that others do not take it.' },
  { id: 'hyena', icon: '🪜', da: 'Hyæner kan ikke klatre i træer. Så må de blive nede på jorden.', en: 'Hyenas cannot climb trees. They have to stay on the ground.' },
  { id: 'lion', icon: '🦁', da: 'Løver er store og tunge, så de er ikke nær så gode til at klatre.', en: 'Lions are big and heavy, so they are not nearly as good at climbing.' },
  { id: 'saw', icon: '🪚', da: 'Leopardens brøl lyder, som når nogen saver i træ!', en: "A leopard's roar sounds like somebody sawing wood!" },
  { id: 'alone', icon: '🐆', da: 'Voksne leoparder bor mest alene.', en: 'Grown-up leopards mostly live alone.' },
  { id: 'rest', icon: '😴', da: 'Leoparden jager mest, når det er mørkt, og tager gerne en lur om dagen.', en: 'Leopards mostly hunt when it is dark, and like a nap in the daytime.' },
  { id: 'whisk', icon: '👃', da: 'Med de lange knurhår kan leoparden føle sig frem i mørket.', en: 'With its long whiskers the leopard can feel its way in the dark.' },
  { id: 'cheetah', icon: '💧', da: 'Geparden har prikker og en sort stribe under hvert øje. Leoparden har rosetter.', en: 'A cheetah has dots and a black line under each eye. A leopard has rosettes.' },
  { id: 'black', icon: '🌚', da: 'En sort leopard har også pletter. De er bare meget svære at se.', en: 'A black leopard has spots too. They are just very hard to see.' },
  { id: 'tip', icon: '🏳️', da: 'Halespidsen er hvid. Så kan ungen følge efter sin mor i det høje græs.', en: 'The tip of the tail is white, so the cub can follow its mum in the tall grass.' },
  { id: 'plant', icon: '🦒', da: 'Giraffen er planteæder. Den spiser blade og vil slet ikke have kød.', en: 'The giraffe is a herbivore. It eats leaves and does not want any meat.' },
  { id: 'trunk', icon: '🐘', da: 'Elefanten spiser kun planter. Snablen kan suge vand op og sprøjte det ud igen!', en: 'Elephants only eat plants. The trunk can suck up water and spray it out again!' },
];
const SHELF = ['print', 'menu', 'alone', 'whisk', 'cheetah', 'rose'];

// Questions at nap time. The silly answer is allowed, and it is the funniest one.
export const QUIZ = [
  { da: 'Hvor gemmer leoparden sin mad?', en: 'Where does a leopard keep its food?', yes: { icon: '🌳', da: 'oppe i et træ', en: 'up a tree' }, no: { icon: '🧊', da: 'i køleskabet', en: 'in the fridge' }, oops: { da: 'I køleskabet? Så langt når ledningen altså ikke!', en: 'In the fridge? The plug would never reach!' } },
  { da: 'Hvorfor har leoparden pletter?', en: 'Why does a leopard have spots?', yes: { icon: '🌾', da: 'så den kan gemme sig', en: 'so it can hide' }, no: { icon: '🍓', da: 'den har spildt syltetøj', en: 'it spilled jam' }, oops: { da: 'Syltetøj? Så skal den i vaskemaskinen!', en: 'Jam? Into the washing machine it goes!' } },
  { da: 'Hvad hedder leopardens pletter?', en: "What are a leopard's spots called?", yes: { icon: '🌹', da: 'rosetter', en: 'rosettes' }, no: { icon: '🍝', da: 'rejer', en: 'prawns' }, oops: { da: 'Rejer? De ville da lugte af fisk!', en: 'Prawns? They would smell of fish!' } },
  { da: 'Hvad bruger leoparden sin lange hale til?', en: "What is a leopard's long tail for?", yes: { icon: '🤸', da: 'at holde balancen', en: 'keeping its balance' }, no: { icon: '🧹', da: 'at feje gulv', en: 'sweeping the floor' }, oops: { da: 'Feje? På savannen bliver man da aldrig færdig!', en: 'Sweeping? On the savanna you would never finish!' } },
  { da: 'Hvordan lyder en leopards brøl?', en: "What does a leopard's roar sound like?", yes: { icon: '🪚', da: 'som en sav', en: 'like a saw' }, no: { icon: '🐤', da: 'som en kylling', en: 'like a chick' }, oops: { da: 'Pip pip! Nej, så griner hyænen bare!', en: 'Cheep cheep! No, the hyena would just laugh!' } },
  { da: 'Hvem kan IKKE klatre op i træet?', en: 'Who can NOT climb the tree?', yes: { icon: '🪜', da: 'hyænen', en: 'the hyena' }, no: { icon: '🐆', da: 'leoparden', en: 'the leopard' }, oops: { da: 'Leoparden? Hvem er det så, der sidder heroppe?', en: 'The leopard? Then who is this sitting up here?' } },
  { da: 'Hvorfor er løven ikke så god til at klatre?', en: "Why isn't the lion so good at climbing?", yes: { icon: '🏋️', da: 'den er stor og tung', en: 'it is big and heavy' }, no: { icon: '💇', da: 'den er bange for sit hår', en: 'it worries about its hair' }, oops: { da: 'Åh nej, manken! Hvem har en hårbørste?', en: 'Oh no, the mane! Who has a hairbrush?' } },
  { da: 'Hvad er et rovdyr?', en: 'What is a predator?', yes: { icon: '🥩', da: 'et dyr, der spiser andre dyr', en: 'an animal that eats animals' }, no: { icon: '🚣', da: 'et dyr, der ror', en: 'an animal in a rowing boat' }, oops: { da: 'Ror? Så hedder det da et ro-dyr!', en: 'A rowing boat? Then it would be a row-dator!' } },
  { da: 'Hvad er nogle af de mindste dyr, en leopard spiser?', en: 'What are some of the smallest animals a leopard eats?', yes: { icon: '🪲', da: 'biller', en: 'beetles' }, no: { icon: '🧸', da: 'bamser', en: 'teddy bears' }, oops: { da: 'En bamse? Nej! Den skal da have et kram!', en: 'A teddy? No! That one needs a hug!' } },
  { da: 'Hvordan kan man kende to leoparder fra hinanden?', en: 'How can you tell two leopards apart?', yes: { icon: '👆', da: 'på deres pletter', en: 'by their spots' }, no: { icon: '🏷️', da: 'på deres navneskilt', en: 'by their name badge' }, oops: { da: 'Et navneskilt? Hej, jeg hedder Grrrr!', en: 'A name badge? Hello, my name is Grrrr!' } },
  { da: 'Hvad laver leoparden tit om dagen?', en: 'What does a leopard often do in the daytime?', yes: { icon: '😴', da: 'tager en lur', en: 'has a nap' }, no: { icon: '🛒', da: 'handler ind', en: 'goes shopping' }, oops: { da: 'Handler ind? Den har jo ingen lommer til penge!', en: 'Shopping? It has no pockets for the money!' } },
  { da: 'Hvad har en sort leopard?', en: 'What does a black leopard have?', yes: { icon: '🌚', da: 'pletter, der er svære at se', en: 'spots that are hard to see' }, no: { icon: '🧥', da: 'en frakke på', en: 'a coat on' }, oops: { da: 'En frakke? I den varme? Puha!', en: 'A coat? In this heat? Phew!' } },
  { da: 'Hvad er hvidt og hjælper ungen med at følge mor?', en: 'What is white and helps the cub follow its mum?', yes: { icon: '🏳️', da: 'halespidsen', en: 'the tip of her tail' }, no: { icon: '🧻', da: 'en rulle toiletpapir', en: 'a roll of toilet paper' }, oops: { da: 'Toiletpapir? Så bliver hele savannen pakket ind!', en: 'Toilet paper? The whole savanna would be wrapped up!' } },
  { da: 'Hvad bruger leoparden sine knurhår til?', en: "What are a leopard's whiskers for?", yes: { icon: '🌙', da: 'at føle sig frem i mørket', en: 'feeling its way in the dark' }, no: { icon: '🎻', da: 'at spille violin', en: 'playing the violin' }, oops: { da: 'Violin? Så danser zebraen!', en: 'The violin? That would make the zebra dance!' } },
  { da: 'Hvem har en sort stribe under hvert øje?', en: 'Who has a black line under each eye?', yes: { icon: '🐾', da: 'geparden', en: 'the cheetah' }, no: { icon: '🐧', da: 'pingvinen med kufferten', en: 'the penguin with the suitcase' }, oops: { da: 'Pingvinen? Den er bare faret vild!', en: 'The penguin? It is just very lost!' } },
  { da: 'Hvem bor en voksen leopard mest sammen med?', en: 'Who does a grown-up leopard mostly live with?', yes: { icon: '🐆', da: 'ingen, den bor alene', en: 'nobody, it lives alone' }, no: { icon: '🎪', da: 'et helt cirkus', en: 'a whole circus' }, oops: { da: 'Et cirkus? Så får den da aldrig sovet!', en: 'A circus? It would never get any sleep!' } },
  { da: 'Hvor stærk er en leopard?', en: 'How strong is a leopard?', yes: { icon: '💪', da: 'den kan bære tung mad op i et træ', en: 'it can carry heavy food up a tree' }, no: { icon: '🚌', da: 'den kan løfte en bus', en: 'it can lift a bus' }, oops: { da: 'En bus? Så kommer alle for sent i børnehave!', en: 'A bus? Then everybody is late for nursery!' } },
  { da: 'Hvad vil giraffen helst have til middag?', en: 'What does a giraffe like for dinner?', yes: { icon: '🌿', da: 'blade', en: 'leaves' }, no: { icon: '🍔', da: 'en burger', en: 'a burger' }, oops: { da: 'En burger? Så kun salaten, tak!', en: 'A burger? Just the lettuce, please!' } },
  { da: 'Hvem bor IKKE på savannen?', en: 'Who does NOT live on the savanna?', yes: { icon: '🐻‍❄️', da: 'isbjørnen', en: 'the polar bear' }, no: { icon: '🐘', da: 'elefanten', en: 'the elephant' }, oops: { da: 'Elefanten? Jo da! Den er lidt svær at overse!', en: 'The elephant? Oh yes it does! It is a bit hard to miss!' } },
  { da: 'Hvad kan elefanten bruge sin snabel til?', en: 'What can an elephant do with its trunk?', yes: { icon: '🚿', da: 'sprøjte med vand', en: 'spray water' }, no: { icon: '📞', da: 'ringe til mormor', en: 'phone granny' }, oops: { da: 'Hallo, mormor? Det er elefanten!', en: 'Hello, granny? It is the elephant!' } },
];

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private browsing */ } };
export const store = { read, write };

// ---------- reading aloud ----------
export const voice = {
  lang: read('ld-lang', 'both'), // both | da | en
  busyUntil: 0,
  stop() { window.speechSynthesis?.cancel(); this.busyUntil = 0; },
  // long lines are not interrupted by single words
  say(line, long = false) {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const now = performance.now();
    if (!long && now < this.busyUntil) return;
    synth.cancel();
    const voices = synth.getVoices(), has = (l) => voices.find((v) => v.lang?.toLowerCase().startsWith(l));
    const da = has('da'), en = has('en');
    const speak = (text, lang, v) => { const u = new SpeechSynthesisUtterance(text); u.lang = lang; if (v) u.voice = v; u.rate = 0.88; u.pitch = 1.2; synth.speak(u); };
    if (this.lang !== 'en' && da) speak(line.da, 'da-DK', da);
    if (this.lang === 'en' || (this.lang === 'both' && line.en !== line.da)) speak(line.en, 'en-GB', en);
    if (long) this.busyUntil = now + (this.lang === 'both' ? 9500 : 5500);
  },
};

// Shows one fact at a time, with room to breathe between them.
export class Teacher {
  constructor(show) { this.show = show; this.seen = new Set(); this.queue = []; this.rest = 0; this.quiet = 0; this.book = new Set(read('ld-book', [])); }
  tell(id) { if (!this.seen.has(id) && !this.queue.includes(id)) { if (this.queue.length > 2) this.queue.shift(); this.queue.push(id); } }
  soon(id) { if (!this.seen.has(id)) { this.queue = [id, ...this.queue.filter((q) => q !== id)]; this.rest = 0; } } // next in line
  now(id) { this.queue = [id]; this.rest = 0; } // when the picture and the words belong together
  update(dt, calm) {
    this.rest -= dt; this.quiet += dt;
    if (this.quiet > 26 && !this.queue.length) { // nothing lately? then something from the shelf
      const left = SHELF.filter((i) => !this.seen.has(i));
      if (left.length) this.queue.push(left[Math.floor(Math.random() * left.length)]);
      this.quiet = 0;
    }
    if (this.rest > 0 || !calm || !this.queue.length) return;
    const id = this.queue.shift(), f = FACTS.find((x) => x.id === id);
    this.seen.add(id); this.rest = 17; // plenty of quiet flying between them
    this.quiet = 0;
    const isNew = !this.book.has(id);
    this.book.add(id); write('ld-book', [...this.book]);
    this.show(f, isNew);
    voice.say(f, true);
  }
}
