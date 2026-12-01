// Hand-built landmarks: Queen's Tower, the Royal Albert Hall and the Albert Memorial.
// Stylised, roughly to scale. Positions and footprints come from OpenStreetMap (world.json "landmarks").
import * as THREE from 'three';
import { BuildingBuilder, part, mergeParts, BOX, CYL, rgb, ringArea } from './geom.js';
// (rgb is used for the Albert Hall's brick, frieze and dome colours)

const STONE = '#e3dac7';
const STONE_LIGHT = '#ece5d6';
const STONE_DARK = '#cfc5af';
const COPPER = '#6fa68f';
const GOLD = '#c9a54a';
const SLOT = '#34333a';
const HEMI = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const SPHERE = new THREE.SphereGeometry(1, 14, 10);
const CONE4 = new THREE.ConeGeometry(1, 1, 4, 1);
const CONE8 = new THREE.ConeGeometry(1, 1, 8, 1);

function meshOf(geo) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function squareRing(x, z, a, half) {
  const c = Math.cos(a), s = Math.sin(a);
  const pts = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]);
  return ringArea(pts) < 0 ? pts.reverse() : pts;
}

function circleRing(x, z, r, n = 16) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    pts.push([x + Math.cos(t) * r, z + Math.sin(t) * r]);
  }
  return ringArea(pts) < 0 ? pts.reverse() : pts;
}

// ------------------------------------------------------------------ Queen's Tower (87.5 m, Portland stone, copper dome)
function queensTower(L, world) {
  const p = [];
  p.push(part(BOX, STONE_DARK, { y: 2, sx: 16, sy: 4, sz: 16 }));
  p.push(part(BOX, STONE, { y: 29, sx: 14, sy: 50, sz: 14 }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    p.push(part(BOX, STONE_LIGHT, { x: sx * 6.6, y: 31, z: sz * 6.6, sx: 2.2, sy: 62, sz: 2.2 }));
    p.push(part(BOX, STONE_LIGHT, { x: sx * 7.1, y: 68, z: sz * 7.1, sx: 1.8, sy: 4, sz: 1.8 }));
    p.push(part(CONE8, COPPER, { x: sx * 7.1, y: 71.6, z: sz * 7.1, sx: 1.1, sy: 3.2, sz: 1.1 }));
  }
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const fx = Math.sin(a), fz = Math.cos(a);
    for (const y of [17, 31, 44]) {
      for (const off of [-2.8, 2.8]) {
        p.push(part(BOX, SLOT, { x: fx * 7.02 + fz * off, z: fz * 7.02 - fx * off, y, ry: a, sx: 1.1, sy: 6.5, sz: 0.2 }));
      }
    }
    for (const off of [-2.9, 2.9]) {
      p.push(part(BOX, SLOT, { x: fx * 6.33 + fz * off, z: fz * 6.33 - fx * off, y: 59.5, ry: a, sx: 2.5, sy: 8, sz: 0.2 }));
    }
    p.push(part(BOX, STONE_LIGHT, { x: fx * 7.75, z: fz * 7.75, y: 66.5, ry: a, sx: 16, sy: 1.0, sz: 0.3 }));
  }
  p.push(part(BOX, STONE_LIGHT, { y: 60, sx: 12.6, sy: 12, sz: 12.6 }));
  p.push(part(BOX, STONE_DARK, { y: 65.6, sx: 16, sy: 0.8, sz: 16 }));
  p.push(part(CYL(5.4, 5.6, 4, 16), STONE_LIGHT, { y: 68 }));
  p.push(part(HEMI, COPPER, { y: 70, sx: 5.4, sy: 7.3, sz: 5.4 }));
  p.push(part(CYL(1.5, 1.7, 4, 12), COPPER, { y: 79.3 }));
  p.push(part(HEMI, COPPER, { y: 81.3, sx: 1.6, sy: 1.9, sz: 1.6 }));
  p.push(part(CYL(0.12, 0.2, 4.3, 6), GOLD, { y: 85.35 }));
  const mesh = meshOf(mergeParts(p));
  const base = world.groundUnder(squareRing(L.x, L.z, L.a, 8)).min;
  L.base = base;
  mesh.position.set(L.x, base, L.z);
  mesh.rotation.y = -L.a;
  // gallery at the top of the belfry: walkable, with the dome as an obstacle
  world.addPlatform({ x: L.x, z: L.z, a: L.a, half: 7.6, y: base + 66, minY: base + 58, coreR: 0 });
  world.addCollider(circleRing(L.x, L.z, 5.9, 16), base + 60, base + 100);
  return mesh;
}

// ------------------------------------------------------------------ Royal Albert Hall (brick drum, frieze, glass-and-iron dome)
function albertHall(L, world) {
  const bb = new BuildingBuilder();
  const ellipse = (k) => {
    const pts = [];
    const c = Math.cos(L.a), s = Math.sin(L.a);
    const rx = L.rx * 0.86 * k, rz = L.rz * 0.86 * k;
    for (let i = 0; i < 56; i++) {
      const t = (i / 56) * Math.PI * 2;
      const u = Math.cos(t) * rx, v = Math.sin(t) * rz;
      pts.push([L.x + u * c - v * s, L.z + u * s + v * c]);
    }
    return ringArea(pts) < 0 ? pts.reverse() : pts;
  };
  const drum = ellipse(1);
  // the Hall stands on the Kensington Gore level; where the ground falls away to the south its brick base reaches down
  const g = world.groundUnder(drum);
  const b = g.mid - 0.15;
  bb.walls(drum, Math.min(g.min, b), b + 24, rgb('#a4543f'), 1, 6.0, b);
  bb.walls(ellipse(1.006), b + 18.4, b + 21.4, rgb('#e2cf9f'), 0, 3.5, b);
  bb.walls(ellipse(1.006), Math.min(g.min, b), b + 1.6, rgb('#d9c9a5'), 0, 3.5, b);
  bb.walls(ellipse(1.008), b + 23.2, b + 24.2, rgb('#d9c9a5'), 0, 3.5, b);
  bb.dome(drum, b + 24, 17, rgb('#8f9aa1'), 8);
  bb.flat([ellipse(1.008)], b + 24.2, rgb('#d9c9a5'));
  // swap the OpenStreetMap outline (which includes the porches) for the drum itself
  world.removeColliderNear(L.x, L.z, 20);
  world.addCollider(drum, Math.min(g.min, b), b + 42);
  return world.addBuilt(bb);
}

// ------------------------------------------------------------------ Albert Memorial (stepped podium, canopy, gilded spire)
function albertMemorial(L, world) {
  const l = L.l || 69;
  const p = [];
  p.push(part(BOX, '#c9c1b0', { y: 0.55, sx: 0.62 * l, sy: 1.1, sz: 0.62 * l }));
  p.push(part(BOX, '#bfb6a4', { y: 1.65, sx: 0.52 * l, sy: 1.1, sz: 0.52 * l }));
  p.push(part(BOX, '#c9c1b0', { y: 2.75, sx: 0.42 * l, sy: 1.1, sz: 0.42 * l }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    p.push(part(BOX, '#ebe7de', { x: sx * 0.28 * l, y: 3.1, z: sz * 0.28 * l, sx: 4.5, sy: 4, sz: 4.5 }));
    p.push(part(BOX, '#8d6a5d', { x: sx * 5.2, y: 10.7, z: sz * 5.2, sx: 1.6, sy: 12, sz: 1.6 }));
  }
  p.push(part(BOX, '#e6e1d6', { y: 4.0, sx: 14, sy: 1.4, sz: 14 }));
  p.push(part(BOX, '#d8ccb3', { y: 18.3, sx: 12.4, sy: 3.2, sz: 12.4 }));
  p.push(part(BOX, GOLD, { y: 20.1, sx: 12.7, sy: 0.5, sz: 12.7 }));
  p.push(part(CONE4, '#5d5a5f', { y: 23.6, ry: Math.PI / 4, sx: 8.9, sy: 7, sz: 8.9 }));
  p.push(part(CYL(2.6, 3.2, 6, 8), GOLD, { y: 30.1 }));
  p.push(part(CYL(1.6, 2.4, 8, 8), '#3d3a3f', { y: 37.1 }));
  p.push(part(CONE8, GOLD, { y: 46.6, sx: 1.6, sy: 11, sz: 1.6 }));
  p.push(part(BOX, GOLD, { y: 53, sx: 0.3, sy: 1.8, sz: 0.3 }));
  p.push(part(BOX, GOLD, { y: 53.3, sx: 1.0, sy: 0.3, sz: 0.3 }));
  p.push(part(BOX, '#d4af37', { y: 5.6, sx: 1.6, sy: 1.8, sz: 1.4 }));
  p.push(part(SPHERE, '#d4af37', { y: 6.9, sx: 0.45, sy: 0.45, sz: 0.45 }));
  const mesh = meshOf(mergeParts(p));
  const base = world.groundUnder(squareRing(L.x, L.z, L.a, 0.31 * l)).min;
  mesh.position.set(L.x, base, L.z);
  mesh.rotation.y = -L.a;
  const steps = [[0.31 * l, 1.1], [0.26 * l, 2.2], [0.21 * l, 3.3], [7, 4.7]];
  for (const [half, y] of steps) world.addPlatform({ x: L.x, z: L.z, a: L.a, half, y: base + y });
  const c = Math.cos(L.a), s = Math.sin(L.a);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const u = sx * 5.2, v = sz * 5.2;
    world.addCollider(squareRing(L.x + u * c - v * s, L.z + u * s + v * c, L.a, 0.85), base, base + 30);
  }
  world.addCollider(squareRing(L.x, L.z, L.a, 0.9), base, base + 8);
  return mesh;
}

export function buildLandmarks(world, data) {
  const group = new THREE.Group();
  const L = data.landmarks || {};
  if (L.queensTower) group.add(queensTower(L.queensTower, world));
  if (L.albertHall) albertHall(L.albertHall, world);
  if (L.albertMemorial) group.add(albertMemorial(L.albertMemorial, world));
  return group;
}
