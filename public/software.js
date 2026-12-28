// A small CPU triangle renderer for browsers with hardware acceleration disabled.
// Uses the same scene graph, meshes, projected signs and collision world as WebGL.
import { Matrix4, Vector3 } from './lib/three.module.min.js';
const cap = (x) => (x < 0 ? 0 : x > 255 ? 255 : x | 0);
const rgb = (r, g, b) => 0xff000000 | cap(r) | (cap(g) << 8) | (cap(b) << 16);
const M = new Matrix4(),
  tmp = new Vector3(),
  textures = new WeakMap();
function texels(tex) {
  if (!tex || !tex.image || !tex.image.width) return;
  if (textures.has(tex)) return textures.get(tex);
  const img = tex.image.image || tex.image,
    c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const pen = c.getContext('2d');
  pen.drawImage(img, 0, 0);
  const info = {
    w: c.width,
    h: c.height,
    data: new Uint32Array(pen.getImageData(0, 0, c.width, c.height).data.buffer),
  };
  textures.set(tex, info);
  return info;
}
export function raster(canvas, scene, cam, floor, U, settings) {
  const ctx = canvas.getContext('2d', { alpha: false }),
    cache = new WeakMap();
  let W,
    H,
    F,
    hw,
    hh,
    zbuf,
    pix,
    norm,
    image,
    frame,
    dust,
    light,
    sky,
    quality,
    perf = 0,
    racing = false;
  const fog = [27, 46, 55],
    sz = 512,
    noise = U.dirt.value.image.data,
    near = 0.05;
  const V = new Array(6).fill(null).map(() => new Float64Array(5)),
    work = new Array(6).fill(null).map(() => new Float64Array(5));
  const stars = [],
    shadows = [];
  // Keep depth, albedo and normals of the architecture until the camera or broadcast changes.
  const shell = U.shell;
  let still = null;
  const staticShadows = [],
    staticLights = [];
  function resize() {
    quality = settings.quality;
    const area =
      quality === 'auto'
        ? racing
          ? perf
            ? 148000
            : 248000
          : perf
            ? 224000
            : 398000
        : [185000, 445000, 690000, 940000][Number(quality)];
    let ratio = innerWidth / innerHeight;
    W = Math.min(innerWidth, Math.round(Math.sqrt(area * ratio)));
    H = Math.round(W / ratio);
    hw = W / 2;
    hh = H / 2;
    canvas.width = W;
    canvas.height = H;
    F = cam.projectionMatrix.elements[5] * hh;
    zbuf = new Float32Array(W * H);
    pix = new Uint32Array(W * H);
    norm = new Uint32Array(W * H);
    still = null;
    image = ctx.createImageData(W, H);
    frame = new Uint32Array(image.data.buffer);
  }
  function meshData(g) {
    let cached = cache.get(g);
    if (cached) return cached;
    const col = g.attributes.color?.array,
      pos = g.attributes.position.array,
      count = pos.length / 3;
    const colors = new Uint32Array(count),
      ns = g.attributes.normal.array;
    for (let i = 0; i < count; i++) {
      if (col)
        colors[i] = rgb(
          col[i * 3] * 255 + 0.5,
          col[i * 3 + 1] * 255 + 0.5,
          col[i * 3 + 2] * 255 + 0.5,
        );
    }
    cached = {
      colors,
      ns,
      pos,
      count,
      uv: g.attributes.uv.array,
      tri: g.index?.array,
      trans: new Float32Array(count * 3),
      clip: new Uint8Array(count),
    };
    cache.set(g, cached);
    return cached;
  }
  // Scan horizontal spans. Store inverse depth to interpolate UVs in perspective.
  function rasterTriangle(x0, y0, z0, x1, y1, z1, x2, y2, z2, color, N, map, uv, i, j, k) {
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
    if (area > -0.065) return;
    const xa = Math.max(0, Math.ceil(Math.min(x0, x1, x2))),
      xb = Math.min(W - 1, Math.max(x0, x1, x2) | 0);
    const ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2))),
      yb = Math.min(H - 1, Math.max(y0, y1, y2) | 0);
    if (ya > yb || xa > xb) return;
    const iz = 1 / area;
    const ax = (y2 - y0) * iz,
      ay = (x0 - x2) * iz,
      bx = (y0 - y1) * iz,
      by = (x1 - x0) * iz;
    const dx = ax * (z1 - z0) + bx * (z2 - z0),
      dy = ay * (z1 - z0) + by * (z2 - z0);
    const v01 = (x1 - x0) / (y1 - y0 || 0.00001),
      v02 = (x2 - x0) / (y2 - y0 || 0.00001),
      v12 = (x2 - x1) / (y2 - y1 || 0.00001);
    const u0 = map ? uv[i * 2] * z0 : 0,
      u1 = map ? uv[j * 2] * z1 - u0 : 0,
      u2 = map ? uv[k * 2] * z2 - u0 : 0;
    const w0 = map ? uv[i * 2 + 1] * z0 : 0,
      w1 = map ? uv[j * 2 + 1] * z1 - w0 : 0,
      w2 = map ? uv[k * 2 + 1] * z2 - w0 : 0;
    for (let y = ya; y <= yb; y++) {
      const line1 = y0 < y !== y1 < y,
        line2 = y0 < y !== y2 < y;
      if (!line1 && !line2) continue;
      const l = line1 ? x0 + (y - y0) * v01 : x1 + (y - y1) * v12;
      const r = line2 ? x0 + (y - y0) * v02 : x1 + (y - y1) * v12;
      const a = Math.max(xa, Math.ceil(Math.min(l, r) - 0.002)),
        b = Math.min(xb, (Math.max(l, r) + 0.002) | 0);
      let z = z0 + (a - x0) * dx + (y - y0) * dy,
        off = y * W + a;
      for (let x = a; x <= b; x++, off++, z += dx) {
        if (z <= zbuf[off]) continue;
        if (map) {
          const l1 = (x - x0) * ax + (y - y0) * ay,
            l2 = (x - x0) * bx + (y - y0) * by;
          let tx = Math.min(map.w - 1, Math.max(0, (((u0 + l1 * u1 + l2 * u2) / z) * map.w) | 0));
          let ty = Math.min(
            map.h - 1,
            Math.max(0, ((1 - (w0 + l1 * w1 + l2 * w2) / z) * map.h) | 0),
          );
          color = map.data[tx + map.w * ty];
        }
        pix[off] = color;
        norm[off] = N;
        zbuf[off] = z;
      }
    }
  }
  const uvClip = new Float64Array(10);
  function trim(P, uv, i, j, k, c, n, m) {
    for (let l = 0; l < 3; l++) {
      const v = V[l],
        a = l === 0 ? i : l === 1 ? j : k;
      v[0] = P[a * 3];
      v[1] = P[a * 3 + 1];
      v[2] = P[a * 3 + 2];
      v[3] = uv[a * 2];
      v[4] = uv[a * 2 + 1];
    }
    let count = 0;
    for (let l = 0; l < 3; l++) {
      const a = V[l],
        b = V[(l + 1) % 3];
      if (a[2] >= near) work[count++].set(a);
      if (a[2] < near !== b[2] < near) {
        let t = (near - a[2]) / (b[2] - a[2]);
        const v = work[count++];
        for (let r = 0; r < 5; r++) v[r] = a[r] + t * (b[r] - a[r]);
      }
    }
    for (let a = 0; a < count; a++) {
      const v = work[a];
      v[2] = 1 / v[2];
      v[0] = hw + v[0] * F * v[2];
      v[1] = hh - v[1] * F * v[2];
      uvClip[a * 2] = v[3];
      uvClip[a * 2 + 1] = v[4];
    }
    for (let j = 1; j < count - 1; j++) {
      let a = work[0],
        b = work[j],
        d = work[j + 1];
      rasterTriangle(
        a[0],
        a[1],
        a[2],
        b[0],
        b[1],
        b[2],
        d[0],
        d[1],
        d[2],
        c,
        n,
        m,
        uvClip,
        0,
        j,
        j + 1,
      );
    }
  }
  function drawMesh(o) {
    if (o === floor) return;
    if (o.isSprite) {
      stars.push(o);
      return;
    }
    if (!o.isMesh || o.material.side === 1) return;
    if (o.material.transparent) {
      shadows.push(o);
      return;
    }
    const g = o.geometry;
    // Cull furniture behind the solid partitions separating the side rooms.
    if (!o.matrixAutoUpdate) {
      const m = o.matrixWorld.elements,
        cx = cam.position.x,
        cz = cam.position.z;
      const x = m[12],
        z = m[14];
      if (
        Math.abs(x) > 7.16 &&
        Math.abs(cx) < 6.41 &&
        Math.abs(m[0]) < 2.8 &&
        Math.abs(m[10]) < 2.4
      ) {
        const f = (Math.sign(x) * 6.62 - cx) / (x - cx);
        const at = cz + (z - cz) * f;
        const reach =
          Math.abs(m[10]) * 0.54 +
          Math.abs(m[2]) * 0.54 +
          Math.abs(m[8]) * 0.54 +
          Math.abs((m[0] * (z - cz)) / (x - cx)) * 0.54;
        if (Math.abs(at - Math.round(at / 5.15) * 5.15) > 1.34 + reach) return;
      }
    }
    if (!g.boundingSphere) g.computeBoundingSphere();
    const sphere = g.boundingSphere;
    const e = M.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld).elements,
      R = o.matrixWorld.elements;
    tmp.copy(sphere.center).applyMatrix4(M);
    const rad = sphere.radius * o.matrixWorld.getMaxScaleOnAxis();
    if (
      tmp.z > rad ||
      Math.abs(tmp.x) > ((rad - tmp.z) * hw) / F + rad ||
      Math.abs(tmp.y) > ((rad - tmp.z) * hh) / F + rad
    )
      return;
    if (tmp.z < -0.3 && rad * F < -tmp.z * (racing ? 1.85 : 0.88)) return;
    const { ns, pos, count, uv, tri, trans: P, clip } = meshData(g);
    const mat = o.material,
      shader = mat.isMeshStandardMaterial,
      paint = mat.map ? 1 : 0;
    const map = texels(mat.map);
    const hex = mat.color.getHex(),
      flat = rgb(hex >> 16, (hex >> 8) & 255, hex & 255);
    for (let i = 0; i < count; i++) {
      const j = i * 3,
        x = pos[j],
        y = pos[j + 1],
        z = pos[j + 2],
        a = e[0] * x + e[4] * y + e[8] * z + e[12],
        b = e[1] * x + e[5] * y + e[9] * z + e[13],
        d = -(e[2] * x + e[6] * y + e[10] * z + e[14]);
      P[j] = a;
      P[j + 1] = b;
      P[j + 2] = d;
      clip[i] =
        (d < near ? 1 : 0) |
        (a * F < -hw * d ? 2 : 0) |
        (a * F > hw * d ? 4 : 0) |
        (b * F < -hh * d ? 8 : 0) |
        (b * F > hh * d ? 16 : 0);
    }
    for (let l = 0; l < (tri ? tri.length : count); l += 3) {
      const i = tri ? tri[l] : l,
        j = tri ? tri[l + 1] : l + 1,
        k = tri ? tri[l + 2] : l + 2;
      if (clip[i] & clip[j] & clip[k]) continue;
      const a = i * 3,
        b = j * 3,
        c = k * 3;
      const nx = ns[a],
        ny = ns[a + 1],
        nz = ns[a + 2];
      const X = 127 + (nx * R[0] + ny * R[4] + nz * R[8]) * 126,
        Y = 127 + (nx * R[1] + ny * R[5] + nz * R[9]) * 126,
        Z = 127 + (nx * R[2] + ny * R[6] + nz * R[10]) * 126;
      const L = 126 / Math.max(1, Math.sqrt((X - 127) ** 2 + (Y - 127) ** 2 + (Z - 127) ** 2));
      const N = shader
        ? (127 + (X - 127) * L) |
          0 |
          (((127 + (Y - 127) * L) | 0) << 8) |
          (((127 + (Z - 127) * L) | 0) << 16) |
          (paint === 1 ? 0x1000000 : paint === -1 ? 0x2000000 : 0)
        : 0;
      if ((clip[i] | clip[j] | clip[k]) & 1) {
        trim(P, uv, i, j, k, flat, N, map);
        continue;
      }
      const q = 1 / P[a + 2],
        r = 1 / P[b + 2],
        s = 1 / P[c + 2];
      rasterTriangle(
        hw + P[a] * F * q,
        hh - P[a + 1] * F * q,
        q,
        hw + P[b] * F * r,
        hh - P[b + 1] * F * r,
        r,
        hw + P[c] * F * s,
        hh - P[c + 1] * F * s,
        s,
        flat,
        N,
        map,
        uv,
        i,
        j,
        k,
      );
    }
  }
  // Interior lights evaluated in world space after the depth pass.
  function shade(roof, t) {
    const e = cam.matrixWorld.elements,
      px = e[12],
      py = e[13],
      pz = e[14];
    for (let y = 0; y < H; y++) {
      const sy = (hh - y) / F,
        rx = e[4] * sy - e[8],
        ry = e[5] * sy - e[9],
        rz = e[6] * sy - e[10];
      for (let x = 0; x < W; x++) {
        const i = y * W + x,
          sx = (x - hw) / F,
          vx = e[0] * sx + rx,
          vy = e[1] * sx + ry,
          vz = e[2] * sx + rz;
        let Z = zbuf[i],
          ground = vy < -0.0001 && -vy / py > Z;
        if (!ground && !Z) {
          frame[i] = rgb(18, 9, 27);
          continue;
        }
        if (ground) Z = -vy / py;
        const d = 1 / Z,
          X = px + d * vx,
          Y = py + d * vy,
          J = pz + d * vz,
          ax = Math.abs(X),
          az = Math.abs(J);
        const col = pix[i],
          N = norm[i],
          nx = ((N & 255) - 127) / 126,
          ny = (((N >> 8) & 255) - 127) / 126,
          nz = (((N >> 16) & 255) - 127) / 126;
        const raw =
          noise[
            (((((X + Y * 0.41) * 97) | 0) & 511) + ((((J + Y * 0.82) * 97) | 0) & 511) * 512) * 4
          ] / 255;
        let r, g, b;
        if (ground) {
          zbuf[i] = Z;
          const tile =
            Math.min(Math.abs(X * 2 - Math.round(X * 2)), Math.abs(J * 2 - Math.round(J * 2))) <
            0.006;
          const line =
            Math.abs(Math.sqrt(X * X + (J + 2) ** 2) - 3.86) < 0.035 || Math.abs(ax - 5.53) < 0.033;
          const spot =
            55 / (1 + (ax - 4.8) ** 2 + (az - 3) ** 2) +
            88 / (1 + 0.5 * X * X + 0.34 * (J + 2) ** 2);
          const sky = 1 / (1 + (ax - 8) ** 2),
            sx2 = Math.max(0, Math.min(W - 1, x + (((raw - 0.5) * 3) | 0)));
          const ry2 = Math.round(2 * (hh + (F * ry) / Math.max(0.3, e[5])) - y + (raw - 0.5) * 6);
          const ref = ry2 >= 0 && ry2 < y ? frame[ry2 * W + sx2] : 0;
          const k = (tile ? 0.46 : 1) * (0.83 + raw * 0.22);
          r = (26 + spot + (line ? 175 : 0)) * k + (ref & 255) * 0.31;
          g = (14 + spot * 0.52 + (line ? 118 : 0) + sky * 28) * k + ((ref >> 8) & 255) * 0.28;
          b = (23 + spot * 0.25 + (line ? 52 : 0) + sky * 55) * k + ((ref >> 16) & 255) * 0.32;
        } else if (!N) {
          frame[i] = col;
          continue;
        } else {
          let dx = (ax < 3 ? 0 : Math.sign(X) * (ax > 7.3 ? 10.7 : 5.6)) - X,
            dy = 4.1 - Y,
            dz = (az < 2.4 ? 0 : Math.sign(J) * 4) - J;
          const len = dx * dx + dy * dy + dz * dz + 0.1;
          const a =
            ((0.45 + Math.max(0, (dx * nx + dy * ny + dz * nz) / Math.sqrt(len))) * 12) / (len + 6);
          const warm = 2.5 / (1.9 + (ax - 4.8) ** 2 + 0.45 * (Y - 2) ** 2 + (az - 5.3) ** 2);
          const cool = 1.2 / (1.55 + (ax - 7) ** 2 + (az - 1) ** 2);
          const oc = 0.61 + 0.39 * Math.min(1, Y * 3);
          let k = (0.948 + 0.083 * raw) * oc;
          if (N & 0x1000000) k = 1.05;
          const fill = 0.5 + 0.16 * ny;
          r = (col & 255) * (fill + 1.09 * a + warm) * k;
          g = ((col >> 8) & 255) * (fill + 0.83 * a + warm * 0.19 + cool * 0.54) * k;
          b = ((col >> 16) & 255) * (fill + 0.79 * a + warm * 0.31 + cool + 0.08) * k;
        }
        if (roof) {
          const point = roof.path[roof.index];
          const glow = 1 / (1 + 1.4 * ((X - point[0]) ** 2 + (J - point[1]) ** 2 + Y * Y));
          const hazard = roof.beam ? 1 / (1 + 15 * ((J - roof.beamZ) ** 2 + Y * Y)) : 0;
          r = r * 0.54 + glow * 237 + hazard * 212;
          g = g * 0.71 + glow * 168;
          b = b * 1.24 + 19 + glow * 46;
        }
        const haze = 1 / (1 + 0.0013 * d * d);
        frame[i] = rgb(36 + (r - 36) * haze, 12 + (g - 12) * haze, 29 + (b - 29) * haze);
      }
    }
  }
  function render(run, p, t) {
    const t0 = performance.now();
    if (!W || quality !== settings.quality || racing !== !!run.race) {
      racing = !!run.race;
      resize();
    }
    stars.length = shadows.length = 0;
    scene.updateMatrixWorld(false);
    const matrix = cam.matrixWorld.elements;
    const unchanged =
      still &&
      still.banner === U.screen.material.map &&
      matrix.every((n, i) => n === still.matrix[i]);
    if (unchanged) {
      zbuf.set(still.depth);
      pix.set(still.color);
      norm.set(still.normal);
      stars.push(...staticLights);
      shadows.push(...staticShadows);
    } else {
      zbuf.fill(0);
      shell.traverseVisible(drawMesh);
      if (!racing && !p.moving) {
        still ??= {
          matrix: [],
          depth: new Float32Array(zbuf.length),
          color: new Uint32Array(pix.length),
          normal: new Uint32Array(norm.length),
        };
        still.depth.set(zbuf);
        still.color.set(pix);
        still.normal.set(norm);
        still.matrix = matrix.slice();
        still.banner = U.screen.material.map;
        staticLights.length = staticShadows.length = 0;
        staticLights.push(...stars);
        staticShadows.push(...shadows);
      }
    }
    for (const o of scene.children) if (o !== shell) o.traverseVisible(drawMesh);
    shade(run.race, t);
    ctx.putImageData(image, 0, 0);
    for (let sh of shadows) {
      tmp.setFromMatrixPosition(sh.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
      if (tmp.z > -0.55) continue;
      let w = F / -tmp.z,
        h = hw + w * tmp.x,
        j = hh - w * tmp.y;
      if (Ztest(h, j, -tmp.z)) continue;
      ctx.save();
      ctx.translate(h, j);
      ctx.scale(sh.scale.x * w, sh.scale.y * w * Math.min(0.76, p.height / -tmp.z));
      ctx.drawImage(sh.material.map.image, -0.5, -0.5, 1, 1);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let o of stars) {
      tmp.setFromMatrixPosition(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
      if (tmp.z > -0.4) continue;
      const s = F / -tmp.z,
        x = hw + tmp.x * s,
        y = hh - tmp.y * s;
      if (Ztest(x, y, -tmp.z)) continue;
      const hex = o.material.color.getHexString(),
        g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.5);
      g.addColorStop(0, '#' + hex);
      g.addColorStop(0.32, '#' + hex + '57');
      g.addColorStop(1, '#' + hex + '00');
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s * o.scale.x, s * o.scale.y);
      ctx.globalAlpha = o.material.opacity;
      ctx.fillStyle = g;
      ctx.fillRect(-0.5, -0.5, 1, 1);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (settings.quality === 'auto' && !perf && performance.now() - t0 > 65 && ++slow > 3) {
      perf = 1;
      resize();
    }
  }
  function Ztest(x, y, z) {
    return x < 0 || x >= W || y < 0 || y >= H || zbuf[(y | 0) * W + (x | 0)] > 1 / (z - 0.24);
  }
  let slow = 0;
  return { render, resize };
}
