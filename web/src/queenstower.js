// Queen's Tower (Thomas Collcutt, 1887-93; 87.5 m), the last part of the Imperial Institute, with the terraces and steps
// round its base. Drawn from photographs on Wikimedia Commons: a base of Portland stone with red brick panels and a
// wooden door on the north side (seven steps up from a terrace, three more down to Dangoor Plaza between two stone
// lions); a stone shaft with projecting corner piers, panel strips and thin red brick bands; a bracketed cornice and
// balustrade; a belfry of paired arches between octagonal corner turrets striped in stone and brick; the walkable
// gallery; four small domed cupolas and a drum with a large arch on each side; a ribbed copper dome and an open
// lantern with a gilded finial. Stone and brick get their joints from a shader, in the model's own frame.
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL, ringArea } from './geom.js';

const STONE = '#e4ddcf';
const STONE_LIGHT = '#ede8dd';
const STONE_DARK = '#cfc6b4';
const PAVING = '#d2ccc0';
const BRICK = '#a9543c';
const COPPER = '#7cb39d';
const COPPER_DARK = '#5f9481';
const GOLD = '#c9a54a';
const DARK = '#29292e';
const WOOD = '#5b3a22';
const IRON = '#26272b';
const LION = '#d8d5cd';

const HEMI = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const SPHERE = new THREE.SphereGeometry(1, 12, 8);
// the round head of an arch: a half disc facing +z (after the face's rotation, outwards)
const ARCH_HEAD = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
const ARCH_MOULD = new THREE.TorusGeometry(1, 0.08, 4, 14, Math.PI);

// ---------------------------------------------------------------- joints drawn by the shader
const JOINTS = /* glsl */ `
varying vec3 vLp;
varying vec3 vLn;
float jointLine(float d, float w, float px) { return 1.0 - smoothstep(w, w + px * 1.5, d); }
`;

/** A vertex-coloured material that draws brick courses (or, with brick false, stone blocks) in model space. */
export function masonryMaterial(brick, key) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = stoneShader(brick);
  m.customProgramCacheKey = () => key;
  return m;
}

function stoneShader(brick) {
  return (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying vec3 vLn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLp = transformed;\n  vLn = objectNormal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${JOINTS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 n = normalize(vLn);
    bool level = abs(n.y) > 0.7;
    // along the surface (a) and up it (b); on flat tops, slabs on the x/z grid
    float a = level ? vLp.x : (abs(n.x) > abs(n.z) ? vLp.z : vLp.x);
    float b = level ? vLp.z : vLp.y;
    float ch = ${brick ? '0.075' : '0.62'}, cw = ${brick ? '0.225' : '1.24'};
    if (level) { ch = 0.9; cw = 0.6; }
    float row = floor(b / ch);
    float aa = a + mod(row, 2.0) * cw * 0.5;
    float col = floor(aa / cw);
    float jb = abs(fract(b / ch + 0.5) - 0.5) * ch;
    float ja = abs(fract(aa / cw + 0.5) - 0.5) * cw;
    float px = max(length(fwidth(vLp)), 1e-4);
    float w = ${brick ? '0.006' : '0.006'};
    float line = max(jointLine(jb, w, px), jointLine(ja, w, px));
    float vis = 1.0 - smoothstep(w * 1.5, w * 8.0, px);
    float h = fract(sin(dot(vec2(row, col), vec2(12.9898, 78.233))) * 43758.5453);
    ${brick
      ? 'diffuseColor.rgb *= 0.86 + 0.22 * h;\n    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.5, 0.43), line * vis * 0.85);'
      : 'diffuseColor.rgb *= 0.95 + 0.07 * h;\n    diffuseColor.rgb *= 1.0 - 0.3 * line * vis;'}
    // a little soot under the ledges and low down, as Portland stone weathers
    diffuseColor.rgb *= 0.9 + 0.1 * smoothstep(-1.0, 6.0, vLp.y);
  }`);
  };
}

/** Queen's Tower and its terraces. Returns a group in world space; adds walkable steps, the gallery and colliders. */
export function buildQueensTower(L, world) {
  // turn the model so its local -z faces north (the side with the door), whatever corner OpenStreetMap started on
  let th = -L.a;
  th -= Math.round(th / (Math.PI / 2)) * (Math.PI / 2);
  const ct = Math.cos(th), st = Math.sin(th);
  const W = (lx, lz) => [L.x + lx * ct + lz * st, L.z - lx * st + lz * ct];
  const hAt = (lx, lz) => world.heightAt(...W(lx, lz));

  // levels: the plaza to the north, a terrace three steps up, the door seven steps above that; the lawn on the others
  const PS = 8.2; // half the base's width
  const ring = [[-8, -8], [8, -8], [8, 8], [-8, 8]].map(([u, v]) => W(u, v));
  const g0 = world.groundUnder(ringArea(ring) < 0 ? ring.reverse() : ring).min; // the tower's heights count from here
  const P = hAt(0, -21), T = P + 0.45, D = T + 1.05;
  const lawn = { s: hAt(0, PS + 5), e: hAt(PS + 5, 0), w: hAt(-PS - 5, 0) };
  const low = Math.min(P, lawn.s, lawn.e, lawn.w, g0) - 0.5;
  const H = (h) => g0 + h; // a height on the tower, from its foot

  const stone = [], brick = [], plain = [], glow = [];
  const box = (arr, hex, x, y, z, sx, sy, sz, ry = 0) => arr.push(part(BOX, hex, { x, y, z, sx, sy, sz, ry }));
  // on face k (0 south, 1 east, 2 north, 3 west) of a square of half-size hs: u along it, d out from it
  const face = (k, hs, u, d) => {
    const f = (k * Math.PI) / 2, s = Math.sin(f), c = Math.cos(f);
    return { x: s * (hs + d) + c * u, z: c * (hs + d) - s * u, ry: f };
  };
  const fbox = (arr, hex, k, hs, u, y, d, w, h, t) => arr.push(part(BOX, hex, { ...face(k, hs, u, d), y, sx: w, sy: h, sz: t }));
  const ring4 = (arr, hex, half, y0, y1) => box(arr, hex, 0, (y0 + y1) / 2, 0, half * 2, y1 - y0, half * 2);
  /** A dark arched opening (y0 to the crown at y1) with a stone moulding round its head. */
  const arch = (k, hs, u, y0, y1, w, mould = true) => {
    const r = w / 2, ys = y1 - r;
    fbox(plain, DARK, k, hs, u, (y0 + ys) / 2, 0.01, w, ys - y0, 0.04);
    plain.push(part(ARCH_HEAD, DARK, { ...face(k, hs, u, 0.01), y: ys, sx: r, sy: r, sz: 0.04 }));
    if (mould) {
      stone.push(part(ARCH_MOULD, STONE_LIGHT, { ...face(k, hs, u, 0.05), y: ys, sx: r + 0.08, sy: r + 0.08, sz: 1 }));
      for (const sd of [-1, 1]) fbox(stone, STONE_LIGHT, k, hs, u + sd * (r + 0.08), (y0 + ys) / 2, 0.05, 0.16, ys - y0, 0.1);
    }
  };
  // Each reveal has its own glass, transom, round head and projecting sill.
  const windowArch = (k, hs, u, foot, crown, w) => {
    arch(k, hs, u, foot, crown, w);
    const r = w/2, spring = crown-r, h = spring-foot;
    const trim = '#857e72', pane = '#475160';
    plain.push(part(ARCH_HEAD, pane, { ...face(k, hs, u, .044), y:spring, sx:r*.96, sy:r*.96, sz:.02 }));
    fbox(plain, pane, k, hs, u, foot+h/2, .044, w-.08, h, .02);
    for (const dx of [-.25,0,.25]) {
      const height = h + Math.sqrt(r*r - (w*dx)**2);
      fbox(plain, trim, k, hs, u+w*dx, foot+height/2, .068, dx ? .034 : .078, height, .036);
    }
    for (let j=1;j<=5;j++) fbox(plain, trim, k, hs, u, foot+j*h/5, .075, w, j===5 ? .1 : .038, .041);
    fbox(stone, STONE_LIGHT, k, hs, u, foot-.1, .1, w+.52, .19, .38);
    fbox(stone, STONE_DARK, k, hs, u, foot-.25, .06, w+.31, .1, .24);
    fbox(stone, STONE_LIGHT, k, hs, u, crown+.07, .14, .26, .32, .29);
  };
  /** A balustrade along face k: plinth, balusters and a coping rail, with a die every few metres. */
  const balustrade = (k, hs, u0, u1, y0, h, d = 0) => {
    const len = u1 - u0, um = (u0 + u1) / 2;
    fbox(stone, STONE_LIGHT, k, hs, um, y0 + 0.08, d, len, 0.16, 0.34);
    fbox(stone, STONE_LIGHT, k, hs, um, y0 + h - 0.07, d, len + 0.1, 0.14, 0.4);
    const n = Math.max(2, Math.round(len / 0.3));
    for (let i = 0; i <= n; i++) {
      const u = u0 + (len * i) / n;
      if (i % 10 === 0) fbox(stone, STONE_LIGHT, k, hs, u, y0 + h / 2, d, 0.3, h, 0.32);
      else stone.push(part(CYL(0.055, 0.085, h - 0.3, 6), STONE_LIGHT, { ...face(k, hs, u, d), y: y0 + h / 2 }));
    }
  };
  /** Brackets under a cornice, all round a square. */
  const corbels = (hs, y, h, out, step = 0.55) => {
    for (let k = 0; k < 4; k++) {
      const n = Math.round((hs * 2) / step);
      for (let i = 0; i <= n; i++) fbox(stone, STONE_LIGHT, k, hs, -hs + (hs * 2 * i) / n, y, out / 2, 0.24, h, out);
    }
  };

  // ------------------------------------------------ terraces and steps
  const NL = PS + 1.3;            // the north landing reaches out this far from the centre
  const TW = PS + 3.0;            // the terrace's half width
  // the stepped plinth on the lawn sides and the landing in front of the door
  stone.push(part(BOX, PAVING, { x: 0, y: (low + D) / 2, z: (PS + 1.6 - NL) / 2, sx: (PS + 1.6) * 2, sy: D - low, sz: PS + 1.6 + NL }));
  const sideSteps = [];
  for (const [k, lv] of [[0, lawn.s], [1, lawn.e], [3, lawn.w]]) {
    const n = Math.max(1, Math.round((D - lv) / 0.16)), rise = (D - lv) / n;
    for (let i = 1; i <= n; i++) {
      const top = D - i * rise, out = 1.6 + i * 0.34;
      // the south flight runs the full width; the side flights run from the south corner to the landing's north
      // edge (on the east face +u points north, on the west face south)
      const len = k === 0 ? (PS + out) * 2 : PS + out + NL;
      const um = k === 0 ? 0 : (k === 1 ? 1 : -1) * (NL - PS - out) / 2;
      fbox(stone, PAVING, k, PS, um, (low + top) / 2, out - 0.17, len, top - low, 0.34);
      sideSteps.push({ k, um, d: out - 0.17, len, top });
    }
  }
  // seven steps from the terrace up to the landing
  const north = [];
  for (let i = 1; i <= 7; i++) {
    const top = D - i * 0.15, z = -(NL + (i - 0.5) * 0.3);
    box(stone, PAVING, 0, (low + top) / 2, z, (PS + 1.6) * 2, top - low, 0.3);
    north.push({ z, top, hu: PS + 1.6, hv: 0.15 });
  }
  const T0 = NL + 2.1, T1 = T0 + 6.0; // the terrace runs from here to here (north of the centre)
  box(stone, PAVING, 0, (low + T) / 2, -(T0 + T1) / 2, TW * 2, T - low, T1 - T0);
  north.push({ z: -(T0 + T1) / 2, top: T, hu: TW, hv: (T1 - T0) / 2 });
  for (const sd of [-1, 1]) box(stone, STONE_DARK, sd * (TW - 0.15), T + 0.2, -(T0 + T1) / 2, 0.3, 0.4, T1 - T0); // low walls at its ends
  // three steps down to the plaza, broken by the lions' plinths
  for (let i = 1; i <= 3; i++) {
    const top = T - i * 0.15, z = -(T1 + (i - 0.5) * 0.3);
    box(stone, PAVING, 0, (low + top) / 2, z, TW * 2, top - low, 0.3);
    north.push({ z, top, hu: TW, hv: 0.15 });
  }
  // the lions on their plinths, either side of the middle of the flight, heads turned outwards
  for (const sd of [-1, 1]) {
    const lx = sd * 2.9, lz = -(T1 + 0.2), top = T + 0.02;
    box(stone, STONE, lx, (P - 0.2 + top) / 2, lz, 1.45, top - P + 0.2, 2.5);
    box(stone, STONE_LIGHT, lx, top + 0.04, lz, 1.5, 0.08, 2.58);
    lion(plain, lx, top + 0.08, lz, sd);
  }

  // ------------------------------------------------ the base: what is left of the Imperial Institute's centre
  const R = H(11.4); // its roof terrace, at the foot of the shaft
  ring4(stone, STONE, PS, low, R - 0.8);
  ring4(stone, STONE_DARK, PS + 0.15, D - 0.05, D + 0.27); // plinth course
  for (let k = 0; k < 4; k++) {
    for (const sd of [-1, 1]) {
      fbox(stone, STONE_LIGHT, k, PS, sd * (PS - 0.8), (D + 0.27 + R - 0.8) / 2, 0.05, 1.6, R - 0.8 - D - 0.27, 0.3); // corner piers
      fbox(stone, STONE_LIGHT, k, PS, sd * 2.4, (D + 0.27 + R - 0.8) / 2, 0.04, 0.9, R - 0.8 - D - 0.27, 0.24);      // bay pilasters
      // The brick panels beside the door end below the lanterns.
      const u = sd*4.65;
      fbox(brick, BRICK, k, PS, u, D+1.06, .014, 3.67, 1.61, .11);
      fbox(stone, STONE_LIGHT, k, PS, u, D+1.91, .08, 3.77, .13, .23);
      for (const [y,w,h,d] of [[.21,1.15,.28,.39],[.42,1.03,.15,.34],[1.97,1.04,.15,.34],[3.5,1.13,.22,.41]]) {
        fbox(stone, STONE_LIGHT, k, PS, sd*2.4, D+y, .07, w,h,d);
      }
      windowArch(k, PS+.05, u, D+4.39, R-1.27, 1.7);
      // Stop the brick courses at the reveals.
      for (const [offset,width] of [[-.02,1.4],[3.47,.5],[6.05,.72],[7.39,1.54]]) {
        if (offset < 0 && k!==2) continue;
        const x = offset < 0 ? sd*.85 : sd*offset;
        fbox(brick, BRICK, k, PS, x, D+6.32, .078, offset<0 ? 1.71 : width, .24, .17);
      }
    }
    fbox(stone, STONE_LIGHT, k, PS, 0, D+3.75, .08, PS*2+.2, .3, .3);
    fbox(stone, STONE_LIGHT, k, PS, 0, R-.62, .1, PS*2+.3, .36, .3);
    if (k !== 2) {
      fbox(brick, BRICK, k, PS, 0, D+1.06, .014, 3.6, 1.61, .11);
      fbox(stone, STONE_LIGHT, k, PS, 0, D+1.91, .08, 3.77, .13, .23);
      windowArch(k, PS+.05, 0, D+4.39, R-1.27, 2.3);
    }
  }
  corbels(PS + 0.1, R - 0.35, 0.22, 0.4, 0.5);
  ring4(stone, STONE_LIGHT, PS + 0.55, R - 0.22, R);                                // cornice
  for (let k = 0; k < 4; k++) balustrade(k, PS + 0.3, -PS - 0.2, PS + 0.2, R, 1.0);
  // the door on the north side: a wooden double door in a stone frame, iron lanterns either side
  fbox(plain, WOOD, 2, PS, 0, D + 1.6, 0.03, 2.2, 3.2, 0.06);
  fbox(plain, '#3b2616', 2, PS, 0, D + 1.6, 0.07, 0.05, 3.2, 0.02);
  for (const sd of [-1, 1]) {
    for (const [y,h] of [[.69,.65],[1.78,1.13],[2.8,.52]]) {
      fbox(plain, '#41271a', 2, PS, sd*.55,D+y,.07,.83,h,.035);
      fbox(plain, '#79482b', 2, PS, sd*.55,D+y,.099,.71,h-.115,.055);
      fbox(plain, '#613a24', 2, PS, sd*.55,D+y,.134,.62,h-.2,.03);
    }
    fbox(plain, '#8c7046', 2, PS, sd*.109,D+1.08,.122,.095,.31,.056);
    plain.push(part(SPHERE, '#c0985c', {...face(2,PS,sd*.109,.195), y:D+1.14, sx:.05,sy:.05,sz:.067}));
    fbox(stone, STONE_DARK, 2, PS, sd*1.16,D+1.66,.17,.09,3.33,.23);
    fbox(stone, STONE_LIGHT, 2, PS, sd*1.36,D+.21,.19,.53,.42,.39);
    fbox(stone, STONE_LIGHT, 2, PS, sd*1.36,D+3.14,.18,.55,.18,.41);
  }
  for (const sd of [-1, 1]) fbox(stone, STONE_LIGHT, 2, PS, sd * 1.32, D + 1.7, 0.1, 0.44, 3.4, 0.2);
  fbox(stone, STONE_LIGHT, 2, PS, 0, D + 3.45, 0.12, 3.1, 0.5, 0.24);
  for (const sd of [-1, 1]) {
    fbox(plain, IRON, 2, PS, sd * 2.38, D + 2.61, 0.4, 0.36, 0.55, 0.36);
    fbox(glow, '#fff1c8', 2, PS, sd * 2.38, D + 2.61, 0.4, 0.26, 0.4, 0.38);
    fbox(plain, IRON, 2, PS, sd * 2.38, D + 3.0, 0.25, 0.08, 0.08, 0.4);
  }

  // ------------------------------------------------ the shaft
  const SH = 6.2, S0 = R, S1 = H(53);
  ring4(stone, STONE, SH, S0 - 0.2, S1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(stone, STONE_LIGHT, sx * (SH - 0.5), (S0 + S1) / 2, sz * (SH - 0.5), 1.6, S1 - S0, 1.6);
  for (let k = 0; k < 4; k++) {
    for (const u of [-1.75, 1.75]) fbox(stone, STONE_LIGHT, k, SH, u, (S0 + 5.6 + S1) / 2, 0.03, 0.36, S1 - S0 - 5.6, 0.1); // panel strips
    windowArch(k, SH, 0, S0 + 0.3, S0 + 5.2, 2.6);                                                                            // arch at its foot
    for (const y of [H(33.5), H(43.5)]) {                                                                             // small windows
      arch(k, SH, 0, y, y + 2.1, 0.8);
      fbox(stone, STONE_LIGHT, k, SH, 0, y - 0.12, 0.08, 1.3, 0.14, 0.2);
      fbox(stone, STONE_LIGHT, k, SH, 0, y + 2.45, 0.1, 1.4, 0.18, 0.24);
    }
  }
  for (const y of [S0 + 5.7, H(21), H(30.5), H(40), H(48), H(50.6)]) ring4(brick, BRICK, SH + 0.32, y, y + 0.26); // red bands
  // ------------------------------------------------ cornice, belfry and gallery
  corbels(SH + 0.3, H(53.3), 0.7, 0.6);
  ring4(stone, STONE_LIGHT, SH + 0.95, H(53.65), H(54.15));
  for (let k = 0; k < 4; k++) balustrade(k, SH + 0.7, -SH - 0.5, SH + 0.5, H(54.15), 0.9);
  const B = 5.6; // the belfry's half width, between the turrets
  ring4(stone, STONE, B, H(54.1), H(64.6));
  for (let k = 0; k < 4; k++) {
    for (const u of [-1.55, 1.55]) arch(k, B, u, H(56.0), H(62.4), 1.7);
    stone.push(part(CYL(0.17, 0.2, 4.6, 8), STONE_LIGHT, { ...face(k, B, 0, 0.1), y: H(58.3) }));
    for (const y of [H(55.0), H(63.3)]) fbox(brick, BRICK, k, B, 0, y, 0.02, B * 2 - 2.2, 0.24, 0.08);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * B, z = sz * B;
    stone.push(part(CYL(1.35, 1.35, H(70.2) - H(53), 8), STONE, { x, z, y: (H(53) + H(70.2)) / 2 }));
    for (let y = H(55.4); y < H(69.6); y += 0.95) brick.push(part(CYL(1.37, 1.37, 0.24, 8), BRICK, { x, z, y }));
    // a small domed cupola on columns on top of each turret
    stone.push(part(CYL(1.5, 1.45, 0.3, 8), STONE_LIGHT, { x, z, y: H(70.35) }));
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      stone.push(part(CYL(0.1, 0.12, 1.9, 6), STONE_LIGHT, { x: x + Math.cos(a) * 0.95, z: z + Math.sin(a) * 0.95, y: H(71.45) }));
    }
    plain.push(part(CYL(0.75, 0.75, 1.9, 8), DARK, { x, z, y: H(71.45) }));
    stone.push(part(CYL(1.2, 1.2, 0.25, 8), STONE_LIGHT, { x, z, y: H(72.5) }));
    stone.push(part(HEMI, STONE_LIGHT, { x, z, y: H(72.6), sx: 1.1, sy: 1.1, sz: 1.1 }));
    stone.push(part(SPHERE, STONE_LIGHT, { x, z, y: H(73.9), sx: 0.22, sy: 0.22, sz: 0.22 }));
    stone.push(part(CYL(0.03, 0.07, 0.8, 5), STONE_LIGHT, { x, z, y: H(74.4) }));
  }
  corbels(B, H(64.85), 0.55, 0.9);
  ring4(stone, STONE_LIGHT, SH + 0.95, H(65.3), H(65.9));                         // the gallery's floor
  for (let k = 0; k < 4; k++) {
    for (const [u0, u1] of [[-SH + 0.6, SH - 0.6]]) balustrade(k, SH + 0.7, u0, u1, H(65.9), 1.05);
  }
  // the drum: a large arch on each side under a band with the inscription, then the dome
  const DR = 4.6;
  ring4(stone, STONE, DR, H(64.6), H(72.4));
  for (let k = 0; k < 4; k++) {
    arch(k, DR, 0, H(66.3), H(70.7), 2.5);
    fbox(stone, STONE_LIGHT, k, DR, 0, H(71.0), 0.2, 3.6, 0.22, 0.5);             // hood over the arch
    fbox(plain, '#bdb3a0', k, DR, 0, H(71.6), 0.02, DR * 2 - 1.0, 0.5, 0.04);     // inscription band
    for (const sd of [-1, 1]) fbox(brick, BRICK, k, DR, sd * 3.2, H(68.5), 0.01, 0.7, 0.22, 0.06);
  }
  stone.push(part(CYL(4.95, 5.05, 0.5, 24), STONE_LIGHT, { y: H(72.65) }));
  plain.push(part(HEMI, COPPER, { y: H(72.9), sx: 4.75, sy: 7.0, sz: 4.75 }));
  // ribs over the dome
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
    for (let t = 0; t < 6; t++) {
      const p0 = ribPoint(a, t / 6), p1 = ribPoint(a, (t + 1) / 6);
      plain.push(segment(COPPER_DARK, p0, p1, 0.11, H(72.9)));
    }
  }
  // the lantern: copper columns round a dark core, a small dome and the gilded finial
  plain.push(part(CYL(1.7, 1.8, 0.45, 16), COPPER_DARK, { y: H(79.95) }));
  plain.push(part(CYL(1.05, 1.05, 2.6, 12), DARK, { y: H(81.45) }));
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2;
    plain.push(part(CYL(0.09, 0.1, 2.6, 6), COPPER, { x: Math.cos(a) * 1.4, z: Math.sin(a) * 1.4, y: H(81.45) }));
  }
  plain.push(part(CYL(1.75, 1.65, 0.4, 16), COPPER_DARK, { y: H(82.95) }));
  plain.push(part(HEMI, COPPER, { y: H(83.15), sx: 1.5, sy: 1.8, sz: 1.5 }));
  plain.push(part(SPHERE, GOLD, { y: H(85.3), sx: 0.28, sy: 0.28, sz: 0.28 }));
  plain.push(part(CYL(0.05, 0.14, 2.3, 6), GOLD, { y: H(86.35) }));

  // ------------------------------------------------ planted pots by the door
  const shrubs = [];
  for (const sd of [-1, 1]) {
    const px = sd * 4.6, pz = -(PS + 0.65);
    stone.push(part(CYL(0.42, 0.32, 0.75, 14), '#ebe8e1', { x: px, z: pz, y: D + 0.375 }));
    plain.push(part(CYL(0.035, 0.05, 1.1, 5), '#5b4836', { x: px, z: pz, y: D + 1.3 }));
    const [wx, wz] = W(px, pz);
    shrubs.push([wx, D + 2.05, wz, 0.45, '#4f7a3a']);
  }
  world.addShrubs(shrubs);

  // ------------------------------------------------ meshes
  const group = new THREE.Group();
  group.position.set(L.x, 0, L.z);
  group.rotation.y = th;
  const stoneMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  stoneMat.onBeforeCompile = stoneShader(false);
  stoneMat.customProgramCacheKey = () => 'queens-tower-stone-v1';
  const brickMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  brickMat.onBeforeCompile = stoneShader(true);
  brickMat.customProgramCacheKey = () => 'queens-tower-brick-v1';
  const glowMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffd08a', emissiveIntensity: 0 });
  world.nightHooks.push((n) => { glowMat.emissiveIntensity = n * 1.6; });
  for (const [arr, mat] of [[stone, stoneMat], [brick, brickMat], [plain, new THREE.MeshLambertMaterial({ vertexColors: true })], [glow, glowMat]]) {
    if (!arr.length) continue;
    const m = new THREE.Mesh(mergeParts(arr), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // ------------------------------------------------ walking: steps, terrace, landing, the gallery; the drum and turrets
  const plat = (lx, lz, hu, hv, y, extra = {}) => { const [x, z] = W(lx, lz); world.addPlatform({ x, z, a: -th, hu, hv, y, ...extra }); };
  plat(0, (PS + 1.6 - NL) / 2, PS + 1.6, (PS + 1.6 + NL) / 2, D);
  for (const s of north) plat(0, s.z, s.hu, s.hv, s.top);
  for (const s of sideSteps) {
    const f = face(s.k, PS, s.um, s.d);
    const along = s.k === 0 ? [s.len / 2, 0.17] : [0.17, s.len / 2];
    plat(f.x, f.z, along[0], along[1], s.top);
  }
  for (const sd of [-1, 1]) plat(sd * 2.9, -(T1 + 0.2), 0.72, 1.25, T + 0.1); // the lions' plinths
  plat(0, 0, SH + 0.9, SH + 0.9, H(65.9), { minY: H(58) });
  const sq = (hs) => [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]].map(([u, v]) => W(u, v));
  const ccw = (r) => (ringArea(r) < 0 ? r.reverse() : r);
  world.addCollider(ccw(sq(DR + 0.1)), H(64), H(100));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const pts = [];
    for (let j = 0; j < 8; j++) { const a = (j / 8) * Math.PI * 2; pts.push(W(sx * B + Math.cos(a) * 1.4, sz * B + Math.sin(a) * 1.4)); }
    world.addCollider(ccw(pts), H(60), H(75));
  }
  L.base = D;
  L.galleryY = H(65.9);
  L.faceAngle = th; // the world angle (atan2(x, z)) of the south face's outward normal; the others are 90 degrees apart
  return group;
}

function ribPoint(a, t) {
  const r = 4.8 * Math.cos((t * Math.PI) / 2), y = 7.05 * Math.sin((t * Math.PI) / 2);
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
}

/** A thin square rod from p0 to p1 (relative to height y0), as a part. */
function segment(hex, p0, p1, w, y0) {
  const dir = new THREE.Vector3().subVectors(p1, p0);
  const len = dir.length();
  const g = new THREE.BoxGeometry(w, len, w);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  const out = part(g, hex, { x: mid.x, y: mid.y + y0, z: mid.z });
  g.dispose();
  return out;
}

/** A recumbent stone lion about 2 m long, facing north (-z), its head turned to side `sd` (-1 west, 1 east). */
function lion(arr, x, y, z, sd) {
  const put = (geo, o) => arr.push(part(geo, o.col || LION, { ...o, x: x + (o.x || 0), y: y + (o.y || 0), z: z + (o.z || 0) }));
  // the body lies low and long, the haunches higher than the back, the shoulders under a thick mane
  put(SPHERE, { y: 0.36, z: 0.05, sx: 0.4, sy: 0.32, sz: 0.72 });
  put(SPHERE, { y: 0.42, z: 0.58, sx: 0.43, sy: 0.38, sz: 0.4 });
  for (const s of [-1, 1]) put(SPHERE, { x: s * 0.3, y: 0.24, z: 0.62, sx: 0.17, sy: 0.22, sz: 0.38 }); // hind legs tucked in
  put(SPHERE, { y: 0.56, z: -0.5, sx: 0.46, sy: 0.48, sz: 0.36 });
  // the head held up in front of the mane and turned a little to one side
  const turn = -sd * 1.03, c = Math.cos(turn), s = Math.sin(turn);
  const head = (geo, hx, hy, hz, o) => put(geo, { ...o, x: hx * c + hz * s, y: hy, z: -0.5 + (-hx * s + hz * c), ry: turn + (o.ry || 0) });
  head(SPHERE, 0, 0.78, -0.12, { sx: 0.38, sy: 0.4, sz: 0.3 });   // mane round the face
  head(SPHERE, 0, 0.8, -0.3, { sx: 0.23, sy: 0.25, sz: 0.24 });   // face
  head(SPHERE, 0, .75, -.495, { sx:.149, sy:.105, sz:.166 });
  head(SPHERE, 0, .635, -.492, { sx:.115, sy:.058, sz:.125, col:'#b1ada4' });
  for (const side of [-1,1]) {
    head(SPHERE, side*.138,.86,-.493, {sx:.028,sy:.026,sz:.028,col:'#847f76'});
    head(SPHERE, side*.142,.9,-.439, {sx:.088,sy:.04,sz:.094,rz:side*.28});
    // Tapered locks framing the face.
    for (let i=0; i<4; i++) head(CYL(.115,.017,.45,5),side*(.34-i*.059),.62-i*.077,-.19-i*.06,
      {rz:-side*.29,rx:.18,col:i%2 ? '#c4c1b9' : LION});
  }
  head(SPHERE, 0, .795, -.64, {sx:.067, sy:.042, sz:.033, col:"#a7a199"});     // nose
  for (const e of [-1, 1]) head(SPHERE, e * 0.16, 1.0, -0.22, { sx: 0.07, sy: 0.07, sz: 0.05 }); // ears
  // forelegs stretched out in front, big paws
  for (const e of [-1, 1]) {
    put(SPHERE, { x:e*.24, y:.139, z:-.76, sx:.132, sy:.14, sz:.42 });
    for (let j=-1;j<=1;j++) put(SPHERE, { x:e*.24+j*.075, y:.071, z:-1.185, sx:.046, sy:.073, sz:.108 });
    put(SPHERE, { x: e * 0.24, y: 0.09, z: -1.11, sx: 0.12, sy: 0.09, sz: 0.14 });
  }
  // the tail curled round the near side, ending in a tuft
  put(BOX, { x: 0.4, y: 0.08, z: 0.45, sx: 0.08, sy: 0.08, sz: 0.62 });
  put(SPHERE, { x: 0.36, y: 0.09, z: 0.08, sx: 0.08, sy: 0.07, sz: 0.11 });
}
