import { newGameServer } from './server.mjs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
const server = newGameServer().listen(0, '127.0.0.1');
await once(server, 'listening');
const base = 'http://127.0.0.1:' + server.address().port;
const call = async (data, expected = 200) => {
  let res = await fetch(base + '/api/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  assert.equal(res.status, expected);
  return await res.json();
};
try {
  for (const asset of [
    '/',
    '/game.js',
    '/house.mjs',
    '/art/show.webp',
    '/voice/host1.mp3',
    '/voice/xhost10.mp3',
    '/lips.js',
    '/extras.js',
    '/lib/three.module.min.js',
  ]) {
    const r = await fetch(base + asset);
    assert.equal(r.status, 200);
    assert((await r.arrayBuffer()).byteLength > 100);
  }
  let a = await call({ kind: 'new', who: 0, size: 6 }),
    code = a.code;
  const b = await call({ kind: 'join', who: 1, code }),
    c = await call({ kind: 'join', who: 1, code });
  assert.equal(b.state.you, 1);
  assert.equal(c.state.you, 2);
  const request = (s, kind, d = {}) => call({ kind, code, sid: s.sid, seq: 1, ...d });
  assert.equal((await request(b, 'start', { seq: 0 })).state.phase, 'lobby');
  const started = await request(a, 'start', { seq: 0 });
  assert.equal(started.state.phase, 'play');
  assert.equal((await request(b, 'sync')).state.until, started.state.until);
  assert((await request(a, 'discussReady')).state.discussUntil > 0);
  await request(b, 'discussReady');
  assert.equal((await request(c, 'discussReady')).state.discussUntil, 0);
  const seat = { seat: 10, x: -0.84, z: 5.87 };
  await request(b, 'sit', seat);
  assert.equal((await request(a, 'sync')).state.people[1].seat, 10);
  await request(c, 'sit', seat);
  assert.equal((await request(c, 'sync')).state.people[2].seat, -1);
  await request(b, 'stand');
  assert.equal((await request(a, 'sync')).state.people[1].seat, -1);
  await request(a, 'task', { value: 84 });
  await request(a, 'seal', { target: 1, asked: 4 });
  await request(a, 'seal', { target: 0, asked: 4 });
  assert.equal((await request(b, 'sync')).state.people[1].bonus, 1);
  assert.equal((await request(c, 'sync')).state.people[0].bonus, 0);
  await request(b, 'talk', { target: 3, style: 'cover' });
  assert.equal((await request(b, 'sync')).state.moves.length, 1);
  assert.equal((await request(c, 'sync')).state.moves.length, 0);
  await request(a, 'msg', { target: 1, text: 'Pakka?' });
  assert.equal((await request(b, 'sync')).state.msgs[0].msg, 'Pakka?');
  assert.equal((await request(c, 'sync')).state.msgs.length, 0);
  await request(b, 'signal', { target: 0, signal: { type: 'hello' } });
  assert.equal((await request(a, 'sync')).signals.length, 1);
  assert.equal((await request(c, 'sync')).signals.length, 0);
  await request(b, 'fight', { target: 2 });
  assert.equal((await request(a, 'sync')).state.people[1].state, 'dq');
  await call({ kind: 'join', code }, 409);
  await call({ kind: 'sync', code }, 403);
  const open = (lang) => call({ kind: 'match', size: 8, lang });
  const room = await open('hi');
  assert.equal((await open('hi')).code, room.code);
  assert.notEqual((await open('en')).code, room.code);
  console.log(
    'Passed standalone server, 3 seats, host access, match clock, bonus transfer, private pitches, DM and signal isolation, DQ and language matching.',
  );
} finally {
  server.close();
}
