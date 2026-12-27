import assert from 'node:assert/strict';
import { create, active, begin, tick, action, view, advance } from './lib/house.mjs';
import { readFileSync, statSync } from 'node:fs';
import { lines } from './public/cues.js';
assert.deepEqual(readFileSync('lib/house.mjs'), readFileSync('public/house.mjs'));
let voices = 0;
for (let [k, text] of Object.entries(lines)) {
  for (const [i, caption] of text.entries()) {
    assert(caption.trim() && statSync('public/voice/' + k + i + '.mp3').size > 2000);
    voices++;
  }
}
assert.equal(voices, 60);
let runs = 0;
for (const n of [4, 6, 8]) {
  for (let run = 0; run < 350; run++) {
    const id = run % n,
      s = create(n, id, 0, !!(run % 2));
    s.seed = run * 81;
    if (s.online) s.people[(id + 1) % n].human = true;
    begin(s, 100);
    for (let iter = 0; s.phase !== 'end'; iter++) {
      assert(iter < 32);
      const time = s.start + 100;
      const count = active(s).length;
      for (const p of s.people.filter((p) => p.human)) {
        const v = view(s, p.id);
        assert(!('ballots' in v) && !('trust' in v) && !('seed' in v));
        const act = (kind, d = {}) => action(s, p.id, { seq: s.seq, kind, ...d }, time);
        if (['play', 'final'].includes(s.phase) && p.state === 'in') {
          act('task', { value: 101 });
          assert(!p.done);
          const value = (s.seed + p.id * 23 + iter * 5) % 101;
          act('task', { value });
          act('task', { value: 100 });
          assert.equal(p.task, value);
          if (s.phase === 'play' && run % 11 === 0 && p.id === id) {
            act('fight', { target: active(s).find((a) => a.id !== p.id).id });
            assert.equal(p.state, 'dq');
            break;
          }
        } else if (
          (s.phase === 'vote' && p.state === 'in') ||
          (s.phase === 'jury' && p.state === 'out')
        ) {
          const options = active(s).filter((q) => q.id !== p.id);
          act('cast', { target: options[run % options.length].id });
        }
      }
      if (s.phase === 'reveal' && s.last.length) {
        const last = s.last.at(-1);
        assert.equal(s.people[last].state, 'out');
        assert(active(s).every((p) => p.total >= s.people[last].total));
        assert.equal(
          s.last.reduce((a, j) => a + s.people[j].score, 0),
          6,
        );
      }
      if (s.phase === 'end') break;
      const seq = s.seq;
      tick(s, s.until);
      assert(s.seq > seq);
      assert(active(s).length <= count);
    }
    assert.equal(active(s).length, 2);
    assert(active(s).some((p) => p.id === s.winner));
    assert(s.jury.every((b) => b.by === -1 || s.people[b.by].state === 'out'));
    const votes = (i) => s.jury.filter((b) => b.to === i).length;
    assert.equal(s.winner, votes(s.rank[0]) >= votes(s.rank[1]) ? s.rank[0] : s.rank[1]);
    runs++;
  }
}
let s = create(4, 0, 0, true);
s.people.forEach((p) => (p.human = true));
begin(s, 0);
let act = (i, kind, target) => action(s, i, { kind, seq: s.seq, target, text: 'hi' }, 700);
act(0, 'promise', 1);
act(0, 'promise', 2);
act(1, 'accept', 0);
assert.equal(s.offers.length, 1);
act(0, 'msg', 1);
assert.equal(view(s, 1).msgs.length, 1);
assert.equal(view(s, 2).msgs.length, 0);
advance(s, 1000);
act(0, 'cast', 2);
act(0, 'cast', 1);
assert.equal(s.ballots[0], 2);
advance(s, 2000);
assert.equal(view(s, 1).proof.length, 1);
assert.equal(view(s, 2).proof.length, 0);
act(2, 'air', 0);
assert(!s.log.length);
act(1, 'air', 0);
act(1, 'air', 0);
assert.equal(s.log.length, 1);
console.log(
  runs +
    ' matches passed including DQ, scoring and jury. Private chat, promises, proof and ' +
    voices +
    ' dialogue assets checked.',
);
