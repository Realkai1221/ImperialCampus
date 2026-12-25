// Queen's Tower (Thomas Collcutt, 1887-93; 87.5 m), the last part of the Imperial Institute, with the terraces and steps
// round its base. Drawn from photographs on Wikimedia Commons: a base of Portland stone with red brick panels and a
// wooden door on the north side (seven steps up from a terrace, three more down to Dangoor Plaza between two stone
// lions); a stone shaft with projecting corner piers, panel strips and thin red brick bands; a bracketed cornice and
// balustrade; a belfry of paired arches between octagonal corner turrets striped in stone and brick; the walkable
// gallery; four small domed cupolas and a drum with a large arch on each side; a ribbed copper dome and an open
// lantern with a gilded finial. Stone and brick get their joints from a shader, in the model's own frame.
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL, ringArea } from './geom.js';

const STONE = '#e1d7c5';
const STONE_LIGHT = '#efe7d7';
const STONE_DARK = '#bfb4a0';
const PAVING = '#d2ccc0';
const BRICK = '#ad6047';
const COPPER = '#c07c57';
const COPPER_DARK = '#874b37';
const GOLD = '#edc064';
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
const STONE_NOISE = /* glsl */ `
varying vec3 vLp;
varying vec3 vLn;
float mineral(vec2 cell) {
  vec3 h = fract(cell.xyx * vec3(.1031, .11369, .13787));
  h += dot(h, h.yzx + 19.19);
  return fract((h.x + h.y) * h.z);
}
float mottling(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mineral(i), mineral(i + vec2(1,0)), f.x),
             mix(mineral(i + vec2(0,1)), mineral(i + vec2(1,1)), f.x), f.y);
}
`;

function localCoordinates(shader) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vLp;\nvarying vec3 vLn;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLp = transformed;\n  vLn = objectNormal;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${STONE_NOISE}`);
}

/** A vertex-coloured material that draws brick courses (or, with brick false, stone blocks) in model space. */
export function masonryMaterial(brick, key) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = stoneShader(brick);
  m.customProgramCacheKey = () => key;
  return m;
}

function stoneShader(brick) {
  return (shader) => {
    localCoordinates(shader);
    shader.fragmentShader = shader.fragmentShader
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
    vec2 dist = (fract(vec2(aa / cw, b / ch) + 0.5) - 0.5) * vec2(cw,ch);
    float px = max(length(fwidth(vLp)) * .7, 1e-4);
    float w = ${brick ? '.005' : '.007'};
    // Integrate across the pixel footprint so mortar tapers away in the distance.
    float edge = min(abs(dist.x), abs(dist.y));
    float line = clamp((w + .5 * px - edge) / px, 0., min(1., 2. * w / px));
    float vis = 1.0 - smoothstep(ch * .35, ch, px);
    float h = (mineral(vec2(row, col)) - .5) * vis;
    ${brick
      ? 'diffuseColor.rgb *= 1.0 + vec3(.34,.42,.52) * h;\n    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.49,.405,.31), line * vis * .75);'
      : 'diffuseColor.rgb *= 1.0 + vec3(.115,.14,.175) * h;\n    diffuseColor.rgb *= 1.0 - .46 * line * vis;'}
    // Mineral grain, rain streaks on vertical faces and darker sheltered soffits.
    vec2 uv = vec2(a,b);
    float wash = mottling(uv * (level ? vec2(1.2) : vec2(2.5,.29)));
    float sand = (mottling(uv * 53.) - .5) * (1. - smoothstep(.01,.045,px));
    float broad = mottling(uv * .39);
    diffuseColor.rgb *= .866 + .14 * broad + .1 * wash + .16 * sand;
    diffuseColor.rgb *= (.82 + .18 * smoothstep(-1., 4., vLp.y)) * (1. - .22 * max(-n.y, 0.));
  }`);
  };
}

// Newly re-sheeted copper. Thin standing seams divide the eight larger ribs.
function copperMaterial() {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#e9b58c', shininess: 26 });
  m.onBeforeCompile = (shader) => {
    localCoordinates(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    {
      float radius = length(vLp.xz);
      float a = atan(vLp.z, vLp.x + 1e-6) / (2. * PI);
      vec2 sheet = vec2(a * 48., vLp.y * .8);
      float seamDist = abs(fract(sheet.x + .5) - .5) * radius * (2. * PI / 48.);
      float px = max(.001, length(fwidth(vLp)));
      float seam = clamp((.013 + .5 * px - seamDist) / px, 0., min(1., .026 / px));
      float roll = mineral(floor(sheet)) - .5;
      float patina = mottling(sheet * vec2(2.6,.6)) - .5;
      float panels = smoothstep(2., 2.5, radius) * (1. - smoothstep(.35, .75, px));
      diffuseColor.rgb *= 1. + panels * (vec3(.14,.23,.27) * roll + .16 * patina - .42 * seam);
    }`);
  };
  m.customProgramCacheKey = () => 'tower-copper-v1';
  return m;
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

  const stone = [], brick = [], plain = [], glow = [], copper = [];
  const box = (arr, hex, x, y, z, sx, sy, sz, ry = 0) => arr.push(part(BOX, hex, { x, y, z, sx, sy, sz, ry }));
  // on face k (0 south, 1 east, 2 north, 3 west) of a square of half-size hs: u along it, d out from it
  const face = (k, hs, u, d) => {
    const f = (k * Math.PI) / 2, s = Math.sin(f), c = Math.cos(f);
    return { x: s * (hs + d) + c * u, z: c * (hs + d) - s * u, ry: f };
  };
  const fbox = (arr, hex, k, hs, u, y, d, w, h, t) => arr.push(part(BOX, hex, { ...face(k, hs, u, d), y, sx: w, sy: h, sz: t }));
  const ring4 = (arr, hex, half, y0, y1) => box(arr, hex, 0, (y0 + y1) / 2, 0, half * 2, y1 - y0, half * 2);
  // Cut round-headed openings in the full thickness of each wall. Opposite
  // pairs meet at butt joints, so the returns don't flicker in oblique views.
  const arcade = (hs, foot, top, depth, bays) => {
    ring4(plain, DARK, hs - depth, foot, top);
    for (let k = 0; k < 4; k++) {
      const half = hs - (k % 2) * depth;
      const profile = new THREE.Shape();
      profile.moveTo(-half, 0);
      for (const [u, crown, w] of bays(k)) {
        const r = w / 2, spring = crown - r - foot;
        profile.lineTo(u - r, 0);
        profile.lineTo(u - r, spring);
        profile.absarc(u, spring, r, Math.PI, 0, true);
        profile.lineTo(u + r, 0);
      }
      profile.lineTo(half, 0);
      profile.lineTo(half, top - foot);
      profile.lineTo(-half, top - foot);
      profile.closePath();
      const wall = new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled:false, curveSegments:10 });
      stone.push(part(wall, STONE, { ...face(k, hs, 0, -depth), y:foot }));
      wall.dispose();
    }
  };
  const arch = (k, hs, u, y0, y1, w, depth = 0) => {
    const r = w / 2, ys = y1 - r;
    if (!depth) {
      fbox(plain, DARK, k, hs, u, (y0 + ys) / 2, 0.01, w, ys - y0, 0.04);
      plain.push(part(ARCH_HEAD, DARK, { ...face(k, hs, u, 0.01), y:ys, sx:r, sy:r, sz:.04 }));
    }
    stone.push(part(ARCH_MOULD, STONE_LIGHT, { ...face(k, hs, u, 0.05), y: ys, sx: r + 0.08, sy: r + 0.08, sz: 1 }));
    for (const sd of [-1, 1]) {
      fbox(stone, STONE_LIGHT, k, hs, u + sd * (r + 0.08), (y0 + ys) / 2, 0.05, 0.16, ys - y0, 0.1);
      if (depth) {
        fbox(stone, STONE_LIGHT, k, hs, u + sd * (r + .16), ys, .09, .37, .16, .28);
        fbox(stone, STONE_DARK, k, hs, u + sd * (r + .04), (y0+ys)/2, -.04, .12, ys-y0, .15);
      }
    }
  };
  // Each reveal has its own glass, transom, round head and projecting sill.
  const windowArch = (k, hs, u, foot, crown, w, depth) => {
    arch(k, hs, u, foot, crown, w, depth);
    const r = w/2, spring = crown-r, h = spring-foot;
    const trim = '#998f7e', pane = '#526072', back = hs - depth;
    plain.push(part(ARCH_HEAD, pane, { ...face(k, back, u, .044), y:spring, sx:r*.96, sy:r*.96, sz:.02 }));
    fbox(plain, pane, k, back, u, foot+h/2, .044, w-.08, h, .02);
    // Steely skylight in the top panes, darker reflected buildings lower down.
    for (let j=0; j<4; j++) {
      fbox(plain, ['#343b40', '#3a444b', '#41505a', '#465562'][j], k, back, u, foot+(j+.5)*h/5, .055, w-.08, h/5, .008);
    }
    for (const dx of [-.25,0,.25]) {
      const height = h + Math.sqrt(r*r - (w*dx)**2);
      fbox(plain, trim, k, back, u+w*dx, foot+height/2, .068, dx ? .034 : .078, height, .036);
    }
    for (let j=1;j<=5;j++) fbox(plain, trim, k, back, u, foot+j*h/5, .075, w, j===5 ? .1 : .038, .041);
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
  const sill = D+4.39, crown = R-1.27, recess = .39;
  ring4(stone, STONE, PS, low, sill);
  arcade(PS, sill, R-.8, recess, k => k === 2
    ? [[-4.65,crown,1.7], [4.65,crown,1.7]]
    : [[-4.65,crown,1.7], [0,crown,2.3], [4.65,crown,1.7]]);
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
      windowArch(k, PS, u, sill, crown, 1.7, recess);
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
      windowArch(k, PS, 0, sill, crown, 2.3, recess);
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
    // Iron wall brackets, tapered panes and pyramidal hoods.
    const u = sd * 2.38, lamp = face(2, PS, u, .53);
    fbox(plain, IRON, 2, PS, u, D + 2.81, .21, .12, .44, .12);
    fbox(plain, IRON, 2, PS, u, D + 3.0, .38, .055, .055, .38);
    for (const [y,rt,rb,h] of [[2.32,.15,.028,.11],[2.39,.18,.18,.055],[2.82,.225,.225,.063],[2.91,.03,.23,.14]]) {
      plain.push(part(CYL(rt,rb,h,6), IRON, { ...lamp, y:D+y }));
    }
    glow.push(part(CYL(.202,.156,.41,6), '#fff0c9', { ...lamp, y:D+2.6 }));
    for (let j=0;j<6;j++) {
      const a = j*Math.PI/3;
      const end = (r,y) => new THREE.Vector3(lamp.x+r*Math.sin(a), y, lamp.z+r*Math.cos(a));
      plain.push(segment(IRON, end(.16,2.39), end(.206,2.82), .025, D));
    }
  }

  // ------------------------------------------------ the shaft
  const SH = 6.2, S0 = R, S1 = H(53);
  ring4(stone, STONE, SH, S0 - .2, S0 + .3);
  arcade(SH, S0 + .3, S0 + 5.6, .52, () => [[0, S0+5.2, 2.6]]);
  ring4(stone, STONE, SH, S0 + 5.6, S1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(stone, STONE_LIGHT, sx * (SH - 0.5), (S0 + S1) / 2, sz * (SH - 0.5), 1.6, S1 - S0, 1.6);
  for (let k = 0; k < 4; k++) {
    const panelMid = (S0 + 5.6 + S1) / 2, panelH = S1 - S0 - 5.6;
    for (const sd of [-1, 1]) {
      fbox(stone, STONE_DARK, k, SH, sd*1.75, panelMid, .025, .58, panelH, .09);
      fbox(stone, STONE_LIGHT, k, SH, sd*1.75, panelMid, .09, .37, panelH, .16);
      fbox(stone, STONE_DARK, k, SH, sd*4.85, panelMid, .05, .2, panelH, .19);
      fbox(stone, STONE_LIGHT, k, SH, sd*4.97, panelMid, .1, .16, panelH, .27);
    }
    windowArch(k, SH, 0, S0 + 0.3, S0 + 5.2, 2.6, .52);
    for (const y of [H(33.5), H(43.5)]) {                                                                             // small windows
      arch(k, SH, 0, y, y + 2.1, 0.8);
      fbox(stone, STONE_LIGHT, k, SH, 0, y - 0.12, 0.08, 1.3, 0.14, 0.2);
      fbox(stone, STONE_LIGHT, k, SH, 0, y + 2.45, 0.1, 1.4, 0.18, 0.24);
    }
  }
  // The brick bands follow the relief of the stone piers.
  for (const y of [S0 + 5.7, H(21), H(30.5), H(40), H(48), H(50.6)]) {
    for (let k = 0; k < 4; k++) {
      fbox(brick, BRICK, k, SH, 0, y+.12, 0, 9.94, .24, .06);
      for (const sd of [-1,1]) {
        fbox(brick, BRICK, k, SH, sd*1.75, y+.12, .08, .48, .24, .23);
        fbox(brick, BRICK, k, SH, sd*5.70, y+.12, .13, 1.64, .24, .38);
      }
    }
  }
  // ------------------------------------------------ cornice, belfry and gallery
  ring4(stone, STONE_DARK, SH + .35, H(52.29), H(52.45));
  ring4(stone, STONE_LIGHT, SH + .5, H(52.45), H(52.76));
  ring4(stone, STONE_DARK, SH + .29, H(52.76), H(53.65));
  corbels(SH + 0.3, H(53.3), 0.7, 0.6);
  ring4(stone, STONE_LIGHT, SH + 0.95, H(53.65), H(54.15));
  ring4(stone, STONE_DARK, SH + 1, H(53.92), H(54.03));
  for (let k = 0; k < 4; k++) balustrade(k, SH + 0.7, -SH - 0.5, SH + 0.5, H(54.15), 0.9);
  const B = 5.6; // the belfry's half width, between the turrets
  const bellFoot = H(55.76), bellCrown = H(62.4), bellR = 1.09;
  const bells = [-1.61, 1.61];
  ring4(stone, STONE, B, H(54.1), bellFoot);
  arcade(B, bellFoot, H(64.6), .84, () => bells.map(u => [u, bellCrown, bellR*2]));
  for (let k = 0; k < 4; k++) {
    for (const u of bells) {
      arch(k, B, u, bellFoot, bellCrown, bellR*2, .84);
      // Wooden louvres continue up into the curved heads, behind the stone returns.
      for (let j=0; j<24; j++) {
        const y = bellFoot + (j+.5)*.275, rise = Math.max(0, y-bellCrown+bellR);
        const span = 2 * Math.sqrt(bellR*bellR - rise*rise);
        const slat = part(BOX, ['#655247','#5f4f42','#6a584a'][j%3], { sx:span, sy:.095, sz:.37 });
        const p = face(k, B, u, -.58);
        slat.rotateX(.52).rotateY(p.ry).translate(p.x, y, p.z);
        plain.push(slat);
      }
      fbox(plain, '#40352d', k, B, u, (bellFoot+bellCrown)/2, -.39, .083, bellCrown-bellFoot, .072);
      fbox(stone, STONE_LIGHT, k, B, u, bellCrown+.1, .14, .35, .56, .3);
      fbox(stone, STONE_LIGHT, k, B, u, bellFoot-.14, .15, 2.72, .28, .34);
    }
    for (const u of [-3.2,0,3.2]) {
      stone.push(part(CYL(.223,.274,5.25,12), STONE_LIGHT, { ...face(k,B,u,.15), y:H(58.5) }));
      for (const [y,w,h] of [[55.9,.78,.34],[56.15,.67,.16],[61.06,.66,.19],[61.27,.89,.24]]) {
        fbox(stone, STONE_LIGHT, k, B, u, H(y), .13, w, h, w*.83);
      }
    }
    for (const y of [H(55.0), H(63.3)]) fbox(brick, BRICK, k, B, 0, y, 0.02, B * 2 - 2.2, 0.24, 0.08);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * B, z = sz * B;
    stone.push(part(CYL(1.35, 1.35, H(70.2) - H(53), 8), STONE, { x, z, y: (H(53) + H(70.2)) / 2 }));
    for (let y = H(55.4); y < H(69.6); y += 0.95) brick.push(part(CYL(1.37, 1.37, 0.24, 8), BRICK, { x, z, y }));
    for (const y of [54.25, 63.92, 66.82, 69.88]) {
      stone.push(part(CYL(1.5,1.37,.21,8), STONE_LIGHT, { x, z, y:H(y) }));
      stone.push(part(CYL(1.41,1.4,.1,8), STONE_DARK, { x, z, y:H(y+.14) }));
    }
    // a small domed cupola on columns on top of each turret
    stone.push(part(CYL(1.5, 1.45, 0.3, 8), STONE_LIGHT, { x, z, y: H(70.35) }));
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2;
      stone.push(part(CYL(0.1, 0.12, 1.9, 6), STONE_LIGHT, { x: x + Math.cos(a) * 0.95, z: z + Math.sin(a) * 0.95, y: H(71.45) }));
    }
    stone.push(part(CYL(1.2, 1.2, 0.25, 8), STONE_LIGHT, { x, z, y: H(72.5) }));
    stone.push(part(HEMI, STONE_LIGHT, { x, z, y: H(72.6), sx: 1.1, sy: 1.1, sz: 1.1 }));
    stone.push(part(SPHERE, STONE_LIGHT, { x, z, y: H(73.9), sx: 0.22, sy: 0.22, sz: 0.22 }));
    stone.push(part(CYL(0.03, 0.07, 0.8, 5), STONE_LIGHT, { x, z, y: H(74.4) }));
  }
  ring4(stone, STONE_DARK, B+.08, H(64), H(65.35));
  ring4(stone, STONE_LIGHT, B+.43, H(64.18), H(64.54));
  corbels(B, H(64.91), .77, 1.25);
  ring4(stone, STONE_DARK, SH + .64, H(65.24), H(65.45));
  ring4(stone, STONE_LIGHT, SH + 0.95, H(65.3), H(65.9));                         // the gallery's floor
  for (let k = 0; k < 4; k++) {
    for (const [u0, u1] of [[-SH + 0.6, SH - 0.6]]) balustrade(k, SH + 0.7, u0, u1, H(65.9), 1.05);
  }
  // the drum: a large arch on each side under a band with the inscription, then the dome
  const DR = 4.6;
  ring4(stone, STONE, DR, H(64.6), H(66.3));
  arcade(DR, H(66.3), H(72.4), .64, () => [[0, H(70.7), 2.5]]);
  for (let k = 0; k < 4; k++) {
    windowArch(k, DR, 0, H(66.3), H(70.7), 2.5, .64);
    fbox(stone, STONE_LIGHT, k, DR, 0, H(71.0), 0.2, 3.6, 0.22, 0.5);             // hood over the arch
    fbox(plain, '#bdb3a0', k, DR, 0, H(71.6), 0.02, DR * 2 - 1.0, 0.5, 0.04);     // inscription band
    for (const sd of [-1, 1]) {
      fbox(stone, STONE_LIGHT, k, DR, sd*2.15, H(68.5), .05, .48, 5, .19);
      for (const y of [66.36, 69.45, 70.84]) fbox(stone, STONE_LIGHT, k, DR, sd*2.15, H(y), .085, .74, .26, .23);
      for (const y of [67.6,68.55,69.5]) fbox(brick, BRICK, k, DR, sd * 3.4, H(y), .01, 1.97, .22, .06);
    }
  }
  ring4(stone, STONE_LIGHT, DR+.22, H(72.04), H(72.32));
  ring4(stone, STONE_DARK, DR+.26, H(72.32), H(72.45));
  stone.push(part(CYL(4.95, 5.05, .5, 40), STONE_LIGHT, { y: H(72.65) }));
  copper.push(part(CYL(4.94,5.1,.19,48), COPPER_DARK, { y:H(72.93) }));
  const dome = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI*2, 0, Math.PI/2);
  copper.push(part(dome, COPPER, { y: H(72.9), sx: 4.75, sy: 7.0, sz: 4.75 }));
  dome.dispose();
  // ribs over the dome
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
    for (let t = 0; t < 13; t++) {
      const p0 = ribPoint(a, t / 16), p1 = ribPoint(a, (t + 1) / 16);
      copper.push(segment(COPPER_DARK, p0, p1, .13, H(72.9)));
    }
  }
  // The open lantern, moulded copper cornice and regilded finial.
  for (const [y,rt,rb,h,col] of [
    [79.55,1.87,1.72,.31,COPPER], [79.79,1.68,1.87,.18,COPPER_DARK],
    [80,1.69,1.67,.28,COPPER], [80.2,1.78,1.7,.14,COPPER_DARK],
    [82.76,1.76,1.63,.22,COPPER], [82.95,1.86,1.76,.18,COPPER_DARK],
    [83.1,1.59,1.86,.17,COPPER], [84.96,.29,.49,.22,COPPER_DARK],
    [85.74,.14,.24,.28,GOLD], [86.35,.05,.14,2.3,GOLD],
  ]) copper.push(part(CYL(rt,rb,h,24), col, { y:H(y) }));
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2;
    const x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4;
    copper.push(part(CYL(.112,.144,2.6,8), COPPER, { x,z, y:H(81.45) }));
    for (const y of [80.37,82.54]) copper.push(part(CYL(.21,.21,.26,8), COPPER_DARK, { x,z, y:H(y) }));
  }
  copper.push(part(HEMI, COPPER, { y: H(83.15), sx: 1.5, sy: 1.8, sz: 1.5 }));
  copper.push(part(SPHERE, GOLD, { y: H(85.3), sx: .36, sy: .36, sz: .36 }));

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
  const stoneMat = masonryMaterial(false, 'queens-tower-stone-v2');
  const brickMat = masonryMaterial(true, 'queens-tower-brick-v2');
  const glowMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffd08a', emissiveIntensity: 0 });
  world.nightHooks.push((n) => { glowMat.emissiveIntensity = n * 1.6; });
  for (const [arr, mat] of [[stone, stoneMat], [brick, brickMat], [plain, new THREE.MeshLambertMaterial({ vertexColors: true })], [glow, glowMat], [copper, copperMaterial()]]) {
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
