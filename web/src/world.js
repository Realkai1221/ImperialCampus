// Builds the campus from world.json: ground, parks, roads, buildings, walls, trees and street furniture.
// Also answers questions about the world: collisions, ground height, place names.
import * as THREE from 'three';
import {
  BuildingBuilder, FlatBuilder, makeBuildingMaterial, buildingUniforms, ringOf, ringArea, rgb, part, mergeParts,
  BOX, CYL, centroidOf, pointInRing, obb, SURF,
} from './geom.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drapeSurfaces, terrainSurfaces, wetUniforms } from './surfaces.js';
import { buildStreets, RoadIndex, offRoadRuns, paveExhibitionRoad } from './streets.js';
import { levelQueensGateRoad } from './queensGateRoad.js';
import { levelWells } from './callendar.js';
import { levelPrincesStreets } from './princesStreets.js';
import { trimWalls, trimSolid } from './openings.js';
import { cutLightwells } from './terrainCuts.js';
import { levelPrincesEast } from './princesEast.js';
import { levelBeitCourt } from './beit.js';
import { levelConsortRoad } from './consortRoad.js';
import { planeMaterial, planeTrunk } from './planeTrees.js';

const AREA_KINDS = ['park', 'grass', 'garden', 'pitch', 'water', 'paved', 'parking', 'wood', 'construction', 'playground', 'track'];
const AREA_STYLE = {
  park: ['#8db562', 1], grass: ['#97bc69', 1], garden: ['#87ae5c', 1], wood: ['#77a153', 1],
  pitch: ['#74aa5f', 2], playground: ['#cba77d', 2], track: ['#b4664f', 2],
  water: ['#5f93ba', 3], paved: ['#d8d1c3', 4], parking: ['#aba79f', 4], construction: ['#c4b69c', 4],
};
// road classes from build_world.py: 0 major, 1 minor, 2 service, 3 pedestrian street, 4 footway, 5 steps, 6 cycleway, 7 gravel, 8 Exhibition Road
const ROAD_COLOR = ['#5b5e66', '#66696f', '#74767b', '#d4cdbf', '#e1dacc', '#c8c1b3', '#8e9095', '#d8c9a4', '#d3cabc'];
const GROUND = '#c9c2b5';
const SETTS = '#9c968c';
// footpaths: what they're made of when OpenStreetMap doesn't say (by road class), and their colour by surface
const PATH_SURF = { 3: SURF.paving, 4: SURF.paving, 5: SURF.stone, 6: SURF.asphalt, 7: SURF.gravel };
const PATH_COLOR = { [SURF.asphalt]: '#8f8f8b', [SURF.gravel]: '#d8c9a4', [SURF.setts]: '#a8a196' };
const PAVEMENT = '#d8d1c4';
const MARKING = '#efeee9';
const BARRIER_STYLE = [
  { h: 1.6, t: 0.32, c: '#b8a48a' }, // wall
  { h: 1.2, t: 0.07, c: '#2a2c31' }, // fence / railings
  { h: 1.35, t: 0.9, c: '#557f3f' }, // hedge
  { h: 0.9, t: 0.45, c: '#a39b8c' }, // retaining wall
];
export const SEASONS = {
  spring: { crowns: ['#95b971', '#88aa63', '#9ebd73', '#8bad68', '#a4c07f'], scale: 0.95 },
  summer: { crowns: ['#6b875e', '#738f65', '#5e7b57', '#607952', '#6f885f'], scale: 1.0 },
  autumn: { crowns: ['#bf873e', '#c89749', '#b57039', '#a36038', '#c5a553', '#89894a', '#748b4c', '#b57b40'], scale: 0.95 },
  winter: { crowns: ['#6f6459', '#786b5e', '#665c53', '#7e7366'], scale: 0.9, bare: true },
};

// Bare winter crowns: each is drawn as a branching tree on three crossed planes, from a few procedurally grown
// variants in one texture. Every mipmap level is drawn on its own with lines at least a pixel wide, so far-off trees
// keep their density instead of fading away.
const BARE_VARIANTS = 4;
const BARE_H = 1.8; // crown height / half width, matching the planes below

function bareBranches(seed) {
  let t = seed >>> 0;
  const rnd = () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  const segs = []; // [x0, y0, x1, y1, depth] in crown units: x -1..1, y 0..BARE_H
  const inside = (x, y) => x * x + ((y - 0.82) * (y - 0.82)) / (0.98 * 0.98) <= 1 && y >= 0;
  const grow = (x, y, ang, len, d) => {
    let ex = x + Math.sin(ang) * len, ey = y + Math.cos(ang) * len;
    if (!inside(ex, ey)) {
      if (d >= 3 && rnd() < 0.6) return;
      let lo = 0, hi = 1;
      for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (inside(x + Math.sin(ang) * len * m, y + Math.cos(ang) * len * m)) lo = m; else hi = m; }
      len *= lo;
      if (len < 0.015) return;
      ex = x + Math.sin(ang) * len; ey = y + Math.cos(ang) * len;
    }
    segs.push([x, y, ex, ey, d]);
    if (d >= 7) return;
    const n = rnd() < 0.35 ? 3 : d >= 4 && rnd() < 0.2 ? 1 : 2;
    const spread = 0.42 + 0.12 * rnd();
    for (let k = 0; k < n; k++) {
      const a = (ang + spread * (k - (n - 1) / 2) * (0.75 + 0.5 * rnd())) * 0.94; // and lean a little upwards
      grow(ex, ey, a, len * (0.66 + 0.14 * rnd()), d + 1);
    }
  };
  // a central stem with limbs leaving it at different heights, alternating sides: the low ones spread wide, the
  // high ones climb (the shape of a London plane), and the stem itself carries on into the top of the crown
  const stem = 0.62 + 0.12 * rnd(), lean = (rnd() - 0.5) * 0.08;
  segs.push([0, 0, lean, stem, 0]);
  const mains = 6 + Math.floor(rnd() * 2);
  for (let k = 0; k < mains; k++) {
    const t = k / (mains - 1), side = k % 2 ? 1 : -1;
    const a = side * (1.15 - 0.7 * t) + (rnd() - 0.5) * 0.3;
    grow(lean * t, 0.05 + stem * 0.85 * t, a, 0.46 - 0.12 * t + 0.1 * rnd(), 1);
  }
  grow(lean, stem, (rnd() - 0.5) * 0.25, 0.4, 1);
  return segs;
}

function bareAtlas() {
  const W = 2048, H = 512, cell = W / BARE_VARIANTS;
  const trees = [];
  for (let v = 0; v < BARE_VARIANTS; v++) trees.push(bareBranches(1234 + v * 977));
  const levels = [];
  for (let L = 0; (H >> L) >= 1; L++) {
    const w = W >> L, h = H >> L, sc = 1 / (1 << L);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.lineCap = 'round';
    trees.forEach((segs, v) => {
      const ox = v * cell * sc, cw = cell * sc;
      for (let d = 0; d <= 7; d++) {
        const k = d / 7;
        g.strokeStyle = `rgb(${Math.round(98 + 62 * k)}, ${Math.round(90 + 58 * k)}, ${Math.round(82 + 56 * k)})`;
        g.lineWidth = Math.max(9 * Math.pow(0.64, d) * sc, 1.15);
        g.beginPath();
        for (const [x0, y0, x1, y1, sd] of segs) {
          if (sd !== d) continue;
          g.moveTo(ox + ((x0 + 1) / 2) * cw, h - (y0 / BARE_H) * h);
          g.lineTo(ox + ((x1 + 1) / 2) * cw, h - (y1 / BARE_H) * h);
        }
        g.stroke();
      }
    });
    levels.push(c);
  }
  const tex = new THREE.Texture(levels[0]);
  tex.mipmaps = levels;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Three crossed upright planes 1 wide and 1 tall, bottom at y 0, showing one variant of the atlas. */
function bareCrownGeometry(v) {
  const parts = [];
  for (let k = 0; k < 3; k++) {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, 0.5, 0);
    g.rotateY((k * Math.PI) / 3);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (v + uv.getX(i)) / BARE_VARIANTS);
    const nr = g.attributes.normal; // lit as a mass of twigs, the same whichever way a plane faces
    for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
    parts.push(g);
  }
  const geo = mergeGeometries(parts);
  for (const g of parts) g.dispose();
  return geo;
}

/** The main limbs, for a crown of radius 1 above a trunk top at the origin. */
function limbGeometry(sides) {
  const parts = [];
  const up = new THREE.Vector3(0, 1, 0);
  const add = (from, to, r0, r1) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, sides, 1, true);
    // Branch bark follows the length of each fork, starting above the dark root zone.
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 2 + 0.37 * parts.length + uv.getY(i) * len);
    g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir.normalize()));
    g.translate(from.x, from.y, from.z);
    parts.push(g);
  };
  const K = 5;
  for (let k = 0; k < K; k++) {
    const a = (k / K) * Math.PI * 2 + 0.4 * Math.sin(k * 2.3);
    const out = 0.5 + 0.12 * Math.sin(k * 1.7);
    const end = new THREE.Vector3(Math.cos(a) * out, 0.9 + 0.12 * Math.cos(k * 2.9), Math.sin(a) * out);
    const mid = end.clone().multiplyScalar(0.55);
    if (sides > 3) {
      mid.x += 0.09 * Math.cos(a + k);
      mid.z += 0.09 * Math.sin(a + k);
      add(new THREE.Vector3(), mid, 0.054, 0.034);
      add(mid, end, 0.034, 0.014);
    } else add(new THREE.Vector3(), end, 0.05, 0.014);
    // two smaller branches from part way up each limb, spreading out towards the twigs
    for (const da of [-0.55, 0.55]) {
      const b = a + da;
      add(mid, new THREE.Vector3(Math.cos(b) * (out + 0.32), mid.y + 0.42, Math.sin(b) * (out + 0.32)), 0.022, 0.007);
    }
  }
  if (sides > 3) add(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 1.15, -0.04), 0.045, 0.012); // the leader
  const geo = mergeGeometries(parts);
  for (const g of parts) g.dispose();
  return geo;
}

function mulberry(seed) {
  let t = seed >>> 0;
  return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

// Leafy crowns: each crown is a few overlapping clumps filled with cards that always turn to face the viewer, every
// card showing a cluster of drawn leaves with gaps between them. The outline breaks up, sky shows through, and the
// shadows on the ground are dappled. Like the bare twigs, every mipmap level is drawn on its own, so far-off crowns
// stay full instead of thinning out.
const LEAF_VARIANTS = 4;

function leafAtlas() {
  const S = 1024, cells = 2;
  const clusters = [];
  for (let c = 0; c < cells * cells; c++) {
    const rnd = mulberry(4021 + c * 733);
    const subs = [];
    for (let k = 0; k < 5; k++) { const a = rnd() * Math.PI * 2, d = 0.06 + 0.16 * rnd(); subs.push([0.5 + Math.cos(a) * d, 0.5 + Math.sin(a) * d]); }
    const leaves = [];
    while (leaves.length < 190) {
      const [sx, sy] = subs[Math.floor(rnd() * subs.length)];
      const gx = (rnd() + rnd() + rnd() - 1.5) * 0.24, gy = (rnd() + rnd() + rnd() - 1.5) * 0.24;
      const x = sx + gx, y = sy + gy;
      const r = Math.hypot(x - 0.5, y - 0.5);
      if (r > 0.44) continue;
      // [x, y, angle, length, brightness, tint]: leaves at the rim of a cluster catch more light
      leaves.push([x, y, rnd() * Math.PI * 2, 0.062 + 0.03 * rnd(), 0.6 + 0.3 * rnd() + 0.12 * (r / 0.44), rnd()]);
    }
    clusters.push(leaves);
  }
  const bg = [150, 158, 128];
  const levels = [];
  for (let L = 0; (S >> L) >= 1; L++) {
    const w = S >> L, cw = w / cells;
    const c = document.createElement('canvas');
    c.width = c.height = w;
    const g = c.getContext('2d');
    clusters.forEach((leaves, ci) => {
      const ox = (ci % cells) * cw, oy = Math.floor(ci / cells) * cw;
      for (const [x, y, a, len, b, t] of leaves) {
        const l = Math.max(len * cw, 1.6), wd = Math.max(len * cw * 0.42, 1.1);
        const v = Math.min(1, b);
        g.fillStyle = `rgb(${Math.round(255 * v * (0.9 + 0.1 * t))}, ${Math.round(255 * v)}, ${Math.round(255 * v * (0.78 + 0.1 * (1 - t)))})`;
        g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), ox + x * cw, oy + y * cw);
        g.beginPath();
        g.moveTo(-l / 2, 0);
        g.quadraticCurveTo(0, wd, l / 2, 0);
        g.quadraticCurveTo(0, -wd, -l / 2, 0);
        g.fill();
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    });
    const img = g.getImageData(0, 0, w, w).data;
    // fully clear texels take the leaves' average colour, so filtering never darkens the edges of a leaf
    for (let i = 0; i < img.length; i += 4) if (img[i + 3] === 0) { img[i] = bg[0]; img[i + 1] = bg[1]; img[i + 2] = bg[2]; }
    levels.push({ data: new Uint8Array(img.buffer), width: w, height: w });
  }
  const tex = new THREE.DataTexture(levels[0].data, S, S);
  tex.mipmaps = levels;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** One crown shape: `cards` leaf cards in a few clumps inside a unit sphere. Each card stores its centre as the
 *  position and its corner as `corner`; the shader turns the corner towards the viewer. */
function leafCrownGeometry(v, cards, half) {
  const rnd = mulberry(7717 + v * 1301);
  const lobes = [[0, -0.05, 0, 0.74]];
  const nl = 3 + Math.floor(rnd() * 3);
  for (let k = 0; k < nl; k++) {
    const a = (k / nl) * Math.PI * 2 + rnd() * 0.9, y = -0.15 + 0.75 * rnd(), c = Math.sqrt(1 - y * y), off = 0.36 + 0.14 * rnd();
    lobes.push([Math.cos(a) * c * off, y * off, Math.sin(a) * c * off, 0.42 + 0.16 * rnd()]);
  }
  const wsum = lobes.reduce((s, l) => s + l[3] * l[3], 0);
  const pos = new Float32Array(cards * 12), nrm = new Float32Array(cards * 12), col = new Float32Array(cards * 12);
  const uv = new Float32Array(cards * 8), corner = new Float32Array(cards * 8), tint = new Float32Array(cards * 4), idx = [];
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < cards; i++) {
    let pick = rnd() * wsum, lobe = lobes[0];
    for (const l of lobes) { pick -= l[3] * l[3]; if (pick <= 0) { lobe = l; break; } }
    // a random direction, then a point near the clump's surface (a fifth of the cards fill the inside)
    const dy = rnd() * 2 - 1, da = rnd() * Math.PI * 2, dc = Math.sqrt(1 - dy * dy);
    const dx = Math.cos(da) * dc, dz = Math.sin(da) * dc;
    const inner = i % 5 === 0;
    const rad = lobe[3] * (inner ? 0.2 + 0.45 * rnd() : 0.7 + 0.3 * rnd());
    let px = lobe[0] + dx * rad, py = lobe[1] + dy * rad, pz = lobe[2] + dz * rad;
    const pl = Math.hypot(px, py, pz);
    if (pl > 0.92) { px *= 0.92 / pl; py *= 0.92 / pl; pz *= 0.92 / pl; }
    // lit as part of a rounded crown, with a little of the clump's own roundness
    let nx = px * 0.8 + dx * 0.4, ny = py * 0.8 + dy * 0.4 + 0.18, nz = pz * 0.8 + dz * 0.4;
    const nn = Math.hypot(nx, ny, nz) || 1;
    nx /= nn; ny /= nn; nz /= nn;
    // darker inside the crown and towards its underside
    const depth = Math.min(1, Math.hypot(px, py, pz) / 0.85);
    const ao = (inner ? 0.5 : 0.62 + 0.38 * depth) * (0.78 + 0.22 * Math.min(1, Math.max(0, (py + 0.7) / 1.3)));
    const ang = rnd() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang), sz = half * (0.85 + 0.3 * rnd());
    const cell = Math.floor(rnd() * 4), u0 = (cell % 2) * 0.5, v0 = Math.floor(cell / 2) * 0.5;
    const ti = rnd() * 2 - 1; // each card's leaves lean a little warmer or cooler than the crown's colour
    for (let k = 0; k < 4; k++) {
      const j = i * 4 + k, [cx, cy] = C[k];
      pos.set([px, py, pz], j * 3);
      nrm.set([nx, ny, nz], j * 3);
      col.set([ao, ao, ao], j * 3);
      tint[j] = ti;
      corner[j * 2] = (cx * ca - cy * sa) * sz;
      corner[j * 2 + 1] = (cx * sa + cy * ca) * sz;
      uv[j * 2] = u0 + ((cx + 1) / 2) * 0.5;
      uv[j * 2 + 1] = v0 + ((cy + 1) / 2) * 0.5;
    }
    const b = i * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
  geo.setAttribute('tint', new THREE.BufferAttribute(tint, 1));
  geo.setIndex(idx);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.9 + half * 1.6);
  return geo;
}

// wind and sun for the leaves, set every frame by World.updateLeaves
const leafUniforms = {
  uWindTime: { value: 0 }, uSunDirW: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(0, 0, 0) },
};

// how far a card's tint moves its colour, per season (autumn crowns mix reds, oranges and yellows)
const leafVariation = { value: new THREE.Vector3(0.06, 0.05, -0.04) };
const LEAF_VARIATION = {
  spring: [0.05, 0.06, -0.02], summer: [0.06, 0.05, -0.04], autumn: [0.3, 0.16, -0.3], winter: [0, 0, 0],
};

const leafColourShader = (variation) => (shader) => {
  leafCardShader(shader);
  shader.uniforms.uLeafVar = variation;
  shader.uniforms.uSunDirW = leafUniforms.uSunDirW;
  shader.uniforms.uSunCol = leafUniforms.uSunCol;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float tint;\nvarying float vTint;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTint = tint;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform vec3 uLeafVar, uSunDirW, uSunCol;\nvarying float vTint;')
    .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= max(vec3(0.2), 1.0 + vTint * uLeafVar);')
    // sunlight through the leaves when you look towards the sun past them
    .replace('#include <opaque_fragment>', `{
    vec3 sun = normalize((viewMatrix * vec4(uSunDirW, 0.0)).xyz);
    float through = max(dot(normalize(-vViewPosition), sun), 0.0);
    float backlit = max(0.0, -dot(normal, sun));
    vec3 transmitted = diffuseColor.rgb * vec3(1.11, 1.02, 0.84);
    outgoingLight += transmitted * uSunCol * (0.06 * backlit + pow(through, 4.0) * 0.27);
  }
  #include <opaque_fragment>`);
};

/** Leaf cards over the faces of a unit box (x and z -0.5..0.5, y 0..1), for hedges round a dark core. */
function leafBoxGeometry(cards, half) {
  const rnd = mulberry(9133);
  // faces weighted for a typical 2 m piece of hedge 1.35 m tall and 0.9 m thick: top, the two long sides, the ends
  const faces = [[0, 1, 0, 1.8], [0, 0, 1, 2.7], [0, 0, -1, 2.7], [1, 0, 0, 0.6], [-1, 0, 0, 0.6]];
  const wsum = faces.reduce((a, f) => a + f[3], 0);
  const pos = new Float32Array(cards * 12), nrm = new Float32Array(cards * 12), col = new Float32Array(cards * 12);
  const uv = new Float32Array(cards * 8), corner = new Float32Array(cards * 8), tint = new Float32Array(cards * 4), idx = [];
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < cards; i++) {
    let pick = rnd() * wsum, f = faces[0];
    for (const g of faces) { pick -= g[3]; if (pick <= 0) { f = g; break; } }
    const [fx, fy, fz] = f, off = 0.02 + 0.08 * rnd();
    let px = (rnd() - 0.5) * 0.96, py = 0.08 + 0.88 * rnd(), pz = (rnd() - 0.5) * 0.9;
    if (fx) px = fx * (0.5 + off);
    if (fy) py = 1 + off;
    if (fz) pz = fz * (0.5 + off);
    let nx = fx * 0.75, ny = fy * 0.75 + 0.35, nz = fz * 0.75;
    const nn = Math.hypot(nx, ny, nz);
    nx /= nn; ny /= nn; nz /= nn;
    const ao = 0.55 + 0.45 * Math.min(1, py);
    const ang = rnd() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang), sz = half * (0.85 + 0.3 * rnd());
    const cell = Math.floor(rnd() * 4), u0 = (cell % 2) * 0.5, v0 = Math.floor(cell / 2) * 0.5, ti = rnd() * 2 - 1;
    for (let k = 0; k < 4; k++) {
      const j = i * 4 + k, [cx, cy] = C[k];
      pos.set([px, py, pz], j * 3);
      nrm.set([nx, ny, nz], j * 3);
      col.set([ao, ao, ao], j * 3);
      tint[j] = ti;
      corner[j * 2] = (cx * ca - cy * sa) * sz;
      corner[j * 2 + 1] = (cx * sa + cy * ca) * sz;
      uv[j * 2] = u0 + ((cx + 1) / 2) * 0.5;
      uv[j * 2 + 1] = v0 + ((cy + 1) / 2) * 0.5;
    }
    const b0 = i * 4;
    idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
  geo.setAttribute('tint', new THREE.BufferAttribute(tint, 1));
  geo.setIndex(idx);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1.2 + half * 1.6);
  return geo;
}

/** Turn each card towards the viewer (or, in a shadow map, towards the sun), sized by the crown's scale. */
function leafCardShader(shader) {
  shader.uniforms.uWindTime = leafUniforms.uWindTime;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 corner;\nuniform float uWindTime;')
    .replace('#include <project_vertex>', `vec4 mvPosition = vec4(transformed, 1.0);
  float cardScale = 1.0;
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition;
    cardScale = min(length(instanceMatrix[0].xyz), min(length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)));
  #endif
  // a gentle sway, more towards the top of a crown, and a quicker flutter card by card (the shadows move with them)
  {
    vec3 p = mvPosition.xyz;
    float up = clamp(transformed.y * 0.5 + 0.5, 0.0, 1.0), t = uWindTime;
    vec2 sway = vec2(sin(t * 1.1 + p.x * 0.21 + p.z * 0.17), cos(t * 0.9 + p.z * 0.23 + p.x * 0.13)) * (0.018 * cardScale * up);
    sway += vec2(sin(t * 3.7 + p.y * 3.1 + p.x * 1.3), cos(t * 4.3 + p.z * 2.7)) * (0.006 * cardScale);
    mvPosition.xz += sway;
  }
  mvPosition = modelViewMatrix * mvPosition;
  mvPosition.xy += corner * cardScale;
  gl_Position = projectionMatrix * mvPosition;`);
}
export const STEP_UP = 1.45;
// wet ground reflects the same sky as the windows
wetUniforms.uSkyTop = buildingUniforms.uSkyTop;
wetUniforms.uSkyHorizon = buildingUniforms.uSkyHorizon;

const TORUS = new THREE.TorusGeometry(0.33, 0.03, 5, 14);
const HEMI = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
const SPHERE = new THREE.SphereGeometry(1, 10, 8);

const PROPS = {
  bench: () => mergeParts([
    part(BOX, '#8a6b4d', { y: 0.46, sx: 1.7, sy: 0.07, sz: 0.42 }),
    part(BOX, '#8a6b4d', { y: 0.76, z: -0.2, rx: -0.12, sx: 1.7, sy: 0.42, sz: 0.06 }),
    part(BOX, '#34373c', { x: -0.72, y: 0.23, sx: 0.07, sy: 0.46, sz: 0.42 }),
    part(BOX, '#34373c', { x: 0.72, y: 0.23, sx: 0.07, sy: 0.46, sz: 0.42 }),
  ]),
  bin: () => mergeParts([
    part(CYL(0.24, 0.22, 0.95, 10), '#2f3b34', { y: 0.475 }),
    part(CYL(0.26, 0.26, 0.06, 10), '#46524a', { y: 0.97 }),
  ]),
  postbox: () => mergeParts([
    part(CYL(0.26, 0.26, 1.2, 12), '#c4202a', { y: 0.72 }),
    part(CYL(0.29, 0.29, 0.12, 12), '#c4202a', { y: 1.38 }),
    part(HEMI, '#c4202a', { y: 1.44, sx: 0.29, sy: 0.13, sz: 0.29 }),
    part(CYL(0.28, 0.3, 0.12, 12), '#1d1f22', { y: 0.06 }),
    part(BOX, '#1d1f22', { y: 1.12, z: 0.25, sx: 0.22, sy: 0.04, sz: 0.05 }),
  ]),
  phonebox: () => {
    const p = [
      part(BOX, '#c4202a', { y: 1.25, sx: 0.96, sy: 2.5, sz: 0.96 }),
      part(BOX, '#c4202a', { y: 2.58, sx: 1.04, sy: 0.18, sz: 1.04 }),
    ];
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2, sx = Math.sin(a) * 0.49, sz = Math.cos(a) * 0.49;
      p.push(part(BOX, '#2b3540', { x: sx, z: sz, y: 1.32, ry: a, sx: 0.66, sy: 1.5, sz: 0.02 }));
      p.push(part(BOX, '#f0ede4', { x: sx, z: sz, y: 2.33, ry: a, sx: 0.6, sy: 0.12, sz: 0.02 }));
    }
    return mergeParts(p);
  },
  bikedock: () => {
    const p = [part(BOX, '#5a5d62', { y: 0.82, sx: 6, sy: 0.1, sz: 0.1 })];
    for (let k = 0; k < 5; k++) {
      const x = -2.4 + k * 1.2;
      p.push(part(TORUS, '#1f2024', { x, y: 0.34, z: 0.55, ry: Math.PI / 2 }));
      p.push(part(TORUS, '#1f2024', { x, y: 0.34, z: -0.45, ry: Math.PI / 2 }));
      p.push(part(BOX, '#d0262c', { x, y: 0.62, z: 0.05, sx: 0.06, sy: 0.06, sz: 1.0 }));
      p.push(part(BOX, '#d0262c', { x, y: 0.5, z: -0.25, sx: 0.06, sy: 0.45, sz: 0.06 }));
      p.push(part(BOX, '#222222', { x, y: 0.8, z: -0.28, sx: 0.12, sy: 0.05, sz: 0.24 }));
      p.push(part(BOX, '#2a2b2f', { x, y: 0.95, z: 0.48, sx: 0.5, sy: 0.04, sz: 0.04 }));
    }
    return mergeParts(p);
  },
  bikerack: () => mergeParts([
    part(BOX, '#585b60', { x: -0.33, y: 0.39, sx: 0.05, sy: 0.78, sz: 0.05 }),
    part(BOX, '#585b60', { x: 0.33, y: 0.39, sx: 0.05, sy: 0.78, sz: 0.05 }),
    part(BOX, '#585b60', { y: 0.78, sx: 0.71, sy: 0.05, sz: 0.05 }),
  ]),
  // round Queen's Lawn and Dangoor Plaza: black heritage posts with a globe lantern (from photos)
  lampH: () => mergeParts([
    part(CYL(0.15, 0.2, 0.85, 10), '#1e2023', { y: 0.425 }),
    part(CYL(0.19, 0.19, 0.08, 10), '#1e2023', { y: 0.9 }),
    part(CYL(0.055, 0.075, 2.75, 8), '#1e2023', { y: 2.3 }),
    part(CYL(0.13, 0.07, 0.22, 10), '#1e2023', { y: 3.72 }),
    part(CYL(0.06, 0.2, 0.16, 10), '#1e2023', { y: 4.33 }),
    part(CYL(0.015, 0.04, 0.3, 6), '#1e2023', { y: 4.55 }),
  ]),
  // the streets round the campus (Street View, Prince Consort Road): a black heritage column with a square lantern
  lampL: () => mergeParts([
    part(CYL(0.17, 0.22, 1.0, 10), '#1e2023', { y: 0.5 }),
    part(CYL(0.06, 0.085, 3.6, 8), '#1e2023', { y: 2.8 }),
    part(CYL(0.12, 0.07, 0.2, 8), '#1e2023', { y: 4.62 }),
    part(BOX, '#1e2023', { y: 4.72, sx: 0.4, sy: 0.04, sz: 0.4 }),
    part(CYL(0.02, 0.27, 0.32, 4), '#1e2023', { y: 5.36, ry: Math.PI / 4 }),
    part(CYL(0.015, 0.04, 0.3, 6), '#1e2023', { y: 5.66 }),
  ]),
  // The black column beside the eastern memorial on Prince Consort Road.
  lampR: () => mergeParts([
    part(CYL(.136,.199,1.57,12),'#24252a',{y:.785}),
    part(CYL(.064,.116,8.31,10),'#36363a',{y:5.625}),
    ...[.15,1.56,1.68,4.15,9.61,9.76].map((y,i)=>
      part(CYL(i<3?.178:.125,i<3?.178:.125,.067,12),'#46464b',{y})),
    part(CYL(.32,.12,.16,10),'#33363a',{y:9.88}),
    part(CYL(.28,.39,.17,12),'#323436',{y:10.48}),
    part(CYL(.06,.28,.142,12),'#27272a',{y:10.628}),
    part(CYL(.022,.056,.26,8),'#26282c',{y:10.816}),
    ...[-1,1].map(x=>part(BOX,'#313338',{x:x*.265,y:10.18,sx:.032,sy:.48,sz:.05})),
  ]),
  // Exhibition Road's tapered lighting masts, with flush fittings and a dark
  // base. A narrow band of glazing emits from the same height as the fittings.
  lampM: () => mergeParts([
    part(CYL(.61,.69,.105,24), '#606059', {y:.045}),
    part(CYL(.39,.52,.084,20), '#4a4b4b', {y:.13}),
    part(CYL(.20,.24,.55,12), '#626568', {y:.275}),
    part(CYL(.126,.195,9.57,12), '#8a8e92', {y:5.30}),
    part(CYL(.054,.126,8.24,10), '#a1a6ab', {y:14.2}),
    part(BOX, '#64686a', {y:3.84, z:.19, sx:.23,sy:.55,sz:.086}),
    ...[.58,3.52,4.19,9.82,10.14,11.43].map((y,i) =>
      part(CYL(i>2?.14:.193,i>2?.14:.193,.043,12),'#4f5355',{y})),
  ]),
  lamp: () => mergeParts([
    part(CYL(0.05, 0.08, 5.2, 6), '#2b2e34', { y: 2.6 }),
    part(CYL(0.13, 0.15, 0.5, 8), '#2b2e34', { y: 0.25 }),
    part(BOX, '#2b2e34', { y: 5.08, z: 0.25, sx: 0.05, sy: 0.05, sz: 0.5 }),
  ]),
  busstop: () => mergeParts([
    part(BOX, '#3a3d42', { y: 2.5, sx: 3.6, sy: 0.1, sz: 1.5 }),
    part(BOX, '#a9c2d0', { y: 1.3, z: -0.68, sx: 3.6, sy: 2.2, sz: 0.04 }),
    part(BOX, '#3a3d42', { x: -1.75, y: 1.25, z: -0.68, sx: 0.07, sy: 2.5, sz: 0.07 }),
    part(BOX, '#3a3d42', { x: 1.75, y: 1.25, z: -0.68, sx: 0.07, sy: 2.5, sz: 0.07 }),
    part(BOX, '#3a3d42', { x: -1.75, y: 1.25, z: 0.6, sx: 0.07, sy: 2.5, sz: 0.07 }),
    part(BOX, '#6b6e73', { y: 0.5, z: -0.45, sx: 1.6, sy: 0.06, sz: 0.3 }),
    part(CYL(0.04, 0.04, 2.9, 6), '#555a60', { x: 2.3, y: 1.45, z: 0.4 }),
    part(BOX, '#d1232a', { x: 2.3, y: 2.75, z: 0.4, sx: 0.5, sy: 0.5, sz: 0.06 }),
  ]),
  drinking: () => mergeParts([part(BOX, '#9b978e', { y: 0.475, sx: 0.3, sy: 0.95, sz: 0.3 })]),
  statue: () => mergeParts([
    part(BOX, '#cdc5b4', { y: 0.95, sx: 1.3, sy: 1.9, sz: 1.3 }),
    part(CYL(0.28, 0.34, 1.5, 8), '#5a4f3f', { y: 2.65 }),
    part(SPHERE, '#5a4f3f', { y: 3.55, sx: 0.2, sy: 0.2, sz: 0.2 }),
  ]),
  picnic: () => mergeParts([
    part(BOX, '#8a6b4d', { y: 0.74, sx: 1.8, sy: 0.06, sz: 0.75 }),
    part(BOX, '#8a6b4d', { y: 0.44, z: 0.62, sx: 1.8, sy: 0.05, sz: 0.28 }),
    part(BOX, '#8a6b4d', { y: 0.44, z: -0.62, sx: 1.8, sy: 0.05, sz: 0.28 }),
    part(BOX, '#6f563e', { x: -0.7, y: 0.37, sx: 0.06, sy: 0.74, sz: 1.5 }),
    part(BOX, '#6f563e', { x: 0.7, y: 0.37, sx: 0.06, sy: 0.74, sz: 1.5 }),
  ]),
  fountain: () => mergeParts([
    part(CYL(1.6, 1.7, 0.55, 16), '#cfc7b6', { y: 0.275 }),
    part(CYL(1.45, 1.45, 0.05, 16), '#6b9cc1', { y: 0.53 }),
    part(CYL(0.16, 0.22, 1.3, 8), '#cfc7b6', { y: 0.9 }),
  ]),
};

// the part of each kind of lamp that lights up: where it sits on the post, and its shape
const LAMP_HEADS = {
  lampR: { off: [0, 10.18, 0], geo: CYL(.275,.25,.46,12) },
  lampM: { off: [0, 10, 0], geo: CYL(.134,.134,.21,12) },
  lamp: { off: [0, 4.94, 0.5], geo: new THREE.BoxGeometry(0.34, 0.22, 0.34) },
  lampH: { off: [0, 4.02, 0], geo: new THREE.SphereGeometry(0.23, 12, 8) },
  lampL: { off: [0, 4.98, 0], geo: new THREE.BoxGeometry(0.3, 0.46, 0.3) },
};

// a flat disc lying on the ground, for pools of lamplight
const LAMP_POOL_GEO = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const _poolScale = new THREE.Vector3(6.5, 1, 6.5);

/** A round, soft white spot (for glows), fading from the middle (or from `core` of the radius) to the edge. */
function glowTexture(size, core) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(Math.max(0.01, core), 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const CELL = 16;
const ckey = (ix, iz) => (ix + 4096) * 8192 + (iz + 4096);
const EMPTY = [];

class Colliders {
  constructor() { this.polys = []; this.cells = new Map(); this.passages = []; }

  /** Inside a passage through a building (below its ceiling), the building does not block you; this returns the
   *  passage and how far along (t) and how far off its line (d) the point is, or null. */
  passageAt(x, z, y) {
    for (const ps of this.passages) {
      if (y >= ps.y1 || y < ps.y0) continue;
      const t = ((x - ps.ax) * ps.ux + (z - ps.az) * ps.uz) / ps.L;
      if (t < 0 || t > 1) continue;
      const d = (x - ps.ax) * -ps.uz + (z - ps.az) * ps.ux;
      if (Math.abs(d) < ps.hw) return { ps, t, d };
    }
    return null;
  }

  add(ring, y0, y1, tag) {
    if (ringArea(ring) < 0) ring = ring.slice().reverse();
    const p = { ring, y0, y1, tag, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
    for (const [x, z] of ring) {
      if (x < p.x0) p.x0 = x; if (x > p.x1) p.x1 = x;
      if (z < p.z0) p.z0 = z; if (z > p.z1) p.z1 = z;
    }
    this.polys.push(p);
    for (let ix = Math.floor(p.x0 / CELL); ix <= Math.floor(p.x1 / CELL); ix++) {
      for (let iz = Math.floor(p.z0 / CELL); iz <= Math.floor(p.z1 / CELL); iz++) {
        const k = ckey(ix, iz);
        let a = this.cells.get(k);
        if (!a) this.cells.set(k, (a = []));
        a.push(p);
      }
    }
    return p;
  }

  remove(p) {
    this.polys = this.polys.filter((q) => q !== p);
    for (const [k, a] of this.cells) {
      const i = a.indexOf(p);
      if (i >= 0) a.splice(i, 1);
      if (!a.length) this.cells.delete(k);
    }
  }

  inside(x, z, y) {
    if (this.passages.length && this.passageAt(x, z, y)) return null;
    for (const p of this.cells.get(ckey(Math.floor(x / CELL), Math.floor(z / CELL))) || EMPTY) {
      if (y >= p.y0 - 0.05 && y < p.y1 && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && pointInRing(x, z, p.ring)) return p;
    }
    return null;
  }

  resolve(pos, r) {
    if (this.passages.length) {
      const hit = this.passageAt(pos.x, pos.z, pos.y);
      if (hit) {
        // keep clear of the passage's side walls, and ignore the building it goes through
        const { ps, d } = hit, lim = ps.hw - r;
        if (Math.abs(d) > lim) {
          const k = (Math.sign(d) * lim - d);
          pos.x += -ps.uz * k;
          pos.z += ps.ux * k;
        }
        return;
      }
    }
    const seen = new Set();
    for (let ix = Math.floor((pos.x - r) / CELL); ix <= Math.floor((pos.x + r) / CELL); ix++) {
      for (let iz = Math.floor((pos.z - r) / CELL); iz <= Math.floor((pos.z + r) / CELL); iz++) {
        for (const p of this.cells.get(ckey(ix, iz)) || EMPTY) {
          if (seen.has(p)) continue;
          seen.add(p);
          if (pos.y < p.y0 - 0.05 || pos.y >= p.y1) continue;
          if (pos.x < p.x0 - r || pos.x > p.x1 + r || pos.z < p.z0 - r || pos.z > p.z1 + r) continue;
          this.pushOut(pos, r, p);
        }
      }
    }
  }

  pushOut(pos, r, p) {
    const ring = p.ring;
    const n = ring.length;
    const inside = pointInRing(pos.x, pos.z, ring);
    let best = null;
    for (let i = 0; i < n; i++) {
      const [ax, az] = ring[i];
      const [bx, bz] = ring[(i + 1) % n];
      const dx = bx - ax, dz = bz - az;
      const L2 = dx * dx + dz * dz;
      if (L2 < 1e-9) continue;
      let t = ((pos.x - ax) * dx + (pos.z - az) * dz) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = ax + t * dx, qz = az + t * dz;
      const d = Math.hypot(pos.x - qx, pos.z - qz);
      if (inside) {
        if (!best || d < best.d) best = { d, qx, qz, dx, dz, L: Math.sqrt(L2) };
      } else if (d < r) {
        if (d > 1e-6) {
          pos.x = qx + ((pos.x - qx) / d) * r;
          pos.z = qz + ((pos.z - qz) / d) * r;
        } else {
          const L = Math.sqrt(L2);
          pos.x = qx + (dz / L) * r;
          pos.z = qz - (dx / L) * r;
        }
      }
    }
    if (inside && best) {
      pos.x = best.qx + (best.dz / best.L) * (r + 0.02);
      pos.z = best.qz - (best.dx / best.L) * (r + 0.02);
    }
  }
}

function hash(i, k = 0) {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export class World {
  /** `terrain` is the ground height grid ({ meta, heights: Int16Array in decimetres }) or null for a flat world. */
  constructor(data, { quality = 'high', season = 'summer', terrain = null } = {}) {
    this.data = data;
    this.quality = quality;
    this.nightHooks = []; // features that light up after dark, called from setNight
    // raised decks (Dalby Court): things inside them stand on the deck, not on the ground under it (see surfaceAt)
    this.decks = (data.decks || []).map((d) => ({ n: d.n, y: d.y, solid: d.s.map(ringOf), bridge: d.b.map(ringOf) }));
    this.group = new THREE.Group();
    this.bounds = data.bounds;
    this.platforms = [];
    this.terrain = null;
    if (terrain && terrain.meta && terrain.heights.length === terrain.meta.nx * terrain.meta.nz) {
      const h = new Float32Array(terrain.heights.length);
      for (let i = 0; i < h.length; i++) h[i] = terrain.heights[i] / 10;
      this.terrain = { ...terrain.meta, h };
      levelConsortRoad(this.terrain);
      levelQueensGateRoad(this.terrain);
      levelWells(this.terrain);
      levelBeitCourt(this.terrain);
      levelPrincesEast(this.terrain);
      levelPrincesStreets(this.terrain);
    }
    this.flatMat = new THREE.MeshLambertMaterial({ vertexColors: true, depthTest: false, depthWrite: false });
    // roads and paths laid over sloping ground: drawn in order on top of it, never hiding anything else
    this.drapeMat = new THREE.MeshLambertMaterial({
      vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    });
    // soft darkening of the ground next to buildings, walls and under trees, painted once into a map (see paintShade)
    this.shadeUniforms = { shadeMap: { value: null }, shadeBox: { value: new THREE.Vector4(0, 0, 1, 1) } };
    this.drapeMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.shadeUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec4 shadeBox;\nvarying vec2 vShadeUv;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vShadeUv = ((modelMatrix * vec4(transformed, 1.0)).xz - shadeBox.xy) / shadeBox.zw;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D shadeMap;\nvarying vec2 vShadeUv;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= texture2D(shadeMap, clamp(vShadeUv, 0.0, 1.0)).r;');
      drapeSurfaces(shader, this.quality === 'low');
    };
    this.drapeMat.customProgramCacheKey = () => `imperial-drape-v3-${this.quality === 'low' ? 'low' : 'full'}`;
    this.propMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.lampHeadMat = new THREE.MeshLambertMaterial({ color: '#f6edd6', emissive: '#ffcf86', emissiveIntensity: 0 });
    this.lampGlowMat = new THREE.PointsMaterial({
      size: 3.4, map: glowTexture(64, 0.0), color: '#ffcf8a', transparent: true, opacity: 0, depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.lampPoolMat = new THREE.MeshBasicMaterial({
      map: glowTexture(64, 0.15), color: '#ffb35c', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    });
    this.buildingMat = makeBuildingMaterial(this.quality === 'low');
    this.localDetails = [];
    this.groundLayers = [];
    this.buildGround();
    this.buildBuildings();
    this.buildBarriers();
    this.buildTrees(season);
    this.buildFurniture();
    this.buildChimneys();
    this.buildColliders();
    this.buildDecks();
    this.buildPlaces();
  }

  // ---------------------------------------------------------------- ground height
  /** Ground height at (x, z): the terrain grid split into triangles exactly as the ground mesh is. */
  heightAt(x, z) {
    const T = this.terrain;
    if (!T) return 0;
    const fx = (x - T.x0) / T.step, fz = (z - T.z0) / T.step;
    if (!(fx >= 0 && fz >= 0 && fx <= T.nx - 1 && fz <= T.nz - 1)) return T.c;
    let i = Math.floor(fx), j = Math.floor(fz);
    if (i > T.nx - 2) i = T.nx - 2;
    if (j > T.nz - 2) j = T.nz - 2;
    const u = fx - i, v = fz - j, k = j * T.nx + i, H = T.h;
    const h00 = H[k], h10 = H[k + 1], h01 = H[k + T.nx], h11 = H[k + T.nx + 1];
    return u >= v ? h00 + u * (h10 - h00) + v * (h11 - h10) : h00 + v * (h01 - h00) + u * (h11 - h01);
  }

  /** Lowest and middle ground level around an outline (for placing hand-built models). */
  groundUnder(ring) {
    const hs = [];
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i];
      const [bx, bz] = ring[(i + 1) % ring.length];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5));
      for (let k = 0; k < n; k++) hs.push(this.heightAt(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n));
    }
    hs.sort((a, b) => a - b);
    return { min: hs[0] - 0.15, mid: hs[hs.length >> 1] };
  }

  // ---------------------------------------------------------------- ground, parks and roads
  buildGround() {
    const d = this.data;
    const T = this.terrain;
    const C = T ? T.c : 0;
    // flat layers: the whole world when there is no terrain, otherwise just the ground beyond the terrain grid
    const layers = {};
    const L = (name) => (layers[name] ||= new FlatBuilder());
    L('base').poly([[[-3000, -3000], [3000, -3000], [3000, 3000], [-3000, 3000]]], C, rgb(GROUND));
    for (const a of d.areas) {
      const kind = AREA_KINDS[a.k];
      const [color, layer] = AREA_STYLE[kind];
      L('area' + layer).poly(a.r.map(ringOf), C + 0.01 * layer, rgb(color));
    }
    // roads: flat, or draped over the terrain
    const drape = {};
    const R = T ? (name) => (drape[name] ||= new FlatBuilder((x, z) => this.heightAt(x, z))) : L;
    this.roadNames = new Map();
    const roadIndex = T ? new RoadIndex(d.roads) : null;
    for (const r of d.roads) {
      const pts = ringOf(r.p);
      if (pts.length < 2 || r.gardenWalk) continue;
      if (r.s) {
        R('pave').surface = SURF.paving;
        R('pave').ribbon(pts, r.w + 6, T ? 0.16 : 0.05, rgb(PAVEMENT)); // raised to the top of the kerb
      }
      if (r.k <= 2 || r.k === 8) {
        R('road').surface = r.k === 8 ? SURF.diamond : r.u === SURF.setts ? SURF.setts : SURF.asphalt;
        if (r.k === 8 && T) paveExhibitionRoad(R('road'), pts, r.w, 0.06, rgb(ROAD_COLOR[8]), T);
        else R('road').ribbon(pts, r.w, 0.06, rgb(r.u === SURF.setts ? SETTS : ROAD_COLOR[r.k]));
      } else {
        const surf = r.u || PATH_SURF[r.k] || SURF.paving;
        R('path').surface = surf;
        const col = rgb(PATH_COLOR[surf] || ROAD_COLOR[r.k]);
        for (const run of roadIndex ? offRoadRuns(pts, roadIndex) : [pts]) R('path').ribbon(run, r.w, 0.08, col);
      }
      R('mark').surface = SURF.paint;
      if ((r.k === 0 || r.k === 1) && r.w >= 7 && r.u !== SURF.setts) R('mark').dashes(pts, 0.15, 0.07, rgb(MARKING));
      if (r.n != null) {
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, az] = pts[i];
          const [bx, bz] = pts[i + 1];
          const x0 = Math.min(ax, bx) - 15, x1 = Math.max(ax, bx) + 15, z0 = Math.min(az, bz) - 15, z1 = Math.max(az, bz) + 15;
          for (let ix = Math.floor(x0 / 32); ix <= Math.floor(x1 / 32); ix++) {
            for (let iz = Math.floor(z0 / 32); iz <= Math.floor(z1 / 32); iz++) {
              const k = ckey(ix, iz);
              let arr = this.roadNames.get(k);
              if (!arr) this.roadNames.set(k, (arr = []));
              arr.push([ax, az, bx, bz, r.n, r.w]);
            }
          }
        }
      }
    }
    const order = ['base', 'area1', 'area2', 'area3', 'area4', 'pave', 'road', 'mark', 'path', 'plaza'];
    order.forEach((name, i) => {
      if (layers[name]) this.group.add(layers[name].mesh(this.flatMat, -120 + i));
    });
    // Squares laid in their own material, over the paths that cross them.
    if (T) for (const a of d.areas) if (a.u) { R('plaza').surface = a.u; R('plaza').poly(a.r.map(ringOf), 0.1, rgb(a.c)); }
    if (!T) return;
    this.groundLayers.push(this.buildTerrainMesh());
    // kerbs, yellow lines and crossings (painted into the markings layer)
    this.streets = buildStreets(this, R('mark'));
    for (const m of this.streets.meshes) {
      if (!m.isInstancedMesh && !m.castShadow) this.groundLayers.push(m); // kerbs
      else this.group.add(m);
    }
    order.forEach((name, i) => {
      if (drape[name]) this.groundLayers.push(drape[name].mesh(this.drapeMat, -90 + i));
    });
    this.group.add(...this.groundLayers);
  }

  /** The sloping ground: one mesh over the terrain grid, coloured by a painted map of parks, grass and squares. */
  buildTerrainMesh() {
    const T = this.terrain;
    const { nx, nz, step, x0, z0 } = T;
    const W = (nx - 1) * step, D = (nz - 1) * step;
    const pos = new Float32Array(nx * nz * 3);
    const uv = new Float32Array(nx * nz * 2);
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        pos[k * 3] = x0 + i * step;
        pos[k * 3 + 1] = T.h[k];
        pos[k * 3 + 2] = z0 + j * step;
        uv[k * 2] = i / (nx - 1);
        uv[k * 2 + 1] = j / (nz - 1);
      }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let o = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1;
        idx[o++] = a; idx[o++] = e; idx[o++] = b; // u >= v half, as in heightAt
        idx[o++] = a; idx[o++] = c; idx[o++] = e;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    cutLightwells(g,T,this.data.lightwells);
    g.computeVertexNormals();
    g.computeBoundingSphere();

    // paint the ground map
    const maxSide = this.quality === 'high' ? 3072 : 2048;
    const sc = maxSide / Math.max(W, D);
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * sc);
    cv.height = Math.round(D * sc);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = GROUND;
    ctx.fillRect(0, 0, cv.width, cv.height);
    const areas = this.data.areas.slice().sort((a, b) => AREA_STYLE[AREA_KINDS[a.k]][1] - AREA_STYLE[AREA_KINDS[b.k]][1]);
    for (const a of areas) {
      ctx.fillStyle = AREA_STYLE[AREA_KINDS[a.k]][0];
      ctx.beginPath();
      for (const r of a.r) {
        for (let i = 0; i < r.length; i += 2) {
          const px = (r[i] - x0) * sc, pz = (r[i + 1] - z0) * sc;
          if (i === 0) ctx.moveTo(px, pz); else ctx.lineTo(px, pz);
        }
        ctx.closePath();
      }
      ctx.fill('evenodd');
    }
    // mowing stripes on lawns (smaller grass areas, not the big parks)
    for (const a of this.data.areas) {
      const kind = AREA_KINDS[a.k];
      if (kind !== 'grass' && kind !== 'pitch') continue;
      const ring = ringOf(a.r[0]);
      const size = Math.abs(ringArea(ring));
      if (size < 150 || size > 20000) continue;
      const box = obb(ring);
      const [cx, cz] = centroidOf(ring);
      ctx.save();
      ctx.beginPath();
      for (const r of a.r) {
        for (let i = 0; i < r.length; i += 2) {
          const px = (r[i] - x0) * sc, pz = (r[i + 1] - z0) * sc;
          if (i === 0) ctx.moveTo(px, pz); else ctx.lineTo(px, pz);
        }
        ctx.closePath();
      }
      ctx.clip('evenodd');
      ctx.translate((cx - x0) * sc, (cz - z0) * sc);
      ctx.rotate(box.ang);
      const R2 = Math.hypot(box.L, box.W) * sc;
      const band = 2.6 * sc;
      for (let k = -Math.ceil(R2 / band); k * band < R2; k++) {
        ctx.fillStyle = k % 2 ? 'rgba(255, 255, 240, 0.07)' : 'rgba(0, 20, 0, 0.05)';
        ctx.fillRect(-R2, k * band, 2 * R2, band);
      }
      ctx.restore();
    }
    const shade = this.paintShade(x0, z0, W, D);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(shade, 0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over';
    const shadeTex = new THREE.CanvasTexture(shade);
    shadeTex.flipY = false;
    shadeTex.colorSpace = THREE.NoColorSpace;
    this.shadeUniforms.shadeMap.value = shadeTex;
    this.shadeUniforms.shadeBox.value.set(x0, z0, W, D);
    const tex = new THREE.CanvasTexture(cv);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    const mat = new THREE.MeshLambertMaterial({ map: tex });
    mat.onBeforeCompile = (shader) => terrainSurfaces(shader, this.quality === 'low');
    mat.customProgramCacheKey = () => `imperial-terrain-v2-${this.quality === 'low' ? 'low' : 'full'}`;
    const mesh = new THREE.Mesh(g, mat);
    mesh.renderOrder = -100;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  }

  /** A greyscale map of ambient shading on the ground: dark next to walls, under trees and along garden walls. */
  paintShade(x0, z0, W, D) {
    const sc = Math.min(1.25, 2048 / Math.max(W, D)); // pixels per metre
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * sc);
    cv.height = Math.round(D * sc);
    const g = cv.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, cv.width, cv.height);
    // draw each shape far off the canvas and let only its blurred shadow land in place
    const OFF = cv.width + 4000;
    g.shadowOffsetX = OFF;
    g.shadowOffsetY = 0;
    const path = (flat, close = true) => {
      for (let i = 0; i < flat.length; i += 2) {
        const px = (flat[i] - x0) * sc - OFF, pz = (flat[i + 1] - z0) * sc;
        if (i === 0) g.moveTo(px, pz); else g.lineTo(px, pz);
      }
      if (close) g.closePath();
    };
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
    g.shadowColor = 'rgba(0, 0, 0, 0.55)';
    g.shadowBlur = 3.2 * sc;
    for (const b of this.data.buildings) {
      if ((b.m || 0) > 2) continue; // raised parts don't touch the ground
      g.beginPath();
      path(b.r[0]);
      g.fill();
    }
    const L = this.data.landmarks || {};
    if (L.albertHall) {
      const a = L.albertHall;
      g.beginPath();
      g.ellipse((a.x - x0) * sc - OFF, (a.z - z0) * sc, a.rx * 0.86 * sc, a.rz * 0.86 * sc, a.a, 0, Math.PI * 2);
      g.fill();
    }
    for (const k of ['queensTower', 'albertMemorial']) {
      const q = L[k];
      if (!q) continue;
      const half = k === 'queensTower' ? 8 : 0.31 * (q.l || 69);
      g.save();
      g.translate((q.x - x0) * sc - OFF, (q.z - z0) * sc);
      g.rotate(q.a);
      g.fillRect(-half * sc, -half * sc, 2 * half * sc, 2 * half * sc);
      g.restore();
    }
    g.shadowColor = 'rgba(0, 0, 0, 0.32)';
    g.shadowBlur = 1.6 * sc;
    g.lineWidth = 0.6 * sc;
    for (const b of this.data.barriers) {
      if (b.k === 1) continue; // see-through railings cast little shade
      g.beginPath();
      path(b.p, false);
      g.stroke();
    }
    // tree shade: soft round pools under the crowns
    g.shadowColor = 'transparent';
    g.shadowOffsetX = 0;
    const T = this.data.trees;
    for (let i = 0; i < T.length; i += 4) {
      const x = (T[i] - x0) * sc, z = (T[i + 1] - z0) * sc, r = T[i + 3] * 1.05 * sc;
      if (x < -r || z < -r || x > cv.width + r || z > cv.height + r) continue;
      const grad = g.createRadialGradient(x, z, 0, x, z, r);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.26)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(x - r, z - r, 2 * r, 2 * r);
    }
    return cv;
  }

  // ---------------------------------------------------------------- buildings
  buildBuildings() {
    const chunks = new Map();
    for (const b of this.data.buildings) {
      // Keep map records and colliders. The atrium and gate need open geometry.
      const name = this.data.facades?.[b.fs]?.name;
      if (name === 'Huxley Building' && !b.m) continue; // Two cut-throughs in huxleyLink.js
      if (name === 'Skempton Building' || name === 'Faculty Building') continue;
      if (name === 'Imperial College Main Entrance' || (name === 'Beit Hall' && !b.m)) continue;
      const k = ckey(Math.floor(b.r[0][0] / 200), Math.floor(b.r[0][1] / 200));
      let bb = chunks.get(k);
      if (!bb) chunks.set(k, (bb = new BuildingBuilder(this.terrain ? (x, z) => this.heightAt(x, z) : null)));
      for (const volume of b.walkwayShell || [b]) {
        const start=bb.vertexCount;
        bb.addBuilding(volume, this.data.facades);
        if(volume.openings)trimWalls(bb,start,volume.openings);
      }
    }
    for (const bb of chunks.values()) this.addBuilt(bb);
  }

  addBuilt(bb, cast = true) {
    if (!bb.vertexCount) return null;
    const mesh = new THREE.Mesh(bb.geometry(), this.buildingMat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    return mesh;
  }

  buildBarriers() {
    const bb = new BuildingBuilder();
    const hedges = [];
    for (const b0 of this.data.barriers) {
      const st = BARRIER_STYLE[b0.k] || BARRIER_STYLE[0];
      const pts = ringOf(b0.p);
      for (let i = 0; i < pts.length - 1; i++) {
        const [px, pz] = pts[i];
        const [qx, qz] = pts[i + 1];
        const full = Math.hypot(qx - px, qz - pz);
        if (full < 0.2) continue;
        // short pieces so walls and railings step down slopes
        const pieces = this.terrain ? Math.max(1, Math.ceil(full / 4)) : 1;
        for (let k = 0; k < pieces; k++) {
          const ax = px + ((qx - px) * k) / pieces, az = pz + ((qz - pz) * k) / pieces;
          const cx = px + ((qx - px) * (k + 1)) / pieces, cz = pz + ((qz - pz) * (k + 1)) / pieces;
          const len = full / pieces;
          const nx = (-(cz - az) / len) * st.t * 0.5, nz = ((cx - ax) / len) * st.t * 0.5;
          let ring = [[ax + nx, az + nz], [cx + nx, cz + nz], [cx - nx, cz - nz], [ax - nx, az - nz]];
          if (ringArea(ring) < 0) ring = ring.reverse();
          const ha = this.heightAt(ax, az), hc = this.heightAt(cx, cz);
          const b = Math.min(ha, hc) - 0.1;
          if (b0.k === 2) {
            // a hedge: a dark leafy core, with leaf cards round it in pieces of about 2 m
            const t = st.t - 0.2, mx = -(cz - az) / len * t * 0.5, mz = (cx - ax) / len * t * 0.5;
            let core = [[ax + mx, az + mz], [cx + mx, cz + mz], [cx - mx, cz - mz], [ax - mx, az - mz]];
            if (ringArea(core) < 0) core = core.reverse();
            bb.addBuilding({ r: [core.flat()], b, h: st.h - 0.05 + Math.abs(ha - hc), c: '#3b5c2e', rc: '#40632f', w: 0 });
            const m = Math.max(1, Math.round(len / 2));
            for (let q = 0; q < m; q++) {
              const f = (q + 0.5) / m, hx = ax + (cx - ax) * f, hz = az + (cz - az) * f;
              hedges.push([hx, this.heightAt(hx, hz) - 0.05, hz, Math.atan2(-(cz - az), cx - ax), len / m + 0.25, st.h, st.t]);
            }
            continue;
          }
          bb.addBuilding({ r: [ring.flat()], b, h: st.h + 0.1 + Math.abs(ha - hc), c: st.c, rc: st.c, w: 0 });
        }
      }
    }
    const mesh = this.addBuilt(bb, false);
    if (mesh) mesh.castShadow = this.quality !== 'low';
    if (hedges.length) {
      const low = this.quality === 'low';
      const { shrubMat, leafDepth } = this.leafMaterials();
      const hm = new THREE.InstancedMesh(leafBoxGeometry(low ? 14 : 30, 0.55), shrubMat, hedges.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
      const Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), greens = ['#4f7a3a', '#55803e', '#4a7336', '#5a8443'];
      hedges.forEach(([x, y, z, a, l, h, t], i) => {
        hm.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(Y, a), sc.set(l, h, t)));
        hm.setColorAt(i, col.set(greens[Math.floor(hash(i, 7) * greens.length)]).multiplyScalar(1.25));
      });
      hm.customDepthMaterial = leafDepth;
      hm.castShadow = !low;
      hm.receiveShadow = true;
      hm.computeBoundingSphere();
      this.group.add(hm);
    }
  }

  /** The leaf texture and materials shared by tree crowns, hedges and shrubs (made once). */
  leafMaterials() {
    if (this._leaf) return this._leaf;
    const leaves = leafAtlas();
    const leafMat = new THREE.MeshLambertMaterial({ map: leaves, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    leafMat.onBeforeCompile = leafColourShader(leafVariation);
    leafMat.customProgramCacheKey = () => 'imperial-leaf-cards-v4';
    // hedges and shrubs are evergreen: the same leaves all year, with a little variation
    const shrubMat = new THREE.MeshLambertMaterial({ map: leaves, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    shrubMat.onBeforeCompile = leafColourShader({ value: new THREE.Vector3(0.07, 0.06, -0.03) });
    shrubMat.customProgramCacheKey = () => 'imperial-leaf-shrubs-v3';
    const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaves, alphaTest: 0.5, side: THREE.DoubleSide });
    leafDepth.onBeforeCompile = leafCardShader;
    leafDepth.customProgramCacheKey = () => 'imperial-leaf-cards-depth-v2';
    return (this._leaf = { leafMat, shrubMat, leafDepth });
  }

  /** Stop drawing the trees for which test(x, z) is true. */
  hideTrees(test) {
    const T = this.data.trees;
    this.hiddenTree ||= new Uint8Array(T.length / 4);
    let any = false;
    for (let i = 0; i < T.length / 4; i++) if (test(T[i * 4], T[i * 4 + 1])) { this.hiddenTree[i] = 1; any = true; }
    if (any) { const s = this.season; this.season = null; this.setSeason(s); }
  }

  /** Wind time and the sun (direction towards it, and its colour times intensity) for the leaves, every frame. */
  updateLeaves(dt, sun) {
    leafUniforms.uWindTime.value = (leafUniforms.uWindTime.value + dt) % 3600;
    leafUniforms.uSunDirW.value.subVectors(sun.position, sun.target.position).normalize();
    leafUniforms.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity);
  }

  /** Clipped hedges added by campus details: pieces [x, y, z, angle, length, height, thickness], leaf cards round a
   *  dark core like the mapped hedges (buildBarriers). */
  addHedgePieces(pieces) {
    if (!pieces.length) return;
    const low = this.quality === 'low';
    const { shrubMat, leafDepth } = this.leafMaterials();
    const core = [];
    const hm = new THREE.InstancedMesh(leafBoxGeometry(low ? 14 : 30, 0.55), shrubMat, pieces.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), greens = ['#4f7a3a', '#55803e', '#4a7336', '#5a8443'];
    pieces.forEach(([x, y, z, a, l, h, t], i) => {
      hm.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(Y, a), sc.set(l, h, t)));
      hm.setColorAt(i, col.set(greens[Math.floor(hash(i, 9) * greens.length)]).multiplyScalar(1.25));
      core.push(part(BOX, '#3b5c2e', { x, y: y + (h - 0.1) / 2, z, ry: a, sx: l, sy: h - 0.1, sz: Math.max(0.2, t - 0.2) }));
    });
    hm.customDepthMaterial = leafDepth;
    hm.castShadow = !low;
    hm.receiveShadow = true;
    hm.computeBoundingSphere();
    const cm = new THREE.Mesh(mergeParts(core), this.propMat);
    cm.receiveShadow = true;
    this.group.add(hm, cm);
  }

  /** Small leafy bushes (in planters and the like): `balls` holds [x, y, z, radius, colour] for each. */
  addShrubs(balls) {
    if (!balls.length) return null;
    const low = this.quality === 'low';
    const { shrubMat, leafDepth } = this.leafMaterials();
    const mesh = new THREE.InstancedMesh(leafCrownGeometry(2, low ? 14 : 28, 0.4), shrubMat, balls.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    balls.forEach(([x, y, z, r, hex], i) => {
      mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(Y, hash(i, 8) * 6.28), sc.set(r, r * 0.85, r)));
      mesh.setColorAt(i, col.set(hex).multiplyScalar(1.25));
    });
    mesh.customDepthMaterial = leafDepth;
    mesh.castShadow = !low;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    this.group.add(mesh);
    return mesh;
  }

  // ---------------------------------------------------------------- trees
  buildTrees(season) {
    const T = this.data.trees;
    const n = T.length / 4;
    this.treeBase = new Float32Array(n);
    // a tree on a deck grows from a planter on it, and is that much shorter than its height above the ground
    this.treeH = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = T[i * 4], z = T[i * 4 + 1], g = this.heightAt(x, z), s = this.surfaceAt(x, z);
      this.treeBase[i] = s > g + 0.5 ? s + 0.5 : g - 0.1;
      this.treeH[i] = Math.max(3, T[i * 4 + 2] - (s - g));
    }
    const low = this.quality === 'low';
    const trunkMat = planeMaterial(low);
    this.trunks = new THREE.InstancedMesh(planeTrunk(low), trunkMat, n);
    const distantTrunk = new THREE.CylinderGeometry(0.14, 0.235, 1, 5, 1, true);
    distantTrunk.translate(0, 0.5, 0);
    this.farTrunks = new THREE.InstancedMesh(distantTrunk, trunkMat, n);
    // spring to autumn: leaf cards in clumps
    const { leafMat, leafDepth } = this.leafMaterials();
    this.leafVariant = new Uint8Array(n);
    const leafCounts = new Array(LEAF_VARIANTS).fill(0);
    for (let i = 0; i < n; i++) leafCounts[(this.leafVariant[i] = Math.floor(hash(i, 5) * LEAF_VARIANTS))]++;
    this.leafCrowns = leafCounts.map((c, v) => {
      const mesh = new THREE.InstancedMesh(leafCrownGeometry(v, low ? 24 : 50, low ? 0.42 : 0.34), leafMat, Math.max(1, c));
      mesh.customDepthMaterial = leafDepth;
      mesh.setColorAt(0, new THREE.Color());
      return mesh;
    });
    // winter: the limbs, and the twigs drawn on crossed planes
    this.limbs = new THREE.InstancedMesh(limbGeometry(this.quality === 'low' ? 3 : 5), trunkMat, n);
    const atlas = bareAtlas();
    const bareMat = new THREE.MeshLambertMaterial({ map: atlas, alphaTest: 0.4, side: THREE.DoubleSide });
    const bareDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: 0.4, side: THREE.DoubleSide });
    this.bareVariant = new Uint8Array(n);
    const counts = new Array(BARE_VARIANTS).fill(0);
    for (let i = 0; i < n; i++) counts[(this.bareVariant[i] = Math.floor(hash(i, 4) * BARE_VARIANTS))]++;
    this.bareCrowns = counts.map((c, v) => {
      const mesh = new THREE.InstancedMesh(bareCrownGeometry(v), bareMat, Math.max(1, c));
      mesh.customDepthMaterial = bareDepth;
      return mesh;
    });
    for (const m of [this.trunks, this.farTrunks, this.limbs, ...this.leafCrowns, ...this.bareCrowns]) {
      m.castShadow = this.quality !== 'low';
      m.receiveShadow = true;
      this.skipFarShadow(m);
      this.group.add(m);
    }
    this.setSeason(season);
  }

  /** Keep these small details in the two nearest cascades only. */
  skipFarShadow(mesh) {
    this.localDetails.push(mesh);
  }

  setSeason(name) {
    const S = SEASONS[name] || SEASONS.summer;
    if (this.season === name) return;
    this.limbs.count = this.treeBase.length;
    this.trunks.count = this.treeBase.length;
    this.farTrunks.count = 0;
    this.season = name;
    leafVariation.value.fromArray(LEAF_VARIATION[name] || LEAF_VARIATION.summer);
    const T = this.data.trees;
    const n = T.length / 4;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const col = new THREE.Color();
    const Y = new THREE.Vector3(0, 1, 0);
    const bareN = new Array(BARE_VARIANTS).fill(0), leafN = new Array(LEAF_VARIANTS).fill(0);
    for (let i = 0; i < n; i++) {
      const x = T[i * 4], z = T[i * 4 + 1], h = this.treeH[i], cr = T[i * 4 + 3] * S.scale, y0 = this.treeBase[i];
      const r1 = hash(i, 1), r2 = hash(i, 2), r3 = hash(i, 3);
      q.setFromAxisAngle(Y, r1 * Math.PI * 2);
      const th = S.bare ? Math.max(1.6, h - cr * 1.75) : Math.max(1.5, h - cr * 1.2);
      this.trunks.setMatrixAt(i, m.compose(p.set(x, y0, z), q, s.set(1 + cr * 0.05, th, 1 + cr * 0.05)));
      const ls = S.bare ? cr : cr * 0.83; // under leaves the limbs stay inside the crown
      const fork = S.bare ? th : Math.max(1.5, th - cr * 0.22);
      this.limbs.setMatrixAt(i, m.compose(p.set(x, y0 + fork - 0.15, z), q, s.set(ls, ls, ls)));
      // the twigs: from just below the top of the trunk to the top of the tree, as wide as the drawing's proportions
      const bh = h - th + cr * 0.1 + 0.25, bw = (2 * bh) / BARE_H;
      const v = this.bareVariant[i];
      this.bareCrowns[v].setMatrixAt(bareN[v]++, m.compose(p.set(x, y0 + th - 0.25, z), q, s.set(bw, bh, bw)));
      const lv = this.leafVariant[i], li = leafN[lv]++;
      this.leafCrowns[lv].setMatrixAt(li, m.compose(p.set(x, y0 + h - cr * 0.95, z), q, s.set(cr, cr * 1.08, cr)));
      col.set(S.crowns[Math.floor(r2 * S.crowns.length)]).multiplyScalar(1.2 + 0.2 * r3); // the drawn leaves and their shading darken it again
      this.leafCrowns[lv].setColorAt(li, col);
      if (this.hiddenTree && this.hiddenTree[i]) {
        // a tree the LiDAR found inside a building that is now walked through: not drawn
        m.makeScale(0, 0, 0);
        this.trunks.setMatrixAt(i, m);
        this.limbs.setMatrixAt(i, m);
        this.bareCrowns[v].setMatrixAt(bareN[v] - 1, m);
        this.leafCrowns[lv].setMatrixAt(li, m);
      }
    }
    for (const mesh of [this.trunks, this.limbs, ...this.leafCrowns, ...this.bareCrowns]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    // Keep the full set across season changes. A compact visible subset is
    // uploaded on camera moves, without changing tree locations or crown sizes.
    this.branchTransforms = this.limbs.instanceMatrix.array.slice();
    this.trunkTransforms = this.trunks.instanceMatrix.array.slice();
    this.farTrunks.boundingSphere = this.trunks.boundingSphere.clone();
    this.detailAnchor = null;
    const bare = !!S.bare;
    for (const mesh of this.bareCrowns) mesh.visible = bare;
    for (const mesh of this.leafCrowns) mesh.visible = !bare;
  }

  // Keep the flared foot and trunk bend close to the viewer. Further away the silhouette
  // fits a simpler taper, and the small branches disappear behind leaves or become subpixel.
  updateTreeDetail({x,z}) {
    const prev = this.detailAnchor;
    if (prev && (x-prev.x)**2 + (z-prev.z)**2 < 100) return;
    this.detailAnchor = {x,z};
    const radius = (this.quality === 'low' ? 110 : 185) * (this.season === 'winter' ? 2 : 1);
    const trunkRadius = this.quality === 'low' ? 65 : 95;
    const src = this.branchTransforms;
    let count = 0, near = 0, far = 0;
    for (let i=0; i<src.length; i+=16) {
      const d2 = (src[i+12]-x)**2 + (src[i+14]-z)**2;
      if (d2 <= radius*radius) this.limbs.instanceMatrix.array.set(src.subarray(i,i+16),count++*16);
      if (this.trunkTransforms) {
        const matrix = this.trunkTransforms.subarray(i, i + 16);
        if (d2 <= trunkRadius * trunkRadius) this.trunks.instanceMatrix.array.set(matrix, near++ * 16);
        else this.farTrunks.instanceMatrix.array.set(matrix, far++ * 16);
      }
    }
    const upload = (mesh, n) => {
      mesh.count = n;
      const attr = mesh.instanceMatrix;
      attr.clearUpdateRanges();
      if (n) attr.addUpdateRange(0, n * 16);
      attr.needsUpdate = true;
    };
    upload(this.limbs, count);
    if (this.trunkTransforms) {
      upload(this.trunks, near);
      upload(this.farTrunks, far);
    }
  }

  // ---------------------------------------------------------------- furniture
  buildFurniture() {
    const F = this.data.furniture;
    const kinds = this.data.furnitureKinds;
    const entry = this.data.entrances?.find(e=>e.n==='Imperial College Main Entrance');
    const byKind = new Map();
    const qt = this.data.landmarks.queensTower;
    for (let i = 0; i < F.length; i += 4) {
      let kind = kinds[F[i]];
      // Lower, paired lanterns line the axial path inside Beit Quadrangle.
      if (kind === 'lamp' && F[i+1] > -89 && F[i+1] < -85 && F[i+2] > -212 && F[i+2] < -191) continue;
      // Correct the side of the steps for this one mapped lamp. Use the
      // same transformed point for its stem, luminous head and wet pavement.
      const mines = this.data.landmarks.rsmEntrance;
      if (kind==='lamp' && mines && Math.hypot(F[i+1]-77.9,F[i+2]+172.1)<.3) {
        const u=-4.86, v=10.93, c=Math.cos(mines.a), s=Math.sin(mines.a);
        if (!byKind.has('lampR')) byKind.set('lampR',[]);
        byKind.get('lampR').push([mines.x+c*u+s*v,mines.z-s*u+c*v,mines.a]);
        continue;
      }
      if (kind === 'lamp' && entry) {
        const dx=F[i+1]-entry.x, dz=F[i+2]-entry.z;
        const setback=dx*Math.sin(entry.a)+dz*Math.cos(entry.a);
        if (setback>7 && setback<20 && Math.abs(dz)<125) kind='lampM';
        if (Math.abs(setback)<.5 && Math.abs(dz)<38) continue; // inside the curtain wall
      }
      if (kind === 'lamp' && qt) {
        const dq = Math.hypot(F[i + 1] - qt.x, F[i + 2] - qt.z), x = F[i + 1];
        if (dq < 75) kind = 'lampH';
        else if (dq < 230 && !(x > 150 && x < 228)) kind = 'lampL'; // not on Exhibition Road, which has masts
      }
      // the stone lions by Queen's Tower are drawn with the tower (queenstower.js)
      if (kind === 'statue' && qt && Math.hypot(F[i + 1] - qt.x, F[i + 2] - qt.z) < 30) continue;
      if (!byKind.has(kind)) byKind.set(kind, []);
      byKind.get(kind).push([F[i + 1], F[i + 2], F[i + 3]]);
    }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
    const Y = new THREE.Vector3(0, 1, 0);
    const high = this.quality !== 'low';
    const lampAt = [];
    for (const [kind, list] of byKind) {
      const make = PROPS[kind];
      if (!make) continue;
      const mesh = new THREE.InstancedMesh(make(), this.propMat, list.length);
      list.forEach(([x, z, a], j) => mesh.setMatrixAt(j, m.compose(p.set(x, this.surfaceAt(x, z), z), q.setFromAxisAngle(Y, a), s)));
      mesh.castShadow = high && !kind.startsWith('lamp') && kind !== 'bikerack';
      this.skipFarShadow(mesh);
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      this.group.add(mesh);
      if (LAMP_HEADS[kind]) {
        const { off: o, geo } = LAMP_HEADS[kind];
        const heads = new THREE.InstancedMesh(geo, this.lampHeadMat, list.length);
        const off = new THREE.Vector3();
        list.forEach(([x, z, a], j) => {
          off.set(...o).applyAxisAngle(Y, a);
          const g0 = this.surfaceAt(x, z);
          heads.setMatrixAt(j, m.compose(p.set(x + off.x, g0 + off.y, z + off.z), q.setFromAxisAngle(Y, a), s));
          lampAt.push([x + off.x, g0 + off.y - 0.15, z + off.z]);
        });
        heads.computeBoundingSphere();
        this.group.add(heads);
      }
    }
    if (lampAt.length) {
      // at night: a soft glow round each lamp and a pool of light on the pavement under it
      const glowPos = new Float32Array(lampAt.flat());
      const pools = new THREE.InstancedMesh(LAMP_POOL_GEO, this.lampPoolMat, lampAt.length);
      lampAt.forEach(([px, , pz], j) => pools.setMatrixAt(j, m.compose(p.set(px, this.surfaceAt(px, pz) + 0.14, pz), q.identity(), _poolScale)));
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
      this.lampGlow = new THREE.Points(gg, this.lampGlowMat);
      this.lampHeads = glowPos; // for the glints on wet ground
      this.lampGlow.visible = false;
      pools.computeBoundingSphere();
      pools.visible = false;
      this.lampPools = pools;
      this.group.add(this.lampGlow, pools);
    }
  }

  // ---------------------------------------------------------------- chimney stacks on terraced houses
  buildChimneys() {
    const C = this.data.chimneys;
    if (!C || !C.length) return;
    const n = C.length / 5;
    const stackGeo = new THREE.BoxGeometry(1, 1, 1);
    stackGeo.translate(0, 0.5, 0);
    const potGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.55, 6);
    potGeo.translate(0, 0.27, 0);
    const stacks = new THREE.InstancedMesh(stackGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), n);
    const pots = new THREE.InstancedMesh(potGeo, new THREE.MeshLambertMaterial({ color: '#b0603e' }), n * 3);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const col = new THREE.Color();
    const BRICK = ['#9a5a45', '#a3624a', '#8e5240', '#c9b48e', '#e6dfd0'];
    let np = 0;
    for (let i = 0; i < n; i++) {
      const x = C[i * 5], z = C[i * 5 + 1], y = C[i * 5 + 2], a = C[i * 5 + 3], len = C[i * 5 + 4];
      const tall = 1.7 + hash(i, 7) * 0.6;
      q.setFromAxisAngle(Y, a);
      stacks.setMatrixAt(i, m.compose(p.set(x, y, z), q, s.set(0.75, tall, len)));
      stacks.setColorAt(i, col.set(BRICK[Math.floor(hash(i, 8) * BRICK.length)]));
      const k = len > 2 ? 3 : 2;
      for (let j = 0; j < k; j++) {
        const t = (j - (k - 1) / 2) * 0.55;
        pots.setMatrixAt(np++, m.compose(p.set(x + Math.sin(a) * t, y + tall, z + Math.cos(a) * t), q, s.set(1, 1, 1)));
      }
    }
    pots.count = np;
    for (const mesh of [stacks, pots]) {
      mesh.castShadow = this.quality !== 'low';
      this.skipFarShadow(mesh);
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      this.group.add(mesh);
    }
  }

  // ---------------------------------------------------------------- collisions and walkable platforms
  buildColliders() {
    this.col = new Colliders();
    const qt = this.data.landmarks.queensTower;
    for (const c of this.data.colliders) {
      const ring = ringOf(c.p);
      const b = c.b || 0;
      let top = c.h;
      const [cx, cz] = centroidOf(ring);
      if (qt && Math.hypot(cx - qt.x, cz - qt.z) < 4) top = 60; // you can stand on the tower's gallery
      if(c.openings)trimSolid(c,(outline,lo,hi)=>this.col.add(outline,lo,hi,{cx,cz}));
      else this.col.add(ring, b, b + top, { cx, cz });
    }
  }

  addCollider(ring, y0, y1) { return this.col.add(ring, y0, y1); }

  /** A straight passage through a building from a to b, hw wide each side of its line, for feet between y0 and y1. */
  addPassage([ax, az], [bx, bz], hw, y1, y0 = -Infinity) {
    const L = Math.hypot(bx - ax, bz - az);
    this.col.passages.push({ ax, az, ux: (bx - ax) / L, uz: (bz - az) / L, L, hw, y1, y0 });
  }

  removeColliderNear(x, z, maxDist) {
    let best = null;
    for (const p of this.col.polys) {
      if (!p.tag) continue;
      const d = Math.hypot(p.tag.cx - x, p.tag.cz - z);
      if (d < maxDist && (!best || d < best.d)) best = { d, p };
    }
    if (best) this.col.remove(best.p);
  }

  // Linear elevation of the walkable strip between the Faculty handrails.
  rampHeight(x,z) {
    const ramp=this.data.facultyRamp;
    if (!ramp) return null;
    const {top:[ax,az],foot:[bx,bz],width,y}=ramp;
    const dx=bx-ax, dz=bz-az;
    const t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);
    if (t<0 || t>1 || Math.hypot(x-ax-t*dx,z-az-t*dz)>width/2) return null;
    return y+t*(this.heightAt(bx,bz)+.035-y);
  }

  // Weather is centred on the camera, including while replaying a walk.
  sheltered({x,y,z}) {
    if(this.buildingRoom?.(x,z,y-1.72))return true;
    if (y>4 && y<6.8 && this.inFacultyLobby?.(x,z)) return true;
    if (y>4 && y<9.66 && this.inBessemer?.(x,z)) return true;
    if (this.eastsideShelter?.(x,y,z)) return true;
    if (this.beitPassageContains?.(x,y,z) || this.beitShelterContains?.(x,y,z)) return true;
    if (y<3.5 && (this.sherfieldEntranceContains?.(x,z) || this.libraryEntranceContains?.(x,z))) return true;
    if (y<9.37 && this.huxleyHeight?.(x,z,y-1.72)!=null) return true;
    if(y>=3.5&&y<8.95) {
      const floor=this.sherfieldHeight?.(x,z);
      if(floor!=null&&y<floor+3.146)return true;
    }
    if (y<3.87 && this.granthamHeight?.(x,z)!=null) return true;
    if (this.foyerHeight?.(x,z)!=null && y<10) return true;
    if (x>34.62 && x<50.28 && z>-31.3 && z< -21.35 && y<5.6) return true;
    const ramp=this.data.facultyRamp;
    if (ramp && y<6.8 && this.rampHeight(x,z)!=null) {
      const d=Math.hypot(x-ramp.top[0],z-ramp.top[1]);
      return d>21.75 && d<51.75;
    }
    return false;
  }

  /** The surface something placed at (x, z) stands on: the top of a raised deck there, otherwise the ground. */
  surfaceAt(x, z, feet) {
    const foyer = this.roomSurface?.(x,z,feet) ?? this.foyerHeight?.(x,z) ?? this.huxleyHeight?.(x,z,feet) ?? this.princesEastHeight?.(x,z) ?? this.sherfieldHeight?.(x,z) ?? this.granthamHeight?.(x,z) ?? this.bessemerHeight?.(x,z);
    if (foyer != null) return foyer;
    const g = this.heightAt(x, z);
    const ramp=this.rampHeight(x,z);
    if (ramp!==null) return Math.max(g,ramp);
    for (const d of this.decks) {
      for (const r of d.solid) if (pointInRing(x, z, r)) return Math.max(g, d.y);
      for (const r of d.bridge) if (pointInRing(x, z, r)) return Math.max(g, d.y);
    }
    return this.approachHeight?.(x,z,g)??g;
  }

  /** Decks are walkable on top (strips of platform, a metre deep); the solid parts block you at ground level. */
  buildDecks() {
    for (const d of this.decks) {
      for (const ring of [...d.solid, ...d.bridge]) {
        const zs = ring.map((p) => p[1]);
        for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z += 1) {
          const zc = z + 0.5, xs = [];
          for (let i = 0; i < ring.length; i++) {
            const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
            if ((az <= zc) !== (bz <= zc)) xs.push(ax + ((zc - az) / (bz - az)) * (bx - ax));
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            this.addPlatform({ x: (xs[k] + xs[k + 1]) / 2, z: zc, a: 0, hu: (xs[k + 1] - xs[k]) / 2, hv: 0.5, y: d.y });
          }
        }
      }
      for (const ring of d.solid) {
        const r = ringArea(ring) < 0 ? [...ring].reverse() : ring;
        const low = Math.min(...r.map(([x, z]) => this.heightAt(x, z))) - 2;
        this.addCollider(r, low, d.y - 0.02);
      }
    }
  }

  /** A walkable surface at height y (rotated by `a`): a square of `half`, or a rectangle of hu by hv, optionally with
   *  a hole of radius coreR. */
  addPlatform({ x, z, a = 0, half, hu = half, hv = half, y, minY = -Infinity, coreR = 0 }) {
    this.platforms.push({ x, z, c: Math.cos(a), s: Math.sin(a), hu, hv, y, minY, coreR });
  }

  // Where the original LiDAR terrain was cut out, walking, camera
  // obstruction and map landings all follow the same occupied level.
  basementFloor(x,z,y){
    return this.studyFloor?.(x,z,y) ?? this.blackettFloor?.(x,z,y) ?? this.huxleyHeight?.(x,z,y) ?? this.forumFloor?.(x,z,y);
  }

  groundAt(x, z, y) {
    const indoor=this.basementFloor(x,z,y);
    if(indoor!=null && indoor<=y+STEP_UP)return indoor;
    let g = this.heightAt(x, z);
    g=this.approachHeight?.(x,z,g)??g;
    const foyer = this.roomSurface?.(x,z,y) ?? this.foyerHeight?.(x,z) ?? this.princesEastHeight?.(x,z) ?? this.sherfieldHeight?.(x,z);
    if (foyer != null && foyer <= y + STEP_UP) g = Math.max(g,foyer);
    for (const p of this.platforms) {
      if (y < p.minY || p.y > y + STEP_UP) continue;
      const dx = x - p.x, dz = z - p.z;
      const u = dx * p.c + dz * p.s, v = -dx * p.s + dz * p.c;
      if (Math.abs(u) > p.hu || Math.abs(v) > p.hv) continue;
      if (p.coreR && dx * dx + dz * dz < p.coreR * p.coreR) continue;
      if (p.y > g) g = p.y;
    }
    return g;
  }

  collide(pos, r) { this.col.resolve(pos, r); }

  solidAt(x, z, y) {
    if (this.col.inside(x, z, y))return true;
    if(y>=this.heightAt(x,z)+.05)return false;
    const floor=this.basementFloor(x,z,y);
    return floor==null||y<floor+.05;
  }

  clampToBounds(pos) {
    const [x0, z0, x1, z1] = this.bounds;
    pos.x = Math.min(x1 - 8, Math.max(x0 + 8, pos.x));
    pos.z = Math.min(z1 - 8, Math.max(z0 + 8, pos.z));
  }

  /** Nearest spot at ground level that is not inside a building. */
  freeSpot(x, z) {
    const ok = (px, pz) => {
      const y = this.heightAt(px, pz) + 0.5;
      return !this.col.inside(px, pz, y) && !this.col.inside(px + 0.6, pz, y) && !this.col.inside(px - 0.6, pz, y)
        && !this.col.inside(px, pz + 0.6, y) && !this.col.inside(px, pz - 0.6, y);
    };
    if (ok(x, z)) return [x, z];
    for (let r = 2; r < 90; r += 2) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (ok(px, pz)) return [px, pz];
      }
    }
    return [x, z];
  }

  // ---------------------------------------------------------------- place names
  buildPlaces() {
    this.zones = this.data.zones.map((zn) => {
      const ring = ringOf(zn.r);
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      return { n: zn.n, campus: !!zn.campus, ring, x0, x1, z0, z1 };
    });
    const lawn = this.data.labels.find((l) => l.n === "Queen's Lawn");
    const qt = this.data.landmarks.queensTower || { x: 0, z: 0 };
    const sx = lawn ? lawn.x : qt.x + 25, sz = lawn ? lawn.z : qt.z + 25;
    const [fx, fz] = this.freeSpot(sx, sz);
    this.spawn = { x: fx, z: fz, faceX: qt.x, faceZ: qt.z };
  }

  zoneAt(x, z) {
    for (const zn of this.zones) {
      if (x >= zn.x0 && x <= zn.x1 && z >= zn.z0 && z <= zn.z1 && pointInRing(x, z, zn.ring)) {
        return zn.campus ? 'Imperial College London · South Kensington' : zn.n;
      }
    }
    return 'South Kensington';
  }

  placeAt(x, z, y=this.surfaceAt(x,z)) {
    const room=this.buildingRoom?.(x,z,y);
    if(room)return room;
    const eastside=this.princesEastPlace?.(x,z);
    if (eastside && Math.abs(y-this.princesEastHeight(x,z))<2.5) return eastside;
    const garden=this.data.princesSquare;
    if (garden && x>=216 && x<=321 && z>=-175 && z<=-42 && pointInRing(x,z,garden.ring)) return 'Prince’s Gardens';
    if (this.beitPassageContains?.(x,y,z)) return 'Beit Hall';
    if (y<3.5 && this.sherfieldEntranceContains?.(x,z)) return 'Sherfield Building';
    if (y<3.5 && this.libraryEntranceContains?.(x,z)) return 'Abdus Salam Library';
    const huxley=this.huxleyHeight?.(x,z,y);
    if (huxley!=null && Math.abs(y-huxley)<2.5) return this.huxleyRoom?.(x,z,y)??'Huxley Building';
    if (this.inBessemer?.(x,z) && y>3.95 && y<9.66) return 'Bessemer Building';
    const walkway=this.sherfieldHeight?.(x,z);
    if(this.granthamHeight?.(x,z)!=null && Math.abs(y-4.07)<1.12) return 'Grantham Institute';
    if (walkway!=null && Math.abs(y-walkway)<2.5) {
      return this.walkwayRoom?.(x,z) ?? (this.inSherfieldLobby?.(x,z) ? 'Sherfield Building' : 'Sherfield Walkway');
    }
    const foyer = this.foyerHeight?.(x,z);
    if (foyer != null && Math.abs(y-foyer)<2.5) return x<143 ? 'City & Guilds Building' : 'Imperial College Main Entrance';
    // A nearby building's centroid can be misleading on a raised walkway,
    // particularly beside the long City & Guilds footprint.
    const ramp=this.rampHeight(x,z);
    if (ramp!==null && y>=ramp-.4) return 'Dalby Court ramp';
    let nearest=7, door;
    for(const e of this.data.entrances || []) {
      const d=Math.hypot(e.x-x,e.z-z);
      if(d<nearest && Math.abs(y-this.surfaceAt(e.x,e.z))<3) {
        nearest=d;
        door=e.n;
      }
    }
    if(door) return door;
    for(const d of this.decks) {
      if (y<d.y-.4) continue;
      if(d.solid.some(r=>pointInRing(x,z,r)) || d.bridge.some(r=>pointInRing(x,z,r))) return d.n;
    }
    let best = null;
    for (const l of this.data.labels) {
      if(this.decks.some(d=>d.n===l.n)) continue;
      const d = Math.hypot(l.x - x, l.z - z) - Math.min(l.r, 90) * 0.6;
      if (d < 14 && (!best || d < best.d)) best = { d, n: l.n };
    }
    let road = null;
    for (const [ax, az, bx, bz, n, w] of this.roadNames.get(ckey(Math.floor(x / 32), Math.floor(z / 32))) || EMPTY) {
      const dx = bx - ax, dz = bz - az;
      const L2 = dx * dx + dz * dz || 1;
      let t = ((x - ax) * dx + (z - az) * dz) / L2;
      t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(x - (ax + t * dx), z - (az + t * dz)) - w / 2;
      if (d < 9 && (!road || d < road.d)) road = { d, n };
    }
    // Stand in the road looking at Skempton and the large RCS1 footprint
    // would otherwise win from the opposite side of the carriageway.
    const street = road ? this.data.names[road.n] : '';
    // Include the bays on the section with widened block paving.
    if (street==='Imperial College Road' && road.d<=(x>=-67 && x<135 ? 5.5 : 0)) return street;
    if (street==='Prince Consort Road' && road.d<=4.8) return street;
    if (street==="Queen's Gate" && road.d<=4.8 && z>=-146 && z<=63.5) return street;
    if (street==='Exhibition Road' && road.d<=0) return street;
    return best?.n || street;
  }

  setNight(n) {
    buildingUniforms.uNight.value = n;
    this.lampHeadMat.emissiveIntensity = n * 2.2;
    this.lampGlowMat.opacity = n * 0.85;
    this.lampPoolMat.opacity = n * 0.6;
    if (this.lampGlow) this.lampGlow.visible = this.lampPools.visible = n > 0.02;
    wetUniforms.uLampOn.value = n;
    for (const f of this.nightHooks) f(n);
  }

  /** The street lamps nearest the camera, for their glints on wet ground (a few times a second, at night). */
  updateLamps(cam, dt) {
    if ((this._lampTimer = (this._lampTimer || 0) - dt) > 0) return;
    this._lampTimer = 0.25;
    const P = this.lampHeads, out = wetUniforms.uLamps.value;
    if (!P || wetUniforms.uLampOn.value < 0.01 || wetUniforms.uWet.value < 0.05) return;
    const best = []; // [distance², index], kept sorted, at most out.length long
    for (let i = 0; i < P.length; i += 3) {
      const dx = P[i] - cam.x, dz = P[i + 2] - cam.z, d = dx * dx + dz * dz;
      if (best.length === out.length && d >= best[best.length - 1][0]) continue;
      let k = best.length;
      while (k > 0 && best[k - 1][0] > d) k--;
      best.splice(k, 0, [d, i]);
      if (best.length > out.length) best.pop();
    }
    out.forEach((v, j) => (best[j] ? v.set(P[best[j][1]], P[best[j][1] + 1], P[best[j][1] + 2]) : v.set(0, -1e4, 0)));
  }

  /** Things that move on their own (flashing Belisha beacons). */
  animate(t, night) {
    if (this.streets) this.streets.animate(t, night);
  }

  /** How wet the ground is, 0 (dry) to 1 (soaked). */
  setWet(w) { wetUniforms.uWet.value = w; }

  /** Windows reflect the sky: copy its colours and the sun from the sky shader. */
  setSky(U) {
    const B = buildingUniforms;
    B.uSkyTop.value.copy(U.top.value);
    B.uSkyHorizon.value.copy(U.horizon.value);
    B.uSunDir.value.copy(U.sunDir.value).normalize();
    B.uSunCol.value.copy(U.sunCol.value);
    B.uSunAmt.value = U.sunAmt.value;
  }
}
