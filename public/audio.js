import { syncMap } from './lips.js';
import { lines } from './cues.js';
import { takes, meetings } from './extras.js';
export function soundtrack(opts, caption) {
  const clip = (name) => new Audio('/voice/' + name + '.mp3');
  const bg = clip('theme');
  bg.loop = true;
  bg.preload = 'none';
  let ac,
    playing,
    who = -1,
    handle;
  let speech = '',
    fxTrack;
  function hit(name) {
    if (opts.mute) return;
    fxTrack?.pause();
    fxTrack = clip(name);
    fxTrack.base = name === 'crowd' ? 0.25 : name === 'off' ? 0.32 : 0.4;
    sync();
    fxTrack.play().catch(() => {});
  }
  function sync() {
    if (fxTrack && opts.mute) fxTrack.pause();
    if (fxTrack) fxTrack.volume = opts.mute ? 0 : fxTrack.base * (playing || synthetic ? 0.22 : 1);
    bg.volume = opts.mute ? 0 : opts.music * (playing || synthetic ? 0.045 : 0.25);
    if (playing) playing.volume = opts.mute ? 0 : (opts.voice ?? 1);
  }
  function start() {
    if (!opts.mute) {
      try {
        ac ??= new AudioContext();
        ac.resume().catch(() => {});
        sync();
        if (bg.paused) bg.play().catch(() => {});
      } catch {}
    }
  }
  function fx(good = 1) {
    if (opts.mute || !ac) return;
    const now = ac.currentTime;
    for (let n = 0; n < 2; n++) {
      let osc = ac.createOscillator(),
        level = ac.createGain(),
        tm = now + n * 0.05;
      osc.type = 'sine';
      osc.frequency.value = good < 0 ? 170 - n * 66 : good === 0 ? 95 + n * 18 : 410 + n * 220;
      level.gain.setValueAtTime(0.001, tm);
      level.gain.exponentialRampToValueAtTime(
        playing ? 0.015 : good === 0 ? 0.027 : 0.065,
        tm + 0.013,
      );
      level.gain.exponentialRampToValueAtTime(0.0001, tm + (good ? 0.22 : 0.079));
      osc.connect(level);
      level.connect(ac.destination);
      osc.start(tm);
      osc.stop(tm + 0.3);
    }
  }
  let pending = [];
  let synthetic=null;
  const preload = new Map();
  function warm(lang) {
    if (opts.mute) return;
    for (const name of ['meet-' + lang, 'again-' + lang, 'final-' + lang]) {
      if (!preload.has(name)) {
        const a = clip(name);
        a.preload = 'auto';
        preload.set(name, a);
      }
    }
  }
  function stop() {
    if(synthetic){synthetic=null;globalThis.speechSynthesis?.cancel();}
    clearTimeout(handle);
    pending = [];
    if (playing) {
      playing.onended = playing.onerror = null;
      playing.pause();
    }
    who = -1;
    playing = null;
    sync();
    caption(-1, '');
  }
  function deliver(i, name, text) {
    if (playing) {
      if (!pending.some((job) => job[1] === name)) pending.push([i, name, text]);
      if (pending.length > 2) pending.shift();
      return;
    }
    start();
    caption(i, text);
    who = i;
    speech = syncMap[name] || '';
    const a = (playing = preload.get(name) || clip(name));
    preload.delete(name);
    sync();
    const done = () => {
      if (a !== playing) return;
      clearTimeout(handle);
      a.onended = a.onerror = null;
      playing = null;
      who = -1;
      if (pending.length) deliver(...pending.shift());
      else {
        sync();
        handle = setTimeout(() => {
          if (!playing) caption(-1, '');
        }, 450);
      }
    };
    const fallback = () => {
      if (a !== playing) return;
      clearTimeout(handle);
      handle = setTimeout(done, Math.max(2100, speech.length * 50, text.length * 51));
    };
    clearTimeout(handle);
    if (opts.mute) {
      fallback();
      return;
    }
    a.onended = done;
    a.onerror = fallback;
    a.play().catch(fallback);
  }
  function meeting(index) {
    stop();
    const sub = opts.subs === 'same' ? opts.lang : opts.subs;
    deliver(-1, ['meet', 'again', 'final'][index] + '-' + opts.lang, meetings[sub][index]);
  }
  function speak(i, n) {
    const k = i < 0 ? 'host' : ['veer', 'tara', 'kabir', 'isha'][i % 4];
    const group = { hi: 0, en: 1, mix: 2 }[opts.lang];
    const extra = n >= (i < 0 ? 8 : 3);
    const count = extra ? (i < 0 ? 5 : 4) : i < 0 ? 8 : 3;
    const line = n - (extra ? (i < 0 ? 8 : 3) : 0);
    const idx = group * count + line;
    const sub = opts.subs === 'same' ? idx : { hi: 0, en: 1, mix: 2 }[opts.subs] * count + line;
    deliver(i, (extra ? 'x' : '') + k + idx, (extra ? takes : lines)[k][sub]);
  }
  function say(i,text,lang,tone){
    stop(); start(); caption(i,text);
    const engine=globalThis.speechSynthesis;
    const voice=engine?.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(lang==='en'?'en':'hi'));
    if(opts.mute||!voice?.length||!globalThis.SpeechSynthesisUtterance){handle=setTimeout(()=>caption(-1,''),Math.max(3000,text.length*60));return;}
    const job=new SpeechSynthesisUtterance(text);synthetic=job;who=i;
    job.voice=voice[i%voice.length];job.lang=job.voice.lang;job.rate=.94+(i%3)*.035;job.pitch=.86+(i%4)*.09;job.volume=opts.voice??1;
    if(tone==='hurt'){job.rate*=.87;job.pitch*=.89;}else if(tone==='playful'){job.rate*=1.09;job.pitch*=1.10;}else if(tone==='competitive'||tone==='guarded'){job.rate*=1.04;job.pitch*=.94;}
    bg.volume=opts.music*.045;
    const done=()=>{if(synthetic!==job)return;synthetic=null;who=-1;sync();caption(-1,'');};
    job.onend=job.onerror=done;engine.speak(job);
  }
  return {
    say,
    clear: stop,
    meeting,
    warm,
    start,
    hit,
    sync,
    speak,
    stop: () => {
      stop();
      bg.pause();
      fxTrack?.pause();
    },
    fx,
    speaking: () => who,
    mouth: () =>
      synthetic ? .36 : playing && who >= 0 ? Number(speech[Math.floor(playing.currentTime * 20)] || 0) / 9 : 0,
  };
}
// Direct browser-to-browser audio, offered only inside an active room after opt-in.
// No recordings or relay account. Networks that disallow peer media can use text.
export function roomAudio(signal, notify) {
  let ticket = 0,
    duck = 1;
  function attenuate(speaking) {
    duck = speaking ? 0.32 : 1;
    for (const { el } of peers.values()) el.volume = (el.nearby ?? 1) * duck;
  }
  let stream,
    me,
    peers = new Map(),
    seen = new Set(),
    last,
    blocked = new Set();
  function drop(j) {
    const p = peers.get(j);
    if (!p) return;
    p.conn.close();
    p.el.pause();
    p.el.srcObject = null;
    peers.delete(j);
  }
  function close() {
    ticket++;
    blocked.clear();
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    for (let i of peers.keys()) drop(i);
    seen.clear();
  }
  async function peer(j) {
    if (peers.has(j)) return peers.get(j);
    const conn = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    const el = new Audio(),
      p = { conn, el };
    el.autoplay = true;
    el.volume = duck;
    peers.set(j, p);
    conn.ontrack = (e) => {
      el.srcObject = e.streams[0];
      el.play().catch(() => {});
    };
    conn.onconnectionstatechange = () => {
      if (conn.connectionState === 'failed') {
        notify('Mic link failed. Text is available.');
        drop(j);
      }
    };
    for (let t of stream.getAudioTracks()) conn.addTrack(t, stream);
    return p;
  }
  async function send(j, p, kind) {
    const c = p.conn;
    let desc = kind === 'offer' ? await c.createOffer() : await c.createAnswer();
    await c.setLocalDescription(desc);
    if (c.iceGatheringState !== 'complete')
      await new Promise((res) => {
        let tm = setTimeout(res, 2300);
        c.onicegatheringstatechange = () => {
          if (c.iceGatheringState === 'complete') {
            clearTimeout(tm);
            res();
          }
        };
      });
    if (c.localDescription && stream) signal(j, c.localDescription.toJSON());
  }
  async function sync(s, list) {
    last = s;
    if (!stream) return;
    if (s.people[me]?.state === 'dq' || s.phase === 'end') {
      close();
      return;
    }
    for (const [j, { el }] of peers) {
      if (!s.people[j].human || s.people[j].state !== s.people[me].state) {
        drop(j);
        continue;
      }
      let a = s.people[me].pos,
        b = s.people[j].pos,
        vol =
          s.phase === 'play' && s.people[j].state === 'in'
            ? Math.max(0, Math.min(1, (8 - Math.hypot(a[0] - b[0], a[1] - b[1])) / 5))
            : 1;
      el.nearby = blocked.has(j) ? 0 : vol;
      el.volume = el.nearby * duck;
    }
    for (const e of list) {
      const j = e.from;
      if (seen.has(e.id) || blocked.has(j) || !stream) continue;
      seen.add(e.id);
      try {
        if (e.signal.type === 'hello') {
          if (me < j) {
            drop(j);
            await send(j, await peer(j), 'offer');
          } else signal(j, { type: 'ready' });
        } else if (e.signal.type === 'ready' && me < j) {
          if (!peers.has(j)) await send(j, await peer(j), 'offer');
        } else if (e.signal.type === 'offer' && j < me) {
          drop(j);
          let p = await peer(j);
          await p.conn.setRemoteDescription(e.signal);
          await send(j, p, 'answer');
        } else if (e.signal.type === 'answer' && me < j) {
          const p = peers.get(j);
          if (p?.conn.signalingState === 'have-local-offer')
            await p.conn.setRemoteDescription(e.signal);
        } else if (e.signal.type === 'bye') drop(j);
      } catch {
        drop(j);
      }
    }
  }
  async function toggle(s) {
    if (stream) {
      for (const j of peers.keys()) signal(j, { type: 'bye' });
      close();
      return false;
    }
    try {
      me = s.you;
      const attempt = ++ticket;
      const next = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      if (attempt !== ticket) {
        next.getTracks().forEach((t) => t.stop());
        return false;
      }
      stream = next;
      for (let p of s.people)
        if (p.state === s.people[me].state && p.human && p.id !== me)
          signal(p.id, { type: 'hello' });
      notify('Mic on • Nearby players who opt in can hear you.');
      return true;
    } catch {
      notify('Mic unavailable. Click a housemate for text chat.');
      return false;
    }
  }
  return {
    sync,
    toggle,
    attenuate,
    close,
    get on() {
      return !!stream;
    },
    get count() {
      return [...peers.values()].filter((p) => p.conn.connectionState === 'connected').length;
    },
    block: (j) => {
      blocked.add(j);
      drop(j);
    },
  };
}
