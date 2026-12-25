// Prince Consort Road. The low cross-wing survives in the collision survey, while
// the visual building data only contains the taller north-south laboratory.
import * as THREE from 'three';
import { BOX, BuildingBuilder, mergeParts, part, rgb } from './geom.js';

const CONCRETE = '#d3cec0', ALLOY = '#c6bba5', FRAME = '#665e52', DARK = '#303638';
const FACE = [ [0,0], [1,0], [1,1], [0,0], [1,1], [0,1] ];

// Draw original schematic linework at the scale of the scientific relief.
// The bottom strip shares its texture with the green ceramic tiles and plaque.
function atlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#696b6b';
  ctx.fillRect(0, 0, 2048, 384);
  let seed = 79;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.fillStyle = 'rgba(52,37,24,0.12)';
  for (let i = 0; i < 13500; i++) ctx.fillRect(random()*2048, random()*384, 2, 3);
  function draw(count, sample) {
    for (let i = 0; i <= count; i++) {
      const [x,y] = sample(i / count);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
  }
  ctx.beginPath();
  const tau = 2 * Math.PI;
  for (let k = -3; k <= 3; k++) {
    draw(1, t => [115 + 32*k*t, 340 - 300*t]);
    draw(60, t => [1360 + k*(7 + 26*t*t*t), 350 - 310*t]);
    for (let j=0; j<4; j++) {
      const x = 271 + (j%2)*37 + Math.floor(j/2)*74;
      draw(6, t => [x + 42*Math.cos(t*tau), 74 + (k+1)*63 + 42*Math.sin(t*tau)]);
    }
  }
  for (let i = 0; i < 2; i++) draw(640, t => {
    const a = tau*t;
    const r = 98 + 52*Math.cos((i ? 7 : 13)*a);
    return [562 + i*299 + r*Math.cos((i ? 3 : 6)*a), 192 + r*Math.sin((i ? 3 : 6)*a)];
  });
  for (let k=1; k<=11; k++) draw(92, t => {
    const a = t*tau, r = k*11.2*(1 + 0.21*Math.cos(2*a));
    return [1144 + r*Math.cos(a), 185 + 1.43*r*Math.sin(a)];
  });
  for (let i=0; i<43; i++) {
    const h = 50 + random()*230, x = 1480 + random()*210;
    draw(1, t => [x, 186 + (t-0.5)*h]);
  }
  draw(80, t => [1864 + 151*Math.cos(t*tau), 187 + 151*Math.sin(t*tau)]);
  for (let i=0; i<12; i++) draw(1,t => [1864 + t*144*Math.cos(i*0.69), 187 + t*144*Math.sin(i*0.69)]);
  ctx.strokeStyle = '#979994';
  ctx.lineWidth = 2.35;
  ctx.stroke();
  ctx.fillStyle = '#b9b8a8';
  ctx.fillRect(0,384,512,384);
  for (let i=0; i<32; i++) for(let j=0; j<12; j++) {
    ctx.fillStyle = ['#859588','#929f93','#8b998d','#889a90','#8b9b8c'][Math.floor(random()*5)];
    ctx.fillRect(i*16,384+j*32,15,31);
  }
  ctx.fillStyle = '#f6f4e9';
  ctx.fillRect(512,384,384,384);
  ctx.fillStyle = '#132a4a';
  ctx.font = 'bold 37px Arial';
  ctx.fillText('Imperial College', 539, 439);
  ctx.fillText('London', 539, 477);
  ctx.font = 'bold 28px Arial';
  ctx.fillText('Blackett', 560, 594);
  ctx.fillText('Laboratory', 560, 625);
  ctx.font = '24px Arial';
  ctx.fillText('Physics', 560, 696);
  ctx.fillStyle = '#224081';
  ctx.fillRect(896,384,1152,80);
  ctx.fillStyle = '#fcfcfa';
  ctx.font = 'bold 46px Arial';
  ctx.fillText('Blackett Laboratory',1244,442);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshLambertMaterial({map, emissiveMap:map, emissive:0xffffff});
}

export function buildBlackett(world, data) {
  const group = new THREE.Group();
  group.name = 'Blackett Laboratory';
  const wing = data.colliders.find(b => b.p[0] === -128.1 && b.p[1] === -144);
  if (!wing) return group;
  const [x0,z0] = wing.p, [x1,z1] = wing.p.slice(-4,-2);
  const width = Math.hypot(x1-x0,z1-z0);
  const a = Math.atan2(z0-z1,x1-x0), c = Math.cos(a), s = Math.sin(a);
  const ground = world.surfaceAt(-159,-140.8);
  const top = wing.b + wing.h - ground;
  const at = (u,h,v) => ({x:(x0+x1)/2 + u*c + v*s, y:ground+h, z:(z0+z1)/2-u*s+v*c});
  const solid = [], lights = [], glazing = new BuildingBuilder(), positions = [], uv = [];
  const box = (hex,u,h,v,sx,sy,sz) => solid.push(part(BOX,hex,{ ...at(u,h,v),ry:a,sx,sy,sz }));
  function panel(u,y,v,w,h,x0,y0,dx,dy) {
    for (const [i,j] of FACE) {
      const p = at(u+(i-0.5)*w,y+(j-0.5)*h,v);
      positions.push(p.x,p.y,p.z);
      uv.push((x0+2+i*(dx-4))/2048,1-(y0+2+(1-j)*(dy-4))/768);
    }
  }
  function glass(u,y,v,w,h,bays,tint='#425860') {
    const bay = w/bays, col = rgb(tint), fh = Math.max(2,h);
    glazing.useSpec({bay,ww:1,y0:0,y1:1,c2:tint});
    for (const [i,j] of FACE) {
      const p = at(u+(i-0.5)*w,y+(j-0.5)*h,v);
      glazing.v(p.x,p.y,p.z,s,0,c,col,(Math.round(u*2+y)+i*bays)*bay,(1.02+j*0.96)*fh,fh,7,fh*3);
    }
  }
  function block(u,y,v,w,h,d) {
    const ring = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => {
      const p = at(u+i*w/2,y,v+j*d/2);
      return [p.x,p.z];
    });
    world.addCollider(ring,ground+y,ground+y+h);
  }

  // The east end is shallower, leaving the service yard behind it clear.
  const half = width/2, bay = width/19, low = world.quality === 'low';
  // The survey follows a slight kink at the entrance. Match the straight
  // plane of the new wall along its length, including the projecting piers.
  block(0,-0.5,0.02,width,top+0.5,0.48);
  for (const [left,right,d] of [[-half,-9,14.82],[-9,9,16.5],[9,half,18.63]]) {
    box('#c7c3b8',(left+right)/2,(top-1)/2,-d/2,right-left,top+1,d);
    box('#928e87',(left+right)/2,top-0.05,-d/2,right-left,0.15,d);
    box('#887f74',(left+right)/2,0.6,-d/2,right-left+0.02,2.1,d+0.05);
    for(let i=0;i<6;i++) {
      const x = left + (right-left)*(i+0.5)/6;
      for(let j=0;j<5;j++) box('#45535a',x,4.03+j*4.18,-d-0.04,(right-left)/6-0.44,1.97,0.08);
    }
  }
  box('#817e75',0,top,-0.12,width+1.25,0.23,1.56);
  for (const sign of [-1,1]) {
    const d = sign < 0 ? 14.82 : 18.63;
    box('#8b887f',sign*half,top,-d/2,1.21,0.23,d);
  }

  // Recessed, paired casements with contrasting tall tiled aprons at the west end.
  const first = 8.4, pitch = (top-first-0.69)/3.52, winH = pitch*0.52;
  const entranceWidth = bay*5-0.42, lintel = 6.18;
  for (let i=-9; i<=9; i++) {
    const x = i*bay, w = bay-0.4;
    const portal = Math.abs(i)<=2, blind = i>=5;
    const row0 = portal || blind ? 0 : -1;
    const start = row0 === 0 ? 1.63 : first-pitch+winH;
    if (!portal) {
      panel(x,(start+first)/2,0.051,w,first-start,0,384,512,384);
      if (!blind) panel(x,(1.63+first-pitch)/2,0.051,w,first-pitch-1.63,0,384,512,384);
      glass(x,1.04,0.075,w-0.28,0.9,2,'#283334');
      box(FRAME,x,0.54,0.1,w-0.2,0.08,0.18);
      box(ALLOY,x,1.08,0.12,0.05,1,0.08);
    }
    for (let row=row0; row<4; row++) {
      const sill = first + row*pitch;
      if (row>=0 && row!==3) panel(x,sill+(pitch+winH)/2,0.051,w,pitch-winH,0,384,512,384);
      box(FRAME,x,sill+winH/2,0.07,w,winH,0.11);
      glass(x,sill+winH/2,0.141,w-0.13,winH-0.13,2);
      box(ALLOY,x,sill+winH/2,0.175,0.064,winH,0.083);
      box('#544e45',x,sill,0.154,w,0.065,0.16);
      if (!low && (i*11+row*7+123)%9===0) {
        const side = x+w*0.24;
        box('#2b383b',side,sill+winH/2,0.157,w*0.44,winH-0.12,0.025);
        const open = part(BOX, '#587078', {sx:w*0.44,sy:winH-0.1,sz:0.06,rx:-0.24});
        const p = at(side,sill+winH/2+0.06,0.42);
        open.rotateY(a).translate(p.x,p.y,p.z);
        solid.push(open);
      }
    }
  }
  for (let i=0; i<=19; i++) {
    const h = i>=8 && i<=11 ? first : 1.62;
    box(CONCRETE,-half+i*bay,(top+h)/2,0.158,0.412,top-h,0.37);
  }

  // The brick return of the taller spine is set behind the curtain wall.
  box('#bc856d',-1.15,(top+34.02)/2,-3.92,19.53,34.02-top,1.94);
  box(CONCRETE,-1.15,33.85,-3.92,20.19,0.37,2.73);
  for (let i=-3;i<=3;i++) for (let j=0;j<2;j++) {
    const x = -1.15 + i*2.36, y = 26.4 + j*4.24;
    box('#c7b9a8',x,y,-2.88,1.51,2.26,0.19);
    glass(x,y,-2.765,1.33,2.06,1);
  }

  // Inscribed frieze, fluted lobby glazing and offset automatic sliding doors.
  box('#907f6d',0,(first+lintel)/2,0.15,entranceWidth,first-lintel,0.31);
  panel(0,(first+lintel)/2,0.316,entranceWidth,first-lintel,0,0,2048,384);
  box(DARK,0,lintel/2,0.057,entranceWidth,lintel,0.12);
  glass(0,lintel/2,0.137,entranceWidth,lintel-0.09,23,'#547170');
  const fin = entranceWidth/23, door = fin*6, span = fin*9;
  for(let i=0;i<=23;i++) {
    const bot = i>13 && i<22 ? 2.82 : 0;
    box(ALLOY,(i-11.5)*fin,(lintel+bot)/2,0.227,0.076,lintel-bot,0.197);
  }
  block(0,-0.5,0.21,entranceWidth,lintel+0.5,0.42);
  box(FRAME,door,1.4,0.211,span,2.81,0.164);
  glass(door,1.38,0.307,span-0.13,2.52,4,'#263637');
  for(let i=-2;i<=2;i++) box(ALLOY,door+i*span/4,1.37,0.35,0.091,2.73,0.083);
  box(ALLOY,door,1.21,0.366,span,0.155,0.058);
  box(ALLOY,door,0.075,0.351,span,0.15,0.13);
  box('#797b7b',door,2.91,0.86,span+0.21,0.275,1.58);
  box('#e5dcc9',door,3.054,0.86,span+0.26,0.05,1.63);
  panel(door,2.926,1.657,span+.167,.244,896,384,1152,80);
  block(door,2.77,0.86,span+0.26,0.31,1.63);
  for (let i=-1;i<=1;i++) {
    const x=door+i*2.28;
    box(DARK,x,2.743,1.31,0.48,0.08,0.28);
    lights.push(part(BOX,'#ffeece',{...at(x,2.696,1.31),ry:a,sx:0.39,sy:0.033,sz:0.212}));
  }
  for (const side of [-1,1]) {
    const x=door+side*span/8;
    box('#e2dfd6',x,1.67,0.349,0.203,0.331,0.03);
    box('#e5b440',x,1.64,0.373,0.134,0.107,0.015);
  }
  box(FRAME,9.12,2.37,0.165,1.13,1.13,0.22);
  panel(9.12,2.37,0.289,1.09,1.09,512,384,384,384);

  function add(name,geometry,material,cast=false) {
    const mesh = new THREE.Mesh(geometry,material);
    mesh.name = name;
    mesh.castShadow = cast && !low;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const tiles = atlas(), lamp = new THREE.MeshLambertMaterial({emissive:'#ffe4aa'});
  add('Concrete frame and bronze metalwork',mergeParts(solid),world.propMat,true);
  add('Laboratory windows',glazing.geometry(),world.buildingMat);
  add('Tiles, scientific relief and plaque',geo,tiles);
  add('Canopy downlights',mergeParts(lights),lamp);
  world.nightHooks.push(n=>{
    tiles.emissiveIntensity=0.16+0.08*n;
    lamp.emissiveIntensity=0.13+1.36*n;
  });
  return group;
}
