// Six rooms around the double-height lounge. Geometry and collision share measurements.
import { rooms } from './house.mjs';
export function furnish({ box, ball, ring, tube, block, panel, shadow, glow, parent }) {
  const pi = Math.PI,
    oak = 0x74402b,
    gold = 0xbc854c,
    ink = 0x191421,
    cream = 0xffe2b4,
    pale = '#ffdc97',
    jade = 0x1c514e;
  const solid = (x, z, w, d, h, c) => {
    box(x, h / 2, z, w, h, d, c);
    block(x, z, w, d);
  };
  const prop = (x, z, w, d, h, c) => {
    solid(x, z, w, d, h, c);
    shadow(x, z, w + 0.8, d + 0.8);
  };
  function lamp(x, z, y, c = pale) {
    tube(x, (3.66 + y) / 2, z, 0.016, 3.66 - y, gold);
    tube(x, y, z, 0.225, 0.13, ink);
    tube(x, y - 0.075, z, 0.2, 0.028, c);
    glow(x, y - 0.15, z, 1.16);
  }
  function rug(x, z, w, d, c) {
    box(x, 0.017, z, w, 0.014, d, 0x241824);
    box(x, 0.027, z, w - 0.08, 0.012, d, gold);
    box(x, 0.035, z, w - 0.14, 0.01, d - 0.14, c);
    for (let a of [-1, 1]) box(x + a * (w / 2 - 0.19), 0.042, z, 0.026, 0.006, d - 0.34, gold);
  }
  function plant(x, z) {
    block(x, z, 0.5, 0.5);
    tube(x, 0.29, z, 0.23, 0.58, oak);
    tube(x, 0.55, z, 0.25, 0.047, gold);
    shadow(x, z, 1, 1);
    for (let n = 0; n < 9; n++) {
      let a = n * 2.4;
      ball(
        x + Math.sin(a) * 0.19,
        0.96 + Math.sin(n * 7.6) * 0.13,
        z + Math.cos(a) * 0.19,
        0.087,
        0.48,
        0.058,
        n % 2 ? 0x347963 : 0x72a272,
        a,
        0.28 + (n % 4) * 0.16,
      );
    }
  }
  for (const side of [-1, 1]) {
    const right = side === 1;
    const x = side * 10.48,
      edge = side * 14.35,
      jamb = side * 6.62,
      facing = (-side * pi) / 2;
    // Side halls extend past the old pool surround. Each threshold is 2.5 m wide.
    box(x, 1.87, 8.22, 7.82, 3.74, 0.18, oak);
    box(x, 1.87, -8.22, 7.82, 3.74, 0.18, right ? jade : 0x252340);
    box(x, 3.7, 0, 7.94, 0.14, 16.5, ink);
    box(edge, 1.86, 0, 0.2, 3.72, 16.5, right ? 0x12303c : 0x401d2f);
    for (let k = 0; k < 3; k++) {
      const z = (k - 1) * 5.15,
        lo = [-8.2, -2.3, 2.3][k],
        hi = [-2.3, 2.3, 8.2][k];
      const tint = right ? [jade, 0x623936, 0x1a5364][k] : [0x2f3152, 0x66152d, 0x473124][k];
      const accent = right
        ? ['#bfffe2', '#ffd38e', '#71e2ff'][k]
        : ['#d4bdff', '#ff8787', '#ffcf91'][k];
      box(
        x,
        0.001,
        (lo + hi) / 2,
        7.6,
        0.02,
        hi - lo - 0.1,
        right && k === 2 ? 0x455a62 : 0x503332,
      );
      for (const [a, b] of [
        [lo, z - 1.25],
        [z + 1.25, hi],
      ]) {
        solid(jamb, (a + b) / 2, 0.17, b - a, 3.72, tint);
        for (let j = a + 0.14; j < b - 0.1; j += 0.29)
          box(jamb - side * 0.1, 1.82, j, 0.034, 3.6, 0.036, oak);
      }
      box(jamb, 3.16, z, 0.18, 1.1, 2.5, tint);
      for (const dir of [-1, 1]) {
        box(jamb, 1.33, z + dir * 1.24, 0.31, 2.66, 0.095, gold);
        box(jamb - side * 0.16, 1.31, z + dir * 1.24, 0.025, 2.6, 0.035, accent);
        box(edge - side * 0.13, 1.82, z + dir * 1.9, 0.06, 3.6, 0.056, accent);
      }
      box(jamb, 2.62, z, 0.33, 0.083, 2.58, gold);
      box(jamb, 0.025, z, 0.34, 0.035, 2.46, gold);
      panel(
        jamb - side * 0.19,
        3.05,
        z,
        2.63,
        0.68,
        facing,
        rooms[+right][k].toUpperCase(),
        ['REST','PRIVATE','UNWIND'][k],
      );
      panel(jamb + side * 0.12, 3.04, z, 2.6, 0.62, -facing, 'LOUNGE', 'BACK TO THE HOUSE');
      for (let i of [-1, 1]) {
        box(x, 3.58, z + i * 1.84, 7.48, 0.055, 0.06, accent);
        box(x, 3.54, z + i * 1.77, 7.48, 0.11, 0.09, oak);
      }
      lamp(side * 9.21, z, 2.91, accent);
    }
    for (const z of [-2.3, 2.3]) {
      solid(x, z, 7.86, 0.17, 3.68, side < 0 ? 0x542a2a : 0x224448);
      box(x, 0.12, z, 7.8, 0.19, 0.21, gold);
    }
  }
  // Moon suite, with reading lights and stitched bedding.
  rug(-10.4, -4.5, 5.44, 2.78, 0x423958);
  for (const z of [-6.49, -3.86]) {
    prop(-12.34, z, 3.22, 1.91, 0.47, 0x382239);
    box(-13.95, 0.98, z, 0.22, 1.97, 2.02, 0x363253);
    for (let i = -3; i <= 3; i++) box(-13.82, 1, z + i * 0.26, 0.05, 1.82, 0.025, gold);
    box(-12.3, 0.55, z, 3.1, 0.24, 1.91, cream);
    box(-11.81, 0.72, z, 2.09, 0.15, 1.99, 0x4f4c82);
    box(-11.2, 0.809, z, 0.42, 0.055, 2.01, 0xab6c64);
    for (let k of [-1, 1]) ball(-13.29, 0.78, z + k * 0.45, 0.435, 0.155, 0.425, cream);
  }
  prop(-13.28, -5.18, 1, 0.59, 0.68, oak);
  lamp(-13.27, -5.18, 1.68);
  plant(-9.99, -7.4);
  const oldStart=parent?.children.length||0;
  // The diary room has a broadcast camera, red recording lamp and fluted velvet wall.
  rug(-10.95, 0, 5, 3.47, 0x661529);
  for (let i = -10; i <= 10; i++)
    box(-14.07, 1.82, i * 0.201, 0.19, 3.61, 0.145, i % 2 ? 0x58122c : 0x811537);
  panel(-13.91, 2.16, 0, 3.4, 0.91, pi / 2, 'CONFESSION', 'O N   A I R');
  box(-8.3, 2.23, 0, 0.45, 0.27, 0.35, ink);
  box(-8.3, 2.88, 0, 0.07, 1.41, 0.07, gold);
  ball(-8.54, 2.23, 0, 0.1, 0.11, 0.11, 0x356678);
  ball(-8.51, 2.31, 0.14, 0.035, 0.035, 0.035, '#ff3b42');
  glow(-8.61, 2.31, 0.14, 0.44, 0xff3238);
  for (const z of [-1.72, 1.72]) plant(-12.54, z);
  const oldInterior=parent?.children.slice(oldStart);
  // Reading room with book spines, warm pools of light, and a low table.
  rug(-11, 5.3, 5, 3.68, 0x285347);
  for (const z of [2.74, 7.72]) {
    prop(-10.44, z, 4.38, 0.6, 2.73, oak);
    for (let n = 0; n < 4; n++) {
      const y = 0.31 + n * 0.59;
      box(-10.44, y, z, 4.5, 0.08, 0.82, gold);
      for (let i = 0; i < 16; i++) {
        const h = 0.28 + ((i * 13 + n * 31) % 19) * 0.012;
        box(
          -12.39 + i * 0.26,
          y + h / 2 + 0.04,
          z + (z < 4 ? 0.26 : -0.26),
          0.215,
          h,
          0.235,
          [jade, 0x913d3c, 0xd39053, 0x444373, 0x723440][(i + 3 * n) % 5],
        );
      }
    }
  }
  prop(-10.86, 5.18, 1.06, 2.14, 0.45, oak);
  box(-10.86, 0.49, 5.18, 1.12, 0.07, 2.23, ink);
  box(-10.8, 0.56, 5.37, 0.44, 0.06, 0.56, cream, 0.2);
  lamp(-10.86, 5.2, 2.24);
  // Kitchen with an island, stove, double fridge, backsplash and coffee service.
  prop(13.44, -5.24, 1.37, 5.32, 0.91, jade);
  box(13.41, 0.97, -5.24, 1.51, 0.14, 5.38, cream);
  for (let n = 0; n < 5; n++) {
    const z = -7.28 + n * 1.03;
    box(12.74, 0.48, z, 0.09, 0.78, 0.97, 0x2a6960);
    box(12.68, 0.77, z, 0.06, 0.024, 0.47, gold);
    box(13.76, 2.53, z, 0.84, 1.14, 0.97, 0x2a6960);
    box(13.68, 1.939, z, 0.86, 0.03, 0.94, pale);
  }
  prop(9.66, -7.37, 2.08, 1.32, 2.56, ink);
  for (const s of [-1, 1]) {
    box(9.66 + s * 0.51, 1.31, -6.68, 0.98, 2.49, 0.12, 0x7c9495);
    box(9.66 + s * 0.14, 1.24, -6.58, 0.033, 0.84, 0.08, ink);
    ring(13.31, 1.058, -5 + s * 0.32, 0.22, 0.026, ink);
  }
  prop(10.49, -4.61, 1.42, 2.54, 0.97, oak);
  box(10.49, 1, -4.61, 1.62, 0.13, 2.68, cream);
  tube(10.45, 1.13, -4.57, 0.32, 0.14, jade);
  for (let i = 0; i < 5; i++)
    ball(
      10.45 + 0.18 * Math.sin(i * 1.25),
      1.26,
      -4.57 + 0.18 * Math.cos(i * 1.25),
      0.117,
      0.11,
      0.104,
      i % 2 ? 0xf4a832 : 0xa61a1f,
    );
  lamp(10.44, -4.42, 2.31);
  // Dining room with booth, individual place settings and a suspended chandelier.
  rug(10.88, 0, 5.71, 3.78, 0x834135);
  prop(10.99, 0, 1.66, 2.88, 0.77, oak);
  box(10.99, 0.799, 0, 1.82, 0.125, 3.01, 0x9c603d);
  for (const z of [-0.96, 0, 0.96]) {
    for (let s of [-1, 1]) {
      tube(10.99 + s * 0.54, 0.88, z, 0.24, 0.05, cream);
      tube(10.99 + s * 0.54, 0.913, z, 0.19, 0.026, 0x2e4843);
      tube(10.99 + s * 0.34, 1, z - 0.28, 0.067, 0.24, gold);
    }
    prop(9.54, z, 0.61, 0.63, 0.48, jade);
    box(9.29, 0.77, z, 0.09, 0.71, 0.61, jade);
    lamp(11, z, 2.18);
  }
  panel(10.94, 2.08, -2.18, 3.27, 1.16, 0, 'THE LONG TABLE', 'S H A R E   /   S T R A T E G I S E');
  // The east terrace. Leave a path around the pool and to the sofa.
  solid(11.96, 5.18, 3.39, 3.59, 0.1, 0x099db1);
  for (let s of [-1, 1]) {
    box(11.96 + s * 1.72, 0.11, 5.18, 0.105, 0.095, 3.75, '#7de7ef');
    box(11.96, 0.11, 5.18 + s * 1.82, 3.42, 0.095, 0.105, '#7de7ef');
  }
  for (let i = 0; i < 42; i++)
    box(
      10.38 + ((i * 7.279) % 3.12),
      0.157,
      3.5 + ((i * 2.71) % 3.33),
      0.05 + (i % 5) * 0.066,
      0.014,
      0.025,
      i % 3 ? 0x89e8f2 : '#c9ffff',
    );
  plant(8.18, 3.04);
  plant(13.46, 7.6);

  return oldInterior;
}
