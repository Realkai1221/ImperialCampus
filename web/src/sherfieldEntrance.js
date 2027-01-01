// The level 1 entrance at the junction of the library café and Sherfield.
// In plan, u increases east along Sherfield, v south along the library.
// The lettering looks east. The entrance itself is round the corner, to the north.
import { BOX, CYL, buildingUniforms, part } from './geom.js';
import { LIBRARY_GLASS, libraryGlassShader } from './libraryWings.js';

export const SHERFIELD_ANGLE = Math.atan2(17.4, 141.3);
const c = Math.cos(SHERFIELD_ANGLE), s = Math.sin(SHERFIELD_ANGLE);
const plan = (u, v) => [-72 + c * u + s * v, -19.7 - s * u + c * v];
const WEST = -4.25, EAST = 2.15, REAR = -8.04, SOUTH = 6.4, AXIS = -1.1;
const DARK = '#302d30', BRONZE = '#423935', BLACK = '#242526', SILVER = '#b8bdbb';
const opening = (v) => [...plan(EAST, v), ...plan(EAST, REAR), ...plan(WEST, REAR), ...plan(WEST, v)];

export function prepareSherfieldEntrance(data, library, sherfield) {
  const shell = sherfield?.walkwayShell?.[0];
  if (!shell || shell.r[0].length !== 16 || sherfield.r[0][0] !== -121) return;
  // Cut only the inset ground-storey wall. The first-floor slab bridges the foyer.
  shell.r[0].splice(12, 0, ...opening(-2.206));

  // Three overlapping footprints obstruct this corner, including the shadow
  // of the traced roof. Keep the full collision outlines above the new opening.
  function split(ring, at, count, corners, ceiling) {
    const old = data.colliders.find(({ p }) => p.length === ring.length && p.every((v, i) => v === ring[i]));
    if (!old) return;
    const p = ring.slice();
    p.splice(at, count, ...corners);
    data.colliders.push({ p, b: old.b, h: ceiling - old.b });
    old.h -= ceiling - old.b;
    old.b = ceiling;
  }
  split(library.r[0], 6, 2, [...plan(WEST, 0), ...plan(WEST, SOUTH), ...plan(0, SOUTH)], 2.22);
  split(sherfield.r[0], 12, 0, opening(-0.006), 2.72);
  const roof = data.buildings.find(b => b.fs === sherfield.fs && b.r[0][0] === -121.2)?.r[0];
  if (roof?.[146] === -70.4 && roof[148] === -72.4) {
    split(roof, 146, 4, [...plan(EAST, -3.18), ...plan(EAST, REAR), ...plan(WEST, REAR), ...plan(WEST, -2.12)], 2.72);
  }
  // Replace the point symbol with the pillar box beside the door.
  const f = data.furniture;
  for (let i = f.length - 4; i >= 0; i -= 4) {
    if (f[i + 1] === -76.4 && f[i + 2] === -13.8 && data.furnitureKinds[f[i]] === 'postbox') f.splice(i, 4);
  }
}

const panels = {
  cafe: [576, 256, 192, 256], banner: [768, 256, 112, 256],
  recycling: [880, 256, 144, 128], waste: [880, 384, 144, 128],
  rooms: [0, 512, 512, 92], foyer: [0, 604, 512, 132],
  exit: [0, 736, 208, 92], letterbox: [208, 736, 144, 190],
  directory: [352, 736, 160, 272],
};

export function entranceArtwork(ctx) {
  function panel(id, colour, rows) {
    const [x, y, w, h] = panels[id];
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
    ctx.textAlign = 'center';
    for (const [text, size, baseline, ink = '#ffffff'] of rows) {
      ctx.fillStyle = ink;
      ctx.font = '600 ' + size + 'px Arial, sans-serif';
      ctx.fillText(text, x + w / 2, y + baseline, w - 18);
    }
  }
  panel('cafe', '#ae2330', [['Library', 38, 72], ['café', 46, 115], ['←', 71, 206]]);
  panel('banner', '#144c96', [['Imperial', 21, 38], ['College', 21, 61], ['London', 21, 84], ['Welcome', 17, 223]]);
  panel('recycling', '#93bd42', [['♻', 61, 73, '#243722'], ['Recycling', 20, 103, '#243722']]);
  panel('waste', '#353637', [['General', 26, 57], ['waste', 26, 86]]);
  panel('rooms', '#163e6c', [['Queen’s Tower Rooms', 38, 60]]);
  panel('foyer', '#193e69', [['Great Hall     •     Lifts', 32, 54], ['Queen’s Tower Rooms     →', 30, 101]]);
  panel('exit', '#19624e', [['Exit    ↓', 46, 62]]);
  panel('letterbox', '#ece6d7', [['Royal Mail', 21, 32, '#b72632'], ['Collection', 16, 65, BLACK], ['times', 16, 85, BLACK]]);
  panel('directory', '#12355e', [['IMPERIAL', 23, 35], ['Sherfield', 25, 90], ['Building', 25, 120], ['Level 1', 20, 243]]);
  ctx.fillStyle = '#777671';
  for (let k = 0; k < 6; k++) ctx.fillRect(231, 842 + k * 10, 95, 3);
  ctx.fillStyle = '#58abc7';
  for (let k = 0; k < 7; k++) ctx.fillRect(368 + k * 19, 898 - k * 3, 14, 41 + k * 3);
}
export const entrancePanel = id => panels[id];

// From the library bay to the turn into the recess. The sill, return
// glazing and window at the far end all meet the underside of the fascia.
function cafe(front, side) {
  const { box, pane } = front;
  // The two entrance paths pass into the centre of the old café block.
  // Only the shallow closing wall and the roof continue behind the lobby.
  const start = 4.21, end = 15.84, width = end - start, mid = start + width / 2;
  if (!pane) {
    box(DARK, 5.57, 1.81, -10.45, 20.54, 4.14, 0.94);
    box(DARK, mid, 1.81, -7.79, width, 4.14, 6.23);
  }
  box('#797976', 5.57, 3.86, -7.74, 20.54, 0.16, 6.36);
  // Bronze lintel, narrow shadow line and angled cap over a deep plinth.
  box('#392e2c', mid, 3.482, -4.55, width, 0.87, 0.29);
  box('#81776d', mid, 3.926, -4.523, width, 0.04, 0.31);
  box('#201d1c', mid, 3.042, -4.514, width, 0.08, 0.196);
  box('#695e56', mid, 3.084, -4.401, width, 0.019, 0.026);
  box('#312b29', mid, 0.33, -4.61, width, 0.69, 0.23);
  box('#201e1d', mid, 0.124, -4.486, width, 0.162, 0.041);
  box('#897d6e', mid, 0.68, -4.492, width, 0.043, 0.164);
  box('#423936', mid, 0.717, -4.514, width, 0.034, 0.113);
  (pane || box)(LIBRARY_GLASS, mid, 1.861, -4.613, width, 2.4, 0.024);
  for (let i = 0; i <= 7; i++) {
    const u = start + i * width / 7;
    box(BLACK, u, 1.86, -4.562, 0.056, 2.38, 0.123);
    box('#695f58', u - 0.018, 1.86, -4.498, 0.012, 2.38, 0.015);
    if (i && i < 7) {
      box('#201f1d', u, 3.487, -4.398, 0.012, 0.792, 0.021);
      box('#201f1d', u, 0.43, -4.49, 0.011, 0.449, 0.022);
    }
  }
  side.box(BLACK, 2.06, 0.29, -6.45, 4.27, 0.67, 0.19);
  if (side.pane) side.pane('#2b3b43',2.1,1.825,-6.365,4.2,2.45);
  else side.glass(0, 4.2, 0.6, 3.05, -6.365, 3, '#2b3b43');
  for (let i = 0; i <= 3; i++) side.box(BLACK, i * 1.4, 1.83, -6.34, 0.081, 2.48, 0.12);
  side.box(BRONZE, 2.08, 0.62, -6.31, 4.3, 0.065, 0.18);
}

function canopy(batch, f, east, low) {
  const { box, at } = f;
  // Folded metal surround with the narrow bright edge of the roof flashing.
  box(DARK, -1.09, 3.49, 3.16, 6.45, 0.95, 6.59);
  box('#847e77', -1.09, 3.985, 3.16, 6.57, 0.049, 6.67);
  box('#1c1919', -1.09, 3.033, 3.16, 6.56, 0.072, 6.68);
  east.sign(1, -3.13, 3.51, 2.145, 6.03, 0.814);
  for (const u of [-4.12, 0.09, 1.82]) {
    box(BRONZE, u, 1.48, 6.18, 0.32, 3.1, 0.42);
    box('#68605a', u + 0.159, 1.5, 6.011, 0.028, 3.01, 0.049);
    box(BLACK, u, 0.11, 6.18, 0.35, 0.23, 0.44);
  }
  if (!low) {
    for (let j = 0; j < 13; j++) {
      box(j % 3 ? '#473d39' : '#413936', -4.039 + j * 0.493, 2.99, 3.16, 0.48, 0.024, 6.26);
    }
    for (const v of [0.11, 2.13, 4.25, 6.19]) box('#24201e', -1.09, 2.97, v, 6.38, 0.032, 0.04);
  }
  for (const u of [-2.58, 0.59]) for (const v of [1.12, 3.19, 5.26]) {
    batch.solid.push(part(CYL(0.174, 0.155, 0.063, 12), BLACK, at(u, 2.962, v)));
    batch.lights.push(part(CYL(0.121, 0.117, 0.024, 12), '#fff4d4', at(u, 2.929, v)));
  }
  // The back of the porch has a broad window with high opening lights
  // and a ventilated plinth. From the plaza this is straight ahead.
  east.box(DARK, -3.02, 1.85, -5.195, 6.45, 4.08, 1.91);
  east.glass(-6.03, -0.18, 0.71, 2.96, -4.202, 4, '#29363a');
  for (let i = 0; i <= 4; i++) east.box(BLACK, -6.03 + 1.4625 * i, 1.84, -4.16, 0.07, 2.33, 0.081);
  for (const h of [0.68, 2.42, 2.94]) east.box(BRONZE, -3.1, h, -4.16, 5.91, 0.071, 0.13);
  for (let k = 0; k < (low ? 4 : 8); k++) east.box('#49494a', -3.1, 0.08 + k * (low ? 0.15 : 0.075),
    -4.185, 5.94, 0.039, 0.14);
}

function porchFurniture(batch, f, east, low) {
  const { box, at } = f;
  // Cast-iron post box with raised collars, black foot and enamel notice.
  const post = (r, rb, h, y, colour) => batch.solid.push(part(CYL(r, rb, h, low ? 10 : 20), colour, at(-3.51, y, 0.65)));
  post(0.27, 0.295, 0.29, 0.135, '#262425');
  post(0.261, 0.261, 1.045, 0.782, '#b82225');
  post(0.308, 0.29, 0.085, 1.308, '#98161e');
  post(0.188, 0.311, 0.081, 1.386, '#c53432');
  east.box('#891421', -0.65, 1.116, -3.245, 0.312, 0.149, 0.069);
  east.box('#171516', -0.65, 1.114, -3.208, 0.28, 0.075, 0.015);
  east.box('#d5302b', -0.65, 1.19, -3.204, 0.34, 0.04, 0.087);
  east.sign('letterbox', -0.65, 0.845, -3.238, 0.192, 0.255);

  for (const v of [2.96, 4.43]) {
    box(BLACK, -3.803, 0.53, v, 0.59, 1.07, 1.217);
    box('#474844', -3.803, 1.061, v, 0.65, 0.084, 1.25);
    for (const d of [-1, 1]) {
      const colour = d > 0 ? '#99bd47' : DARK;
      box(colour, -3.513, 0.605, v + d * 0.296, 0.044, 0.87, 0.567);
      box('#191b1c', -3.484, 0.84, v + d * 0.296, 0.026, 0.13, 0.358);
      east.sign(d > 0 ? 'recycling' : 'waste', -v - d * 0.296, 0.56, -3.484, 0.354, 0.317);
    }
  }
  // Café pavement board and narrow pull-up banner beside the white pier.
  east.box('#87252d', -5.35, 0.616, 1.06, 0.75, 1.007, 0.044);
  east.sign('cafe', -5.35, 0.616, 1.091, 0.69, 0.93);
  for (const d of [-1, 1]) {
    box('#5e5451', 1.03, 0.557, 5.35 + 0.35 * d, 0.053, 1.12, 0.038);
    box('#484746', 1.024, 0.048, 5.35 + 0.35 * d, 0.61, 0.081, 0.071);
  }
  east.box(SILVER, 0.427, 0.062, 1.283, 0.805, 0.108, 0.325);
  east.box('#244b7e', 0.427, 1.041, 1.283, 0.756, 1.9, 0.04);
  east.sign('banner', 0.427, 1.045, 1.309, 0.735, 1.87);
}

function doors(f, low) {
  const { glass, box } = f;
  // Pale surround, dark ventilation band and projecting sensor rail.
  box('#eceae2', AXIS, 3.659, -1.031, 6.63, 1.302, 2.43);
  box('#c8c6be', AXIS, 2.864, -1.92, 6.26, 0.323, 0.59);
  box('#303338', AXIS, 2.78, -1.602, 6.17, 0.383, 0.105);
  for (let i = 0; i < (low ? 3 : 6); i++) box('#737271', AXIS, 2.627 + i * (low ? 0.12 : 0.06),
    -1.52, 6.16, 0.029, 0.075);
  box('#e9e9e5', AXIS, 2.5, -1.855, 6.37, 0.208, 0.685);
  box('#474b4e', AXIS, 2.333, -1.982, 3.876, 0.133, 0.302);
  box('#26282a', AXIS, 2.299, -1.788, 0.291, 0.106, 0.11);
  for (const d of [-1, 1]) {
    const side = AXIS + 2.43 * d;
    box('#ecede7', AXIS + 3.004 * d, 1.29, -1.952, 0.415, 2.65, 0.435);
    box('#005163', side, 1.176, -2.119, 1.027, 2.36, 0.081);
    glass(side - 0.462, side + 0.462, 0.08, 2.303, -2.068, 1, '#44565c');
    for (const y of [0.93, 1.49]) box('#bdd0ce', side, y, -2.048, 0.949, 0.046, 0.027);
    // Two pairs of folded leaves sit open on their tracks. The brass
    // markings, rubber joints and aluminium rails follow each leaf.
    for (const u of [1.98, 1.48, 0.98]) {
      box(SILVER, AXIS + d * u, 1.16, u === 1.48 ? -2.735 : -2.051, 0.087, 2.316, 0.109);
    }
    for (const m of [-1, 1]) {
      const x = AXIS + d * (1.48 + m * 0.248), turn = -d * m * 0.94;
      box('#006b71', x, 1.162, -2.39, 0.834, 2.24, 0.045, turn);
      for (const y of [0.089, 0.933, 1.493, 2.261]) {
        const rail = y < 0.1 || y > 2;
        box(rail ? SILVER : '#c0cfcc', x, y, -2.39, 0.84, rail ? 0.118 : 0.054, 0.068, turn);
      }
    }
    if (!low) {
      const x = AXIS + d * 1.031;
      box('#e4e2da', x, 1.104, -1.908, 0.038, 0.493, 0.039);
      for (const y of [0.873, 1.335]) box('#a6acac', x, y, -1.962, 0.041, 0.04, 0.14);
    }
  }
  box('#c8c9c6', AXIS, 0.013, -2.066, 3.99, 0.022, 0.192);
}

function foyer(batch, f, east, west, exit, low) {
  const { box, at, sign } = f;
  // An open pair of doors connects the lawn lobby with the concourse.
  box('#d9d8d2', AXIS, 2.779, -7.934, 6.44, 1.078, 0.163);
  box('#dddcd3', AXIS, 3.154, -5.062, 6.447, 0.22, 5.881);
  box('#edebe3', AXIS, 2.712, -2.27, 6.347, 0.676, 0.147);
  exit.sign('exit', -AXIS, 2.709, 2.357, 0.53, 0.248);
  for (const d of [-1, 1]) {
    const x=AXIS+d*2.31;
    box('#d9d8d2',x,1.16,-7.934,1.67,2.32,.163);
    box('#597574',AXIS+d*1.441,1.147,-7.934,.093,2.293,.23);
    box('#04847b',x,1.14,-7.81,1.35,2.258,.082);
    for(const y of [.913,1.471])box('#c0d2d5',x,y,-7.763,1.254,.059,.047);
    const wall = d > 0 ? 2.04 : -4.146;
    box('#e6e6dc', wall, 1.516, -4.87, 0.185, 3.065, 6.093);
    box('#68635a', wall - 0.11 * d, 0.057, -4.89, 0.082, 0.144, 6.061);
    for (const v of [-3.461, -5.126, -6.791]) {
      batch.lights.push(part(BOX, '#fff6e9', { ...at(AXIS + d * 1.46, 3.038, v), ry: f.a, sx: 0.45, sy: 0.04, sz: 0.626 }));
    }
    if (!low) for (const v of [-3.19, -4.94, -6.69]) {
      box('#bdc0bb', wall - 0.099 * d, 1.604, v, 0.019, 2.836, 0.023);
    }
  }
  box('#314259', AXIS, 2.659, -7.744, 2.765, 0.646, 0.201);
  sign('foyer', AXIS, 2.659, -7.627, 2.667, 0.618);
  east.box('#949897', 5.09, 1.48, -4.017, 1.012, 1.626, 0.087);
  east.sign('directory', 5.09, 1.48, -3.967, 0.934, 1.54);
  west.box('#8d7559', -5.24, 1.152, -1.882, 2.42, 2.326, 0.115);
  for (const v of [-5.8, -4.68]) {
    west.box('#744e3c', v, 1.149, -1.793, 1.079, 2.299, 0.094);
    west.box('#005765', v, 1.525, -1.733, 0.477, 1.044, 0.041);
    west.box(SILVER, v, 0.917, -1.672, 0.852, 0.046, 0.059);
  }
  west.sign('rooms', -5.24, 2.58, -1.867, 2.22, 0.374);
}

// Pack the paving in the spare quadrant of the lettering sheet. Draw the
// joints, perimeter band, entrance grating and soft pools only once.
export function entrancePaving(ctx) {
  const tile = (x, z, w, h, hex) => { ctx.fillStyle = hex; ctx.fillRect(x, z, w, h); };
  const tones = ['#968f83', '#969086', '#928b80', '#948e84'];
  tile(512, 512, 512, 512, '#6b675e');
  for (let i = 0; i < 12; i++) for (let j = 0; j < 24; j++) {
    const x = 512 + i * 42.66, y = 512 + j * 21.33;
    tile(x + 0.37, y + 0.28, 41.9, 20.68, j < 10 ? '#bdb7a9' : tones[(i * 19 + j * j) % 4]);
  }
  tile(514, 524, 500, 4, '#655e56');
  for (const u of [532, 920]) tile(u, 528, 7, 192, '#655e56');
  tile(566, 641, 313, 81, '#514f4c');
  for (let j = 0; j < 36; j++) tile(569, 643 + j * 2.1, 307, 0.92, '#343437');
  if (ctx.createRadialGradient) {
    const wash = (x, y, r, colour) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (!g) return;
      g.addColorStop(0, colour);
      g.addColorStop(1, colour.slice(0, 7) + '00');
      ctx.fillStyle = g;
      ctx.fillRect(512, 512, 512, 512);
    };
    for (const x of [626, 841]) for (const y of [836, 910, 983]) wash(x, y, 87, '#fff6d629');
    for (const y of [818, 904, 964, 1015]) wash(526, y, 101, '#17140fcc');
    for (const x of [543, 661, 788, 922]) wash(x, 1028, 51, '#1a1a1899');
    wash(968, 862, 164, '#e5e6db46');
    wash(844, 781, 46, '#20211b97');
    wash(875, 985, 36, '#191b1b72');
  }
}

function floor(world, batch, f) {
  const { box, at } = f;
  const front = 3.25;
  const centre = at((WEST + front) / 2, 0, (REAR + SOUTH) / 2);
  box('#938e83', (WEST + front) / 2, -0.13, (REAR + SOUTH) / 2, front - WEST, 0.25, SOUTH - REAR);
  for (const [i, j] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
    const p = at(i ? front : WEST, 0, j ? SOUTH : REAR);
    batch.positions.push(p.x, p.y, p.z);
    batch.uv.push((514 + i * 508) / 1024, 1 - (514 + j * 508) / 1024);
  }
  world.addPlatform({ ...centre, a: -f.a, hu: (front - WEST) / 2, hv: (SOUTH - REAR) / 2 });
  const solid = (u, v, w, d, h = 3.42) => world.addCollider([
    plan(u - w / 2, v - d / 2), plan(u + w / 2, v - d / 2),
    plan(u + w / 2, v + d / 2), plan(u - w / 2, v + d / 2),
  ], centre.y - 0.3, centre.y + h);
  for (const d of [-1, 1]) solid(AXIS + d * 2.085, -2.224, 2.24, 0.983);
  for (const d of [-1,1]) solid(AXIS+d*2.31,-7.776,1.67,.194);
  solid(1.94, -5.165, 0.43, 5.272);
  solid(-3.821, 3.686, 0.677, 2.715, 1.14);
  solid(-3.51, 0.65, 0.534, 0.534, 1.431);
  solid(-4.023, -0.267, 0.466, 2.896);
  solid(1.806, 6.18, 0.361, 0.432);
  solid(1.057, 5.341, 0.203, 0.739, 1.117);
  solid(0.928, -0.43, 0.79, 0.705);
  world.sherfieldEntranceContains = (x, z) => {
    const u = c * (x + 72) - s * (z + 19.7), v = s * (x + 72) + c * (z + 19.7);
    return u > WEST && u < EAST && v > REAR && v < SOUTH;
  };
}

export function buildSherfieldEntrance(world, batch, frame, libraryBay) {
  const y = world.surfaceAt(-72, -19.7) + 0.124;
  const face = angle => frame(batch, -72, y, -19.7, SHERFIELD_ANGLE + angle);
  const f = face(0), east = face(Math.PI / 2), west = face(-Math.PI / 2), exit = face(Math.PI);
  const low = world.quality === 'low';
  cafe(libraryBay, exit);
  canopy(batch, f, east, low);
  porchFurniture(batch, f, east, low);
  doors(f, low);
  foyer(batch, f, east, west, exit, low);
  floor(world, batch, f);
  east.slab('#e3e2dc', 0.345, 1.91, -4.09, 2.69, 3.915, 0.435);
  east.box('#6c6862', 0.34, 0.079, -3.842, 2.684, 0.166, 0.076);
  for (const v of [-0.955, -0.28, 0.395, 1.07]) east.box('#b7b5ae', v, 1.54, -3.866, 0.012, 2.77, 0.025);
  // Direction plate on the inside face and the two automatic-door sensors.
  east.box('#79858b', 0.92, 1.645, -3.837, 1.14, 0.505, 0.096);
  east.sign('foyer', 0.92, 1.645, -3.778, 1.082, 0.427);
  for (const d of [-1, 1]) {
    f.box('#67686b', AXIS + 2.91 * d, 1.12, -1.701, 0.143, 0.27, 0.066);
    f.box('#273443', AXIS + 2.91 * d, 1.122, -1.664, 0.112, 0.205, 0.034);
    f.box('#82b285', AXIS + 2.91 * d, 1.181, -1.637, 0.081, 0.028, 0.026);
  }
  // Match the four clear bays to the existing full-height glass above the pier.
  f.glass(-6.16, 0, 4.107, 8.306, 0.074, 4);
  for (let i = -4; i <= 4; i++) f.box('#21282b', 1.533 * i, 6.17, 0.155, 0.098, 4.267, 0.15);
  for (const h of [4.145, 7.578, 8.236]) f.box('#33393a', 0, h, 0.176, 12.28, 0.092, 0.133);
  return entranceFinish(world.propMat, y);
}

// In the porch, the nearest source of daylight is the side opening. The
// six downlights and three pairs of foyer panels give the bronze and plaster
// a softer wash. Folded and inner door glass carries a zero red channel so
// the view-dependent reflections share the existing solid draw call.
function entranceFinish(material, level) {
  const mat = material.clone();
  mat.customProgramCacheKey = () => 'sherfield-porch-library-v2';
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, buildingUniforms, { porchLevel: { value: level } });
    const varying = 'varying vec3 vPorch;\n';
    shader.vertexShader = varying + 'uniform float porchLevel;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      vec2 p = position.xz + vec2(72.,19.7);
      vPorch = vec3(dot(p,vec2(.99250,-.12223)),position.y-porchLevel,dot(p,vec2(.12223,.99250)));
    `);
    shader.fragmentShader = varying + 'uniform vec3 uSkyHorizon;\n' + libraryGlassShader + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec2 uv = vPorch.xz;
      float h = vPorch.y;
      if (diffuseColor.b>.83 && diffuseColor.r+diffuseColor.g<.0001) {
        vec3 V = normalize(vViewPosition);
        vec3 R = inverseTransformDirection(reflect(-V,normal),viewMatrix);
        float facing = clamp(abs(dot(V,normal)),.1,1.);
        totalEmissiveRadiance = libraryPane(uv,h,R,facing);
        diffuseColor.rgb = vec3(.015,.023,.026);
      } else if (h < 4.1 && uv.x > -4.48 && uv.x < 2.34 && uv.y > -8.2 && uv.y < 6.6) {
        float lobby = 1.-smoothstep(-2.9,-1.9,uv.y);
        float light = smoothstep(-3.9,2.48,uv.x) * smoothstep(-2.65,.34,uv.y);
        vec2 lamps = vec2(abs(uv.x+1.)-mix(1.585,1.46,lobby),
          mod(uv.y+mix(1.985,.964,lobby),mix(2.07,1.665,lobby))-mix(1.035,.8325,lobby));
        float d = dot(lamps,lamps);
        float glow = 1./(1.+1.65*d);
        float rim = smoothstep(.0,.28,h)*(1.-.58*smoothstep(2.58,3.04,h));
        float grain = fract(52.982*fract(dot(floor(vPorch*172.),vec3(.06711,.005837,.01761))));
        diffuseColor.rgb *= (.49+.23*rim+.24*light+.085*grain+.13*glow);
        totalEmissiveRadiance += diffuseColor.rgb*vec3(.31,.28,.23)*(.28+.41*lobby+.74*glow);
        if(h>2.92 && h<3.075) {
          totalEmissiveRadiance += vec3(.083,.063,.043)*glow*glow;
        }
        if (diffuseColor.r < .0001 && diffuseColor.b > .022) {
          vec3 V = normalize(vViewPosition);
          vec3 R = inverseTransformDirection(reflect(-V,normal),viewMatrix);
          float facing = max(.1,abs(dot(V,normal)));
          vec2 projected = vec2(uv.x,h) + vec2(dot(R.xz,vec2(.9925,-.12223)),R.y)*5.8/facing;
          float frame = smoothstep(.41,.49,abs(fract(projected.x*.57)-.5));
          float upper = smoothstep(1.85,2.7,projected.y);
          float sill = 1.-smoothstep(-.12,.13,projected.y);
          vec3 panes = mix(vec3(.078,.108,.126),vec3(.27,.35,.39),upper);
          panes *= 1.-.73*frame;
          panes = mix(panes,vec3(.15,.14,.125),sill);
          // The opposite line of clerestory lights is reflected above the rails.
          vec2 grid = abs(fract(projected/vec2(2.33,5.)+vec2(.1,-.1))-.5);
          float strip = (1.-smoothstep(.14,.21,grid.x))*(1.-smoothstep(.03,.065,grid.y));
          vec3 ref = panes*(uSkyHorizon+.22)+vec3(.34,.31,.24)*strip*upper;
          totalEmissiveRadiance += ref*(.35+.59*pow(1.-min(1.,facing),2.));
          diffuseColor.rgb = vec3(.034,.065,.08);
        }
      }
    `);
  };
  return mat;
}
