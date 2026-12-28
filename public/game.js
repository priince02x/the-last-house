import {
  cast,
  discussing,
  locationName,
  active,
  games,
  create,
  action,
  begin,
  tick,
  view,
  rivalTime,
  sealScore,
} from './house.mjs';
import { soundtrack, roomAudio } from './audio.js';
import {billboards} from './billboards.mjs';
import {createLocalAI,buildPrompt} from './local-ai.mjs';
import {reply as localReply} from './strategy.mjs';
let boardIndex=-1;
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const paths = {
  sofa: 'M5 11V7a3 3 0 013-3h8a3 3 0 013 3v4M5 14v-2a2 2 0 10-4 0v4a2 2 0 002 2h18a2 2 0 002-2v-4a2 2 0 10-4 0v2zM5 18v2m14-2v2',
  play: 'M6 4v16l14-8z',
  group:
    'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 100 8M18 4a4 4 0 010 7m1 4q3 1 3 6',
  gear: 'M12 2l2 .4 1 2 2 .9 2-.5 2.6 3.6-1.4 2V13l1.4 2-2.5 4-2.2-.6-2 1-1 2.2H10l-1-2.2-2-1-2 .6-2.6-4L4 13v-2.6L2.4 8.2 5 4.6l2 .6 2-.9.9-2zM15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 117 0',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  audio: 'M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 010 8m3-11a10 10 0 010 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zm13 1l5 5m-5 0l5-5',
  crown: 'M2 6l5 5 5-8 5 8 5-5-3 12H5zm4 15h12',
  chat: 'M21 14a4 4 0 01-4 4H9l-6 4V7a4 4 0 014-4h10a4 4 0 014 4zM7 9h10M7 13h6',
  pause: 'M7 5v14m10-14v14',
  close: 'M5 5l14 14M19 5L5 19',
  grid: 'M3 4h7v6H3zm11 0h7v6h-7zM3 14h7v6H3zm11 0h7v6h-7z',
  guide: 'M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0zM12 6v14',
  mic: 'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 11a7 7 0 0014 0m-7 7v4M8 22h8',
  camera: 'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 11-8 0 4 4 0 118 0',
  globe: 'M22 12a10 10 0 11-20 0 10 10 0 1120 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  insta:
    'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zM16 12a4 4 0 11-8 0 4 4 0 118 0M17.5 6.5h.01',
  yt: 'M6 5h12q4 0 4 4v6q0 4-4 4H6q-4 0-4-4V9q0-4 4-4zm4 4l5 3-5 3z',
  x: 'M3 3h5l13 18h-5zM20 3l-6.7 7.4M4 21l6.7-7.4',
  in: 'M5 10v10m0-16v1m5 5v10m0-6q1-5 5-5t4 5v6',
  git: 'M9 22v-4c-5 1-5-2-7-3m13 7v-4c0-1-.4-2-1-2 4 0 7-2 7-7a6 6 0 00-2-4l-.4-3-4 1.7a12 12 0 00-5.2 0L5.2 2 5 5a6 6 0 00-2 4c0 5 3 7 7 7-.7.4-1 1-1 2',
  ok: 'M4 12l5 5L20 6',
  copy: 'M8 8h12v13H8zM4 16V4h12',
  back: 'M15 5l-7 7 7 7',
  siren: 'M5 18h14l-1-7a6 6 0 00-12 0zM3 21h18M12 1v1M3 4l2 2m16-2l-2 2',
};
const ic = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[k] + '" /></svg>';
const b = (a, t, k = '', cls = '', arg = '') =>
  '<button class="' +
  cls +
  '" data-a="' +
  a +
  '" data-v="' +
  arg +
  '">' +
  (k ? ic(k) : '') +
  t +
  '</button>';
const icon = (a, k, t) =>
  '<button class="icon" aria-label="' +
  t +
  '" title="' +
  t +
  '" data-a="' +
  a +
  '">' +
  ic(k) +
  '</button>';
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const socials = [
  ['insta', 'Instagram', 'priince02x', 'https://www.instagram.com/priince02x/'],
  ['yt', 'YouTube', 'TechKaPech', 'https://www.youtube.com/@TechKaPech'],
  ['git', 'GitHub', 'priince02x', 'https://github.com/priince02x'],
  ['in', 'LinkedIn', 'priince02x', 'https://www.linkedin.com/in/priince02x/'],
  ['x', 'X', 'priince02x', 'https://x.com/priince02x'],
];
const links = (full = false) =>
  socials
    .map(
      ([i, n, h, url]) =>
        '<a aria-label="' +
        n +
        ' @' +
        h +
        '" href="' +
        url +
        '" target="_blank" rel="noopener noreferrer" title="' +
        n +
        ' @' +
        h +
        '">' +
        ic(i) +
        (full ? '<span>' + n + '</span>' : '') +
        '<small>@' +
        h +
        '</small></a>',
    )
    .join('');
const owner = '<div class="author"><span>Developer</span> Prince Singh</div>';
const html =
  '<canvas id="world" hidden></canvas><div id="wash" hidden></div><div id="screen"></div><div id="layer" hidden></div><div id="caption" hidden></div><div id="toast" hidden role="status"></div>';
$('#game').innerHTML = html;
const screen = $('#screen'),
  layer = $('#layer'),
  world = $('#world');
const store = {
  get: (k, df) => {
    try {
      return JSON.parse(localStorage.getItem('last4.' + k)) ?? df;
    } catch {
      return df;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem('last4.' + k, JSON.stringify(v));
    } catch {}
  },
};
const opts = {
  lang: 'mix',
  mute: false,
  subs: 'same',
  voice: 1,
  music: 0.4,
  quality: 'auto',
  motion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  sens: 1,
  ...store.get('prefs', {}),
};
const languages = { mix: 'Hinglish', hi: 'Hindi', en: 'English' };
const eng = () => opts.lang === 'en';
const L = (en, hi) => (eng() ? en : hi);
const save = () => {
  store.set('prefs', opts);
  sound.sync();
};
let route = 'home',
  panel = '',
  person = -1,
  focus = -1,
  me = 0,
  state,
  S,
  p,
  scene,
  choice = 0,
  number = 4,
  mode = 'solo',
  online = null,
  roomBusy = false,
  offset = 0,
  tut = -1,
  inDiscussion = false,
  touring = false,
  joinCode = '',
  seating = false,
  task = null,
  pauseAt = 0,
  fightTimer,
  toastTimer,
  oldKey = '',
  oldLog = 0,
  previousMsg = 0,
  voteId = -1,
  requestID = 0,
  waiting = false,
  autoEnter = false,
  lastPos = [],
  nextSync = 0,
  errors = 0,
  pendingScene,
  freeze = 0;
let pendingAI=null;
const localAI=createLocalAI({onChange:()=>updateAIStatus()});
function updateAIStatus(){
 const status=$('#ai-status');if(status)status.textContent=localAI.info.detail;
 const start=$('[data-a=aiEnable]');if(start)start.disabled=['loading','ready'].includes(localAI.status);
}
function aiMenu(){
 popup('aiMenu',title('Optional • Solo mode','On-device AI conversations')+'<p>Use the Qwen 1.5B language model for freshly generated private bot replies on a compatible WebGPU computer. A large, potentially GB-scale first-time model download is required. No API key or paid inference. Conversation processing stays on your device.</p><p>Voting, alliances and elimination still use the game rules. Online rooms and unsupported devices use Standard AI. Hindi/Hinglish generation quality can vary.</p><p id="ai-status" class="ai-status" role="status" aria-live="polite"></p>'+actionrow(primary('aiEnable','Enable on-device AI'),b('aiDisable','Use Standard AI'),b('close','Back')),true);
 updateAIStatus();
}
const blocked = new Set(),
  keys = new Set(),
  now = () => Date.now() + offset;
const sound = soundtrack(opts, (i, text) => {
  let c = $('#caption');
  rtc.attenuate(Boolean(text) && !opts.mute && opts.voice > 0);
  c.hidden = !text;
  c.innerHTML = '<strong>' + (i < 0 ? 'HOST' : cast[i]) + '</strong>' + esc(text);
});
const rtc = roomAudio((target, signal) => send('signal', { target, signal }), msg);
const portrait = (id, cls = '') =>
  '<div class="photo ' +
  cls +
  '" style="background-image:url(/art/cast' +
  (id >= 4 ? '2' : '') +
  '.webp);background-position:' +
  (id % 2 ? 100 : 0) +
  '% ' +
  (id % 4 > 1 ? 100 : 0) +
  '%"></div>';
const title = (k, t) => '<div class="eyebrow">' + k + '</div><h2>' + t + '</h2>';
const actionrow = (...args) => '<div class="actions">' + args.join('') + '</div>';
const primary = (a, t, k = '', v = '') => b(a, t, k, 'primary', v);
const time = (t) =>
  Math.floor(Math.max(0, t) / 60)
    .toString()
    .padStart(2, '0') +
  ':' +
  (Math.max(0, t) % 60).toString().padStart(2, '0');
function msg(t) {
  let el = $('#toast');
  el.hidden = false;
  el.textContent = t;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3200);
}
function popup(k, content, wide = false, noClose = false) {
  if (
    !panel &&
    state &&
    !online &&
    !['task', 'tutorial', 'convo', 'chat', 'fight', 'cast', 'proof', 'players'].includes(k) &&
    !pauseAt
  )
    pauseAt = Date.now();
  screen.inert = true;
  panel = k;
  keys.clear();
  resetInput();
  layer.hidden = false;
  layer.innerHTML =
    '<section role="dialog" aria-modal="true" class="modal ' +
    (wide ? 'wide ' : '') +
    k +
    '">' +
    (!noClose ? icon('close', 'close', 'Close') : '') +
    content +
    '</section>';
  layer.scrollTop = 0;
}
function close() {
  if (race?.started && !online) race.last = performance.now();
  if (pauseAt && S) {
    const diff = Date.now() - pauseAt;
    S.until += diff;
    state.until = S.until;
    if (S.discussUntil) {
      S.discussUntil += diff;
      state.discussUntil = S.discussUntil;
    }
    S.start += diff;
    pauseAt = 0;
  }
  if (panel === 'fight') cancelFight();
  if (panel === 'task' && task && !task.complete) {
    task.leftAt = performance.now();
  }
  screen.inert = false;
  panel = '';
  focus = -1;
  person = -1;
  layer.hidden = true;
  layer.replaceChildren();
}
function logo() {
  return '<div class="wordmark"><div class="the">THE</div><h1>LAST<br>HOUSE</h1></div>';
}
function forgetRoom() {
  try {
    sessionStorage.removeItem('house-room');
  } catch {}
}
function remembered() {
  try {
    return JSON.parse(sessionStorage.getItem('house-room'));
  } catch {
    return null;
  }
}
async function resumeRoom() {
  const auth = remembered();
  if (!auth || waiting) return;
  waiting = true;
  const req = ++requestID;
  try {
    sound.start();
    const r = await api({ kind: 'sync', code: auth.code, sid: auth.sid });
    if (req !== requestID) return;
    close();
    online = auth;
    me = r.state.you;
    mode = auth.public ? 'match' : 'friends';
    offset = r.server - Date.now();
    errors = 0;
    nextSync = 0;
    refresh(r.state);
    initScene();
  } catch (e) {
    if (e.message.includes('expired') || e.message.includes('not found')) forgetRoom();
    home();
    msg(e.message);
  } finally {
    waiting = false;
  }
}
function home() {
  pendingAI=null;
  freshRound();
  requestID++;
  offset = 0;
  rtc.close();
  close();
  sound.stop();
  keys.clear();
  route = 'home';
  state = S = null;
  online = null;
  tut = -1;
  inDiscussion = false;
  touring = false;
  document.body.classList.remove('touring');
  oldKey = '';
  world.hidden = $('#wash').hidden = true;
  previousMsg = 0;
  voicedMessage = 0;
  oldLog = 0;
  blocked.clear();
  pauseAt = 0;
  screen.innerHTML =
    '<section class="home"><div class="art"></div><div class="dust"></div><header><div class="byline">' +
    owner +
    '<nav>' +
    links() +
    '</nav></div><div class="tools">' +
    b('settings', languages[opts.lang], 'globe', 'lang') +
    icon('sound', opts.mute ? 'mute' : 'audio', 'Toggle sound') +
    icon('full', 'full', 'Fullscreen') +
    '</div></header><div class="menu">' +
    logo() +
    '<p>Race for power. Make a deal. Survive the vote.</p><div class="mainbuttons">' +
    primary('solo', 'Play solo', 'play') +
    b('friendMenu', 'Play with friends', 'group', 'glass') +
    b('join', 'Join room with code', 'group', 'glass') +
    '</div>' +
    b('match', 'Play online', 'globe', 'online') + b('aiMenu','AI conversation mode','chat','online') +
    '</div><footer><div>' +
    b('guide', 'How to play', 'guide', 'txt') +
    b('settings', 'Settings', 'gear', 'txt') +
    '</div>' +
    b('credits', 'Credits', 'crown', 'txt') +
    '</footer></section>';
  const prev = remembered();
  if (prev && /^[A-Z0-9]{6}$/.test(prev.code))
    $('.mainbuttons').insertAdjacentHTML(
      'afterbegin',
      b('resumeRoom', 'Resume ' + prev.code, 'back', 'glass'),
    );
  document.body.classList.toggle('still', opts.motion);
}
function guide() {
  popup(
    'guide',
    title('Field guide', 'Survive the house') +
      '<p>Discuss votes first. Housemates remember your promises, discuss alliances privately and may keep or betray their own. Public matches use local strategy AI. Then take on Blackout. Run through three gold seals in 22 seconds and jump over the red beam. Use the arrow or E to run towards the next seal. Keep your bonus or trade it for loyalty. Once per round, persuade a bot. A failed bluff goes public.</p><p>Reach the final two. Your former housemates and the last challenge decide who wins.</p>' +
      '<div class="steps">' +
      [
        ['Win a task', 'Top three earn 3, 2 and 1 strength. Everyone else starts at zero.'],
        [
          'Make a deal',
          'Tap a name to talk. Offer one Pakka promise per match. Break it and the other player can show proof to the house or save it for the finale.',
        ],
        [
          'Vote to save',
          'Save someone else for +1. Lowest total leaves. Better task rank breaks ties. Strength resets after every vote.',
        ],
        [
          'Face the jury',
          'Every evicted player votes. The last challenge awards one vote and breaks ties. Starting a fight means instant disqualification and no jury vote.',
        ],
      ]
        .map(([h, t], j) => '<p><b>0' + (j + 1) + ' &nbsp; ' + h + '</b><br>' + t + '</p>')
        .join('') +
      '</div><p class="muted">Desktop browser recommended. WASD to walk, drag to look, Shift to run, Space to jump, V for camera, E to talk, F to sit or stand, T for chat, M for online mic, Esc for menu. Explore eight walk-through doorways, including the two rear suites. Drag for 360° look while standing or seated. On touch, use the stick and swipe to look.</p>' +
      actionrow(b('credits', 'Developer'), primary('close', 'Got it', 'ok')),
    true,
  );
}
function settings() {
  const sel = (k, map) =>
    '<select data-opt="' +
    k +
    '">' +
    Object.entries(map)
      .map(
        ([v, l]) =>
          '<option value="' + v + '" ' + (opts[k] === v ? 'selected' : '') + '>' + l + '</option>',
      )
      .join('') +
    '</select>';
  const row = (t, v) => '<label class="setting"><span>' + t + '</span>' + v + '</label>';
  popup(
    'settings',
    title('The Last House', 'Settings') +
      row('Host & dialogue', sel('lang', languages)) +
      row('Subtitles', sel('subs', { same: 'Match voice', ...languages })) +
      row(
        'Graphics',
        sel('quality', { auto: 'Auto', 0: 'Lite', 1: 'Balanced', 2: 'High', 3: 'Ultra' }),
      ) +
      row(
        'Voice volume',
        '<input type="range" min="0" max="1" step=".05" data-opt="voice" value="' +
          opts.voice +
          '">',
      ) +
      row(
        'Music',
        '<input type="range" min="0" max="1" step=".05" data-opt="music" value="' +
          opts.music +
          '">',
      ) +
      row(
        'Look speed',
        '<input type="range" min=".4" max="2" step=".1" data-opt="sens" value="' + opts.sens + '">',
      ) +
      ['motion', 'mute']
        .map((k, i) =>
          row(
            i ? 'Mute sound' : 'Reduce motion',
            '<input type="checkbox" data-opt="' + k + '" ' + (opts[k] ? 'checked' : '') + '>',
          ),
        )
        .join('') +
      '<p class="muted">Game controls are in English. Voice selection changes host lines and featured cast dialogue.</p>' +
      actionrow(b('aiMenu','AI conversation mode','chat'),b('preview', 'Hear host', 'audio'), primary('done', 'Done', 'ok')),
  );
}
function credits() {
  popup(
    'credits',
    owner +
      '<div class="socials">' +
      links(true) +
      '</div><p>The Last House is an original game with fictional characters, created with ChatGPT. Original artwork and synthetic voice performances. Music made with Sound.</p><p class="muted">Rendering & fonts · ' +
      ['three', 'cinzel', 'inter', 'anton', 'barlow-condensed', 'ibm-plex-mono']
        .map(
          (n) =>
            '<a target="_blank" rel="noopener" href="/lib/' + n + '-LICENSE.txt">' + n + '</a>',
        )
        .join(' / ') +
      '</p>' +
      actionrow(primary('close', 'Back')),
  );
}
function friendMenu() {
  popup('friendMenu', title('Play with friends','Create or join a room') + '<p>Host a private show or enter a six-character code from a friend.</p>' + actionrow(primary('friends','Create room','play'), b('join','Join room with code','group','glass')), true);
}
function setup(m) {
  mode = m;
  joinCode = '';
  number = m === 'solo' ? 4 : 6;
  if (choice >= number) choice = 0;
  choose();
}
function choose() {
  let join = mode === 'join';

  const select = (arr) =>
    '<div class="segments">' +
    arr
      .map(([a, value, l]) =>
        b(
          a,
          l,
          '',
          (a === 'size' && value === number) || (a === 'lang' && value === opts.lang) ? 'sel' : '',
          value,
        ),
      )
      .join('') +
    '</div>';
  const header =
    mode === 'friends'
      ? 'Private room'
      : mode === 'match'
        ? 'Play online'
        : join
          ? 'Join a room'
          : 'Play solo';
  popup(
    'setup',
    title('The Last House', header) +
      (join
        ? '<label class="roomcode">Room code<input id="roomkey" maxlength="6" autocomplete="off" placeholder="e.g. AB12CD" spellcheck="false" autocapitalize="characters" value="' +
          esc(joinCode || new URLSearchParams(location.search).get('room') || '') +
          '"></label>'
        : select([4, 6, 8].map((n) => ['size', n, n + ' players']))) +
      '<div class="sub">Choose your character</div><div class="cards">' +
      cast
        .slice(0, join ? 8 : number)
        .map(
          (n, i) =>
            '<button data-a="choose" data-v="' +
            i +
            '" class="pick ' +
            (i === choice ? 'sel' : '') +
            '">' +
            portrait(i) +
            '<b>' +
            n +
            '</b></button>',
        )
        .join('') +
      '</div><div class="sub">Spoken language</div>' +
      select(Object.entries(languages).map(([v, n]) => ['lang', v, n])) +
      '<p class="muted">' +
      (mode === 'solo'
        ? 'Play with ' +
          (number - 1) +
          ' bots. See house rules and practise the controls before you play.'
        : mode === 'match'
          ? 'Meet players in your language. Empty seats fill with bots after 25 seconds.'
          : join
            ? 'If your character is taken, the next available seat will be yours.'
            : 'Share a code with friends. Empty seats fill with bots when you start.') +
      '</p>' +
      actionrow(
        mode === 'friends' ? b('join', 'Join with code instead', 'group') : '',
        primary('enter', join ? 'Continue to join room' : mode === 'friends' ? 'Continue to create room' : 'Continue to rules', 'guide'),
      ),
    true,
  );
}
function showLobby() {
  const players = state.people;
  screen.innerHTML =
    '<section class="back"><div class="modal wide lobby">' +
    title(online.public ? 'Online • ' + languages[opts.lang] : 'Private room', 'Waiting room') +
    '<p>Share your code or invite link. You’re playing as <b>' +
    cast[me] +
    '</b>.</p>' +
    '<div class="share"><strong>' +
    online.code +
    '</strong>' +
    b('copyCode', 'Copy code', 'copy') + b('copy', 'Copy invite link', 'copy') +
    '</div><div class="cards">' +
    players
      .map(
        (p, i) =>
          '<div class="pick ' +
          (p.human ? 'sel' : 'vacant') +
          '">' +
          portrait(i) +
          '<b>' +
          cast[i] +
          '</b><small>' +
          (i === me ? 'YOU' : p.human ? 'PLAYER' : 'OPEN') +
          '</small></div>',
      )
      .join('') +
    '</div>' +
    '<p id="lobbyinfo" class="muted">' +
    (online.public ? 'Finding players…' : 'Friends: open the game, select Join room with code, enter the code above and choose a character. Wait for the host to start. Empty seats become bots.') +
    '</p>' +
    actionrow(
      b('home', 'Leave'),
      state.host === me ? primary('start', 'Start show', 'play') : '<b>Waiting for host</b>',
    ) +
    '</div></section>';
}

const self = () => state.people[me],
  left = () => Math.ceil((state.until - (pauseAt || now())) / 1000);
function initScene() {
  if (!pendingScene)
    pendingScene = import('./villa.js')
      .then((m) => {
        scene = m.makeVilla(world, opts, owner);
        return scene;
      })
      .catch((e) => {
        pendingScene = null;
        console.error(e);
        msg('3D mode unavailable. Use House and Task to play.');
      });
  return pendingScene;
}
async function enter() {
  if (waiting) return;
  waiting = true;
  const code = joinCode;
  const req = ++requestID;
  let btn = $('[data-a=confirm]');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Entering…';
  }
  sound.start();
  try {
    if (mode === 'solo') {
      await initScene();
      if (req !== requestID) return;
      close();
      me = choice;
      S = create(number, choice);
      S.lang=opts.lang;
      begin(S, Date.now());
      tut = -1;
      store.set('played', true);
      refresh(structuredClone(view(S, me)));
    } else {
      if(localAI.status==='ready'||localAI.status==='loading')localAI.stop();
      const r = await api({
        kind: mode === 'friends' ? 'new' : mode === 'match' ? 'match' : 'join',
        code,
        who: choice,
        size: number,
        lang: opts.lang,
      });
      if (req !== requestID) return;
      close();
      online = { code: r.code, sid: r.sid, public: r.public, auto: r.auto };
      me = r.state.you;
      try {
        sessionStorage.setItem('house-room', JSON.stringify(online));
      } catch {}
      nextSync = 0;
      errors = 0;
      offset = r.server - Date.now();
      refresh(r.state);
      initScene();
    }
  } catch (err) {
    msg(err.message);
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Try again';
    }
  } finally {
    waiting = false;
  }
}
async function api(data) {
  const res = await fetch('/api/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(12500),
  });
  if (!res.headers.get('content-type')?.includes('json'))
    throw Error('Room service is offline. Solo is available.');
  const r = await res.json();
  if (!res.ok) throw Error(r.error || 'Room unavailable.');
  return r;
}
let queue = Promise.resolve();
let voicedMessage=0;
function send(kind, data = {}) {
  if (!state) return;
  const a = { kind, ...data, seq: state.seq, lang:opts.lang };
  if (!online) {
    if(kind==='msg'&&localAI.status==='ready'&&!localAI.busy&&!pendingAI&&data.target>=0&&!S.people[data.target]?.human&&tut<0&&!touring)return generateSoloReply(a);
    action(S, me, a);
    refresh(structuredClone(view(S, me)));
    return;
  }
  let auth = online;
  queue = queue.then(async () => {
    if (auth !== online) return;
    try {
      const r = await api({ ...a, code: auth.code, sid: auth.sid });
      if (auth !== online) return;
      errors = 0;
      offset = r.server - Date.now();
      refresh(r.state);
      rtc.sync(r.state, r.signals).catch(() => {});
    } catch (e) {
      errors++;
      if (errors % 5 === 1) msg(e.message);
      if (errors > 6) {
        close();
        home();
        msg('Room connection lost. Use Resume to reconnect.');
      }
    }
  });
  return queue;
}
async function generateSoloReply(a){
 const match=S,player=me,id=Number(a.target),at=Date.now();
 const history=match.msgs.filter(m=>(m.i===player&&m.j===id)||(m.i===id&&m.j===player)).slice(-6);
 action(match,player,a,at);
 const idx=match.msgs.findLastIndex(m=>m.i===id&&m.j===player&&m.dynamic&&m.time===at+1);
 if(idx<0){refresh(structuredClone(view(match,player)));return;}
 const fallback=match.msgs.splice(idx,1)[0],brain=match.brains?.[id];
 const lang=match.lang||opts.lang;
 const previous=history.filter(m=>m.i===id).map(m=>m.msg);
 const token={match,id,player,round:match.round};
 pendingAI=token;
 refresh(structuredClone(view(match,player)));
 const messages=buildPrompt({id,from:player,lang,round:match.round,phase:match.phase,mood:fallback.tone,history,events:brain?.mem,latest:a.text,fallback:fallback.msg,previous});
 let generated='';
 try{generated=await localAI.generate(messages,{lang,previous});}catch{}
 if(pendingAI!==token)return;
 pendingAI=null;
 if(S!==match||online||match.people[id]?.state!==match.people[player]?.state||match.phase==='end'){if(panel==='chat')fillChat();return;}
 if(match.round!==token.round){if(panel==='chat')fillChat();return;}
 const finalLine=generated||fallback.msg;
 if(generated&&brain){brain.usedLines.push(finalLine);brain.usedLines=brain.usedLines.slice(-36);}
 match.msgs.push({...fallback,msg:finalLine,time:Date.now(),source:generated?'device':'standard'});
 match.msgs=match.msgs.slice(-72);
 refresh(structuredClone(view(match,player)));
}
function leave() {
  if (online) {
    api({ ...online, kind: 'leave' }).catch(() => {});
    forgetRoom();
  }
  home();
}
function refresh(s) {
  let last = state,
    change = !last || last.seq !== s.seq;
  state = s;
  me = s.you;
  if (self().state === 'dq' && s.phase !== 'reveal') {
    leave();
    msg('Disqualified • Your run has ended.');
    return;
  }
  if (s.phase === 'lobby') {
    route = 'lobby';
    if (
      change ||
      s.host !== last?.host ||
      s.people.filter((p) => p.human).length !== last.people.filter((p) => p.human).length
    )
      showLobby();
    return;
  }
  if (change) {
    inDiscussion = discussing(s, now());
    sound.clear();
    freshRound();
    route = 'game';
    close();
    task = null;
    voteId = -1;
    oldKey = '';
    if (!scene) initScene();
    if (s.phase === 'play' || s.phase === 'final') {
      p = scene?.reset(me, online ? self().pos : undefined);
      freeze = 0;
      lastPos = [];
      if (p && self().seat >= 0) scene.sit(self().seat);
      renderHUD();
      if (inDiscussion) sound.meeting(meetingIndex());
      else beginTasks();
    } else {
      if (s.phase === 'vote') sound.speak(-1, 3);
      if (s.phase === 'jury') sound.speak(-1, 6);
      if (s.phase === 'reveal' && s.people[s.evicted].state === 'dq') sound.speak(-1, 5);
      if (s.phase === 'end') {
        rtc.close();
        forgetRoom();
        sound.speak(-1, 7);
      }
      renderStage();
      if (s.phase === 'reveal' && s.people[s.evicted]?.state === 'out') showdown();
      if (s.phase === 'end') sound.hit('crowd');
    }
  } else if (['play', 'final'].includes(s.phase)) {
    if (p && p.seat !== (self().seat ?? -1)) {
      scene.sit(self().seat ?? -1);
      lastPos = [];
    }
    if (!touring && inDiscussion && !discussing(s, pauseAt || now())) beginTasks();
    if (actionKey() !== oldKey) updateActions();
  } else if (
    last?.choice !== s.choice ||
    last?.log.length !== s.log.length ||
    last?.people.filter((x) => x.locked).length !== s.people.filter((x) => x.locked).length
  )
    renderStage();
  if (!change && s.phase === 'play') {
    const bad = s.moves?.find(
      (m) =>
        m.style === 'bluff' &&
        !m.success &&
        m.from !== me &&
        !last?.moves?.some((f) => f.from === m.from),
    );
    if (bad)
      msg(
        'ON AIR • ' +
          cast[bad.to] +
          L(' exposed ', ' ne ') +
          cast[bad.from] +
          L('’s bluff', ' ka jhooth pakda'),
      );
    const gift = s.gifts?.find(
      (g) => g.to === me && g.from !== me && !last?.gifts?.some((v) => v.from === g.from),
    );
    if (gift) msg(cast[gift.from] + L(' gave you +1 strength!', ' ne tumhe +1 strength di!'));
  }
  if (panel === 'chat') {
    fillChat();
    const incoming=s.msgs.findLast(m=>m.dynamic&&m.j===me&&m.i===person&&!blocked.has(m.i));
    if(incoming&&incoming.time>voicedMessage){voicedMessage=incoming.time;sound.say(incoming.i,incoming.msg,opts.lang,incoming.tone);}
  }
  if (
    !change &&
    panel === 'convo' &&
    $('.modal .options [data-a=chat]') &&
    person >= 0 &&
    last?.offers.map((o) => o.ok).join() != s.offers.map((o) => o.ok).join()
  )
    convo(person, false);
  let m = s.msgs.at(-1);
  if (
    m &&
    m.time > previousMsg &&
    m.i !== me &&
    !blocked.has(m.i) &&
    !(panel === 'chat' && person === (m.j === -1 ? -1 : m.i))
  )
    msg(cast[m.i] + (m.j === -1 ? ' • House chat' : ' • New private message'));
  if (m) previousMsg = m.time;
  if (s.log.length > oldLog) {
    let o = s.log.at(-1);
    msg('ON AIR • ' + cast[o.from] + ' broke a promise to ' + cast[o.to]);
    oldLog = s.log.length;
  }
}
const say = (en, mix, hi) => (opts.lang === 'hi' ? hi : L(en, mix));
function notice() {
  clearTimeout(toastTimer);
  $('#toast').hidden = true;
  const seatsInfo =
    mode === 'join'
      ? say(
          'An available character is assigned if your pick is taken.',
          'Character booked hua toh khaali seat milegi.',
          'पसंदीदा किरदार उपलब्ध न होने पर खाली सीट मिलेगी।',
        )
      : say('Open seats go to bots.', 'Khaali seats par bots aayenge.', 'खाली सीटों पर बॉट खेलेंगे।');
  const rows = [
    [
      say('Talk before each round', 'Pehle baat karo', 'पहले बात करें'),
      say(
        'Ask for save votes. Offer one Pakka promise per match. Break it and your ally gets proof.',
        'Vote maango. Match mein ek Pakka promise de sakte ho. Toda toh saamne wale ko proof milega.',
        'वोट माँगें। मैच में एक पक्का वादा कर सकते हैं। वादा तोड़ा तो सामने वाले को सबूत मिलेगा।',
      ),
    ],
    [
      say('Earn strength', 'Strength kamao', 'अंक कमाएँ'),
      say(
        'Top three in a challenge get 3, 2, 1 points. Finish Blackout for a +1 bonus to keep or give away.',
        'Task ke top 3 ko 3, 2, 1 points. Blackout ka +1 bonus rakho ya kisi ko do.',
        'चुनौती के पहले तीन को 3, 2, 1 अंक। ब्लैकआउट का एक बोनस अंक रखें या किसी को दें।',
      ),
    ],
    [
      say('Save one housemate', 'Kisi ek ko bachao', 'एक साथी को बचाएँ'),
      say(
        'Vote for someone else. Each save adds 1. Lowest total leaves. Better task rank wins ties. Points reset each round.',
        'Khud ko vote nahi de sakte. Har save ka +1. Sabse kam total wala bahar. Tie mein task rank chalegi. Har round points reset.',
        'खुद को वोट नहीं दे सकते। हर वोट का एक अंक। सबसे कम अंक वाला बाहर। बराबरी पर बेहतर रैंक बचेगी। हर दौर में अंक फिर शून्य से शुरू होंगे।',
      ),
    ],
    [
      say('Final two', 'Aakhri do', 'अंतिम दो'),
      say(
        'Evicted players vote for the winner. The final task winner gets one vote and wins a tie.',
        'Bahar hue players winner chunte hain. Final task jeetne par ek vote milta hai aur tie mein bhi jeet.',
        'बाहर हुए खिलाड़ी विजेता चुनते हैं। अंतिम चुनौती जीतने पर एक वोट मिलता है और बराबरी पर जीत भी।',
      ),
    ],
  ];
  sound.warm(opts.lang);
  popup(
    'notice',
    title(
      'THE LAST HOUSE   /   ' + languages[opts.lang],
      say('House rules', 'Ghar ke rules', 'घर के नियम'),
    ) +
      '<div class="briefcast">' +
      portrait(choice) +
      '<div><strong>' +
      cast[choice] +
      '</strong> &nbsp; ' +
      (mode === 'join' ? 'Room ' + esc(joinCode) : number + ' players') +
      '<br>' +
      seatsInfo +
      '</div></div>' +
      '<div class="noticegrid">' +
      rows
        .map(
          ([h, t], i) =>
            '<article><b>0' + (i + 1) + ' &nbsp; ' + h + '</b><p>' + t + '</p></article>',
        )
        .join('') +
      '</div>' +
      '<div class="warning">' +
      ic('siren') +
      say(
        'Start a fight and you’re disqualified. No jury vote.',
        'Haath uthaya toh seedhe bahar. Jury vote bhi nahi milega.',
        'हाथ उठाने पर अयोग्य घोषित होंगे। ज्यूरी वोट भी नहीं मिलेगा।',
      ) +
      '</div>' +
      actionrow(
        b('edit', 'Back', 'back'),
        b('tour', 'Explore villa', 'grid'),
        b(
          'learn',
          'Controls tutorial',
          'guide',
          !store.get('trained', false) ? 'primary' : 'glass',
        ),
        b(
          'confirm',
          mode === 'solo'
            ? 'Start match'
            : mode === 'join'
              ? 'Join room'
              : mode === 'match'
                ? 'Find match'
                : 'Create room',
          'play',
          store.get('trained', false) ? 'primary' : 'glass',
        ),
      ),
    true,
    true,
  );
}
const lessons = () => [
  [
    'WASD',
    'Walk & look',
    say(
      'Walk with WASD, hold Shift to run. Drag to look. On touch, use the stick and swipe. Try moving now.',
      'WASD se chalo, Shift se daudo. Drag karke dekho. Mobile par stick aur swipe try karo.',
      'WASD से चलें, Shift से दौड़ें। नज़र घुमाने के लिए खींचें। फ़ोन पर स्टिक और स्वाइप आज़माएँ।',
    ),
    'walk',
  ],
  [
    'V',
    'Camera',
    say(
      'Tap the camera to switch views. Space or Jump takes you over obstacles.',
      'Camera dabao aur view badlo. Space ya Jump se koodo.',
      'कैमरा दबाकर नज़रिया बदलें। कूदने के लिए Space या Jump दबाएँ।',
    ),
    'camera',
  ],
  [
    'F',
    'Sit / Stand',
    say(
      'Go near a sofa and press F or tap Sit. Press again to stand. Try the couch behind you.',
      'Sofa ke paas F ya Sit dabao. Dobara dabane se uthoge. Abhi try karo.',
      'सोफ़े के पास F या Sit दबाएँ। उठने के लिए फिर दबाएँ। अभी आज़माएँ।',
    ),
    'seat',
  ],
  [
    'E',
    'Housemates',
    say(
      'Click a name or press E to talk. Persuade a bot or offer a Pakka deal before voting.',
      'Naam par click ya E se baat karo. Bot ko manao ya Pakka deal do.',
      'नाम चुनें या E दबाएँ। वोट से पहले किसी को मनाएँ या पक्का वादा करें।',
    ),
    'people',
  ],
  [
    'T',
    'Chat & mic',
    say(
      'T opens group chat. Click a name for Private message. M opens the optional mic online.',
      'T se group chat. Naam se Private message. Online M se mic ka option aata hai.',
      'T से समूह में लिखें। नाम चुनकर निजी संदेश भेजें। ऑनलाइन M से माइक का विकल्प खोलें।',
    ),
    'group',
  ],
  [
    'E + Space',
    'Blackout',
    say(
      'When the race begins, E or Run heads to one gold seal. Repeat for all three. Jump when the red beam reaches you.',
      'Race mein E ya Run dabao. Har gold seal ke liye phir dabao. Laal beam aate hi Space se koodo.',
      'दौड़ में हर सुनहरी मुहर के लिए E या Run दबाएँ। लाल किरण आते ही Space से कूदें।',
    ),
    'jump',
  ],
  [
    '+1',
    'Vote to save',
    say(
      'Select another player, then confirm your vote. This practice vote won’t count. Esc opens the menu in a match.',
      'Dusre player ko chun ke vote confirm karo. Ye sirf practice hai. Match mein Esc se menu khulega.',
      'दूसरा खिलाड़ी चुनकर वोट पक्का करें। यह अभ्यास है। मैच में Esc से मेन्यू खोलें।',
    ),
    'demoVote',
  ],
];
async function practice(explore = false) {
  if (waiting) return;
  const stamp = ++requestID;
  waiting = true;
  await initScene();
  waiting = false;
  if (stamp !== requestID || panel !== 'notice') return;
  close();
  sound.clear();
  route = 'game';
  touring = explore;
  boardIndex=-1;
  tut = touring ? -1 : 0;
  me = choice;
  const temp = create(choice >= 6 ? 8 : choice >= 4 ? Math.max(6, number) : number, choice);
  temp.lang=opts.lang;
  begin(temp, Date.now());
  if (touring) {
    S = temp;
    document.body.classList.add('touring');
  }
  state = view(temp, choice);
  p = scene?.reset(me);
  inDiscussion = true;
  renderHUD();
  if (touring) {
    $('.helpKeys').textContent =
      'WASD   Move     ·     Drag   Look     ·     F   Sit / Stand     ·     V   Camera     ·     Esc   Exit';
    $('#hud .live').innerHTML = '<i></i> HOUSE TOUR';
    msg(
      say(
        'Explore freely. Use the map to find each room.',
        'Aaraam se ghumo. Rooms ke liye House map kholo.',
        'आराम से घूमें। कमरों के लिए नक्शा खोलें।',
      ),
    );
    return;
  }
  document.body.classList.add('training');
  lesson();
}
function lesson() {
  const list = lessons(),
    [key, h, desc, target] = list[tut];
  const i = me === 1 ? 0 : 1;
  if (tut === 2 && scene) {
    p = scene.reset(me, [0, 5.81]);
    p.yaw = 0;
    p.third = true;
  } else if (tut === 3 && scene) {
    p = scene.reset(me);
    p.third = false;
  }
  const old = $('#coach');
  old?.remove();
  const card = document.createElement('aside');
  card.id = 'coach';
  card.innerHTML =
    '<div class="eyebrow">CONTROLS &nbsp; ' +
    (tut + 1) +
    ' / ' +
    list.length +
    '</div><div class="coachhead"><kbd>' +
    key +
    '</kbd><strong>' +
    h +
    '</strong></div><p>' +
    desc +
    '</p><div id="tryit">' +
    (target === 'walk'
      ? b('tryMove', 'Walk forward', 'play')
      : target === 'demoVote'
        ? b('demoVote', cast[i] + ' · Save', 'crown')
        : b(
            target,
            h,
            target === 'seat'
              ? 'sofa'
              : target === 'group'
                ? 'chat'
                : target === 'people'
                  ? 'group'
                  : target === 'jump'
                    ? 'play'
                    : target,
          )) +
    '</div><div id="coachstatus" role="status"></div>' +
    actionrow(
      b('exitLearn', 'Skip'),
      tut ? b('backLearn', 'Back') : '',
      primary('moreLearn', tut === list.length - 1 ? 'Finish' : 'Next', 'ok'),
    );
  document.body.append(card);
  $$('.spot').forEach((e) => e.classList.remove('spot'));
  const btn = $('#hud [data-a=' + target + ']');
  if (btn) btn.classList.add('spot');
}
function endPractice() {
  document.body.classList.remove('training');
  $('#coach')?.remove();
  store.set('trained', true);
  inDiscussion = false;
  home();
  notice();
}
function demo(a) {
  const status = $('#coachstatus');
  const i = me === 1 ? 0 : 1;
  if (a === 'exitLearn' || a === 'pause') return endPractice();
  if (a === 'moreLearn') {
    if (++tut >= lessons().length) return endPractice();
    return lesson();
  }
  if (a === 'backLearn') {
    tut = Math.max(0, tut - 1);
    return lesson();
  }
  if (a === 'camera' && p) {
    p.third = !p.third;
    status.textContent = p.third ? 'Third person' : 'First person';
  }
  if (a === 'plan') {
    status.textContent =
      'Three rooms on either side, plus two rear suites. Open the grid icon during a tour.';
    return;
  }
  if (a === 'jump') jump();
  if (a === 'tryMove' && p) {
    scene.move(0, 1, 0.32, false);
    status.textContent = 'Drag to look around';
  }
  if (a === 'seat' && p) {
    const seat = p.seat >= 0 ? -1 : scene.seatHint(state);
    if (seat < 0 && p.seat < 0) {
      status.textContent = 'Move closer to the sofa';
      return;
    }
    scene.sit(seat);
    status.textContent = seat >= 0 ? 'Seated • F to stand' : 'Standing';
  }
  if (a === 'people' || a === 'talk')
    $('#tryit').innerHTML =
      b('demoChat', cast[i] + ' · Private message', 'chat') + b('demoDeal', 'Pakka', 'ok');
  if (a === 'group' || a === 'demoChat')
    status.textContent = (a === 'group' ? 'Group chat' : 'Only ' + cast[i]) + ' • Type, then Send';
  if (a === 'demoDeal') status.textContent = 'Pakka offered to ' + cast[i];
  if (a === 'demoVote')
    $('#tryit').innerHTML = primary('demoLock', 'Confirm vote • ' + cast[i], 'ok');
  if (a === 'demoLock') status.textContent = 'Practice vote saved • ' + cast[i] + ' +1';
}
function meetingIndex() {
  return state.phase === 'final' ? 2 : state.round === 1 ? 0 : 1;
}
function beginTasks() {
  inDiscussion = false;
  if (panel === 'chat' && state.phase === 'final' && person === -1) close();
  updateActions();
  if (state.task === 3 && left() > 24 && self().state === 'in' && !self().done && scene && !panel)
    intro();
  else sound.speak(-1, 1);
}
async function useSeat() {
  if (!scene || !p || panel || race?.started || self().state !== 'in' || seating) return;
  const sit = p.seat < 0,
    seat = sit ? scene.seatHint(state) : -1;
  if (sit && seat < 0) return msg(L('Move closer to the front of a sofa.', 'Sofa ke saamne aao.'));
  seating = true;
  try {
    await send(sit ? 'sit' : 'stand', { seat, x: p.x, z: p.z });
    if (sit && state && self().seat !== seat) msg('This cushion is taken. Try the next one.');
  } finally {
    seating = false;
  }
}
function floorChat() {
  return inDiscussion && state.phase === 'final';
}
function renderHUD() {
  world.hidden = !scene;
  $('#wash').hidden = false;
  screen.innerHTML =
    '<section id="hud"><div class="hleft"><div class="live"><i></i> LIVE &nbsp; / &nbsp; ' +
    (state.phase === 'final' ? 'FINALE' : 'ROUND ' + state.round) +
    '</div><div id="zone">Grand lounge</div></div><div class="topclock"><div id="objective"></div><strong class="timer"></strong></div>' +
    '<div class="hright">' +
    (touring ? '' : icon('plan', 'grid', 'House map')) +
    icon('camera', 'camera', 'Change camera (V)') +
    (touring
      ? icon('endTour', 'close', 'Exit tour')
      : icon('pause', 'pause', 'Pause / room menu')) +
    '</div>' +
    '<div class="labels">' +
    state.people
      .filter((p) => p.id !== me && p.state === 'in')
      .map(
        (p) =>
          '<button class="marker" data-a="talk" data-v="' +
          p.id +
          '" id="m' +
          p.id +
          '" hidden>' +
          ic('chat') +
          cast[p.id] +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<div class="aim"></div><div class="playerHUD">' +
    portrait(me) +
    '<div><b>' +
    cast[me] +
    '</b><small>' +
    active(state).length +
    ' left &nbsp; / &nbsp; ' +
    (online ? online.code : 'Solo') +
    '</small></div></div><div id="stick"><i></i></div>' +
    '<div id="prompt"></div><div id="actions"></div><div class="helpKeys">WASD &nbsp; Move &nbsp; · &nbsp; Drag &nbsp; Look &nbsp; · &nbsp; E &nbsp; Talk &nbsp; · &nbsp; V &nbsp; Camera &nbsp; · &nbsp; F &nbsp; Sit</div><div class="sidebuttons">' +
    icon('people', 'group', 'Housemates') +
    icon('group', 'chat', 'Group chat') +
    (online ? icon('mic', 'mic', 'Enable voice chat') : '') +
    icon('jump', 'play', 'Jump') +
    '</div></section>';
  updateActions();
}
function actionKey() {
  return [
    state.phase,
    inDiscussion,
    self().discussReady,
    self().seat,
    self().done,
    self().locked,
    self().spent,
    self().bonus,
    self().talked,
    state.gifts?.length,
    state.offers.map((o) => o.ok).join(),
    state.proof.map((o) => o.public).join(),
    panel,
  ].join('/');
}
function proofButtons() {
  return state.proof
    .filter((o) => !o.public && o.to === me && self().state !== 'dq')
    .map((o) => b('air', 'Expose ' + cast[o.from], 'siren', 'expose', o.from))
    .join('');
}
function updateActions() {
  if (!$('#actions')) return;
  oldKey = actionKey();
  let isIn = self().state === 'in',
    f = state.phase === 'final',
    offer = state.offers.find((o) => o.to === me && !o.ok);
  if (touring) {
    $('#objective').textContent = 'Free exploration';
    $('#actions').innerHTML =
      b('plan', 'House map', 'grid') + b('boardTour','3D poster tour','camera') + primary('endTour', 'Back to rules', 'back');
    return;
  }
  if (inDiscussion) {
    $('#objective').textContent = f ? 'Jury discussion' : say('Discussion', 'Discussion', 'चर्चा');
    const canReady = isIn || f || !online;
    $('#actions').innerHTML =
      b('replay', say('Hear host', 'Host suno', 'फिर सुनें'), 'audio') +
      (f
        ? primary('group', say('Talk to jury', 'Jury se baat', 'ज्यूरी से बात'), 'chat')
        : primary(
            'people',
            isIn ? say('Ask for votes', 'Vote maango', 'वोट माँगें') : 'Jury lounge',
            'group',
          )) +
      (isIn && offer && !f
        ? b('talk', cast[offer.from] + ' • Pakka?', 'chat', 'offer', offer.from)
        : '') +
      (canReady
        ? self().discussReady
          ? '<span class="score">Waiting for others</span>'
          : b('discussReady', online ? 'Ready' : 'Start task', 'ok', 'glass')
        : '');
    return;
  }
  $('#objective').textContent = isIn
    ? f
      ? 'Final challenge'
      : self().done
        ? 'Make a deal'
        : 'Win strength'
    : 'Jury lounge';
  const collectible = state.task === 3 && self().done && !self().spent && self().task >= 65;
  $('#actions').innerHTML =
    proofButtons() +
    (isIn && collectible ? primary('gift', 'Use +1', 'crown') : '') +
    (isIn &&
    self().done &&
    !self().locked &&
    !f &&
    !self().talked &&
    !collectible &&
    pickRival() >= 0
      ? b('politics', L('Private talk', 'Baat karo'), 'chat', 'glass', pickRival())
      : '') +
    (isIn
      ? (offer && !f
          ? b('talk', cast[offer.from] + ' • Pakka?', 'chat', 'offer', offer.from)
          : '') +
        (!self().done
          ? primary('task', games[state.task], 'crown')
          : '<span class="score">Task ' + self().task + '/100</span>') +
        (!f && !collectible && !self().locked
          ? b('ready', online ? 'Ready' : 'Vote now', 'ok', 'glass')
          : self().locked
            ? '<span class="score">Ready</span>'
            : '')
      : '<span class="score">Watching from jury</span>' +
        (!online ? primary('next', 'Skip ahead', 'play') : ''));
}
function publicProof() {
  const decisions = (state.gifts || [])
    .map((o) => cast[o.from] + (o.to === o.from ? ' kept +1' : ' gave +1 to ' + cast[o.to]))
    .concat(
      (state.moves || [])
        .filter((m) => !m.success && m.style === 'bluff')
        .map((m) => cast[m.to] + ' caught ' + cast[m.from] + ' bluffing'),
    );
  return (
    (decisions.length ? '<div class="newsline">' + decisions.join(' · ') + '</div>' : '') + record()
  );
}
function record() {
  return state.log.length
    ? '<div class="broadcast"><b>ON RECORD</b> ' +
        state.log
          .slice(-3)
          .map((o) => cast[o.from] + ' broke a promise to ' + cast[o.to] + ' • R' + o.round)
          .join('<br>') +
        '</div>'
    : '';
}
function renderStage() {
  world.hidden = true;
  $('#wash').hidden = true;
  let ph = state.phase,
    ui = '',
    jury = ph === 'jury',
    can = self().state === (jury ? 'out' : 'in');
  if (ph === 'vote' || jury) {
    const candidates = active(state).filter((p) => p.id !== me);
    ui =
      title(
        jury
          ? 'Grand finale   /   Jury decision'
          : 'Round ' + state.round + '   /   Confession room',
        jury ? 'Who deserves to win?' : 'Save one housemate',
      ) +
      '<p>' +
      (jury
        ? 'The challenge vote goes to <b>' + cast[state.rank[0]] + '</b>. Each juror adds one vote.'
        : 'Your vote gives another player +1 strength. The lowest total leaves.') +
      '</p>' +
      '<div class="cards voteGrid">' +
      candidates
        .map(
          (p) =>
            '<button class="pick ' +
            (voteId === p.id || state.choice === p.id ? 'sel' : '') +
            '" ' +
            (!can || self().locked ? 'disabled' : '') +
            ' data-a="voteid" data-v="' +
            p.id +
            '">' +
            portrait(p.id) +
            '<b>' +
            cast[p.id] +
            '</b><small>' +
            (jury
              ? 'FINALIST'
              : p.score + ' task pts' + (p.bonus ? '  +' + p.bonus + ' bonus' : '')) +
            '</small></button>',
        )
        .join('') +
      '</div>' +
      '<p class="muted">' +
      (!can
        ? 'Watch while the votes come in.'
        : self().locked
          ? 'Vote locked. Waiting for the house.'
          : jury
            ? 'Your vote is final.'
            : 'Your task rank #' +
              (state.rank.indexOf(me) + 1) +
              '  ·  ' +
              (self().score + (self().bonus || 0)) +
              ' strength. ' +
              state.offers
                .filter((o) => o.from === me && o.ok)
                .map((o) => 'You promised ' + cast[o.to] + '.')
                .join('')) +
      '</p>' +
      publicProof() +
      actionrow(
        proofButtons(),
        can && !self().locked
          ? primary('vote', voteId === -1 ? 'Choose a player' : 'Confirm ' + cast[voteId], 'ok')
          : !online
            ? primary('next', 'Show votes', 'play')
            : '',
      );
  } else if (ph === 'reveal') {
    let id = state.evicted,
      dq = state.people[id].state === 'dq';
    ui =
      '<div class="feature">' +
      portrait(id) +
      title(
        dq ? 'House rule • Disqualified' : 'Eviction   /   Round ' + state.round,
        cast[id] + (dq ? ' crossed the line' : ' leaves the house'),
      ) +
      '</div>' +
      (dq
        ? '<p>Physical aggression ends your run. No jury vote. Everyone else stays.</p>'
        : '<div class="table"><div><b>Housemate</b><b>Task +</b><b>Saves</b><b>Total</b></div>' +
          state.last
            .map((id) => {
              let p = state.people[id];
              return (
                '<div class="' +
                (p.state === 'out' ? 'lost' : '') +
                '"><span>' +
                cast[id] +
                (id === me ? ' • You' : '') +
                '</span><span>' +
                p.score +
                (p.bonus ? ' + ' + p.bonus : '') +
                '</span><span>' +
                p.save +
                '</span><b>' +
                p.total +
                '</b></div>'
              );
            })
            .join('') +
          '</div><p class="muted">Ties go to the higher task rank. Evicted players join the jury.</p>') +
      publicProof() +
      actionrow(
        proofButtons(),
        dq && id === me
          ? primary('home', 'Exit house')
          : !online
            ? primary('next', active(state).length === 2 ? 'Go to finale' : 'Next round', 'play')
            : '',
      );
  } else if (ph === 'end') {
    let w = state.winner;
    ui =
      '<div class="feature">' +
      portrait(w) +
      title('The Last House   /   Winner', w === me ? 'You won!' : cast[w] + ' wins') +
      '</div>' +
      '<div class="result">' +
      state.rank
        .map(
          (i) =>
            '<b>' +
            cast[i] +
            ' <strong>' +
            state.jury.filter((o) => o.to === i).length +
            '</strong></b>',
        )
        .join('') +
      '</div>' +
      '<div class="jury">' +
      state.jury
        .map(
          (o) =>
            '<div><span>' +
            (o.by === -1 ? 'Final challenge' : cast[o.by]) +
            '</span> <b>' +
            (o.to < 0 ? 'Abstained' : cast[o.to]) +
            '</b></div>',
        )
        .join('') +
      '</div>' +
      '<p class="muted">The challenge breaks any tie. ' +
      state.proof.filter((o) => o.to === me).length +
      ' broken promises to you.</p>' +
      publicProof() +
      actionrow(b('home', 'Main menu'), primary('again', 'Play again', 'play'));
  }
  screen.innerHTML =
    '<section class="back stage"><div class="modal wide">' +
    (ph !== 'end' ? '<strong class="timer"></strong>' : '') +
    ui +
    '</div><div class="stageTools">' +
    (ph !== 'end' && online
      ? icon('group', 'chat', 'Chat') + icon('mic', 'mic', 'Voice chat')
      : '') +
    icon('pause', 'gear', 'Menu') +
    '</div></section>';
}

function floorPlan() {
  const active =
    Math.abs(p?.x ?? 0) < 6.62 && p?.z > 5 && p?.z < 8.23 ? 'South sofa' : locationName(p?.x || 0, p?.z || 0);
  const tile = (n) =>
    '<div class="' +
    (active === n ? 'here' : '') +
    '">' +
    n +
    (active === n ? '<small>YOU</small>' : '') +
    '</div>';
  popup(
    'plan',
    title('Villa   /   Ground floor', 'House map') +
      '<div class="floorplan">' +
      [
        'Moon suite',
        'Crown stage',
        'Kitchen',
        'Confession room',
        'Grand lounge',
        'Dining room',
        'Library',
        'South sofa',
        'Pool terrace',
        'Garden conservatory',
        'Rear passage',
        'Strategy suite',
      ]
        .map(tile)
        .join('') +
      '</div>' +
      '<p>' +
      L(
        'Face the crown screen. Walk through any of the eight lit doorways. Near a sofa, tap Sit or press F.',
        'Crown screen ki taraf dekho. Dono side teen darwaaze hain. Sofa ke saamne F ya Sit dabao.',
      ) +
      '</p>' +
      actionrow(primary('close', 'Back to house', 'back')),
  );
}
function pause() {
  popup(
    'pause',
    title(online ? 'Live • ' + online.code : 'Episode paused', 'House menu') +
      '<p>' +
      (online
        ? 'The clock is running. Room code ' + online.code + '.'
        : 'Resume when you are ready.') +
      '</p>' +
      '<div class="options">' +
      primary('close', 'Resume', 'play') +
      b('settings', 'Settings', 'gear') +
      b('guide', 'How to play', 'guide') +
      b('credits', 'Developer', 'crown') +
      b('full', 'Fullscreen', 'full') +
      b('home', 'Leave house', 'back') +
      '</div>',
  );
}
function people() {
  popup(
    'players',
    title('Cast list', 'Housemates') +
      '<div class="roster">' +
      state.people
        .map(
          (q) =>
            '<button data-a="talk" data-v="' +
            q.id +
            '" ' +
            (q.id === me || q.state !== self().state || q.state === 'dq' ? 'disabled' : '') +
            '>' +
            portrait(q.id) +
            '<strong>' +
            cast[q.id] +
            '</strong><small>' +
            (q.id === me
              ? 'You'
              : q.state === 'dq'
                ? 'Disqualified'
                : q.state === 'out'
                  ? 'Jury'
                  : q.human
                    ? 'Player'
                    : 'Bot') +
            '</small>' +
            ic('chat') +
            '</button>',
        )
        .join('') +
      '</div>' +
      actionrow(b('group', 'Group chat', 'chat')),
  );
}
function convo(j, talk = true) {
  let q = state.people[j];
  if (!q || j === me || q.state !== self().state || q.state === 'dq')
    return msg('Only players on your side can chat.');
  person = focus = j; if(p){p.talkYaw=0;p.talkPitch=0;}
  const from = state.offers.find((o) => o.from === j && o.to === me),
    to = state.offers.find((o) => o.from === me && o.to === j);
  const deal = self().state === 'in' && state.phase === 'play' && !self().locked,
    off = blocked.has(j);
  popup(
    'convo',
    title(q.human ? 'Player' : 'House bot', cast[j]) +
      (deal
        ? '<p>' +
          (from ? (from.ok ? 'They promised to save you.' : 'They’re offering to save you.') : '') +
          ' ' +
          (to
            ? to.ok
              ? 'You promised to save them.'
              : 'Waiting for their answer.'
            : !self().used
              ? 'You can promise to save one person this episode.'
              : 'Your promise has been used.') +
          '</p>'
        : '') +
      '<div class="options">' +
      (deal && !q.human && !self().talked
        ? b('politics', L('Persuade', 'Manao'), 'chat', 'offer', j)
        : '') +
      (!q.human ? mood(j) : '') +
      (!off ? primary('chat', 'Private message', 'chat', j) : '') +
      (deal && from && !from.ok ? b('accept', 'Accept Pakka', 'ok', 'offer', j) : '') +
      (deal && !self().used ? b('promise', 'Promise to save', 'crown', '', j) : '') +
      (deal ? b('fight', 'Start a fight', 'siren', 'danger', j) : '') +
      (online && q.human && !off ? b('block', 'Mute this player', 'mute', '', j) : '') +
      b('people', 'All housemates', 'group') +
      '</div>',
  );
  if (talk && !q.human && !off) {
    if(S&&!online&&!touring&&tut<0) sound.say(j,localReply(S,j,me,'hello'),opts.lang,'warm');
    else sound.speak(j, from?.ok || to?.ok ? 1 : 0);
  }
}
function chat(j) {
  person = j;
  focus = -1;
  let q = state.people[j];
  popup(
    'chat',
    title(
      j === -1
        ? floorChat()
          ? 'Visible to finalists and jury'
          : 'Everyone on your side'
        : q.human
          ? 'Private message'
          : (!online&&localAI.status==='ready'?'Private • On-device AI enabled':'Private • Standard strategy AI'),
      j === -1
        ? floorChat()
          ? 'Final discussion'
          : self().state === 'in'
            ? 'House chat'
            : 'Jury chat'
        : cast[j],
    ) +
      (j === -1 && floorChat()
        ? '<p>' +
          L(
            'Finalists, ask for their vote. Your first appeal also reaches the bot jurors.',
            'Finalists, vote maango. Pehli appeal bot jurors bhi sunenge.',
          ) +
          '</p>'
        : '') +
      '<div id="messages" aria-live="polite"></div><form id="chatForm"><input id="message" autocomplete="off" maxlength="150" placeholder="Type a message…" required>' +
      primary('send', 'Send') +
      '</form>' +
      '<p class="muted">Avoid sharing personal details. Messages are stored with the room. ' +
      (online ? 'Old rooms are cleared on new room creation after two hours of inactivity.' : '') +
      '</p>' +
      actionrow(b('people', 'Housemates', 'group'), b('close', 'Back')),
  );
  fillChat();
  $('#message').focus();
}
function fillChat() {
  const el = $('#messages');
  if (!el) return;
  const rows = state.msgs.filter(
    (m) =>
      !blocked.has(m.i) &&
      (person === -1
        ? m.j === -1 && m.side === (floorChat() ? 'floor' : self().state)
        : m.j !== -1 && (m.i === person || m.j === person)),
  );
  const thinking=pendingAI&&pendingAI.match===S&&pendingAI.id===person;
  const signature=(rows.at(-1)?.time||0)+':'+Boolean(thinking);
  const submit=$('#chatForm button');if(submit)submit.disabled=Boolean(thinking);
  if (el.dataset.last === signature) return;
  el.dataset.last = signature;
  const auto = el.scrollHeight - el.scrollTop < el.clientHeight + 46;
  const bot = eng()
    ? ['I’ll see how this task goes.', 'My vote is still open.', 'We’ll talk after the challenge.']
    : [
        'Pehle task dekhte hain.',
        'Vote abhi decide nahi kiya.',
        'Challenge ke baad baat karte hain.',
      ];
  bot.push(
    ...(eng()
      ? [
          'Make it official with Pakka.',
          'You’ve backed me before. I’m listening.',
          'You had your chance.',
          'Give me a reason to save you.',
          'Show it on the big screen, then.',
        ]
      : [
          'Toh Pakka bhejo na.',
          'Tumne meri help ki thi. Bolo.',
          'Pehle bhi suna hai ye.',
          'Kyun bachaoon? Ek wajah do.',
          'Proof hai toh TV par dikhao.',
        ]),
  );
  el.innerHTML =
    rows
      .map(
        (m) =>
          '<p class="' +
          (m.i === me ? 'mine' : '') +
          '"><strong>' +
          cast[m.i] +
          '</strong>' +
          esc(m.msg || bot[m.bot]) + (m.source==='device'?'<small class="ai-source">On-device AI</small>':'') +
          '</p>',
      )
      .join('') || '<p class="muted">No messages yet.</p>';
  if(thinking)el.insertAdjacentHTML('beforeend','<p class="muted" role="status">'+cast[person]+' is thinking…</p>');
  if (auto) el.scrollTop = el.scrollHeight;
}
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'chatForm' || !state) return;
  e.preventDefault();
  let input = $('#message'),
    text = input.value.trim();
  if (!text || (pendingAI&&pendingAI.match===S&&pendingAI.id===person)) return;
  send('msg', { text, target: person, floor: person === -1 && floorChat() });
  input.value = '';
  input.focus();
});
function fight(j) {
  person = focus = j; if(p){p.talkYaw=0;p.talkPitch=0;}
  popup(
    'fight',
    title('House rule', 'Fight ' + cast[j] + '?') +
      '<p>Starting a fight gets you disqualified immediately. You will lose your jury vote. Hold for two seconds to confirm.</p>' +
      actionrow(primary('close', 'Walk away'), b('hold', 'Hold to fight', 'siren', 'danger', j)),
  );
}
function cancelFight() {
  clearTimeout(fightTimer);
  $('[data-a=hold]')?.classList.remove('holding');
}
function newTask() {
  let seed = state.level,
    random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  let seq = Array.from({ length: state.task === 0 ? 6 : 8 }, () =>
    Math.floor(random() * (state.task === 0 ? 4 : 16)),
  );
  return {
    seq,
    step: 0,
    value: 0,
    complete: false,
    start: performance.now(),
    x: 0,
    showing: state.task === 0,
  };
}
function openTask() {
  if (self().done || self().state !== 'in') return;
  if (!task) task = newTask();
  if (task.complete) {
    send('task', { value: task.result });
    return;
  }
  let k = state.task;
  task.flash = undefined;
  popup(
    'task',
    title(
      (state.phase === 'final' ? 'Final challenge' : 'Strength task') +
        ' • <span class="timer"></span>',
      games[k],
    ) +
      '<p id="rule">' +
      [
        'Watch the six flashes, then repeat them in order.',
        'Stop the needle in the gold band. Four chances. Tap Lock or press Space.',
        'Tap the crown eight times as it moves. Wrong taps cost points. Be quick.',
      ][k] +
      '</p><div id="challenge"></div><div id="progress"></div>',
  );
  drawTask();
}
function drawTask() {
  const el = $('#challenge');
  if (!el) return;
  const k = state.task;
  if (k === 0) {
    el.innerHTML =
      '<div class="pads">' +
      [0, 1, 2, 3].map((i) => b('pad', i + 1, '', 'pad p' + i, i)).join('') +
      '</div>';
  } else if (k === 1)
    el.innerHTML =
      '<div class="track"><span></span><i id="needle"></i></div>' + primary('lock', 'Lock', 'ok');
  else
    el.innerHTML =
      '<div class="targets">' +
      Array.from({ length: 16 }, (_, i) =>
        b(
          'pad',
          '',
          i === task.seq[task.step] ? 'crown' : ['siren', 'gear', 'camera', 'group'][i % 4],
          '',
          i,
        ),
      ).join('') +
      '</div>';
  progress();
}
function progress() {
  const el = $('#progress');
  if (!el) return;
  el.textContent = task.showing
    ? 'Memorize…'
    : task.step +
      ' / ' +
      [6, 4, 8][state.task] +
      '    •    ' +
      Math.max(0, Math.round(task.value)) +
      ' pts';
}
function animateTask(t) {
  const age = t - task.start;
  if (state.task === 0) {
    let step = Math.floor((age - 400) / 700);
    if (step >= task.seq.length && task.showing) {
      task.showing = false;
      $('#rule').textContent = 'Now repeat the sequence. Tap the tiles or use 1–4.';
      progress();
    }
    if (task.flash !== step * 2 + Number((age - 400) % 700 > 480)) {
      task.flash = step * 2 + Number((age - 400) % 700 > 480);
      $$('.pad').forEach((el, i) =>
        el.classList.toggle('flash', task.seq[step] === i && (age - 400) % 700 < 480),
      );
    }
  } else if (state.task === 1) {
    task.x = 0.5 + 0.48 * Math.sin(age * 0.0038 + task.step * 0.71);
    $('#needle').style.left = task.x * 100 + '%';
  }
}
function press(n) {
  if (!task || task.complete || task.showing || panel !== 'task') return;
  let k = state.task,
    ok = task.seq[task.step] === n;
  if (k === 1) {
    let score = Math.min(25, Math.round(29 - 60 * Math.abs(0.5 - task.x)));
    task.value += score;
    ok = score >= 20;
  } else if (k === 0) {
    if (ok) task.value += 100 / 6;
    let pad = $('.p' + n);
    pad.classList.add(ok ? 'good' : 'bad');
    setTimeout(() => pad.classList.remove('good', 'bad'), 180);
  } else if (!ok) {
    task.value -= 6;
    progress();
    sound.fx(-1);
    return;
  } else task.value += 12.5;
  sound.fx(ok ? 1 : -1);
  task.step++;
  if (task.step === [6, 4, 8][k]) {
    task.complete = true;
    task.result = Math.max(
      0,
      Math.min(
        100,
        Math.round(
          task.value - (k === 2 ? Math.max(0, performance.now() - task.start - 7500) * 0.002 : 0),
        ),
      ),
    );
    close();
    msg('Challenge • ' + task.result + '/100');
    send('task', { value: task.result });
  } else if (k === 2) drawTask();
  else progress();
}

function camera() {
  if (!p) return;
  p.third = !p.third;
  msg(p.third ? 'Third person' : 'First person');
}
function jump() {
  if (p && p.jt <= 0 && p.seat < 0) p.jt = 0.69;
}
function ready() {
  if (!self().done)
    popup(
      'warn',
      title('Skip challenge', 'Leave with zero?') +
        '<p>Skipping the task costs your chance at strength points this round.</p>' +
        actionrow(b('skipTask', 'Skip task'), primary('task', 'Try task', 'crown')),
    );
  else send('ready');
}
function voice() {
  if (rtc.on) {
    rtc.toggle(state);
    msg('Mic off');
    return;
  }
  popup(
    'mic',
    title('Optional voice chat', 'Open your mic?') +
      '<p>Nearby players on your side who enable voice can hear you. This uses direct peer connections and may reveal your IP address to them. Only enable it with people you trust. You can turn it off with the mic button.</p>' +
      actionrow(b('close', 'Keep off'), primary('enableMic', 'Enable mic', 'mic')),
  );
}
function updateSettings(e) {
  const el = e.target,
    k = el.dataset.opt;
  if (!k) return;
  opts[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
  document.body.classList.toggle('still', opts.motion);
  save();
}
document.addEventListener('input', updateSettings);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !panel) return;
  let list = $$('#layer button:enabled,#layer a,#layer input,#layer select');
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  if (i < 0 || (i === list.length - 1 && !e.shiftKey) || (i === 0 && e.shiftKey)) {
    e.preventDefault();
    list[e.shiftKey ? list.length - 1 : 0].focus();
  }
});
document.addEventListener('click', async (e) => {
  let btn = e.target.closest('button[data-a]');
  if (!btn || btn.disabled) return;
  let a = btn.dataset.a,
    v = btn.dataset.v,
    i = +v;
  if (tut >= 0) return demo(a);
  if (a === 'full') {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      msg('Fullscreen unavailable in this browser.');
    }
    return;
  }
  if (a === 'close' || a === 'done') {
    close();
    if (route === 'home') home();
    return;
  }
  if (a === 'settings') return settings();
  if(a==='aiMenu')return aiMenu();
  if(a==='aiEnable'){localAI.enable();return;}
  if(a==='aiDisable'){localAI.stop();return;}
  if (a === 'credits') return credits();
  if (a === 'guide') return guide();
  if (a === 'sound') {
    opts.mute = !opts.mute;
    save();
    btn.innerHTML = ic(opts.mute ? 'mute' : 'audio');
    if (!opts.mute) sound.start();
    return;
  }
  if (a === 'preview') {
    sound.clear();
    return sound.speak(-1, 0);
  }
  if (a === 'home') return leave();
  if (a === 'friendMenu') return friendMenu();
  if (['solo', 'friends', 'match', 'join'].includes(a)) return setup(a);
  if (a === 'size') {
    number = i;
    choice = choice >= i ? 0 : choice;
    choose();
    return;
  }
  if (a === 'choose' || a === 'lang') {
    if (a === 'choose') choice = i;
    else {
      opts.lang = v;
      save();
    }
    $$('[data-a=' + a + ']').forEach((el) => el.classList.toggle('sel', btn === el));
    return;
  }
  if (a === 'enter') {
    joinCode = ($('#roomkey')?.value || joinCode || '').trim().toUpperCase();
    if (mode === 'join' && !/^[A-Z0-9]{6}$/.test(joinCode))
      return msg('Enter your six-character room code.');
    sound.start();
    return notice();
  }
  if (a === 'edit') {
    if (waiting) return;
    return choose();
  }
  if (a === 'learn' || a === 'tour') return practice(a === 'tour');
  if (a === 'endTour') {
    home();
    return notice();
  }
  if (a === 'confirm') return enter();
  if (a === 'resumeRoom') return resumeRoom();
  if (!state) return;
  if (a === 'copyCode') {
    try { await navigator.clipboard.writeText(online.code); msg('Room code copied'); } catch { msg('Room code • ' + online.code); }
    return;
  }
  if (a === 'copy') {
    try {
      await navigator.clipboard.writeText(location.origin + '/?room=' + online.code);
      msg('Invite link copied');
    } catch {
      msg('Share the code • ' + online.code);
    }
    return;
  }
  if (a === 'again') {
    const again = mode === 'join' ? 'friends' : mode;
    leave();
    setup(again);
    return;
  }
  if (a === 'discussReady') return send('discussReady');
  if (a === 'replay') return sound.meeting(meetingIndex());
  if (a === 'seat') return useSeat();
  if (a === 'plan') return floorPlan();
  if(a==='boardTour'&&touring&&scene){boardIndex=(boardIndex+1)%billboards.length;if(scene.inspectBoard(boardIndex))msg(billboards[boardIndex].name+' • Poster '+(boardIndex+1)+' / '+billboards.length+' • Tap again for next');return;}
  if (a === 'camera') return camera();
  if (a === 'jump') return jump();
  if (a === 'pause') return touring ? floorPlan() : pause();
  if (touring && ['talk', 'people', 'group', 'chat'].includes(a)) return;
  if (a === 'people') return people();
  if (a === 'talk') return convo(i);
  if (a === 'group' || a === 'chat') return chat(a === 'group' ? -1 : i);
  if (a === 'mic') return voice();
  if (a === 'enableMic') {
    close();
    return rtc.toggle(state);
  }
  if (a === 'block') {
    blocked.add(i);
    rtc.block(i);
    close();
    msg(cast[i] + ' muted for this episode');
    return;
  }
  if (a === 'lights') return startStunt();
  if (a === 'runTo') {
    if (race) race.run = true;
    return;
  }
  if (a === 'leap') return jump();
  if (a === 'politics') return politics(i);
  if (a === 'pitch') return pitch(v);
  if (a === 'award') return award(i);
  if (a === 'gift') return sealChoice();
  if (a === 'skipCut') return revealNow();
  if (a === 'task') {
    if (state.task === 3 && !self().done) {
      if (!scene) return msg('Loading the villa…');
      return intro();
    }
    close();
    return openTask();
  }
  if (a === 'pad' || a === 'lock') return press(i);
  if (a === 'ready') return ready();
  if (a === 'skipTask') {
    close();
    return send('ready');
  }
  if (a === 'voteid') {
    voteId = i;
    return renderStage();
  }
  if (a === 'vote') {
    if (voteId < 0) return msg('Choose a housemate first.');
    return send('cast', { target: voteId });
  }
  if (a === 'next' || a === 'start') return send(a);
  if (a === 'fight') return fight(i);
  if (a === 'promise' || a === 'accept') {
    await send(a, { target: i });
    if (!state || panel !== 'convo') return;
    convo(i, false);
    if (!state.people[i].human) sound.speak(i, 1);
    msg(a === 'accept' ? 'Promise accepted' : 'Pakka offered to ' + cast[i]);
    return;
  }
  if (a === 'air') {
    send('air', { target: i });
    sound.speak(me, 2);
  }
});
let stick = null,
  look = null,
  ax = 0,
  ay = 0,
  nearest = -1;
function resetInput() {
  ax = ay = 0;
  stick = look = null;
  const nub = $('#stick i');
  if (nub) nub.style.transform = '';
}
function steer(e) {
  const box = $('#stick')?.getBoundingClientRect();
  if (!box) return;
  const x = e.clientX - box.x - box.width / 2,
    y = e.clientY - box.y - box.height / 2,
    d = Math.max(32, Math.hypot(x, y));
  ax = x / d;
  ay = -y / d;
  $('#stick i').style.transform = 'translate(' + ax * 32 + 'px,' + -ay * 32 + 'px)';
}
document.addEventListener('pointerdown', (e) => {
  let hold = e.target.closest('[data-a=hold]');
  if (hold && panel === 'fight') {
    cancelFight();
    hold.classList.add('holding');
    fightTimer = setTimeout(() => {
      const j = person;
      if (panel !== 'fight') return;
      close();
      send('fight', { target: j });
    }, 2000);
    return;
  }
  if ((panel && focus<0) || !p || route !== 'game' || world.hidden) return;
  if (e.target.closest('#stick')) {
    stick = e.pointerId;
    steer(e);
  } else if (e.target === world) {
    look = { x: e.clientX, y: e.clientY, id: e.pointerId, travel: 0 };
  } else return;
  e.target.setPointerCapture?.(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (stick === e.pointerId) steer(e);
  if (look?.id !== e.pointerId || !p) return;
  let k = opts.sens * (e.pointerType === 'touch' ? 0.006 : 0.004);
  look.travel += Math.hypot(e.clientX - look.x, e.clientY - look.y);
  if(panel&&focus>=0){
    p.talkYaw=(p.talkYaw||0)-(e.clientX-look.x)*k;
    p.talkPitch=Math.max(-1,Math.min(1,(p.talkPitch||0)-(e.clientY-look.y)*k));
  }else{
    p.yaw -= (e.clientX - look.x) * k;
    p.pitch = Math.max(-1.1, Math.min(0.85, p.pitch - (e.clientY - look.y) * k));
  }
  look.x = e.clientX;
  look.y = e.clientY;
});
for (let k of ['pointerup', 'pointercancel'])
  document.addEventListener(k, (e) => {
    if (stick === e.pointerId) {
      stick = null;
      ax = ay = 0;
      if ($('#stick i')) $('#stick i').style.transform = '';
    }
    if (look?.id === e.pointerId) {
      if (
        k === 'pointerup' &&
        look.travel < 7 &&
        !panel &&
        !race?.started &&
        scene &&
        !world.hidden
      ) {
        const j = scene.pickActor(e.clientX, e.clientY);
        if (tut >= 0) {
          if (j !== -1) demo('talk');
        } else if (j !== -1 && !touring) convo(j);
        else if (p.z > 5 && Math.cos(p.yaw) < -0.5) credits();
      }
      look = null;
    }
    cancelFight();
  });
window.addEventListener('blur', () => {
  resetInput();
  keys.clear();
  cancelFight();
});
window.addEventListener('resize', () => scene?.resize());
const down = (k) => Number(keys.has(k));
document.addEventListener('keydown', (e) => {
  if ($('#cut')) {
    if (e.key === 'Escape') revealNow();
    return;
  }
  if (tut >= 0 && e.key === 'Escape') {
    endPractice();
    return;
  }
  if (e.key === 'Escape' && !e.repeat) {
    if (tut >= 0 || (race && !race.started && panel === 'convo')) return;
    if (panel) {
      close();
      if (route === 'home') home();
    } else if (route === 'game') {
      if (touring) {
        home();
        notice();
      } else pause();
    }
    return;
  }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (panel === 'task') {
    if (e.code === 'Space' && state.task === 1) {
      e.preventDefault();
      if (!e.repeat) press(-1);
    } else if (state.task === 0 && /^[1-4]$/.test(e.key) && !e.repeat) press(+e.key - 1);
    return;
  }
  if (panel || route !== 'game' || world.hidden || !p) return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (tut >= 0) {
    const a = { KeyF: 'seat', KeyE: 'people', KeyV: 'camera', Space: 'jump', KeyT: 'group' }[
      e.code
    ];
    if (a) demo(a);
    return;
  }
  if (e.code === 'KeyF' && !race?.started) return useSeat();
  if (touring && ['KeyE', 'KeyT'].includes(e.code)) return floorPlan();
  if (race?.started && e.code === 'KeyE') {
    race.run = true;
    return;
  }
  if (e.code === 'KeyV') camera();
  if (e.code === 'KeyT' && !race?.started) chat(-1);
  if (e.code === 'Space') jump();
  if (e.code === 'KeyE') {
    if (nearest !== -1) convo(nearest);
    else people();
  }
  if (e.code === 'KeyM' && online) voice();
});
document.addEventListener('keyup', (e) => keys.delete(e.code));
let lastFrame = 0,
  lastDraw = 0,
  lastTick = 0;

// Live stunt and private confession, driven by the same clock as the episode.
let race = null,
  dramatic = 0,
  stuntCue = 0;
function freshRound() {
  $('#stunt')?.remove();
  race = null;
  document.body.classList.remove('blackout', 'shocked');
  clearTimeout(stuntCue);
  clearTimeout(dramatic);
  document.querySelector('#cut')?.remove();
  if (!panel) screen.inert = false;
}
function pickRival() {
  let choices = active(state).filter((q) => q.id !== me && !q.human);
  return choices.length ? choices[(state.level + me) % choices.length].id : -1;
}
function intro() {
  if (state.task !== 3 || self().state !== 'in' || self().done || !scene) return;
  const j = pickRival(),
    seed = state.level,
    dr = seed % 2 ? 1 : -1;
  const way = [
    [0, 0.82],
    [4.15 * dr, -1.47],
    [-4.23 * dr, seed % 3 === 0 ? -1.21 : 1.45],
  ];
  const at = state.people[j]?.pos || [0, 2.8];
  race = {
    seq: state.seq,
    guided: !store.get('raced', false),
    path: way,
    j,
    at: [...at],
    index: 0,
    elapsed: 0,
    started: false,
    run: false,
    rivalTime: j >= 0 ? rivalTime(state.level, j) : 22,
    penalty: 0,
    time: 22,
  };
  const urgent = L('Three gold seals. One bonus point.', 'Teen gold seals. Ek bonus point.');
  if (j >= 0) focus = j;
  popup(
    'convo',
    title('0' + state.round + '    /    ' + L('Secret mission', 'Secret mission'), 'Blackout') +
      '<div class="introfoe">' +
      (j >= 0
        ? portrait(j) +
          '<div><strong>' +
          cast[j] +
          '</strong><small>' +
          L('Time to beat', 'Isse tez bhaago') +
          ' • ' +
          race.rivalTime.toFixed(1) +
          's' +
          '</small></div>'
        : ic('crown')) +
      '<b>22s</b></div>' +
      '<p><b>' +
      urgent +
      '</b> ' +
      L(
        'Run through all three before the clock hits zero. Jump over the red sweep.',
        'Time khatam hone se pehle teeno uthao. Laal beam ke upar se koodo.',
      ) +
      '</p>' +
      '<div class="hotkeys"><b>E</b> Auto &nbsp; <b>WASD</b> Move &nbsp; <b>Space</b> Jump</div>' +
      '<p class="muted">' +
      L(
        'E or the gold arrow takes you to one seal at a time. Finish fast for a higher rank. Give up your bonus to win an ally.',
        'Har seal ke liye E ya gold arrow dabao. Jaldi karoge toh rank badhegi. Bonus rakhna hai ya kisi ko saath lena hai, tum socho.',
      ) +
      '</p>' +
      actionrow('', primary('lights', 'Start race', 'play')),
    false,
    true,
  );
  if (j >= 0) sound.speak(j, 6);
}
function startStunt() {
  if (!race || race.started || !scene) return;
  if (!p) p = scene.reset(me, online ? self().pos : undefined);
  close();
  if (p.seat >= 0) {
    scene.sit(-1);
    send('stand');
  }
  race.started = true;
  store.set('raced', true);
  p.third = true;
  p.x = 0;
  p.z = 5.24;
  p.vx = p.vz = 0;
  p.pitch = 0.012;
  p.yaw = Math.atan2(p.x, p.z - 0.82);
  document.body.classList.add('blackout');
  let el = document.createElement('section');
  el.id = 'stunt';
  el.innerHTML =
    '<div id="racetitle"><b>BLACKOUT</b><span id="seconds"></span><div id="meters"></div><small id="versus"></small></div>' +
    '<button id="goArrow" data-a="runTo"><svg viewBox="0 0 32 32"><path d="M16 1 L28 29 16 23 4 29Z"/></svg><strong>Run</strong><small></small></button><div id="hurdle"></div><button data-a="leap" class="jumpkey">↑ &nbsp; JUMP</button>';
  $('#hud').append(el);
  sound.hit('off');
  sound.speak(-1, 8);
  const rider = race;
  stuntCue = setTimeout(() => {
    if (race === rider && race.started) sound.speak(-1, 9);
  }, 3560);
}
function moveStunt(dt) {
  if (!race?.started || !p || !scene) return;
  const r = race;
  if (panel) return;
  const elapsed = (performance.now() - (r.last || performance.now())) / 1000;
  r.elapsed += online ? elapsed : Math.min(0.33, elapsed);
  r.last = performance.now();
  let t = r.elapsed,
    rem = r.time - t,
    point = r.path[r.index],
    j = r.j;
  const playOnline = online && left() <= 1;
  if (!point || rem <= 0 || playOnline) {
    finishRace(false);
    return;
  }
  let dx = point[0] - p.x,
    dz = point[1] - p.z,
    dist = Math.hypot(dx, dz);
  const desired = Math.atan2(-dx, -dz);
  const diff = Math.atan2(Math.sin(desired - p.yaw), Math.cos(desired - p.yaw));
  const arrow = $('#goArrow');
  arrow.querySelector('svg').style.transform = 'rotate(' + -diff + 'rad)';
  arrow.querySelector('small').textContent = dist.toFixed(1) + ' m';
  arrow.querySelector('strong').textContent = r.run ? L('Running', 'Daudo') : L('Run', 'Daudo');
  if (r.run) {
    if (
      ax ||
      ay ||
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'].some((k) => keys.has(k))
    )
      r.run = false;
    else {
      p.yaw += diff * (1 - Math.exp(-13 * dt));
      p.pitch += (0 - p.pitch) * 0.19;
      if (Math.abs(diff) < 0.45) scene.move(0, 1, Math.min(dt, dist / 2.61), false);
      else {
        p.moving = false;
        p.vx = p.vz = 0;
      }
    }
  }
  const times = [0, 0.24 * r.rivalTime, 0.53 * r.rivalTime, r.rivalTime],
    reached = t >= times[3] ? 3 : t >= times[2] ? 2 : t >= times[1] ? 1 : 0;
  const u = Math.min(2, reached),
    a = [r.at, ...r.path][u],
    g = r.path[u];
  const part = Math.min(1, Math.max(0, (t - times[u] - 0.44) / (times[u + 1] - times[u] - 0.44)));
  r.opponent = [
    a[0] + (g[0] - a[0]) * part + 0.59 * Math.sin(Math.PI * part),
    a[1] + (g[1] - a[1]) * part + 0.27,
  ];
  if (reached === 3 && j >= 0 && !r.beaten) {
    r.beaten = t;
    sound.fx(-1);
  }
  if (t > 12 && !r.warned) {
    r.warned = true;
    sound.speak(-1, 10);
  }
  const beamTime = t % 6.2;
  r.beam = beamTime > 3.12 && beamTime < 5.75;
  r.beamZ = 5.63 - (beamTime - 3.12) * 3.7;
  let hint = $('#hurdle');
  const gap = r.beamZ - p.z,
    warning = r.beam && gap >= -0.2 && gap < 1.85;
  hint.classList.toggle('alarm', warning);
  if (
    r.beam &&
    Math.abs(p.x) < 6.5 &&
    r.gap > 0 &&
    gap <= 0 &&
    p.jump < 0.16 &&
    p.jt < 0.62 &&
    r.lastHit !== Math.floor(t / 6.2)
  ) {
    r.lastHit = Math.floor(t / 6.2);
    r.penalty += 7;
    r.hitTime = t;
    sound.fx(-1);
    document.body.classList.add('shocked');
    setTimeout(() => document.body.classList.remove('shocked'), 460);
  }
  r.gap = r.beam ? gap : 6;
  if (Math.hypot(point[0] - p.x, point[1] - p.z) < 0.83) {
    r.index++;
    r.run = false;
    sound.hit('coin');
    sound.fx(1);
    r.flash = t;
    if (r.index === 3) {
      finishRace(true);
      return;
    }
  }
  hint.textContent =
    t - r.hitTime < 1.25
      ? '−7  •  HIT'
      : warning
        ? '↑  JUMP NOW'
        : t - r.beaten < 1.7
          ? cast[j] + L(' finished! Keep going.', ' ne race khatam kar li! Bhaago.')
          : t - r.flash < 0.8
            ? 'SEAL ' + r.index + '  /  3'
            : r.run
              ? L('Watch the floor • Space to jump', 'Floor dekho • Space se koodo')
              : r.guided
                ? [
                    L('Press E or tap Run to reach seal 1', 'E ya Daudo dabao • Pehli seal lo'),
                    L('Press E again • Jump over red', 'Phir E dabao • Red pe koodo'),
                    L('Last one • E or sprint with Shift', 'Aakhri seal • E ya Shift se bhaago'),
                  ][r.index]
                : L('E • Run to the seal', 'E • Seal tak bhaago');
  $('#seconds').textContent = rem.toFixed(1);
  if (r.display !== r.index) {
    r.display = r.index;
    $('#meters').innerHTML = [0, 1, 2]
      .map((i) => '<i class="' + (r.index > i ? 'mine' : '') + '"></i>')
      .join('');
  }
  const vs =
    'YOU  ' +
    r.index +
    '/3   •   ' +
    (j < 0 ? 'HOUSE' : cast[j].toUpperCase()) +
    '  ' +
    reached +
    '/3';
  if ($('#versus').textContent !== vs) $('#versus').textContent = vs;
}
async function finishRace(won) {
  const r = race;
  if (!r?.started) return;
  race = null;
  clearTimeout(stuntCue);
  $('#stunt')?.remove();
  document.body.classList.remove('blackout');
  if (!state || state.seq !== r.seq) return;
  const value = won ? sealScore(r.elapsed, r.penalty) : Math.max(0, r.index * 23 - r.penalty);
  await send('task', { value });
  if (!state || state.seq !== r.seq) return;
  if (!self().done) {
    msg('Retry the mission');
    return;
  }
  if (won) {
    sealChoice(r);
  } else {
    sound.fx(-1);
    msg(
      L('Time’s up. Persuade a voter to recover.', 'Waqt khatam. Ab vote ke liye kisi ko manao.'),
    );
    if (r.j >= 0) politics(r.j);
  }
}
function sealChoice(result = null) {
  if (!self().done || self().spent || self().task < 65 || state.task !== 3) return;
  const j = pickRival();
  person = focus = j; if(p){p.talkYaw=0;p.talkPitch=0;}
  const candidates = active(state).filter((q) => q.id !== me);
  popup(
    'convo',
    title('Blackout   /   ' + self().task + ' pts', L('Keep it or deal?', 'Dil ya trophy?')) +
      (result
        ? '<div class="raceResult">' +
          L('You', 'Tum') +
          ' ' +
          result.elapsed.toFixed(1) +
          's' +
          (j >= 0 ? ' &nbsp; / &nbsp; ' + cast[j] + ' ' + result.rivalTime.toFixed(1) + 's' : '') +
          (result.penalty ? ' &nbsp; −' + result.penalty + ' pts' : '') +
          '</div>'
        : '') +
      '<p>' +
      (j >= 0
        ? '<b>' +
          cast[j] +
          '</b> ' +
          L(
            'wants your point. Give it away to earn loyalty, or keep it to boost your strength.',
            'ko tumhara point chahiye. Doge toh bharosa badhega. Rakhoge toh tumhari strength.',
          )
        : L('Keep the point or back another player.', 'Point rakho ya kisi aur ko bacha lo.')) +
      '</p>' +
      '<div class="options">' +
      primary('award', L('Keep +1', 'Khud rakho +1'), 'crown', me) +
      candidates
        .sort((a, b) => (a.id === j ? -1 : b.id === j ? 1 : a.id - b.id))
        .map((q) =>
          b(
            'award',
            L('Give +1 to ', '+1 do • ') + cast[q.id],
            '',
            q.id === j ? 'offer' : '',
            q.id,
          ),
        )
        .join('') +
      '</div>',
  );
  sound.speak(j, j < 0 ? 11 : 3);
}
async function award(j) {
  const asked = pickRival(),
    seq = state.seq;
  close();
  await send('seal', { target: j, asked });
  if (!state || state.seq !== seq || !self().spent) return;
  const x = j === me ? asked : j;
  if (x >= 0 && !state.people[x].human) {
    focus = person = x;
    sound.speak(x, j === me ? 5 : 4);
    popup(
      'convo',
      title('ON AIR   /   ' + cast[j] + '   +1', cast[x]) +
        '<p>' +
        L(
          j === me
            ? 'You kept the bonus. They will remember that at the vote.'
            : 'You gave away your point. Your new ally is more likely to save you.',
          j === me
            ? 'Tumne point rakh liya. Ab vote ke waqt ye baat uthegi.'
            : 'Tumne apna point de diya. Ab ye tumhe bachane ke liye zyada taiyaar hain.',
        ) +
        '</p>' +
        mood(x) +
        actionrow(
          b('close', 'Back'),
          primary(self().talked ? 'talk' : 'politics', L('Talk it out', 'Baat karo'), 'chat', x),
        ),
    );
  } else msg(cast[j] + ' • +1 strength');
}
function mood(j) {
  if (state.people[j].human) return '';
  const t = state.mood?.[j] || 0;
  return (
    '<div class="attitude"><span>' +
    L('Trust', 'Bharosa') +
    '</span><b>' +
    L(
      t >= 3 ? 'Loyal' : t > 0 ? 'Open' : t === 0 ? 'Unsure' : t < -2 ? 'Rival' : 'Wary',
      t >= 3 ? 'Pakka saath' : t > 0 ? 'Dosti' : t === 0 ? 'Uljhan' : t < -2 ? 'Dushmani' : 'Shaq',
    ) +
    '</b><div><i style="width:' +
    (50 + 9 * t) +
    '%"></i></div></div>'
  );
}
function politics(j) {
  let q = state.people[j];
  if (
    !q ||
    q.human ||
    self().talked ||
    state.phase !== 'play' ||
    q.state !== 'in' ||
    self().state !== 'in'
  )
    return;
  focus = person = j;
  let prior = state.mood?.[j] || 0;
  const friend = active(state).find(
    (q) => q.id !== j && q.id !== me && state.offers.some((o) => o.from === q.id && o.to === me),
  );
  const target = active(state).filter((q) => q.id !== me && q.id !== j);
  const rival = friend || target[(state.level + j) % target.length];
  const rememberedDeal = state.proof.find((f) => f.from === j && f.to === me);
  const subject = rival ? cast[rival.id] : '';
  const line = rememberedDeal
    ? L(
        '“I broke my word. Put that clip away and hear me out.”',
        '“Haan, maine vaada toda. Pehle meri baat toh sun lo. Phir chala dena clip.”',
      )
    : friend
      ? L(
          '“So ' + subject + ' offered you a vote too? Ask them what they told me.”',
          '“Achha, ' +
            subject +
            ' ne tumhe bhi vote ka vaada kiya? Zara poochhna, mujhe kya bola tha.”',
        )
      : prior < 0
        ? L(
            '“You had your chance. What makes today different?”',
            '“Pichli baar kya hua tha, yaad hai? Ab kaise maan loon?”',
          )
        : prior > 0
          ? L(
              '“You backed me. Tell me the plan before they come in.”',
              '“Tumne saath diya. Jaldi bolo, baaki log aa rahe hain.”',
            )
          : L(
              '“They’re saying your name in the lounge. Why should I save you?”',
              '“Lounge mein tumhara naam chal raha hai. Main kyun bachaun tumhe?”',
            );
  popup(
    'convo',
    title('Private   /   One pitch per round', cast[j]) +
      '<p class="line">' +
      line +
      '</p>' +
      mood(j) +
      '<div class="options pitch">' +
      [
        [
          'cover',
          L('“I’ll listen. Who do you trust?”', '“Achha, ek baat batao. Bharosa kispe hai?”'),
          L('Earn a little trust', 'Dheere dosti karo'),
        ],
        [
          'risk',
          L('“Let’s go to the final together.”', '“Final tak saath chalte hain.”'),
          L('Risk a rejection', 'Mana kar sakte hain'),
        ],
        [
          'bluff',
          rival
            ? L(
                '“' + subject + ' wants you out tonight.”',
                '“' + subject + ' ko aaj tumhe nikalna hai.”',
              )
            : L('“They’re all plotting against you.”', '“Sab tumhare khilaaf hain.”'),
          L('Bluff • Risk public exposure', 'Jhooth • Pakde gaye toh sab jaanenge'),
        ],
      ]
        .map(([v, label, small]) => b('pitch', label + '<small>' + small + '</small>', '', '', v))
        .join('') +
      '</div>',
  );
  sound.speak(j, prior < 0 ? 2 : 0);
}
async function pitch(style) {
  const j = person,
    seq = state.seq;
  close();
  await send('talk', { target: j, style });
  if (!state || state.seq !== seq) return;
  const act = state.moves?.find((m) => m.from === me);
  if (!act) return;
  focus = person = j;
  sound.speak(j, act.success ? 1 : 2);
  const replies = {
    cover: [
      '“Between us? I trust you more than anyone in this room right now.”',
      '“Too little, too late.”',
      '“Abhi? Sirf tumpe. Baaki sab camera dekh ke baat badal dete hain.”',
      '“Ab yaad aayi meri?”',
    ],
    risk: [
      '“Just us in the final. Done.”',
      '“You told someone else that too.”',
      '“Final mein hum dono. Pakka.”',
      '“Yahi baat tumne kal kisi aur se bhi kahi thi.”',
    ],
    bluff: [
      '“They did what? I’m with you.”',
      '“Nice lie. Let’s play it for everyone.”',
      '“Kya? Theek hai, main tumhare saath hoon.”',
      '“Jhooth bol rahe ho. Abhi sabko sunati hoon.”',
    ],
  };
  popup(
    'convo',
    title(
      act.success
        ? L('Trust gained', 'Bharosa badha')
        : style === 'bluff'
          ? L('Bluff exposed', 'Jhooth pakda gaya')
          : L('Trust lost', 'Bharosa toota'),
      cast[j],
    ) +
      '<p class="line">' +
      replies[style][(eng() ? 0 : 2) + (act.success ? 0 : 1)].replace(
        'sunati hoon',
        j % 2 ? 'sunati hoon' : 'sunata hoon',
      ) +
      '</p>' +
      mood(j) +
      actionrow(b('close', 'Back'), primary('talk', 'Pakka?', 'chat', j)),
  );
}
function showdown() {
  if (state.phase !== 'reveal' || state.last.length < 2 || left() < 4) return sound.speak(-1, 4);
  screen.inert = true;
  const seq = state.seq,
    ids = state.last.slice(-2).sort((a, b) => a - b);
  let el = document.createElement('div');
  el.id = 'cut';
  el.innerHTML =
    '<div class="cutInner"><div class="eyebrow">LIVE &nbsp; • &nbsp; EVICTION NIGHT</div><h2>' +
    L('One of you goes home.', 'Kaun jaayega ghar se?') +
    '</h2><div class="lastPair">' +
    ids.map((i) => '<div>' + portrait(i) + '<b>' + cast[i] + '</b></div>').join('<span>VS</span>') +
    '</div><div class="cutline"></div>' +
    b('skipCut', L('Reveal now', 'Abhi dekho'), 'play', 'txt') +
    '</div>';
  $('#game').append(el);
  sound.speak(-1, 12);
  sound.hit('beat');
  dramatic = setTimeout(() => {
    if (state?.seq === seq) revealNow();
  }, 3900);
}
function revealNow() {
  clearTimeout(dramatic);
  $('#cut')?.remove();
  screen.inert = false;
  if (state.phase === 'reveal') {
    sound.speak(-1, 4);
    sound.hit('crowd');
  }
}

function frame(t) {
  requestAnimationFrame(frame);
  let dt = Math.min(race?.started ? 0.33 : scene?.gpu ? 0.16 : 0.28, (t - lastFrame) / 1000);
  lastFrame = t;
  if (!state) return;
  if (online && !roomBusy && Date.now() >= nextSync && state.phase !== 'end') {
    let pos;
    if (
      p &&
      ['play', 'final'].includes(state.phase) &&
      self().state === 'in' &&
      (!lastPos.length || Math.hypot(p.x - lastPos[0], p.z - lastPos[1]) > 0.12)
    )
      pos = lastPos = [p.x, p.z];
    roomBusy = true;
    nextSync = Date.now() + (pos ? 760 : 1550);
    send('sync', { pos }).finally(() => {
      roomBusy = false;
    });
  }
  if (route === 'lobby') {
    if (online.public)
      $('#lobbyinfo').textContent =
        'Starting in ' +
        Math.max(0, Math.ceil((online.auto - now()) / 1000)) +
        ' s • Bots fill empty seats.';
    return;
  }
  if (tut < 0 && !touring && inDiscussion && !pauseAt && !discussing(state, now())) beginTasks();
  if (!touring && S && !pauseAt && tut === -1 && state.phase !== 'end' && Date.now() >= S.until) {
    tick(S, Date.now());
    refresh(structuredClone(view(S, me)));
  }
  if (t - lastTick > 200) {
    lastTick = t;
    for (let el of $$('.timer')) {
      if (touring || tut >= 0) {
        el.textContent = 'Practice';
        continue;
      }
      const tm = inDiscussion
        ? Math.ceil((state.discussUntil - (pauseAt || now())) / 1000)
        : left();
      el.textContent = time(tm);
      el.classList.toggle('urgent', tm <= 10);
    }
    for (let el of $$('[data-a=mic]')) {
      el.classList.toggle('on', rtc.on);
      el.title = rtc.on ? 'Mic on • ' + rtc.count + ' connected' : 'Enable mic';
    }
  }
  if (panel === 'task') animateTask(t);
  if (!scene || !['play', 'final'].includes(state.phase)) return;
  if (!p) {
    p = scene.reset(me, online ? self().pos : undefined);
    if (self().seat >= 0) scene.sit(self().seat);
    if (!inDiscussion && state.task === 3 && !self().done && !race && !panel && left() > 24)
      intro();
  }
  world.hidden = false;
  if (!panel) {
    p.jt = Math.max(0, p.jt - dt);
    p.jump = Math.max(0, 4.9 * p.jt * (0.69 - p.jt));
    const turn = down('ArrowLeft') - down('ArrowRight');
    p.yaw += turn * dt * 2;
    if (
      !race?.run ||
      ax ||
      ay ||
      ['KeyD', 'KeyA', 'KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].some((k) => keys.has(k))
    )
      scene.move(
        ax + down('KeyD') - down('KeyA'),
        ay + down('KeyW') - down('KeyS') + down('ArrowUp') - down('ArrowDown'),
        dt,
        keys.has('ShiftLeft') || keys.has('ShiftRight'),
      );
    if (race?.started) moveStunt(dt);
    if (p.moving && p.walk > freeze + 0.18) {
      sound.fx(0);
      freeze = p.walk + 2.95;
    }
  }
  if (t - lastDraw < (panel ? (focus >= 0 ? 45 : 165) : scene.gpu ? 14 : 37)) return;
  lastDraw = t;
  scene.render(
    state,
    t / 1000,
    focus,
    sound.speaking(),
    race?.started ? race : null,
    sound.mouth(),
  );
  if (panel || race?.started) return;
  let dist = 3.2;
  nearest = -1;
  for (const q of state.people) {
    const marker = $('#m' + q.id);
    if (!marker || touring) continue;
    const pt = scene.project(q.id);
    marker.hidden = !pt;
    if (!pt) continue;
    marker.style.left = pt[0] + '%';
    marker.style.top = pt[1] + '%';
    let d = Math.hypot(p.x - q.pos[0], p.z - q.pos[1]);
    if (d < dist && q.state === self().state) {
      dist = d;
      nearest = q.id;
    }
  }
  const zone = locationName(p.x, p.z);
  if ($('#zone').textContent !== zone) $('#zone').textContent = zone;
  const seat =
    p.seat >= 0 ? 'stand' : self().state === 'in' && scene.seatHint(state) >= 0 ? 'sit' : '';
  const prompt = seat || (p.z > 5 && Math.abs(p.x) < 6 && Math.cos(p.yaw) < -0.5 ? 'credits' : '');
  if ($('#prompt').dataset.prompt !== prompt) {
    $('#prompt').dataset.prompt = prompt;
    $('#prompt').innerHTML = seat
      ? b('seat', seat === 'sit' ? 'Sit · F' : 'Stand · F', 'sofa', 'offer')
      : prompt
        ? b('credits', 'Developer Prince Singh', 'crown')
        : '';
  }
}
home();
if (
  new URLSearchParams(location.search).has('room') &&
  remembered()?.code !== new URLSearchParams(location.search).get('room')
)
  setup('join');
requestAnimationFrame(frame);
