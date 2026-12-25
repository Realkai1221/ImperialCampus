// Prince Consort Road. u runs west along the front, v points out into the street.
// The original mapped block stays behind this skin, including its roof plant and collider.
import * as THREE from 'three';
import { BOX, part, mergeParts } from './geom.js';
import { masonryMaterial } from './queenstower.js';

const STONE = '#e4ddce', LIGHT = '#f3ebdb', EDGE = '#c8bdab', SHADE = '#ac9e8a';
const METAL = '#373738', FRAME = '#ede8da', SLATE = '#555965';
const arch = new THREE.TorusGeometry(1, .045, 5, 28, Math.PI);
const ring = new THREE.TorusGeometry(1, .19, 5, 12);
const ball = new THREE.SphereGeometry(1, 9, 7);
const dark = ['#405064', '#334659', '#44515a', '#4c5964', '#62707a'];

export function buildMines(L, world) {
  const group = new THREE.Group();
  group.name = 'Royal School of Mines · Prince Consort Road';
  const c = Math.cos(L.a), s = Math.sin(L.a);
  const toWorld = (u, v) => [L.x + c * u + s * v, L.z - s * u + c * v];
  // The LiDAR crown detector followed the stone cornices. Preserve the
  // two much lower, real street trees further out on the western pavement.
  world.hideTrees((x,z) => {
    const dx=x-L.x, dz=z-L.z;
    const u=c*dx-s*dz, v=s*dx+c*dz;
    return Math.abs(u)<69.6 && v>0 && v<5.3;
  });
  const base = world.heightAt(...toWorld(0, 7.75)) + .015;
  group.position.set(L.x, base, L.z);
  group.rotation.y = L.a;
  const rect = (u0, u1, v0, v1) => world.addCollider(
    [[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v]) => toWorld(u,v)), base - 6, base + 24);
  const trim = [], stone = [], glazing = [];
  const box = (col, x, y, z, sx, sy, sz, rz = 0, ry = 0, rx = 0, list = trim) =>
    list.push(part(BOX, col, {x, y, z, sx, sy, sz, rx, ry, rz}));
  const block = (x,y,z,w,h,d,col=STONE) => box(col,x,y,z,w,h,d,0,0,0,stone);
  const ornament = (shape, col, x,y,z,sx,sy=sx,sz=sx,rz=0) =>
    trim.push(part(shape,col,{x,y,z,sx,sy,sz,rz}));
  const lite = (x,y,z,w,h,i) => box(dark[i % dark.length], x,y,z,w,h,.065,0,0,0,glazing);
  const low = world.quality === 'low';
  function windowBay(x, y, z, w, h, i) {
    // The dark reveal, light inner frame and projecting stone surround are separate planes.
    box('#746e65',x,y,z+.05,w+.24,h+.22,.17);
    lite(x,y,z+.155,w,h,i);
    for (const sign of [-1,1]) {
      box(EDGE,x+sign*(w/2+.135),y,z+.17,.19,h+.38,.34);
      box(FRAME,x+sign*w/2,y,z+.21,.075,h,.085);
      box(LIGHT,x,y+sign*(h/2+.07),z+.21,w+.5,.14,.48);
      box(FRAME,x+sign*w/6,y,z+.22,.077,h,.08);
    }
    box(FRAME,x,y+h*.2,z+.235,w,.085,.095);
    if (low) return;
    for (const ratio of [-.33,-.16,.02,.35]) box('#d5d3ca',x,y+h*ratio,z+.225,w,.028,.038);
    for (const ratio of [-1/3,0,1/3]) box('#cccac1',x+w*ratio,y,z+.21,.027,h,.056);
  }
  function pediment(x,y,z,round) {
    box(EDGE,x,y,z,3,.24,.62);
    box(LIGHT,x,y+.15,z,3.23,.12,.71);
    if (round) {
      const curve = new THREE.TorusGeometry(2.16,.115,4,14,1.57);
      ornament(curve,LIGHT,x,y-1.24,z+.14,1,1,1,Math.PI/4);
    } else {
      for (const a of [-1,1]) box(LIGHT,x+a*.78,y+.52,z+.11,1.78,.19,.68,-a*.43);
    }
    ornament(ball,EDGE,x,y+.46,z+.12,.32,.35,.12);
  }
  function bay(x, z, high, i) {
    const top = high ? 16.96 : 16.15;
    windowBay(x,4.55,z,2.18,4.58,i);
    windowBay(x,11.01,z,2.18,4.64,i+2);
    windowBay(x,top,z,2.11,high ? 2.05 : 1.68,i+3);
    box(EDGE,x,7.75,z+.13,2.63,1.20,.24);
    box(STONE,x,7.75,z+.24,2.38,.97,.13);
    pediment(x,13.71,z+.29,!high && i%2===1);
    box(LIGHT,x,top-.56,z+.38,2.46,.15,.4);
    for(let k=-3;k<=3;k++) box(STONE,x+k*.32,top-.89,z+.42,.115,.58,.17);
    const pier = x+Math.sign(x)*2.16;
    block(pier,9.84,z+.21,1.1,15.88,.51);
    for(const [y,w,h] of [[2.14,1.42,.21],[2.36,1.29,.13],[17.41,1.28,.24],[17.75,1.55,.26]]) {
      box(LIGHT,pier,y,z+.41,w,h,.55);
    }
    if (high) for(const a of [-1,1]) ornament(ring,EDGE,pier+a*.57,17.53,z+.72,.205);
  }
  // Two long wings, each with a lower cornice and dormers in a slate slope.
  const face = 4.65, side = 2.18;
  for(const a of [-1,1]) {
    rect(...(a>0 ? [3.4,20.48] : [-20.48,-3.4]),-.15,face+.78);
    rect(...(a>0 ? [20.48,69.5] : [-69.5,-20.48]),-.15,side+.53);
    const mid = a*44.96;
    block(mid,8.53,side/2-.1,49.08,23.06,side+.2);
    block(a*11.94,9.05,face/2-.1,17.08,24.1,face+.2);
    for(const [centre,width,z] of [[mid,49.08,side],[a*11.94,17.08,face]]) {
      block(centre,.08,z+.21,width,3.65,.53,EDGE);
      for(const [y,d,h,col] of [[.52,.63,.14,EDGE],[1.71,.67,.18,SHADE],[1.94,.83,.24,LIGHT],[2.09,.71,.11,STONE]]) {
        box(col,centre,y,z+d/2,width,h,d);
      }
    }
    for(let k=0;k<3;k++) bay(a*(8.47+4.32*k),face,true,k);
    for(let k=0;k<11;k++) {
      const x=a*(22.58+k*4.32);
      bay(x,side,false,k);
      box(SLATE,x,21.75,1.4,3.01,2.4,1.63);
      lite(x,21.75,2.24,2.55,1.96,k);
      for (const u of [-1.31,0,1.31]) box('#a0a3a2',x+u,21.75,2.31,.11,2.09,.11);
      box('#848488',x,22.96,1.56,3.23,.2,1.96);
    }
    box(SLATE,mid,22.36,1.12,49.15,5.58,.42,0,0,-.49);
    for (let j=0;j<29;j++) {
      box(j%3===0?STONE:LIGHT,a*19.53,.305+j*.612,face+.17,1.89,.549,.79);
    }
    for(let j=0;j<48;j++) box(EDGE,a*(20.85+j*1.02),19.32,side+.54,.44,.63,.95);
    for (const [y,d,h,col] of [[17.94,.79,.25,EDGE],[18.51,.72,.78,STONE],[19.01,.96,.23,LIGHT],[19.76,1.24,.25,LIGHT],[20.02,1.35,.19,EDGE],[20.25,1.47,.27,LIGHT]]) {
      box(col,mid,y,side+d/2-.1,49.09,h,d);
    }
    // A pair of projecting memorial plinths with a portrait bust over seated figures.
    const mx = a*5.53;
    rect(mx-1.96,mx+1.96,face,7.33);
    for(const [y,w,h,d,col] of [[.52,4.1,2.07,2.9,EDGE],[1.67,4.24,.34,3.04,LIGHT],
      [3.35,3.66,3.18,2.48,STONE],[4.79,3.89,.2,2.77,EDGE],[5.06,4.08,.33,2.94,LIGHT],
      [5.44,3.72,.43,2.63,EDGE],[6.45,2.21,2.45,1.66,STONE],[7.66,2.51,.22,1.94,LIGHT]]) {
      block(mx,y,face+d/2-.14,w,h,d,col);
    }
    box(EDGE,mx,3.25,7.015,2.94,2.23,.21);
    box(LIGHT,mx,3.25,7.135,2.63,1.91,.11);
    // A short pedestal, lapels, collar and head in pale relief.
    block(mx,7.85,5.89,1.58,.27,1.21,LIGHT);
    ornament(ball,EDGE,mx,8.19,5.86,.91,.4,.48);
    ornament(ball,STONE,mx,8.51,5.94,.27,.41,.31);
    ornament(ball,STONE,mx,8.94,5.95,.365,.49,.39);
    ornament(ball,EDGE,mx,9.18,5.91,.379,.28,.374);
    ornament(ball,LIGHT,mx,8.88,6.32,.08,.13,.089);
    ornament(ball,EDGE,mx,8.74,6.29,.175,.044,.048);
    for(const q of [-1,1]) {
      ornament(ball,LIGHT,mx+q*.39,8.22,6.21,.15,.36,.099,-q*.64);
      ornament(ball,EDGE,mx+q*.135,8.98,6.298,.072,.033,.03);
      ornament(ball,STONE,mx+q*.36,8.91,5.93,.064,.1,.07);
    }
    for(const q of [-1,1]) {
      ornament(ball,EDGE,mx+q*1.02,5.93,6.44,.86,.47,.53,-q*.38);
      ornament(ball,LIGHT,mx+q*1.37,6.49,6.35,.46,.83,.49,q*.42);
      ornament(ball,STONE,mx+q*1.67,7.16,6.55,.31,.39,.32);
      ornament(ball,EDGE,mx+q*.88,6.34,6.93,.23,.76,.24,-q*.91);
      ornament(ball,LIGHT,mx+q*.56,5.87,6.95,.51,.27,.25,q*.48);
      ornament(ball,EDGE,mx+q*1.66,7.32,6.49,.331,.26,.34);
      ornament(ball,STONE,mx+q*1.22,6.07,6.89,.32,.35,.32);
      ornament(ball,STONE,mx+q*1.31,5.68,7.12,.19,.5,.166,q*.18);
      ornament(ball,LIGHT,mx+q*1.29,5.23,7.18,.185,.092,.244);
      ornament(ball,STONE,mx+q*1.71,6.32,6.69,.144,.49,.198,-q*.2);
      ornament(ball,STONE,mx+q*1.5,6.08,6.92,.13,.34,.168,-q*1.17);
      if(!low)for(let k=-1;k<2;k++) ornament(ball,LIGHT,mx+q*(1.48+k*.11),6.5,6.795,.067,.485,.058,-q*.34);
    }
    // Paired giant order framing the arch.
    for(const u of [4.19,6.24]) {
      const x=a*u;
      block(x,10.02,face+.34,1.54,14.98,.83,LIGHT);
      for(const [y,w,h] of [[2.42,1.98,.34],[16.91,1.72,.23],[17.44,2.02,.65],[17.88,2.22,.21]]) {
        box(LIGHT,x,y,face+.55,w,h,.87);
      }
      for(const q of [-1,1]) ornament(ring,EDGE,x+q*.77,17.41,face+1.01,.26);
    }
  }
  // Arched soffit and a concave seven-sided drum. Each return window is actually turned towards the centre.
  const radius=3.4, spring=13.72;
  const shell=new THREE.Shape();
  shell.moveTo(-radius,18.12);shell.lineTo(-radius,spring);
  shell.absarc(0,spring,radius,Math.PI,0,true);shell.lineTo(radius,18.12);shell.closePath();
  const surround=new THREE.ExtrudeGeometry(shell,{depth:face+.12,bevelEnabled:false,curveSegments:24});
  stone.push(part(surround,STONE,{z:-.12}));
  ornament(arch,LIGHT,0,spring,face+.035,radius);
  box(EDGE,0,17.19,face+.09,.53,.71,.43);
  const centre=3.98;
  const vault = new THREE.SphereGeometry(radius,32,10,0,Math.PI,0,Math.PI/2);
  vault.scale(1,1,-1);
  // Inward-facing half dome above the curved window wall.
  const dome = new THREE.Mesh(vault,new THREE.MeshLambertMaterial({color:'#c6baa7',side:THREE.DoubleSide}));
  dome.position.set(0,spring,centre); dome.receiveShadow=true; group.add(dome);
  const soffit=new THREE.CylinderGeometry(radius,radius,face-centre,32,1,true,Math.PI/2,Math.PI);
  const lip=new THREE.Mesh(soffit,dome.material);
  lip.rotation.x=Math.PI/2; lip.position.set(0,spring,(centre+face)/2); lip.receiveShadow=true;group.add(lip);
  const segment=Math.PI/7;
  for(let i=-3;i<=3;i++) {
    const a=-i*segment, co=Math.cos(a), si=Math.sin(a);
    const panel=(col,u,y,out,w,h,d,list=trim) =>
      box(col,u*co+si*(out-3.32),y,centre-u*si+co*(out-3.32),w,h,d,0,a,0,list);
    panel(EDGE,0,7.36,-.12,1.59,12.95,.28,stone);
    for(const [y,h] of [[3.04,2.71],[8.42,3.57],[12.22,2.25]]) {
      panel(i===0 && y<4 ? '#242b31' : dark[(i+3)%dark.length],0,y,.045,1.16,h,.085,glazing);
      for(const offset of [-.575,0,.575]) panel(FRAME,offset,y,.12,.062,h,.08);
      for(let k=0;k<=4;k++) panel(FRAME,0,y+h*(k/4-.5),.13,1.21,.047,.07);
    }
    for (const y of [4.56,5.84,10.42,13.63]) panel(LIGHT,0,y,.13,1.55,.19,.26);
    panel(LIGHT,.747,7.66,.11,.122,12.37,.25);
  }
  for (const a of [-1,1]) {
    box(EDGE,a*1.08,3.15,.98,.19,3.19,.38);
    box('#594737',a*.49,3,.96,.966,2.76,.12);
    lite(a*.49,3.33,1.042,.74,1.64,2);
    box('#c1a573',a*.13,2.83,1.12,.047,.48,.07);
    for (const y of [2.07,2.31]) box('#8b7150',a*.49,y,1.03,.74,.08,.07);
    box(METAL,a*2.49,4.47,2.13,.08,1.24,.1);
    box(METAL,a*2.49,4.73,2.31,.31,.62,.32);
    box('#efd290',a*2.49,4.73,2.33,.23,.49,.34,0,0,0,glazing);
  }
  block(0,4.69,1.01,2.74,.23,.58,LIGHT);
  ornament(ring,STONE,0,5.6,.96,.47);
  rect(-1.18,1.18,0,1.12);
  for (const a of [-1,1]) {
    rect(...(a>0?[1.18,2.47]:[-2.47,-1.18]),0,1.64);
    rect(...(a>0?[2.47,3.4]:[-3.4,-2.47]),0,2.54);
  }
  // The balustrade and deeply undercut cornice above the inscription.
  block(0,20.04,2.22,41.1,4.16,4.88);
  for(const [y,d,h,col] of [[18.06,.67,.28,EDGE],[18.38,.49,.22,LIGHT],[19.99,.69,.16,EDGE],
    [20.23,.92,.24,LIGHT],[21.24,1.56,.32,LIGHT],[21.53,1.75,.24,EDGE],[21.82,1.94,.35,LIGHT],
    [22.19,.93,.34,EDGE],[23.32,1.01,.25,LIGHT]]) box(col,0,y,face+d/2-.11,41.55,h,d);
  for(let j=-22;j<=22;j++) box(EDGE,j*.91,20.76,face+.63,.4,.66,1.25);
  for(let j=-48;j<=48;j++) box(STONE,j*.42,22.72,face+.37,.17,.91,.24);
  for(let j=-2;j<=2;j++) {
    box(STONE,j*9.82,22.72,face+.41,1.42,1.56,.95);
    box(LIGHT,j*9.82,23.49,face+.41,1.7,.22,1.27);
  }
  for(const x of [-15,-10,10,15]) ornament(ring,EDGE,x,19.24,face+.08,.49);
  const canvas=document.createElement('canvas');
  // Shared lettering atlas. The central six names read from east to west.
  canvas.width=2048;canvas.height=512;
  const ink=canvas.getContext('2d');
  const positions=[],uv=[],indices=[];
  function plaque(text,x,y,z,w,h,u,v,px,py) {
    ink.fillStyle='#e0d7c7';ink.fillRect(u,v,px,py);
    ink.font='68px Georgia, serif';ink.textAlign='center';ink.textBaseline='middle';
    ink.fillStyle='#7c7164';ink.fillText(text,u+px/2,v+py/2+3,px-35);
    const start=positions.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) {
      positions.push(x+(a-.5)*w,y+(b-.5)*h,z);
      uv.push((u+2+a*(px-4))/canvas.width,1-(v+2+(1-b)*(py-4))/canvas.height);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  plaque('IMPERIAL COLLEGE OF SCIENCE AND TECHNOLOGY',0,19.24,face+.056,15.25,.96,0,0,2048,128);
  for (const q of [-1,1]) plaque(q<0?'WERNHER':'BEIT',q*5.53,6.86,6.36,1.66,.386,q<0?0:512,128,512,128);
  for (const [i,name] of ['COODE','WHEATSTONE','KELVIN','SIEMENS','PERCY','MURCHISON'].entries()) {
    const x = (i<3?-1:1)*(8.47+4.32*(i<3?2-i:i-3));
    plaque(name,x,14.96,face+.04,2.62,.55,(i%3)*640,256+128*Math.floor(i/3),640,128);
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const lettering=new THREE.BufferGeometry();
  lettering.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  lettering.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  lettering.setIndex(indices);lettering.computeVertexNormals();
  const inscription=new THREE.Mesh(lettering,new THREE.MeshLambertMaterial({map:tex}));
  inscription.receiveShadow=true;group.add(inscription);

  // One physical tread per step, with the same transform as the walking surface.
  function step(z,depth,y) {
    box('#bcb4a8',0,y-1.56,z,7.02,3.12,depth);
    world.addPlatform({x:toWorld(0,z)[0],z:toWorld(0,z)[1],a:-L.a,hu:3.51,hv:depth/2+.002,y:base+y});
  }
  for(let j=0;j<10;j++) {
    const z=7.56-j*.31;
    step(z,.31,(j+1)*.16);
    box('#d8cfc0',0,(j+1)*.16-.03,z+.15,6.95,.06,.065);
  }
  step(2.36,4.49,1.6);
  for(const a of [-1,1]) {
    for(let j=0;j<=3;j++)box(METAL,a*3.1,.63+j*.48,7.54-j*.93,.055,1.07,.055);
    box(METAL,a*3.1,1.85,6.145,.077,.077,3.32,0,0,.476);
  }
  const lit = new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffd6a3',emissiveIntensity:0});
  world.nightHooks.push(n=>{lit.emissiveIntensity=.235*n;});
  for(const [parts,mat] of [[stone,masonryMaterial(false,'mines-ashlar')],[trim,world.propMat],[glazing,lit]]) {
    const mesh=new THREE.Mesh(mergeParts(parts),mat);
    mesh.receiveShadow=true; mesh.castShadow=!low && mat!==lit;
    group.add(mesh);
  }
  return group;
}
