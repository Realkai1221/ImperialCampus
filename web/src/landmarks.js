// Hand-built landmarks: Queen's Tower, the Royal Albert Hall and the Albert Memorial.
// Stylised, roughly to scale. Positions and footprints come from OpenStreetMap (world.json "landmarks").
import * as THREE from 'three';
import { BuildingBuilder, part, mergeParts, BOX, CYL, rgb, ringArea } from './geom.js';
import { campusEntrances } from './campus.js';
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

// ------------------------------------------------------------------ Royal School of Mines entrance (Prince Consort Road)
// A Portland stone frontispiece: a tall arched doorway between paired columns, niches with the bronze statues of
// Julius Wernher and Alfred Beit, a cornice with the school's name, and an attic above. Local +z faces the street.
function inscription(text, w, h) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = Math.round((1024 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = '#e2dac9';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#4a463f';
  g.font = `600 ${Math.round(c.height * 0.56)}px Georgia, 'Times New Roman', serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${Math.round(c.height * 0.12)}px`;
  g.fillText(text, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function rsmEntrance(L, world) {
  const STONE_RSM = '#e4dccb', STONE_SHADE = '#cfc6b2', BRONZE = '#4f4636', DARK = '#2a2826', DOOR = '#4a3426';
  const p = [];
  const half = new THREE.CircleGeometry(1, 20, 0, Math.PI);
  // frontispiece wall standing proud of the facade, rusticated base band
  p.push(part(BOX, STONE_RSM, { y: 8, z: 0.6, sx: 19, sy: 16, sz: 1.2 }));
  p.push(part(BOX, STONE_SHADE, { y: 1.6, z: 1.25, sx: 19.4, sy: 3.2, sz: 0.2 }));
  for (let k = 0; k < 5; k++) p.push(part(BOX, '#bdb4a0', { y: 0.55 + k * 0.62, z: 1.36, sx: 19.4, sy: 0.05, sz: 0.04 }));
  // the great arch: dark opening with a round head, doors, fanlight bars
  p.push(part(BOX, DARK, { y: 4.4, z: 1.22, sx: 5.4, sy: 8.8, sz: 0.06 }));
  p.push(part(half, DARK, { y: 8.8, z: 1.25, sx: 2.7, sy: 2.7, sz: 1 }));
  p.push(part(BOX, DOOR, { y: 2.3, z: 1.26, sx: 3.2, sy: 4.6, sz: 0.06 }));
  p.push(part(BOX, '#6b4c35', { y: 2.3, z: 1.3, sx: 0.08, sy: 4.4, sz: 0.04 }));
  for (const x of [-1.5, 0, 1.5]) p.push(part(BOX, '#3a3631', { x, y: 7.0, z: 1.29, sx: 0.08, sy: 3.4, sz: 0.04 }));
  // arch surround and keystone
  p.push(part(BOX, STONE_SHADE, { x: -2.95, y: 4.4, z: 1.3, sx: 0.5, sy: 8.8, sz: 0.2 }));
  p.push(part(BOX, STONE_SHADE, { x: 2.95, y: 4.4, z: 1.3, sx: 0.5, sy: 8.8, sz: 0.2 }));
  p.push(part(BOX, STONE_RSM, { y: 11.45, z: 1.35, sx: 0.9, sy: 1.2, sz: 0.3 }));
  // paired columns with bases and capitals
  for (const s of [-1, 1]) {
    for (const x of [4.0, 5.5]) {
      p.push(part(CYL(0.38, 0.42, 9.4, 14), STONE_RSM, { x: s * x, y: 5.6, z: 1.75 }));
      p.push(part(BOX, STONE_SHADE, { x: s * x, y: 0.55, z: 1.75, sx: 1.0, sy: 1.1, sz: 1.0 }));
      p.push(part(BOX, STONE_RSM, { x: s * x, y: 10.45, z: 1.75, sx: 1.05, sy: 0.5, sz: 1.05 }));
    }
    // niche with a bronze statue on a pedestal
    p.push(part(BOX, '#8f8775', { x: s * 7.6, y: 4.6, z: 1.21, sx: 1.9, sy: 4.4, sz: 0.04 }));
    p.push(part(half, '#8f8775', { x: s * 7.6, y: 6.8, z: 1.22, sx: 0.95, sy: 0.95, sz: 1 }));
    p.push(part(BOX, STONE_SHADE, { x: s * 7.6, y: 2.05, z: 1.6, sx: 1.6, sy: 0.9, sz: 0.9 }));
    p.push(part(CYL(0.32, 0.42, 2.0, 10), BRONZE, { x: s * 7.6, y: 3.5, z: 1.55 }));
    p.push(part(CYL(0.26, 0.3, 0.7, 10), BRONZE, { x: s * 7.6, y: 4.85, z: 1.55 }));
    p.push(part(SPHERE, BRONZE, { x: s * 7.6, y: 5.45, z: 1.55, sx: 0.22, sy: 0.26, sz: 0.22 }));
  }
  // entablature, cornice and attic with a balustrade
  p.push(part(BOX, STONE_RSM, { y: 11.4, z: 1.0, sx: 19.6, sy: 1.6, sz: 2.0 }));
  p.push(part(BOX, STONE_SHADE, { y: 12.35, z: 1.15, sx: 20.4, sy: 0.35, sz: 2.4 }));
  p.push(part(BOX, STONE_RSM, { y: 14.0, z: 0.5, sx: 13, sy: 3.0, sz: 1.0 }));
  p.push(part(BOX, STONE_SHADE, { y: 15.6, z: 0.6, sx: 13.6, sy: 0.3, sz: 1.3 }));
  for (let k = -5; k <= 5; k++) p.push(part(CYL(0.12, 0.16, 0.8, 8), STONE_RSM, { x: k * 1.15, y: 16.15, z: 0.6 }));
  p.push(part(BOX, STONE_SHADE, { y: 16.6, z: 0.6, sx: 13.6, sy: 0.2, sz: 1.2 }));
  // steps up to the door
  for (let k = 0; k < 3; k++) p.push(part(BOX, '#d2cab8', { y: 0.08 + k * 0.16, z: 2.9 - k * 0.45, sx: 9 - k * 0.8, sy: 0.16 + k * 0.32, sz: 0.5 }));

  const mesh = meshOf(mergeParts(p));
  const c = Math.cos(L.a), sn = Math.sin(L.a);
  const ring = [[-10, -0.2], [10, -0.2], [10, 3.3], [-10, 3.3]].map(([u, v]) => [L.x + u * c + v * sn, L.z - u * sn + v * c]);
  const base = world.groundUnder(ring).min;
  const group = new THREE.Group();
  group.position.set(L.x, base, L.z);
  group.rotation.y = L.a;
  group.add(mesh);
  // the name on the entablature
  const name = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.9), new THREE.MeshLambertMaterial({ map: inscription('ROYAL SCHOOL OF MINES', 12, 0.9) }));
  name.position.set(0, 11.35, 2.01);
  name.receiveShadow = true;
  group.add(name);
  // the projecting block is solid; the steps are low enough to walk up
  const block = [[-10, -0.2], [10, -0.2], [10, 2.3], [-10, 2.3]].map(([u, v]) => [L.x + u * c + v * sn, L.z - u * sn + v * c]);
  world.addCollider(block, base, base + 17);
  return group;
}

// ------------------------------------------------------------------ Beit Quadrangle gateway (Prince Consort Road)
// A Portland stone archway set into Beit Hall's red brick front, with wrought-iron gates into the quadrangle.
function beitGate(L, world) {
  const STONE_B = '#e2dac8', SHADE_B = '#c9bfa9', IRON = '#26292c';
  const half = new THREE.CircleGeometry(1, 18, 0, Math.PI);
  const p = [];
  p.push(part(BOX, STONE_B, { y: 4.6, z: 0.3, sx: 7.4, sy: 9.2, sz: 0.6 }));
  p.push(part(BOX, SHADE_B, { y: 9.35, z: 0.42, sx: 7.9, sy: 0.4, sz: 0.85 }));
  p.push(part(BOX, STONE_B, { y: 10.1, z: 0.3, sx: 3.2, sy: 1.1, sz: 0.5 }));
  p.push(part(BOX, '#2b2725', { y: 2.5, z: 0.61, sx: 3.6, sy: 5.0, sz: 0.04 }));
  p.push(part(half, '#2b2725', { y: 5.0, z: 0.63, sx: 1.8, sy: 1.8, sz: 1 }));
  p.push(part(BOX, SHADE_B, { y: 6.95, z: 0.7, sx: 0.7, sy: 0.9, sz: 0.25 })); // keystone
  for (const s of [-1, 1]) {
    p.push(part(BOX, SHADE_B, { x: s * 2.35, y: 3.4, z: 0.72, sx: 0.9, sy: 6.8, sz: 0.3 }));
    p.push(part(BOX, SHADE_B, { x: s * 3.4, y: 4.6, z: 0.66, sx: 0.5, sy: 9.0, sz: 0.2 }));
  }
  for (let k = -8; k <= 8; k++) p.push(part(BOX, IRON, { x: k * 0.21, y: 2.3, z: 0.75, sx: 0.035, sy: 4.4, sz: 0.035 }));
  for (const y of [0.25, 2.3, 4.4]) p.push(part(BOX, IRON, { y, z: 0.75, sx: 3.5, sy: 0.07, sz: 0.05 }));
  const mesh = meshOf(mergeParts(p));
  const c = Math.cos(L.a), sn = Math.sin(L.a);
  const ring = [[-4, -0.2], [4, -0.2], [4, 1.2], [-4, 1.2]].map(([u, v]) => [L.x + u * c + v * sn, L.z - u * sn + v * c]);
  const base = world.groundUnder(ring).min;
  mesh.position.set(L.x, base, L.z);
  mesh.rotation.y = L.a;
  return mesh;
}

export function buildLandmarks(world, data) {
  const group = new THREE.Group();
  const L = data.landmarks || {};
  if (L.queensTower) group.add(queensTower(L.queensTower, world));
  if (L.albertHall) albertHall(L.albertHall, world);
  if (L.albertMemorial) group.add(albertMemorial(L.albertMemorial, world));
  if (L.rsmEntrance) group.add(rsmEntrance(L.rsmEntrance, world));
  if (L.beitGate) group.add(beitGate(L.beitGate, world));
  group.add(campusEntrances(world, data));
  return group;
}
