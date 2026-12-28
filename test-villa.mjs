// Build the same 3D objects used by the game. Only the canvas and image loader are stubbed.
import assert from 'node:assert/strict';
import {billboards} from './public/billboards.mjs';
import { makeVilla } from './public/villa.js';
import { rooms, marks, seats, create, begin, view, locationName } from './public/house.mjs';
const ctx = new Proxy(
  {
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    measureText: () => ({ width: 100 }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  },
  { get: (o, k) => o[k] || (() => {}) },
);
const element = () => ({
  getContext: (type) => (type === '2d' ? ctx : null),
  addEventListener() {},
  removeEventListener() {},
});
globalThis.document = { createElement: element, createElementNS: element };
globalThis.innerWidth = 270;
globalThis.innerHeight = 150;
const v = makeVilla(element(), { quality: '0' }, 'Developer Prince Singh');
let p = v.reset(0);
const state = create(8, 0);
begin(state, 100);
const s = view(state, 0);
v.render(s, 1);
const key = (a, b) => a + ',' + b;
const list = [[0, 53]],
  vis = new Set([key(0, 53)]),
  names = new Set();
for (let i = 0; i < list.length; i++) {
  const [x, z] = list[i];
  names.add(locationName(x / 10, z / 10));
  for (const [a, b] of [
    [x + 1, z],
    [x - 1, z],
    [x, z + 1],
    [x, z - 1],
  ]) {
    if (vis.has(key(a, b)) || !v.valid(a / 10, b / 10)) continue;
    vis.add(key(a, b));
    list.push([a, b]);
  }
}
for (const n of rooms.flat()) assert(names.has(n), n + ' is blocked');
for (const [x, z] of marks) assert(v.valid(x, z));
for(const [index,b] of billboards.entries()){
 assert(vis.has(key(Math.round(b.view[0]*10),Math.round(b.view[1]*10))),b.name+' poster viewing area blocked');
 p=v.reset(0);assert(v.inspectBoard(index));assert.deepEqual([p.x,p.z],b.view);
 assert(Math.abs(Math.sin(p.yaw)*Math.hypot(p.x-b.pos[0],p.z-b.pos[2])-(p.x-b.pos[0]))<.001);
 v.render(s,1.5+index);
 if(b.stand)assert(!v.valid(b.pos[0],b.pos[2]),b.name+' billboard lacks collision');
}

for (const sign of [-1, 1])
  for (let z of [-5.15, 0, 5.15]) {
    const actor = v.reset(0, [sign * 4, z]);
    actor.yaw = (-sign * Math.PI) / 2;
    for (let j = 0; j < 70; j++) v.move(0, 1, 1 / 30, false);
    assert(Math.abs(actor.x) > 8.3, 'Door blocked ' + [sign, z]);
  }
for (const x of [-4.4,4.4]) assert(vis.has(key(Math.round(x*10),105)), "Rear suite doorway blocked");
for (const [index, seat] of seats.entries()) {
  let [x, z] = seat.exit;
  assert(
    v.valid(x, z) && vis.has(key(Math.round(x * 10), Math.round(z * 10))),
    'Seat ' + index + ' blocked at ' + [x, z],
  );
  p = v.reset(0, [x, z]);
  assert.equal(v.seatHint(s), index);
  v.sit(index);
  v.move(1, 0, 0.1, true);
  assert.deepEqual([p.x, p.z], seat.pos);
  for(let yaw=0;yaw<Math.PI*2;yaw+=Math.PI/2){p.yaw=yaw;v.render(s,2+yaw);}
  v.sit(-1);
  assert.deepEqual([p.x, p.z], seat.exit);
}
console.log('All 8 rooms and passage network, ' + seats.length + ' seats, five poster viewpoints and 8 spawn points reachable');
