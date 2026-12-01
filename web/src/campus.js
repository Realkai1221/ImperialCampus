// Campus buildings up close: each main Imperial building gets a glazed entrance with a canopy and its name on an
// Imperial-blue sign, at its main door (from OpenStreetMap, or the side facing Queen's Lawn; see build_world.py).
import * as THREE from 'three';
import { part, mergeParts, BOX } from './geom.js';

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
