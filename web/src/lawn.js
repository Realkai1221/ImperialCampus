// The two façades meeting at the west end of Dangoor Plaza. Dimensions and sources in docs/lawn.md.
import * as THREE from 'three';
import { buildLibraryScreen } from './libraryScreen.js';
import { LIBRARY_GLASS, readingGlass } from './libraryWings.js';
import { openingFrame } from './openings.js';
import { buildLibraryEntrance, libraryArtwork, prepareLibraryEntrance } from './libraryEntrance.js';
import { BOX, BuildingBuilder, mergeParts, part, rgb } from './geom.js';
import {
  buildSherfieldEntrance, prepareSherfieldEntrance, entranceArtwork, entrancePanel, entrancePaving,
  SHERFIELD_ANGLE,
} from './sherfieldEntrance.js';

const PANEL_UV = BOX.toNonIndexed().getAttribute('uv');
const LIBRARY = 'Abdus Salam Library';
const SHERFIELD = 'Sherfield Building';
const DARK = '#302d30', ALLOY = '#b7bdc0', CHARCOAL = '#38404a';
const atGround = (data, name) => data.buildings.find(b => !b.m && data.facades?.[b.fs]?.name === name);

// The rounded vestibule is part of the mapped outline, but only three screens high.
// Behind it the upper north wing steps back by about 6 m in the laser scan.
// Cut the Sherfield porch first, then the two doors in the same ground outline.
export function prepareLawn(data) {
  const b = atGround(data, LIBRARY);
  if (!b) return;
  const r = b.r[0];
  const i = r.findIndex((x, j) => j % 2 === 0 && x === -69.8 && r[j + 1] === -1.5);
  if (i < 0 || r[i + 16] !== -68.4 || r[i + 17] !== 7) return;
  if (r[i - 2] !== -72 || r[i - 1] !== -19.7) return;
  prepareSherfieldEntrance(data, b, atGround(data, SHERFIELD));
  prepareLibraryEntrance(data, b);
  b.r = [r.slice(0, i - 2).concat([-78.2, -18.94, -74.9, 7.8], r.slice(i + 16)), ...b.r.slice(1)];
}

// Only remove the vertical lining behind the individually modelled façades.
// Keep the solid returns, the roof membrane and all three rooftop volumes.
// The low café and the reader gates open through the setback at v = -10.9.
const windowCuts = openingFrame(-64.65,1.8,1.694,[
  [-4.76,-11.08,15.78,-10.85,-1.16,2.68],
  [-4.79,-10.96,-4.59,-4.5,-.79,2.659],
  [-4.68,-10.94,22.22,-10.86,4.24,19.27],
  [-38.92,-4.60,-4.71,-4.33,-.37,19.27],
  [-38.96,-52.51,-38.91,-4.59,-.24,19.27],
  [-38.91,-52.90,-4.16,-52.50,-.35,19.54],
  [-4.23,-48.92,20.83,-48.51,.28,19.54],
]).cuts;
export function libraryWindows(data) {
  const b = atGround(data,LIBRARY);
  if (!b || !atGround(data,SHERFIELD)) return;
  const cuts = b.openings ??= [];
  if (!cuts.includes(windowCuts[0])) cuts.push(...windowCuts);
}

// Both fascias, window notices, foyer signs and entrance floor share one texture.
function lettering() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  function line(text, x, y, size, colour) {
    ctx.fillStyle = colour;
    ctx.font = '600 ' + size + 'px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(text, x, y);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#234eaa'; ctx.fillRect(0, 0, 1024, 128);
  // The long blue panel uses lighter, narrower lettering than the
  // painted capitals on the neighbouring Sherfield canopy.
  ctx.fillStyle='#ffffff';
  ctx.font='400 62px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(LIBRARY,512,86,514);
  ctx.fillStyle = DARK; ctx.fillRect(0, 128, 1024, 128);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  line('SHERFIELD  BUILDING', 512, 212, 55, '#ffffff');
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    const x = i * 192, ink = i === 0 ? '#233e52' : '#ffffff';
    ctx.fillStyle = ['#b5dace', '#554071', '#283b73'][i];
    ctx.fillRect(x, 256, 192, 256);
    line('IMPERIAL', x + 16, 291, 24, ink);
    ctx.fillStyle = ink; ctx.fillRect(x + 16, 302, 160, 2);
    line('Library', x + 16, 335, 23, ink);
    line('Services', x + 16, 361, 23, ink);
    line(['Collections', 'Study spaces', 'Get support'][i], x + 16, 480, 19, ink);
    ctx.fillStyle = ['#68ab9d', '#af7fba', '#4a76c2'][i];
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 16 + k * 27, 432 - k * 7, 21, 20 + k * 7);
  }
  entranceArtwork(ctx);
  entrancePaving(ctx);
  libraryArtwork(ctx);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: 0xffffff });
}

// Rough exposed aggregate, shared by both library wings and the Imperial
// College Road return. Small pieces of flint and chalk sit in a warm matrix.
// Build once at load time. A mip chain merges the grains at walking distance.
export function concrete() {
  const n=256, pixels=new Uint8Array(n*n*4);
  let seed=4157;
  function rand() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function grain(x,y,r,g,b) {
    const k=((x&255)+(y&255)*n)*4;
    pixels[k]=Math.min(255,r);
    pixels[k+1]=Math.min(255,g);
    pixels[k+2]=Math.min(255,b);
    pixels[k+3]=255;
  }
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const v=137+90*rand();
    grain(x,y,v,v,v-2);
  }
  for(let i=0;i<4300;i++) {
    const x=Math.floor(rand()*n),y=Math.floor(rand()*n);
    const w=1.15+rand()*2.46,h=.8+rand()*1.94, shear=rand()-.5;
    const tone=rand()>.36 ? 189+59*rand() : 62+101*rand();
    for(let j=-3;j<=3;j++) for(let k=-5;k<=5;k++) {
      const r=((k+j*shear)/w)**2+(j/h)**2;
      if(r>.85+rand()*.31) continue;
      const lit=tone+18*j/h+17*(rand()-.5);
      grain(x+k,y+j,lit+4,lit,lit-6);
    }
  }
  const map=new THREE.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.needsUpdate=true;
  const mat=new THREE.MeshLambertMaterial({map,vertexColors:true});
  mat.customProgramCacheKey=()=> 'library-exposed-aggregate-v1';
  mat.onBeforeCompile=shader=>{
    const varying='varying vec3 vPanelMetres;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      // The plans share the same 7 degree axis. Project the broad faces,
      // thin returns and sloping caps at a common real-world grain size.
      vec2 axis=vec2(.9925,-.1223);
      vec2 plan=vec2(dot(position.xz,axis),dot(position.xz,vec2(-axis.y,axis.x)));
      float along=abs(dot(normal.xz,axis))>.6 ? plan.y : plan.x;
      vPanelMetres=vec3(along,abs(normal.y)>.6 ? plan.y : position.y,position.y);
      vMapUv=vPanelMetres.xy/.864;
    `);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 m=vPanelMetres.xy;
      float h=vPanelMetres.z;
      float stain=.48+.21*sin(m.x*18.1+.23*m.y)+.16*sin(m.x*4.63)+.115*cos(m.x*41.3+.018*m.y);
      float wash=.054*sin(m.x*2.1+.13*m.y)+.024*sin(m.y*1.88+m.x*.96);
      float foot=1.-smoothstep(-.55,.5+.39*stain,h);
      float lip=1.-smoothstep(0.,.63,abs(h-3.36));
      diffuseColor.rgb*=1.045+wash-.098*stain-.28*foot-.19*lip*stain;
    `);
  };
  return mat;
}

// Local right, up, out coordinates measured from each elevation, as seen from the lawn.
function frame(batch, x, y, z, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const at = (u, h, v) => ({ x: x + u * c + v * s, y: y + h, z: z - u * s + v * c });
  const box = (hex, u, h, v, sx, sy, sz, turn = 0) =>
    batch.solid.push(part(BOX, hex, { ...at(u, h, v), ry: a + turn, sx, sy, sz }));
  function slab(hex, u, h, v, sx, sy, sz) {
    const g = part(BOX, hex, { ...at(u, h, v), ry: a, sx, sy, sz });
    const uv = PANEL_UV.clone();
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sx * 0.62, uv.getY(k) * sy * 0.62);
    g.setAttribute('uv', uv);
    batch.stone.push(g);
  }
  // Use the world's existing reflection and night-window shader. Keep the transoms in relief.
  function glass(left, right, bottom, top, v, bays, tint = '#304355') {
    const bb = batch.glass, col = rgb(tint);
    const bay = (right - left) / bays, fh = Math.max(2, top - bottom);
    const seed = Math.round(bottom + 2 * x);
    bb.useSpec({ bay, ww: 1, y0: 0, y1: 1, c2: tint });
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const p = at(i ? right : left, j ? top : bottom, v);
      bb.v(p.x, p.y, p.z, s, 0, c, col, (seed + i * bays) * bay, (1.02 + j * 0.96) * fh, fh, 7, fh * 3);
    }
  }
  function sign(row, u, h, v, width, height) {
    const [x0, y0, w, b] = entrancePanel(row) ?? (row < 2 ? [0, row * 128, 1024, 128] : [(row - 2) * 192, 256, 192, 256]);
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      const p = at(u + (i - 0.5) * width, h + (j - 0.5) * height, v);
      batch.positions.push(p.x, p.y, p.z);
      batch.uv.push((x0 + 2 + i * (w - 4)) / 1024, 1 - (y0 + 2 + (1 - j) * (b - 4)) / 1024);
    }
  }
  // Append clear panes together, after the opaque Sherfield and fin-tower
  // glass. Both ranges can then share the same geometry and local datum.
  const pane = batch.windows && ((colour,u,h,v,w,height,depth = 0) => {
    batch.windows.push(() => glass(u-w/2,u+w/2,h-height/2,h+height/2,v+depth/2,1,colour));
  });
  return { box, slab, glass, pane, at, sign, a };
}

function libraryWing(f, left, right, north, top, low) {
  const { box, pane, slab } = f;
  const glass = pane ? (a,b,y,t,v,n,colour) => pane(colour,(a+b)/2,(y+t)/2,v,b-a,t-y) : f.glass;
  const mid = (left + right) / 2, width = right - left;
  const bays = north ? 13 : 18, step = width / bays;
  const cap = north ? 13.4 : 14, glassBase = north ? 16.55 : cap;
  const bronze = '#382e2b', gasket = '#292829', alloy = '#a8ada9';
  const band = (colour, h, v, height, depth) => box(colour, mid, h, v, width, height, depth);
  // The northern ground-storey wall is hidden behind the low café and
  // the lobby. The glazed wall along the planted walk is on the south.
  if (!north) {
    if (!pane) {
      band('#2e2927', 1.85, .03, 4.07, .14);
      band(LIBRARY_GLASS, 1.831, .124, 3.033, .027);
    }
    band(bronze, 3.636, .136, .611, .205);
    band('#201f1e', 3.32, .15, .072, .153);
    band('#514941', .164, .13, .329, .14);
    band('#897d6e', .337, .151, .037, .242);
    // Two secondary closed doors interrupt the rhythm of the lights.
    // Preserve the walkable route to the rounded entrance on the right.
    let edge = left;
    const lights = end => pane(LIBRARY_GLASS,(edge+end)/2,1.831,.124,end-edge,3.033,.027);
    for (let i = 0; i <= bays; i++) {
      const u = left + step * i;
      const sill = pane && i===9 ? 2.49 : .31;
      box(gasket,u,(sill+3.36)/2,.17,.064,3.36-sill,.098);
      if (!low) box('#726865',u-.018,(sill+3.328)/2,.222,.011,3.338-sill,.015);
      if (i !== 9 && i !== 12) continue;
      const pair = i === 12, cx = u + (pair ? .5 : .09) * step;
      const w = pair ? step - .075 : 1.113;
      if (pane) {
        lights(cx-w/2);
        edge=cx+w/2;
        pane(LIBRARY_GLASS,cx,2.92,.1375,w,.85);
        box(bronze,cx,2.417,.176,w,.155,.137);
        box(bronze,cx,.136,.176,w,.272,.137);
      } else box(bronze, cx, 1.249, .176, w, 2.495, .137);
      box('#a29b8f', cx, .083, .223, w, .128, .083);
      box('#1c1d1d', cx, 2.496, .217, w + .093, .127, .096);
      for (let k = 0; k < (pair ? 2 : 1); k++) {
        const span = pair ? .5 * w : w, sign = k ? 1 : -1;
        const x = pair ? cx + sign * .25 * w : cx;
        if (pane) for (const d of [-1,1])
          box(bronze,x+d*(span/2-.029),1.249,.176,.058,2.495,.137);
        (pane || box)(LIBRARY_GLASS, x, pair ? 1.707 : 1.307, .253, span - .115, pair ? 1.274 : 2.069, .027);
        if (pair) box('#4b433b', x, .601, .249, span - .121, .852, .036);
        box('#a3a7a1', x, 1.073, .288, span - .13, .052, .045);
        box('#bbbcb2', x - sign * (span / 2 - .081), 1.197, .304, .026, .49, .044);
      }
    }
    if (pane) lights(right);
  }
  // Narrow vertical slots recessed behind coarse, pale precast panels.
  // Keep the glazing in two storeys so its reflected sky, transoms and
  // light behind the sill are distinct in oblique views along the walk.
  const foot = 4.96, head = cap - 1.06, rise = (head - foot) / 2;
  slab('#d7cfc4', mid, 4.434, .172, width, 1.052, .346);
  slab('#d9d2c8', mid, cap - .53, .172, width, 1.061, .346);
  band('#878077', 3.93, .176, .062, .372);
  band('#f4f0e6', 4.932, .342, .058, .071);
  band('#989388', head + .039, .344, .061, .049);
  band('#423d38', cap - .044, .322, .074, .096);
  for (let j = 0; j < 2; j++) {
    const y = foot + j * rise;
    glass(left, right, y, y + rise, .098, bays, '#253841');
    for (const k of [.23, .73]) band(gasket, y + rise * k, .132, .064, .062);
  }
  band('#494949', foot + rise, .134, .14, .066);
  if (north) glass(left, right, cap, 15.41, .105, bays, '#394c58');
  const tones = ['#d5cbbb', '#e1d8c6', '#dcd4c9', '#e0d9cb', '#d7d0c3'];
  for (let i = 0; i < bays; i++) {
    const leftEdge = left + i * step + (i ? .166 : -.031);
    const rightEdge = left + (i + 1) * step - (i === bays - 1 ? -.031 : .166);
    const x = (leftEdge + rightEdge) / 2, span = rightEdge - leftEdge;
    for (let j = 0; j < 2; j++)
      slab(tones[(3 * i + 2 * j + i % 3) % tones.length], x, foot + (j + .5) * rise,
        .185, span, rise - .022, .36);
    // Fine horizontal concrete joints and warm grey aluminium reveals.
    box('#9b9488', x, foot + rise, .31, span, .023, .089);
    if (i) {
      const u = left + i * step;
      for (const side of [-1, 1]) {
        box('#393635', u + side * .152, (foot + head) / 2, .142, .045, 2 * rise, .126);
      }
      if (!low) {
        box('#a1998e', u, 4.43, .346, .017, .97, .014);
        box('#a9a295', u, cap - .55, .346, .015, .913, .014);
      }
    }
    if (north) {
      slab('#716c64', x, 14.411, .165, span, 1.983, .32);
      if (!low && i) box('#454239', left + i * step, 14.755, .139, .356, .052, .052);
    }
  }
  if (north) {
    slab('#777269', mid, 15.991, .165, width, 1.199, .32);
    band('#4d4e4e', 15.395, .313, .096, .11);
  }
  // The reading rooms have long horizontal curtain walls, two rows to
  // the south and one on top of the darker slotted band to the north.
  const seam = glassBase + 2.68, crown = top - .48;
  const lastRow = north ? glassBase : seam + .12;
  if (!north) {
    glass(left, right, glassBase, seam, .142, bays, '#3a5261');
    band('#9ea5a6', seam, .19, .31, .247);
    band('#d6d9d8', seam + .121, .293, .066, .099);
    band('#525962', seam - .146, .211, .044, .224);
  }
  glass(left, right, lastRow, crown, .142, bays, '#3a5261');
  for (let i = 0; i <= bays; i++) {
    const u = left + i * step, h = crown - glassBase;
    box('#42494e', u, glassBase + h / 2, .192, .071, h, .128);
    if (!low) box(alloy, u, glassBase + h / 2, .269, .032, h, .033);
    if (north && i % 2 === 0) {
      box(alloy, u, top + .55, -.25, .062, 1.1, .072);
      box(alloy, u, top + 1.05, -1.27, .066, .063, 2.1);
    }
  }
  if (north) {
    band(alloy, top + 1.05, -.25, .068, .072);
    if (!low) band('#797e81', top + .54, -.25, .044, .041);
  }
  band('#c9c9c6', top - .221, .135, .51, .432);
  band('#686d6c', crown + .042, .311, .074, .084);
  band('#e2e1da', top - .027, .266, .085, .261);
  band(alloy, glassBase, .177, .123, .452);
  band('#585d5b', glassBase + .087, .188, .054, .128);
}

function forecourt(world, f, batch) {
  const { box, slab, at } = f;
  const low = world.quality === 'low';
  const ground = (u, v) => {
    const p = at(u, 0, v);
    return world.surfaceAt(p.x, p.z) - p.y;
  };
  const obstruction = (u, v, w, d, h, top) => {
    const corners = [[-1,-1], [1,-1], [1,1], [-1,1]].map(([i,j]) => {
      const p = at(u + i*w/2, 0, v + j*d/2);
      return [p.x,p.z];
    });
    const base = at(u,h,v).y;
    world.addCollider(corners, base-.1, base+top);
  };

  // Weathered slats in dark frames, facing the lawn. The shoe on each
  // upright meets the sloping paving, but each seat and rail stays level.
  const timbers = ['#766760','#796d65','#665c56','#877a70','#706762'];
  const cast = '#4c4b4d', edge = '#867f76', vSeat = 2.78;
  for (let i = 0; i < 4; i++) {
    const u = (i-1.5)*1.99, h = ground(u,vSeat)+.091;
    const seat = (col,x,y,z,w,l,d) => box(col,u+x,h+y,vSeat+z,w,l,d);
    for (const x of [-.845,.845]) {
      for (const z of [-.243,.229]) {
        const bottom = ground(u+x,vSeat+z)+.091-h, top = z < 0 ? .936 : .651;
        seat(cast,x,(bottom+top)/2,z,.067,top-bottom+.022,.064);
        seat('#302c29',x,bottom+.018,z,.092,.055,.093);
      }
      seat('#5d5751',x,.65,-.015,.083,.058,.594);
      seat(edge,x,.681,-.015,.076,.018,.58);
      seat(cast,x,.39,0,.065,.057,.52);
    }
    for (const y of [.477,.915]) seat(cast,0,y,-.246,1.77,.069,.066);
    for (let k=0; k<6; k++)
      seat(timbers[(i+k)%5],0,.439,k*.082-.173,1.76,.044,.074);
    const count = low ? 10 : 17;
    for (let k=0; k<count; k++)
      seat(timbers[(i+3*k)%5],(k+.5)*1.6/count-.8,.698,-.243,1.17/count,.381,.036);
    seat('#968676',0,.957,-.242,1.798,.041,.079);
    obstruction(u,vSeat,1.78,.538,h,.974);
  }
  for (const u of [-4.368,4.368]) {
    const h = ground(u,vSeat)+.091;
    box('#444643',u,h+.466,vSeat,.48,.96,.475);
    for (const s of [-1,1]) {
      box('#262926',u,h+.813,vSeat+s*.24,.369,.141,.017);
      box('#9e9e99',u,h+.731,vSeat+s*.244,.411,.024,.031);
      if (!low) for (let k=-3;k<=3;k++) {
        box(timbers[(k+3)%5],u+k*.066,h+.38,vSeat+s*.243,.058,.609,.026);
        box(timbers[(3-k)%5],u+s*.247,h+.38,vSeat+k*.066,.026,.609,.058);
      }
    }
    box('#a2a4a2',u,h+.935,vSeat,.525,.053,.525);
    box('#717470',u,h+.977,vSeat,.42,.031,.434);
    obstruction(u,vSeat,.51,.51,h,.996);
  }

  const shrubs = [];
  const plant = (u,y,v,r,col) => {
    const p = at(u,y,v);
    shrubs.push([p.x,p.y,p.z,r,col]);
  };
  // A short return of planting at the road end. The former border sat
  // on the mapped footpath, obscuring both the path and side doors.
  const greens = ['#687b41','#496137','#43592e','#879048','#566f36'];
  const end = ground(-33,-3.73);
  box('#665c51',-32.29,end+.187,-3.776,7.12,.225,.632);
  box('#453c2c',-32.29,end+.301,-3.78,7.04,.035,.55);
  for (let i=0; i<5; i++) {
    const u = -28.73-(i+.5)*1.424;
    slab(i%3 ? '#ada59a' : '#bcb5aa',u,end+.205,-3.47,1.415,.269,.101);
    box('#d2c9b9',u,end+.342,-3.465,1.414,.034,.132);
  }
  for (const u of [-28.78,-35.8]) slab('#b7b1a8',u,end+.209,-3.769,.098,.28,.644);
  for (let i=0; i<12; i++) {
    const u = -29.05-i*.578;
    plant(u,end+.503+.046*Math.sin(2*i),-3.744+.05*Math.cos(i),.368+.058*Math.cos(i*2.15),greens[i%5]);
    if (i%5===2) for (let j=0; j<4; j++)
      plant(u,end+.844+j*.252,-3.799,.354-.046*j,i===2 ? '#733f3c' : '#2e4e2c');
  }
  obstruction(-32.29,-3.76,7.12,.69,end,1.05);

  // The east retaining wall runs from (-63.1,10.1) to (-60,37.7). Its
  // bearings differ slightly from the building. Use a single level datum
  // for the coping, exposing fewer brick courses where the lawn rises.
  const run = 27.77, skew = -Math.atan2(.315,run);
  const head = ground(-8.43,.518)+.607;
  const vAt = d => .518-.315*d/run;
  const wall = (col,h,v,t,w) => box(col,-8.43-run/2,head+h,vAt(run/2)+v,run,t,w,skew);
  wall('#786e62',-.386,.812,.64,1.614);
  wall('#3c3325',-.105,.821,.086,1.401);
  wall('#55443b',-.099,.068,.068,.204);
  wall('#736254',-.121,1.565,.122,.128);
  // Individual brick faces and arching blades use one set of triangles
  // in the existing solid batch, avoiding hundreds of hidden cube faces.
  const positions = [], colours = [];
  function face(col,...pts) {
    const c=rgb(col);
    for (const p of pts) {
      positions.push(p.x,p.y,p.z);
      colours.push(...c);
    }
  }
  const clay = ['#58483e','#65554c','#594b42','#4e433e','#5f5148'];
  function courses(point,length,count,rows,top) {
    const pitch=length/count;
    for (let j=0; j<rows; j++) {
      const y=top-j*.074;
      for (let k=0; k<count+j%2; k++) {
        const d=(k-(j%2)*.5)*pitch, start=Math.max(d+.005,0), finish=Math.min(d+pitch-.005,length);
        const a=point(start,y), b=point(finish,y), c=point(finish,y-.065), e=point(start,y-.065);
        face(clay[(j*3+k*7+Math.floor(k/4))%5],a,e,c,a,c,b);
      }
    }
  }
  courses((d,y)=>at(-8.43-d,head+y,vAt(d)-.003),run,low ? 62 : 124,7,-.13);
  if (!low) courses((d,y)=>at(-36.2+d,head+y,vAt(run-d)+1.628),run,124,5,-.182);
  courses((v,y)=>at(-8.36,head+y,2.15-v),1.69,8,7,-.064);
  courses((v,y)=>at(-36.27,head+y,.15+v),1.69,8,7,-.064);
  for (let i=0; i<42; i++) {
    const d=(i+.5)*run/42;
    box(i%3 ? '#806f61' : '#89776b',-8.43-d,head-.032,vAt(d)+.066,run/42-.009,.064,.273,skew);
  }
  for (const d of [0,run]) {
    const u=-8.43-d, v=vAt(d);
    box('#76695d',u,head-.354,v+.788,.126,.591,1.696);
    box('#827365',u,head-.032,v+.788,.159,.064,1.696);
  }
  // At the north end the three plaza steps turn into the stone return.
  const joint=ground(-8.43,.518)+.467;
  slab('#a69f92',-8.53,joint-.269,2.762,.255,.465,1.21);
  slab('#c7c0b4',-8.53,joint-.036,2.762,.303,.072,1.21);
  const returnTop=at(-8.53,joint,2.762);
  world.addPlatform({ x:returnTop.x,z:returnTop.z,a:-f.a,hu:.152,hv:.605,y:returnTop.y });
  const boundary = [[0,-.042],[run,-.042],[run,1.619],[0,1.619]].map(([d,v])=>{
    const p=at(-8.43-d,0,vAt(d)+v);
    return [p.x,p.z];
  });
  const yBase=at(0,head,0).y;
  world.addCollider(boundary,yBase-.7,yBase+.69);

  function tussock(u,v,index) {
    const n=low ? 13 : 29;
    for (let k=0;k<n;k++) {
      const a=index*7.19+k*2.4, c=Math.cos(a), s=Math.sin(a);
      const reach=.32+.15*Math.sin(4.3*k+index);
      const tip=.485+.161*Math.sin(a*3.41)+.081*Math.cos(index);
      const root=at(u+.124*c,head-.068,v+.065*s);
      const end=at(u+reach*c,head+tip,v+reach*s);
      const w=low ? .03 : .015;
      const bend=i=>at(u+.61*reach*c+i*s*w,head+tip*.73+.153,v+.61*reach*s-i*c*w);
      const l=bend(-1), r=bend(1);
      face(k%2 ? '#88833a' : '#969443',root,l,r,r,l,root);
      face(k%3 ? '#c6b768' : '#d9ca8d',l,end,r,r,end,l);
    }
  }
  for (let i=0; i<44; i++) {
    const d=(i+.5)*run/44;
    for (let j=0; j<2; j++) {
      const u = -8.43-d+.076*Math.sin(2*i+j);
      const v = vAt(d)+.32+j*.814+.104*Math.cos(i*2.26);
      const r = .507+.09*Math.sin(3*i+j);
      const tall = j===1 && i%7===3;
      plant(u,head+.086+.075*Math.sin(i+j),v,r,greens[(Math.floor(i/4)+j)%5]);
      if (tall) for (let k=0;k<3;k++)
        plant(u,head+.331+.19*k,v,.394-.057*k,i%2 ? '#733f3c' : '#325337');
      if (j===0 && i%4===0) tussock(u,v+.015,i);
      else if (!low && j===0) for(let k=0; k<2; k++)
        plant(u+.167*k,head+.31+.062*Math.sin(i*k),v-.177,.116,i%4===3 ? '#b6aa88' : '#92a454');
    }
  }
  const faces=new THREE.BufferGeometry();
  faces.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  faces.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  faces.computeVertexNormals();
  batch.solid.push(faces);
  world.addShrubs(shrubs);
}

function sherfield(batch, world, b) {
  const base = world.surfaceAt(-46, -21);
  const face=frame(batch,-72,base,-19.7,SHERFIELD_ANGLE);
  const { box, slab, at, a, pane }=face;
  const glass=pane?(l,r,b,t,v)=>pane('#708891',(l+r)*.5,(b+t)*.5,v,r-l,t-b):face.glass;
  const length = Math.hypot(97.4, 12), mid = length / 2;
  const top = Math.max(...world.data.buildings.filter(p => p.fs === b.fs && p.m && p.m < b.h)
    .map(p => p.h + (p.b || 0)), (b.b || 0) + b.h);
  const cap = top - base;
  // The stepped raster outline of the upper storey is set behind a straight curtain wall.
  if (!world.data.libraryRooms) box('#74777a', mid, cap - 1.99, -1.75, length, 4.14, 3.49);
  box('#a5a5a1', mid, cap - 0.056, -2, length, 0.14, 4.45);
  slab('#cac7bc', mid, cap - 0.36, 0.09, length, 0.77, 0.45);
  const head = cap - 0.72, sill = 8.26, step = (head - sill) / 3;
  for (let i = 0; i < 3; i++) {
    const h = sill + step * i;
    glass(0, length, h + 0.63, h + step - 0.5, 0.071, 64);
    box('#35414a', mid, h + 0.07, 0.068, length, 1.12, 0.135);
    for (const y of [h + 0.63, h + 1.77, h + step - 0.5]) box('#8d9398', mid, y, 0.129, length, 0.046, 0.12);
  }
  box(CHARCOAL, mid, head - 0.21, 0.081, length, 0.44, 0.18);
  const bay = length / 64;
  for (let i = 0; i <= 64; i++) {
    const u = bay * i;
    box('#49525b', u, (head + sill) / 2, 0.17, 0.11, head - sill, 0.22);
    if (world.quality !== 'low') box('#aaa7a1', u, (head + sill) / 2, 0.285, 0.049, head - sill, 0.035);
  }
  // The single projecting balcony interrupts the top row near the library.
  const centre = bay * 17.5;
  slab('#c9c7be', centre, head - step + 0.59, 1.64, bay * 5, 1.34, 0.18);
  box('#827f76', centre, head - step, 0.78, bay * 5, 0.21, 1.83);
  for (const d of [-1, 1]) box('#aaa79e', centre + d * (bay * 2.5 - 0.08), head - step + 0.6,
    0.85, 0.16, 1.3, 1.6);
  // Projecting ribbon windows over the existing recessed colonnade. The lower ventilators open out.
  const start = bay * 4, w = length - start, m = start + w / 2;
  if(!pane)box('#686964', m, 6.1, 0.31, w, 4.08, 0.74);
  glass(start, length, 4.19, 4.97, 0.698, 60);
  glass(start, length, 5.54, 7.99, 0.7, 60);
  slab('#bfbaae', m, 8.18, 0.53, w, 0.53, 1.18);
  box('#efeeeb', m, 4.03, 0.42, w, 0.34, 0.93);
  box('#e9e9e6', m, 5.32, 0.44, w, 0.77, 0.93);
  box(ALLOY, m, 7.46, 0.75, w, 0.085, 0.18);
  glass(0, start, 4.16, 8.28, 0.07, 4);
  for (let i = 0; i <= 60; i++) {
    const u = start + bay * i;
    box(ALLOY, u, 6.86, 0.75, 0.068, 2.33, 0.15);
    box('#7f8c92', u, 4.54, 0.75, 0.055, 0.75, 0.12);
    if (i % 4 === 1) {
      box('#3b4248', u + bay / 2, 4.56, 0.75, bay - 0.065, 0.68, 0.086);
      if (world.quality !== 'low') for (let j = 0; j < 7; j++) {
        box('#7d888e', u + bay / 2, 4.28 + 0.091 * j, 0.813, bay - 0.08, 0.029, 0.047);
      }
    }
    if (i % 5 === 0) batch.lights.push(part(BOX, '#fff3dc', {
      ...at(u - 0.52, 4.01, -1.13), ry: a, sx: 0.62, sy: 0.043, sz: 0.2,
    }));
  }
}

export function buildLawn(world, data) {
  const group = new THREE.Group();
  group.name = 'Queen’s Lawn and Dangoor Plaza';
  const b = atGround(data, LIBRARY), sh = atGround(data, SHERFIELD);
  if (!b || !sh) return group;
  const batch = { solid: [], stone: [], lights: [], glass: new BuildingBuilder(), positions: [], uv: [] };
  if (data.libraryRooms) batch.windows = [];
  const low = world.quality === 'low';
  const base = world.surfaceAt(-64.45, 1.8), top = (b.b || 0) + b.h - base;
  const bay = frame(batch, -64.65, base, 1.8, 1.694);
  buildLibraryEntrance(world, batch, bay, low, group, frame);
  const wing = (x, z, dx, dz, north) => {
    const f = frame(batch, x, base, z, Math.atan2(-dz, dx));
    libraryWing(f, 0, Math.hypot(dx, dz), north, top, low);
  };
  wing(-64.4, 41, -4, -34, false);
  wing(-74.9, 7.8, -3.3, -26.74, true);
  buildLibraryScreen(group, batch, bay, frame, low);
  const finish = buildSherfieldEntrance(world, batch, frame, bay);
  forecourt(world, bay, batch);
  sherfield(batch, world, sh);
  const add = (name, geometry, material, cast) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.castShadow = cast && !low;
    group.add(mesh);
  };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(batch.positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2));
  geo.computeVertexNormals();
  const text = lettering();
  const lamp = new THREE.MeshLambertMaterial({ color: '#e2dfd2', emissive: '#ffebbe' });
  add('Window frames, fins and benches', mergeParts(batch.solid), finish, true);
  add('Aggregate panels', mergeParts(batch.stone), concrete(), true);
  const count = batch.glass.vertexCount;
  if (batch.windows) for (const append of batch.windows) append();
  const glazing = batch.glass.geometry();
  if (batch.windows) {
    glazing.addGroup(0,count,0);
    glazing.addGroup(count,batch.glass.vertexCount-count,1);
  }
  add('Glazing', glazing, batch.windows ? [world.buildingMat, readingGlass(low)] : world.buildingMat, false);
  add('Library and Sherfield signs', geo, text, false);
  add('Colonnade lighting', mergeParts(batch.lights), lamp, false);
  world.nightHooks.push(n => {
    text.emissiveIntensity = 0.22 + 0.76 * n;
    lamp.emissiveIntensity = 0.42 + 0.8 * n;
  });
  return group;
}
