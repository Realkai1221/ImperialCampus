// Raised decks (world.json "decks", traced from the LiDAR in build_world.py): Dalby Court, about 4 m up between the
// EEE building, the Faculty Building and Bessemer. From Street View (2016), the satellite view and the LiDAR: pale
// slabs crossed by darker bands, black parapets on its open edges, café tables along the Faculty Building, palms in
// coloured planters and trees in raised planters to the north, banners by EEE, a bridge over Unwin Road, Ayrton
// Road running into a tunnel underneath, and a wing south along EEE ending in 32 steps down towards Queen's Tower.
import * as THREE from 'three';
import { FlatBuilder, part, mergeParts, BOX, CYL, ringArea, pointInRing, SURF, rgb } from './geom.js';
import { drapeSurfaces } from './surfaces.js';
import { masonryMaterial } from './queenstower.js';

const SLAB = '#d9d5cb';
const BAND = '#8e8c87';
const WALL = '#b5b1a8';
const FASCIA = '#cfcbc2';
const PARAPET = '#25272a';
const RAIL = '#9ba1a7';
const STEP = '#b9b5ac';

/** The Sherfield Walkway on the map: its door from Dalby Court, then the route to Huxley (see the walkway below). */
export const WALKWAY_DOOR = [47.12, -59.51];
export const WALKWAY_ROUTE = [[47.0, -59.5], [43.5, -57.7], [27.8, -55.7], [-2.4, -51.9], [-62.6, -45.5],
  [-122.05, -38.75], [-146.2, -36.0], [-146.4, -38.4], [-147.0, -41.5], [-160.0, -42.0], [-178.6, -42.5]];

/** Every deck: its paving, walls, parapets, stairs and furniture. Returns a group to add to the scene. */
export function buildDecks(world, data) {
  const group = new THREE.Group();
  for (const d of world.decks) {
    if (d.n === 'Dalby Court') group.add(dalbyCourt(world, data, d));
  }
  return group;
}

/** A box running from za to zb, [x0, x1] wide at za and [x0b, x1b] at zb, whose bottom is flat at yBot and whose top
 *  slopes from yTopA (at za) to yTopB. */
function prism([x0, x1], [x0b, x1b], za, zb, yBot, yTopA, yTopB, hex) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), py = p.getY(i), atA = p.getZ(i) < 0;
    const x = atA ? (px < 0 ? x0 : x1) : (px < 0 ? x0b : x1b);
    p.setXYZ(i, x, py < 0 ? yBot : atA ? yTopA : yTopB, atA ? za : zb);
  }
  g.computeVertexNormals();
  const out = part(g, hex, {});
  g.dispose();
  return out;
}

/** Horizontal runs of a ring along z = zc (pairs of x). */
function runs(ring, zc) {
  const xs = [];
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
    if ((az <= zc) !== (bz <= zc)) xs.push(ax + ((zc - az) / (bz - az)) * (bx - ax));
  }
  xs.sort((a, b) => a - b);
  const out = [];
  for (let k = 0; k + 1 < xs.length; k += 2) out.push([xs[k], xs[k + 1]]);
  return out;
}

function dalbyCourt(world, data, d) {
  const low = world.quality === 'low';
  const group = new THREE.Group();
  const Y = d.y;
  const rings = [...d.solid, ...d.bridge];
  const onDeck = (x, z) => rings.some((r) => pointInRing(x, z, r));
  const parts = [], dark = [];
  const box = (arr, hex, x, y, z, sx, sy, sz, ry = 0) => arr.push(part(BOX, hex, { x, y, z, sx, sy, sz, ry }));
  /** A box along the segment a-b (centred on it, `off` out to one side), from y0 to y1. */
  const along = (arr, hex, a, b, y0, y1, t, off = 0) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) return;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    arr.push(part(BOX, hex, { x: (a[0] + b[0]) / 2 - uz * off, y: (y0 + y1) / 2, z: (a[1] + b[1]) / 2 + ux * off, ry: Math.atan2(-uz, ux), sx: L, sy: y1 - y0, sz: t }));
  };

  // ---------------------------------------------- the paving: big pale slabs, a darker band every 8 m across it
  const fb = new FlatBuilder(() => Y, 6);
  fb.surface = SURF.stone;
  for (const r of rings) fb.poly([r], 0.0, rgb(SLAB));
  const xs = rings.flat().map((p) => p[0]), zs = rings.flat().map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  for (let bx = x0 + 6; bx < x1; bx += 8) {
    for (let z = Math.floor(z0); z < z1; z += 1) {
      for (const r of rings) {
        for (const [ra, rb] of runs(r, z + 0.5)) {
          if (bx - 0.3 < ra || bx + 0.3 > rb) continue;
          fb.quad([bx - 0.3, z], [bx + 0.3, z], [bx + 0.3, z + 1], [bx - 0.3, z + 1], 0.004, rgb(BAND));
        }
      }
    }
  }
  const deckMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  deckMat.onBeforeCompile = (shader) => drapeSurfaces(shader, low);
  deckMat.customProgramCacheKey = () => `imperial-deck-v1-${low ? 'low' : 'full'}`;
  const top = fb.mesh(deckMat, 0);
  top.frustumCulled = true;
  group.add(top);

  // ---------------------------------------------- the edges: retaining walls, a fascia, parapets where it is open
  // An edge is open when the ground beyond it is neither another part of the deck nor a building.
  const stairTop = { z: -45.5, x0: 51.5, x1: 56.5 };
  // where the edge stays open: the top of the steps, and the top of the timber ramp
  const openings = [stairTop, { z: -86.0, x0: 106.4, x1: 111.1 }];
  const edges = [];
  for (const [kind, list] of [['solid', d.solid], ['bridge', d.bridge]]) {
    for (const ring of list) {
      const r = ringArea(ring) < 0 ? [...ring].reverse() : ring;
      for (let i = 0; i < r.length; i++) edges.push({ kind, a: r[i], b: r[(i + 1) % r.length] });
    }
  }
  for (const e of edges) {
    const [ax, az] = e.a, [bx, bz] = e.b;
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.3) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, ox = uz, oz = -ux; // outwards, for a ring turning anticlockwise
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const outside = (t, o) => [ax + ux * t + ox * o, az + uz * t + oz * o];
    // decide per 2 m piece, so the parapet stops where a building or another part of the deck begins
    const n = Math.max(1, Math.round(L / 2));
    let ground = Infinity;
    for (let k = 0; k <= n; k++) { const [px, pz] = outside((L * k) / n, 1.2); ground = Math.min(ground, world.heightAt(px, pz)); }
    const shared = onDeck(...outside(L / 2, 0.6));
    if (e.kind === 'solid' && !shared) {
      along(parts, WALL, e.a, e.b, ground - 0.3, Y - 0.85, 0.3, 0.15);    // the retaining wall
    }
    if (!shared) along(parts, FASCIA, e.a, e.b, Y - 0.85, Y + 0.02, 0.36, 0.17); // the slab edge
    for (let k = 0; k < n; k++) {
      const t0 = (L * k) / n, t1 = (L * (k + 1)) / n, tm = (t0 + t1) / 2;
      const [px, pz] = outside(tm, 1.0);
      if (onDeck(px, pz)) continue;
      if (world.solidAt(px, pz, Y + 0.6)) continue; // a building wall comes up to the deck here
      // the parapet stands on the deck just inside its edge, and leaves the top of the stairs open
      let pieces = [[t0, t1]];
      for (const op of openings) {
        if (Math.abs(uz) > 0.05 || Math.abs(az - op.z) > 0.3) continue;
        const tA = (op.x0 - ax) / ux, tB = (op.x1 - ax) / ux, lo = Math.min(tA, tB), hi = Math.max(tA, tB);
        pieces = pieces.flatMap(([p, q]) => [[p, Math.min(q, lo)], [Math.max(p, hi), q]]).filter(([p, q]) => q - p > 0.2);
      }
      for (const [p, q] of pieces) {
        const pa = [ax + ux * p, az + uz * p], pb = [ax + ux * q, az + uz * q];
        along(parts, PARAPET, pa, pb, Y, Y + 1.05, 0.24, 0.12);
        along(parts, RAIL, pa, pb, Y + 1.08, Y + 1.13, 0.08, 0.12);
      }
    }
  }

  // ---------------------------------------------- under the bridge over Unwin Road: its soffit and columns
  for (const ring of d.bridge) {
    const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, z)));
    const g = new THREE.ShapeGeometry(shape);
    g.rotateX(Math.PI / 2); // lie flat facing down: (x, z) -> (x, 0, z) seen from below
    g.translate(0, Y - 0.85, 0);
    g.deleteAttribute('uv');
    const col = new Float32Array(g.attributes.position.count * 3).fill(0.55);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    parts.push(g.toNonIndexed());
    for (const [x, z] of ring) {
      const gy = world.heightAt(x, z);
      box(parts, WALL, x, (gy - 0.2 + Y - 0.85) / 2, z, 0.6, Y - 0.85 - gy + 0.2, 0.6);
    }
  }
  // Ayrton Road runs into a tunnel under the court, on the east face of its main block beside the bridge
  {
    const gx = 98.5, gz = -74.5, gy = world.heightAt(gx + 2, gz);
    const h = Math.min(3.8, Y - gy - 0.9);
    box(dark, '#18191c', gx + 0.04, gy + h / 2, gz, 0.08, h, 6.2);
    box(parts, FASCIA, gx + 0.12, gy + h + 0.2, gz, 0.24, 0.4, 6.8);
  }

  // ---------------------------------------------- the 32 steps down from the south end of the wing, in two flights
  const walk = [];
  {
    const sx0 = stairTop.x0, sx1 = stairTop.x1, cx = (sx0 + sx1) / 2, w = sx1 - sx0;
    const tread = 0.28, landing = 1.2;
    const footZ = stairTop.z + 16 * tread * 2 + landing;
    const foot = world.heightAt(cx, footZ + 0.5);
    const rise = (Y - foot) / 32;
    let z = stairTop.z, y = Y;
    const lowY = foot - 0.3;
    for (let k = 0; k < 32; k++) {
      if (k === 16) { // the half landing
        box(parts, STEP, cx, (lowY + y) / 2, z + landing / 2, w, y - lowY, landing);
        walk.push({ x: cx, z: z + landing / 2, hu: w / 2, hv: landing / 2, y });
        z += landing;
      }
      y -= rise;
      box(parts, STEP, cx, (lowY + y) / 2, z + tread / 2, w, y - lowY, tread);
      box(parts, '#cbc7be', cx, y - 0.015, z + 0.03, w, 0.03, 0.06); // nosing
      walk.push({ x: cx, z: z + tread / 2, hu: w / 2, hv: tread / 2, y });
      z += tread;
    }
    // side walls stepping down with the flights, and steel handrails
    for (const s of walk) {
      const hv = s.hv * 2;
      for (const sx of [sx0 - 0.15, sx1 + 0.15]) box(parts, WALL, sx, (lowY + s.y + 0.9) / 2, s.z, 0.3, s.y + 0.9 - lowY, hv + 0.01);
    }
    for (const sx of [sx0 + 0.15, cx, sx1 - 0.15]) {
      for (const [za, zb, ya, yb] of [[stairTop.z, stairTop.z + 16 * tread, Y, Y - 16 * rise], [stairTop.z + 16 * tread + landing, footZ, Y - 16 * rise, foot]]) {
        const L = Math.hypot(zb - za, ya - yb);
        const g = new THREE.BoxGeometry(0.05, 0.05, L);
        g.rotateX(Math.atan2(ya - yb, zb - za));
        parts.push(part(g, RAIL, { x: sx, y: (ya + yb) / 2 + 0.95, z: (za + zb) / 2 }));
        g.dispose();
        for (const t of [0.15, 0.85]) box(parts, RAIL, sx, ya + (yb - ya) * t + 0.47, za + (zb - za) * t, 0.05, 0.95, 0.05);
      }
    }
  }
  for (const s of walk) world.addPlatform({ x: s.x, z: s.z, a: 0, hu: s.hu, hv: s.hv, y: s.y });

  // ---------------------------------------------- the timber ramp from the east end of the court down to Unwin Road
  // Street View (2016): grey timber decking running down to the south, a ribbed grey wall on the court side and a black
  // parapet with a steel handrail against the red-brick building on the other, tactile paving at the top. It follows
  // that building's west face (as the game draws it: x 111.94 at z -80, leaning 0.12 m east per metre south). At the
  // bottom, the lane past the Faculty Building leads west to the passage and Dangoor Plaza.
  const faceX = (z) => 111.94 + (z + 80) * 0.1202;
  {
    const zt = -86.0, zf = -34.0;
    const xe = (z) => faceX(z) - 0.45, xw = (z) => xe(z) - 4.4, xc = (z) => xe(z) - 2.2;
    const gF = world.heightAt(xc(zf), zf + 0.5);
    const yAt = (z) => Y + ((gF - Y) * (z - zt)) / (zf - zt);
    const N = Math.ceil((zf - zt) / 2);
    for (let i = 0; i < N; i++) {
      const za = zt + ((zf - zt) * i) / N, zb = zt + ((zf - zt) * (i + 1)) / N, ya = yAt(za), yb = yAt(zb);
      const gl = Math.min(world.heightAt(xc(za), za), world.heightAt(xc(zb), zb)) - 0.3;
      parts.push(prism([xw(za) - 0.3, xe(za) + 0.3], [xw(zb) - 0.3, xe(zb) + 0.3], za, zb, gl, ya - 0.05, yb - 0.05, '#55575b'));
      parts.push(prism([xw(za) - 0.3, xw(za)], [xw(zb) - 0.3, xw(zb)], za, zb, ya - 0.05, ya + 1.05, yb + 1.05, '#7f8389'));
      parts.push(prism([xe(za), xe(za) + 0.3], [xe(zb), xe(zb) + 0.3], za, zb, ya - 0.05, ya + 1.05, yb + 1.05, PARAPET));
      for (let k = 0; k < 2; k++) {
        const zc = za + ((zb - za) * (k + 0.5)) / 2;
        world.addPlatform({ x: xc(zc), z: zc, a: 0, hu: 2.2, hv: (zb - za) / 4, y: yAt(zc) });
      }
      const top = Math.min(ya, yb) - 0.3;
      if (top > gl + 0.8) {
        world.addCollider([[xw(za) - 0.3, za], [xe(za) + 0.3, za], [xe(zb) + 0.3, zb], [xw(zb) - 0.3, zb]], gl, top);
      }
    }
    // the decking: planks running down the ramp, a hand's width apart, and the handrail
    const dz = zf - zt, dx = xc(zf) - xc(zt), run = Math.hypot(dx, dz);
    const L = Math.hypot(run, Y - gF), tilt = Math.atan2(Y - gF, run), yaw = Math.atan2(dx, dz);
    const rod = (hex, off, y, w, h) => {
      const g = new THREE.BoxGeometry(w, h, L);
      g.rotateX(tilt);
      g.rotateY(yaw);
      const zm = (zt + zf) / 2;
      parts.push(part(g, hex, { x: xc(zm) + off * Math.cos(yaw), y: (Y + gF) / 2 + y, z: zm - off * Math.sin(yaw) }));
      g.dispose();
    };
    for (let off = -2.12, k = 0; off < 2.15; off += 0.16, k++) rod(k % 3 ? '#999a97' : '#8d8e8c', off, -0.02, 0.135, 0.04);
    rod(RAIL, 2.1, 0.92, 0.06, 0.06);
    box(parts, '#c9c4b5', xc(zt), Y + 0.01, zt - 0.4, 4.4, 0.02, 0.8);
    box(parts, '#c9c4b5', xc(zf), gF + 0.03, zf + 0.4, 4.4, 0.03, 0.8);
  }

  // ---------------------------------------------- the red-brick building beside the ramp (Street View, 2016)
  // Brick on its west face along the ramp and on its north face onto the court, a stone pilaster at the corner, glazed
  // doors in a stone frame facing the court, and the campus map on the wall at the top of the ramp.
  const brick = [];
  {
    const z0 = -81.2, z1 = -34.0, top = Y + 8.5;
    const ga = world.heightAt(faceX(z1) - 1, z1) - 0.3;
    const a = [faceX(z0), z0], b = [faceX(z1), z1];
    along(brick, '#9a4a38', a, b, ga, top, 0.14, 0.07);                       // west face
    along(parts, '#d9d4c8', a, b, top, top + 0.45, 0.3, 0.15);                // stone coping
    along(parts, '#d9d4c8', a, b, Y + 3.6, Y + 3.85, 0.2, 0.1);               // a stone band at the first floor
    // the north face onto the court, with its doors
    const n0 = [126.0, z0], n1 = [faceX(z0), z0];
    along(brick, '#9a4a38', n0, n1, Y - 0.1, top, 0.14, 0.07);
    along(parts, '#d9d4c8', n0, n1, top, top + 0.45, 0.3, 0.15);
    box(parts, '#d9d4c8', faceX(z0) - 0.1, (Y + top) / 2, z0 - 0.1, 0.9, top - Y, 0.9);     // corner pilaster
    const dx0 = 113.6, dx1 = 117.8;                                                         // glazed doors
    box(parts, '#d9d4c8', (dx0 + dx1) / 2, Y + 1.65, z0 - 0.2, dx1 - dx0 + 0.6, 3.3, 0.12); // stone frame
    box(dark, '#2b3440', (dx0 + dx1) / 2, Y + 1.45, z0 - 0.27, dx1 - dx0, 2.9, 0.04);
    for (let x = dx0; x <= dx1 + 0.01; x += (dx1 - dx0) / 4) box(parts, '#cfd3d6', x, Y + 1.45, z0 - 0.3, 0.07, 2.9, 0.05);
    box(parts, '#cfd3d6', (dx0 + dx1) / 2, Y + 2.35, z0 - 0.3, dx1 - dx0, 0.06, 0.05);
    for (const x of [(dx0 + dx1) / 2 - 0.25, (dx0 + dx1) / 2 + 0.25]) box(parts, '#9aa3ab', x, Y + 1.1, z0 - 0.33, 0.04, 0.5, 0.04);
    box(parts, '#f2f2ef', dx1 + 1.2, Y + 1.5, z0 - 0.12, 0.8, 1.1, 0.05);                  // a notice board
    // the campus map on the west wall at the top of the ramp, and a small sign beside it
    const mz = -76.5, rampY = Y + ((world.heightAt(faceX(-34) - 2.6, -33.5) - Y) * (mz + 86)) / 52;
    parts.push(part(BOX, '#f4f4f1', { x: faceX(mz) - 0.16, y: rampY + 1.75, z: mz, ry: Math.atan2(-0.1202, 1) + Math.PI / 2, sx: 1.3, sy: 1.6, sz: 0.04 }));
    parts.push(part(BOX, '#7fae6e', { x: faceX(mz) - 0.19, y: rampY + 1.75, z: mz, ry: Math.atan2(-0.1202, 1) + Math.PI / 2, sx: 1.05, sy: 1.0, sz: 0.02 }));
    parts.push(part(BOX, '#f4f4f1', { x: faceX(mz - 3) - 0.16, y: rampY + 1.6, z: mz - 3, ry: Math.atan2(-0.1202, 1) + Math.PI / 2, sx: 0.6, sy: 0.9, sz: 0.04 }));
    // upper windows in the brick, as in the photo
    for (let z = z0 + 4; z < z1 - 2; z += 4.2) {
      const p0 = [faceX(z - 0.8), z - 0.8], p1 = [faceX(z + 0.8), z + 0.8];
      along(dark, '#26303b', p0, p1, Y + 4.6, Y + 7.6, 0.04, 0.16);
      along(parts, '#d9d4c8', p0, p1, Y + 4.45, Y + 4.6, 0.2, 0.18);
    }
  }

  // ---------------------------------------------- the passage from the foot of the steps to Dangoor Plaza
  // OpenStreetMap: a covered way through the corner where EEE meets Skempton. Its faces are where the game draws the
  // building's walls across it (x 34.6 and 50.3 along z -29); the passage is 4.6 m wide and 3.2 m high.
  const glow = [];
  {
    const pz = -29.0, hw = 2.3, H = 3.2, xa = 34.62, xb = 50.28;
    const g = Math.min(world.heightAt(xa, pz), world.heightAt(xb, pz)) - 0.05;
    const L = xb - xa, mx = (xa + xb) / 2;
    for (const sd of [-1, 1]) box(parts, '#cfcac0', mx, g + H / 2, pz + sd * (hw + 0.15), L - 0.1, H + 0.2, 0.3);
    box(parts, '#e2dfd8', mx, g + H + 0.12, pz, L - 0.1, 0.24, hw * 2 + 0.6);
    for (let x = xa + 2; x < xb - 1; x += 3.5) box(glow, '#fff6e0', x, g + H - 0.02, pz, 1.2, 0.04, 0.5);
    // the mouths: dark from outside (a plane facing out, so from inside you see out), in a concrete surround
    for (const [fx, nx, nz] of [[xa, -0.99, 0.14], [xb, 0.99, -0.11]]) {
      const ry = Math.atan2(nx, nz);
      const plane = new THREE.PlaneGeometry(hw * 2, H);
      const mouth = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: '#17181b' }));
      mouth.position.set(fx + nx * 0.06, g + H / 2, pz + nz * 0.06);
      mouth.rotation.y = ry;
      group.add(mouth);
      const at = (u, o) => ({ x: fx + nx * o + Math.cos(ry) * u, z: pz + nz * o - Math.sin(ry) * u });
      for (const sd of [-1, 1]) parts.push(part(BOX, FASCIA, { ...at(sd * (hw + 0.2), 0.12), y: g + H / 2, ry, sx: 0.4, sy: H, sz: 0.24 }));
      parts.push(part(BOX, FASCIA, { ...at(0, 0.12), y: g + H + 0.25, ry, sx: hw * 2 + 0.8, sy: 0.5, sz: 0.24 }));
    }
    world.addPassage([xa - 1.2, pz], [xb + 1.2, pz], hw, g + H - 1.0);
  }

  // ---------------------------------------------- the Sherfield Walkway: Dalby Court to Huxley, on the first floor
  // OpenStreetMap: from the court's west end through EEE and Sherfield, then a covered bridge (LiDAR: roof about 7 m up
  // where it crosses open ground) into Huxley. Inside Huxley it carries on to a stair down to the No. 180 Queen's Gate
  // lobby, so you come out on Queen's Gate. Where the game draws a building over it, it is an indoor corridor; where it
  // does not, a glazed bridge. All of it is walkable (passages through the buildings, platforms underfoot).
  const glass = [];
  {
    const W = 1.5; // half its width
    const hux = world.surfaceAt(-182.2, -42.7) + 0.45; // the Huxley lobby floor (see addHuxleyEntrance)
    // [x, z, level, kind of the stretch that starts here: 'in' corridor, 'bridge', 'stair', 'out' (exit)]
    const N = [
      [47.0, -59.5, Y, 'in'], [43.5, -57.7, Y, 'in'], [27.8, -55.7, Y, 'in'], [-2.4, -51.9, Y, 'in'],
      [-62.6, -45.5, Y, 'in'], [-122.05, -38.75, Y, 'bridge'], [-146.2, -36.0, Y, 'in'], [-146.4, -38.4, Y, 'in'], [-147.0, -41.5, Y, 'in'],
      [-160.0, -42.0, Y, 'stair'], [-165.6, -42.2, hux, 'in'], [-178.6, -42.5, hux, 'out'], [-182.0, -42.7, hux, null],
    ];
    const ry = (ux, uz) => Math.atan2(-uz, ux);
    const indoor = [];
    for (let i = 0; i < N.length - 1; i++) {
      const [ax, az, ya, kind] = N[i], [bx, bz, yb] = N[i + 1];
      const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, a = ry(ux, uz);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const side = (o) => ({ x: mx - uz * o, z: mz + ux * o });
      // walking: a passage through whatever building is here (a little longer at each end, so bends join up)
      const lo = Math.min(ya, yb), hi = Math.max(ya, yb);
      world.addPassage([ax - ux * (i ? 1.2 : 2.5), az - uz * (i ? 1.2 : 2.5)], [bx + ux * 1.2, bz + uz * 1.2], W, hi + 2.2, lo - (kind === 'out' ? 1.6 : 0.6));
      if (kind === 'stair') {
        const n = Math.max(2, Math.round((ya - yb) / 0.16)), t = L / n;
        for (let k = 0; k < n; k++) {
          const y = ya - ((ya - yb) * (k + 1)) / n, d = t * (k + 0.5);
          const px = ax + ux * d, pz = az + uz * d;
          parts.push(part(BOX, '#bdb8ae', { x: px, y: (yb - 0.3 + y) / 2, z: pz, ry: a, sx: t, sy: y - yb + 0.3, sz: W * 2 }));
          world.addPlatform({ x: px, z: pz, a: Math.atan2(uz, ux), hu: t / 2, hv: W, y });
        }
      } else if (kind) {
        world.addPlatform({ x: mx, z: mz, a: Math.atan2(uz, ux), hu: L / 2 + 0.3, hv: W, y: ya });
      }
      if (kind === 'out' || !kind) continue;
      const y0 = Math.min(ya, yb), yTop = Math.max(ya, yb) + 2.7;
      if (kind === 'bridge') {
        // a glazed bridge: slab, blue-framed glass sides, a flat roof, white columns down to the ground
        parts.push(part(BOX, '#d6d3cc', { x: mx, y: ya - 0.25, z: mz, ry: a, sx: L, sy: 0.5, sz: W * 2 + 0.4 }));
        parts.push(part(BOX, '#e9e9e5', { x: mx, y: ya + 2.95, z: mz, ry: a, sx: L, sy: 0.3, sz: W * 2 + 0.6 }));
        parts.push(part(BOX, '#2f5aa8', { x: mx, y: ya + 2.75, z: mz, ry: a, sx: L, sy: 0.14, sz: W * 2 + 0.66 }));
        for (const o of [-W - 0.1, W + 0.1]) {
          glass.push(part(BOX, '#9fc0d4', { ...side(o), y: ya + 1.35, ry: a, sx: L, sy: 2.5, sz: 0.04 }));
          parts.push(part(BOX, '#2f5aa8', { ...side(o), y: ya + 1.05, ry: a, sx: L, sy: 0.06, sz: 0.08 }));
          parts.push(part(BOX, '#2f5aa8', { ...side(o), y: ya + 0.12, ry: a, sx: L, sy: 0.22, sz: 0.1 }));
          for (let d = 0; d < L; d += 1.8) {
            const p0 = { x: ax + ux * d - uz * o, z: az + uz * d + ux * o };
            parts.push(part(BOX, '#2f5aa8', { ...p0, y: ya + 1.35, ry: a, sx: 0.07, sy: 2.6, sz: 0.09 }));
          }
        }
        for (let d = 6; d < L - 3; d += 12) {
          const px = ax + ux * d, pz = az + uz * d, g = world.heightAt(px, pz);
          parts.push(part(BOX, '#e4e3df', { x: px, y: (g + ya - 0.5) / 2, z: pz, ry: a, sx: 0.6, sy: ya - 0.5 - g, sz: 0.6 }));
        }
      } else {
        // an indoor corridor: floor, cream walls, a white ceiling with lights, doors along it
        if (kind !== 'stair') parts.push(part(BOX, '#c9c4ba', { x: mx, y: ya - 0.06, z: mz, ry: a, sx: L + 0.2, sy: 0.12, sz: W * 2 }));
        const hgt = yTop - y0 + (kind === 'stair' ? 0 : 0);
        for (const o of [-W - 0.1, W + 0.1]) {
          parts.push(part(BOX, '#ebe7df', { ...side(o), y: y0 + hgt / 2, ry: a, sx: L + 0.2, sy: hgt + 0.2, sz: 0.2 }));
          if (kind === 'in') for (let d = 3; d < L - 1.5; d += 9) {
            const p0 = { x: ax + ux * d - uz * (o * 0.94), z: az + uz * d + ux * (o * 0.94) };
            parts.push(part(BOX, '#6b5641', { ...p0, y: ya + 1.05, ry: a, sx: 0.95, sy: 2.1, sz: 0.04 }));
          }
        }
        glow.push(part(BOX, '#cfccc4', { x: mx, y: yTop + 0.1, z: mz, ry: a, sx: L + 0.2, sy: 0.2, sz: W * 2 + 0.4 })); // lit ceiling
        indoor.push([ax, az, bx, bz]);
        for (let d = 1.5; d < L; d += 4) {
          const yl = ya + (yb - ya) * (d / L) + 2.68;
          glow.push(part(BOX, '#fff6e0', { x: ax + ux * d, y: Math.min(yl, yTop - 0.02), z: az + uz * d, ry: a, sx: 1.2, sy: 0.04, sz: 0.5 }));
        }
      }
    }
    // trees the LiDAR found where the corridor now runs (courtyards inside the buildings) would stand in it
    world.hideTrees((x, z) => indoor.some(([ax, az, bx, bz]) => {
      const L = Math.hypot(bx - ax, bz - az), t = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L);
      if (t < -0.05 || t > 1.05) return false;
      return Math.abs(((x - ax) * (bz - az) - (z - az) * (bx - ax)) / L) < W + 2.5;
    }));
    // the walkway's name over its door into EEE from the court, white on Imperial blue like the building signs
    {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 160;
      const g = c.getContext('2d');
      g.fillStyle = '#003e74'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 84px "Helvetica Neue", Arial, sans-serif';
      if ('letterSpacing' in g) g.letterSpacing = '6px';
      g.fillText('Sherfield Walkway', c.width / 2, c.height / 2 + 4);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.45),
        new THREE.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.08 }));
      const signMat = sign.material;
      world.nightHooks.push((n) => { signMat.emissiveIntensity = 0.08 + 0.6 * n; });
      sign.position.set(47.12 + 0.99 * 0.22, Y + 3.2, -59.51 - 0.12 * 0.22);
      sign.rotation.y = Math.atan2(0.99, -0.12);
      sign.receiveShadow = true;
      group.add(sign);
    }
    // doors where it leaves a building: dark glass seen from outside (a plane facing out), in a light frame
    for (const [x, z, nx, nz, y] of [[47.12, -59.51, 0.99, -0.12, Y], [-122.1, -38.74, -0.99, 0.11, Y], [-146.4, -37.6, 0.13, 0.99, Y]]) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 2.6), new THREE.MeshBasicMaterial({ color: '#1c2229' }));
      plane.position.set(x + nx * 0.07, y + 1.3, z + nz * 0.07);
      plane.rotation.y = Math.atan2(nx, nz);
      group.add(plane);
      const r = Math.atan2(nx, nz), at = (u) => ({ x: x + nx * 0.1 + Math.cos(r) * u, z: z + nz * 0.1 - Math.sin(r) * u });
      for (const sd of [-1, 1]) parts.push(part(BOX, '#dcdcd8', { ...at(sd * (W + 0.1)), y: y + 1.35, ry: r, sx: 0.2, sy: 2.8, sz: 0.2 }));
      parts.push(part(BOX, '#dcdcd8', { ...at(0), y: y + 2.75, ry: r, sx: W * 2 + 0.4, sy: 0.25, sz: 0.2 }));
    }
  }

  // ---------------------------------------------- furniture
  const shrubs = [];
  // raised planters round the trees that grow on the court
  const T = data.trees;
  for (let i = 0; i < T.length; i += 4) {
    const x = T[i], z = T[i + 1];
    if (!onDeck(x, z)) continue;
    box(parts, '#9a968e', x, Y + 0.25, z, 1.8, 0.5, 1.8);
    box(parts, '#4a3d30', x, Y + 0.51, z, 1.5, 0.03, 1.5);
    shrubs.push([x + 0.45, Y + 0.65, z - 0.3, 0.32, '#5c8a42'], [x - 0.4, Y + 0.65, z + 0.35, 0.3, '#4f7a3a']);
  }
  // café tables along the Faculty Building
  const chairs = (cx, cz) => {
    box(parts, '#9c7650', cx, Y + 0.73, cz, 0.8, 0.04, 0.8);
    box(parts, '#6f5136', cx, Y + 0.36, cz, 0.08, 0.72, 0.08);
    for (const [dx, dz, ry] of [[0, -0.75, 0], [0, 0.75, Math.PI], [-0.75, 0, Math.PI / 2], [0.75, 0, -Math.PI / 2]]) {
      const x = cx + dx, z = cz + dz;
      box(parts, '#a07a52', x, Y + 0.45, z, 0.45, 0.04, 0.45, ry);
      parts.push(part(BOX, '#a07a52', { x: x - Math.sin(ry) * 0.21, y: Y + 0.68, z: z - Math.cos(ry) * 0.21, ry, sx: 0.45, sy: 0.42, sz: 0.04 }));
      for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(parts, '#6f5136', x + lx, Y + 0.22, z + lz, 0.04, 0.44, 0.04);
    }
  };
  for (let x = 64; x <= 84; x += 3.6) {
    const z = x < 74 ? -61.6 : -61.6 - (x - 74) * 0.25 - 1.0;
    if (onDeck(x, z)) chairs(x, z);
  }
  // palms in square coloured planters and a black one, with timber benches round them, towards the main entrance
  for (const [x, z, hex, palm] of [[88, -97, '#2c5ea8', true], [92.5, -96, '#3f9a4c', true], [95.5, -90, '#25272a', false], [84.5, -94.5, '#2c5ea8', true]]) {
    if (!onDeck(x, z)) continue;
    box(parts, hex, x, Y + 0.45, z, 1.6, 0.9, 1.6);
    box(parts, '#4a3d30', x, Y + 0.91, z, 1.4, 0.03, 1.4);
    if (palm) {
      parts.push(part(CYL(0.12, 0.17, 2.4, 7), '#7b6449', { x, y: Y + 2.1, z }));
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        const g = new THREE.BoxGeometry(0.22, 0.03, 1.5);
        g.translate(0, 0, 0.75);
        g.rotateX(0.45);
        g.rotateY(a);
        parts.push(part(g, '#4f7d35', { x, y: Y + 3.3, z }));
        g.dispose();
      }
    } else {
      shrubs.push([x, Y + 1.2, z, 0.6, '#55803e']);
    }
  }
  // banners on tall poles by the EEE building
  [['#1f3f8f', -84.5], ['#d2325c', -88.5], ['#1f3f8f', -92.5]].forEach(([hex, z]) => {
    const x = 52.5;
    if (!onDeck(x, z)) return;
    parts.push(part(CYL(0.05, 0.06, 6.0, 8), '#c9ccd0', { x, y: Y + 3.0, z }));
    box(parts, hex, x + 0.05, Y + 4.6, z + 0.45, 0.02, 2.4, 0.8);
  });
  world.addShrubs(shrubs);

  const mesh = new THREE.Mesh(mergeParts(parts), world.propMat);
  mesh.castShadow = !low;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (dark.length) group.add(new THREE.Mesh(mergeParts(dark), new THREE.MeshBasicMaterial({ vertexColors: true })));
  if (glass.length) {
    const gm = new THREE.Mesh(mergeParts(glass), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false }));
    group.add(gm);
  }
  if (brick.length) {
    const bm = new THREE.Mesh(mergeParts(brick), masonryMaterial(true, 'dalby-brick-v1'));
    bm.castShadow = !low;
    bm.receiveShadow = true;
    group.add(bm);
  }
  const glowMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#fff1d6', emissiveIntensity: 0.25 });
  world.nightHooks.push((n) => { glowMat.emissiveIntensity = 0.25 + n * 1.2; });
  group.add(new THREE.Mesh(mergeParts(glow), glowMat));
  return group;
}
