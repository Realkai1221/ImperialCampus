// Raised court, its bridge over Unwin Road and the continuous walk west to Huxley.
// See dalbyDetail.js and docs/dalby.md for the stair, ramp and frontage survey.
import { buildCourtDetail } from './dalbyDetail.js';
export { prepareDalby } from './dalbyDetail.js';
import * as THREE from 'three';
import { FlatBuilder, part, mergeParts, BOX, ringArea, pointInRing, SURF, rgb } from './geom.js';
import { courtyardMaterial } from './dalbyEast.js';
import { masonryMaterial } from './queenstower.js';

const SLAB = '#d9d5cb';
const WALL = '#b5b1a8';
const FASCIA = '#cfcbc2';
const PARAPET = '#747980';
const RAIL = '#9ba1a7';

/** The Sherfield Walkway on the map: its door from Dalby Court, then the route to Huxley (see the walkway below). */
export const WALKWAY_DOOR = [47.12, -59.51];
export const WALKWAY_ROUTE = [[47.0, -59.5], [43.5, -57.7], [27.8, -55.7], [-2.4, -51.9], [-62.6, -45.5],
  [-122.05, -38.75], [-146.2, -36.0], [-146.4, -38.4], [-147.0, -41.5], [-160.0, -42.0], [-178.6, -42.5]];

/** Every deck: its paving, walls, parapets, stairs and furniture. Returns a group to add to the scene. */
export function buildDecks(world, data) {
  const group = new THREE.Group();
  for (const d of world.decks) {
    if (d.n === 'Dalby Court') group.add(dalbyCourt(world, d));
  }
  return group;
}

function dalbyCourt(world, d) {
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

  // Set out the paving and dark bands on the same bearing as the bench row.
  const fb = new FlatBuilder(() => Y, 6);
  fb.surface = SURF.stone;
  for (const r of rings) fb.poly([r], 0.0, rgb(SLAB));
  for (let i=0; i<fb.uv.length; i+=2) {
    const x=fb.uv[i]-58, z=fb.uv[i+1]+74.42;
    fb.uv[i]=.9932*x-.1165*z;
    fb.uv[i+1]=.1165*x+.9932*z;
  }
  const deckMat = courtyardMaterial(low);
  const top = fb.mesh(deckMat, 0);
  top.frustumCulled = true;
  group.add(top);

  // ---------------------------------------------- the edges: retaining walls, a fascia, parapets where it is open
  // An edge is open when the ground beyond it is neither another part of the deck nor a building.
  const stairTop = { z: -57.74, x0: 47.39, x1: 51.3 };
  const openings = [stairTop];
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
      // The foyer opens directly onto the level deck. The brick and café
      // wings close its sides without a second parapet in the doorway.
      if (px>111.8 && pz<-79.5) continue;
      if (px>97.5 && px<109.5 && pz<-91.5) continue; // open bar railing above Unwin Road
      // The boardwalk starts square to the cut in the east bridge.
      if (Math.hypot(ax-103.36,az+74.13)<2.4 && Math.hypot(bx-103.36,bz+74.13)<2.4) continue;
      if (px>61 && pz>-61 && px<78 && pz<-55) continue; // Faculty frontage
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
        along(parts, '#494f57', pa, pb, Y + .12, Y + .19, .265, .12);
        along(parts, '#b4b6b7', pa, pb, Y + 1.01, Y + 1.06, .28, .12);
        along(parts, RAIL, pa, pb, Y + 1.08, Y + 1.13, 0.08, 0.12);
        if (!low) box(parts, '#565d62', pa[0]-ox*.12,Y+.58,pa[1]-oz*.12, .04,.87,.26,Math.atan2(-uz,ux));
        world.addCollider([pa,pb,outside(q,-.24),outside(p,-.24)],Y-.08,Y+1.13);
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
      if (Math.hypot(x-103.36,z+74.13)<2.4) continue;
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

  const glow = [];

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
      [48.39, -59.68, Y, 'in'], [47.0, -59.5, Y, 'in'], [43.5, -57.7, Y, 'in'], [27.8, -55.7, Y, 'in'], [-2.4, -51.9, Y, 'in'],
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
      world.addPassage([ax - ux * (i ? 1.2 : .06), az - uz * (i ? 1.2 : .06)], [bx + ux * 1.2, bz + uz * 1.2], W, hi + 2.2, lo - (kind === 'out' ? 1.6 : 0.6));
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
    // doors where it leaves a building: dark glass seen from outside (a plane facing out), in a light frame
    for (const [x, z, nx, nz, y] of [[-122.1, -38.74, -0.99, 0.11, Y], [-146.4, -37.6, 0.13, 0.99, Y]]) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, 2.6), new THREE.MeshBasicMaterial({ color: '#1c2229' }));
      plane.position.set(x + nx * 0.07, y + 1.3, z + nz * 0.07);
      plane.rotation.y = Math.atan2(nx, nz);
      group.add(plane);
      const r = Math.atan2(nx, nz), at = (u) => ({ x: x + nx * 0.1 + Math.cos(r) * u, z: z + nz * 0.1 - Math.sin(r) * u });
      for (const sd of [-1, 1]) parts.push(part(BOX, '#dcdcd8', { ...at(sd * (W + 0.1)), y: y + 1.35, ry: r, sx: 0.2, sy: 2.8, sz: 0.2 }));
      parts.push(part(BOX, '#dcdcd8', { ...at(0), y: y + 2.75, ry: r, sx: W * 2 + 0.4, sy: 0.25, sz: 0.2 }));
    }
  }

  const brick=[];
  buildCourtDetail(world,group,Y,parts,glow,brick);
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
