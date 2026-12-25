// Beit Hall and the Union Building. +X runs along the south wall, +Z faces
// Prince Consort Road. The footpath node, not the midpoint of a wall segment,
// fixes the centre of the passage. See docs/beit.md for photographs and scale.
import * as THREE from 'three';
import { roomPane, sashGlass } from './glazing.js';
import { BuildingBuilder, FlatBuilder, SURF, ringOf, rgb } from './geom.js';

const PORTLAND = '#dfd7c6', LIGHT = '#f2ecdc', SHADOW = '#978d81', IRON = '#25282b';
const RED = '#ac5138', BROWN = '#974931', WHITE = '#eeeae1', OAK = '#9e6338';
const OX = -81.9, OZ = -171.4, A = Math.atan2(4, 39.8);
const C = Math.cos(A), S = Math.sin(A), DEPTH = 10.53, R = 1.72;
const at = (x, z) => [OX + x * C + z * S, OZ - x * S + z * C];

// Indexed flat faces keep the hundreds of leaded lights and individual stone
// blocks in a handful of draw calls. Coordinates are relative to a wall frame.
class Faces {
  constructor() {
    this.p = []; this.col = []; this.index = []; this.uv = [];
  }
  face(colour, points, uv) {
    const k = this.p.length / 3, c = rgb(colour);
    for (const p of points) { this.p.push(...p); this.col.push(...c); }
    for (let i = 2; i < points.length; i++) this.index.push(k, k + i - 1, k + i);
    if (uv) this.uv.push(...uv);
  }
  addTo(group, material, name, cast = true) {
    if (!this.index.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    if (this.uv.length) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.index);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
}

// A repeating 16-course red brick texture. Generated locally,
// including mip levels, so the very fine mortar joints fade away in the distance.
function brickMaterial() {
  const n = 256, pixels = new Uint8Array(n * n * 4);
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const x = (col + 16 * (Math.floor(row / 16) % 2)) % n;
      const variation = Math.sin(17 * Math.floor(x / 32) + 29 * Math.floor(row / 16));
      const tone = x % 32 < 2 || row % 16 < 2 ? 248 : 187 + 19 * variation;
      pixels.set([tone, tone, tone, 255], (row * n + col) * 4);
    }
  }
  const map = new THREE.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map, vertexColors: true });
}

export function buildBeit(world, data) {
  const group = new THREE.Group();
  group.name = 'Beit Quadrangle';
  const hall = data.buildings.find(b => !b.m && data.facades?.[b.fs]?.name === 'Beit Hall');
  if (!hall) return group;
  const base = world.heightAt(OX, OZ);
  const roof = (hall.b || 0) + hall.h - base;
  group.position.set(OX, base, OZ);
  group.rotation.y = A;

  const signs = new Faces();
  const solid = new Faces(), bricks = new Faces(), lit = new Faces(), trim = new Faces();
  let point;
  const frame = (x, z, a = 0, h = 0) => {
    const c = Math.cos(a), s = Math.sin(a);
    point = (u, y, v) => [x + u * c + v * s, h + y, z - u * s + v * c];
  };
  // Original graphic treatments for the building plaque and Union posters.
  // One texture shared by all the signs, also used for the banner lamps.
  function sign(index,x,y,z,w,h) {
    const a = x-w/2, b = x+w/2, d = y-h/2, e = y+h/2;
    const l = (index+0.003)/4, r = (index+0.997)/4;
    signs.face('#ffffff',[point(a,d,z),point(b,d,z),point(b,e,z),point(a,e,z)],[l,0,r,0,r,1,l,1]);
  }
  function panel(col, x, y, z, w, h, batch = solid) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2;
    batch.face(col, [point(a,d,z), point(b,d,z), point(b,e,z), point(a,e,z)],
      batch === bricks ? [a/1.84,d/1.24,b/1.84,d/1.24,b/1.84,e/1.24,a/1.84,e/1.24] : null);
  }
  function box(col, x, y, z, w, h, depth, batch = solid) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2, f = z - depth / 2, g = z + depth / 2;
    const q = [point(a,d,g),point(b,d,g),point(b,e,g),point(a,e,g),
      point(a,d,f),point(b,d,f),point(b,e,f),point(a,e,f)];
    for (const face of [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[4,0,3,7],[1,5,6,2]]) {
      batch.face(col, face.map(i => q[i]));
    }
  }
  function stroke(col,x1,y1,x2,y2,z,w) {
    const a = Math.atan2(y2-y1,x2-x1), dx = Math.sin(a)*w/2, dy = Math.cos(a)*w/2;
    trim.face(col,[point(x1+dx,y1-dy,z),point(x2+dx,y2-dy,z),point(x2-dx,y2+dy,z),point(x1-dx,y1+dy,z)]);
  }
  function disc(col,x,y,z,r,full = true, batch = trim) {
    const n = full ? 24 : 12;
    batch.face(col, Array.from({length:n + (full ? 0 : 1)}, (_,i) =>
      point(x + r*Math.cos(i*Math.PI/12), y + r*Math.sin(i*Math.PI/12), z)));
  }
  function arch(col,x,y,z,r,width,n = 15,joints = false) {
    for (let i=0; i<n; i++) {
      const a = i*Math.PI/n, b = (i+1)*Math.PI/n;
      const p = (t,l) => point(x+l*Math.cos(t), y+l*Math.sin(t), z);
      const t = r + width * (joints && i === (n-1)/2 ? 1.5 : 1);
      solid.face(joints && i % 2 ? PORTLAND : col,[p(a,r),p(a,t),p(b,t),p(b,r)]);
      if (joints) stroke(SHADOW,x+r*Math.cos(a),y+r*Math.sin(a),x+t*Math.cos(a),y+t*Math.sin(a),z+0.01,0.018);
    }
  }
  function keystone(x,y,depth) {
    const wedge=(d,w,h)=>[point(x-w*.71,y,d),point(x+w*.71,y,d),
      point(x+w,y+h,d),point(x-w,y+h,d)];
    const front=wedge(depth,.281,.746),rear=wedge(.139,.306,.79);
    for(let i=0;i<4;i++)solid.face(i===2 ? LIGHT : SHADOW,[rear[i],rear[(i+1)%4],front[(i+1)%4],front[i]]);
    solid.face('#d0c9bd',front);
    box('#c2b9ac',x,y+.64,depth,.563,.108,.141);
    box('#aba399',x,y+.529,depth,.492,.074,.064);
    disc('#aea597',x,y+.263,depth+.011,.133);
    disc(PORTLAND,x,y+.27,depth+.022,.096);
  }
  // White joinery with projecting sills and a mix of lit and unlit rooms.
  function sash(x,y,z,w,h,cols = 3,rows = 4,frameCol = WHITE,head = false) {
    const mid = y+h/2, seed = Math.sin(x*7.7+y*19.6);
    const pane = y>12 ? (seed<-0.2 ? '#617380' : '#728697') : (seed<-0.3 ? '#34404a' : '#495965');
    panel('#473931',x,mid,z,w+0.11,h+0.12);
    panel(frameCol,x,mid,z+0.02,w,h);
    panel(roomPane(pane,seed>0.24),x,mid,z+0.04,w-0.12,h-0.12,lit);
    if (y>4 && seed< -0.74 && !head) {
      // A minority of residences have blinds drawn or curtains at the sides.
      const drop = h*(0.22 + (1+seed)*1.2);
      panel('#aaa798',x,y+h-drop/2-0.056,z+0.047,w-0.12,drop,trim);
    }
    if (cols>=4 && w>=1.5) {
      // Protruding stone mullions separate groups of smaller leaded lights.
      const panels = w>2.7 ? 4 : 2;
      for (let k=1;k<panels;k++) box(frameCol,x+w*(k/panels-0.5),mid,z+0.063,0.082,h,0.073);
      box(frameCol,x,y+h*0.66,z+0.071,w,0.08,0.081);
    }
    for (let j=1; j<cols; j++) panel(frameCol,x+w*(j/cols-0.5),mid,z+0.052,j%2===0 ? 0.053 : 0.027,h,trim);
    for (let j=1; j<rows; j++) panel(frameCol,x,y+h*j/rows,z+0.058,w,j===Math.floor(rows/2) ? 0.068 : 0.028,trim);
    if (head) {
      disc(roomPane(pane,seed>0.24),x,y+h,z+0.04,w/2,false,lit);
      arch(frameCol,x,y+h,z+0.065,w/2-0.06,0.065);
      panel(frameCol,x,y+h,z+0.07,w,0.06,trim);
      for (let k=1;k<=Math.floor(w/1.22);k++) {
        const dy = k*0.43, span = 2*Math.sqrt((w/2)**2-dy*dy);
        panel(frameCol,x,y+h+dy,z+0.069,span,0.028,trim);
      }
      for (let j=1;j<cols;j++) {
        const dx = w*(j/cols-0.5), dh = Math.sqrt(w*w/4-dx*dx);
        panel(frameCol,x+dx,y+h+dh/2,z+0.07,0.036,dh,trim);
      }
    }
    box(PORTLAND,x,y-0.04,z,w+0.16,0.09,0.23);
  }

  // Retain the survey outline on the outer and service walls. The five
  // elevations below replace the automatic windows on the public faces.
  const ring = ringOf(hall.r[0]);
  // Snap the corners by location so a rotated OSM ring, or another vertex
  // introduced along the frontage, cannot put a wall across the arch again.
  function corner(u,v) {
    const [x,z] = at(u,v);
    const dist = i => Math.hypot(ring[i][0]-x,ring[i][1]-z);
    const k = ring.reduce((best,_,i) => dist(i)<dist(best) ? i : best,0);
    ring[k] = [x,z];
    return k;
  }
  const west = corner(-39.13,0), east = corner(37.37,0);
  const westWing = corner(-18.74,-DEPTH-35.98), eastWing = corner(21.26,-DEPTH-29.25);
  const left = corner(-18.74,-DEPTH), right = corner(21.26,-DEPTH);
  const shell = new BuildingBuilder();
  shell.useSpec(data.facades[hall.fs]);
  for (const [first,last] of [[west,westWing],[eastWing,east]]) {
    for (let i=first; i!==last; i=(i+1)%ring.length) {
      shell.walls([ring[i],ring[(i+1)%ring.length]],(hall.b || 0)-0.2,base+roof,rgb(RED),7,3.8,base);
    }
  }
  const surface = ring.slice();
  // Trim the rear roof edge back from the slate slope over the dormers.
  surface[left] = at(-18.74,-7.95);
  surface[right] = at(21.26,-7.95);
  shell.flat([surface],base+roof,rgb('#8b8582'));
  world.addBuilt(shell);

  // Stone openings at either end of the vault, cut through the actual walls.
  const spring = 3.36;
  function gate(inside) {
    const top = inside ? 6 : 6.8, colour = inside ? RED : PORTLAND;
    const skin = inside ? bricks : solid;
    const left = inside ? 21.26 : 39.13, right = inside ? 18.74 : 37.37;
    for (const s of [-1,1]) {
      const width = s<0 ? left : right;
      panel(colour,s*(width+R)/2,(top-2)/2,0,width-R,top+2,skin);
      for (let k=0; k<9; k++) {
        const y = (k+0.5)*spring/9;
        if (inside || k%2===0) box(inside ? LIGHT : '#cec4b0',s*(R+0.28),y,0.07,k%2 ? 0.5 : 0.6,spring/9-0.021,0.2);
      }
    }
    for (let k=0; k<24; k++) {
      const p = t => point(R*Math.cos(t),spring+R*Math.sin(t),0);
      const a = k*Math.PI/24, b = (k+1)*Math.PI/24;
      solid.face(colour,[p(b),p(a),point(R*Math.cos(a),top,0),point(R*Math.cos(b),top,0)]);
    }
    arch(inside ? LIGHT : '#cfc4ae',0,spring,0.13,R,inside ? 0.46 : 0.55,15,true);
    if (!inside) {
      keystone(0,spring+R-.063,.362);
      // Plaque to the west, raised imposts either side of the vault.
      disc('#91877a',-3.053,2.196,.044,.414);
      disc('#23262e',-3.053,2.196,.068,.382);
      panel('#ae3541',-3.053,2.287,.079,.616,.069,trim);
      for(let k=0;k<3;k++)panel(WHITE,-3.053,2.174-k*.065,.085,.393-k*.05,.023,trim);
      for(const s of [-1,1]){
        box('#aaa397',s*2.012,.289,.144,.667,.581,.359);
        box('#b6b0a5',s*2.012,.612,.146,.735,.116,.399);
        box(SHADOW,s*2.013,spring-.136,.134,.661,.07,.255);
        box('#d0ccc3',s*2.014,spring-.052,.16,.773,.131,.391);
      }
      // Black radial fanlight above the open leaves.
      for(const r of [.39,.477,1.302,1.436])arch(IRON,0,spring,.039,r,.035,28);
      for(let j=0;j<18;j++){
        const a=(j+.5)*Math.PI/18;
        const x=1.369*Math.cos(a), y=spring+1.369*Math.sin(a);
        disc('#252626',x,y,.057,.062);
        disc('#998870',x,y,.058,.031);
      }
      for (let j=1;j<18;j++) {
        const t = j*Math.PI/18;
        stroke(IRON,0,spring,R*Math.cos(t),spring+R*Math.sin(t),0.01,0.026);
      }
      arch(IRON,0,spring,0.02,R-0.17,0.04);
      disc(IRON,0,spring,0.035,0.27,false);
      box(IRON,0,spring,0,2*R,0.08,0.13);
      box(SHADOW,3.05,2.03,0.055,1.05,1.18,0.08);
      panel('#ede8e1',3.05,2.03,0.11,0.99,1.12);
      sign(0,3.05,2.03,0.12,0.99,1.12);
      frame(0,0,Math.PI);
      for (let j=1;j<18;j++) {
        const t=j*Math.PI/18;
        stroke(IRON,0,spring,R*Math.cos(t),spring+R*Math.sin(t),0.01,0.026);
      }
      arch(IRON,0,spring,0.02,R-0.17,0.04);
      disc(IRON,0,spring,0.035,0.27,false);
      frame(0,0);
    }
  }

  // Prince Consort Road. A low row of roundels alternates with arched lights,
  // beneath red brick and three stone orders crowned with triangular pediments.
  frame(0,0);
  gate(false);
  // The 1 m last-return survey shows two raised end blocks.
  // Their lower rear ledges are inferred from the photograph looking west.
  for (const [x,z,w,d,level] of [[-37.06,-5.19,3.9,6.3,25.3],[33.15,-6.27,3.96,7.4,26.1]]) {
    const height = level - (hall.b ? base+roof : 22.65);
    box('#984633',x,roof+height/2-0.04,z,w,height+0.08,d);
    panel(RED,x,roof+height/2,z+d/2+0.01,w,height,bricks);
    box(SHADOW,x,roof+height-0.17,z,w+0.15,0.18,d+0.15);
    box('#565553',x,roof+height-0.03,z,w+0.27,0.12,d+0.29);
  }
  for (const x of [-26.4,28.3]) {
    box('#746f6a',x,roof+0.085,-23.95,0.19,0.19,28.5);
    for (const side of [-1,1]) box('#77746d',x+side*5.76,roof+0.11,-23.95,0.17,0.24,28.5);
  }
  // Ashlar joints, with small tonal differences from block to block.
  for (let i=0;i<16;i++) {
    const y = -0.49 + i*0.458;
    for (const side of [-1,1]) {
      const len = side===1 ? 37.37 : 39.13;
      for (let k=0; k<32; k++) {
        const x = R+0.59 + k*1.18 + (i%2)*0.59;
        if (x+0.59>len) continue;
        const col = ['#cfcbc3','#c7c3ba','#d4d0c8','#cdc8c0'][(k*7+i*13+Math.floor(k*i/3))%4];
        panel(col,x*side,y,0.013,1.167,0.444,trim);
      }
    }
  }
  panel('#b05d49',-0.88,(6.8+roof)/2,0,76.5,roof-6.8,bricks);
  for (const [y,h,d] of [[6.8,0.19,0.36],[8.21,0.24,0.22],[15.58,0.3,0.24],[roof-1.02,0.4,0.4],[roof,0.14,0.31]]) {
    box(y===roof ? IRON : PORTLAND,-0.88,y,0.05,76.5,h,d);
  }
  for (const s of [-1,1]) {
    for (let k=1; k<=2; k++) {
      const x = s*k*8.4;
      sash(x,1.73,0.06,3.16,1.75,6,3,WHITE,true);
      arch('#c0baaf',x,3.48,0.16,1.65,0.54,13,true);
      keystone(x,5.08,.277);
      box('#877f75',x,1.532,.124,3.67,.126,.288);
      box('#d3cec5',x,1.631,.144,3.79,.125,.346);
      for(const s of [-1,1])box('#c3bdb2',x+s*1.875,3.425,.126,.638,.146,.317);
      for (const d of [-1,1]) for (let j=0;j<3;j++) box('#cbbfab',x+d*1.94,1.75+0.75*j,0.065,0.53,0.34,0.13);
    }
    for (let k=0;k<3;k++) {
      const x=s*(k+0.5)*8.4;
      disc('#ada699',x,4.5,.025,.854);
      disc('#d9d5cd',x,4.5,.032,.79);
      disc('#4a535a',x,4.5,0.045,0.71);
      for (const r of [0.16,0.58,0.7]) for (const sign of [-1,1]) {
        for (let j=0;j<12;j++) {
          const t=j*Math.PI/12, b=(j+1)*Math.PI/12;
          stroke(WHITE,x+r*Math.cos(t),4.5+sign*r*Math.sin(t),x+r*Math.cos(b),4.5+sign*r*Math.sin(b),0.06,0.035);
        }
      }
      for (let j=0;j<8;j++) stroke(WHITE,x,4.5,x+0.7*Math.cos(j*Math.PI/4),4.5+0.7*Math.sin(j*Math.PI/4),0.07,0.026);
      if (k===0) sash(x,1.08,0.04,0.68,1.73,3,3);
    }
    for (let j=0;j<5;j++) {
      const x=s*(23.85+j*2.92);
      if (j===2) {
        box(SHADOW,x,1.69,0.1,1.97,3.76,0.21);
        box('#5d3223',x,1.61,0.23,1.54,3.45,0.12);
        box(PORTLAND,x,3.66,0.17,2.11,0.16,0.54);
      } else sash(x,1.72,0.05,1.34,2.97,3,4);
    }
    for (let j=1;j<=12;j++) {
      const x=s*(j+0.5)*2.92;
      sash(x,6.99,0.04,1.14,0.77,2,2);
      if (Math.abs(Math.abs(x)-29.2)<2.8) continue;
      for (const y of [9.18,12.75,15.83]) sash(x,y,0.04,1.19,y>15 ? 1.77 : 2.22);
    }
  }
  sash(0,6.99,0.04,1.14,0.77,2,2);
  for (const x of [-29.2,0,29.2]) {
    box(PORTLAND,x,12.42,0.21,5.96,7.76,0.42);
    sash(x,9.15,0.44,1.31,2.09);
    sash(x,12.18,0.44,1.31,1.55,3,3,WHITE,true);
    for (const s of [-1,1]) {
      box('#c9c0ae',x+s*2.42,12.17,0.64,0.66,5.91,0.57);
      const u = x+s*1.58;
      for (let k=0;k<12;k++) {
        const p = (i,y)=>point(u+0.31*Math.cos(i*Math.PI/6),y,0.89+0.31*Math.sin(i*Math.PI/6));
        solid.face(LIGHT,[p(k,9.17),p(k,15.13),p(k+1,15.13),p(k+1,9.17)]);
      }
      for (const v of [u,x+s*2.42]) {
        for (const y of [9.21,15.1,15.46]) box(PORTLAND,v,y,0.85,0.85,0.15,0.86);
        for (const t of [-1,1]) disc('#c8beac',v+0.22*t,15.28,1.27,0.18);
      }
      box(PORTLAND,x+s*2.05,8.75,0.72,1.98,0.69,0.87);
      box(LIGHT,x+s*2.06,15.89,0.78,2.02,0.68,1.01);
    }
    for (let j=-4;j<=4;j++) box(LIGHT,x+j*0.22,8.76,0.83,0.11,0.57,0.15);
    for (const y of [8.39,9.11]) box(PORTLAND,x,y,0.74,6.16,0.2,1.24);
    solid.face('#b1a594',[point(x-3.13,16.14,0.82),point(x+3.13,16.14,0.82),point(x,17.63,0.82)]);
    for (const s of [-1,1]) {
      stroke(LIGHT,x,17.61,x+s*3.18,16.08,1.35,0.26);
      stroke(IRON,x,17.76,x+s*3.2,16.23,1.37,0.068);
    }
    disc(SHADOW,x,15.68,0.94,0.78);
    disc(PORTLAND,x,15.68,0.96,0.64);
    // The crest is a relief silhouette. The fine heraldic carving is omitted.
    solid.face('#b8ae99',[point(x,15.15,0.98),point(x+0.37,15.49,0.98),point(x+0.37,16.04,0.98),
      point(x-0.37,16.04,0.98),point(x-0.37,15.49,0.98)]);
    for (const y of [15.52,15.66,15.8]) panel(LIGHT,x,y,1.01,0.52,0.045,trim);
    panel(LIGHT,x,15.66,1.02,0.067,0.58,trim);
  }

  // Vault soffit. The model has a continuous arched bore, open gates folded
  // against both walls and a matching collision corridor through the footprint.
  world.addPassage(at(0,1.05),at(0,-DEPTH-1.05),R-0.19,base+spring+0.35);
  for (let i=0;i<24;i++) {
    const p = (k,z) => point(R*Math.cos(k*Math.PI/24),spring+R*Math.sin(k*Math.PI/24),z);
    solid.face('#cfc6b3',[p(i,0),p(i+1,0),p(i+1,-DEPTH),p(i,-DEPTH)]);
  }
  for (const s of [-1,1]) {
    frame(s*R,-DEPTH/2,-s*Math.PI/2);
    panel('#a89a86',0,1.38,0,DEPTH,spring+0.6);
    for (let j=0;j<8;j++) {
      box('#c4b6a0',0,0.21+j*0.42,0.015,DEPTH,0.404,0.041);
    }
    for (const side of [-1,1]) {
      const x = side*(DEPTH/2-1.01);
      for (let j=-5;j<=5;j++) box(IRON,x+0.171*j,1.41,0.11,0.038,2.45,0.04);
      for (const y of [0.36,2.62]) box(IRON,x,y,0.111,1.84,0.081,0.041);
      box(IRON,side*2.8,3.13,0.11,0.45,0.23,0.22);
      panel('#e9dcc7',side*2.8,3.12,0.225,0.33,0.13,lit);
    }
    box('#897865',0,1.58,0.05,2.2,2.93,0.05);
    box(LIGHT,0,3.14,0.08,2.43,0.19,0.12);
    if (s>0) {
      panel('#514738',0,1.92,0.09,1.14,1.36);
      disc('#b09261',0,2.11,0.10,0.29);
      for (let j=0;j<3;j++) panel('#bcaa87',0,1.71-j*0.10,0.103,0.78-j*0.113,0.026,trim);
    }
  }

  // Looking south from the court. Two tall gables punctuate the row of
  // paired dormers. The central four-light windows sit over the arch.
  frame(0,-DEPTH,Math.PI);
  gate(true);
  const eaves = roof-3.38;
  panel(RED,-1.26,(6+eaves)/2,0,40,eaves-6,bricks);
  solid.face('#656c6c',[point(-21.26,eaves,0),point(18.74,eaves,0),point(18.74,roof,-2.58),point(-21.26,roof,-2.58)]);
  for (let i=0;i<13;i++) {
    const y = i/13;
    box('#737b79',-1.26,eaves+y*3.38, -y*2.58+0.02,40,0.043,0.08);
  }
  box('#6b5c52',-1.26,eaves-0.02,0.04,40,0.17,0.32);
  for (let j=-4;j<=4;j++) {
    const x = j*4.04, peak = Math.abs(j)===3;
    const w = j===0 ? 3.13 : peak ? 2.51 : 1.63, n = j===0 ? 8 : peak ? 6 : 4;
    if (j!==0) sash(x,1.01,0.075,w,2.98,n,5);
    for (const y of [5.53,8.97,12.81]) sash(x,y,0.075,w,y<6 ? 1.96 : 2.48,n,5);
    if (peak) {
      panel(RED,x,eaves+0.41,0.06,5.06,0.85,bricks);
      solid.face(RED,[point(x-2.53,eaves+0.81,0.06),point(x+2.53,eaves+0.81,0.06),point(x,roof+0.36,0.06)]);
      for (const s of [-1,1]) stroke(PORTLAND,x,roof+0.38,x+s*2.64,eaves+0.72,0.12,0.14);
      sash(x,eaves+0.18,0.12,1.57,1.84,4,4);
    } else {
      box('#6b4337',x,eaves+0.9,-0.83,2.11,1.87,1.54);
      box('#47494b',x,eaves+1.93,-0.81,2.32,0.18,1.94);
      sash(x,eaves+0.14,0.04,1.72,1.56,4,3);
    }
  }
  for (const s of [-1,1]) {
    box(IRON,6.33*s,eaves/2,0.14,0.12,eaves,0.13);
    box(IRON,6.33*s,eaves-0.77,0.14,0.31,0.32,0.25);
  }

  // Residential wings. Alternating wide and narrow windows, raised doorway,
  // projecting bays with little pediments, later metal-framed roof glazing.
  for (const side of [-1,1]) {
    const extent = side===-1 ? 35.98 : 29.25;
    frame(side===-1 ? -18.74 : 21.26,-DEPTH-extent/2,-side*Math.PI/2);
    panel(RED,0,(roof-3)/2,0,extent,roof+3,bricks);
    const bays = side===-1 ? 9 : 7;
    const pitch = extent/bays;
    const sill = roof-3.8;
    for (const y of [9.03,12.87,sill]) box(PORTLAND,0,y,0.05,extent,0.21,0.28);
    for (let j=0;j<bays;j++) {
      const x = (j-(bays-1)/2)*pitch, narrow = j%2===1;
      const w = narrow ? 1.66 : 2.74;
      if (narrow) {
        panel('#9f4831',x,7.91,0.11,pitch-0.57,15.85,bricks);
        solid.face(RED,[point(x-1.77,sill,0.14),point(x+1.77,sill,0.14),point(x,sill+1.37,0.14)]);
        for (const s of [-1,1]) stroke(LIGHT,x,sill+1.44,x+1.78*s,sill,0.25,0.135);
      }
      const z = narrow ? 0.2 : 0.05;
      if (j===1) {
        box(PORTLAND,x,1.64,0.22,2.78,3.83,0.26);
        sash(x,0.07,0.37,1.73,2.02,4,4,OAK,true);
        box('#2d3538',x,3.14,0.35,2.32,0.32,0.14);
        for (let k=0;k<3;k++) box(SHADOW,x,0.01+0.1*k,0.8-0.18*k,2.48,0.18,0.39);
      } else sash(x,1.27,z,w,2.83,narrow ? 4 : 6,5);
      for (const y of [5.60,9.6,13.16]) sash(x,y,z,w,y===13.16 ? 2.11 : 2.42,narrow ? 4 : 6,5);
      sash(x,roof-2.31,0.09,pitch-0.15,1.96,5,2,'#3f4141');
    }
    box('#414647',0,roof-0.02,0.08,extent,0.22,0.67);
  }

  // Union Building, centred on its mapped entrance at the end of the path.
  // The existing raised blocks and the irregular returns remain in the survey.
  const ux = -87.6, uz = -225.51;
  const dx = ux-OX, dz = uz-OZ;
  const h = world.surfaceAt(ux,uz+0.7) - base;
  const union = () => frame(dx*C-dz*S,dx*S+dz*C,0.0966-A,h);
  union();
  const north = data.buildings.find(b => !b.m && data.facades?.[b.fs]?.name === 'Imperial College Union');
  const top = north ? (north.b || 0)+north.h-base-h : roof;
  panel(BROWN,-5.25,(top-2.2)/2,0.075,59.18,top+2.2,bricks);
  box('#79402e',0,top/2,0.14,7.86,top+0.62,0.25);
  panel(BROWN,0,top/2,0.28,7.76,top+0.62,bricks);
  const bay = 3.89;
  for (let i=-8;i<=5;i++) {
    if (!i) continue;
    const x = Math.sign(i)*(Math.abs(i)*bay+1.74);
    const wide = i%2!==0;
    const z = wide ? 0.15 : 0.39;
    if (!wide) {
      box('#813d2b',x,top/2,0.17,3.44,top-0.05,0.25);
      panel(BROWN,x,top/2,0.31,3.4,top-0.06,bricks);
      for (const side of [-1,1]) box(IRON,x+side*1.77,top/2,0.23,0.097,top-0.3,0.14);
    }
    if (wide) {
      disc('#452f28',x,1.74,z,1.35,false);
      sash(x,0.11,z+0.04,1.94,1.92,4,3,'#bb8d56',true);
    } else sash(x,0.94,z,1.85,3.09,4,6);
    sash(x,wide ? 6.48 : 5.51,z,wide ? 3.15 : 1.91,wide ? 1.84 : 2.81,wide ? 10 : 6,5);
    sash(x,10.16,z,1.63,3.79,6,8);
    sash(x,16.2,z,1.53,1.58,4,4);
  }
  for (const y of [15.67,18.08,top-0.11]) box(y>19 ? '#57453e' : PORTLAND,-5.25,y,0.21,59.26,0.21,0.39);
  for (const y of [15.67,18.08]) box(LIGHT,0,y,0.42,7.99,0.29,0.28);
  sash(0,10.17,0.33,1.91,3.88,6,8);
  sash(0,16.2,0.33,1.54,1.58,4,4);
  // Brick and stone arch with glazed spandrels and a pair of oak doors.
  sash(0,0.42,0.34,5.0,1.41,12,3,PORTLAND,true);
  panel(PORTLAND,0,2.69,0.438,4.64,0.13,trim);
  arch('#71392e',0,1.86,0.46,2.54,0.56);
  for (let i=1;i<12;i+=2) {
    const t = i*Math.PI/12;
    stroke(PORTLAND,2.54*Math.cos(t),1.86+2.54*Math.sin(t),3.08*Math.cos(t),1.86+3.08*Math.sin(t),0.48,0.15);
  }
  for (const s of [-1,1]) {
    // Light horizontal bands end at the edges of the main arch.
    for (let k=0;k<3;k++) box(PORTLAND,s*3.07,0.76+k*0.48,0.374,0.77,0.14,0.12);
    box(PORTLAND,1.02*s,0.98,0.52,0.13,2.12,0.24);
    box(OAK,0.46*s,0.43,0.58,0.9,0.97,0.18);
    box('#d9bd7f',0.13*s,1.03,0.68,0.055,0.22,0.066);
    box('#e9e3d1',3.62*s,1.92,0.38,0.78,1.59,0.19);
    sign(s>0 ? 1 : 2,3.62*s,1.92,0.484,0.74,1.48);
  }
  sash(0,0.79,0.49,1.83,1.20,6,3,OAK,true);
  arch(PORTLAND,0,2.0,0.63,0.99,0.16);
  box(OAK,0,1.79,0.61,0.092,2.21,0.075);

  // Projecting white oriel with a dark clock face, narrow lights, brackets,
  // central crest and flagstaff. Dial and hands are separate from the masonry.
  box(PORTLAND,0,7.55,0.79,2.86,4.31,1.09);
  for (const y of [5.41,5.68,9.59,9.86]) box(LIGHT,0,y,0.83,3.15,0.16,1.27);
  for (let i=-2;i<=2;i++) box(SHADOW,0.51*i,5.23,0.79,0.16,0.32,0.93);
  for (const x of [-0.99,-0.33,0.33,0.99]) sash(x,6.99,1.35,0.47,2.17,2,6,WHITE,true);
  for (const [y,r,col,z] of [[6.32,0.51,SHADOW,1.35],[6.32,0.45,'#222d3b',1.37],[10.29,0.68,SHADOW,0.98],[10.29,0.54,PORTLAND,1]]) disc(col,0,y,z,r);
  for (let i=0;i<12;i++) {
    const t = i*Math.PI/6;
    stroke('#e1c792',0.36*Math.cos(t),6.32+0.36*Math.sin(t),0.418*Math.cos(t),6.32+0.418*Math.sin(t),1.39,0.032);
  }
  const handStart = trim.p.length/3, handPoint = point;
  stroke('#ffdea2',0,6.32,0,6.61,1.4,0.041);
  stroke('#ffdea2',0,6.32,0,6.69,1.41,0.028);
  box(LIGHT,0,13.41,0.69,0.05,5.92,0.05);

  function obstacle(x,z,halfWidth,halfDepth,height) {
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => {
      const [u,,v] = point(x+a*halfWidth,0,z+b*halfDepth);
      return at(u,v);
    });
    const g = world.heightAt(...corners[0]);
    world.addCollider(corners,g-0.6,g+height);
  }
  // Pair of slender terrace shelters in front of the Union's social spaces.
  for (const side of [-1,1]) {
    box('#c6cecc',side*11.23,3.16,2.23,12.48,0.13,3.61);
    for (const x of [5.13,11.23,17.33]) {
      box('#696e68',side*x,1.54,3.87,0.092,3.11,0.092);
      obstacle(side*x,3.87,0.055,0.055,3.11);
      box('#666a63',side*x,3.01,2.25,0.082,0.15,3.57);
    }
    // Cycle shelters at the opposite end, over the two mapped cycle racks.
    const x = side*8.65, z = -18.86;
    frame(x,z);
    const g = world.surfaceAt(...at(x,z))-base;
    for (let j=0;j<4;j++) {
      const p = (u,k) => point(u,g+2.15+0.34*Math.sin(k*Math.PI/4),-1.65+0.82*k);
      solid.face('#9eaba2',[p(-5.65,j),p(-5.65,j+1),p(5.65,j+1),p(5.65,j)]);
    }
    // A few parked cycles, arranged at gaps in the tubular stands. Their
    // counts and frame colours vary in the reference photographs.
    for (let i=0; i<6; i++) {
      const px = x-4.14+i*1.58;
      const y = world.heightAt(...at(px,z))-base;
      frame(px,z,Math.PI/2+0.19*Math.sin(i*4),y);
      const col = ['#a43723','#345270','#525955'][i%3];
      obstacle(0,0,0.89,0.17,1.02);
      for (const axle of [-0.54,0.54]) {
        for (let j=0;j<14;j++) {
          const t = j*Math.PI/7, b = (j+1)*Math.PI/7;
          const a = axle+0.34*Math.cos(t), f=0.36+0.34*Math.sin(t);
          const c = axle+0.34*Math.cos(b), d=0.36+0.34*Math.sin(b);
          stroke(IRON,a,f,c,d,0.022,0.046);
          stroke(IRON,c,d,a,f,-0.022,0.046);
        }
      }
      const bar = (a,b,c,d) => {
        stroke(col,a,b,c,d,0.04,0.052);
        stroke(col,c,d,a,b,-0.04,0.052);
      };
      bar(-0.54,0.36,-0.18,0.82); bar(-0.54,0.36,0,0.32);
      bar(-0.18,0.82,0,0.32); bar(0,0.32,0.35,0.79);
      bar(-0.18,0.82,0.35,0.79); bar(0.54,0.36,0.29,1.05);
      box(IRON,0.29,1.05,0,0.052,0.055,0.47);
      box(IRON,-0.18,0.85,0,0.24,0.07,0.15);
    }
    frame(x,z);
    for (const u of [-5.45,0,5.45]) {
      box('#284844',u,g+1.01,0,0.092,2.78,0.092);
      obstacle(u,0,0.055,0.055,2.4);
      box('#284844',u,g+2.21,0,0.085,0.088,3.28);
    }
    union();
  }

  // The larger OSM paved area contains both lawns, which would otherwise
  // disappear below the paving. Restore the two mapped rings, then run a
  // grey paved axis between them with a transverse brick course at each end.
  const paths = new FlatBuilder((x,z) => world.heightAt(x,z), 1.6);
  for (const patch of data.areas) {
    if (patch.k!==1) continue;
    const [x,z] = patch.r[0];
    if (x < -104 || x > -66 || z < -213 || z > -192) continue;
    const [a,b,c,d] = ringOf(patch.r[0]);
    const interp = ([u,v],[s,t],l) => [u+(s-u)*l,v+(t-v)*l];
    for (let j=0;j<6;j++) {
      paths.quad(interp(a,b,j/6),interp(a,b,(j+1)/6),interp(d,c,(j+1)/6),interp(d,c,j/6),
        0.055,rgb(j%2 ? '#81a655' : '#7b9e52'));
    }
  }
  paths.surface = SURF.paving;
  paths.ribbon([at(0,0),at(0,-DEPTH)],3.42,0.075,rgb('#9d988e'),false);
  paths.ribbon([at(0,-DEPTH),at(0,-54.36)],5.18,0.08,rgb('#b9b6ae'),false);
  paths.surface = SURF.setts;
  for (const z of [-23,-38.65]) paths.ribbon([at(-2.6,z),at(2.6,z)],0.26,0.09,rgb('#926858'),false);
  const pathMesh = paths.mesh(world.drapeMat,-79);
  pathMesh.name = 'Beit lawns and path';
  pathMesh.frustumCulled = true;
  world.group.add(pathMesh);
  // The west pair are at the mapped positions. The east pair complete
  // the symmetrical arrangement in the photo from the south entrance.
  for (const z of [-21.08,-41.06]) for (const side of [-1,1]) {
    const x = side*(z < -30 ? 2.30 : 2.16);
    const g = world.heightAt(...at(x,z))-base;
    frame(x,z,0,g);
    obstacle(0,0,0.082,0.082,3.3);
    box(IRON,0,1.64,0,0.093,3.28,0.093);
    box(IRON,0,0.44,0,0.15,0.88,0.15);
    box('#cec39f',0,3.07,0,0.23,0.47,0.23,lit);
    box(IRON,0,3.34,0,0.61,0.065,0.61);
    box(IRON,0,3.4,0,0.28,0.12,0.28);
    box(IRON,side*0.38,2.32,0,0.83,0.046,0.047);
    box(IRON,side*0.38,1.03,0,0.83,0.04,0.047);
    sign(z<-30 ? 2 : 3,side*0.42,1.67,0.05,0.65,1.27);
    frame(x,z,Math.PI,g);
    sign(z<-30 ? 3 : 2,-side*0.42,1.67,0.05,0.65,1.27);
  }
  const glass = new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffcd89',emissiveIntensity:0.015});
  sashGlass(glass, world.quality==='low');
  world.nightHooks.push(n => { glass.emissiveIntensity = 0.015+0.59*n; });
  // Positions are local to the hall. Limit the damp band and runoff to
  // the ashlar facing the street, leaving the courtyard and clock untouched.
  const stone=new THREE.MeshLambertMaterial({vertexColors:true});
  stone.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vHall;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vHall=position;');
    shader.fragmentShader='varying vec3 vHall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(vHall.z>=-.01 && vHall.y<6.8 && diffuseColor.r>.3){
        float u=vHall.x, h=vHall.y;
        float streak=.5+.21*sin(u*23.+.3*h)+.18*sin(u*4.2)+.11*sin(u*11.-.8*h);
        float key=abs(mod(u+4.2,8.4)-4.2);
        float runoff=exp(-.84*key*key)*smoothstep(4.8,6.75,h);
        float baseDamp=1.-smoothstep(.1,.94+.28*streak,h);
        float joints=1.-smoothstep(0.,.065,abs(fract((h+.49)/.458)-.5));
        diffuseColor.rgb*=1.-(.11+.34*streak)*runoff-(.34+.23*streak)*baseDamp-.068*joints-.049*streak;
      }`);
  };
  solid.addTo(group,stone,'Stonework, vault and shelters');
  bricks.addTo(group,brickMaterial(),'Brick elevations');
  const details = trim.addTo(group,stone,'Leaded lights and ironwork',false);
  // Update eight vertices only when the selected London minute changes.
  let lastMinute;
  world.beitClock = minutes => {
    if (minutes === lastMinute) return;
    lastMinute = minutes;
    const pos = details.geometry.attributes.position;
    for (let k=0;k<2;k++) {
      const a = minutes*2*Math.PI/(k ? 60 : 720);
      const c = Math.cos(a), s = Math.sin(a);
      for (let j=0;j<4;j++) {
        const l = j===1 || j===2 ? (k ? 0.36 : 0.28) : 0;
        const d = (j<2 ? 1 : -1)*(k ? 0.015 : 0.022);
        pos.setXYZ(handStart+4*k+j,...handPoint(l*s+d*c,6.32+l*c-d*s,1.4+0.01*k));
      }
    }
    pos.clearUpdateRanges();
    pos.addUpdateRange(handStart*3,24);
    pos.needsUpdate = true;
  };
  world.beitClock(610);
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 384;
    const ctx = canvas.getContext('2d');
    const copy = [['Imperial College','London','Beit Quadrangle'],['Imperial','College','Union'],
      ['Five','Six','Eight'],['Beit','Quad','Union']];
    for (let i=0;i<4;i++) {
      const x = i*256;
      ctx.fillStyle = ['#faf9f2','#064a6b','#8e354e','#0c756f'][i];
      ctx.fillRect(x,0,256,384);
      ctx.fillStyle = i ? '#ffffff' : '#14253b';
      ctx.font = i ? 'bold 52px Arial' : 'bold 25px Arial';
      copy[i].forEach((line,j) => ctx.fillText(line,x+18,61+(i ? j*53 : [0,31,159][j]),218));
      ctx.fillRect(x+18,305,175,8);
      if (i) {
        ctx.font = 'bold 17px Arial';
        ctx.fillText('IMPERIAL COLLEGE UNION',x+18,354,214);
      }
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    signs.addTo(group,new THREE.MeshLambertMaterial({map}),'Beit entrance plaques and Union banners',false);
  }
  lit.addTo(group,glass,'Occupied rooms',false);
  return group;
}
