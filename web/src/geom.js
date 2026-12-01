// Geometry builders shared by the world, the landmarks and the furniture.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _c = new THREE.Color();
/** Hex colour to linear RGB triple (three.js works in linear space). */
export function rgb(hex, k = 1) {
  _c.set(hex);
  return [_c.r * k, _c.g * k, _c.b * k];
}

export function ringOf(flat) {
  const r = [];
  for (let i = 0; i < flat.length; i += 2) r.push([flat[i], flat[i + 1]]);
  return r;
}

export function ringArea(r) {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i];
    const [x2, z2] = r[(i + 1) % r.length];
    a += x1 * z2 - x2 * z1;
  }
  return a / 2;
}

export function centroidOf(r) {
  const a = ringArea(r);
  if (Math.abs(a) < 1e-6) {
    let x = 0, z = 0;
    for (const p of r) { x += p[0]; z += p[1]; }
    return [x / r.length, z / r.length];
  }
  let cx = 0, cz = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i];
    const [x2, z2] = r[(i + 1) % r.length];
    const f = x1 * z2 - x2 * z1;
    cx += (x1 + x2) * f;
    cz += (z1 + z2) * f;
  }
  return [cx / (6 * a), cz / (6 * a)];
}

/** Smallest box around a ring, aligned with one of its edges. */
export function obb(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i];
    const [x2, z2] = r[(i + 1) % r.length];
    const ang = Math.atan2(z2 - z1, x2 - x1);
    const c = Math.cos(ang), s = Math.sin(ang);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of r) {
      const u = x * c + z * s, v = -x * s + z * c;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, ang, L: u1 - u0, W: v1 - v0 };
  }
  if (best.W > best.L) { const t = best.L; best.L = best.W; best.W = t; best.ang += Math.PI / 2; }
  return best;
}

export function pointInRing(x, z, r) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i];
    const [xj, zj] = r[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) c = !c;
  }
  return c;
}

function triangulate(rings) {
  const contour = rings[0].map(([x, z]) => new THREE.Vector2(x, z));
  const holes = rings.slice(1).map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
  const tris = THREE.ShapeUtils.triangulateShape(contour, holes);
  return { all: contour.concat(...holes), tris };
}

// ------------------------------------------------------------------ building material (windows in the shader)
export const buildingUniforms = {
  uNight: { value: 0 },
  uWinColor: { value: new THREE.Color('#3a4352') },
  uLitColor: { value: new THREE.Color('#ffc677') },
  // the sky, for reflections in the glass (copied from the sky every frame)
  uSkyTop: { value: new THREE.Color('#4f86c6') },
  uSkyHorizon: { value: new THREE.Color('#c8dcef') },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uSunCol: { value: new THREE.Color('#fff1d6') },
  uSunAmt: { value: 1 },
};

export function makeBuildingMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, buildingUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aWin;\nattribute float aTop;\nvarying vec4 vWin;\nvarying float vTop;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWin = aWin;\n  vTop = aTop;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uNight;
uniform vec3 uWinColor;
uniform vec3 uLitColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform float uSunAmt;
varying vec4 vWin;
varying float vTop;
float winHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float winLit = 0.0;
  float winMask = 0.0;
  float winGlass = 0.0;
  if (vWin.w > 0.5) {
    float glass = step(1.5, vWin.w);
    float fh = max(vWin.z, 2.0);
    float ty = vWin.y / fh;
    float level = floor(ty);
    float fy = fract(ty);
    float bay = mix(3.0, 1.6, glass);
    float tx = vWin.x / bay;
    float col = floor(tx);
    float fx = fract(tx);
    float ax = fwidth(tx) + 1e-4;
    float ay = fwidth(ty) + 1e-4;
    float x0 = mix(0.27, -1.0, glass);
    float x1 = mix(0.73, 0.93, glass);
    float y0 = mix(0.30, 0.10, glass);
    float y1 = mix(0.85, 0.92, glass);
    float wx = smoothstep(x0 - ax, x0 + ax, fx) * (1.0 - smoothstep(x1 - ax, x1 + ax, fx));
    float wy = smoothstep(y0 - ay, y0 + ay, fy) * (1.0 - smoothstep(y1 - ay, y1 + ay, fy));
    float band = step(0.6, vWin.y) * (1.0 - smoothstep(vTop - 1.0, vTop - 0.6, vWin.y));
    float m = wx * wy * band;
    float far = clamp((max(ax, ay) - 0.12) * 5.0, 0.0, 1.0);
    m = mix(m, mix(0.28, 0.62, glass) * band, far);
    diffuseColor.rgb = mix(diffuseColor.rgb, uWinColor, m * mix(0.85, 0.72, glass));
    winLit = step(winHash(vec3(level, col, floor(vTop * 7.0) + vWin.z * 3.0)), 0.34) * m;
    winMask = m;
    winGlass = glass;
  }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += uLitColor * winLit * uNight * 1.5;
  if (winMask > 0.001) {
    // glass reflects the sky (more at grazing angles) and catches the sun
    vec3 V = normalize(vViewPosition);
    vec3 N = normalize(normal);
    vec3 R = normalize((vec4(reflect(-V, N), 0.0) * viewMatrix).xyz);
    float fres = 0.06 + 0.94 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
    vec3 sky = R.y > 0.0 ? mix(uSkyHorizon, uSkyTop, pow(R.y, 0.55)) : uSkyHorizon * 0.45;
    float glint = pow(max(dot(R, normalize(uSunDir)), 0.0), 350.0) * uSunAmt;
    vec3 refl = sky * mix(0.22, 0.85, fres) + uSunCol * glint * 5.0;
    totalEmissiveRadiance += refl * winMask * mix(0.6, 0.9, winGlass) * (1.0 - winLit * uNight);
  }`);
  };
  m.customProgramCacheKey = () => 'imperial-buildings-v2';
  return m;
}

// ------------------------------------------------------------------ buildings
export class BuildingBuilder {
  constructor() {
    this.p = []; this.n = []; this.c = []; this.w = []; this.t = [];
  }

  get vertexCount() { return this.p.length / 3; }

  v(x, y, z, nx, ny, nz, col, u, vv, f, s, top) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.c.push(col[0], col[1], col[2]);
    this.w.push(u, vv, f, s);
    this.t.push(top);
  }

  /** A triangle whose normal faces away from `ref` (or up / down when ref is null). */
  tri(a, b, c, col, ref, down = false) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-9) return;
    nx /= len; ny /= len; nz /= len;
    let flip;
    if (ref) {
      const mx = (a[0] + b[0] + c[0]) / 3 - ref[0];
      const my = (a[1] + b[1] + c[1]) / 3 - ref[1];
      const mz = (a[2] + b[2] + c[2]) / 3 - ref[2];
      flip = nx * mx + ny * my + nz * mz < 0;
    } else {
      flip = down ? ny > 0 : ny < 0;
    }
    if (flip) { const t = b; b = c; c = t; nx = -nx; ny = -ny; nz = -nz; }
    this.v(a[0], a[1], a[2], nx, ny, nz, col, 0, 0, 0, 0, 0);
    this.v(b[0], b[1], b[2], nx, ny, nz, col, 0, 0, 0, 0, 0);
    this.v(c[0], c[1], c[2], nx, ny, nz, col, 0, 0, 0, 0, 0);
  }

  /** Vertical walls around a ring. Outer rings have positive area, so the outward normal is (dz, -dx).
   *  `base` is the building's ground level: window floors and shading count from there. */
  walls(ring, y0, y1, col, style = 0, fh = 3.5, base = 0) {
    const n = ring.length;
    const bay = style === 2 ? 1.6 : 3.0;
    const shade = (y) => 0.84 + 0.16 * Math.min(1, Math.max(0, y - base) / 12);
    const kb = shade(y0), kt = shade(y1);
    const r0 = y0 - base, r1 = y1 - base;
    const cb = [col[0] * kb, col[1] * kb, col[2] * kb];
    const ct = [col[0] * kt, col[1] * kt, col[2] * kt];
    for (let i = 0; i < n; i++) {
      const [x1, z1] = ring[i];
      const [x2, z2] = ring[(i + 1) % n];
      const dx = x2 - x1, dz = z2 - z1;
      const L = Math.hypot(dx, dz);
      if (L < 0.05) continue;
      const nx = dz / L, nz = -dx / L;
      const u0 = -((L % bay) / 2), u1 = u0 + L;
      const s = L < 1.2 ? 0 : style;
      this.v(x1, y0, z1, nx, 0, nz, cb, u0, r0, fh, s, r1);
      this.v(x1, y1, z1, nx, 0, nz, ct, u0, r1, fh, s, r1);
      this.v(x2, y1, z2, nx, 0, nz, ct, u1, r1, fh, s, r1);
      this.v(x1, y0, z1, nx, 0, nz, cb, u0, r0, fh, s, r1);
      this.v(x2, y1, z2, nx, 0, nz, ct, u1, r1, fh, s, r1);
      this.v(x2, y0, z2, nx, 0, nz, cb, u1, r0, fh, s, r1);
    }
  }

  flat(rings, y, col, down = false) {
    let tri;
    try { tri = triangulate(rings); } catch { return; }
    const { all, tris } = tri;
    for (const [i, j, k] of tris) {
      this.tri([all[i].x, y, all[i].y], [all[j].x, y, all[j].y], [all[k].x, y, all[k].y], col, null, down);
    }
  }

  dome(ring, y0, H, col, steps = 7) {
    const [cx, cz] = centroidOf(ring);
    const ref = [cx, y0 - 0.01, cz];
    let prev = ring.map(([x, z]) => [x, y0, z]);
    for (let k = 1; k <= steps; k++) {
      const th = (k / steps) * Math.PI / 2;
      const s = Math.cos(th), y = y0 + H * Math.sin(th);
      const cur = ring.map(([x, z]) => [cx + (x - cx) * s, y, cz + (z - cz) * s]);
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        this.tri(prev[i], prev[j], cur[j], col, ref);
        if (k < steps) this.tri(prev[i], cur[j], cur[i], col, ref);
      }
      prev = cur;
    }
  }

  pyramid(ring, y0, H, col) {
    const [cx, cz] = centroidOf(ring);
    const apex = [cx, y0 + H, cz];
    const ref = [cx, y0 - 0.01, cz];
    for (let i = 0; i < ring.length; i++) {
      const [x1, z1] = ring[i];
      const [x2, z2] = ring[(i + 1) % ring.length];
      this.tri([x1, y0, z1], [x2, y0, z2], apex, col, ref);
    }
  }

  /** A mansard: steep slopes up from the eaves to a flat top set in from the walls (London terraces).
   *  Returns false when the outline is too awkward to inset cleanly. */
  mansard(ring, y0, H, col) {
    const n = ring.length;
    const box = obb(ring);
    const d = Math.min(H * 0.6, 1.8, box.W * 0.28);
    if (d < 0.25) return false;
    const inner = [];
    for (let i = 0; i < n; i++) {
      const p0 = ring[(i - 1 + n) % n], p1 = ring[i], p2 = ring[(i + 1) % n];
      const ax = p1[0] - p0[0], az = p1[1] - p0[1], bx = p2[0] - p1[0], bz = p2[1] - p1[1];
      const la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1;
      // inward normals of the two edges (outer rings have positive area: inward is (-dz, dx))
      const n0x = -az / la, n0z = ax / la, n1x = -bz / lb, n1z = bx / lb;
      const k = 1 + n0x * n1x + n0z * n1z;
      if (k < 0.35) return false; // very sharp corner
      inner.push([p1[0] + (d * (n0x + n1x)) / k, p1[1] + (d * (n0z + n1z)) / k]);
    }
    if (ringArea(inner) < 0.25 * ringArea(ring)) return false;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ex = ring[j][0] - ring[i][0], ez = ring[j][1] - ring[i][1];
      const fx = inner[j][0] - inner[i][0], fz = inner[j][1] - inner[i][1];
      if (ex * fx + ez * fz <= 0) return false; // an edge flipped: the inset folded over itself
    }
    const yT = y0 + H;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      const L = Math.hypot(bx - ax, bz - az) || 1;
      // reference point inside and below the slope, so each face points out and up
      const ref = [(ax + bx) / 2 - ((bz - az) / L) * (d + 2), y0 - 1, (az + bz) / 2 + ((bx - ax) / L) * (d + 2)];
      const A = [ax, y0, az], B = [bx, y0, bz], C = [inner[j][0], yT, inner[j][1]], D = [inner[i][0], yT, inner[i][1]];
      this.tri(A, B, C, col, ref);
      this.tri(A, C, D, col, ref);
    }
    this.flat([inner], yT, col.map((v) => v * 1.08));
    return true;
  }

  gable(ring, y0, H, roofCol, wallCol, hipped) {
    const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const c = ring;
    const i0 = len(c[0], c[1]) + len(c[2], c[3]) >= len(c[1], c[2]) + len(c[3], c[0]) ? 0 : 1;
    const A = c[i0], B = c[(i0 + 1) % 4], C = c[(i0 + 2) % 4], D = c[(i0 + 3) % 4];
    let r0 = [(D[0] + A[0]) / 2, (D[1] + A[1]) / 2];
    let r1 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    if (hipped) {
      const W = (len(B, C) + len(D, A)) / 2;
      const rl = len(r0, r1);
      const inset = Math.min(W / 2, rl / 2 - 0.01);
      const ux = (r1[0] - r0[0]) / rl, uz = (r1[1] - r0[1]) / rl;
      r0 = [r0[0] + ux * inset, r0[1] + uz * inset];
      r1 = [r1[0] - ux * inset, r1[1] - uz * inset];
    }
    const yT = y0 + H;
    const P = (p, y) => [p[0], y, p[1]];
    const [cx, cz] = centroidOf(ring);
    const ref = [cx, y0 - 0.01, cz];
    this.tri(P(A, y0), P(B, y0), P(r1, yT), roofCol, ref);
    this.tri(P(A, y0), P(r1, yT), P(r0, yT), roofCol, ref);
    this.tri(P(C, y0), P(D, y0), P(r0, yT), roofCol, ref);
    this.tri(P(C, y0), P(r0, yT), P(r1, yT), roofCol, ref);
    const endCol = hipped ? roofCol : wallCol;
    this.tri(P(B, y0), P(C, y0), P(r1, yT), endCol, ref);
    this.tri(P(D, y0), P(A, y0), P(r0, yT), endCol, ref);
  }

  addBuilding(rec) {
    const rings = rec.r.map(ringOf);
    const outer = rings[0];
    if (!outer || outer.length < 3) return;
    const base = rec.b || 0;
    const minH = rec.m || 0;
    const h = rec.h;
    const total = h - minH;
    let rs = rec.rs || 0;
    let roofH = 0;
    if (rs) {
      const box = obb(outer);
      const span = Math.max(1, Math.min(box.L, box.W));
      if (rec.rh != null) roofH = rec.rh;
      else if (rs === 4) roofH = Math.min(span * 0.5, total * 0.65);
      else if (rs === 3) roofH = total < 6 ? total : Math.min(span * 0.6, 12, total * 0.5);
      else if (rs === 5) roofH = Math.min(3, total * 0.3);
      else roofH = Math.min(span * 0.35, 5, total * 0.4);
      roofH = Math.max(0, Math.min(roofH, total));
      if ((rs === 1 || rs === 2) && (outer.length !== 4 || rings.length > 1)) { rs = 0; roofH = 0; }
      if (rs === 5 && rings.length > 1) { rs = 0; roofH = 0; }
    }
    const wallTop = h - roofH;
    const wall = rgb(rec.c);
    const roof = rgb(rec.rc);
    const B = (y) => base + y;
    if (wallTop - minH > 0.05) {
      for (const ring of rings) this.walls(ring, B(minH), B(wallTop), wall, rec.w || 0, rec.f || 3.5, base);
    }
    if (rs === 0 || roofH <= 0.05) this.flat(rings, B(wallTop), roof);
    else if (rs === 4) this.dome(outer, B(wallTop), roofH, roof);
    else if (rs === 3) this.pyramid(outer, B(wallTop), roofH, roof);
    else if (rs === 5) {
      if (!this.mansard(outer, B(wallTop), roofH, roof)) {
        this.walls(outer, B(wallTop), B(h), wall, rec.w || 0, rec.f || 3.5, base);
        this.flat(rings, B(h), roof);
      }
    } else this.gable(outer, B(wallTop), roofH, roof, wall, rs === 2);
    if (minH > 0.5) this.flat(rings, B(minH), wall.map((v) => v * 0.7), true);
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aWin', new THREE.Float32BufferAttribute(this.w, 4));
    g.setAttribute('aTop', new THREE.Float32BufferAttribute(this.t, 1));
    g.computeBoundingSphere();
    return g;
  }
}

// ------------------------------------------------------------------ flat ground layers
export class FlatBuilder {
  /** `ground(x, z)`, when given, drapes everything over the ground (y then means height above it). */
  constructor(ground = null, maxEdge = 5) { this.p = []; this.c = []; this.ground = ground; this.maxEdge = maxEdge; }

  t(ax, az, bx, bz, cx, cz, y, col) {
    // keep the triangle facing up: (b-a) x (c-a) must have positive y
    const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az;
    if (uz * vx - ux * vz < 0) { const tx = bx, tz = bz; bx = cx; bz = cz; cx = tx; cz = tz; }
    const g = this.ground;
    if (!g) {
      this.p.push(ax, y, az, bx, y, bz, cx, y, cz);
    } else {
      // split long triangles so they follow the ground
      const ab = Math.hypot(bx - ax, bz - az), bc = Math.hypot(cx - bx, cz - bz), ca = Math.hypot(ax - cx, az - cz);
      const m = Math.max(ab, bc, ca);
      if (m > this.maxEdge) {
        if (m === ab) {
          const mx = (ax + bx) / 2, mz = (az + bz) / 2;
          this.t(ax, az, mx, mz, cx, cz, y, col); this.t(mx, mz, bx, bz, cx, cz, y, col);
        } else if (m === bc) {
          const mx = (bx + cx) / 2, mz = (bz + cz) / 2;
          this.t(ax, az, bx, bz, mx, mz, y, col); this.t(ax, az, mx, mz, cx, cz, y, col);
        } else {
          const mx = (cx + ax) / 2, mz = (cz + az) / 2;
          this.t(ax, az, bx, bz, mx, mz, y, col); this.t(mx, mz, bx, bz, cx, cz, y, col);
        }
        return;
      }
      this.p.push(ax, g(ax, az) + y, az, bx, g(bx, bz) + y, bz, cx, g(cx, cz) + y, cz);
    }
    for (let i = 0; i < 3; i++) this.c.push(col[0], col[1], col[2]);
  }

  /** A quad (a, b, c, d in order around it) cut into a grid of pieces no longer than maxEdge, draped. */
  quad(a, b, c, d, y, col) {
    const g = this.ground;
    const L = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - d[0], c[1] - d[1]));
    const W = Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]));
    const nu = g ? Math.max(1, Math.ceil(L / this.maxEdge)) : 1, nv = g ? Math.max(1, Math.ceil(W / this.maxEdge)) : 1;
    const at = (u, v) => {
      const x0 = a[0] + (b[0] - a[0]) * u, z0 = a[1] + (b[1] - a[1]) * u;
      const x1 = d[0] + (c[0] - d[0]) * u, z1 = d[1] + (c[1] - d[1]) * u;
      return [x0 + (x1 - x0) * v, z0 + (z1 - z0) * v];
    };
    const keep = this.maxEdge;
    this.maxEdge = Infinity; // the pieces are small enough already: no further splitting
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const p00 = at(i / nu, j / nv), p10 = at((i + 1) / nu, j / nv), p11 = at((i + 1) / nu, (j + 1) / nv), p01 = at(i / nu, (j + 1) / nv);
        this.t(p00[0], p00[1], p10[0], p10[1], p11[0], p11[1], y, col);
        this.t(p00[0], p00[1], p11[0], p11[1], p01[0], p01[1], y, col);
      }
    }
    this.maxEdge = keep;
  }

  poly(rings, y, col) {
    let tri;
    try { tri = triangulate(rings); } catch { return; }
    const { all, tris } = tri;
    for (const [i, j, k] of tris) this.t(all[i].x, all[i].y, all[j].x, all[j].y, all[k].x, all[k].y, y, col);
  }

  disc(x, z, r, y, col, seg) {
    if (this.ground && r > this.maxEdge) {
      // rings of quads so a big disc still follows the ground
      const nr = Math.ceil(r / this.maxEdge);
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const r1 = r / nr;
        this.t(x, z, x + c0 * r1, z + s0 * r1, x + c1 * r1, z + s1 * r1, y, col);
        for (let k = 1; k < nr; k++) {
          const ra = (k * r) / nr, rb = ((k + 1) * r) / nr;
          this.t(x + c0 * ra, z + s0 * ra, x + c0 * rb, z + s0 * rb, x + c1 * rb, z + s1 * rb, y, col);
          this.t(x + c0 * ra, z + s0 * ra, x + c1 * rb, z + s1 * rb, x + c1 * ra, z + s1 * ra, y, col);
        }
      }
      return;
    }
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      this.t(x, z, x + Math.cos(a0) * r, z + Math.sin(a0) * r, x + Math.cos(a1) * r, z + Math.sin(a1) * r, y, col);
    }
  }

  ribbon(pts, w, y, col, joints = true) {
    const hw = w / 2;
    const seg = w > 6 ? 14 : w > 3 ? 10 : 7;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 1e-3) continue;
      const nx = (-(bz - az) / L) * hw, nz = ((bx - ax) / L) * hw;
      if (this.ground) this.quad([ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz], y, col);
      else {
        this.t(ax + nx, az + nz, bx + nx, bz + nz, bx - nx, bz - nz, y, col);
        this.t(ax + nx, az + nz, bx - nx, bz - nz, ax - nx, az - nz, y, col);
      }
    }
    if (!joints) return;
    for (let i = 0; i < pts.length; i++) {
      // round ends, and fill the gap where the line bends (a straight joint needs nothing)
      if (this.ground && i > 0 && i < pts.length - 1) {
        const [px, pz] = pts[i - 1], [x, z] = pts[i], [qx, qz] = pts[i + 1];
        const ux = x - px, uz = z - pz, vx = qx - x, vz = qz - z;
        const cos = (ux * vx + uz * vz) / ((Math.hypot(ux, uz) * Math.hypot(vx, vz)) || 1);
        if (cos > 0.995) continue;
      }
      this.disc(pts[i][0], pts[i][1], hw, y, col, seg);
    }
  }

  dashes(pts, w, y, col, dash = 3, gap = 6) {
    let carry = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 1e-3) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      let d = carry;
      while (d < L) {
        const e = Math.min(L, d + dash);
        this.ribbon([[ax + ux * d, az + uz * d], [ax + ux * e, az + uz * e]], w, y, col, false);
        d += dash + gap;
      }
      carry = d - L;
    }
  }

  mesh(material, order) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    const nrm = new Float32Array(this.p.length);
    if (this.ground) {
      // face normals, so slopes catch the light like the ground under them
      const P = this.p;
      for (let i = 0; i < P.length; i += 9) {
        const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2];
        const vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const L = Math.hypot(nx, ny, nz) || 1;
        nx /= L; ny /= L; nz /= L;
        if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
        for (let k = 0; k < 9; k += 3) { nrm[i + k] = nx; nrm[i + k + 1] = ny; nrm[i + k + 2] = nz; }
      }
    } else {
      for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.renderOrder = order;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }
}

// ------------------------------------------------------------------ small props
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

/** A coloured, transformed copy of a primitive geometry, ready for merging. */
export function part(geo, hex, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  g.clearGroups();
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  g.applyMatrix4(_m);
  const [r, gg, b] = rgb(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = r; col[i * 3 + 1] = gg; col[i * 3 + 2] = b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export function mergeParts(parts) {
  const g = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  g.computeBoundingSphere();
  return g;
}

export const BOX = new THREE.BoxGeometry(1, 1, 1);
export const CYL = (rt, rb, h, seg = 10, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
