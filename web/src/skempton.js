// Skempton on Imperial College Road. Local U runs east along the south facade,
// V points out towards the road. Heights use the terrain datum. See docs/skempton.md.
import * as THREE from 'three';
import { FlatBuilder, rgb, SURF } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { masonryMaterial } from './queenstower.js';
import { buildLawnApproach, prepareLawnApproach, tunnelN, tunnelS } from './lawnApproach.js';

const NAME = 'Skempton Building';
const X = 74.26, Z = 19.86, angle = .1198, C = Math.cos(angle), S = Math.sin(angle);
const at = (u,v) => [X+C*u+S*v,Z-S*u+C*v];
const isSkempton = (data,b) => data.facades[b.fs]?.name === NAME;
const west = -40, east = 41, front = -3, back = -16.5;
const wingWest = -33.4, wingEast = -18, wingEnd = -57, labEnd = -42.3;
const bay = 4.5, start = -37.5, entry = start + 3.5*bay;
const left = entry - 1.5*bay, right = entry + 1.5*bay, doors = -4.1;
const cut = (z,u) => (z-Z+S*u)/C;

// The mapped road line follows the projecting hood. Pull the street wall back
// and use the same recess in the map, collision polygon and rendered facade.
const base = [
  [west,back],[wingWest,back],[wingWest,wingEnd],[wingEast,wingEnd],
  [wingEast,labEnd],[34.5,labEnd],[34.5,back],[east,back],[east,front],
  [right,front],[right,doors],[left,doors],[left,front],[west,front],
];
const upper = [
  [west,back],[wingWest,back],[wingWest,wingEnd],[-21.4,wingEnd],
  [-21.4,back],[east,back],[east,front],[west,front],
];
const roof = [[west,back],[38,back],[38,-5.5],[west,-5.5]];

export function prepareSkempton(data) {
  if (!data.buildings.some(b => isSkempton(data,b))) return;
  prepareLawnApproach(data);
  for (const b of data.buildings) {
    if (!isSkempton(data,b)) continue;
    const outline = b.m > 20 ? roof : b.m ? upper : base;
    const old = b.r[0];
    const collider = data.colliders.find(c => c.p.length === old.length && c.p.every((v,i) => v === old[i]));
    b.r[0] = outline.flatMap(([u,v]) => at(u,v));
    // The map still shows the roof over the covered way. At foot level the
    // north abutment and the glazed south wall are separate obstacles.
    if (collider) {
      if (!b.m) {
        collider.p = base.flatMap(([u,v]) => at(u,v===wingEnd?cut(tunnelS,u):v));
        const north=[[wingWest,wingEnd],[wingEast,wingEnd],
          [wingEast,cut(tunnelN,wingEast)],[wingWest,cut(tunnelN,wingWest)]];
        data.colliders.push({...collider,p:north.flatMap(([u,v])=>at(u,v))});
      } else {
        collider.p = b.r[0].slice();
        collider.b = b.b+b.m;
        collider.h = b.h-b.m;
      }
    }
  }
  for (const e of data.entrances || []) if (e.n === NAME) [e.x,e.z] = at(entry+bay/2,doors);
  for (const t of data.dash || []) if (t.n === NAME) [t.x,t.z] = at(entry+bay/2,2.5);
  // Reuse the street lamp instances and their pools of light at night.
  const lamp = data.furnitureKinds.indexOf('lamp');
  for (const u of [-29,-8,8,29]) {
    const [x,z]=at(u,5.3);
    if (!data.furniture.some((value,i)=>i%4===0 && value===lamp &&
          Math.hypot(data.furniture[i+1]-x,data.furniture[i+2]-z)<1)) {
      data.furniture.push(lamp,x,z,angle);
    }
  }
}

// The survey has the centreline of Imperial College Road but no footway
// outside the labs. Carry the game's paving and wet asphalt up to the doors.
function forecourt(world,data) {
  const paving = new FlatBuilder((u,v) => world.heightAt(...at(u,v)),1.5);
  function strip(a,b,r,f,surface,colour,y) {
    paving.surface = surface;
    paving.quad([a,r],[b,r],[b,f],[a,f],y,rgb(colour));
  }
  strip(west,east,front-.2,6.38,SURF.paving,'#bcb7ac',.08);
  strip(west,east,6.38,6.60,SURF.stone,'#d5cfc3',.09);
  strip(west,east,6.6,11.16,SURF.asphalt,'#787877',.076);
  // Keep the approach to the two banks of doors free of parking marks.
  // A two-course granite channel returns either side of that crossing.
  for(const [a,b] of [[west,-28.45],[-14,east]]) {
    strip(a,b,6.61,6.81,SURF.stone,'#88817a',.084);
    strip(a,b,6.69,6.72,SURF.plain,'#514e49',.092);
    for(let x=a+3.2;x<b-.4;x+=14.7) {
      strip(x-.3,x+.3,6.63,7.01,SURF.plain,'#464544',.093);
      for(let j=-5;j<=5;j++)strip(x+j*.05-.012,x+j*.05+.012,6.65,6.99,SURF.plain,'#85817c',.095);
    }
  }
  for (const [a,count] of [[-38,4],[-14,20]]) {
    for (let i=0;i<=count;i++) {
      const u=a+i*2.6;
      strip(u,u+.085,6.98,11.08,SURF.paint,'#dedcd0',.08);
    }
    strip(a,a+count*2.6,6.9,6.98,SURF.paint,'#dedcd0',.08);
  }
  for (let i=0;i<data.trees.length;i+=4) {
    const x=data.trees[i]-X,z=data.trees[i+1]-Z;
    const u=C*x-S*z,v=S*x+C*z;
    if (u<west || u>east || v<1 || v>6.4) continue;
    strip(u-.67,u+.67,v-.67,v+.67,SURF.gravel,'#645649',.095);
    for (const j of [-1,1]) {
      strip(u-.69,u+.69,v+j*.69-.035,v+j*.69+.035,SURF.plain,graphite,.105);
      strip(u+j*.69-.035,u+j*.69+.035,v-.69,v+.69,SURF.plain,graphite,.105);
    }
  }
  const mesh=paving.mesh(world.drapeMat,-79);
  mesh.name='Imperial College Road footway';
  mesh.frustumCulled=true;
  return mesh;
}

// Four draw calls across all elevations, including the return to Queen's Lawn.
class Batch {
  p = []; c = []; i = []; uv = [];
  face(colour,points,uv) {
    const k = this.p.length/3, col = rgb(colour);
    for (const p of points) { this.p.push(...p); this.c.push(...col); }
    this.i.push(k,k+1,k+2,k,k+2,k+3);
    if (uv) this.uv.push(...uv);
  }
  addTo(group,name,material,castShadow=false) {
    const geo = new THREE.BufferGeometry();
    geo.setIndex(this.i);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if (this.uv.length) geo.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo,material);
    mesh.name = name;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
}

const concrete = '#c7c1b4', pale = '#e4dfd2', shadow = '#77756e';
const graphite = '#484b4c', charcoal = '#262c2e', silver = '#d4d5cc';
const wood = '#794535', cream = '#e8e5d9', stone = '#bcaa92', blue = '#128edf';

function signing() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = blue;
  ctx.fillRect(0,0,2048,128);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#121e29';
  ctx.font = 'bold 67px Arial, sans-serif';
  const name = 'SKEMPTON BUILDING';
  for (let i=0;i<name.length;i++) ctx.fillText(name[i],1024+67*(i-8),90);
  ctx.fillStyle = '#004080';
  ctx.fillRect(0,128,2048,384);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 75px Arial, sans-serif';
  ctx.fillText('Civil and Environmental Engineering',1024,251);
  ctx.fillText('Wohl Reach Out Lab',1024,446);
  const tx = new THREE.CanvasTexture(canvas);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  return new THREE.MeshLambertMaterial({map:tx});
}

export function buildSkempton(world,data) {
  const group = new THREE.Group();
  group.name = NAME;
  if (!data.buildings.some(b => isSkempton(data,b))) return group;
  group.position.set(X,0,Z);
  group.rotation.y = angle;
  const stonework = new Batch(), trim = new Batch(), glass = new Batch(), text = new Batch();
  const detail = world.quality !== 'low';
  const south = (x,y,z) => [x,y,z];
  const north = (x,y,z) => [-x,y,-z];
  const lawn = (x,y,z) => [-z,y,x];
  const unwin = (x,y,z) => [z,y,-x];
  let p = south;
  function panel(col,x,y,z,w,h,batch=trim,uv) {
    const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2;
    batch.face(col,[p(a,l,z),p(b,l,z),p(b,t,z),p(a,t,z)],uv);
  }
  function sign(x,y,z,w,h,top,bottom) {
    const t=1-(top+2)/512, b=1-(bottom-2)/512;
    panel('#ffffff',x,y,z,w,h,text,[0,b,1,b,1,t,0,t]);
  }
  function box(col,x,y,z,w,h,d,batch=trim) {
    const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z+d/2,r=z-d/2;
    const q=[p(a,l,f),p(b,l,f),p(b,t,f),p(a,t,f),p(a,l,r),p(b,l,r),p(b,t,r),p(a,t,r)];
    for (const face of [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[4,0,3,7],[1,5,6,2]]) {
      batch.face(col,face.map(i=>q[i]));
    }
  }
  function block(col,a,b,l,t,r,f,batch=stonework) {
    box(col,(a+b)/2,(l+t)/2,(r+f)/2,b-a,t-l,f-r,batch);
  }
  function obstruction(a,b,r,f,h) {
    world.addCollider([[a,r],[b,r],[b,f],[a,f]].map(([u,v])=>at(u,v)),-1.5,h);
  }

  // Teaching bar and lower laboratories. The top storey steps away from the
  // plane of the deep concrete sun-breakers along the road.
  block(concrete,west,east,-1.5,20.53,back,doors-.12);
  block(graphite,west,left,-1.5,3.9,doors-.12,front-.16,trim);
  block(graphite,right,east,-1.5,3.9,doors-.12,front-.16,trim);
  block(graphite,west,east,3.9,8.95,doors-.12,front-.16,trim);
  block(concrete,west,38,20.53,24.03,back,-5.5);
  block(concrete,wingEast,34.5,-1.5,9.03,labEnd,back);
  block(concrete,-21.4,wingEast,9.03,9.35,labEnd,back);
  block(concrete,wingWest,-21.4,9.03,20.53,wingEnd,back);

  // Dalby's east-west passage is oblique to this wing. Clip both jambs at
  // the same global Z as its lining. Sink the shell into the lining so
  // coplanar faces never compete at grazing angles.
  const soffit = Math.min(world.heightAt(34.62,-29),world.heightAt(50.28,-29))-.05+3.2;
  block(concrete,wingWest,wingEast,soffit+.065,9.03,wingEnd,back);
  for (const [lo,hi] of [[()=>wingEnd,u=>cut(tunnelN-.08,u)],[u=>cut(tunnelS+.08,u),()=>back]]) {
    const outline = [[wingWest,lo(wingWest)],[wingEast,lo(wingEast)],[wingEast,hi(wingEast)],[wingWest,hi(wingWest)]];
    for (let i=0;i<4;i++) {
      const [a,r]=outline[i], [b,f]=outline[(i+1)%4];
      stonework.face(stone,[[b,-1.5,f],[a,-1.5,r],[a,soffit+.065,r],[b,soffit+.065,f]]);
    }
  }

  // Two very different glazing systems. The bottom two floors have pale
  // vertical fins and frosted lights. Timber sashes sit behind the upper grid.
  function ribbon(x,y,z,w,h,n,id,aluminium=false) {
    const colour = aluminium ? silver : wood;
    const tint = aluminium ? ['#829299','#8b9899','#75858c'] : ['#435563','#536776','#384955'];
    const ww = w/n;
    panel(aluminium?charcoal:wood,x,y,z,w,h);
    for (let j=0;j<n;j++) {
      const u=x-w/2+(j+.5)*ww, shade=(id+j*j)%3;
      panel(roomPane(tint[shade],id%5===0 || (id+j*3)%17===0),u,y,z+.012,ww-.075,h-.12,glass);
      if (aluminium && detail) box(colour,u-ww/2,y,z+.07,.075,h,.18);
      else panel(colour,u-ww/2,y,z+.04,.067,h);
      if (detail && !aluminium && (j+id)%7===0) panel('#bbbab1',u,y+h*.22,z+.022,ww-.085,h*.18);
    }
    panel(colour,x+w/2,y,z+.04,.075,h);
    panel(colour,x,y+h*.23,z+.046,w,.069);
    panel(colour,x,y-h*.5+.032,z+.045,w,.064);
  }
  for (let i=0;i<17;i++) {
    const x=start+bay*(i+.5);
    if (i<2 || i>4) {
      box(stone,x,-.38,front-.08,bay,2.04,.56,stonework);
      box('#9d9281',x,.66,front-.02,bay,.10,.52);
      ribbon(x,1.93,front-.13,bay-.20,2.45,5,i,true);
      box(graphite,x-bay/2,1.90,front-.01,.21,2.55,.36);
      box(graphite,x,3.58,front-.04,bay,.88,.39);
      box(charcoal,x,3.34,front+.19,.31,.30,.13);
      box('#ffeccc',x,3.35,front+.27,.245,.22,.09,glass);
      if (detail) for (let j=0;j<5;j++) panel('#c0c7bf',x+(j-2)*.86,1.67,front-.096,.78,.028);
    }
    ribbon(x,5.39,front-.13,bay-.20,2.74,5,i+3,true);
    box(graphite,x-bay/2,5.42,front,.215,2.9,.34);
    box(graphite,x,7.18,front-.01,bay,.91,.37);
    box(pale,x,8.09,front-.055,bay-.03,.89,.45,stonework);
    if (detail) {
      for (let j=0;j<10;j++) panel('#b1ab9f',x+(j-4.5)*.41,8.09,front+.18,.011,.86);
      if (i%4===1 || i===2) {
        panel(shadow,x,8.08,front+.19,1.65,.63);
        for(let j=-3;j<=3;j++) panel(silver,x,8.08+j*.081,front+.20,1.68,.038);
      }
    }
  }
  box(charcoal,.5,8.83,front-.29,81,.56,1.92);
  box('#8b8b83',.5,8.62,front+.69,81,.095,.15);

  // A three-storey screen with recessed bays, a forward projecting lip, and
  // a continuous strip of windows set behind it. Keep the reveals in 3D.
  for (let level=0;level<3;level++) {
    const low=9.08+level*3.8;
    box(pale,.5,low+.47,front-.57,81,.96,1.52,stonework);
    box(shadow,.5,low+.985,front-.57,81,.075,1.60);
    for (let i=0;i<17;i++) {
      const x=start+(i+.5)*bay;
      const open = [5,9,10,14].includes(i);
      const z = open ? doors-.075 : front-.49;
      if (!open) box(shadow,x,low+2.34,front-.91,bay,2.77,.8);
      ribbon(x,low+2.32,z,bay-.29,2.61,4,i+level*19);
      if (open) {
        box(graphite,x,low+1.27,front-.2,bay,.07,.07);
        for (let j=-2;j<=2;j++) box(graphite,x+j*.87,low+1.11,front-.2,.04,.32,.04);
      } else {
        box(cream,x,low+2.33,front-.16,.145,2.77,.81);
        box(pale,x,low+2.96,front-.14,bay,.13,.83);
      }
    }
  }
  for (let i=0;i<=17;i++) box(pale,start+i*bay,14.79,front-.56,.31,11.5,1.56,stonework);
  for (const [a,b] of [[west,start],[start+17*bay,east]]) {
    block(concrete,a,b,-1.5,20.53,doors-.11,front+.22);
  }
  box(cream,.5,20.42,front-.55,81.2,.29,1.67);
  for (let i=0;i<17;i++) ribbon(start+(i+.5)*bay-.97,22.12,-5.46,bay-.25,2.45,4,48+i);
  box(shadow,-1,23.69,-5.47,78,.48,.34);
  box(pale,-1,24.04,-11,78.36,.16,11.44);

  // The blue fascia runs across three bays. The doors are a further metre
  // back under the illuminated soffit, between three square concrete piers.
  const threshold = .08;
  box(blue,entry,3.59,-1.795,13.55,.85,4.89);
  box(cream,entry,3.14,-1.77,13.47,.065,4.75);
  box('#436476',entry,4.025,-1.795,13.58,.045,4.94);
  sign(entry,3.59,.659,13.55,.85,0,128);
  for (const s of [-1,1]) {
    box(charcoal,entry+s*5.63,3.59,.70,.40,.16,.13);
    for (const z of [-.42,-2.53]) {
      for (const dx of [.95,3.55,5.75]) {
        box(graphite,entry+s*dx,3.096,z,.30,.03,.30);
        box('#fff0cf',entry+s*dx,3.07,z,.24,.03,.24,glass);
      }
    }
    const x=entry+s*2.25;
    box(charcoal,x,1.55,doors-.08,4.48,3.12,.09);
    ribbon(x,1.56,doors-.02,4.12,2.96,4,s+2);
    for (let j=-2;j<=2;j++) box('#9ea8a8',x+j*1.03,1.58,doors+.04,.085,3,.12);
    box(silver,x,2.34,doors+.05,4.17,.14,.14);
    box(silver,x,.18,doors+.06,4.15,.19,.12);
    for (const dx of [-.155,.155]) {
      box(silver,x+dx,1.18,doors+.17,.041,.70,.044);
      for (const y of [.86,1.5]) box(graphite,x+dx,y,doors+.11,.045,.045,.14);
    }
    box(charcoal,x,2.47,doors+.12,.38,.11,.15);
    if (detail) for (const y of [.94,1.51]) {
      for (let j=-18;j<=18;j++) panel('#d5d8cc',x+j*.11,y,doors+.016,.044,.044);
    }
    box('#555b5d',entry+s*5.72,1.54,doors+.04,2.04,3.11,.28);
    for (let j=-1;j<=1;j++) panel(graphite,entry+s*5.72+j*.49,1.53,doors+.19,.015,3.10);
    if (s===1) {
      box('#003974',entry+5.72,1.59,doors+.23,1.75,.67,.08);
      sign(entry+5.72,1.59,doors+.28,1.70,.22,128,320);
    } else {
      box(silver,entry-5.72,1.59,doors+.23,1.36,.86,.09);
      panel('#f1f2df',entry-5.72,1.59,doors+.29,1.26,.76);
      panel('#175580',entry-5.72,1.87,doors+.3,1.22,.15);
      for (let j=-1;j<=1;j++) panel('#8f9c9e',entry-5.72+j*.39,1.52,doors+.3,.33,.45);
    }
  }
  for (const x of [entry-bay,entry,entry+bay]) {
    box(pale,x,1.55,-2.55,.58,3.14,.63,stonework);
    box(graphite,x,.21,-2.55,.61,.28,.67);
    obstruction(x-.31,x+.31,-2.89,-2.21,3.14);
  }
  // Granite treads, with collision planes following the same orientation.
  for (let i=0;i<3;i++) {
    const top=threshold-(2-i)*.155, nose=.62-.41*i, tail=i===2 ? doors-.1 : nose-.41;
    block('#b3aa9e',left,right,-1,top,tail,nose);
    box('#e2dcca',entry,top-.02,nose+.007,13.5,.04,.024);
    const [x,z]=at(entry,(nose+tail)/2);
    world.addPlatform({x,z,a:-angle,hu:6.75,hv:(nose-tail)/2+.001,y:top});
  }
  for (const x of [entry-6.59,entry,entry+6.59]) {
    for (const [z,y] of [[-1.65,threshold],[-.42,threshold],[.53,threshold-.31]]) {
      box('#747c7f',x,y+.44,z,.062,.88,.062);
    }
    box('#949d9c',x,threshold+.88,-1.04,.068,.068,1.30);
    const down = [[-.034,.99],[.034,.99],[.034,.92],[-.034,.92]];
    const ends = down.map(([dx,y])=>[x+dx,y,-.42]);
    const tips = down.map(([dx,y])=>[x+dx,y-.31,.57]);
    for (let j=0;j<4;j++) {
      const k=(j+1)%4;
      trim.face('#949d9c',[ends[j],tips[j],tips[k],ends[k]]);
    }
    trim.face('#949d9c',tips.slice().reverse());
    obstruction(x-.05,x+.05,-1.65,.56,1);
  }
  for (const u of [-32,-10,4,21]) {
    const v=-1.42, base=world.heightAt(...at(u,v));
    box(concrete,u,base+.47,v,2.58,.16,.63,stonework);
    for (const d of [-.89,.89]) box(shadow,u+d,base+.12,v,.31,.54,.51,stonework);
    obstruction(u-1.28,u+1.28,v-.31,v+.31,base+.55);
  }

  // Returns along Queen's Lawn and Unwin Road, including the west lab door.
  // The high west arm stops at the covered way on the ground floor.
  p = lawn;
  for (let i=0;i<9;i++) {
    const x=wingEnd+(i+.5)*bay;
    for (let j=0;j<5;j++) {
      if (j===0 && i<3) continue;
      const y=1.85+j*4.07;
      if (i===7 && j===0) {
        box(graphite,x,1.30,33.49,3.6,3.66,.23);
        ribbon(x,1.29,33.63,3.36,3.34,4,11,true);
        box('#007798',x,3.31,34.07,4.12,.42,1.65);
        sign(x,3.31,34.91,3.98,.405,320,512);
      } else ribbon(x,y,33.43,4.09,2.56,4,40+i*5+j,j<2);
    }
  }
  for (let i=0;i<=9;i++) box(pale,wingEnd+i*bay,12,33.48,.26,16.6,.31,stonework);
  for (let i=1;i<=5;i++) box(pale,-36.75,i*4.07-.04,33.47,40.52,.33,.32,stonework);
  for (const side of [lawn,unwin]) {
    p=side;
    const face=side===lawn ? -west : east;
    const x=side===lawn ? -9.9 : 9.9;
    box(concrete,x,9.57,face+.025,13.28,21.92,.14,stonework);
    box(shadow,x,20.57,face+.035,13.55,.19,.34);
    for (let j=0;j<5;j++) {
      ribbon(x+3.8,1.83+4.05*j,face+.112,3.22,2.69,3,80+j,j<2);
      box(shadow,x+3.8,.45+4.05*j,face+.17,3.52,.12,.42);
    }
  }
  // Rear elevations above the laboratories and the low service road front.
  p=north;
  for (let j=0;j<4;j++) for (let i=0;i<13;i++) {
    ribbon(-35.55+i*4.50,10.98+j*3.69,16.54,4.17,2.51,4,17*j+i);
  }
  for (let i=0;i<11;i++) {
    const x=-31.98+i*4.75;
    ribbon(x,5.92,-labEnd+.035,4.42,3.62,5,i+80,true);
    box(graphite,x,3.92,-labEnd+.06,4.7,.38,.24);
    ribbon(x,1.85,-labEnd+.035,4.37,3.69,4,i+76,true);
  }
  p=unwin;
  for (let i=0;i<9;i++) {
    const x=-back+bay*(i+.5);
    for (let j=0;j<3;j++) ribbon(x,10.96+j*3.93,-21.36,4.03,2.7,4,15*j+i);
    if (i>=6) ribbon(x,5.57,wingEast+.05,4.03,2.64,4,i+24,true);
  }
  for (let i=0;i<6;i++) {
    const x=18.65+i*4.25;
    ribbon(x,5.9,34.55,3.98,3.58,4,i+55,true);
    if (i===1 || i===4) {
      box(graphite,x,1.51,34.59,3.80,4.25,.21);
      for(let j=0;j<22;j++) panel('#8b8f8e',x,-.48+j*.182,34.71,3.49,.171);
    } else ribbon(x,1.66,34.55,3.96,3.78,4,i+45,true);
  }
  p=south;
  // Raised strips of roof lights and parapets, kept below the teaching wing.
  box(shadow,8.25,9.12,-29.4,52.49,.21,25.79);
  for (let i=0;i<6;i++) {
    const x=-13+i*8.16;
    box('#b8b5ac',x,9.68,-29.2,4.2,.92,23.4);
    box(graphite,x,10.21,-29.2,4.49,.16,23.73);
    for (let j=0;j<15;j++) box('#829593',x,10.32,-40.03+j*1.54,4.31,.06,1.44);
  }
  for (const z of [-42.23,-17.2]) box(pale,8.25,9.51,z,52.5,.84,.23,stonework);
  for (const x of [-30,-24]) {
    box(shadow,x,21.39,-25.4,3.9,1.72,4.35);
    box(silver,x,22.29,-25.4,4.05,.21,4.48);
  }

  const light = sashGlass(new THREE.MeshLambertMaterial({
    vertexColors:true,emissive:'#ffd49a',emissiveIntensity:0,
  }),!detail);
  world.nightHooks.push(n => { light.emissiveIntensity=.61*n; });
  stonework.addTo(group,'Concrete frame and plinth',masonryMaterial(false,'skempton-stone'),true);
  trim.addTo(group,'Window frames, canopy and rails',world.propMat,detail);
  glass.addTo(group,'Lab windows and canopy lights',light);
  if (typeof document !== 'undefined') text.addTo(group,'Skempton lettering',signing());
  group.add(forecourt(world,data));
  // This group uses the shared world coordinates of the ramp and plaza.
  group.attach(buildLawnApproach(world,data));
  return group;
}
