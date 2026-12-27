// Raised court, its bridge over Unwin Road and the continuous walk west to Huxley.
// See dalbyDetail.js and docs/dalby.md for the stair, ramp and frontage survey.
import { buildWalkway } from './sherfield.js';
import { buildHuxleyLink } from './huxleyLink.js';
import { atFacultyWall } from './faculty.js';
import { onGrantham } from './electrical.js';
import { grating } from './grating.js';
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
  [-121.548,-39.911], [-146.4804,-37.1456],[-149.3399,-36.9683],[-149.6231,-39.2911],[-149.978,-42.2026],[-152.3307,-41.9168],
  [-155.6164,-41.5163],[-159.0609,-41.0964],[-163.7306,-41.9678],[-168.5154,-42.3778],[-174.7291,-42.1966],
  [-176.7641,-41.9486],[-178.2171,-41.8027],[-178.9972,-43.4091],[-180.3534,-43.3123],[-182.4632,-42.3389],
  [-186.5375,-41.2186]];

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
  const parts = [], dark = [], meshRail=grating();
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
      if (atFacultyWall(px,pz)) continue; // Cladding and doors reach the paving.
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
        // Break the screen for the level platform above the bottom flight.
        if (onGrantham(px,pz) && px<54)continue;
        if ((px>49&&px<65&&pz>-59&&pz< -35)||
            (px>79&&px<100&&pz> -76&&pz< -57)) {
          // The upper court has a fine steel grille above a low kerb.
          // The solid-sided descending ramp is a separate structure.
          along(parts,'#7d8282',pa,pb,Y,Y+.11,.14,.07);
          along(parts,'#c3c6c5',pa,pb,Y+1.021,Y+1.056,.075,.07);
          along(parts,'#899193',pa,pb,Y+.093,Y+.123,.074,.07);
          meshRail.panel(outside(p,-.07),outside(q,-.07),Y+.102,Y+1.028);
          box(parts,RAIL,pa[0]-ox*.07,Y+.563,pa[1]-oz*.07,.023,.95,.069,Math.atan2(-uz,ux));
          world.addCollider([pa,pb,outside(q,-.167),outside(p,-.167)],Y-.08,Y+1.08);
          continue;
        }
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

  group.add(meshRail.mesh());
  const glow = [];

  group.add(buildWalkway(world,Y));
  group.add(buildHuxleyLink(world,Y));

  const brick=[];
  buildCourtDetail(world,group,Y,parts,glow,brick);
  const mesh = new THREE.Mesh(mergeParts(parts), world.propMat);
  mesh.castShadow = !low;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (dark.length) group.add(new THREE.Mesh(mergeParts(dark), new THREE.MeshBasicMaterial({ vertexColors: true })));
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
