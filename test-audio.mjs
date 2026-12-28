import assert from 'node:assert/strict';
import { soundtrack } from './public/audio.js';
import { meetings } from './public/extras.js';
const played = [];
globalThis.Audio = class {
  constructor(src) {
    this.src = src;
    this.paused = true;
  }
  async play() {
    played.push(this);
    this.paused = false;
  }
  pause() {
    this.paused = true;
  }
};
globalThis.AudioContext = class {
  async resume() {}
};
const options = { lang: 'mix', subs: 'same', music: 0.6, voice: 1 };
let sub = '';
const sound = soundtrack(options, (i, text) => (sub = text));
sound.start();
const theme = played[0],
  normal = theme.volume;
for (const lang of ['mix', 'hi', 'en']) {
  options.lang = lang;
  sound.warm(lang);
  for (const [i, k] of ['meet', 'again', 'final'].entries()) {
    sound.meeting(i);
    const clip = played.at(-1);
    assert(clip.src.endsWith(k + '-' + lang + '.mp3'));
    assert.equal(sub, meetings[lang][i]);
    assert(theme.volume < normal / 4);
    sound.speak(1, 0);
    assert.equal(clip, played.at(-1));
    assert(!clip.paused);
    clip.onended();
    assert.equal(sound.speaking(), 1);
    assert(played.at(-1).src.includes('tara'));
    played.at(-1).onended();
    assert.equal(theme.volume, normal);
  }
}
options.lang = 'mix';
options.subs = 'en';
sound.meeting(2);
assert.equal(sub, meetings.en[2]);
options.voice = 0.55;
sound.sync();
assert.equal(played.at(-1).volume, 0.55);
sound.stop();
assert(theme.paused);
assert.equal(sub, '');
console.log(
  'Three languages passed, discussion replay, subtitle selection, clip queue and music ducking checked.',
);
