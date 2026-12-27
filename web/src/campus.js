// Campus buildings up close: each main Imperial building gets a glazed entrance with a canopy and its name on an
// Imperial-blue sign, at its main door (from OpenStreetMap, or the side facing Queen's Lawn; see build_world.py).
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL, ringOf } from './geom.js';

import { sashGlass } from './glazing.js';
import { buildExhibition } from './exhibition.js';
import { buildDyson } from './dyson.js';
import { buildBlackett } from './blackett.js';
import { buildLawn } from './lawn.js';

const IMPERIAL_BLUE = '#003e74';
// entrance glass and glass doors, lit from inside after dark
const LOBBY_GLASS = new Set(['#56697b', '#1d2329', '#2e3d4a', '#3b4a55', '#1f2a33', '#eae6dc']);
const SKIP = new Set(["Queen's Tower", "Imperial College Main Entrance", "Imperial College Union", "Royal School of Mines",
  'City & Guilds Building', 'Imperial College Business School',
  'ACE Extension', 'Sherfield Building', 'William Penney Laboratory',
  'Sir Ernst Chain Building - Wolfson Laboratories', 'Roderic Hill Building',
  'Blackett Laboratory', 'Dyson School of Design Engineering', 'Huxley Building', 'Abdus Salam Library',
  'Chemistry Building', 'Chemistry RCS1', 'Sir Alexander Fleming Building', 'Skempton Building',
  'Bessemer Building', 'Electrical & Electronic Engineering Building', 'Faculty Building']);
// entrance canopies in their real colours (from photos); the rest are pale grey
const CANOPY = {
  'Ethos Gym': '#8a5a36',
};

/** All the names in one texture, one row each; returns the texture and a function giving a row's v range. */
function nameAtlas(names) {
  const rowH = 96;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = THREE.MathUtils.ceilPowerOfTwo(Math.max(1, names.length) * rowH);
  const g = c.getContext('2d');
  names.forEach((n, i) => {
    const y = i * rowH;
    g.fillStyle = IMPERIAL_BLUE;
    g.fillRect(0, y, c.width, rowH);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let size = 52;
    g.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`;
    while (g.measureText(n).width > c.width - 70 && size > 20) {
      size -= 2;
      g.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`;
    }
    g.fillText(n, c.width / 2, y + rowH / 2 + 2);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.flipY = false;
  return { tex: t, v: (i) => [(i * rowH + 6) / c.height, ((i + 1) * rowH - 6) / c.height] };
}

export function campusEntrances(world, data) {
  const group = new THREE.Group();
  group.add(buildExhibition(world, data), buildLawn(world, data), buildDyson(world, data), buildBlackett(world, data));
  const list = (data.entrances || []).filter(e => !SKIP.has(e.n));
  if (!list.length) return group;
  const parts = [];
  const atlas = nameAtlas(list.map((e) => e.n));
  const sp = [], suv = [], sn = [];
  list.forEach((e, i) => {
    const c = Math.cos(e.a), s = Math.sin(e.a);
    const nx = s, nz = c; // outward
    const base = world.surfaceAt(e.x + nx * 1.5, e.z + nz * 1.5);
    // local (u along the wall, y up, v out from the wall) to world
    const at = (u, y, v) => ({ x: e.x + u * c + v * s, y: base + y, z: e.z - u * s + v * c });
    const box = (hex, u, y, v, sx, sy, sz) => parts.push(part(BOX, hex, { ...at(u, y, v), ry: e.a, sx, sy, sz }));
    // glazed double doors in a light frame, a side panel each side
    box('#2e3d4a', 0, 1.35, 0.05, 3.0, 2.7, 0.06);
    box('#d8dade', 0, 2.75, 0.08, 3.3, 0.14, 0.1);
    for (const u of [-1.6, 0, 1.6]) box('#d8dade', u, 1.35, 0.08, 0.1, 2.7, 0.1);
    box('#9aa3ab', -0.35, 1.25, 0.11, 0.05, 0.5, 0.06);
    box('#9aa3ab', 0.35, 1.25, 0.11, 0.05, 0.5, 0.06);
    // a slim canopy on two brackets
    box(CANOPY[e.n] || '#e9ebee', 0, 3.25, 0.9, 4.4, 0.16, 1.8);
    box('#55606b', 0, 3.15, 1.78, 4.4, 0.06, 0.04);
    // threshold step
    box('#c9c4ba', 0, 0.06, 0.55, 3.6, 0.12, 1.0);
    // the name sign above the canopy, flush on the wall
    const w = Math.min(5.5, Math.max(3.2, e.n.length * 0.17)), h = 0.62, y0 = 3.55, v = .07;
    const [va, vb] = atlas.v(i);
    const corners = [at(-w / 2, y0, v), at(w / 2, y0, v), at(w / 2, y0 + h, v), at(-w / 2, y0 + h, v)];
    const k = sp.length / 3;
    for (const p of corners) sp.push(p.x, p.y, p.z);
    suv.push(0, vb, 1, vb, 1, va, 0, va);
    for (let j = 0; j < 4; j++) sn.push(nx, 0, nz);
    group.userData.signIdx = group.userData.signIdx || [];
    group.userData.signIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  addHuxleyEntrance(world, data, parts, group);
  addHuxleyFrames(world, data, group);
  addWalkways(world, data, parts);
  addEthosCanopy(world, data, parts);
  addTotems(world, data, parts, group);
  addPlanters(world, data, parts);
  addSherfieldFront(world, data, parts);
  const glass = parts.filter((g) => LOBBY_GLASS.has(g.userData.hex));
  const doors = new THREE.Mesh(mergeParts(parts.filter((g) => !LOBBY_GLASS.has(g.userData.hex))), world.propMat);
  doors.castShadow = world.quality !== 'low';
  doors.receiveShadow = true;
  const lobbyMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffd49a', emissiveIntensity: 0.05 });
  sashGlass(lobbyMat, world.quality==='low');
  const lobbies = new THREE.Mesh(mergeParts(glass), lobbyMat);
  lobbies.receiveShadow = true;
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sg.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2));
  sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  sg.setIndex(group.userData.signIdx);
  sg.computeBoundingSphere();
  const signMat = new THREE.MeshLambertMaterial({ map: atlas.tex, emissive: '#ffffff', emissiveMap: atlas.tex, emissiveIntensity: 0.08, side: THREE.DoubleSide });
  const signs = new THREE.Mesh(sg, signMat);
  signs.receiveShadow = true;
  group.add(doors, lobbies, signs);
  // after dark the lobbies glow warm behind their glass and the name signs are lit
  world.nightHooks.push((n) => {
    lobbyMat.emissiveIntensity = 0.05 + n * 0.37; // lit inside by day too, faintly
    signMat.emissiveIntensity = 0.08 + 0.6 * n;
  });
  return group;
}

/** "You are here" signs: an Imperial-blue totem with a little north-up map of the campus round it. */
function addTotems(world, data, parts, group) {
  const lab = (n) => (data.labels || []).find((l) => l.n === n);
  const ent = (data.entrances || []).find((x) => x.n === 'Imperial College Main Entrance');
  const sites = [];
  if (ent) sites.push({ name: 'Main Entrance', x: ent.x + Math.sin(ent.a) * 6 + Math.cos(ent.a) * 4, z: ent.z + Math.cos(ent.a) * 6 - Math.sin(ent.a) * 4 });
  const lawn = lab("Queen's Lawn");
  if (lawn) {
    const [x, z] = world.freeSpot(-11.35, 30.8);
    sites.push({ name: lawn.n, x, z });
  }
  // The generic centroid offset landed on Prince Consort Road and in the Royal College of Music.
  if (lab('Beit Quadrangle')) sites.push({ name: 'Beit Quadrangle', x: -80.05, z: -184.45 });
  if (data.decks?.some(d => d.n === 'Dalby Court')) sites.push({ name: 'Dalby Court', x: 52, z: -64.5 });
  if (!sites.length) return;
  // one map per site, side by side in one texture
  const W = 256, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W * 4; cv.height = H;
  const g = cv.getContext('2d');
  const campus = (data.zones || []).filter((zn) => zn.campus).map((zn) => ringOf(zn.r));
  sites.forEach((site, i) => {
    const ox = i * W;
    g.save();
    g.beginPath(); g.rect(ox, 0, W, H); g.clip();
    g.fillStyle = '#003e74'; g.fillRect(ox, 0, W, H);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 30px "Helvetica Neue", Arial, sans-serif'; g.fillText('Imperial', ox + W / 2, 40);
    g.font = '500 18px "Helvetica Neue", Arial, sans-serif'; g.fillText('South Kensington Campus', ox + W / 2, 72);
    g.font = '600 20px "Helvetica Neue", Arial, sans-serif'; g.fillText(site.name, ox + W / 2, 104);
    // map: 300 m square round the sign, north up
    const mx = ox + 12, my = 128, ms = W - 24, scale = ms / 300;
    g.fillStyle = '#f3f0ea'; g.fillRect(mx, my, ms, ms);
    g.beginPath(); g.rect(mx, my, ms, ms); g.clip();
    const P = (x, z) => [mx + ms / 2 + (x - site.x) * scale, my + ms / 2 + (z - site.z) * scale];
    const path = (flat) => { for (let k = 0; k < flat.length; k += 2) { const [px, pz] = P(flat[k], flat[k + 1]); if (k === 0) g.moveTo(px, pz); else g.lineTo(px, pz); } g.closePath(); };
    g.fillStyle = '#c8dfb0';
    for (const a of data.areas) { if (a.k > 3) continue; g.beginPath(); path(a.r[0]); g.fill(); }
    g.strokeStyle = '#ffffff';
    for (const r of data.roads) {
      g.lineWidth = Math.max(1.5, r.w * scale);
      g.beginPath();
      for (let k = 0; k < r.p.length; k += 2) { const [px, pz] = P(r.p[k], r.p[k + 1]); if (k === 0) g.moveTo(px, pz); else g.lineTo(px, pz); }
      g.stroke();
    }
    for (const b of data.buildings) {
      const [bx, bz] = [b.r[0][0], b.r[0][1]];
      if (Math.abs(bx - site.x) > 200 || Math.abs(bz - site.z) > 200) continue;
      const inCampus = campus.some((ring) => { let c = false; for (let a = 0, j = ring.length - 1; a < ring.length; j = a++) { const [xi, zi] = ring[a], [xj, zj] = ring[j]; if ((zi > bz) !== (zj > bz) && bx < ((xj - xi) * (bz - zi)) / (zj - zi + 1e-12) + xi) c = !c; } return c; });
      g.fillStyle = inCampus ? '#7f9fcf' : '#d3cabd';
      g.beginPath(); path(b.r[0]); g.fill();
    }
    // you are here
    const [hx, hz] = P(site.x, site.z);
    g.fillStyle = '#d6232a'; g.beginPath(); g.arc(hx, hz, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
    g.restore();
    g.fillStyle = '#ffffff'; g.font = '600 16px "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('You are here', ox + W / 2, H - 30);
    g.font = '600 14px "Helvetica Neue", Arial, sans-serif'; g.fillText('N \u2191', ox + W - 30, 120);
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const pos = [], uv = [], nrm = [], idx = [];
  sites.forEach((site, i) => {
    const base = world.surfaceAt(site.x, site.z);
    const a = Math.atan2(-site.x, -site.z); // face towards the middle of campus (Queen's Tower)
    const c = Math.cos(a), s = Math.sin(a);
    const at = (u, y, v) => ({ x: site.x + u * c + v * s, y: base + y, z: site.z - u * s + v * c });
    parts.push(part(BOX, '#2b2f33', { ...at(0, 0.1, 0), ry: a, sx: 1.0, sy: 0.2, sz: 0.36 }));
    parts.push(part(BOX, '#003e74', { ...at(0, 1.3, 0), ry: a, sx: 0.9, sy: 2.4, sz: 0.2 }));
    for (const side of [1, -1]) {
      const v = 0.105 * side, w = 0.42, y0 = 0.3, y1 = 2.38;
      const k = pos.length / 3;
      for (const [u, y] of [[-w, y0], [w, y0], [w, y1], [-w, y1]]) { const p = at(u * side, y, v); pos.push(p.x, p.y, p.z); }
      const u0 = (i * W) / cv.width, u1 = ((i + 1) * W) / cv.width;
      uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
      for (let j = 0; j < 4; j++) nrm.push(s * side, 0, c * side);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  const panels = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.03 }));
  panels.receiveShadow = true;
  group.add(panels);
}

/** Stone planters with greenery: a ring in the Courtyard and a line along the edge of Queen's Lawn. */
function addPlanters(world, data, parts) {
  const spots = [], shrubs = [];
  const court = (data.labels || []).find((l) => l.n === 'Courtyard');
  if (court) for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; spots.push([court.x + Math.cos(a) * 9, court.z + Math.sin(a) * 9, a + Math.PI / 2]); }
  const lawnLabel = (data.labels || []).find((l) => l.n === "Queen's Lawn");
  if (lawnLabel) {
    // the grass area round the label: planters every 16 m along its edge, set 1.5 m outside it
    const lawn = data.areas.find((a) => a.k === 1 && (() => { const r = ringOf(a.r[0]); let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > lawnLabel.z) !== (zj > lawnLabel.z) && lawnLabel.x < ((xj - xi) * (lawnLabel.z - zi)) / (zj - zi + 1e-12) + xi) c = !c; } return c; })());
    if (lawn) {
      const ring = ringOf(lawn.r[0]);
      let carry = 8;
      const hedge = [];
      for (let i = 0; i < ring.length; i++) {
        const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.5) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L;
        if (-ux > 0.9) {
          // the south edge, on Imperial College Road: a low clipped hedge all along it (Street View), not planters
          const n = Math.max(1, Math.round(L / 2));
          for (let k = 0; k < n; k++) {
            const t = (L * (k + 0.5)) / n, x = ax + ux * t + uz * 0.7, z = az + uz * t - ux * 0.7;
            hedge.push([x, world.surfaceAt(x, z) - 0.05, z, Math.atan2(-uz, ux), L / n + 0.2, 0.95, 0.8]);
          }
          continue;
        }
        if (data.plaza) continue; // Stone terrace and seating drawn in plaza.js.
        let d = carry;
        for (; d < L; d += 16) spots.push([ax + ux * d + uz * 1.5, az + uz * d - ux * 1.5, Math.atan2(ux, uz)]);
        carry = d - L;
      }
      world.addHedgePieces(hedge);
    }
  }
  for (const [x, z, a] of spots) {
    if (world.solidAt(x, z, world.surfaceAt(x, z) + 0.5)) continue; // not inside a building
    const g = world.surfaceAt(x, z);
    parts.push(part(BOX, '#cfc7b6', { x, y: g + 0.3, z, ry: a, sx: 2.4, sy: 0.6, sz: 0.9 }));
    parts.push(part(BOX, '#e1dbcd', { x, y: g + 0.62, z, ry: a, sx: 2.5, sy: 0.06, sz: 1.0 }));
    parts.push(part(BOX, '#4a3d30', { x, y: g + 0.64, z, ry: a, sx: 2.1, sy: 0.06, sz: 0.62 })); // the soil
    // a low clipped shrub filling the planter, with three rounder ones rising out of it
    for (const o of [-0.75, -0.25, 0.25, 0.75]) shrubs.push([x + Math.sin(a + Math.PI / 2) * o, g + 0.6, z + Math.cos(a + Math.PI / 2) * o, 0.42, '#4f7a3a']);
    for (const o of [-0.6, 0.15, 0.75]) {
      shrubs.push([x + Math.sin(a + Math.PI / 2) * o, g + 0.95, z + Math.cos(a + Math.PI / 2) * o, 0.34, o > 0.5 ? '#6b9a4c' : '#5c8a42']);
    }
  }
  world.addShrubs(shrubs);
}

// ------------------------------------------------------------------ helpers for building-specific features
/** The ground-standing walls of a building described in FACADE_SPECS: each with its outward direction and roof top. */
function wallsOf(data, name) {
  const fi = (data.facades || []).findIndex((f) => f.name === name);
  if (fi < 0) return [];
  const out = [];
  for (const b of data.buildings) {
    if (b.fs !== fi || (b.m || 0) > 0.5) continue;
    const r = ringOf(b.r[0]);
    for (let i = 0; i < r.length; i++) {
      const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      out.push({ ax, az, bx, bz, L, ux, uz, ox: uz, oz: -ux, mx: (ax + bx) / 2, mz: (az + bz) / 2, top: (b.b || 0) + b.h, base: b.b || 0 });
    }
  }
  return out;
}

/** Local frame on a wall: u along it (from its middle), v out from it. */
function frameOn(wall, world) {
  const a = Math.atan2(wall.ox, wall.oz);
  const c = Math.cos(a), s = Math.sin(a);
  const g = world.surfaceAt(wall.mx + wall.ox * 2, wall.mz + wall.oz * 2);
  return { a, at: (u, y, v) => ({ x: wall.mx + u * c + v * s, y: g + y, z: wall.mz - u * s + v * c }) };
}

function textPlane(text, w, h, bg, fg) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round((1024 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = Math.round(c.height * 0.5);
  g.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`;
  if ('letterSpacing' in g) g.letterSpacing = `${Math.round(c.height * 0.1)}px`;
  while (g.measureText(text).width > c.width * 0.88 && size > 12) { // shrink a long name to fit
    size -= 4;
    g.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`;
    if ('letterSpacing' in g) g.letterSpacing = `${Math.round(size * 0.12)}px`;
  }
  g.fillText(text, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t }));
}

// ------------------------------------------------------------------ Sherfield's front on Dangoor Plaza and Queen's Lawn
// From photos (Commons): raised beds of shrubs and flowers in granite kerbs along the colonnade, a concrete
// table-tennis table out on the paving, and the café's blue parasols at the Library end.
function addSherfieldFront(world, data, parts) {
  const w = wallsOf(data, 'Sherfield Building').filter((x) => x.L > 60 && x.oz > 0.9).sort((p, q) => q.L - p.L)[0];
  if (!w) return;
  const a = Math.atan2(w.ox, w.oz);
  // t along the wall from its east end, v out from it; heights from the paving there
  const at = (t, y, v) => { const x = w.ax + w.ux * t + w.ox * v, z = w.az + w.uz * t + w.oz * v; return { x, y: world.surfaceAt(x, z) + y, z }; };
  const box = (hex, t, y, v, sx, sy, sz) => parts.push(part(BOX, hex, { ...at(t, y, v), ry: a, sx, sy, sz }));
  const tOfX = (x) => (x - w.ax) / w.ux;
  const t0 = Math.max(2, tOfX(22)), tCafe = tOfX(-44), t1 = tOfX(-62);
  const shrubs = [];
  const greens = ['#4f7a3a', '#5c8a42', '#6b9a4c', '#55803e', '#7a8f3a'];
  const flowers = ['#8f86b8', '#c8b14a', '#b9667a', '#e3e0d6'];
  let n = 0;
  for (let s0 = t0; s0 + 6 < tCafe; s0 += 14.5) {
    const len = Math.min(11.5, tCafe - s0), tm = s0 + len / 2;
    box('#8e8c87', tm, 0.22, 1.25, len, 0.44, 1.8);          // granite kerb
    box('#4a3d30', tm, 0.45, 1.25, len - 0.3, 0.03, 1.5);    // soil
    for (let t = s0 + 0.6; t < s0 + len - 0.4; t += 0.95) {
      for (const [v, r] of [[0.75, 0.55], [1.65, 0.42]]) {
        const p = at(t + (n % 3) * 0.12, 0.62, v), k = n++;
        shrubs.push([p.x, p.y, p.z, r * (0.85 + 0.3 * ((k * 37) % 10) / 10), k % 7 === 3 ? flowers[k % 4] : greens[k % 5]]);
      }
    }
  }
  world.addShrubs(shrubs);
  // the table-tennis table, out on the paving opposite Queen's Tower's lions
  const tt = tOfX(-13);
  box('#9b978f', tt - 0.9, 0.36, 3.9, 0.3, 0.72, 1.2);
  box('#9b978f', tt + 0.9, 0.36, 3.9, 0.3, 0.72, 1.2);
  box('#2f5d48', tt, 0.75, 3.9, 2.74, 0.06, 1.525);
  box('#e8e8e4', tt, 0.785, 3.9, 2.74, 0.005, 0.04);
  for(const side of [-1,1]) {
    box('#eaeae3',tt,.785,3.9+side*.735,2.74,.007,.028);
    box('#eaeae3',tt+side*1.35,.785,3.9,.031,.007,1.473);
    box('#494d54',tt,.865,3.9+side*.815,.032,.208,.032);
  }
  for(let i=-16;i<=16;i++) box('#797e7c',tt,.86,3.9+i*.048,.014,.15,.013);
  for(const h of [.798,.867,.938])box('#ebebe1',tt,h,3.9,.018,.016,1.66);
  // café tables under blue parasols at the Library end
  for (const t of [tCafe + 2.5, tCafe + 6.5, tCafe + 10.5, tCafe + 14.5]) {
    if (t > t1) break;
    const p = at(t, 0, 3.4);
    // Weighted foot and aluminium rim below the slatted outdoor tables.
    parts.push(part(CYL(.228,.258,.066,14),'#615f59',{...p,y:p.y+.103}));
    parts.push(part(CYL(.411,.405,.032,24),'#949797',{...p,y:p.y+.717}));
    parts.push(part(CYL(.056,.056,.088,8),'#e8e4da',{...p,y:p.y+2.744}));
    for(const side of [-1,1]) {
      box('#305c89',t,2.141,3.4+side*1.02,2.053,.083,.021);
      box('#305c89',t+side*1.02,2.141,3.4,.021,.083,2.053);
    }
    parts.push(part(CYL(0.03, 0.03, 2.4, 6), '#d9d9d6', { ...p, y: p.y + 1.2 }));
    parts.push(part(PARASOL, '#2c6db5', { ...p, y: p.y + 2.45, ry: a + Math.PI / 4 }));
    parts.push(part(CYL(0.4, 0.4, 0.04, 14), '#c9c9c4', { ...p, y: p.y + 0.74 }));
    parts.push(part(CYL(0.04, 0.04, 0.72, 6), '#8a8a86', { ...p, y: p.y + 0.36 }));
    for (const sd of [-1, 1]) {
      const seat=t+sd*.8;
      for(const side of [-1,1]) for(const leg of [-1,1]) {
        const h=leg===sd ? .85 : .45;
        box('#5b6368',seat+leg*.21,h/2,3.4+side*.2,.031,h,.031);
      }
      for(let i=-2;i<=2;i++) box('#818082',seat+i*.09,.453,3.4,.079,.035,.45);
      for(let i=0;i<3;i++) box('#827469',seat+sd*.214,.65+i*.082,3.4,.038,.069,.47);
    }
  }
}
const PARASOL = new THREE.ConeGeometry(1.45, 0.55, 4, 1);

// ------------------------------------------------------------------ Huxley Building: No. 180 Queen's Gate
// From photos (Wikimedia Commons): the ground floor is set back under the concrete upper floors. North to south: a dark
// mosaic-tiled pier, the reception window, a pier with a concrete honeycomb screen, three steps up to two blue revolving
// doors and a glass door, and a pier carrying "180" and the blue name sign. Lights are set into the soffit.
// The Queen's Gate elevation has individual, deep precast surrounds. Follow
// each stepped footprint using the same centred bay spacing as BuildingBuilder.
function addHuxleyFrames(world, data, group) {
  const id = data.facades.findIndex(f => f.name === 'Huxley Building');
  if (id < 0) return;
  const {bay,ww,y0,y1} = data.facades[id];
  const transforms = [];
  for (const b of data.buildings) {
    if (b.fs !== id || b.m > 30) continue;
    const ring = ringOf(b.r[0]);
    const floor = b.f;
    for (let i=0; i<ring.length; i++) {
      const [x,z] = ring[i], [endX,endZ] = ring[(i+1)%ring.length];
      const length = Math.hypot(endX-x,endZ-z);
      const ux = (endX-x)/length, uz = (endZ-z)/length;
      const street=uz < -.94 && x < -170;
      const courtyard=ux > .94 && z < -81 && x < -162;
      if ((!street && !courtyard) || length < 3) continue;
      for (let j=0; j<Math.floor(length/bay); j++) {
        const u = length%bay/2 + (j+.5)*bay;
        for (let k=2; (k+y1)*floor <= b.h; k++) {
          if ((k+y0)*floor < (b.m || 0)) continue;
          const mat = new THREE.Matrix4().makeRotationY(Math.atan2(uz,-ux));
          mat.setPosition(x+ux*u+uz*.056, b.b+(k+(y0+y1)/2)*floor, z+uz*u-ux*.056);
          transforms.push(mat);
        }
      }
    }
  }
  if (!transforms.length) return;
  const outline = (path,w,h) => {
    path.moveTo(-w,-h); path.lineTo(w,-h); path.lineTo(w,h);
    path.lineTo(-w,h); path.closePath();
    return path;
  };
  const outer = outline(new THREE.Shape(), bay/2-.049, 1.71);
  outer.holes.push(outline(new THREE.Path(), bay*ww/2+.016, 1.562));
  const profile = new THREE.ExtrudeGeometry(outer,{
    depth:.203, bevelThickness:.046, bevelSize:.035, bevelSegments:1,
    bevelEnabled:world.quality!=='low',
  });
  // Soot below the lower lip, pale runoff on the two upright reveals.
  // Keep stains aligned to the moulding as the wall steps in at each roof.
  const precast=new THREE.MeshLambertMaterial({color:'#e0ddd4'});
  if(world.quality!=='low')precast.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vMould;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vMould=vec3(position.xy,(instanceMatrix*vec4(position,1.)).z);');
    shader.fragmentShader='varying vec3 vMould;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        float run=.5+.17*sin(vMould.z*27.8)+.24*sin(vMould.z*63.42+.29*vMould.y);
        float lip=smoothstep(1.42,1.77,abs(vMould.y));
        float cheek=smoothstep(.593,.782,abs(vMould.x));
        float speck=fract(52.982*fract(dot(vMould.zy,vec2(18.689,7.43))))-.5;
        float nearPane=1.-smoothstep(.026,.095,fwidth(vMould.z)+fwidth(vMould.y));
        diffuseColor.rgb*=1.-run*(.21*cheek+.24*lip)+speck*.16*nearPane;
      }`);
  };
  const frames = new THREE.InstancedMesh(profile,precast,transforms.length);
  frames.name = 'Huxley · precast window surrounds';
  transforms.forEach((m,i) => {
    frames.setMatrixAt(i,m);
    frames.setColorAt(i,new THREE.Color().setScalar(.91+.08*Math.sin(i*7.52)));
  });
  frames.receiveShadow = true;
  frames.castShadow = world.quality !== 'low';
  group.add(frames);
}

function addHuxleyEntrance(world, data, parts, group) {
  const e = (data.entrances || []).find((x) => x.n === 'Huxley Building');
  if (!e) return;
  const c = Math.cos(e.a), s = Math.sin(e.a);
  const base = world.surfaceAt(e.x + s * 2, e.z + c * 2);
  // u along the wall (+u to the right as you face the doors, here south), v out from the wall's face
  const at = (u, y, v) => ({ x: e.x + u * c + v * s, y: base + y, z: e.z - u * s + v * c });
  const box = (hex, u, y, v, sx, sy, sz) => parts.push(part(BOX, hex, { ...at(u, y, v), ry: e.a, sx, sy, sz }));
  // the building's ground floor is set back 1.4 m behind columns every L/n metres (see recessedGround in geom.js, and
  // Huxley's facade spec in build_world.py): the entrance's piers are those columns, so find them on this wall
  let wall = null, wd = Infinity;
  for (const w of wallsOf(data, 'Huxley Building')) {
    if (w.L < 20 || w.ox * s + w.oz * c < 0.95) continue;
    const t = Math.max(0, Math.min(w.L, (e.x - w.ax) * w.ux + (e.z - w.az) * w.uz));
    const d = Math.hypot(w.ax + w.ux * t - e.x, w.az + w.uz * t - e.z);
    if (d < wd) { wd = d; wall = w; }
  }
  if (!wall || wd > 3) return;
  // Continuous pale spandrel above the dark entrance and at the first setback.
  const middle = ((wall.mx-e.x)*c - (wall.mz-e.z)*s);
  for (const y of [5.38,9.42]) {
    box('#cdcac2',middle,y-base,.064,wall.L,.4,.164);
    box('#908d88',middle,y-base-.212,.108,wall.L,.041,.105);
  }
  const n = Math.max(1, Math.round(wall.L / 6.2));
  const cols = [];
  for (let k = 0; k <= n; k++) {
    const t = (wall.L * k) / n;
    cols.push((wall.ax + wall.ux * t - e.x) * c - (wall.az + wall.uz * t - e.z) * s);
  }
  cols.sort((p, q) => p - q);
  const south = cols.find((u) => u > 0.4), north = cols.filter((u) => u < south - 0.5).pop();
  const north2 = cols.filter((u) => u < north - 0.5).pop();
  if (south === undefined || north === undefined || north2 === undefined) return;
  const PIER = '#404349', BLUE = '#194c9d', GLASS = '#2e3d4a', CONCRETE = '#ccc9bc', STEP = '#a19d95';
  const FLOOR = 0.45, TOP = 4.2, R = -1.4; // floor inside, soffit height, the set-back wall
  // piers and glass run on up behind the soffit, which is higher where the pavement slopes (and the piers stop just
  // short of the face above, so the two never fight)
  const HI = TOP + 1.6;
  const pier = (u, w) => box(PIER, u, HI / 2, (R - 0.03) / 2, w, HI, -R - 0.03);
  // piers: the honeycomb pier and the "180" pier either side of the doors, a plain one beyond the reception window
  const sw = 1.5, hw = 2.4;
  pier(south, sw);
  pier(north, hw);
  pier(north2, 1.2);
  // Three stone treads lead to the recessed doors. The clear bay on the
  // south side of the two blue drums opens onto the Huxley level 2 lobby.
  const d0 = north + hw / 2, d1 = south - sw / 2, dm = (d0 + d1) / 2, dw = d1 - d0;
  box(STEP, dm, FLOOR / 2, (R - 0.35) / 2, dw, FLOOR, -R - 0.35);
  box(STEP, dm, 0.15, -0.175, dw, 0.3, 0.35);
  box(STEP, dm, 0.075, 0.175, dw, 0.15, 0.35);
  for (const [v,y] of [[-.35,.45],[0,.3],[.35,.15]]) {
    box('#696763',dm,y-.024,v,dw,.04,.01);
    for (let j=1;j<5;j++) box('#787673',d0+j*dw/5,y+.001,v-.17,.009,.002,.33);
  }
  const doorGlass = [], rail = -.064;
  const pane = (geo,u,y,v,ry=0) => doorGlass.push(part(geo,'#8eb4c8',{...at(u,y,v),ry:e.a+ry}));
  box(GLASS, dm, (FLOOR + 2.61 + HI)/2, R + .04, dw, HI - FLOOR - 2.61, .06);
  box(BLUE, dm, FLOOR + 2.55, R + .1, dw, .12, .08);
  for (const u of [d0+.05,rail,d1-.05]) box(BLUE,u,(FLOOR+TOP)/2,R+.1,.09,TOP-FLOOR,.09);
  for (const u of [d0+.76,d0+2.19]) {
    pane(CYL(.66,.66,2.36,28,true),u,FLOOR+1.18,R+.1);
    parts.push(part(CYL(.695,.695,.19,28), BLUE, {...at(u,FLOOR+2.44,R+.1),ry:e.a}));
    for (const y of [.05,1.03,2.29]) {
      parts.push(part(CYL(.666,.666,.046,28,true), y===1.03?'#bcc3c4':BLUE,{...at(u,FLOOR+y,R+.1),ry:e.a}));
    }
    for (const du of [-.66,0,.66]) box(BLUE,u+du,FLOOR+1.18,R+.1,.074,2.36,.074);
    for (const a of [.54,2.11]) {
      pane(new THREE.PlaneGeometry(1.31,2.28),u,FLOOR+1.17,R+.1,a);
      parts.push(part(BOX,'#c0cacf',{...at(u,FLOOR+1.05,R+.1),ry:e.a+a,sx:1.3,sy:.038,sz:.038}));
    }
  }
  // The adjacent glass door is held open along the inside of the jamb.
  const leaf=d1-.062;
  pane(new THREE.PlaneGeometry(1.34,2.35),leaf,FLOOR+1.19,R-.56,Math.PI/2);
  for(const y of [FLOOR+.06,FLOOR+2.36]) box(BLUE,leaf,y,R-.56,.075,.095,1.39);
  box(BLUE,leaf,FLOOR+1.2,R-1.22,.082,2.4,.074);
  box('#bec8cc',leaf-.065,FLOOR+1.09,R-.97,.046,.49,.053);
  const glazing = new THREE.Mesh(mergeParts(doorGlass), new THREE.MeshLambertMaterial({
    vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide,
  }));
  glazing.material.forceSinglePass=true;
  group.add(glazing);
  for (const v of [-.64,.29]) {
    const y=v<-.35 ? FLOOR : .15;
    box('#b9bec2',rail,y+.46,v,.049,.93,.05);
  }
  box('#b9bec2',rail,FLOOR+.77,-.175,.052,.049,.98);
  box('#b9bec2',rail,FLOOR+.85,-.63,.05,.15,.05);
  box('#b9bec2',rail,FLOOR+.70,.29,.05,.15,.05);
  // the honeycomb screen: a grid of concrete ribs on the face of its pier, a stone ledge in front
  const hy0 = 0.6, hh = 2.6, hsw = 1.7;
  for (let k = 0; k <= 6; k++) box(CONCRETE, north - hsw / 2 + (hsw * k) / 6, hy0 + hh / 2, 0.05, 0.07, hh, 0.12);
  for (let k = 0; k <= 9; k++) box(CONCRETE, north, hy0 + (hh * k) / 9, 0.05, hsw, 0.07, 0.12);
  box('#a7a39b', north - 0.6, 0.22, 0.45, hw + 1.6, 0.44, 0.9);
  // the reception window to the north, on a dark plinth
  {
    const r0 = north2 + 0.6, r1 = north - hw / 2, rm = (r0 + r1) / 2, rw = r1 - r0;
    box(PIER, rm, FLOOR / 2, R + 0.1, rw, FLOOR, 0.2);
    box(GLASS, rm, (FLOOR + HI) / 2, R + 0.04, rw, HI - FLOOR, 0.06);
    for (const u of [r0 + 0.05, rm, r1 - 0.05]) box(BLUE, u, (FLOOR + TOP) / 2, R + 0.1, 0.1, TOP - FLOOR, 0.08);
    box(BLUE, rm, FLOOR + 2.3, R + 0.1, rw, 0.1, 0.08);
  }
  // Blue directory case and the printed campus plan beside the entrance.
  const info = south + 1.67;
  box(PIER,info,HI/2,-.72,1.89,HI,1.38);
  box('#1d4c94',info,1.9,.034,1.13,2.02,.11);
  // Reuse the plan at this scale too. Feed the actual campus footprints to
  // the directory and put the blue location dot on the west entrance.
  const board = document.createElement('canvas');
  board.width=512;board.height=880;
  const ink=board.getContext('2d');
  ink.fillStyle='#18427a';ink.fillRect(0,0,512,880);
  ink.fillStyle='white';ink.font='bold 53px Arial';ink.fillText('IMPERIAL',28,73);
  ink.font='30px Arial';ink.fillText('South Kensington',28,161);
  ink.fillStyle='#e6e6df';ink.fillRect(22,212,468,466);
  ink.save();ink.beginPath();ink.rect(22,212,468,466);ink.clip();
  ink.translate(242,508);ink.scale(.97,.97);
  for(const b of data.buildings) {
    if (b.m || Math.abs(b.r[0][0])>325 || Math.abs(b.r[0][1])>380) continue;
    ink.beginPath();
    for(const ring of b.r) {
      ink.moveTo(ring[0],ring[1]);
      for(let i=2;i<ring.length;i+=2)ink.lineTo(ring[i],ring[i+1]);
      ink.closePath();
    }
    ink.fillStyle=data.facades[b.fs]?.name==='Huxley Building'?'#1b3e79':'#88a7bb';
    ink.fill('evenodd');
  }
  ink.fillStyle='#cf432c';ink.beginPath();ink.arc(e.x,e.z,8,0,2*Math.PI);ink.fill();
  ink.restore();
  ink.fillStyle='#ef7759';ink.fillRect(32,722,19,19);
  ink.fillStyle='white';ink.font='26px Arial';ink.fillText('You are here',67,742);
  ink.font='18px Arial';ink.fillText('© OpenStreetMap contributors',32,842);
  const map=new THREE.CanvasTexture(board);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const directory=new THREE.Mesh(new THREE.PlaneGeometry(1.035,1.91),new THREE.MeshLambertMaterial({map}));
  const pin = at(info,1.9,.1);
  directory.position.set(pin.x,pin.y,pin.z); directory.rotation.y=e.a;
  directory.name='Huxley · campus directory';
  group.add(directory);
  // The deep soffit carries a pair of narrow expansion joints, with
  // recessed lamp trims and a continuous strip of shadow at the back.
  const start=north2-.6,end=info+.945,centre=(start+end)/2;
  box('#d3d1c5',centre,TOP+.027,-.626,end-start,.088,1.639);
  box('#666760',centre,TOP-.026,-1.331,end-start,.036,.106);
  for(const u of [north,dm,south])box('#8c8b84',u,TOP-.022,-.628,.018,.017,1.639);
  for(const [u,w] of [[north2,1.2],[north,hw],[south,sw],[info,1.89]]){
    box('#2e3034',u,.101,.003,w,.191,.04);
    for(let k=1;k<=6;k++)box('#35373b',u,.65*k,.002,w,.012,.01);
    box('#35373b',u+w*.37,2.061,.003,.012,4.118,.012);
  }
  for(const u of [d0+1,dm,d1-1,north-3.4,north-5.4]){
    parts.push(part(CYL(.187,.19,.031,16),'#4d5055',{...at(u,TOP-.035,R/2),ry:e.a}));
  }
  // round lights in the soffit
  for (const u of [d0 + 1, dm, d1 - 1, north - 3.4, north - 5.4]) parts.push(part(CYL(0.16, 0.16, 0.05, 12), '#eae6dc', { ...at(u, TOP - 0.048, R / 2), ry: e.a }));
  // "180" and the name sign on the south pier
  const sign = textPlane('Huxley Building', 1.3, 0.42, IMPERIAL_BLUE, '#ffffff');
  const num = textPlane('180', .789, .469, PIER, '#ffffff');
  box('#222c36',south,1.794,.034,1.369,.469,.065);
  box('#323436',south,2.689,.034,.824,.498,.056);
  for (const [m, y] of [[sign, 1.8], [num, 2.7]]) {
    const p = at(south, y, 0.081);
    m.position.set(p.x, p.y, p.z);
    m.rotation.y = e.a;
    m.receiveShadow = true;
    group.add(m);
  }
}

// ------------------------------------------------------------------ Sherfield Walkway and the Dalby Court bridges
function addWalkways(world, data, parts) {
  for (const wk of data.walkways || []) {
    if (wk.n === 'Sherfield Walkway') continue; // walkable, drawn with Dalby Court (dalby.js)
    const pts = ringOf(wk.p);
    const H = wk.l >= 2 ? 5.0 : 4.2; // deck height above the ground
    let along = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.3) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, ry = Math.atan2(-uz, ux);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const g = Math.max(world.heightAt(ax, az), world.heightAt(bx, bz), world.heightAt(mx, mz));
      const deck = g + H;
      if (world.solidAt(mx, mz, deck + 1)) { along += L; continue; } // a stretch inside a building: not drawn
      const side = (o) => ({ x: mx - uz * o, z: mz + ux * o });
      parts.push(part(BOX, '#d6d3cc', { x: mx, y: deck - 0.18, z: mz, ry, sx: L + 0.3, sy: 0.36, sz: 3.0 }));
      for (const o of [-1.45, 1.45]) {
        const sp = side(o);
        parts.push(part(BOX, '#2f5aa8', { ...sp, y: deck + 1.05, ry, sx: L, sy: 0.07, sz: 0.07 }));
        parts.push(part(BOX, '#2f5aa8', { ...sp, y: deck + 0.55, ry, sx: L, sy: 0.05, sz: 0.05 }));
      }
      if (wk.c) {
        parts.push(part(BOX, '#e6e6e2', { x: mx, y: deck + 3.0, z: mz, ry, sx: L + 0.3, sy: 0.2, sz: 3.6 }));
        parts.push(part(BOX, '#2f5aa8', { x: mx, y: deck + 2.85, z: mz, ry, sx: L + 0.3, sy: 0.14, sz: 3.7 }));
      }
      // posts for the roof and columns under the deck, every few metres
      if (wk.c) {
        for (let d = (4 - (along % 4)) % 4; d < L; d += 4) {
          const px = ax + ux * d, pz = az + uz * d;
          for (const o of [-1.45, 1.45]) parts.push(part(BOX, '#2f5aa8', { x: px - uz * o, y: deck + 1.45, z: pz + ux * o, ry, sx: 0.1, sy: 2.9, sz: 0.1 }));
        }
      }
      for (let d = (8 - (along % 8)) % 8; d < L; d += 8) {
        const px = ax + ux * d, pz = az + uz * d;
        const gp = world.heightAt(px, pz);
        if (world.solidAt(px, pz, gp + 1)) continue; // inside a building
        parts.push(part(BOX, '#cfcbc4', { x: px, y: (gp + deck - 0.36) / 2, z: pz, ry, sx: 0.5, sy: deck - 0.36 - gp, sz: 0.5 }));
      }
      along += L;
    }
  }
}

// ------------------------------------------------------------------ Ethos: the timber canopy over its glazed ground floor
function addEthosCanopy(world, data, parts) {
  const e = (data.entrances || []).find((x) => x.n === 'Ethos Gym');
  const walls = wallsOf(data, 'Ethos Gym').filter((w) => w.L > 8);
  if (!walls.length) return;
  // the wall nearest its entrance, or else its longest wall (the Prince's Gardens front)
  let best = walls[0];
  for (const w of walls) {
    if (e ? Math.hypot(w.mx - e.x, w.mz - e.z) < Math.hypot(best.mx - e.x, best.mz - e.z) : w.L > best.L) best = w;
  }
  const { a, at } = frameOn(best, world);
  const len = best.L - 2;
  parts.push(part(BOX, '#93633d', { ...at(0, 4.3, 1.3), ry: a, sx: len, sy: 0.22, sz: 2.6 }));
  for (let v = 0.3; v <= 2.4; v += 0.35) parts.push(part(BOX, '#7a5030', { ...at(0, 4.13, v), ry: a, sx: len, sy: 0.08, sz: 0.12 }));
  parts.push(part(BOX, '#3a3d40', { ...at(0, 4.45, 2.58), ry: a, sx: len, sy: 0.1, sz: 0.06 }));
}
