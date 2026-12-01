// Campus buildings up close: each main Imperial building gets a glazed entrance with a canopy and its name on an
// Imperial-blue sign, at its main door (from OpenStreetMap, or the side facing Queen's Lawn; see build_world.py).
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL, ringOf } from './geom.js';

const IMPERIAL_BLUE = '#003e74';
const SKIP = new Set(["Queen's Tower"]); // hand-built landmark, no door sign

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
  const list = (data.entrances || []).filter((e) => !SKIP.has(e.n));
  if (!list.length) return group;
  const parts = [];
  const atlas = nameAtlas(list.map((e) => e.n));
  const sp = [], suv = [], sn = [];
  list.forEach((e, i) => {
    const c = Math.cos(e.a), s = Math.sin(e.a);
    const nx = s, nz = c; // outward
    const base = world.heightAt(e.x + nx * 1.5, e.z + nz * 1.5);
    // local (u along the wall, y up, v out from the wall) to world
    const at = (u, y, v) => ({ x: e.x + u * c + v * s, y: base + y, z: e.z - u * s + v * c });
    const box = (hex, u, y, v, sx, sy, sz) => parts.push(part(BOX, hex, { ...at(u, y, v), ry: e.a, sx, sy, sz }));
    // glazed double doors in a light frame, a side panel each side
    box('#1f2b36', 0, 1.35, 0.05, 3.0, 2.7, 0.06);
    box('#d8dade', 0, 2.75, 0.08, 3.3, 0.14, 0.1);
    for (const u of [-1.6, 0, 1.6]) box('#d8dade', u, 1.35, 0.08, 0.1, 2.7, 0.1);
    box('#9aa3ab', -0.35, 1.25, 0.11, 0.05, 0.5, 0.06);
    box('#9aa3ab', 0.35, 1.25, 0.11, 0.05, 0.5, 0.06);
    // a slim canopy on two brackets
    box('#e9ebee', 0, 3.25, 0.9, 4.4, 0.16, 1.8);
    box('#55606b', 0, 3.15, 1.78, 4.4, 0.06, 0.04);
    // threshold step
    box('#c9c4ba', 0, 0.06, 0.55, 3.6, 0.12, 1.0);
    // the name sign above the canopy, flush on the wall
    const w = Math.min(5.5, Math.max(3.2, e.n.length * 0.17)), h = 0.62, y0 = 3.55, v = 0.07;
    const [va, vb] = atlas.v(i);
    const corners = [at(-w / 2, y0, v), at(w / 2, y0, v), at(w / 2, y0 + h, v), at(-w / 2, y0 + h, v)];
    const k = sp.length / 3;
    for (const p of corners) sp.push(p.x, p.y, p.z);
    suv.push(0, vb, 1, vb, 1, va, 0, va);
    for (let j = 0; j < 4; j++) sn.push(nx, 0, nz);
    group.userData.signIdx = group.userData.signIdx || [];
    group.userData.signIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  addMainEntrance(world, data, parts, group);
  addTotems(world, data, parts, group);
  const doors = new THREE.Mesh(mergeParts(parts), world.propMat);
  doors.castShadow = world.quality !== 'low';
  doors.receiveShadow = true;
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sg.setAttribute('uv', new THREE.Float32BufferAttribute(suv, 2));
  sg.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  sg.setIndex(group.userData.signIdx);
  sg.computeBoundingSphere();
  const signs = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ map: atlas.tex, emissive: '#0b1c33', emissiveIntensity: 0.25, side: THREE.DoubleSide }));
  signs.receiveShadow = true;
  group.add(doors, signs);
  return group;
}

/** Exhibition Road main entrance: the college's name above the doors and a row of bollards across the forecourt. */
function addMainEntrance(world, data, parts, group) {
  const e = (data.entrances || []).find((x) => x.n === 'Imperial College Main Entrance');
  if (!e) return;
  const c = Math.cos(e.a), s = Math.sin(e.a);
  const at = (u, y, v, base) => ({ x: e.x + u * c + v * s, y: base + y, z: e.z - u * s + v * c });
  for (let u = -6; u <= 6.01; u += 1.5) {
    const p0 = at(u, 0, 8, 0);
    const g = world.heightAt(p0.x, p0.z);
    parts.push(part(CYL(0.11, 0.12, 0.95, 10), '#1e2124', { ...at(u, 0.475, 8, g) }));
    parts.push(part(CYL(0.115, 0.115, 0.06, 10), '#c9ccd0', { ...at(u, 0.82, 8, g) }));
  }
  const cv = document.createElement('canvas');
  cv.width = 2048; cv.height = 160;
  const g2 = cv.getContext('2d');
  g2.fillStyle = '#ffffff';
  g2.font = '600 118px "Helvetica Neue", Arial, sans-serif';
  g2.textAlign = 'center';
  g2.textBaseline = 'middle';
  if ('letterSpacing' in g2) g2.letterSpacing = '14px';
  g2.fillText('IMPERIAL COLLEGE LONDON', 1024, 86);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const base = world.heightAt(e.x + s * 1.5, e.z + c * 1.5);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 0.86),
    new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, emissive: '#ffffff', emissiveIntensity: 0.15 }));
  const p = at(0, 6.4, 0.12, base);
  sign.position.set(p.x, p.y, p.z);
  sign.rotation.y = e.a;
  group.add(sign);
}

/** "You are here" signs: an Imperial-blue totem with a little north-up map of the campus round it. */
function addTotems(world, data, parts, group) {
  const lab = (n) => (data.labels || []).find((l) => l.n === n);
  const ent = (data.entrances || []).find((x) => x.n === 'Imperial College Main Entrance');
  const sites = [];
  if (ent) sites.push({ name: 'Main Entrance', x: ent.x + Math.sin(ent.a) * 6 + Math.cos(ent.a) * 4, z: ent.z + Math.cos(ent.a) * 6 - Math.sin(ent.a) * 4 });
  for (const [n, label] of [["Queen's Lawn", "Queen's Lawn"], ['Courtyard', 'Dalby Court'], ['Beit Quadrangle', 'Beit Quadrangle']]) {
    const l = lab(n);
    if (!l) continue;
    const [fx, fz] = world.freeSpot(l.x + (0 - l.x) * 0.25, l.z + (0 - l.z) * 0.25);
    sites.push({ name: label, x: fx, z: fz });
  }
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
    const base = world.heightAt(site.x, site.z);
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
