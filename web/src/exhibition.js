// Foster + Partners' entrance and colonnade on Exhibition Road. See docs/exhibition.md.
// The group origin is the mapped door. +x points north along the wall, +z towards the road.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf, buildingUniforms } from './geom.js';

const WHITE = '#f0f0ed', STEEL = '#bbc5ca', FRAME = '#26393f', STONE = '#c9c2b9', BLUE = '#0870bb';
const SOUTH = -10.37, NORTH = 7.85, FLOOR = 0.86, ROOF = 24.1, BAY = 6.55, COL = 5.06;

// The LiDAR-generated upper City & Guilds tier envelops the lower Business School
// roof. Cut that return back to the surveyed junction. Keep both mapped ground
// outlines and the colliders intact. The crown detector picked out the roof frame, stair and sign wall as trees.
export function prepareExhibition(data) {
  const e = data.entrances?.find(p => p.n === 'Imperial College Main Entrance');
  if (!e) return;
  const c = Math.cos(e.a), s = Math.sin(e.a);
  const local = (x,z) => [(x-e.x)*c-(z-e.z)*s, (x-e.x)*s+(z-e.z)*c];
  for (const b of data.buildings) {
    if (data.facades?.[b.fs]?.name !== 'City & Guilds Building' || b.m !== 17.4) continue;
    const ring = ringOf(b.r[0]);
    const retained = ring.filter(([x,z]) => {
      const [u,v] = local(x,z);
      return !(u > 7 && u < 47 && v > -25.2 && v < 0);
    });
    if (retained.length >= 3 && retained.length < ring.length) b.r[0] = retained.flat();
  }
  for (let i = data.trees.length-4; i>=0; i-=4) {
    const [u,v] = local(data.trees[i],data.trees[i+1]);
    if (u > -33 && u < SOUTH && v > -23 && v < 0) data.trees.splice(i,4);
  }
}

// Glass has a real view through to the stair, floors and metal drum. Approximate the
// reflection of the terraces across the road using the reflected ray at their setback.
// The same sky, sun and night uniforms as the rest of the windows avoid a second render.
function curtainGlass() {
  const mat = new THREE.MeshLambertMaterial({
    vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide,
  });
  mat.forceSinglePass = true;
  mat.customProgramCacheKey = () => 'exhibition-glass-v1';
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, buildingUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAtrium;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAtrium = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vAtrium;
        uniform vec3 uSkyHorizon, uSkyTop, uSunDir, uSunCol;
        uniform float uSunAmt, uNight;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 view = normalize(vViewPosition);
        vec3 R = normalize((vec4(reflect(-view, normal), 0.0) * viewMatrix).xyz);
        float fresnel = pow(1.0 - clamp(abs(dot(normal, view)),0.0,1.0), 3.0);
        vec3 light = mix(uSkyHorizon, uSkyTop, pow(max(R.y, 0.0), 0.55));
        float towards = dot(R.xz, vec2(0.993, -0.119));
        if (towards > 0.1) {
          vec2 hit = vAtrium.xy + vec2(dot(R.xz, vec2(-0.119, -0.993)),R.y) * (25.0 - vAtrium.z) / towards;
          // Slightly different incidence per suspended panel and silver
          // flashings along the cornice of the reflected terrace.
          vec2 id = floor(vAtrium.xy / vec2(3.275,4.82));
          hit += .10 * sin(id.yx*vec2(23.7, 6.19) + id);
          vec2 cell = hit / vec2(2.65,3.8);
          vec2 bay = abs(fract(cell) - 0.5);
          float tint = fract(sin(dot(floor(cell),vec2(13.641,4.83))) * 4375.22);
          float stucco = 0.15 * fract(floor(cell.x / 4.0)*0.71);
          float sash = (1.0-smoothstep(0.21,0.24,bay.x)) * (1.0-smoothstep(0.28,0.32,bay.y));
          float roof = 21.5 + 1.7 * sin(floor(hit.x / 10.6) * 1.7);
          float muntin = 1.0-smoothstep(0.007,0.019,min(bay.x,bay.y));
          vec3 terrace = vec3(0.40,0.38,0.34) * (1.0 - stucco - (0.76-0.32*tint-0.35*muntin) * sash);
          terrace *= 1.0 - 0.25 * smoothstep(0.417,0.48,bay.y) + 0.19*smoothstep(0.346,0.36,bay.y);
          terrace *= 0.44 + 0.56*smoothstep(0.0,10.0,hit.y);
          terrace *= 1. + .34*(1.-smoothstep(.09,.22,abs(hit.y-roof+.54)));
          light = mix(terrace, light, smoothstep(roof-0.15,roof+0.15,hit.y));
        }
        float flash = pow(max(0.0,dot(R,uSunDir)),260.0) * uSunAmt;
        totalEmissiveRadiance += (light * vec3(0.56,0.74,0.68) + flash * uSunCol) * (1.0 - 0.95*uNight);
        float lobby = 1.0 - smoothstep(7.0,9.0,vAtrium.x);
        diffuseColor.a = mix(0.46,0.82,fresnel) * (1.0-0.49*uNight) * (1.0-0.61*lobby);`);
  };
  return mat;
}

// Printed words share a single texture. The sheltered pavilion on the left has
// individual metal letters, while the boards beside the two doors are Imperial blue.
function lettering(group) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 106px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Imperial College', 16, 101, 980);
  ctx.fillText('London', 16, 221);
  ctx.font = 'bold 58px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('South Kensington Campus', 16, 361, 970);
  ctx.font = '48px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Main entrance', 16, 437);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', alphaTest: 0.36 });
  const geo = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
  function label(x, y, z, w, h, board) {
    const i = pos.length / 3;
    for (const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
      pos.push(x + (u - 0.5) * w, y + (v - 0.5) * h, z);
      uv.push(u, board ? v : 0.5 + 0.5 * v);
    }
    idx.push(i,i+1,i+2, i,i+2,i+3);
  }
  for (const x of [-6.2, 5.43]) label(x, 2.84, 0.45, 2.95, 1.61, true);
  label(-29.47, 6.72, 0.035, 5.8, 1.52, false);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(geo, mat));
  return mat;
}

export function buildExhibition(world, data) {
  const group = new THREE.Group();
  group.name = 'Exhibition Road • Main Entrance';
  const e = data.entrances?.find((p) => p.n === 'Imperial College Main Entrance');
  if (!e) return group;
  const c = Math.cos(e.a), s = Math.sin(e.a);
  const at = (u, v) => [e.x + u*c + v*s, e.z - u*s + v*c];
  const base = world.surfaceAt(...at(0, COL));
  const ground = (u, v) => world.surfaceAt(...at(u,v)) - base;
  group.position.set(e.x, base, e.z);
  group.rotation.y = e.a;
  const structure = [], glass = [], lit = [];
  const box = (color, x, y, z, sx, sy, sz, rot = {}, batch = structure) =>
    batch.push(part(BOX, color, { x, y, z, sx, sy, sz, ...rot }));
  const pane = (x, y, z, sx, sy, ry = 0) =>
    glass.push(part(PLANE, '#518682', { x, y, z, sx, sy, ry }));
  const cyl = (color, x, y, z, r, h, seg = 12) =>
    structure.push(part(CYL(r,r,h,seg), color, { x, y, z }));
  const block = (u, v, w, d, top) =>
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => at(u + i*w/2, v + j*d/2)), base - 3, base + top);

  // Full-height posts continue south over the garden between the entrance and the pavilion.
  // Twin-flanged steel beams span the garden and narrow to the depth of the atrium cornice.
  for (let i = -4; i <= 7; i++) {
    const x = i*BAY, lo = ground(x,COL) - 0.12;
    cyl(WHITE, x, (lo+ROOF)/2, COL, 0.307, ROOF-lo, 18);
    block(x,COL,0.56,0.56,ROOF);
    for (let j=1; j<5; j++) cyl('#b9bdbd', x, ROOF*j/5, COL, 0.319, 0.046);
    for (const dx of i === 7 ? [0] : [0,BAY/2]) {
      const depth = i < -1 ? 20.7 : 5.5;
      const v = COL - depth/2;
      box('#d0d5d7', x+dx, ROOF, v, 0.094, 0.57, depth);
      for (const y of [ROOF-0.276, ROOF+0.276]) box(WHITE, x+dx, y, v, 0.31, 0.046, depth);
    }
  }
  box(WHITE, 1.5*BAY, ROOF, COL, 11*BAY+0.42, 0.59, 0.34);
  for (const z of [1.95,-4.1,-10.1,-15.57]) {
    box(WHITE, -2.75*BAY, ROOF, z, 2.55*BAY, 0.12, 0.13);
  }
  for (const x of [-4*BAY, -3*BAY, -2*BAY]) {
    const g = ground(x,-15.54);
    cyl(WHITE,x,(ROOF+g)/2,-15.54,0.29,ROOF-g);
    block(x,-15.54,0.53,0.53,ROOF);
  }
  // A ledger and short uprights join the lower entrance roof to the front beam grid.
  box(WHITE, -1.62, ROOF, -0.4, 16.76, 0.41, 0.24);
  for (let i=-3; i<=2; i++) box(WHITE, i*BAY/2, 23.29, -0.4, 0.13, 1.48, 0.17);
  // Silver tie rods zigzag between the posts and glazing at each transom.
  for (let k = 1; k <= 4; k++) {
    const y = k*ROOF/5;
    for (let i = 1; i < 7; i++) {
      const x = (i+0.5)*BAY;
      for (const side of [-1,1]) {
        box(WHITE, x+side*BAY*0.25, y, 3.29, Math.hypot(BAY/2,3.54), 0.079, 0.079,
          { ry: -side*Math.atan2(3.54,BAY/2) });
      }
      box(STEEL, x,y,1.14,0.09,0.09,0.92);
    }
  }

  // Reinforcing collars and the fixing shoes of the V-shaped tie rods.
  for(let i=1;i<=7;i++) for (let j=1;j<=4;j++) {
    const h=j*ROOF/5;
    cyl('#d9dddc',i*BAY,h,COL,.329,.079);
    box('#8d989b',i*BAY,h,COL-.337,.16,.128,.17);
  }
  // Return the pale green solar screen around the side visible from the south.
  // A continuous blade per course keeps the triangle count down. Thin vertical
  // steel strips divide those courses into the bays visible in the photographs.
  const width = NORTH-SOUTH, mid = (SOUTH+NORTH)/2, returnDepth = 16.4;
  const bottom = 6.06, top = 22.65;
  const pitch = (top-bottom)/42;
  for (let j=0; j<42; j++) {
    const y = bottom + pitch*(j+0.5);
    const angle = 0.58 - Math.min(j,12)*0.021;
    const color = ['#86a49a','#829e96','#87a599','#809f98'][j%4];
    box(color,mid,y,0.72,width+0.6,0.426,0.055,{rx:-angle});
    box(color,SOUTH-0.19,y,0.72-returnDepth/2,0.055,0.426,returnDepth,{rz:-angle});
  }
  for(let j=0;j<=11;j++) {
    box(STEEL,SOUTH-0.1+width*j/11,(top+bottom)/2,0.86,0.031,top-bottom,0.058);
    box(STEEL,SOUTH-0.32,(top+bottom)/2,0.72-j*returnDepth/11,0.064,top-bottom,0.037);
  }

  // Behind the louvres, an open glazed foyer and the upper office floors.
  box('#3a5755',mid,(top+bottom)/2,-7.86,width,top-bottom,15.75);
  box('#a2afae',mid,22.71,-12.64,width+0.18,0.16,25.43);
  box(FRAME,mid,5.91,-7.74,width+0.11,0.24,16.18);
  box('#8c9b99',mid,11.6,-20.39,width,22.1,9.65);
  box('#b4b4ab',mid,FLOOR-0.51,-8,width,1.02,16.1);
  box('#536571',mid,3.32,-15.48,width,5.08,0.26,{},lit);
  for(let i=-2; i<=2; i++) {
    box('#86928b',mid+3.46*i,3.78,-15.17,2.92,3.81,0.2,{},lit);
    box('#343d41',mid+3.46*i,3.13,-15.02,0.06,4.45,0.16);
  }
  box('#435156',mid,-1.37,-12.7,width,3.71,25.45);
  pane(mid,3.35,0.08,width,5.08);
  pane(SOUTH,3.35,-7.76,15.7,5.08,-Math.PI/2);
  for(let j=0;j<=12;j++) {
    box(FRAME,SOUTH+j*width/12,3.4,0.06,0.068,5.12,0.16);
    box(FRAME,SOUTH,3.4,-j*1.31,0.16,5.12,0.068);
  }
  for (const y of [0.95,4.74,5.72]) {
    box(FRAME,mid,y,0.05,width,0.089,0.17);
    box(FRAME,SOUTH,y,-7.81,0.17,0.089,15.72);
  }
  for (const x of [-7.59,-0.33,6.91]) {
    box('#a9cdc3',x,3.36,-1.69,0.86,5.16,0.92,{},lit);
    for (const z of [-4,-9,-13]) box('#f7f3e7',x,5.74,z,2.67,0.06,0.35,{},lit);
  }
  box('#d3c9b5',-2,1.4,-8.76,8.55,1.08,1.54);
  box('#f5efda',-2,1.95,-8.76,8.71,0.08,1.7,{},lit);
  for (const x of [-4.6,-2,0.6]) box('#2d3739',x,2.22,-9,0.68,0.44,0.06);

  // Stepped granite apron. The north end meets the rising pavement a step sooner.
  const landing = 2.35, tread = 0.43;
  for(let k=0;k<=6;k++) {
    const w = k ? tread : landing, z = k ? landing+(k-0.5)*tread : landing/2;
    const y = FLOOR - k*0.145;
    box(STONE,mid,y-0.66,z,width,1.32,w);
    box('#8f8c85',mid,y-0.06,z+w/2+0.005,width,0.04,0.019);
    const [x0,z0] = at(mid,z);
    world.addPlatform({x:x0,z:z0,a:-e.a,hu:width/2,hv:w/2+0.006,y:base+y});
  }
  for (const u of [SOUTH+0.09, -0.19, 6.06]) {
    const len = 6*tread;
    box(STEEL,u,FLOOR+0.49,landing+len/2,0.062,0.065,Math.hypot(len,0.87),{rx:Math.atan2(0.87,len)});
    for (const [v,y] of [[landing,FLOOR],[landing+len,0]]) box(STEEL,u,y+0.45,v,0.063,0.93,0.063);
  }
  for (const u of [SOUTH,6.27]) {
    box('#afaead',u,0.77,2.09,0.24,1.82,4.2);
    block(u,2.09,0.24,4.2,1.68);
  }

  // Two projecting revolving doors, with curved glass, spider frames and safety dots.
  for (const x of [-2.85,2.31]) {
    const r = 1.61, z = 0.31;
    glass.push(part(CYL(r,r,2.72,28,true),'#779792',{x,y:FLOOR+1.36,z}));
    cyl(STEEL,x,FLOOR+2.78,z,r+0.08,0.19,28);
    cyl(WHITE,x,FLOOR+2.9,z,r+0.06,0.06,28);
    cyl(FRAME,x,FLOOR+0.04,z,r,0.08,28);
    cyl(STEEL,x,FLOOR+1.35,z,0.058,2.7);
    for (let j=-4;j<=4;j++) {
      const a=j*Math.PI/8;
      const u=x+r*Math.sin(a), v=z+r*Math.cos(a);
      box(WHITE,u,FLOOR+1.41,v,0.064,2.84,0.061,{ry:a});
      box('#4b5863',u,FLOOR+2.79,v+0.043,0.52,0.078,0.052,{ry:a});
      for (const h of [0.96,1.43]) box('#faf8ec',u,FLOOR+h,v+0.054,0.096,0.079,0.072);
    }
    for (const a of [0.57,0.57+Math.PI/2]) {
      pane(x,FLOOR+1.35,z,3.15,2.64,a);
      box(STEEL,x,FLOOR+1.12,z,3.12,0.048,0.05,{ry:a});
    }
    world.addCollider(Array.from({length:20},(_,i) => at(x+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10))),base-1,base+FLOOR+3);
  }
  for (const x of [-6.2,5.43]) box(BLUE,x,2.84,0.36,3.23,1.98,0.135,{},lit);
  // Ashlar on the low pavilion set apart from the glazed entrance.
  box('#b4b1a9',-29.49,2.95,-3.98,7.01,11.02,7.94);
  for(let j=0;j<18;j++) {
    const y = 0.23+j*0.46;
    box('#858687',-29.49,y,0,7.01,0.019,0.026);
    for (let i = 0; i<3; i++) box('#858687',-32.65+2.25*i+(j%2)*1.1,y+0.23,0,0.017,0.461,0.025);
  }
  block(-29.49,-3.98,7.01,7.94,8.48);

  // Pale parapet and coping, and the external return stair in the gap at the rear.
  box('#c3c2be',-18.2,0.23,-0.14,15.76,2.51,0.79);
  box('#deded9',-18.2,1.52,-0.14,15.8,0.094,0.85);
  block(-18.2,-0.14,15.76,0.79,1.56);
  for(let i=0;i<=9;i++) box('#a5a5a1',-25.92+1.71*i,.72,.26,.016,1.53,.017);
  // Glazing behind the open frame. The stair remains visible at the
  // northern end through the break between the pavilions.
  box('#48545a',-20.6,3.55,-16.17,11.98,6.46,.27);
  pane(-20.6,3.58,-16.01,11.92,6.02);
  for (let k=0;k<9;k++) box(STEEL,-26.6+k*1.5,3.6,-15.92,.076,6.21,.12);
  for (const y of [1.63,3.24,6.6]) box(WHITE,-20.6,y,-15.92,12.01,.086,.13);
  for(let j=0;j<4;j++) box(BLUE,-25+j*3,1.84,-15.98,2.89,.42,.046);
  for (const z of [-21.19,-16.63]) cyl(STEEL,-11.74,6.28,z,0.18,15.51);
  for(let i=0; i<=5; i++) {
    const h=i*2.8;
    const side = i%2 ? -1 : 1;
    cyl(WHITE,-11.74,h,-18.91-side*2.28,1.36,0.17,20);
    if(i===5) break;
    for(let j=0; j<15; j++) {
      const t = (j+0.5)/15;
      box(WHITE,-11.74+side*0.65,h+t*2.8,-18.91+side*(t-0.5)*4.6,1.27,0.091,0.31);
    }
    box(WHITE,-11.74+side*1.28,h+1.87,-18.91,0.086,1.03,5.4,{rx:-side*Math.atan2(2.8,4.6)});
    const landing = new THREE.CylinderGeometry(1.36,1.36,1.01,10,1,true,-Math.PI/2,Math.PI);
    structure.push(part(landing,WHITE,{x:-11.74,y:h+0.49,z:-18.91-side*2.28,ry:side>0?Math.PI:0}));
  }
  block(-11.74,-18.91,2.76,7.36,15.12);

  // The northern wing overlaps a surveyed building, so its street-facing details sit
  // in a shallow space in front of that shell. The curved drum is a cylindrical segment.
  const end = 45.92, span = end-NORTH;
  box('#334c51',(NORTH+end)/2,11.93,0.21,span,24.42,0.09,{},lit);
  const drum = new THREE.CylinderGeometry(12,12,22,36,1,true,-0.93,1.86);
  for (const attr of [drum.attributes.position,drum.attributes.normal]) {
    const pos = attr === drum.attributes.position;
    for(let i=0;i<attr.count;i++) attr.setZ(i,pos ? 0.31+(attr.getZ(i)-7.17)*0.17 : attr.getZ(i)*1.7);
  }
  drum.normalizeNormals();
  // Vertical cladding seams and broad highlights make the curvature legible after dark.
  const metal = part(drum,'#bda88b',{x:19.2,y:12.6});
  const tone = metal.attributes.color;
  for (let i=0; i<tone.count; i++) {
    const x = metal.attributes.position.getX(i) - 19.2;
    const f = 0.44 + 0.39*Math.cos(x*0.15) + 0.27*Math.cos(0.51*x);
    tone.setXYZ(i,tone.getX(i)*f,tone.getY(i)*f,tone.getZ(i)*f);
  }
  lit.push(metal);
  for (let j=-3; j<=3; j++) {
    const a = j*0.23;
    box('#756d63',19.2+12*Math.sin(a),12.6,0.32+(12*Math.cos(a)-7.17)*0.17,0.032,22,0.02);
  }
  for(let k=0;k<6;k++) {
    const y = 1.8+k*3.75;
    box('#719594',32,y+1.6,0.34,6.35,3.48,0.09,{},lit);
    box('#b5c6c4',32,y,0.43,6.35,0.17,0.31);
    for (let j=0;j<3;j++) box('#f8eada',29.92+j*2.1,y+3.04,0.48,1.1,0.046,0.09,{},lit);
    // The stairs have curved landings cantilevered beyond each of the two flights.
    for (const dir of [-1,1]) {
      const h = dir === 1 ? y : y+1.875;
      structure.push(part(CYL(1.24,1.24,0.16,18),WHITE,{x:39.6-1.78*dir,y:h,z:0.83,sz:0.35}));
      for(let j=0;j<11;j++) {
        const t = (j+0.5)/11 - 0.5;
        box('#d7dfda',39.6+dir*3.55*t,h+(0.5+t)*1.875,0.85+dir*0.14,0.34,0.079,0.23);
      }
      box(WHITE,39.6,h+1.8,0.85+dir*0.18,4.04,0.054,0.05,{rz:dir*Math.atan2(1.875,3.55)});
    }
  }
  pane((NORTH+end)/2,11.89,1.45,span,24.36);
  for(let j=0;j<=18;j++) box(FRAME,NORTH+span*j/18,11.86,1.45,0.057,24.32,0.09);
  for(let k=1;k<=5;k++) box('#677e7d',(NORTH+end)/2,ROOF*k/5,1.45,span,0.061,0.078);
  for(const x of [NORTH,end]) pane(x,11.9,0.67,1.61,24.4,Math.PI/2);
  for(const y of [0.95,1.59]) {
    for(let j=0; j<100; j++) {
      const x = NORTH+0.18+span*j/100;
      box('#faf8ec',x,y+ground(x,1.45),1.475,0.055,0.054,0.035);
    }
  }
  box(WHITE,(NORTH+end)/2,ROOF-0.13,0.7,span,0.23,1.7);
  block((NORTH+end)/2,0.68,span,1.52,ROOF);

  // The Environment Agency return rises from 25.9 m at the atrium eaves to
  // about 26.5 m in the middle. A shallow crown spans the older flat roof.
  const eave = 26.05 - base;
  const crown = v => eave + 0.46 * (1 - ((v + 15) / 10) ** 2);
  for (let k=0; k<8; k++) {
    const v = -25 + k*2.5, a = crown(v), b = crown(v+2.5);
    const rot = {rx: -Math.atan2(b-a,2.5)};
    box('#a2b9ba',27.93,(a+b)/2-0.025,v+1.25,34.1,0.054,2.53,rot);
    for(let j=0; j<=9; j++) {
      box(WHITE,10.9+j*3.785,(a+b)/2+0.027,v+1.25,0.104,0.089,2.54,rot);
    }
    box('#ced8d9',27.93,a+0.013,v,34.2,0.071,0.081);
  }
  box('#ced8d9',27.93,eave+0.013,-5,34.2,0.071,0.081);
  // A compact upstand in the survey at the back of the entrance, next to the old block.
  box('#c5c7c3',6.26,25.84,-23.76,3.66,6.37,3.18);
  box('#797f81',6.26,29.1,-23.76,3.81,0.18,3.32);
  for (let j=0; j<7; j++) box('#757e7f',6.26,27.52+j*0.17,-22.15,2.75,0.12,0.12);

  const shell = new THREE.Mesh(mergeParts(structure),world.propMat);
  shell.castShadow = world.quality !== 'low';
  shell.receiveShadow = true;
  const glow = new THREE.MeshLambertMaterial({ vertexColors:true, emissive:'#ffd7a3' });
  // Keep the colour of each lit surface. The blue of the entrance boards and the
  // warmer metal of the lecture theatres remain distinct after dark.
  glow.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
  };
  glow.customProgramCacheKey = () => 'exhibition-lights-v1';
  const sign = lettering(group);
  group.add(shell,new THREE.Mesh(mergeParts(glass),curtainGlass()),new THREE.Mesh(mergeParts(lit),glow));
  world.nightHooks.push(n => {
    glow.emissiveIntensity = 0.085 + 0.52*n;
    sign.emissiveIntensity = 0.1 + 0.53*n;
  });
  return group;
}
const PLANE = new THREE.PlaneGeometry(1,1);
