import {brains,remember,planRound,planVote,negotiate,botOffers,reply,converseBots} from './strategy.mjs';
// Deterministic match rules shared by solo play and the server.
export const cast = ['Veer', 'Tara', 'Kabir', 'Isha', 'Armaan', 'Riya', 'Aman', 'Kiara'];
export const marks = [
  [-1.82, 2.55],
  [1.55, 1.45],
  [-0.93, -1.52],
  [3.05, -1.85],
  [-4.25, 0.85],
  [4.53, 2.5],
  [-3.32, -2.7],
  [0.15, 4.12],
];
export const games = ['Memory lights', 'Spotlight', 'Find the crown', 'Blackout'];
export const modes = { 4: [64, 16, 10], 6: [171, 24, 15], 8: [123, 22, 15] };
// Bots that finish before the 22-second cut earn their own seal.
export function rivalTime(level, id) {
  return 9.1 + ((level * 29 + id * 317) % 810) / 100;
}
export function sealScore(elapsed, penalty = 0) {
  return Math.min(100, Math.max(65, Math.round(106 - elapsed * 1.64 - penalty)));
}
export function create(n = 4, who = 0, now = Date.now(), online = false) {
  const ran = () => Math.floor(Math.random() * 1e6);
  const ids = cast.map((_, i) => i).slice(0, n);
  return {
    seed: ran(),
    n,
    online,
    round: 0,
    phase: 'lobby',
    seq: 0,
    until: 0,
    host: who,
    people: ids.map((i) => ({
      id: i,
      human: i === who,
      state: 'in',
      score: 0,
      task: 0,
      done: false,
      locked: false,
      used: false,
      pos: marks[i],
      save: 0,
      total: 0,
    })),
    rank: [],
    proof: [],
    offers: [],
    trust: ids.map(() => ids.map(() => 0)),
    msgs: [],
    last: [],
    log: [],
    winner: -1,
    evicted: -1,
    jury: [],
    ballots: {},
    start: now,
  };
}
const pick = (s, i, j, k = 0) => {
  const a = Math.sin(s.seed * 0.143 + s.round * 49 + i * 872 + j * 11 + k * 67.5) * 44652;
  return a - Math.floor(a);
};
export const active = (s) => s.people.filter((p) => p.state === 'in');
function phase(s, mode, now, time) {
  s.phase = mode;
  s.seq++;
  s.until = now + time * 1000;
  s.start = now;
  s.people.forEach((p) => (p.locked = false));
}
export const discussing = (s, now) =>
  ['play', 'final'].includes(s.phase) && now < (s.discussUntil || 0);
export const rooms = [
  ['Moon suite', 'Confession room', 'Library'],
  ['Kitchen', 'Dining room', 'Pool terrace'],
  ['Garden conservatory','Strategy suite'],
];
export function locationName(x, z) {
  if(z>8.23)return x<0?'Garden conservatory':'Strategy suite';
  if (Math.abs(x) < 6.62) return z < -3 ? 'Crown stage' : 'Grand lounge';
  return rooms[+(x > 0)][z < -2.3 ? 0 : z > 2.3 ? 2 : 1];
}
// World-space positions of the cushions and the clear patch of floor in front of each.
export const sofas = [
  [0, -5.99, 7, 0],
  [0, 6.97, 5, Math.PI],
  [-13.35, 0, 3, Math.PI / 2],
  [-13.28, 5.2, 4, Math.PI / 2],
  [13.36, 0, 4, -Math.PI / 2],
  [8.61, 7.28, 3, Math.PI],
  [-8.56, -7.31, 3, 0],
  [-3.53,14.03,4,Math.PI],
  [3.53,14.03,4,Math.PI],
];
export const seats = sofas.flatMap(([x, z, count, yaw]) =>
  Array.from({ length: count }, (_, i) => {
    const offset = (i - (count - 1) * 0.5) * 0.84,
      sin = Math.sin(yaw),
      cos = Math.cos(yaw);
    const at = (depth) => [x + offset * cos + depth * sin, z - offset * sin + depth * cos];
    return { pos: at(0.17), exit: at(1.1), yaw };
  }),
);
export function nearSeat(seat, x, z) {
  if (!seat) return false;
  const [a, b] = seat.exit;
  return (
    Math.hypot(a - x, b - z) < 1.12 &&
    (x - seat.pos[0]) * Math.sin(seat.yaw) + (z - seat.pos[1]) * Math.cos(seat.yaw) > 0.45
  );
}
export function begin(s, now) {
  s.round++;
  s.ballots = {};
  s.rank = [];
  s.last = [];
  s.offers = [];
  s.evicted = -1;
  const final = active(s).length === 2;
  s.task = final ? 1 : s.round % 4 === 1 ? 3 : ((s.seed % 3) + s.round - 2) % 3;
  s.gifts = [];
  s.moves = [];
  s.level = Math.floor(pick(s, 7, 8) * 999999);
  s.people.forEach((p) => {
    p.pos = marks[p.id];
    p.seat = -1;
    p.discussReady = false;
    p.plea = false;
    p.bonus = 0;
    p.spent = false;
    p.talked = false;
    p.score = p.task = p.save = p.total = 0;
    p.done = false;
  });
  phase(s, final ? 'final' : 'play', now, final ? (s.n === 4 ? 36 : 130) : modes[s.n][0]);
  s.discussUntil = now + (s.n === 4 ? (final ? 15 : 23) : 35) * 1000;
  for (const p of active(s))
    if (!p.human) {
      p.task =
        s.task === 3
          ? sealScore(rivalTime(s.level, p.id))
          : 30 + Math.floor(pick(s, p.id, 45) * 55);
      p.done = true;
    }
  planRound(s);
  if (!final) {
    const bots = active(s).filter((p) => !p.human && !p.used);
    const humans = active(s).filter((p) => p.human);
    if (bots.length && humans.length) {
      let sender = bots[s.level % bots.length],
        recipient = humans[s.level % humans.length];
      offer(s, sender, recipient.id);
    }
    botOffers(s);
    converseBots(s,now);
  }
}
function offer(s, p, j) {
  if (p.used || j === p.id || s.people[j]?.state !== 'in') return;
  p.used = true;
  const o={from:p.id,to:j,ok:false};s.offers.push(o);
  remember(s,p.id,'offer',j,'proposed');
  negotiate(s,o);
}
function proof(s, i, j) {
  const fact = { from: i, to: j, round: s.round, public: false };
  s.proof.push(fact);
  remember(s,j,'broken',i);
  if (!s.people[j].human && pick(s, i, j, 109) > 0.55) air(s, fact);
}
function air(s, f) {
  if (!f || f.public) return;
  f.public = true;
  s.log.push({ round: s.round, from: f.from, to: f.to });
  for (let id=0;id<s.trust.length;id++){s.trust[id][f.from]-=2;remember(s,id,'exposed',f.from);}
}
function fav(s, p, choices, jury) {
  return planVote(s,p,choices,jury);
}
function closeTasks(s, now) {
  const final = s.phase === 'final',
    players = active(s);
  s.rank = players
    .slice()
    .sort((a, b) => b.task - a.task || pick(s, a.id, 11) - pick(s, b.id, 11))
    .map((p) => p.id);
  s.rank.forEach((id, k) => (s.people[id].score = Math.max(0, 3 - k)));
  if (s.task === 3)
    for (const p of players)
      if (p.task >= 65 && !p.spent) {
        p.spent = true;
        p.bonus++;
      }
  if (final) {
    s.proof.filter((f) => !s.people[f.to].human).forEach((f) => air(s, f));
  }
  phase(s, final ? 'jury' : 'vote', now, final ? (s.n === 4 ? 24 : 50) : modes[s.n][1]);
}
function resolve(s, now, privateVotes) {
  // Optional developer simulation overrides only; public callers never provide this argument.
  const choose=(p,choices,jury)=>{const id=privateVotes?.get(p.id);return choices.some(q=>q.id===id)?id:fav(s,p,choices,jury);};
  const all = active(s);
  if (s.phase === 'jury') {
    s.jury = s.people
      .filter((p) => p.state === 'out')
      .map((p) => ({ by: p.id, to: p.human ? (s.ballots[p.id] ?? -1) : choose(p, all, true) }));
    s.jury.unshift({ by: -1, to: s.rank[0] });
    const count = (i) => s.jury.filter((b) => b.to === i).length;
    s.winner = count(s.rank[1]) > count(s.rank[0]) ? s.rank[1] : s.rank[0];
    phase(s, 'end', now, 0);
    return;
  }
  for (const p of all) {
    const i = p.id;
    if (!p.human)
      s.ballots[i] = choose(
        p,
        all.filter((o) => o.id !== i),
        false,
      );
    const j = s.ballots[i];
    if (j != null) s.people[j].save++;
  }
  for (const o of s.offers)
    if (o.ok) {
      let saved = s.ballots[o.from] === o.to;
      s.trust[o.to][o.from] += saved ? 4 : -5;
      if (!saved) proof(s, o.from, o.to);else remember(s,o.to,'kept',o.from);
    }
  for (const [i,j] of Object.entries(s.ballots)){s.trust[j][+i]+=1;remember(s,j,'saved',+i);}
  for (const p of all) p.total = p.score + p.save + (p.bonus || 0);
  s.last = all
    .sort((a, b) => b.total - a.total || s.rank.indexOf(a.id) - s.rank.indexOf(b.id))
    .map((p) => p.id);
  out(s, s.last.at(-1), 'out', now);
}
function out(s, i, reason, now) {
  s.people[i].state = reason;
  s.evicted = i;
  if (reason === 'dq') {
    s.offers = [];
    s.last = [];
  }
  phase(s, 'reveal', now, modes[s.n][2]);
}
export function tick(s, now) {
  if (s.phase === 'lobby' || s.phase === 'end') return;
  if (now >= s.until) {
    advance(s, now);
    return;
  }
  if (discussing(s, now) || now - s.start < 1200) return;
  if (s.phase === 'vote' || s.phase === 'jury') {
    const pending = s.people.filter(
      (p) => p.human && p.state === (s.phase === 'jury' ? 'out' : 'in'),
    );
    if (pending.length && pending.every((p) => p.locked)) advance(s, now);
  }
  if (
    s.phase === 'final' &&
    active(s)
      .filter((p) => p.human)
      .every((p) => p.done)
  )
    advance(s, now);
  if (
    s.phase === 'play' &&
    s.online &&
    active(s)
      .filter((p) => p.human)
      .every((p) => p.locked)
  )
    advance(s, now);
}
export function advance(s, now, privateVotes) {
  if (s.phase === 'play' || s.phase === 'final') closeTasks(s, now);
  else if (s.phase === 'vote' || s.phase === 'jury') resolve(s, now, privateVotes);
  else if (s.phase === 'reveal') begin(s, now);
}
export function action(s, i, a, now = Date.now()) {
  if(['en','hi','mix'].includes(a?.lang)&&!s.online)s.lang=a.lang;
  s.gifts ??= [];
  s.moves ??= [];
  const p = s.people[i],
    j = Number(a.target),
    q = s.people[j];
  if (!p?.human || !a || a.seq !== s.seq) return;
  const discussion = discussing(s, now);
  if (discussion && ['task', 'seal', 'ready', 'next'].includes(a.kind)) return;
  if (discussion && a.kind === 'discussReady' && p.state !== 'dq') {
    if (p.state === 'in' || s.phase === 'final' || !s.online) p.discussReady = true;
    if (
      !s.online ||
      s.people
        .filter((t) => t.human && (t.state === 'in' || (s.phase === 'final' && t.state === 'out')))
        .every((t) => t.discussReady)
    )
      s.discussUntil = 0;
    return;
  }
  if (a.kind === 'start' && i === s.host && s.phase === 'lobby') begin(s, now);
  else if (a.kind === 'next' && !s.online) advance(s, now);
  else if (a.kind === 'air' && p.state !== 'dq' && s.phase !== 'end')
    air(
      s,
      s.proof.find((f) => f.to === i && f.from === j && !f.public),
    );
  else if (
    a.kind === 'msg' &&
    p.state !== 'dq' &&
    (j === -1 || (q && q.state === p.state && i !== j))
  ) {
    let msg = String(a.text || '')
      .replace(/[\x00-\x1f]/g, ' ')
      .trim()
      .slice(0, 150);
    if (!msg || s.msgs.some((m) => m.i === i && now - m.time < 550)) return;
    // A separate public channel is open to both finalists and jurors during their closing arguments.
    const joint = j === -1 && s.phase === 'final' && discussion && a.floor === true;
    if (j === -1 && a.floor === true && !joint) return;
    s.msgs.push({ i, j, msg, time: now, side: joint ? 'floor' : p.state });
    if (joint && p.state === 'in' && !p.plea) {
      p.plea = true;
      for (const juror of s.people)
        if (juror.state === 'out' && !juror.human) s.trust[juror.id][i] += 0.75;
    }
    if (q && !q.human)
      s.msgs.push({
        i: j,
        j: i,
        msg: reply(s,j,i,msg),
        tone: brains(s)[j].tone,
        dynamic:true,
        time: now + 1,
        side: p.state,
      });
    s.msgs = s.msgs.slice(-72);
  } else if (
    a.kind === 'cast' &&
    !p.locked &&
    q &&
    q.state === 'in' &&
    j !== i &&
    ((p.state === 'in' && s.phase === 'vote') || (p.state === 'out' && s.phase === 'jury'))
  ) {
    s.ballots[i] = j;
    p.locked = true;
    if (!s.online) advance(s, now);
  } else if (p.state === 'in') {
    if (['play', 'final'].includes(s.phase)) {
      if (
        a.kind === 'sit' &&
        !(p.seat >= 0) &&
        Number.isInteger(a.seat) &&
        nearSeat(seats[a.seat], a.x, a.z) &&
        !s.people.some((o) => o.seat === a.seat && o.state === 'in')
      ) {
        p.seat = a.seat;
        p.pos = seats[p.seat].pos;
      }
      if (a.kind === 'stand' && p.seat >= 0) {
        p.pos = seats[p.seat].exit;
        p.seat = -1;
      }
    }
    if (
      a.kind === 'position' &&
      !(p.seat >= 0) &&
      ['play', 'final'].includes(s.phase) &&
      Number.isFinite(a.x + a.z) &&
      Math.abs(a.x) < 14.5 &&
      a.z > -8.1 && a.z < 14.8 && (a.z < 8.1 || Math.abs(a.x) < 6.45)
    )
      p.pos = [a.x, a.z];
    if (
      a.kind === 'task' &&
      !p.done &&
      ['play', 'final'].includes(s.phase) &&
      Number.isInteger(a.value) &&
      a.value >= 0 &&
      a.value <= 100
    ) {
      p.task = a.value;
      p.done = true;
      if (!s.online && s.phase === 'final') advance(s, now);
    }
    if (s.phase === 'play') {
      // Only the first choice counts. A transferred seal changes a bot's private ballot preferences.
      if (
        a.kind === 'seal' &&
        s.task === 3 &&
        p.done &&
        p.task >= 65 &&
        !p.spent &&
        !p.locked &&
        q?.state === 'in'
      ) {
        p.spent = true;
        q.bonus++;
        s.gifts.push({ from: i, to: j });
        if (j !== i){s.trust[j][i]+=3.6;remember(s,j,'gift',i);}
        else if (s.people[a.asked]?.state === 'in' && !s.people[a.asked].human)
          s.trust[a.asked][i] -= 1.8;
      }
      if (
        a.kind === 'talk' &&
        q?.state === 'in' &&
        !q.human &&
        i !== j &&
        !p.talked &&
        !p.locked &&
        ['cover', 'risk', 'bluff'].includes(a.style)
      ) {
        p.talked = true;
        const ally = s.trust[j][i] >= 1;
        const success =
          a.style === 'cover'
            ? s.trust[j][i] > -2
            : a.style === 'risk'
              ? ally || pick(s, i, j, 54) > 0.45
              : !ally && pick(s, i, j, 26) > 0.53;
        const weight = a.style === 'cover' ? 1.15 : a.style === 'risk' ? 2.7 : 4.2;
        s.trust[j][i] += success ? weight : -weight * 0.7;
        if (a.style === 'bluff' && !success) {
          for (const t of active(s)) if (t.id !== i && t.id !== j) s.trust[t.id][i] -= 0.8;
        }
        s.moves.push({ from: i, to: j, style: a.style, success });
      }
      if (a.kind === 'promise' && q) offer(s, p, j);
      if (a.kind === 'accept') {
        let o = s.offers.find((o) => o.from === j && o.to === i);
        if (o) o.ok = true;
      }
      if (a.kind === 'ready') {
        p.locked = true;
        if (!s.online) advance(s, now);
      }
      if (a.kind === 'fight' && q && q.id !== i && q.state === 'in') out(s, i, 'dq', now);
    }
  }
}
export function view(s, i) {
  const { trust, ballots, seed, moves, brains:privateBrains, ...data } = s;
  return {
    ...data,
    you: i,
    mood: s.people.map((p) =>
      p.human ? 0 : Math.round(Math.min(5, Math.max(-5, s.trust[p.id][i]))),
    ),
    moves: (moves || []).filter((a) => a.from === i || (a.style === 'bluff' && !a.success)),
    choice: ballots[i],
    people: s.people.map((p) =>
      p.id !== i && ['play', 'final'].includes(s.phase) ? { ...p, task: 0 } : p,
    ),
    msgs: s.msgs.filter(
      (m) =>
        m.i === i ||
        m.j === i ||
        (m.j === -1 &&
          (m.side === s.people[i].state || (m.side === 'floor' && s.people[i].state !== 'dq'))),
    ),
    proof: s.proof.filter((f) => f.public || f.to === i),
    offers: s.offers.filter((o) => o.to === i || o.from === i),
  };
}
