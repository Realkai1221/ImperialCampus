// The two façades meeting at the west end of Dangoor Plaza. Dimensions and sources in docs/lawn.md.
import * as THREE from 'three';
import { BOX, BuildingBuilder, mergeParts, part, rgb } from './geom.js';

const PANEL_UV = BOX.toNonIndexed().getAttribute('uv');
const LIBRARY = 'Abdus Salam Library';
const SHERFIELD = 'Sherfield Building';
const DARK = '#302d30', ALLOY = '#b7bdc0', CHARCOAL = '#38404a';
const atGround = (data, name) => data.buildings.find(b => !b.m && data.facades?.[b.fs]?.name === name);

// The rounded vestibule is part of the mapped outline, but only three screens high.
// Behind it the upper north wing steps back by about 6 m in the laser scan. The original
// footprint still blocks feet and cameras. Each array below is separate from the collider.
export function prepareLawn(data) {
  const b = atGround(data, LIBRARY);
  if (!b) return;
  const r = b.r[0];
  const i = r.findIndex((x, j) => j % 2 === 0 && x === -69.8 && r[j + 1] === -1.5);
  if (i < 0 || r[i + 16] !== -68.4 || r[i + 17] !== 7) return;
  if (r[i - 2] !== -72 || r[i - 1] !== -19.7) return;
  b.r = [r.slice(0, i - 2).concat([-78.2, -18.94, -74.9, 7.8], r.slice(i + 16)), ...b.r.slice(1)];
}

// One texture for the two fascias and the three notices on the library glazing.
function lettering() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  function line(text, x, y, size, colour) {
    ctx.fillStyle = colour;
    ctx.font = '600 ' + size + 'px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(text, x, y);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#234eaa'; ctx.fillRect(0, 0, 1024, 128);
  line(LIBRARY, 512, 87, 65, '#ffffff');
  ctx.fillStyle = DARK; ctx.fillRect(0, 128, 1024, 128);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  line('SHERFIELD  BUILDING', 512, 212, 55, '#ffffff');
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    const x = i * 192, ink = i === 0 ? '#233e52' : '#ffffff';
    ctx.fillStyle = ['#b5dace', '#554071', '#283b73'][i];
    ctx.fillRect(x, 256, 192, 256);
    line('IMPERIAL', x + 16, 291, 24, ink);
    ctx.fillStyle = ink; ctx.fillRect(x + 16, 302, 160, 2);
    line('Library', x + 16, 335, 23, ink);
    line('Services', x + 16, 361, 23, ink);
    line(['Collections', 'Study spaces', 'Get support'][i], x + 16, 480, 19, ink);
    ctx.fillStyle = ['#68ab9d', '#af7fba', '#4a76c2'][i];
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 16 + k * 27, 432 - k * 7, 21, 20 + k * 7);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0xffffff });
}

// Speckles in the exposed aggregate are fixed to the panels and mipmapped at distance.
function concrete() {
  let seed = 4157;
  const pixels = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const tone = 142 + (seed >>> 25) * 0.88;
    pixels.set([tone, tone, tone, 255], i);
  }
  const map = new THREE.DataTexture(pixels, 128, 128);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map, vertexColors: true });
}

// Local right, up, out coordinates measured from each elevation, as seen from the lawn.
function frame(batch, x, y, z, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const at = (u, h, v) => ({ x: x + u * c + v * s, y: y + h, z: z - u * s + v * c });
  const box = (hex, u, h, v, sx, sy, sz, turn = 0) =>
    batch.solid.push(part(BOX, hex, { ...at(u, h, v), ry: a + turn, sx, sy, sz }));
  function slab(hex, u, h, v, sx, sy, sz) {
    const g = part(BOX, hex, { ...at(u, h, v), ry: a, sx, sy, sz });
    const uv = PANEL_UV.clone();
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sx * 0.62, uv.getY(k) * sy * 0.62);
    g.setAttribute('uv', uv);
    batch.stone.push(g);
  }
  // Use the world's existing reflection and night-window shader. Keep the transoms in relief.
  function glass(left, right, bottom, top, v, bays, tint = '#304355') {
    const bb = batch.glass, col = rgb(tint);
    const bay = (right - left) / bays, fh = Math.max(2, top - bottom);
    const seed = Math.round(bottom + 2 * x);
    bb.useSpec({ bay, ww: 1, y0: 0, y1: 1, c2: tint });
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const p = at(i ? right : left, j ? top : bottom, v);
      bb.v(p.x, p.y, p.z, s, 0, c, col, (seed + i * bays) * bay, (1.02 + j * 0.96) * fh, fh, 7, fh * 3);
    }
  }
  function sign(row, u, h, v, width, height) {
    const [x0, y0, w, b] = row < 2 ? [0, row * 128, 1024, 128] : [(row - 2) * 192, 256, 192, 256];
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const p = at(u + (i - 0.5) * width, h + (j - 0.5) * height, v);
      batch.positions.push(p.x, p.y, p.z);
      batch.uv.push((x0 + 2 + i * (w - 4)) / 1024, 1 - (y0 + 2 + (1 - j) * (b - 4)) / 512);
    }
  }
  return { box, slab, glass, at, sign, a };
}

function libraryWing(f, left, right, north, top, low) {
  const { box, glass, slab } = f;
  const mid = (left + right) / 2, width = right - left;
  const bays = north ? 13 : 18, step = width / bays;
  const cap = north ? 13.4 : 14.0;
  // The dark continuous ground storey and the narrow, recessed windows above.
  box(DARK, mid, 1.9, 0.035, width, 4.2, 0.14);
  glass(left, right, 0.28, 3.36, 0.12, bays);
  glass(left, right, 4.83, cap - 1.05, 0.08, bays, '#1b252c');
  slab('#ded6ca', mid, 4.42, 0.16, width, 1.07, 0.33);
  slab('#e2dbd1', mid, cap - 0.54, 0.16, width, 1.06, 0.33);
  if (north) glass(left, right, cap, 16.63, 0.08, bays);
  for (let i = 0; i <= bays; i++) {
    const u = left + i * step;
    box(DARK, u, 1.83, 0.17, 0.105, 3.32, 0.13);
    if (i === bays) continue;
    const colour = ['#dbd4c6', '#e2dbcf', '#ddd4c4'][i % 3];
    const end = i === 0 || i === bays - 1;
    const cx = u + step * 0.5 + (i === 0 ? -0.08 : i === bays - 1 ? 0.08 : 0);
    const faceWidth = step - (end ? 0.21 : 0.37);
    const h = (cap - 6.06) / 2;
    for (let j = 0; j < 2; j++) slab(colour, cx, 4.97 + h * (j + 0.5), 0.16, faceWidth, h - 0.025, 0.33);
    if (north) slab('#766f67', cx, 14.99, 0.15, faceWidth, 3.15, 0.31);
    if (!low) {
      box('#faf1e1', u, 4.43, 0.332, 0.025, 1.04, 0.024);
      box('#faf1e1', u, cap - 0.54, 0.332, 0.025, 1.04, 0.024);
    }
  }
  for (const y of [5.34, 6.78, 8.48, 10.2, 11.8]) box(CHARCOAL, mid, y, 0.12, width, 0.069, 0.065);
  if (north) slab('#756e68', mid, 15.94, 0.21, width, 1.28, 0.25);
  // The southern wing has two levels of reflective glazing, the northern end only one exposed.
  const glassBase = north ? 16.55 : cap;
  const seam = glassBase + 2.68;
  if (!north) {
    glass(left, right, glassBase, seam, 0.16, bays);
    box('#c3c8c9', mid, seam, 0.18, width, 0.39, 0.27);
  }
  glass(left, right, north ? glassBase : seam + 0.16, top - 0.48, 0.165, bays);
  for (let i = 0; i <= bays; i++) {
    const u = left + i * step;
    box(i % 2 ? '#3b4147' : ALLOY, u, (top + glassBase) / 2, 0.19, 0.05, top - glassBase, 0.09);
    if (north && i % 2 === 0) {
      box(ALLOY, u, top + 0.55, -0.25, 0.08, 1.1, 0.09);
      box(ALLOY, u, top + 1.05, -1.27, 0.08, 0.08, 2.1);
    }
  }
  if (north) box(ALLOY, mid, top + 1.05, -0.25, width, 0.09, 0.11);
  box('#e2e4e3', mid, top - 0.22, 0.13, width, 0.55, 0.43);
  box(ALLOY, mid, glassBase, 0.18, width, 0.09, 0.44);
}

function vestibule(batch, f, low) {
  const { box, at, sign } = f;
  box(DARK, 0, 1.85, -2.55, 8.1, 4.1, 4.95);
  box('#263940', 0, 9.42, -2.74, 7.98, 11.12, 4.89);
  // The blue name also appears on the north return, above the entry from the plaza.
  const faces = [f];
  for (const side of [-1, 1]) {
    const p = at(side * 4.21, 0, -2.6);
    faces.push(frame(batch, p.x, p.y, p.z, f.a + side * Math.PI / 2));
  }
  faces.forEach(({ box, sign, glass }, side) => {
    const w = side ? 2.02 : 3.55, n = side ? 4 : 5;
    box(DARK, 0, 3.43, -0.05, w * 2, 0.94, 0.26);
    glass(-w, w, -0.16, 3.0, 0.045, n, '#162328');
    box(DARK, 0, 0.095, 0.07, w * 2, 0.18, 0.095);
    for (let i = 0; i <= n; i++) box('#212529', w * (2 * i / n - 1), 1.48, 0.085, 0.065, 3.03, 0.09);
    if (side !== 1) sign(0, 0, 3.44, 0.093, 2 * w - 0.04, 0.86);
    glass(-w, w, 3.9, 14.98, -0.18, n);
    for (const h of [3.92, 7.6, 11.3, 15.0]) {
      box('#474b4d', 0, h, 0.027, w * 2, 0.078, 0.52);
      box('#acb8b7', 0, h - 0.14, -0.185, w * 2, 0.16, 0.11);
    }
    // Each pale glass blade has an exposed thin edge and a deeper, darker return.
    const count = side ? 19 : 34;
    for (let i = 0; i < count; i++) {
      const u = w * (2 * (i + 0.5) / count - 1);
      box('#96c2c0', u, 9.46, 0.052, 0.069, 11.1, 0.405, 0.095);
      if (!low) box('#c2dfda', u + 0.019, 9.46, 0.255, 0.048, 11.08, 0.02);
    }
  });
  for (const side of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) * Math.PI / 12, u = side * (3.55 + Math.sin(t) * 0.66), v = -0.63 + Math.cos(t) * 0.66;
      box('#223438', u, 1.44, v, 0.21, 3.12, 0.16, side * t);
      box(DARK, u, 3.43, v, 0.225, 0.94, 0.2, side * t);
      box('#54797e', u, 9.43, v - 0.14, 0.23, 11.1, 0.19, side * t);
      box('#a5cbca', u, 9.46, v, 0.091, 11.1, 0.4, side * t);
    }
  }
  box('#536365', 0, 14.95, -2.5, 7.95, 0.12, 4.8);
  for (const h of [3.95, 7.61, 11.31, 15.01]) box('#454d51', 0, h, 0.27, 7.22, 0.076, 0.032);
  for (let i = 0; i < 3; i++) sign(2 + i, -2.83 + i * 2.83, 1.5, 0.061, 0.69, 0.94);
  for (const side of [-1, 1]) {
    const face = faces[side === 1 ? 2 : 1];
    face.box('#21262b', 0, 2.45, 0.096, 2.09, 0.105, 0.105);
    for (const d of [-1, 1]) face.box(ALLOY, d * 0.105, 1.14, 0.165, 0.032, 0.53, 0.048);
  }
}

function forecourt(world, f) {
  const { box, glass, sign, at } = f;
  // The ground-level link fills the gap between the two wings. The corner door serves Sherfield.
  box(DARK, 8.8, 1.81, -7.79, 27, 4.14, 6.23);
  box('#797976', 8.8, 3.86, -7.74, 27.1, 0.16, 6.36);
  box(DARK, 13.25, 3.46, -4.55, 18.2, 0.96, 0.29);
  glass(4.12, 22.2, 0.06, 3, -4.61, 10);
  for (let i = 0; i <= 10; i++) box(DARK, 4.12 + i * 1.8, 1.5, -4.57, 0.073, 3.03, 0.13);
  box(DARK, 19.22, 3.49, -3.48, 6.05, 1.01, 2.44);
  sign(1, 19.22, 3.47, -2.25, 5.62, 0.83);
  for (let i = 0; i < 10; i++) box(ALLOY, 16.5 + i * 0.6, 2.95, -3.43, 0.049, 0.055, 2.16);
  for (const u of [18.25, 19.27, 20.3]) box(ALLOY, u, 1.22, -4.46, 0.055, 2.5, 0.07);
  box(ALLOY, 19.27, 2.43, -4.48, 2.1, 0.08, 0.11);
  box(ALLOY, 19.27, 1.17, -4.41, 1.93, 0.044, 0.06);
  for (let i = 0; i < 4; i++) box('#aed4db', 5.8 + 2.73 * i, 1.1, -4.54, 2.69, 0.34, 0.04);
  // Slatted seats along the glazed bay. Leave the two mapped side approaches clear.
  const low = world.quality === 'low';
  for (const u of [-4.05, -2.03, 0, 2.03, 4.05]) {
    const p = at(u, 0, 2.73), h = world.surfaceAt(p.x, p.z) - p.y;
    const seat = (x, y, z, sx, sy, sz) => box('#686568', x + u, y + h, z + 2.73, sx, sy, sz);
    for (const s of [-0.86, 0.86]) {
      seat(s, 0.48, -0.25, 0.066, 0.99, 0.063);
      seat(s, 0.32, 0.22, 0.066, 0.68, 0.065);
      seat(s, 0.67, 0, 0.071, 0.05, 0.6);
    }
    seat(0, 0.45, 0, 1.78, 0.08, 0.53);
    seat(0, 0.96, -0.25, 1.77, 0.078, 0.072);
    const count = low ? 9 : 17;
    for (let k = 0; k < count; k++) seat((k + 0.5) * 1.66 / count - 0.83, 0.71, -0.24, 1.24 / count, 0.47, 0.04);
  }
  const shrubs = [], greens = ['#799348', '#587d47', '#536339', '#758345', '#386238'];
  for (let i = 0; i < 28; i++) {
    const u = -6.85 - i * 1.07;
    for (const v of [-3.2, -2.28, -1.6]) {
      const p = at(u + 0.31 * Math.sin(3 * i + v), 0, v);
      const ground = world.surfaceAt(p.x, p.z);
      const r = 0.61 + 0.17 * Math.cos(1.5 * i + v);
      shrubs.push([p.x, ground + 0.37, p.z, r, greens[i % 5]]);
      if (i % 3 === 0 && v === -3.2) {
        for (let j = 0; j < 4; j++) shrubs.push([p.x, ground + 0.88 + j * 0.38, p.z,
          0.68 - j * 0.092, i % 2 ? '#344c2f' : '#803f4c']);
      }
      if (!low && v === -1.6) for (let j = 0; j < 4; j++) {
        const q = at(u + j * 0.21, 0, v + 0.5);
        shrubs.push([q.x, ground + 0.55 + 0.2 * Math.sin(i + j), q.z, 0.13, i % 3 ? '#bbad6a' : '#d7d8a2']);
      }
    }
  }
  world.addShrubs(shrubs);
}

function sherfield(batch, world, b) {
  const base = world.surfaceAt(-46, -21);
  const { box, glass, slab, at, a } = frame(batch, -72, base, -19.7, Math.atan2(17.4, 141.3));
  const length = Math.hypot(97.4, 12), mid = length / 2;
  const top = Math.max(...world.data.buildings.filter(p => p.fs === b.fs && p.m && p.m < b.h)
    .map(p => p.h + (p.b || 0)), (b.b || 0) + b.h);
  const cap = top - base;
  // The stepped raster outline of the upper storey is set behind a straight curtain wall.
  box('#74777a', mid, cap - 1.99, -1.75, length, 4.14, 3.49);
  box('#a5a5a1', mid, cap - 0.056, -2, length, 0.14, 4.45);
  slab('#cac7bc', mid, cap - 0.36, 0.09, length, 0.77, 0.45);
  const head = cap - 0.72, sill = 8.26, step = (head - sill) / 3;
  for (let i = 0; i < 3; i++) {
    const h = sill + step * i;
    glass(0, length, h + 0.63, h + step - 0.5, 0.071, 64);
    box('#35414a', mid, h + 0.07, 0.068, length, 1.12, 0.135);
    for (const y of [h + 0.63, h + 1.77, h + step - 0.5]) box('#8d9398', mid, y, 0.129, length, 0.046, 0.12);
  }
  box(CHARCOAL, mid, head - 0.21, 0.081, length, 0.44, 0.18);
  const bay = length / 64;
  for (let i = 0; i <= 64; i++) {
    const u = bay * i;
    box('#49525b', u, (head + sill) / 2, 0.17, 0.11, head - sill, 0.22);
    if (world.quality !== 'low') box('#aaa7a1', u, (head + sill) / 2, 0.285, 0.049, head - sill, 0.035);
  }
  // The single projecting balcony interrupts the top row near the library.
  const centre = bay * 17.5;
  slab('#c9c7be', centre, head - step + 0.59, 1.64, bay * 5, 1.34, 0.18);
  box('#827f76', centre, head - step, 0.78, bay * 5, 0.21, 1.83);
  for (const d of [-1, 1]) box('#aaa79e', centre + d * (bay * 2.5 - 0.08), head - step + 0.6,
    0.85, 0.16, 1.3, 1.6);
  // Projecting ribbon windows over the existing recessed colonnade. The lower ventilators open out.
  const start = bay * 4, w = length - start, m = start + w / 2;
  box('#686964', m, 6.1, 0.31, w, 4.08, 0.74);
  glass(start, length, 4.19, 4.97, 0.698, 60);
  glass(start, length, 5.54, 7.99, 0.7, 60);
  slab('#bfbaae', m, 8.18, 0.53, w, 0.53, 1.18);
  box('#efeeeb', m, 4.03, 0.42, w, 0.34, 0.93);
  box('#e9e9e6', m, 5.32, 0.44, w, 0.77, 0.93);
  box(ALLOY, m, 7.46, 0.75, w, 0.085, 0.18);
  glass(0, start, 4.16, 8.28, 0.07, 4);
  for (let i = 0; i <= 60; i++) {
    const u = start + bay * i;
    box(ALLOY, u, 6.86, 0.75, 0.068, 2.33, 0.15);
    box('#7f8c92', u, 4.54, 0.75, 0.055, 0.75, 0.12);
    if (i % 4 === 1) {
      box('#3b4248', u + bay / 2, 4.56, 0.75, bay - 0.065, 0.68, 0.086);
      if (world.quality !== 'low') for (let j = 0; j < 7; j++) {
        box('#7d888e', u + bay / 2, 4.28 + 0.091 * j, 0.813, bay - 0.08, 0.029, 0.047);
      }
    }
    if (i % 5 === 0) batch.lights.push(part(BOX, '#fff3dc', {
      ...at(u - 0.52, 4.01, -1.13), ry: a, sx: 0.62, sy: 0.043, sz: 0.2,
    }));
  }
}

export function buildLawn(world, data) {
  const group = new THREE.Group();
  group.name = 'Queen’s Lawn and Dangoor Plaza';
  const b = atGround(data, LIBRARY), sh = atGround(data, SHERFIELD);
  if (!b || !sh) return group;
  const batch = { solid: [], stone: [], lights: [], glass: new BuildingBuilder(), positions: [], uv: [] };
  const low = world.quality === 'low';
  const base = world.surfaceAt(-64.45, 1.8), top = (b.b || 0) + b.h - base;
  const bay = frame(batch, -64.65, base, 1.8, 1.694);
  const wing = (x, z, dx, dz, north) => {
    const f = frame(batch, x, base, z, Math.atan2(-dz, dx));
    libraryWing(f, 0, Math.hypot(dx, dz), north, top, low);
  };
  wing(-64.4, 41, -4, -34, false);
  wing(-74.9, 7.8, -3.3, -26.74, true);
  vestibule(batch, bay, low);
  forecourt(world, bay);
  sherfield(batch, world, sh);
  const add = (name, geometry, material, cast) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.castShadow = cast && !low;
    group.add(mesh);
  };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(batch.positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2));
  geo.computeVertexNormals();
  const text = lettering();
  const lamp = new THREE.MeshLambertMaterial({ color: '#e2dfd2', emissive: '#ffebbe' });
  add('Window frames, fins and benches', mergeParts(batch.solid), world.propMat, true);
  add('Aggregate panels', mergeParts(batch.stone), concrete(), true);
  add('Glazing', batch.glass.geometry(), world.buildingMat, false);
  add('Library and Sherfield signs', geo, text, false);
  add('Colonnade lighting', mergeParts(batch.lights), lamp, false);
  world.nightHooks.push(n => {
    text.emissiveIntensity = 0.22 + 0.76 * n;
    lamp.emissiveIntensity = 0.12 + 1.1 * n;
  });
  return group;
}
