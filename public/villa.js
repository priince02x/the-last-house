import * as T from './lib/three.module.min.js';
import { raster } from './software.js';
import { marks, cast, sofas, seats, nearSeat } from './house.mjs';
import { furnish } from './rooms.js';
import { detailedRoom } from './detail-room.js';
import { billboards } from './billboards.mjs';
const PI = Math.PI,
  V = T.Vector3,
  d = (a, b) => Math.hypot(a, b),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function makeVilla(canvas, options, brand) {
  const ctx = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const gl = ctx ? new T.WebGLRenderer({ canvas, context: ctx, antialias: true }) : null;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(64, 1, 0.04, 100),
    staticSet = new T.Group();
  scene.add(staticSet);
  scene.background = new T.Color(0x170e22);
  scene.fog = new T.FogExp2(0x2e101b, 0.033);
  const boxG = new T.BoxGeometry(),
    sph = new T.SphereGeometry(1, gl ? 18 : 9, gl ? 14 : 7),
    cyl = new T.CylinderGeometry(1, 1, 1, gl ? 22 : 12),
    plane = new T.PlaneGeometry(),
    cache = new Map();
  const gold = 0xd0984b,
    brass = 0x805024,
    velvet = 0x86162d,
    wine = 0x450e20,
    wood = 0x492419,
    dark = 0x21141d,
    ivory = 0xffdbb1,
    black = 0x130e18;
  let group = staticSet;
  const create = (a, x, y, z) => {
    a.position.set(x, y, z);
    group.add(a);
    return a;
  };
  function subgroup(x, y, z, rot, fn) {
    const prev = group;
    let g = create(new T.Group(), x, y, z);
    group = g;
    g.rotation.y = rot;
    fn(g);
    group = prev;
    return g;
  }
  const mat = (c) => {
    if (c?.isMaterial) return c;
    if (cache.has(c)) return cache.get(c);
    const m =
      typeof c === 'string'
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            roughness: c === gold || c === brass ? 0.28 : 0.76,
            metalness: c === gold || c === brass ? 0.62 : 0.03,
          });
    cache.set(c, m);
    return m;
  };
  function part(geo, c, x, y, z, w, h, b, yaw = 0, rx = 0, rz = 0) {
    let m = mat(c),
      o = create(new T.Mesh(geo, m), x, y, z);
    o.scale.set(w, h, b);
    o.rotation.set(rx, yaw, rz, 'YXZ');
    o.castShadow = !m.transparent && !m.isMeshBasicMaterial;
    o.receiveShadow = true;
    return o;
  }
  const box = (x, y, z, w, h, b, c, yaw = 0, rx = 0, rz = 0) =>
    part(boxG, c, x, y, z, w, h, b, yaw, rx, rz);
  const ball = (x, y, z, w, h, b, c, yaw = 0, rx = 0, rz = 0) =>
    part(sph, c, x, y, z, w, h, b, yaw, rx, rz);
  const tube = (x, y, z, r, h, c) => part(cyl, c, x, y, z, r, h, r);
  const ring = (x, y, z, r, b, c, a = PI / 2) =>
    part(
      new T.TorusGeometry(r, b, gl ? 6 : 4, gl ? 56 : r > 1.5 ? 42 : 20),
      c,
      x,
      y,
      z,
      1,
      1,
      1,
      0,
      a,
    );
  function texture(w, h, fn) {
    let el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    fn(el.getContext('2d'), w, h);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }
  const shadowMat = new T.MeshBasicMaterial({
    map: texture(96, 96, (c, w) => {
      let g = c.createRadialGradient(48, 48, 3, 48, 48, 48);
      g.addColorStop(0, '#0a0008da');
      g.addColorStop(0.6, '#0a000869');
      g.addColorStop(1, '#08000500');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    }),
    transparent: true,
    depthWrite: false,
  });
  const shadow = (x, z, w, h) => part(plane, shadowMat, x, 0.012, z, w, h, 1, 0, -PI / 2);
  const bloom = texture(128, 128, (c, w) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [t, b] of [
      [0, 'ff'],
      [0.17, '6b'],
      [0.5, '16'],
      [1, '00'],
    ])
      g.addColorStop(t, '#ffffff' + b);
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  const glow = (x, y, z, r, c = 0xff9e43) => {
    let s = create(
      new T.Sprite(
        new T.SpriteMaterial({
          map: bloom,
          color: c,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          opacity: 0.61,
        }),
      ),
      x,
      y,
      z,
    );
    s.scale.set(r, r, 1);
  };
  const rnd = new Uint8Array(512 * 512 * 4);
  for (let i = 0; i < rnd.length; i += 4) {
    rnd[i] = Math.random() * 255;
    rnd[i + 1] = Math.random() * 255;
  }
  const floorTex = texture(1024, 1024, (c, w) => {
    c.fillStyle = '#38252c';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 48; i++) {
      let x = Math.random() * w;
      c.beginPath();
      c.moveTo(x, 0);
      for (let j = 0; j < 70; j++) c.lineTo((x += Math.random() * 37 - 16), j * 18);
      c.strokeStyle = i % 4 ? '#c6915c14' : '#ffc57e2c';
      c.lineWidth = Math.random() * 3;
      c.stroke();
    }
    for (let x = 0; x < w; x += 256) {
      c.fillStyle = '#11070bce';
      c.fillRect(x, 0, 3, w);
      c.fillRect(0, x, w, 3);
    }
  });
  floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping;
  floorTex.repeat.set(5, 5);
  const floor = part(
    plane,
    new T.MeshStandardMaterial({ map: floorTex, roughness: 0.24, metalness: 0.18 }),
    0,
    0,
    0,
    32,
    24,
    1,
    0,
    -PI / 2,
  );
  floor.castShadow = false;
  const blockers = [];
  function block(x, z, w, h) {
    blockers.push([x, z, w * 0.5, h * 0.5]);
  }
  function panel(x, y, z, w, h, ang, title, sub, extra = '') {
    const map = texture(1024, Math.round((1024 * h) / w), (c, W, H) => {
      c.fillStyle = '#1a0810';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#de9f47';
      c.lineWidth = 6;
      c.strokeRect(10, 10, W - 20, H - 20);
      c.textAlign = 'center';
      c.fillStyle = '#ffdf99';
      c.font = 'bold ' + Math.floor(Math.min(H * 0.37, 158, 1470 / title.length)) + 'px sans-serif';
      c.fillText(title, W / 2, H * (extra ? 0.4 : 0.49));
      c.fillStyle = '#fff5da';
      c.font = 'bold ' + Math.round(Math.min(59, H * 0.2, 1550 / sub.length)) + 'px sans-serif';
      c.fillText(sub, W / 2, H * (extra ? 0.63 : 0.79));
      if (extra) {
        c.font = '42px sans-serif';
        c.fillText(extra, W / 2, H * 0.83);
      }
    });
    return part(plane, new T.MeshBasicMaterial({ map }), x, y, z, w, h, 1, ang);
  }
  // Architectural shell, walnut slats and floated gallery.
  box(0, 3.7, -8.35, 22, 7.4, 0.28, wood);
  // Two walk-through archways in the original rear wall.
  for(const [x,w] of [[-8.35,5.3],[0,6.0],[8.35,5.3]]){
    box(x,3.7,8.35,w,7.4,.28,wine);block(x,8.35,w,.28);
  }
  box(0,5.35,8.35,22,4.1,.28,wine);
  box(0, 7.36, 0, 22, 0.16, 17, dark);
  for (let sign of [-1, 1]) {
    for (let j = 0; j < 29; j++)
      box(sign * (j * 0.228), 3.64, -8.1, 0.056, 7.27, 0.15, j % 5 ? 0x643823 : gold);
    for (let z of [-6.8, -2.3, 2.3, 6.8]) {
      let x = sign * 6.62;
      block(x, z, 0.44, 0.44);
      tube(x, 3.65, z, 0.225, 7.3, wood);
      for (let y of [0.18, 0.4, 3.5, 3.78, 6.8, 7.09]) tube(x, y, z, 0.29, 0.084, gold);
      for (let n = 0; n < 10; n++) {
        let a = (n * PI) / 5;
        tube(
          x + Math.cos(a) * 0.228,
          3.58,
          z + Math.sin(a) * 0.228,
          0.018,
          6.96,
          n % 3 ? gold : '#ffc06d',
        );
      }
      shadow(x, z, 1, 1);
      glow(x, 3.68, z, 1.96);
    }
    for (let y of [0.07, 3.62, 3.75, 6.88, 7.16]) {
      if(sign<0||y>3.5)box(0, y, sign * 8.07, 21, 0.06, 0.14, '#ffd38b');
    }
    for (let j = 0; j < 3; j++) box(sign * (1 + j * 2.55), 7.21, 0, 0.07, 0.08, 16, '#ffdb9e');
    for (let j = 0; j < 19; j++) {
      const z = -7.84 + j * 0.82;
      box(sign * 6.45, 4.34, z, 0.043, 0.99, 0.043, gold);
    }
    box(sign * 8.38, 3.77, 0, 4.03, 0.19, 16, dark);
    box(sign * 6.39, 4.86, 0, 0.09, 0.1, 16, gold);
    box(sign * 6.4, 3.82, 0, 0.054, 0.042, 16, '#ffb362');
    for (let j = 0; j < 6; j++) {
      let x = sign * (3.96 + j * 0.32);
      box(x, 1.83, -7.8, 0.29, 3.66, 0.37, wood);
      box(x, 1.75, -7.59, 0.044, 3.5, 0.05, '#ffbd69');
    }
  }
  for (let i = -11; i <= 11; i++) {
    const a = i * 0.112;
    let x = Math.sin(a),
      y = Math.cos(a);
    box(x * 2.26, 1.65 + y * 2.26, -7.82, 0.045, 4.35, 0.08, i % 2 ? '#ffc76e' : gold, 0, 0, -a);
  }
  for (const r of [2.4, 3, 4.55]) ring(0, 1.72, -7.77, r, 0.037, '#ffaf5b', 0);
  const tv = panel(
    0,
    2.14,
    -7.62,
    5.1,
    1.47,
    0,
    'THE LAST HOUSE',
    'M U M B A I    /    S T A G E   0 1',
  );
  const logoMap = tv.material.map;
  let lastBroadcast = '';
  function broadcast(s) {
    const caught = s.moves?.findLast((m) => m.style === 'bluff' && !m.success);
    const o = caught ? { ...caught, round: s.round } : s.log.at(-1);
    const key = o ? [o.from, o.to, o.round, !!caught].join('/') : '';
    if (key === lastBroadcast) return;
    lastBroadcast = key;
    if (tv.material.map !== logoMap) tv.material.map.dispose();
    tv.material.map = !o
      ? logoMap
      : texture(1024, 295, (c, w, h) => {
          c.textAlign = 'center';
          c.fillStyle = '#300318';
          c.fillRect(0, 0, w, h);
          c.strokeStyle = '#ffd78d';
          c.lineWidth = 8;
          c.strokeRect(8, 8, w - 16, h - 16);
          c.font = 'bold 42px sans-serif';
          c.fillStyle = '#ffba9b';
          c.fillText('ON RECORD   /   ROUND ' + o.round, 512, 78);
          c.font = 'bold 78px sans-serif';
          c.fillStyle = '#fff1c7';
          c.fillText(cast[o.from] + (caught ? ' got caught' : ' broke a promise'), 512, 171, 958);
          c.font = 'bold 60px sans-serif';
          c.fillText((caught ? 'bluffing to ' : 'to ') + cast[o.to], 512, 247);
        });
  }
  // Sculpted signs: recessed panel, layered metal rails, raised nameplate,
  // bolted mounting pads, actual support legs and hooded light fixtures.
  function billboard({pos:[x,y,z],size:[w,h],yaw:ang,title,accent,stand}){
    const metal=new T.MeshStandardMaterial({color:0x272a2e,metalness:.7,roughness:.4});
    const trim=new T.MeshStandardMaterial({color:0xa7804f,metalness:.72,roughness:.31});
    const label=(str,font,ink,bg,W,H)=>{
      const map=texture(W,H,(c,W,H)=>{
        c.clearRect(0,0,W,H);if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H);}
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.font=font;
        c.fillText(str,W/2,H/2,W-30);
      });
      return new T.MeshBasicMaterial({map,transparent:!bg,depthWrite:!!bg});
    };
    subgroup(x,y,z,ang,()=>{
      box(0,0,0,w+.17,h+.17,.16,metal);
      box(0,0,.10,w+.07,h+.07,.075,trim);
      box(0,0,.15,w,h,.07,0x11151a);
      for(const i of [-1,1]){
        box(i*(w/2+.025),0,.205,.065,h+.12,.105,metal);
        box(0,i*(h/2+.025),.205,w+.12,.065,.105,metal);
        for(const j of [-1,1])ball(i*(w/2-.06),j*(h/2-.06),.268,.04,.04,.025,trim);
      }
      const map=texture(1600,960,(c,W,H)=>{
        let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#191b21');g.addColorStop(.5,'#352924');g.addColorStop(1,'#090b10');
        c.fillStyle=g;c.fillRect(0,0,W,H);
        for(let k=0;k<650;k++){c.fillStyle=k%2?'#ffffff0b':'#00000019';c.fillRect((k*137)%W,(k*193)%H,4+(k%17),1+(k%5));}
        c.strokeStyle='#a58b69';c.lineWidth=3;c.strokeRect(17,17,W-34,H-34);
        c.textAlign='center';c.fillStyle='#f1dbc1';c.font='bold 92px Georgia';c.fillText(title,W/2,125,1460);
        c.font='36px sans-serif';c.fillText('DEVELOPED BY',W/2,220);
        c.font='32px sans-serif';c.fillStyle='#e0ba82';c.fillText('CONNECT WITH THE DEVELOPER',W/2,470);
        const accounts=[['GitHub','priince02x','#d1d1d5'],['LinkedIn','priince02x','#68b6df'],['Instagram','@priince02x','#ff9ebd'],['Discord','priince02x','#a2afff'],['Telegram','@priince02x','#8cd9ef'],['X / Twitter','@priince02x','#e4e4e4']];
        accounts.forEach(([n,v,color],i)=>{
          let X=55+(i%2)*760,Y=512+Math.floor(i/2)*133;
          c.fillStyle='#111319';c.fillRect(X,Y,730,112);c.strokeStyle='#86664b';c.strokeRect(X,Y,730,112);
          c.textAlign='left';c.fillStyle=color;c.font='bold 41px sans-serif';c.fillText(n,X+24,Y+47);
          c.fillStyle='#fff1dc';c.font='40px sans-serif';c.fillText(v,X+24,Y+91);
        });
      });
      part(plane,new T.MeshBasicMaterial({map}),0,0,.19,w,h,1);
      // A real, separately extruded plate with embossed title face.
      box(0,h*.16,.23,w*.78,h*.16,.10,metal);
      box(0,h*.16,.29,w*.75,h*.143,.055,trim);
      box(0,h*.16,.325,w*.72,h*.126,.033,0x24131a);
      part(plane,label('PRINCE SINGH','bold 105px Georgia','#ffead3',accent,1200,180),0,h*.16,.344,w*.70,h*.115,1);
      for(const i of [-1,0,1]){
        box(i*w*.32,h*.5+.09,.18,.055,.19,.06,metal,0,0,-i*.2);
        box(i*w*.32,h*.5+.20,.26,.28,.12,.34,metal,0,.22);
        box(i*w*.32,h*.5+.12,.34,.21,.026,.19,'#fff0ce',0,.22);
        glow(i*w*.32,h*.5+.02,.38,.46,0xffbb6b);
      }
      if(stand){
        const leg=Math.max(.24,y-h/2+.08);
        for(const i of [-1,1]){
          box(i*w*.40,-y+leg/2,.02,.115,leg,.15,metal);
          box(i*w*.40,-y+.07,.02,.56,.14,.52,0x666168);
          for(const j of [-1,1])ball(i*w*.40+j*.18,-y+.15,.16,.045,.025,.045,trim);
        }
        box(0,-y+leg*.55,0,w*.82,.085,.085,metal);
      }
    });
    if(stand) {
      const horizontal=Math.abs(Math.sin(ang))<.5;
      block(x,z,horizontal?w+.14:.52,horizontal?.52:w+.14);
      shadow(x,z,horizontal?w+.65:1.0,horizontal?1.0:w+.65);
    }
  }
  billboards.forEach(billboard);
  for (let j = 0; j < 3; j++) {
    ring(0, 6.81 - j * 0.21, -1.25, 4.4 - j * 0.68, 0.08, gold);
    ring(0, 6.7 - j * 0.21, -1.25, 4.4 - j * 0.68, 0.035, '#fff2c8');
  }
  // Pendant crown with a folded gold surface and a luminous inner ring.
  const crown = subgroup(0, 2.68, -3.4, 0, () => {
    const pts = [],
      ix = [],
      uv = [],
      N = 120;
    for (let i = 0; i <= N; i++) {
      let a = (2 * PI * i) / N,
        v = (0.5 + 0.5 * Math.cos(a * 8)) ** 2;
      for (let j = 0; j < 2; j++) {
        let r = 1.31 + j * (0.13 + 0.21 * v);
        pts.push(r * Math.cos(a), j * (0.35 + v * 0.58), r * Math.sin(a));
        uv.push(i / N, j);
      }
      if (i) {
        const t = 2 * i;
        ix.push(t - 2, t - 1, t, t, t - 1, t + 1);
      }
    }
    const gf = new T.BufferGeometry();
    gf.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    gf.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    gf.setIndex(ix);
    gf.computeVertexNormals();
    part(
      gf,
      new T.MeshStandardMaterial({
        color: 0xffb637,
        emissive: 0x63280a,
        roughness: 0.24,
        metalness: 0.58,
        side: 2,
      }),
      0,
      0,
      0,
      1,
      1,
      1,
    );
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        x = 1.64 * Math.cos(a),
        z = 1.64 * Math.sin(a);
      ball(x, 0.93, z, 0.096, 0.096, 0.096, gold);
      glow(x, 0.95, z, 0.53);
    }
    ring(0, 0.04, 0, 1.32, 0.058, gold);
    ring(0, -0.028, 0, 1.3, 0.026, '#ffcf74');
    for (let j = 0; j < 4; j++)
      tube(Math.cos((j * PI) / 2) * 1.32, 2.38, Math.sin((j * PI) / 2) * 1.32, 0.009, 4.76, brass);
  });
  tube(0, 0.19, -3.42, 0.95, 0.38, brass);
  tube(0, 0.39, -3.42, 1, 0.07, black);
  ring(0, 0.42, -3.42, 1, 0.028, gold);
  block(0, -3.42, 1.95, 1.95);
  shadow(0, -3.42, 3.5, 3.5);
  ring(0, 0.018, -2, 3.85, 0.017, gold);
  let confessionSofa;
  function sofa(x, z, n, a = 0) {
    const sofaVisual=subgroup(x, 0, z, a, () => {
      const w = n * 0.84;
      box(0, 0.23, 0, w + 0.25, 0.33, 0.98, wine);
      box(0, 0.11, 0.51, w + 0.19, 0.065, 0.026, gold);
      for (let i = 0; i < n; i++) {
        const p = (i - (n - 1) / 2) * 0.84;
        box(p, 0.45, 0.046, 0.82, 0.19, 0.82, velvet);
        box(p, 0.717, -0.369, 0.83, 0.73, 0.245, velvet, 0, -0.16);
        for (let j = -2; j <= 2; j++)
          box(p + j * 0.149, 0.78, -0.235, 0.026, 0.54, 0.032, wine, 0, -0.16);
      }
      for (let k of [-1, 1]) box((w / 2 + 0.045) * k, 0.486, 0, 0.18, 0.63, 0.98, velvet);
      shadow(0, 0, w + 1.74, 2.14);
    });
    if(x===-13.35&&z===0)confessionSofa=sofaVisual;
    const sideways = Math.abs(Math.sin(a)) > 0.5;
    block(x, z, sideways ? 1.09 : n * 0.84 + 0.25, sideways ? n * 0.84 + 0.25 : 1.09);
  }
  for (const row of sofas) sofa(...row);
  for (let s of [-1, 1]) {
    for (let z of [3.14, -3.2]) {
      let x = s * 5.99;
      shadow(x, z, 2, 1.55);
      block(x, z, 0.65, 0.65);
      tube(x, 0.39, z, 0.34, 0.77, brass);
      ring(x, 0.76, z, 0.345, 0.036, gold);
      for (let j = 0; j < 15; j++) {
        let a = j * 2.4,
          h = 1.48 + 0.4 * Math.sin(j * 8);
        ball(
          x + Math.sin(a) * 0.37,
          h,
          z + Math.cos(a) * 0.37,
          0.106,
          0.914,
          0.088,
          j % 2 ? 0x326649 : 0x518155,
          a,
          0.4 + 0.22 * (j % 4),
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      let z = -6 + i * 3;
      ball(s * 6.28, 3.18, z, 0.1, 0.13, 0.1, '#fff4b9');
      glow(s * 6.24, 3.08, z, 1.4);
    }
    for (let i = 0; i < 5; i++) {
      let x = s * (2.44 + i * 0.82);
      if(Math.abs(x)>2.8&&Math.abs(x)<5.9)continue;
      box(x, 2.35, 7.96, 0.74, 3.68, 0.18, 0x632038);
      box(x - 0.31, 2.35, 7.8, 0.044, 3.75, 0.07, '#ffab65');
    }
  }
  const oldInterior=furnish({ box, ball, ring, tube, block, panel, shadow, glow, parent:staticSet });
  if(gl)detailedRoom(staticSet).then(()=>{if(confessionSofa)confessionSofa.visible=false;oldInterior?.forEach(o=>o.visible=false);}).catch(()=>{});
  // Separate conservatory and strategy suite, connected through the lounge.
  box(0,-.08,11.47,13.28,.16,6.94,0x795e49);
  box(-6.55,1.92,11.55,.23,3.84,6.56,0x29483b);
  box(6.55,1.92,11.55,.23,3.84,6.56,wood);
  box(0,1.92,11.55,.22,3.84,6.56,0x412b35);
  box(-3.3,1.92,14.76,6.6,3.84,.22,0x29483b);
  box(3.3,1.92,14.76,6.6,3.84,.22,wood);
  box(0,3.86,11.55,13.3,.17,6.55,0x302a27);
  block(0,11.55,.22,6.56);
  for (const x of [-6.43,6.43])block(x,11.57,.24,6.55);
  for(const x of [-3.53,3.53]){
    panel(x,3.04,8.13,2.65,.38,PI,x<0?'CONSERVATORY':'STRATEGY SUITE','');
    box(x,.019,11.56,4.5,.03,3.25,x<0?0x5d775c:0x71534b);
    box(x,3.69,11.6,4.3,.035,.08,'#fff1bd');
    for (const z of [9.7,12.45]){
      const side=x<0?-5.82:5.82;
      if(x<0){
        tube(side,.33,z,.32,.66,0x564335);block(side,z,.65,.65);
        for(let n=0;n<12;n++){let a=n*2.4;ball(side+Math.cos(a)*.38,1.12+.26*Math.sin(n),z+Math.sin(a)*.38,.15,.67,.095,n%2?0x37694a:0x729053,a,.48);}
      }else{
        box(side,.45,z,.62,.9,1.38,0x5a3b28);block(side,z,.62,1.38);
        box(side,.94,z,.7,.1,1.49,0x302421);
        for(let n=0;n<4;n++)box(side,.99+n*.07,z,.44,.065,.61,n%2?0x8d6d4f:0x765344);
      }
    }
  }
  for(let j=0;j<4;j++){
    box(-5.5+j*1.46,2.41,14.59,1.02,1.48,.045,0x799e88);
    box(-5.5+j*1.46,2.41,14.52,.08,1.54,.06,0xa08f64);
  }
  panel(-3.45,2.4,14.49,3.9,.8,PI,'GARDEN CONSERVATORY','A QUIET PLACE TO TALK');

  const valid = (x, z) =>
    Math.abs(x) < 13.98 &&
    z > -7.81 && z < 14.5 && (z < 7.82 || Math.abs(x) < 6.26) &&
    !blockers.some(([a, b, w, h]) => Math.abs(x - a) < w + 0.225 && Math.abs(z - b) < h + 0.225);
  function clearPath(x, z, u, v) {
    const count = Math.ceil(Math.hypot(u - x, v - z) / 0.11);
    for (let i = 1; i < count; i++)
      if (!valid(x + ((u - x) * i) / count, z + ((v - z) * i) / count)) return false;
    return true;
  }
  function seatHint(state) {
    if (!p || p.jt > 0) return -1;
    let index = -1,
      best = Infinity;
    seats.forEach((seat, i) => {
      if (!nearSeat(seat, p.x, p.z) || state.people.some((q) => q.state === 'in' && q.seat === i))
        return;
      const [x, z] = seat.exit,
        dist = Math.hypot(p.x - x, p.z - z);
      if (dist < best && clearPath(p.x, p.z, x, z)) {
        index = i;
        best = dist;
      }
    });
    return index;
  }
  function sit(index) {
    const before = seats[p.seat],
      seat = seats[index];
    if (index === p.seat) return;
    if (seat) {
      [p.x, p.z] = seat.pos;
      p.seatView = p.third;
      p.third = true;
      p.yaw = seat.yaw + PI;
      p.pitch = -0.095;
      p.vx = p.vz = p.jt = p.jump = 0;
      p.moving = false;
    } else if (before) {
      [p.x, p.z] = before.exit;
      p.third = p.seatView;
      p.yaw = before.yaw + PI;
    }
    p.seat = index;
  }

  // Rounded ring profiles form the fitted clothing and articulated limbs.
  const atlas = ['cast', 'cast2'].map((k) => {
    const a = new T.TextureLoader().load('/art/' + k + '.webp');
    a.colorSpace = T.SRGBColorSpace;
    return a;
  });
  const faces = [
    [391, 164, 102, 146],
    [1161, 184, 102, 154],
    [407, 698, 107, 133],
    [1164, 704, 106, 158],
    [404, 173, 111, 152],
    [1171, 163, 109, 153],
    [395, 680, 109, 147],
    [1180, 696, 101, 154],
  ];
  function profile(col, rows) {
    const a = [],
      ix = [],
      uv = [],
      steps = gl ? 24 : 12;
    rows.forEach(([ht, w, dep, z = 0, x = 0], i) => {
      for (let u = 0; u <= steps; u++) {
        const ang = (u * 2 * PI) / steps,
          l = i * (steps + 1) + u,
          k = 1 + 0.027 * Math.cos(ang * 6 + i * 0.81);
        a.push(x + w * k * Math.cos(ang), ht, z + dep * k * Math.sin(ang));
        uv.push(u / steps, i / rows.length);
        if (u && i) ix.push(l - steps - 2, l - 1, l, l - steps - 2, l, l - steps - 1);
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return part(g, col, 0, 0, 0, 1, 1, 1);
  }
  group = scene;
  function actor(i) {
    const coat = [0x626145, 0xa8122b, 0x323c63, 0x146962, 0x383744, 0xcf8c23, 0xe2cfac, 0xb58cce][
        i
      ],
      pants = [0x28212a, 0x3b1628, 0x293351, 0x131b21][i % 4],
      skin = [0xb76b46, 0xc2815a, 0xb37656, 0xaa633c, 0x955130, 0xc37a55, 0xa96249, 0x82442c][i],
      hair = 0x23141a;
    const girl = i % 2,
      arms = [],
      legs = [];
    let head,
      chest,
      face,
      rest,
      mask,
      knees = [],
      elbows = [];
    const body = subgroup(...[marks[i][0], 0, marks[i][1], 0], () => {
      shadow(0, 0, 1.33, 0.84);
      ball(0, 0.895, 0, 0.2, 0.147, 0.148, pants);
      for (let s of [-1, 1]) {
        legs.push(
          subgroup(s * 0.104, 0.89, 0, 0, () => {
            profile(pants, [
              [-0.421, 0.075, 0.079, 0.01, s * 0.012],
              [-0.36, 0.087, 0.092, 0.021, s * 0.01],
              [-0.3, 0.094, 0.104, 0.01, s * 0.006],
              [-0.12, 0.106, 0.129],
              [0.025, 0.098, 0.118],
            ]);
            ball(s * 0.01, -0.405, 0.013, 0.084, 0.081, 0.088, pants);
            const knee = subgroup(0, -0.405, 0.012, 0, () => {
              subgroup(0, 0.405, -0.012, 0, () => {
                profile(pants, [
                  [-0.8, 0.061, 0.081, 0, s * 0.028],
                  [-0.74, 0.071, 0.074, 0, s * 0.028],
                  [-0.69, 0.062, 0.064, -0.004, s * 0.027],
                  [-0.67, 0.069, 0.079, -0.006, s * 0.026],
                  [-0.56, 0.08, 0.08, -0.008, s * 0.02],
                  [-0.43, 0.077, 0.082, 0.01, s * 0.01],
                  [-0.401, 0.083, 0.086, 0.012, s * 0.01],
                ]);
                ball(s * 0.03, -0.82, 0.049, 0.089, 0.071, 0.164, black);
                box(s * 0.03, -0.872, 0.049, 0.155, 0.035, 0.262, 0x392e2e);
              });
            });
            knees.push(knee);
          }),
        );
      }
      chest = subgroup(0, 0.91, 0, 0, () => {
        const w = girl ? 0.87 : 1;
        profile(coat, [
          [-0.065, 0.204, 0.147],
          [-0.013, 0.213, 0.15],
          [0.032, 0.196, 0.137],
          [0.067, 0.209, 0.141],
          [0.118, 0.175 * w, 0.135],
          [0.201, 0.192 * w, 0.128],
          [0.287, 0.218 * w, 0.149],
          [0.352, 0.238 * w, 0.156],
          [0.421, 0.246 * w, 0.136],
          [0.463, 0.228 * w, 0.111],
          [0.495, 0.161, 0.097],
          [0.52, 0.083, 0.078],
        ]);
        tube(0, 0.534, 0, 0.065, 0.18, skin);
        if (i === 4) tube(0, 0.52, 0, 0.096, 0.1, coat);
        else {
          const fabric = [2, 6].includes(i) ? 0x857874 : 0x231923;
          profile(fabric, [
            [0.285, 0.004, 0.006, 0.151],
            [0.382, 0.061, 0.015, 0.149],
            [0.441, 0.073, 0.033, 0.114],
            [0.493, 0.054, 0.055, 0.074],
          ]);
          if (i === 2) {
            box(0, 0.381, 0.163, 0.017, 0.139, 0.009, 0x191220);
            box(0, 0.445, 0.156, 0.026, 0.031, 0.017, 0x241927, 0, 0.08, 0.78);
          }
          for (let s of [-1, 1])
            box(s * 0.081, 0.39, 0.14, 0.05, 0.224, 0.02, coat, 0, -0.146, -s * 0.34);
        }
        for (let k = 0; k < 4; k++)
          ball(0.008, 0.039 + k * 0.055, 0.146, 0.008, 0.008, 0.007, brass);
        // Lapels, shirt collar and an embroidered shoulder strap.
        for (let s of [-1, 1]) {
          box(
            0.059 * s,
            0.434,
            0.121,
            0.059,
            0.152,
            0.023,
            i % 3 === 0 ? 0x2d2825 : coat,
            0,
            -0.28,
            -s * 0.57,
          );
          box(0.088 * s, 0.366, 0.142, 0.052, 0.199, 0.02, coat, 0, -0.07, -s * 0.38);
          box(0.079 * s, 0.344, 0.155, 0.005, 0.171, 0.006, brass, 0, -0.07, -s * 0.38);
        }
        box(-0.005, 0.276, 0.161, 0.031, 0.548, 0.016, black, 0, 0, -0.535);
        box(-0.005, 0.276, -0.132, 0.033, 0.537, 0.015, black, 0, 0, -0.535);
        box(0.012, 0.269, -0.142, 0.006, 0.532, 0.006, brass, 0, 0, -0.535);
        box(0.002, 0.009, -0.145, 0.165, 0.028, 0.009, pants);
        for (let s of [-1, 1]) box(0.127 * s, 0.042, -0.116, 0.068, 0.008, 0.011, brass, s * 0.28);
        box(0.104, 0.284, 0.152, 0.086, 0.045, 0.009, coat);
        box(0.104, 0.308, 0.157, 0.09, 0.006, 0.009, brass);
        box(-0.095, 0.116, 0.166, 0.104, 0.116, 0.036, black);
        box(-0.091, 0.14, 0.186, 0.031, 0.01, 0.006, '#e03338');
        for (let s of [-1, 1]) {
          arms.push(
            subgroup(s * 0.214 * w, 0.4, 0, 0, () => {
              const bare = i === 0 || i === 6;
              profile(coat, [
                [bare ? -0.22 : -0.495, 0.053, 0.058, 0.099, s * 0.075],
                [bare ? -0.19 : -0.47, 0.067, 0.071, 0.085, s * 0.077],
                [bare ? -0.15 : -0.374, 0.074, 0.077, 0.057, s * 0.071],
                [bare ? -0.14 : -0.282, 0.071, 0.074, 0.006, s * 0.076],
                [-0.132, 0.085, 0.084, 0.006, s * 0.054],
                [-0.04, 0.091, 0.098, 0, s * 0.028],
                [0.034, 0.088, 0.084],
                [0.073, 0.046, 0.055, 0, -s * 0.014],
                [0.08, 0.001, 0.001],
              ]);
              const elbow = subgroup(0.07 * s, -0.225, 0.067, 0, () => {
                subgroup(-0.07 * s, 0.225, -0.067, 0, () => {
                  if (bare)
                    profile(skin, [
                      [-0.515, 0.043, 0.044, 0.114, 0.07 * s],
                      [-0.465, 0.048, 0.052, 0.099, 0.068 * s],
                      [-0.38, 0.059, 0.063, 0.073, 0.064 * s],
                      [-0.303, 0.063, 0.062, 0.053, 0.064 * s],
                      [-0.252, 0.061, 0.06, 0.056, 0.068 * s],
                      [-0.185, 0.06, 0.064, 0.076, 0.071 * s],
                    ]);

                  ball(0.071 * s, -0.563, 0.12, 0.047, 0.089, 0.057, skin, 0, -0.18);
                  for (let f = 0; f < 4; f++)
                    ball(
                      0.067 * s,
                      -0.627,
                      0.098 + f * 0.02,
                      0.018,
                      0.047 - f * 0.002,
                      0.014,
                      skin,
                    );
                  ball(0.038 * s, -0.564, 0.165, 0.022, 0.05, 0.025, skin, 0, -0.41, -s * 0.4);
                  if (s === -1) tube(0.071 * s, -0.476, 0.1, 0.065, 0.042, gold);
                });
              });
              elbows.push(elbow);
              if (i === 0 || i === 2 || i === 5)
                box(0.127 * s, -0.112, 0.036, 0.016, 0.066, 0.056, brass);
            }),
          );
        }
        head = subgroup(0, 0.695, 0.01, 0, () => {
          ball(0, 0.015, -0.02, 0.107, 0.144, 0.116, hair);
          for (let s of [-1, 1]) {
            ball(s * 0.102, -0.008, -0.006, 0.018, 0.034, 0.021, skin);
            if (girl) ball(s * 0.109, -0.041, 0.016, 0.012, 0.02, 0.013, gold);
          }
          const g = new T.SphereGeometry(1, gl ? 44 : 30, gl ? 38 : 26, 0, PI),
            a = g.attributes.position,
            b = g.attributes.uv,
            [x, y, u, v] = faces[i];
          for (let l = 0; l < a.count; l++) {
            let X = a.getX(l),
              Y = a.getY(l),
              Z = a.getZ(l);
            const brow = Math.exp(-((Math.abs(X) - 0.39) ** 2) / 0.088 - (Y - 0.15) ** 2 / 0.009),
              cheek = Math.exp(-((Math.abs(X) - 0.49) ** 2) / 0.067 - (Y + 0.16) ** 2 / 0.033),
              socket = Math.exp(-((Math.abs(X) - 0.38) ** 2) / 0.04 - (Y - 0.032) ** 2 / 0.008);
            const bulge =
              0.023 * Math.exp(-((X * 5) ** 2) - ((Y + 0.154) * 4) ** 2) +
              0.005 * brow +
              0.008 * cheek -
              0.004 * socket +
              0.0085 * Math.exp(-X * X * 7 - (Y + 0.41) ** 2 * 59);
            b.setXY(l, (x + X * u) / 1536, 1 - (y - Y * v) / 1024);
            a.setXYZ(
              l,
              X * 0.109 * (1 - 0.17 * Math.max(0, -Y)),
              Y * 0.15,
              0.103 * Z + bulge + 0.015 * Math.max(0, -Y),
            );
          }
          g.computeVertexNormals();
          face = a;
          rest = a.array.slice();
          mask = new Float32Array(a.count);
          for (let n = 0; n < a.count; n++) {
            let x = a.getX(n),
              y = a.getY(n);
            mask[n] =
              Math.exp(-((x / 0.055) ** 2)) *
              clamp((-y - 0.033) / 0.044, 0, 1) *
              clamp((y + 0.15) / 0.035, 0, 1);
          }
          part(
            g,
            new T.MeshStandardMaterial({
              map: atlas[i >> 2],
              roughness: 0.94,
              emissiveMap: atlas[i >> 2],
              emissive: 0xaaa29c,
              emissiveIntensity: 0.44,
            }),
            0,
            0,
            0,
            1,
            1,
            1,
          );
          ball(0, 0.109, -0.015, 0.106, 0.054, 0.109, hair);
          // Layered locks, combed backward at the temples and tapered around the hairline.
          for (let l = 0; l < 16; l += gl ? 1 : 2) {
            let angle = l * 2.397,
              rad = 0.078 * Math.sqrt((l + 0.5) / 16);
            ball(
              Math.cos(angle) * rad,
              0.134 + 0.013 * Math.cos(l * 0.2),
              -0.005 + rad * Math.sin(angle),
              0.022,
              0.024 + 0.009 * Math.sin(l * 2),
              0.048,
              l % 3 ? hair : 0x331c1a,
              0.19 + 0.24 * Math.sin(l * 0.8),
              -0.33,
              0.23,
            );
          }

          if (i === 2 || i === 0)
            for (let k = 0; k < 12; k++)
              ball(
                0.076 * Math.cos(k * 2.4),
                0.115 + 0.011 * Math.sin(k * 4),
                0.063 * Math.sin(k * 2.4),
                0.028,
                0.031,
                0.039,
                hair,
              );
          if (girl) {
            if (i === 1 || i === 7) {
              ball(0, 0.15, -0.081, 0.073, 0.083, 0.086, hair);
              if (i === 1) ball(0.028, -0.018, -0.134, 0.061, 0.203, 0.059, hair, 0, 0.12);
            } else
              for (let s of [-1, 1])
                ball(
                  s * 0.102,
                  -0.056,
                  -0.024,
                  0.041,
                  i === 3 ? 0.23 : 0.132,
                  0.107,
                  hair,
                  0,
                  -0.14,
                  s * 0.137,
                );
          }
        });
      });
    });
    const h = [1.045, 0.965, 1, 0.975, 1.065, 0.945, 1.01, 0.991][i];
    body.scale.set(girl ? 0.937 : 1, h, 1);
    return { body, head, chest, legs, arms, h, knees, elbows, face, rest, mask, jaw: 0, walk: 0 };
  }
  const actors = marks.map((_, i) => actor(i));
  // Keep detailed hair, hands and accessories in portraits. Omit sub-pixel parts in wide shots.
  for (const actor of actors) {
    actor.details = [];
    actor.body.traverse((o) => {
      if (!o.isMesh || o.material.transparent || o.geometry.attributes.position === actor.face)
        return;
      if (o.scale.x < 0.049 && o.scale.y < 0.095 && o.scale.z < 0.067) actor.details.push(o);
    });
  }
  if (!gl)
    staticSet.traverse((o) => {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });
  // A physical challenge prop, with nested concentric brass rings and an enamel centre.
  let wheel;
  const seal = subgroup(0, 0, 0, 0, () => {
    ring(0, 0.03, 0, 0.73, 0.034, '#ffe293');
    ring(0, 0.04, 0, 0.57, 0.018, '#ffc75a');
    for (let l = 0; l < 14; l++) {
      let u = (l * PI) / 7;
      box(0.65 * Math.sin(u), 0.05, 0.65 * Math.cos(u), 0.045, 0.05, 0.135, '#ffdb72', u);
    }
    wheel = subgroup(0, 1.18, 0, 0, () => {
      const disk = tube(0, 0, 0, 0.305, 0.095, gold);
      disk.rotation.x = PI / 2;
      for (let sign of [-1, 1]) {
        ring(0, 0, sign * 0.06, 0.27, 0.037, '#ffe391', 0);
        ring(0, 0, sign * 0.061, 0.21, 0.014, brass, 0);
        for (let n = -1; n < 2; n++)
          box(
            n * 0.081,
            0.012,
            0.071 * sign,
            0.052,
            n ? 0.18 : 0.26,
            0.025,
            '#fff1b0',
            0,
            0,
            -n * 0.31,
          );
        box(0, -0.107, 0.071 * sign, 0.23, 0.03, 0.018, '#fff1b0');
      }
      glow(0, 0, 0, 2.35, 0xfeb137);
    });
    for (let l = 0; l < 8; l++) {
      let a = (l * PI) / 4;
      ball(
        0.39 * Math.cos(a),
        1.2 + 0.23 * Math.sin(a * 2.1),
        0.395 * Math.sin(a),
        0.021,
        0.023,
        0.021,
        '#fff4b2',
      );
    }
  });
  const laser = subgroup(0, 0.225, 0, 0, () => {
    box(0, 0, 0, 13, 0.035, 0.024, '#ff1245');
    box(0, -0.202, 0, 13, 0.02, 0.112, '#f01b39');
    for (let n = -6; n <= 6; n++) glow(n, 0, 0, 1.42, 0xff133b);
  });
  const beacon = new T.PointLight(0xffbf4e, 0, 5, 2);
  scene.add(beacon);
  const red = new T.PointLight(0xdd183e, 0, 9, 2);
  scene.add(red);
  const rimLight = new T.DirectionalLight(0xffd09a, 0.85);
  rimLight.position.set(-3, 4, -6);
  scene.add(rimLight);
  scene.add(new T.HemisphereLight(0xffe8de, 0x9d6262, 1.15));
  const key = new T.SpotLight(0xffe4b4, 285, 30, 1.02, 0.55, 1.7);
  key.position.set(2, 6.86, 3.75);
  key.target.position.set(0, 0, 0.15);
  scene.add(key, key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.017;
  const lights = [
    [0, 2.5, -3.57, 0xffb553, 54],
    [6, 3, -3, 0xff304a, 43],
    [-5, 3, 1, 0xff7152, 51],
    [10.2, 2.74, 4.7, 0x52c6ff, 42],
    [-10.66, 2.9, 0, 0xff906b, 47],
    [10.8, 3, -3, 0xffdfa0, 52],
    [0, 3, 6, 0xff9e49, 48],
  ];
  for (let [x, y, z, color, power] of lights)
    create(new T.PointLight(color, power, 11, 1.86), x, y, z);
  if (gl) {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    gl.toneMapping = T.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.27;
    // Static architecture is instanced to keep draw counts down.
    staticSet.updateMatrixWorld(true);
    const sets = new Map();
    staticSet.traverse((o) => {
      if (!o.isMesh || o === floor) return;
      let k = o.geometry.uuid + o.material.uuid;
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(o);
    });
    for (let bucket of sets.values()) {
      if (bucket.length < 3) continue;
      let first = bucket[0];
      const inst = new T.InstancedMesh(first.geometry, first.material, bucket.length);
      inst.castShadow = first.castShadow;
      inst.receiveShadow = true;
      bucket.forEach((o, i) => {
        inst.setMatrixAt(i, o.matrixWorld);
        o.removeFromParent();
      });
      scene.add(inst);
    }
  }
  const cpu = gl
    ? null
    : raster(
        canvas,
        scene,
        cam,
        floor,
        { shell: staticSet, screen: tv, dirt: { value: { image: { data: rnd } } } },
        options,
      );
  const marker = new V();
  let p,
    lastTime = 0,
    quality,
    follow = 0,
    standing = 0;
  function reset(id, pos) {
    let [x, z] = pos || [0, 5.52];
    p = {
      x,
      z,
      height: 1.61,
      seat: -1,
      vx: 0,
      vz: 0,
      blend: 0,
      yaw: pos ? Math.atan2(x, z + 1) : 0,
      pitch: -0.065,
      walk: 0,
      id,
      jump: 0,
      jt: 0,
      third: false,
      moving: false,
    };
    return p;
  }
  function inspectBoard(index){
    const b=billboards[index];if(!b||!p||!valid(...b.view))return false;
    if(p.seat>=0)sit(-1);
    [p.x,p.z]=b.view;p.yaw=Math.atan2(p.x-b.pos[0],p.z-b.pos[2]);p.pitch=Math.atan2(b.pos[1]-p.height,Math.hypot(p.x-b.pos[0],p.z-b.pos[2]));p.third=false;p.vx=p.vz=p.jt=p.jump=0;
    return true;
  }
  function resize() {
    quality = options.quality;
    let aspect = innerWidth / innerHeight;
    cam.fov = aspect < 0.9 ? 81 : 62;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    if (cpu) cpu.resize();
    else {
      let cap = [480000, 1180000, 2100000, 3150000][quality === 'auto' ? 2 : +quality];
      let r = Math.min(devicePixelRatio, Math.sqrt(cap / innerWidth / innerHeight));
      gl.shadowMap.enabled = quality !== '0';
      gl.setSize(Math.floor(innerWidth * r), Math.floor(innerHeight * r), false);
    }
  }
  function move(lateral, thrust, dt, run) {
    if (p.seat >= 0) return;
    const f = Math.hypot(lateral, thrust);
    const speed = (run ? 4.55 : 2.61) / Math.max(1, f);
    const smooth = options.motion ? 1 : 1 - Math.exp(-dt * (f ? 15 : 23));
    p.vx += ((Math.cos(p.yaw) * lateral - Math.sin(p.yaw) * thrust) * speed - p.vx) * smooth;
    p.vz += ((-Math.sin(p.yaw) * lateral - Math.cos(p.yaw) * thrust) * speed - p.vz) * smooth;
    const dx = p.vx * dt,
      dz = p.vz * dt,
      step = Math.hypot(dx, dz);
    const startX = p.x,
      startZ = p.z,
      steps = Math.max(1, Math.ceil(step / 0.2));
    if (step > 0.00005)
      for (let n = 0; n < steps; n++) {
        if (valid(p.x + dx / steps, p.z)) p.x += dx / steps;
        if (valid(p.x, p.z + dz / steps)) p.z += dz / steps;
      }
    const travel = Math.hypot(p.x - startX, p.z - startZ);
    p.moving = travel > 0.0001;
    p.walk += travel * (run ? 3.36 : 4.36);
  }
  const paths = [
    [1.41, 0.5],
    [1.83, -0.87],
    [-1.68, 0.77],
    [0.74, 1.56],
    [0.37, 2.08],
    [-1.48, 1],
    [-1.25, 1.23],
    [0.7, -1.3],
  ];
  function render(s, time, focus = -1, speaking = -1, race = null, voice = 0) {
    seal.visible = !!race;
    laser.visible = !!race?.beam;
    if (race) {
      let pos = race.path[race.index];
      seal.position.set(pos[0], 0, pos[1]);
      seal.rotation.y = time * 0.53;
      wheel.rotation.y = time * 2.35;
      wheel.position.y = 1.12 + 0.096 * Math.sin(time * 3.5);
      beacon.position.set(pos[0], 1.25, pos[1]);
      beacon.intensity = 49;
      laser.position.z = race.beamZ ?? 0;
      red.position.set(0, 0.36, race.beamZ ?? 0);
      red.intensity = race.beam ? 48 : 0;
    } else {
      beacon.intensity = red.intensity = 0;
    }
    key.intensity = race ? 123 : 248;
    rimLight.intensity = race ? 1.56 : 0.8;
    rimLight.color.setHex(race ? 0x4ba3ff : 0xffd09a);
    if (gl) gl.toneMappingExposure = race ? 1.02 : 1.18;
    if (quality !== options.quality) resize();
    broadcast(s);
    const dt = clamp(time - lastTime, 0, 0.25);
    lastTime = time;
    const ease = 1 - Math.exp(-dt * 6);

    const blend = 1 - Math.exp(-dt * 10);
    p.blend += ((p.moving ? 1 : 0) - p.blend) * blend;
    p.sit = (p.sit || 0) + ((p.seat >= 0 ? 1 : 0) - (p.sit || 0)) * (options.motion ? 1 : blend);
    if (p.blend < 0.002) p.blend = 0;
    if (p.sit < 0.002) p.sit = 0;
    else if (p.sit > 0.998) p.sit = 1;
    const bob = options.motion ? 0 : Math.sin(p.walk * 2) * 0.018 * p.blend;
    for (let id = 0; id < actors.length; id++) {
      const a = actors[id],
        r = s.people[id],
        own = p.id === id;
      a.body.visible =
        !!r && (r.state === 'in' || id === focus) && (!own || p.third || focus === id);
      if (!a.body.visible) continue;
      const racing = race?.j === id && race.opponent;
      const target = own ? [p.x, p.z] : racing || r.pos;
      const seat = seats[own ? p.seat : r.seat],
        seated = !!seat;
      const sit = (a.sit =
        (a.sit || 0) + ((seated ? 1 : 0) - (a.sit || 0)) * (options.motion ? 1 : blend));
      const roaming =
        !seated && !r.human && !options.motion && !racing && focus !== id && speaking !== id;
      const clock = (time + id * 3.93) % 15,
        t = clamp((clock - 3) / 2, 0, 1) - clamp((clock - 10) / 2, 0, 1);
      const stride = roaming ? t * t * (3 - 2 * t) : 0;
      const offset = paths[id];
      const tx = target[0] + offset[0] * stride,
        tz = target[1] + offset[1] * stride;
      const b = a.body.position,
        dx = tx - b.x,
        dz = tz - b.z,
        dist = d(dx, dz);
      const fraction =
        own || dist > 5.5
          ? 1
          : Math.min(ease, (dt * (racing ? 6.4 : r.human ? 4.85 : 1.39)) / Math.max(0.001, dist));
      const speed = own
        ? p.moving
          ? Math.min(4.6, d(p.vx, p.vz))
          : 0
        : fraction === 1
          ? 0
          : (dist * fraction) / Math.max(0.001, dt);
      const walk = speed > 0.125 && !seated;
      const facing = own && walk ? Math.atan2(p.vx, p.vz) : p.yaw + PI;
      const ang = seated
        ? seat.yaw
        : own
          ? facing
          : walk
            ? Math.atan2(dx, dz)
            : Math.atan2(p.x - b.x, p.z - b.z);
      const turn = Math.atan2(Math.sin(ang - a.body.rotation.y), Math.cos(ang - a.body.rotation.y));
      a.body.rotation.y += turn * (options.motion ? 1 : own ? blend : ease);
      b.x += dx * fraction;
      b.z += dz * fraction;
      b.y = (own ? p.jump : 0) - (0.89 * a.h - 0.635) * sit;
      a.weight = (a.weight || 0) + (Math.min(1, speed * 0.67) - (a.weight || 0)) * blend;
      if (!own && fraction !== 1) a.walk += dist * fraction * 4.5;
      const detailed =
        focus === id ||
        (!race && Math.hypot(p.x - a.body.position.x, p.z - a.body.position.z) < (gl ? 4 : 1.7));
      if (detailed !== a.shown) {
        a.shown = detailed;
        for (const o of a.details) o.visible = detailed;
      }
      const weight = a.weight * (1 - sit),
        step = own ? p.walk : a.walk;
      const rhythm = options.motion ? 0 : Math.sin(time * (1.56 + 0.16 * (id % 4)) + id * 3);
      const swing = Math.sin(step) * weight * (0.36 + 0.13 * Math.min(1, speed / 3.45));
      const speakingNow = id === speaking;
      const expressive = options.motion?0:([.9,.48,1.25,.72,.4,1.12,.85,.64][id]||.75);
      a.chest.scale.y = 1 + rhythm * 0.009;
      a.legs.forEach((m, k) => {
        const phase = step + PI * k;
        const bend = weight * Math.max(0, Math.sin(phase + 1.06)) * 0.73;
        m.rotation.x = (k ? 1 : -1) * swing - bend * 0.24 - 1.265 * sit;
        a.knees[k].rotation.x = bend + 1.25 * sit;
        a.elbows[k].rotation.x = -0.11 - 0.35 * weight - 0.54 * sit - (speakingNow && k ? .38*expressive : 0);
      });
      a.chest.rotation.z = 0.025 * weight * Math.cos(step) + 0.013 * rhythm;
      a.chest.rotation.y = -0.103 * weight * Math.sin(step) + 0.024 * rhythm;
      a.chest.rotation.x = 0.075 * weight + 0.088 * sit;
      a.chest.position.y = 0.91 + 0.022 * weight * Math.abs(Math.cos(step));
      if (a.jaw > 0.002 || id === speaking) {
        a.jaw += ((id === speaking ? voice : 0) - a.jaw) * (1 - Math.exp(-dt * 21));
        for (let n = 0; n < a.face.count; n++) {
          let v = a.mask[n] * a.jaw;
          a.face.array[n * 3 + 1] = a.rest[n * 3 + 1] - 0.009 * v;
          a.face.array[n * 3 + 2] = a.rest[n * 3 + 2] + 0.002 * v;
        }
        a.face.needsUpdate = true;
      }
      a.arms.forEach((m, k) => {
        let aim =
          (k ? -1 : 1) * swing -
          0.072 -
          0.22 * sit -
          (speakingNow && k ? expressive*(0.36 + 0.15 * Math.cos(4.5 * time)) : 0) +
          0.025 * rhythm;
        m.rotation.x += (aim - m.rotation.x) * blend;
      });
      a.head.rotation.y = 0.095 * rhythm + clamp(turn, -0.35, 0.35) * 0.56;
      a.head.rotation.x =
        0.03 * rhythm + (speakingNow ? expressive*(0.035 * Math.sin(time * 7) + 0.045 * voice) : 0);
    }
    let pull = p.third ? 2.35 : 0;
    const shoulder = race && p.third ? 0.56 : 0;
    const sin = Math.sin(p.yaw),
      cos = Math.cos(p.yaw);
    if (p.third && p.seat < 0) {
      for (let t = 0.12; t < pull; t += 0.09)
        if (!valid(p.x + sin * t + shoulder * cos, p.z + cos * t - shoulder * sin)) {
          pull = Math.max(0, t - 0.18);
          break;
        }
    }
    cam.position.set(
      p.x + sin * pull + shoulder * cos,
      p.height + p.jump + bob + pull * 0.28 - 0.285 * p.sit,
      p.z + cos * pull - shoulder * sin,
    );
    cam.rotation.set(p.pitch - pull * 0.118, p.yaw, 0, 'YXZ');
    if (p.third && p.seat >= 0) {
      const seat = seats[p.seat],
        s = -Math.sin(p.yaw),
        c = -Math.cos(p.yaw);
      let away=2.15;
      while(away>.78&&!valid(p.x+s*away,p.z+c*away))away-=.12;
      if(away<=.78){cam.position.set(p.x,1.42,p.z);cam.rotation.set(p.pitch,p.yaw,0,'YXZ');}
      else {cam.position.set(p.x+s*away,1.59+p.pitch*.48,p.z+c*away);cam.lookAt(p.x,1.02,p.z);}
    }
    if (focus >= 0 && actors[focus]) {
      const a = actors[focus],
        b = a.body.position,
        yaw = a.body.rotation.y+(p.talkYaw||0);
      let dist =
        (innerWidth < 650 ? 0.74 : 0.93) + (options.motion ? 0 : 0.018 * Math.sin(time * 1.3));
      while(dist>.35&&!valid(b.x+Math.sin(yaw)*dist,b.z+Math.cos(yaw)*dist))dist-=.1;
      cam.position.set(b.x + Math.sin(yaw) * dist, a.h * 1.56, b.z + Math.cos(yaw) * dist);
      cam.position.y += b.y+(p.talkPitch||0)*.32;
      cam.lookAt(b.x, b.y + a.h * (innerWidth < innerHeight ? 1.14 : 1.485), b.z);
      if (innerWidth >= innerHeight) cam.rotateY(-0.245);
    }
    cam.updateMatrixWorld();
    for (let i = 0; i < actors.length; i++) {
      const a = actors[i],
        b = a.body.position;
      if (i !== focus && d(cam.position.x - b.x, cam.position.z - b.z) < 0.44)
        a.body.visible = false;
    }
    if (cpu) cpu.render({ race, portrait: focus >= 0 }, p, time);
    else gl.render(scene, cam);
  }
  function pickActor(x, y) {
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam);
    const objs = actors.filter((a) => a.body.visible && a !== actors[p.id]).map((a) => a.body);
    const hit = ray.intersectObjects(objs, true).find((h) => !h.object.material.transparent);
    let o = hit?.object;
    while (o && o.parent !== scene) o = o.parent;
    if (o) {
      const far = o.position;
      // A name can be selected behind low furniture, but never across a partition.
      if (
        (Math.abs(far.x) > 6.6 || Math.abs(p.x) > 6.6) &&
        Math.abs(far.x - p.x) > 1 &&
        !clearPath(p.x, p.z, far.x, far.z)
      )
        return -1;
    }
    return actors.findIndex((a) => a.body === o);
  }
  function project(id) {
    const a = actors[id];
    if (!a?.body.visible) return null;
    const b = a.body.position;
    if (Math.abs(b.x) > 6.55 || Math.abs(p.x) > 6.55) {
      const roomsApart =
        Math.abs(b.x) > 6.55 &&
        Math.abs(p.x) > 6.55 &&
        (b.x * p.x < 0 ||
          (b.z < -2.3 ? -1 : b.z > 2.3 ? 1 : 0) !== (p.z < -2.3 ? -1 : p.z > 2.3 ? 1 : 0));
      if (roomsApart || Math.abs(b.x) > 6.55 !== Math.abs(p.x) > 6.55) return null;
    }
    marker.set(b.x, b.y + 1.86 * a.h, b.z).project(cam);
    return marker.z < 1 && marker.z > 0 && Math.abs(marker.x) < 0.98 && Math.abs(marker.y) < 1
      ? [(marker.x + 1) * 50, (1 - marker.y) * 50]
      : null;
  }
  return { reset, resize, move, render, project, pickActor, seatHint, sit, valid, inspectBoard, gpu: !!gl };
}
