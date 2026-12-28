import { create, begin, action, tick, view } from './lib/house.mjs';
const dynamic = 'force-dynamic';
function res(o, status = 200) {
  return Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
}
const code = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32],
  ).join('');
const token = () => crypto.randomUUID();
function pack(room, sid, i, code2, now) {
  const s = room.s;
  const signals = room.signals.filter(
    (x) => x.to === i && x.time > now - 2e4 && s.people[x.from]?.state === s.people[i].state,
  );
  return res({
    state: view(s, i),
    code: code2,
    sid,
    server: now,
    signals,
    public: room.open,
    auto: room.auto,
  });
}
async function POST(req, env) {
  const db = env.DB;
  if (!db) return res({ error: 'Room service unavailable. Solo play is available.' }, 503);
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return res({ error: 'Invalid format' }, 400);
  const body = await req.text();
  if (body.length > 16e3) return res({ error: 'Too long' }, 413);
  let a;
  try {
    a = JSON.parse(body);
  } catch {
    return res({ error: 'Bad request' }, 400);
  }
  if (!a || typeof a.kind !== 'string') return res({ error: 'Invalid action' }, 400);
  const size = [4, 6, 8].includes(a.size) ? a.size : 6,
    who = Number.isInteger(a.who) && a.who >= 0 && a.who < size ? a.who : 0;
  const mode = ['hi', 'en', 'mix'].includes(a.lang) ? a.lang : 'mix';
  let id = String(a.code || '')
      .trim()
      .toUpperCase(),
    key = String(a.sid || '');
  const expiry = Date.now() - 72e5,
    queue = mode + size;
  for (let tries = 0; tries < 6; tries++) {
    const now = Date.now(),
      match = a.kind === 'match',
      join = match || a.kind === 'join';
    if (match) {
      const r = await db
        .prepare('SELECT code FROM rooms WHERE queue=? AND updated>? ORDER BY updated DESC LIMIT 1')
        .bind(queue, now - 28e3)
        .first();
      id = r?.code || '';
    }
    if (a.kind === 'new' || (match && !id)) {
      const s2 = create(size, who, now, true);
      s2.lang = mode;
      id = code();
      key = token();
      const room2 = {
        s: s2,
        queue,
        keys: { [who]: key },
        signals: [],
        auto: match ? now + 25e3 : 0,
        open: match,
      };
      const saved = await db
        .prepare('INSERT OR IGNORE INTO rooms(code,data,rev,updated,queue) VALUES(?,?,0,?,?)')
        .bind(id, JSON.stringify(room2), now, match ? queue : '')
        .run();
      if (!saved.meta.changes) continue;
      await db.prepare('DELETE FROM rooms WHERE updated<?').bind(expiry).run();
      return pack(room2, key, who, id, now);
    }
    if (!/^[A-Z0-9]{6}$/.test(id)) return res({ error: 'Enter the 6-character room code.' }, 400);
    const row = await db
      .prepare('SELECT data,rev FROM rooms WHERE code=? AND updated>?')
      .bind(id, expiry)
      .first();
    if (!row) return res({ error: 'Room not found or expired.' }, 404);
    const room = JSON.parse(row.data),
      s = room.s;
    let i = key ? s.people.findIndex((x) => room.keys[x.id] === key) : -1;
    if (i < 0 && !join) return res({ error: 'Seat expired. Rejoin the room.' }, 403);
    if (i < 0) {
      if (s.host < 0) return res({ error: 'Room is closed.' }, 409);
      if (s.phase !== 'lobby') return res({ error: 'This episode has started.' }, 409);
      const free = s.people.filter((x) => !x.human);
      if (!free.length) return res({ error: 'Room full.' }, 409);
      const player = free.find((p) => p.id === who) || free[0];
      player.human = true;
      i = player.id;
      key = token();
      room.keys[i] = key;
    }
    const before = s.seq;
    if (s.phase === 'lobby' && room.open && (now >= room.auto || s.people.every((x) => x.human)))
      begin(s, now);
    tick(s, now);
    if (a.kind === 'leave') {
      s.people[i].human = false;
      delete room.keys[i];
      if (s.phase === 'lobby') s.msgs = s.msgs.filter((m) => m.i !== i && m.j !== i);
      room.signals = room.signals.filter((z) => z.from !== i && z.to !== i);
      if (i === s.host) s.host = s.people.find((p) => p.human)?.id ?? -1;
    } else if (a.kind === 'signal') {
      if (
        Number.isInteger(a.target) &&
        a.target !== i &&
        s.people[a.target]?.human &&
        s.people[a.target].state === s.people[i].state &&
        s.people[i].state !== 'dq' &&
        a.signal &&
        ['offer', 'answer', 'hello', 'ready', 'bye'].includes(a.signal.type)
      ) {
        room.signals = room.signals
          .filter((z) => now - z.time < 2e4 && (z.from !== i || z.to !== a.target))
          .slice(-55);
        room.signals.push({ id: token(), to: a.target, from: i, signal: a.signal, time: now });
      }
    } else if (
      !join &&
      a.kind !== 'sync' &&
      a.kind !== 'position' &&
      (s.phase !== 'lobby' || a.kind === 'start')
    )
      action(s, i, a, now);
    if (a.kind === 'sync' && s.seq === before && !a.pos) return pack(room, key, i, id, now);
    if (
      a.kind === 'sync' &&
      before === s.seq &&
      Array.isArray(a.pos) &&
      a.pos.length === 2 &&
      a.pos.every(Number.isFinite)
    )
      action(s, i, { kind: 'position', x: a.pos[0], z: a.pos[1], seq: s.seq }, now);
    const q = room.open && s.phase === 'lobby' && s.host >= 0 ? room.queue : '';
    const result = await db
      .prepare('UPDATE rooms SET data=?,rev=rev+1,updated=?,queue=? WHERE code=? AND rev=?')
      .bind(JSON.stringify(room), now, q, id, row.rev)
      .run();
    if (result.meta.changes) return pack(room, key, i, id, now);
  }
  return res({ error: 'Room is busy. Tap again.' }, 409);
}
export { POST, dynamic };
