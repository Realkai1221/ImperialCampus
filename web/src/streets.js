// Street details on the sloping ground: granite kerbs, double yellow lines, zebra crossings with zigzags and
// Belisha beacons, and the studded lines of crossings with lights.
import * as THREE from 'three';
import { SURF, rgb, ringOf, part, mergeParts, CYL, pointInRing } from './geom.js';

const CAR = new Set([0, 1, 2, 8]); // road classes cars use (see world.js)
const KERB = '#b8b4ab';
const WHITE = '#efeee9';
const YELLOW = '#e3bd33';
const SPHERE = new THREE.SphereGeometry(1, 14, 10);

// Clip a convex polygon to a*x + b*z >= c.
function clip(ring, a, b, c) {
  const out = [];
  if (!ring.length) return out;
  let [px, pz] = ring[ring.length - 1], prev = a * px + b * pz - c;
  for (const point of ring) {
    const [x, z] = point, d = a * x + b * z - c;
    if (d * prev < 0) {
      const t = prev / (prev - d);
      out.push([px + (x - px) * t, pz + (z - pz) * t]);
    }
    if (d >= 0) out.push(point);
    px = x; pz = z; prev = d;
  }
  return out;
}

/** The east side of Exhibition Road crosses a steep bank. Cut the paving along the terrain's
 *  exact grid lines and diagonals so it stays above the ground even at a sharp change of slope.
 *  The two carriageways use a shared world-space pattern in surfaces.js. */
export function paveExhibitionRoad(builder, pts, width, y, colour, { x0, z0, step }) {
  function emit(poly) {
    if (poly.length < 3) return;
    const [ax, az] = poly[0];
    for (let i = 2; i < poly.length; i++) {
      const [bx, bz] = poly[i - 1], [cx, cz] = poly[i];
      if (Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) > 1e-7) {
        builder.t(ax, az, bx, bz, cx, cz, y, colour);
      }
    }
  }
  function pave(ring) {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    const left = x0 + Math.floor((Math.min(...xs) - x0) / step) * step;
    const top = z0 + Math.floor((Math.min(...zs) - z0) / step) * step;
    const right = Math.max(...xs), bottom = Math.max(...zs);
    for (let x = left; x < right; x += step) {
      const strip = clip(clip(ring, 1, 0, x), -1, 0, -x - step);
      for (let z = top; z < bottom; z += step) {
        const cell = clip(clip(strip, 0, 1, z), 0, -1, -z - step);
        if (cell.length < 3) continue;
        emit(clip(cell, 1, -1, x - z));
        emit(clip(cell, -1, 1, z - x));
      }
    }
  }
  const radius = width / 2;
  function cap(x, z, nx, nz) {
    pave(Array.from({ length: 8 }, (_, k) => {
      const c = Math.cos(k * Math.PI / 7), s = Math.sin(k * Math.PI / 7);
      return [x + nx * c - nz * s, z + nz * c + nx * s];
    }));
  }
  const keep = builder.maxEdge;
  builder.maxEdge = Infinity; // Each clipped polygon already lies on one terrain plane.
  let lastNormal;
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i];
    const [px, pz] = pts[i - 1];
    const length = Math.hypot(x - px, z - pz);
    if (length < 0.001) continue;
    const nx = (pz - z) * radius / length, nz = (x - px) * radius / length;
    if (lastNormal) {
      // Only the outside of a bend needs filling. Avoid drawing an entire disc at every join.
      const [lx, lz] = lastNormal;
      const sign = Math.sign(lz * nx - lx * nz);
      if (sign) pave([[px, pz], [px + lx * sign, pz + lz * sign], [px + nx * sign, pz + nz * sign]]);
    } else cap(px, pz, nx, nz);
    pave([[px + nx, pz + nz], [x + nx, z + nz], [x - nx, z - nz], [px - nx, pz - nz]]);
    lastNormal = [nx, nz];
  }
  if (lastNormal) cap(...pts[pts.length - 1], -lastNormal[0], -lastNormal[1]);
  builder.maxEdge = keep;
}

/** A grid of road centre-line segments, to ask "is this point on another road's carriageway?". */
export class RoadIndex {
  constructor(roads) {
    this.cells = new Map();
    roads.forEach((r, ri) => {
      if (!CAR.has(r.k)) return;
      const pts = ringOf(r.p);
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
        const s = [ax, az, bx, bz, r.w / 2, ri, r.s ? 3 : 0];
        for (let ix = Math.floor((Math.min(ax, bx) - 12) / 20); ix <= Math.floor((Math.max(ax, bx) + 12) / 20); ix++) {
          for (let iz = Math.floor((Math.min(az, bz) - 12) / 20); iz <= Math.floor((Math.max(az, bz) + 12) / 20); iz++) {
            const k = ix * 100003 + iz;
            if (!this.cells.has(k)) this.cells.set(k, []);
            this.cells.get(k).push(s);
          }
        }
      }
    });
  }

  /** True when (x, z) lies on the carriageway of a road other than `self` (with `margin` metres to spare). */
  onOther(x, z, self, margin = 0.2, withPavement = false) {
    for (const [ax, az, bx, bz, hw, ri, pave] of this.cells.get(Math.floor(x / 20) * 100003 + Math.floor(z / 20)) || []) {
      if (ri === self) continue;
      const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      if (Math.hypot(x - ax - t * dx, z - az - t * dz) < hw + (withPavement ? pave : 0) - margin) return true;
    }
    return false;
  }
}

/** Split a footpath into the stretches that are off the road: where it crosses a carriageway the road shows, and
 *  where it runs on a road's pavement (already drawn) the pavement shows. */
export function offRoadRuns(pts, index) {
  const runs = [];
  let cur = [];
  const flush = () => { if (cur.length >= 2) runs.push(cur); cur = []; };
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.ceil(L / 0.8));
    for (let k = 0; k < n; k++) {
      const x0 = ax + ((bx - ax) * k) / n, z0 = az + ((bz - az) * k) / n;
      const x1 = ax + ((bx - ax) * (k + 1)) / n, z1 = az + ((bz - az) * (k + 1)) / n;
      if (index.onOther((x0 + x1) / 2, (z0 + z1) / 2, -1, 0.3, true)) { flush(); continue; }
      if (!cur.length) cur.push([x0, z0]);
      cur.push([x1, z1]);
    }
  }
  flush();
  // merge the many short pieces back into one point per original corner
  return runs.map((run) => run.filter((p, i) => i === 0 || i === run.length - 1 || pts.some(([x, z]) => Math.abs(x - p[0]) < 1e-6 && Math.abs(z - p[1]) < 1e-6)));
}

/**
 * Adds kerbs and road markings. `mark` is the draped FlatBuilder for painted lines. Returns meshes to add to the scene
 * and an `animate(t)` function for the flashing beacons.
 */
export function buildStreets(world, mark) {
  const d = world.data;
  const h = (x, z) => world.heightAt(x, z);
  const index = new RoadIndex(d.roads);
  const C = d.crossings || [];
  const nearCrossing = (x, z, r) => {
    for (let i = 0; i < C.length; i += 5) if (Math.hypot(C[i] - x, C[i + 1] - z) < r) return true;
    return false;
  };

  // ---------------------------------------------------------------- kerbs and double yellow lines
  const kp = [], kn = [];
  const kerbCol = rgb(KERB);
  const quad = (a, b, c, e, n) => { // two triangles a-b-c, a-c-e with one normal
    kp.push(...a, ...b, ...c, ...a, ...c, ...e);
    for (let i = 0; i < 6; i++) kn.push(...n);
  };
  mark.surface = SURF.paint;
  const yellow = rgb(YELLOW), white = rgb(WHITE);
  d.roads.forEach((r, ri) => {
    if (!r.s || !CAR.has(r.k)) return;
    const pts = ringOf(r.p);
    const hw = r.w / 2;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.5) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      const n = Math.max(1, Math.ceil(L / 2));
      for (const side of [1, -1]) {
        const ox = -uz * side, oz = ux * side; // outward, away from the road's middle
        for (let k = 0; k < n; k++) {
          const t0 = (L * k) / n, t1 = (L * (k + 1)) / n;
          const x0 = ax + ux * t0 + ox * hw, z0 = az + uz * t0 + oz * hw;
          const x1 = ax + ux * t1 + ox * hw, z1 = az + uz * t1 + oz * hw;
          const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
          if (index.onOther(mx, mz, ri)) continue; // a junction: the other road runs through here
          // kerb: a granite strip 30 cm wide, 13 cm proud of the road
          const g0 = h(x0, z0), g1 = h(x1, z1);
          const top = 0.17, bottom = 0.03, wd = 0.3;
          const A = [x0, g0 + top, z0], B = [x1, g1 + top, z1];
          const A2 = [x0 + ox * wd, g0 + top, z0 + oz * wd], B2 = [x1 + ox * wd, g1 + top, z1 + oz * wd];
          quad(A, A2, B2, B, [0, 1, 0]);
          quad([x0, g0 + bottom, z0], A, B, [x1, g1 + bottom, z1], [-ox, 0, -oz]);
          // double yellow lines just inside the kerb (not on Exhibition Road's shared surface, not by crossings)
          if (r.k !== 8 && !nearCrossing(mx, mz, 11)) {
            for (const inset of [0.25, 0.45]) {
              const ix = -ox * inset, iz = -oz * inset, w = 0.05;
              mark.quad([x0 + ix + ox * w, z0 + iz + oz * w], [x1 + ix + ox * w, z1 + iz + oz * w],
                [x1 + ix - ox * w, z1 + iz - oz * w], [x0 + ix - ox * w, z0 + iz - oz * w], 0.075, yellow);
            }
          }
        }
      }
    }
  });
  // ---------------------------------------------------------------- real steps where a staircase climbs
  for (const r of d.roads) {
    if (r.k !== 5) continue;
    const pts = ringOf(r.p);
    const hw = r.w / 2;
    for (let i = 0; i < pts.length - 1; i++) {
      let [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      let ha = h(ax, az), hb = h(bx, bz);
      if (ha > hb) { [ax, az, bx, bz, ha, hb] = [bx, bz, ax, az, hb, ha]; } // climb from a (low) to b (high)
      const L = Math.hypot(bx - ax, bz - az), rise = hb - ha;
      const n = Math.round(rise / 0.16);
      if (n < 2 || L < 0.6) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz * hw, vz = ux * hw;
      for (let k = 0; k < n; k++) {
        const t0 = (L * k) / n, t1 = (L * (k + 1)) / n;
        const y0 = ha + (rise * k) / n + 0.02, y1 = ha + (rise * (k + 1)) / n + 0.02;
        const p0x = ax + ux * t0, p0z = az + uz * t0, p1x = ax + ux * t1, p1z = az + uz * t1;
        // riser facing down the stairs, then the tread on top
        quad([p0x + vx, y0, p0z + vz], [p0x - vx, y0, p0z - vz], [p0x - vx, y1, p0z - vz], [p0x + vx, y1, p0z + vz], [-ux, 0, -uz]);
        quad([p0x + vx, y1, p0z + vz], [p0x - vx, y1, p0z - vz], [p1x - vx, y1, p1z - vz], [p1x + vx, y1, p1z + vz], [0, 1, 0]);
      }
    }
  }

  // ---------------------------------------------------------------- stone edging round the campus lawns and gardens
  const campus = (d.zones || []).filter((zn) => zn.campus).map((zn) => ringOf(zn.r));
  const onCampus = (x, z) => campus.some((ring) => pointInRing(x, z, ring));
  const AREA_GRASS = new Set([1, 2]); // grass, garden (AREA_KINDS in world.js)
  for (const a of d.areas) {
    // The garden has its own lowered thresholds and perimeter railings.
    if (!AREA_GRASS.has(a.k) || a.gardenWalk) continue;
    const ring = ringOf(a.r[0]);
    if (!onCampus(ring[0][0], ring[0][1])) continue;
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
      // Leave the library corner open where the diagonal enters the lawn.
      // The two long sides have their own walkable granite edging in plaza.js.
      if (d.plaza && ring[0][0]===-16.2 && ring[0][1]===-14.7 && i>=5) continue;
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.3) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, ex = -uz * 0.08, ez = ux * 0.08;
      const n = Math.max(1, Math.ceil(L / 3));
      for (let k = 0; k < n; k++) {
        const x0 = ax + ((bx - ax) * k) / n, z0 = az + ((bz - az) * k) / n;
        const x1 = ax + ((bx - ax) * (k + 1)) / n, z1 = az + ((bz - az) * (k + 1)) / n;
        const g0 = h(x0, z0) + 0.08, g1 = h(x1, z1) + 0.08;
        quad([x0 + ex, g0, z0 + ez], [x0 - ex, g0, z0 - ez], [x1 - ex, g1, z1 - ez], [x1 + ex, g1, z1 + ez], [0, 1, 0]);
        quad([x0 + ex, g0 - 0.1, z0 + ez], [x0 + ex, g0, z0 + ez], [x1 + ex, g1, z1 + ez], [x1 + ex, g1 - 0.1, z1 + ez], [-uz, 0, ux]);
        quad([x0 - ex, g0, z0 - ez], [x0 - ex, g0 - 0.1, z0 - ez], [x1 - ex, g1 - 0.1, z1 - ez], [x1 - ex, g1, z1 - ez], [uz, 0, -ux]);
      }
    }
  }

  const meshes = [];
  if (kp.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(kn, 3));
    g.computeBoundingSphere();
    const kerbs = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(...kerbCol), side: THREE.DoubleSide }));
    kerbs.receiveShadow = true;
    kerbs.frustumCulled = false;
    meshes.push(kerbs);
  }

  // ---------------------------------------------------------------- crossings
  const beacons = [];
  for (let i = 0; i < C.length; i += 5) {
    const x = C[i], z = C[i + 1], ang = C[i + 2], hw = C[i + 3] / 2, kind = C[i + 4];
    const ux = Math.cos(ang), uz = Math.sin(ang); // along the road
    const vx = -uz, vz = ux; // across it
    const at = (a, c) => [x + ux * a + vx * c, z + uz * a + vz * c];
    const rect = (a0, a1, c0, c1, col) => mark.quad(at(a0, c0), at(a1, c0), at(a1, c1), at(a0, c1), 0.08, col);
    if (kind === 0 || kind === 3) {
      // zebra: white bars across the road, 50 cm wide with 50 cm gaps, 2.5 m long in the direction of traffic
      for (let c = -hw + 0.35; c + 0.5 <= hw - 0.25; c += 1.0) rect(-1.25, 1.25, c, c + 0.5, white);
      if (kind === 0) for (const s of [-1, 1]) beacons.push(at(0, s * (hw + 0.75)));
    } else {
      // lights or other marked crossing: two lines of square studs across the road
      for (const a of [-1.3, 1.3]) for (let c = -hw + 0.2; c + 0.12 <= hw - 0.2; c += 0.3) rect(a - 0.06, a + 0.06, c, c + 0.12, white);
    }
    if (kind === 0 || kind === 1) {
      // zigzag lines along both kerbs on both approaches
      for (const dir of [-1, 1]) {
        for (const s of [-1, 1]) {
          const c0 = s * (hw - 0.3);
          let prev = at(dir * 2.0, c0);
          for (let k = 1; k <= 8; k++) {
            const a = dir * (2.0 + k * 1.0);
            const c = c0 - s * (k % 2 ? 0.35 : 0);
            const p = at(a, c);
            const dx = p[0] - prev[0], dz = p[1] - prev[1], L = Math.hypot(dx, dz) || 1;
            const nx = (-dz / L) * 0.05, nz = (dx / L) * 0.05;
            mark.quad([prev[0] + nx, prev[1] + nz], [p[0] + nx, p[1] + nz], [p[0] - nx, p[1] - nz], [prev[0] - nx, prev[1] - nz], 0.078, white);
            prev = p;
          }
        }
      }
    }
  }

  // Belisha beacons: black and white poles with flashing amber globes
  let globeMat = null;
  if (beacons.length) {
    const parts = [part(CYL(0.09, 0.11, 0.25, 8), '#1d1f22', { y: 0.125 })];
    for (let k = 0; k < 7; k++) parts.push(part(CYL(0.055, 0.055, 0.36, 8), k % 2 ? '#f2f0ea' : '#1d1f22', { y: 0.25 + 0.18 + k * 0.36 }));
    const pole = new THREE.InstancedMesh(mergeParts(parts), world.propMat, beacons.length);
    globeMat = new THREE.MeshLambertMaterial({ color: '#f2a630', emissive: '#ffae2e', emissiveIntensity: 0.3 });
    const globes = new THREE.InstancedMesh(SPHERE, globeMat, beacons.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), sg = new THREE.Vector3(0.19, 0.19, 0.19);
    beacons.forEach(([bx, bz], j) => {
      const g = h(bx, bz);
      pole.setMatrixAt(j, m.compose(p.set(bx, g, bz), q, s1));
      globes.setMatrixAt(j, m.compose(p.set(bx, g + 2.95, bz), q, sg));
    });
    for (const mesh of [pole, globes]) {
      mesh.castShadow = world.quality !== 'low';
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      meshes.push(mesh);
    }
  }

  return {
    meshes,
    /** Flash the beacons about once a second, brighter at night. */
    animate(t, night) {
      if (!globeMat) return;
      const on = t % 1.1 < 0.55;
      globeMat.emissiveIntensity = on ? 0.9 + night * 1.6 : 0.12;
    },
  };
}
