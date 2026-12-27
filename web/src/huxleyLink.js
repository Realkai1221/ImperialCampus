// The turn into Huxley at the west end of Sherfield Walkway, down one
// storey to the Queen's Gate reception. Coordinates in the frame of No. 180.
// +u is south along the façade, +v is west towards the street.
import * as THREE from 'three';
import { BuildingBuilder, BOX, CYL, part, mergeParts, ringOf } from './geom.js';
import { automaticDoor } from './doors.js';

const EXIT = -1.4, TURN = -32.91, TOP = -28.2, FOOT = -20.8, TREAD = .33;
const ALLOY='#b5b9ba', DARK='#263d4d', WHITE='#edeae2', BLUE='#19497a';

// Clip the two doorway boxes out of the generated Huxley base. Carry through
// every vertex attribute, including storey datum and procedural window UVs.
// Splitting the outline into two buildings would shift all 45 precast bays.
function portals(geometry,local,holes) {
  const attributes=Object.entries(geometry.attributes);
  const result=attributes.map(()=>[]);
  function vertex(i) {
    const fields=[];
    for (const [,a] of attributes) for (let j=0;j<a.itemSize;j++) fields.push(a.array[i*a.itemSize+j]);
    const [u,v]=local(fields[0],fields[2]);
    return [u,v,...fields];
  }
  function emit(p) {
    let k=2;
    for (let i=0;i<attributes.length;i++) {
      const n=attributes[i][1].itemSize;
      for (let j=0;j<n;j++) result[i].push(p[k++]);
    }
  }
  function draw(poly) {
    for (let i=1;i<poly.length-1;i++) {
      emit(poly[0]); emit(poly[i]); emit(poly[i+1]);
    }
  }
  function cut(poly,h) {
    if (poly.length<3) return;
    if (h===holes.length) return draw(poly);
    const [u0,u1,v0,v1,y0,y1]=holes[h];
    const faces=[[0,u0,1],[0,u1,-1],[1,v0,1],[1,v1,-1],[3,y0,1],[3,y1,-1]];
    if (faces.some(([axis,b,s])=>poly.every(p=>(p[axis]-b)*s<=0))) return cut(poly,h+1);
    for (const [axis,b,s] of faces) {
      const inside=[], outside=[];
      for (let j=0;j<poly.length;j++) {
        const a=poly[j], next=poly[(j+1)%poly.length];
        const da=(a[axis]-b)*s, db=(next[axis]-b)*s;
        (da>=0 ? inside:outside).push(a);
        if ((da>=0)!==(db>=0)) {
          const t=da/(da-db), hit=a.map((v,k)=>v+(next[k]-v)*t);
          inside.push(hit);
          outside.push(hit);
        }
      }
      cut(outside,h+1);
      poly=inside;
      if (poly.length<3) return;
    }
  }
  for (let i=0;i<geometry.attributes.position.count;i+=3) cut([vertex(i),vertex(i+1),vertex(i+2)],0);
  for (const [i,[name,a]] of attributes.entries()) geometry.setAttribute(name,new THREE.Float32BufferAttribute(result[i],a.itemSize));
  geometry.computeBoundingSphere();
  return geometry;
}

function shell(world,group,at,local,lobby,Y) {
  const {data}=world;
  const records=data.buildings.filter(b=>data.facades[b.fs]?.name==='Huxley Building');
  const base=records.find(b=>!b.m);
  const outline=ringOf(base.r[0]);
  // The low south return previously overlapped the north wall of the bridge.
  for (const i of [11,12,13,14]) outline[i][1]-=1.1;
  const bb=new BuildingBuilder((x,z)=>world.heightAt(x,z));
  bb.addBuilding({...base,r:[outline.flat(),...base.r.slice(1)]},data.facades);
  const mesh=new THREE.Mesh(portals(bb.geometry(),local,[
    [-3.03,1.52,-2.6,.25,lobby-.06,lobby+2.56],
    [5.35,10.2,TURN-2.08,TURN+2.08,Y-.05,Y+2.85],
  ]),world.buildingMat || world.propMat);
  mesh.name='Huxley · open base';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
  // Existing upper-storey colliders in the export run down to the ground.
  // Keep each one at the surveyed underside. Divide just the lower storey.
  for (const b of records) {
    const old=world.col.polys.find(p=>p.ring.length*2===b.r[0].length && p.ring.some(([x,z])=>x===b.r[0][0] && z===b.r[0][1]));
    if (!old) continue;
    if (b.m) { old.y0=b.b+b.m; continue; }
    world.col.remove(old);
    world.addCollider([...outline.slice(0,14),at(7.54,-35.04),at(-.65,-35.04),at(-.65,-10.1),
      at(-4.62,-10.1),at(-4.62,.04),...outline.slice(23)],b.b,b.b+b.h);
    world.addCollider([at(7.56,-30.76),...outline.slice(14,23),at(1.54,.04),at(1.54,-1.43),
      at(5.96,-1.43),at(5.96,-30.76)],b.b,b.b+b.h);
    world.addCollider(outline,Y+2.87,b.b+b.h);
  }
}

// A soft pool of light under each luminaire, joints in the pale stone
// and acoustic ceiling, and warm light reflected by the stairwell walls.
function finish() {
  const mat=new THREE.MeshBasicMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'huxley-foyer-v1';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHall, vFace;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvHall=position; vFace=normal;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vHall, vFace;
      float seam(vec2 p) {
        vec2 d=abs(fract(p+.5)-.5);
        vec2 filterWidth=max(fwidth(p),vec2(.0001));
        vec2 line=clamp((.006-d)/filterWidth+.5,0.,1.)*min(vec2(1.),.005/filterWidth+.17);
        return max(line.x,line.y);
      }`).replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=vHall, n=normalize(vFace);
      vec2 spot=abs(fract((q.xz-vec2(.3,-.2))/vec2(3.,2.7))-.5);
      float shade=.49+.33*exp(-8.*dot(spot,spot))+.14*smoothstep(-9.,0.,q.z);
      float edge=min(5.78-q.x,q.x+(q.z<-10.?.5:4.4));
      shade*=.61+.39*smoothstep(-.1,1.,edge);
      vec2 tile=q.xz/.61;
      if (abs(n.y)>.94 && diffuseColor.r>.39) {
        if (n.y>.9) shade*=1.-.37*exp(-3.*max(0.,edge));
        float tint=fract(sin(dot(floor(tile),vec2(53.1,21.11)))*15482.);
        shade*=.97+.08*tint-.36*seam(tile);
        if(n.y>.9) shade+=.12*exp(-25.*spot.x*spot.x);
      } else {
        shade*=.94+dot(n,vec3(-.11,.17,.076));
        if (abs(n.x)>.96 && diffuseColor.r>.46) shade*=1.-.22*seam(q.zy/vec2(1.22,3.));
      }
      diffuseColor.rgb*=vec3(1.0,.97,.92)*shade;`);
  };
  return mat;
}

export function buildHuxleyLink(world,Y) {
  const group=new THREE.Group();
  group.name='Huxley · Sherfield Walkway to Queen’s Gate';
  const e=world.data.entrances.find(e=>e.n==='Huxley Building');
  if (!e) return group;
  const c=Math.cos(e.a),s=Math.sin(e.a);
  const at=(u,v)=>[e.x+u*c+v*s,e.z-u*s+v*c];
  const local=(x,z)=>[(x-e.x)*c-(z-e.z)*s,(x-e.x)*s+(z-e.z)*c];
  const street=world.heightAt(...at(0,2)), lobby=street+.45, rise=(Y-lobby)/18;
  const mid=Y-9*rise, first=TOP+9*TREAD, last=FOOT-9*TREAD;
  shell(world,group,at,local,lobby,Y);
  const hall=new THREE.Group();
  hall.position.set(e.x,0,e.z); hall.rotation.y=e.a; group.add(hall);
  const solid=[],glass=[],lamps=[];
  const box=(col,x,y,z,sx,sy,sz,rot={},batch=solid)=>batch.push(part(BOX,col,{x,y,z,sx,sy,sz,...rot}));
  const block=(u,v,w,d,bot=-3,top=Y+2.84)=>world.addCollider(
    [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)),bot,top);
  const wall=(u,v,w,d,lo,hi,col=WHITE)=>{
    box(col,u,(lo+hi)/2,v,w,hi-lo,d);
    block(u,v,w,d);
  };
  const floor=(a,b,v0,v1,y,col='#d9d6ce',h=.2)=>box(col,(a+b)/2,y-h/2,(v0+v1)/2,b-a,h,v1-v0);
  const lamp=(x,y,z)=>box('#fff7db',x,y,z,.27,.032,1.12,{},lamps);
  const pane=(x,y,z,sx,sy,ry=0)=>glass.push(part(new THREE.PlaneGeometry(sx,sy),'#80aab6',{x,y,z,ry}));
  function level(v) {
    if (v<TOP) return Y;
    if (v<first) return Y-rise*(1+Math.floor((v-TOP)/TREAD));
    if (v<last) return mid;
    if (v<FOOT) return mid-rise*(1+Math.floor((v-last)/TREAD));
    return lobby;
  }
  world.huxleyHeight=(x,z)=>{
    if (x < -182 || x > -143 || z < -50 || z > -32) return null;
    const [u,v]=local(x,z);
    if (v>EXIT) {
      if (u < -3.03 || u>1.5 || v>.35) return null;
      return v>0 ? street+.15 : v>-.35 ? street+.30 : lobby;
    }
    if (v<-35 || u < (v<-10 ? -.55:-4.5)) return null;
    if (v<TURN+2.12 && u<=10.97) return Y;
    return u<=5.95 ? level(v) : null;
  };

  // The ramp runs along the outside of Huxley. Its south side remains
  // open to Wells Way. Turn north at the level landing to enter level 3.
  const roof=Y+2.8;
  floor(-.53,10.98,-35,TURN+2.02,Y,'#aca9a0',.34);
  floor(-.53,11.04,-35.12,TURN+2.14,roof+.22,WHITE,.22);
  wall(8.347,TURN+2,5.19,.161,Y,roof,'#e9e4d4');
  wall(7.094,TURN-2,2.63,.176,Y,roof,'#e6e5e1');
  block(10.866,TURN,.135,4.14,Y-.37,roof);
  for(const y of [Y+.075,Y+1.067])box(BLUE,10.787,y,TURN,.104,.091,4.12);
  for(let i=0;i<34;i++)box(BLUE,10.787,Y+.555,TURN-1.983+.12*i,.043,.961,.081);
  for(const i of [-1,0,1])box(BLUE,10.787,Y+1.411,TURN+1.992*i,.107,2.822,.121);
  box('#f3ebd8',9.021,Y+1.357,TURN+1.88,2.237,1.926,.126);
  for(let i=0;i<8;i++)box(i%2?'#b9c9db':'#d0d8dc',8.982,Y+.638+.16*i,TURN+1.797,1.911,.144,.03);
  // Two telescoping panels, measured total clear width 1510 mm.
  for(const d of [-1,1]) {
    const edge=TURN+d*.793;
    for(const v of [edge,TURN+d*1.576])box(WHITE,7.08,Y+1.141,v,.119,2.282,.076);
    pane(7.08,Y+1.145,TURN+d*1.154,.72,2.226,Math.PI/2);
    for(const y of [.058,2.212])box(WHITE,7.08,Y+y,TURN+d*1.162,.116,.1,.709);
    box('#e4e3d8',7.08,Y+1.165,TURN+1.817*d,.193,2.334,.421);
    block(7.08,TURN+d*1.402,.239,1.294,Y-.35,roof);
  }
  box(WHITE,7.08,Y+2.52,TURN,.208,.57,4.044);
  box('#666866',7.182,Y+2.289,TURN,.06,.091,3.194);
  box('#292b2a',7.214,Y+2.301,TURN,.089,.071,.27);
  box('#8e9994',7.089,Y+.002,TURN,.213,.004,1.517);
  block(7.08,TURN,.24,4,Y+2.237,roof);
  automaticDoor(world,group,{centre:at(7.08,TURN),axis:[s,c],sill:Y,width:1.51,height:2.235,
    name:'Huxley · Walkway entrance',frame:WHITE});
  lamp(9.5,roof-.016,TURN);

  // Bright upper landing, closed double doors and two flights with a rest.
  wall(2.62,-34.97,6.44,.2,Y,roof);
  wall(-.54,-22.48,.21,25,lobby,roof);
  wall(5.86,-16.11,.2,29.69,lobby,roof);
  floor(-.52,5.88,TURN+2.02,TOP,Y);
  floor(-.52,5.88,TURN+2.02,-16.9,roof+.21,WHITE,.21);
  floor(-.52,5.88,FOOT,-10,lobby);
  for(const [v,y] of [[TOP,Y],[last,mid]]) {
    for(let j=0;j<9;j++) {
      const h=y-(j+1)*rise, z=v+(j+.5)*TREAD;
      box('#d3d1c9',2.66,h-.23,z,6.28,.46,TREAD);
      box('#414347',2.66,h+.003,z+TREAD/2-.036,6.28,.006,.062);
      box('#a7a7a1',2.66,h-.033,z+TREAD/2-.005,6.28,.059,.009);
    }
    const len=TREAD*9;
    for(const u of [-.17,1.38,5.52]) {
      const angle=Math.atan2(9*rise,len);
      for(const dy of [.54,.94]) box(ALLOY,u,y-4.5*rise+dy,v+len/2,.054,.063,Math.hypot(len,9*rise),{rx:angle});
      for(let i=0;i<4;i++) solid.push(part(CYL(.033,.033,1.04,10),ALLOY,{x:u,y:y-i*3*rise+.414,z:v+i*len/3}));
    }
  }
  floor(-.52,5.88,first,last,mid);
  for(const u of [-.17,1.38,5.52]) {
    box('#916141',u,mid+.99,(first+last)/2,.084,.067,last-first+.04);
    for(const h of [.54,.94]) box(ALLOY,u,mid+h,(first+last)/2,.054,.064,last-first);
    block(u,(TOP+FOOT)/2,.089,FOOT-TOP+.1);
  }
  for (const z of [-33.03,-30.33,-27.63,-24.93,-22.23,-19.53]) {
    for(const x of [1.6,4.49]) lamp(x,roof-.015,z);
  }

  // Level 2 opens into the west reception. Keep the Clore theatre on the
  // visitor's right when entering from Queen's Gate.
  const lid=lobby+3.66;
  floor(-4.52,5.87,-10,EXIT,lobby);
  floor(-4.52,5.87,-10,EXIT,lid+.23,WHITE,.23);
  floor(-.55,5.87,-16.9,-10,lid+.24,WHITE,.24);
  wall(-4.47,-5.7,.2,8.59,lobby,lid);
  wall(-2.41,-10,4.09,.16,lobby,lid);
  wall(3.66,-1.51,4.41,.2,lobby,lid,'#bbc1c0');
  wall(-3.74,-1.51,1.48,.2,lobby,lid);
  box('#b7b7b4',2.66,(lid+roof)/2,-16.91,6.37,roof-lid,.19);
  block(2.66,-13.35,6.36,7.14,lid,roof);
  block(.76,-5.72,10.31,8.58,lid,roof);
  block(.72,-1.41,1.65,.49,lobby+2.48,lid);
  block(-1.59,-.63,3.14,2.09);
  block(1.47,-2,.13,1.35);
  for(const z of [-15,-12.3,-9.6,-6.9,-4.2,-2.11]) {
    for(const x of z>-10 ? [-2.2,.8,3.88]:[1.2,4.31]) lamp(x,lid-.018,z);
  }
  box('#39474b',-.81,lobby+.006,-2.91,4.42,.012,2.98);
  for(let j=0;j<28;j++) box('#4d5659',-.81,lobby+.014,-1.46-j*.1,4.41,.005,.019);

  const signs=[];
  function sign(text,x,y,z,w,h,a=0) {
    box('#203957',x,y,z,w,h,.059,{ry:a});
    signs.push({text,x:x+.033*Math.sin(a),y,z:z+.033*Math.cos(a),w:w*.96,h:h*.96,a});
  }
  function doors(u,y,v,side,title) {
    const angle=side*Math.PI/2;
    box(DARK,u,y+1.19,v,.13,2.38,2.56);
    for(const j of [-1,1]) {
      box('#946247',u+side*.065,y+1.15,v+j*.598,.07,2.27,1.18);
      box(ALLOY,u+side*.112,y+1.34,v+j*.54,.036,1.51,.418);
      box('#34566a',u+side*.14,y+1.34,v+j*.54,.035,1.43,.339);
      box(ALLOY,u+side*.157,y+1.03,v+j*.123,.051,.54,.055);
    }
    sign(title,u+side*.078,y+2.49,v,2.55,.33,angle);
    block(u+side*.05,v,.24,2.56);
  }
  doors(-.37,Y,TURN,1,'←   Queen’s Gate   ·   Level 2');
  doors(5.69,lobby,-8.07,-1,'213   Clore Lecture Theatre');
  doors(-.36,lobby,-13.1,1,'Computing     ·     Mathematics');
  for(const u of [-.45,5.75]) {
    box('#5e6463',u,Y+.067,u<0?-31.58:-29.61,.054,.145,u<0?6.64:2.67);
    box('#5e6463',u,lobby+.079,-15.33,.054,.166,10.63);
  }
  for(const j of [0,1,2,3,4,5]) {
    const x=1.53+j*.6;
    box('#b5b0a6',x,Y+1.42,-34.843,.026,2.76,.041);
  }
  sign('Huxley Building    ·    Level 3',7.24,Y+2.56,TURN,3.147,.294,Math.PI/2);
  sign('Huxley Building',9.021,Y+2.109,TURN+1.78,2.043,.284,Math.PI);
  sign('Entrance   →',9.021,Y+.594,TURN+1.78,2.042,.215,Math.PI);
  sign('Sherfield Walkway    ·    Dalby Court   →',6.92,Y+2.59,TURN,3.94,.39,-Math.PI/2);
  sign('Huxley Building     3',2.64,Y+1.64,-34.79,4.2,.58);
  sign('↑    Queen’s Gate     ·     180',2.66,lid+.39,-17.044,4.08,.51,Math.PI);
  sign('↑    Sherfield Walkway    ·    Dalby Court',2.65,lid-.24,-16.68,4.15,.39);
  block(2.65,-16.68,4.15,.13,lid-.47,roof);
  sign('Queen’s Gate    ↑',.61,lobby+2.79,-1.58,2.5,.361,Math.PI);
  // An illuminated building directory and a slim, slatted radiator cover
  // on the wall beside the street doors. The passages remain unobstructed.
  box('#364c61',3.76,lobby+1.76,-1.63,2.61,2.51,.131);
  sign('Huxley Building',3.76,lobby+2.7,-1.718,2.41,.36,Math.PI);
  for(const [j,text] of ['3     Sherfield Walkway','2     Clore Lecture Theatre','2     Queen’s Gate','1     Lecture rooms'].entries()) {
    sign(text,3.76,lobby+2.18-j*.39,-1.72,2.37,.31,Math.PI);
  }
  box('#686963',3.76,lobby+.286,-1.701,2.97,.411,.21);
  for(let j=0;j<7;j++) box(ALLOY,3.76,lobby+.127+.054*j,-1.831,2.84,.027,.053);
  block(3.76,-1.706,3.07,.312);
  // Timber dado, stainless kerbs and the air returns over the landing.
  for (const [x,end] of [[5.72,-3.51],[-.397,-10.165]]) {
    const len=end+20.78;
    box('#7e776c',x,lobby+.103,(end-20.78)/2,.105,.206,len);
    box('#b5855e',x,lobby+1.02,(end-20.78)/2,.093,.136,len);
  }
  for (const x of [.58,3.98]) {
    box('#535d60',x,roof-.023,-31.53,1.29,.062,.57);
    for(let i=0;i<7;i++) box(ALLOY,x,roof-.062,-31.756+.077*i,1.27,.024,.048);
  }
  // Closed display case on the stair wall, with original graph panels.
  for (const [j,v] of [-27.27,-24.38,-21.56].entries()) {
    const y=level(v)+1.91;
    box('#a9aaa6',-.36,y,v,.091,1.59,1.951);
    box(['#1d4459','#285579','#2d374c'][j],-.291,y,v,.071,1.5,1.856);
    for(let i=0;i<28;i++) {
      const t=i/28, h=.25+.18*Math.sin(t*6.29+j*1.65);
      box(['#dd8a56','#8fd2c9','#7ebed7'][j],-.246,y+.12-.12*Math.cos(11*t),v-.806+1.64*t,.03,h,.037);
    }
    sign(['Computing','Mathematics','Engineering'][j],-.223,y-.493,v,1.697,.295,Math.PI/2);
  }

  // Welcome desk 4 m behind the doors, lowered worktop, screens and lights.
  box('#875f46',-2.93,lobby+.54,-5.47,2.67,1.08,1.21);
  box('#875f46',-1.23,lobby+.347,-5.47,.74,.694,.77);
  box('#3e3f3a',-2.57,lobby+.064,-5.47,3.34,.127,1.113);
  block(-2.67,-5.47,3.22,1.35);
  for(let j=0;j<20;j++) box('#b0825d',-4.2+j*.133,lobby+.57,-4.857,.085,.88,.036);
  box(WHITE,-2.98,lobby+1.092,-5.46,2.82,.072,1.36);
  box(WHITE,-1.37,lobby+.752,-5.39,.84,.061,1.33);
  for(const u of [-3.83,-2.26]) {
    box(DARK,u,lobby+1.231,-5.54,.071,.24,.09);
    box('#232933',u,lobby+1.42,-5.54,.56,.333,.063);
  }
  box('#214576',-2.51,lobby+1.76,-9.86,3.51,2.63,.085);
  sign('Huxley Building',-2.51,lobby+2.12,-9.79,3.31,.47);
  sign('Reception',-2.51,lobby+1.61,-9.79,2.35,.36);
  // The amber line follows the separate timber cap on the stone stair.
  for (let i=0;i<12;i++) {
    const z=-30+i*1.23, h=level(z);
    box('#c0bcb3',5.734,(h+roof)/2,z,.038,roof-h,.028);
  }
  for(const [v,y] of [[TOP,Y],[last,mid]]) for (const u of [1.38,5.52]) {
    const len=9*TREAD;
    box('#916141',u,y-4.5*rise+1,v+len/2,.084,.07,Math.hypot(len,9*rise),{rx:Math.atan2(9*rise,len)});
  }
  const atlas=document.createElement('canvas');
  atlas.width=1024;atlas.height=signs.length*104;
  const ink=atlas.getContext('2d');
  ink.fillStyle='#153556'; ink.fillRect(0,0,atlas.width,atlas.height);
  ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle='#ffffff';ink.font='bold 69px Arial, sans-serif';
  const xyz=[],uv=[];
  signs.forEach(({text,x,y,z,w,h,a},i)=>{
    ink.fillText(text,512,i*104+53,964);
    for (const [du,dv] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      xyz.push(x+(du-.5)*w*Math.cos(a),y+(dv-.5)*h,z-(du-.5)*w*Math.sin(a));
      uv.push(du,1-(104*i+(dv?1:103))/atlas.height);
    }
  });
  const display=new THREE.BufferGeometry();
  display.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  display.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const tex=new THREE.CanvasTexture(atlas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const glazing=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.26,depthWrite:false});
  glazing.forceSinglePass=true;
  hall.add(new THREE.Mesh(display,new THREE.MeshBasicMaterial({map:tex})),
    new THREE.Mesh(mergeParts(solid),finish()),
    new THREE.Mesh(mergeParts(lamps),new THREE.MeshBasicMaterial({color:'#fffbe8'})),
    new THREE.Mesh(mergeParts(glass),glazing));
  return group;
}
